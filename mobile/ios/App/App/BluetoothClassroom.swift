import Capacitor
import CoreBluetooth
import Foundation
import Transfer

// Core Bluetooth streams run on the main run loop. The two blocking ends of
// the TLS pipe run independently on workers, with at most one buffer in flight
// in each direction. Neither a partial write nor a slow peer drops bytes.
private final class BluetoothStream: NSObject, StreamDelegate {
    let channel: CBL2CAPChannel
    let link: TransferLink
    private var input: InputStream { channel.inputStream }
    private var output: OutputStream { channel.outputStream }
    private var writing = Data()
    private var pushing = false
    private var pulling = false
    private var closed = false
    var onClose: (() -> Void)?

    init(_ channel: CBL2CAPChannel, _ link: TransferLink) {
        self.channel = channel
        self.link = link
        super.init()
    }

    func start() {
        for stream in [input as Stream, output as Stream] {
            stream.delegate = self
            stream.schedule(in: .main, forMode: .common)
            stream.open()
        }
        pull()
    }

    func close() {
        guard !closed else { return }
        closed = true
        link.close()
        for stream in [input as Stream, output as Stream] {
            stream.delegate = nil
            stream.remove(from: .main, forMode: .common)
            stream.close()
        }
        onClose?()
    }

    func stream(_ aStream: Stream, handle event: Stream.Event) {
        if event.contains(.errorOccurred) || event.contains(.endEncountered) { close(); return }
        if event.contains(.hasBytesAvailable) { read() }
        if event.contains(.hasSpaceAvailable) { flush() }
    }

    private func read() {
        guard !closed, !pushing, input.hasBytesAvailable else { return }
        var bytes = [UInt8](repeating: 0, count: 16384)
        let count = input.read(&bytes, maxLength: 16384)
        guard count > 0 else { close(); return }
        pushing = true
        let data = Data(bytes.prefix(count))
        DispatchQueue.global(qos: .userInitiated).async { [weak self, link] in
            let ok = link.push(data)
            DispatchQueue.main.async { [weak self] in
                guard let self else { return }
                self.pushing = false
                if ok { self.read() } else { self.close() }
            }
        }
    }

    private func pull() {
        guard !closed, !pulling, writing.isEmpty else { return }
        pulling = true
        DispatchQueue.global(qos: .userInitiated).async { [weak self, link] in
            let data = link.pull()
            DispatchQueue.main.async { [weak self] in
                guard let self, !self.closed else { return }
                self.pulling = false
                guard let data, !data.isEmpty else { self.close(); return }
                self.writing = data
                self.flush()
            }
        }
    }

    private func flush() {
        guard !closed else { return }
        while !writing.isEmpty, output.hasSpaceAvailable {
            let n = writing.withUnsafeBytes {
                output.write($0.bindMemory(to: UInt8.self).baseAddress!, maxLength: $0.count)
            }
            if n < 0 { close(); return }
            if n == 0 { return }
            writing.removeFirst(n)
        }
        if writing.isEmpty { pull() }
    }
}

// One foreground role at a time. Start Core Bluetooth only after the user
// chooses direct sharing or confirms a Bluetooth invitation.
final class BluetoothClassroom: NSObject, CBPeripheralManagerDelegate, CBCentralManagerDelegate, CBPeripheralDelegate {
    private let library: TransferLibrary
    private let argument: String
    private var pending: CAPPluginCall?
    private var publisher: CBPeripheralManager?
    private var scanner: CBCentralManager?
    private var teacher: CBPeripheral?
    private var psm: CBL2CAPPSM?
    private var code = ""
    private var channels = [ObjectIdentifier: BluetoothStream]()
    private var timeout: Timer?
    private var stopped = false
    private var receiving = false
    var finished: (() -> Void)?

    init(_ library: TransferLibrary, _ call: CAPPluginCall, _ argument: String) {
        self.library = library
        self.pending = call
        self.argument = argument
        super.init()
    }

    func start(host: Bool) {
        if host {
            publisher = CBPeripheralManager(delegate: self, queue: .main)
        } else {
            guard TransferBluetoothPSM(argument) > 0 else { stop("Check the sharing code."); return }
            scanner = CBCentralManager(delegate: self, queue: .main)
        }
    }

    func stop(_ reason: String = "Bluetooth sharing stopped.") {
        guard !stopped else { return }
        stopped = true
        timeout?.invalidate()
        scanner?.delegate = nil
        teacher?.delegate = nil
        if scanner?.isScanning == true { scanner?.stopScan() }
        if let teacher { scanner?.cancelPeripheralConnection(teacher) }
        publisher?.delegate = nil
        if publisher?.isAdvertising == true { publisher?.stopAdvertising() }
        if let psm, publisher?.state == .poweredOn { publisher?.unpublishL2CAPChannel(psm) }
        for channel in Array(channels.values) { channel.close() }
        library.stop()
        pending?.reject(reason)
        pending = nil
        finished?()
    }

    private func ready(_ state: CBManagerState) -> Bool {
        if stopped { return false }
        switch state {
        case .poweredOn:
            timeout?.invalidate()
            timeout = .scheduledTimer(withTimeInterval: 45, repeats: false) { [weak self] _ in
                self?.stop("Bluetooth timed out. Move closer and try the teacher’s current code.")
            }
            return true
        case .unknown: break
        case .unauthorized: stop("Allow Bluetooth for MangoMeow in Settings, then try again.")
        case .unsupported: stop("This phone cannot use direct Bluetooth sharing.")
        default: stop("Turn on Bluetooth on both phones and try again.")
        }
        return false
    }

    func peripheralManagerDidUpdateState(_ peripheral: CBPeripheralManager) {
        guard ready(peripheral.state) else { return }
        // Application-layer TLS pins the QR certificate before any lesson or
        // token is sent. No persistent pairing with a child's phone is needed.
        peripheral.publishL2CAPChannel(withEncryption: false)
    }

    func peripheralManager(_ peripheral: CBPeripheralManager, didPublishL2CAPChannel PSM: CBL2CAPPSM, error: Error?) {
        guard !stopped, error == nil, (128...255).contains(PSM) else {
            stop("This phone could not open a Bluetooth channel."); return
        }
        psm = PSM
        DispatchQueue.global(qos: .userInitiated).async { [weak self, library, argument] in
            var failure: NSError?
            let invitation = library.call("bluetooth", arg: argument, ip: String(PSM), error: &failure)
            let message = failure?.localizedDescription
            DispatchQueue.main.async { [weak self] in
                guard let self, !self.stopped else { return }
                guard message == nil, !TransferBluetoothService(invitation).isEmpty else {
                    self.stop(message ?? "Could not share these lessons."); return
                }
                self.code = invitation
                let service = CBUUID(string: TransferBluetoothService(invitation))
                peripheral.startAdvertising([CBAdvertisementDataServiceUUIDsKey: [service]])
            }
        }
    }

    func peripheralManagerDidStartAdvertising(_ peripheral: CBPeripheralManager, error: Error?) {
        guard !stopped, error == nil else { stop("Could not start Bluetooth sharing."); return }
        timeout?.invalidate()
        pending?.resolve(["value": code])
        pending = nil
    }

    func peripheralManager(_ peripheral: CBPeripheralManager, didOpen channel: CBL2CAPChannel?, error: Error?) {
        guard let channel else { return }
        guard !stopped, error == nil, channel.psm == psm, channels.count < 4,
              let link = library.acceptBluetooth() else {
            channel.inputStream.close()
            channel.outputStream.close()
            return
        }
        attach(channel, link)
    }

    private func attach(_ channel: CBL2CAPChannel, _ link: TransferLink) {
        let stream = BluetoothStream(channel, link)
        let id = ObjectIdentifier(channel)
        channels[id] = stream
        stream.onClose = { [weak self] in self?.channels[id] = nil }
        stream.start()
    }

    func centralManagerDidUpdateState(_ central: CBCentralManager) {
        guard ready(central.state) else { return }
        central.scanForPeripherals(withServices: [CBUUID(string: TransferBluetoothService(argument))])
    }

    func centralManager(_ central: CBCentralManager, didDiscover peripheral: CBPeripheral,
                        advertisementData: [String: Any], rssi RSSI: NSNumber) {
        guard !stopped, teacher == nil else { return }
        central.stopScan()
        teacher = peripheral
        peripheral.delegate = self
        central.connect(peripheral)
    }

    func centralManager(_ central: CBCentralManager, didConnect peripheral: CBPeripheral) {
        guard !stopped, peripheral === teacher else { return }
        peripheral.openL2CAPChannel(CBL2CAPPSM(TransferBluetoothPSM(argument)))
    }

    func centralManager(_ central: CBCentralManager, didFailToConnect peripheral: CBPeripheral, error: Error?) {
        stop("Could not reach the teacher. Move closer and try again.")
    }

    func centralManager(_ central: CBCentralManager, didDisconnectPeripheral peripheral: CBPeripheral, error: Error?) {
        if !receiving { stop("Bluetooth disconnected. Check the teacher’s code and try again.") }
        else { for channel in Array(channels.values) { channel.close() } }
    }

    func peripheral(_ peripheral: CBPeripheral, didOpen channel: CBL2CAPChannel?, error: Error?) {
        guard !stopped, !receiving, error == nil, let channel, let link = TransferNewLink() else {
            stop("Bluetooth is busy. Move closer and try again."); return
        }
        receiving = true
        timeout?.invalidate()
        attach(channel, link)
        DispatchQueue.global(qos: .userInitiated).async { [weak self, library, argument] in
            var failure: NSError?
            let result = library.receiveBluetooth(argument, link: link, error: &failure)
            let message = failure?.localizedDescription
            DispatchQueue.main.async { [weak self] in
                guard let self, !self.stopped else { return }
                if let message { self.stop(message); return }
                self.pending?.resolve(["value": result])
                self.pending = nil
                self.stop()
            }
        }
    }
}
