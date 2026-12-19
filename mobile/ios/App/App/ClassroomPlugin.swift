import Capacitor
import Foundation
import Network
import Transfer

private final class NoRedirects: NSObject, URLSessionTaskDelegate {
    func urlSession(_ session: URLSession, task: URLSessionTask, willPerformHTTPRedirection response: HTTPURLResponse,
                    newRequest request: URLRequest, completionHandler: @escaping (URLRequest?) -> Void) {
        completionHandler(nil)
    }

}

private final class WiFi: NSObject, TransferWiFiProtocol, @unchecked Sendable {
    private let monitor = NWPathMonitor(requiredInterfaceType: .wifi)
    private let session: URLSession = {
        let config = URLSessionConfiguration.ephemeral
        config.allowsCellularAccess = false
        config.allowsExpensiveNetworkAccess = false
        config.allowsConstrainedNetworkAccess = false
        config.httpCookieStorage = nil
        config.urlCache = nil
        config.timeoutIntervalForResource = 35
        return URLSession(configuration: config, delegate: NoRedirects(), delegateQueue: nil)
    }()
    override init() {
        super.init()
        monitor.start(queue: DispatchQueue(label: "net.nrrdy.meow.path"))
    }
    deinit { monitor.cancel(); session.invalidateAndCancel() }

    func address() -> String {
        var list: UnsafeMutablePointer<ifaddrs>?
        guard getifaddrs(&list) == 0, let first = list else { return "" }
        defer { freeifaddrs(first) }
        for entry in sequence(first: first, next: { $0.pointee.ifa_next }) {
            let iface = entry.pointee
            guard String(cString: iface.ifa_name) == "en0", let addr = iface.ifa_addr,
                  addr.pointee.sa_family == AF_INET else { continue }
            var host = [CChar](repeating: 0, count: Int(NI_MAXHOST))
            if getnameinfo(addr, socklen_t(addr.pointee.sa_len), &host, socklen_t(host.count), nil, 0, NI_NUMERICHOST) == 0 {
                return String(cString: host)
            }
        }
        return ""
    }

    func bind(_ fd: Int64) throws {
        var index = if_nametoindex("en0")
        guard index > 0, setsockopt(Int32(fd), IPPROTO_IP, IP_BOUND_IF, &index,
                                   socklen_t(MemoryLayout.size(ofValue: index))) == 0 else {
            throw URLError(.notConnectedToInternet)
        }
    }

    private final class ResultBox: @unchecked Sendable { var data: Data? }
    func fetch(_ path: String?, size: Int64) throws -> Data {
        let wifi = monitor.currentPath
        guard wifi.status == .satisfied, !wifi.isExpensive, !wifi.isConstrained,
              let path, let url = URL(string: "https://meow.nrrdy.net" + path) else { throw URLError(.dataNotAllowed) }
        var request = URLRequest(url: url)
        request.setValue("MangoMeow/1.0", forHTTPHeaderField: "User-Agent")
        let ready = DispatchSemaphore(value: 0)
        let result = ResultBox()
        // Called by a Go worker, never by the main thread.
        session.downloadTask(with: request) { file, response, _ in
            defer { ready.signal() }
            guard let file, (response as? HTTPURLResponse)?.statusCode == 200,
                  let attrs = try? FileManager.default.attributesOfItem(atPath: file.path),
                  (attrs[.size] as? NSNumber)?.int64Value == size else { return }
            result.data = try? Data(contentsOf: file)
        }.resume()
        ready.wait()
        guard let data = result.data else { throw URLError(.badServerResponse) }
        return data
    }
}

@objc(ClassroomPlugin)
public final class ClassroomPlugin: CAPPlugin, CAPBridgedPlugin {
    public let identifier = "ClassroomPlugin"
    public let jsName = "Classroom"
    public let pluginMethods: [CAPPluginMethod] = [CAPPluginMethod(name: "run", returnType: CAPPluginReturnPromise)]
    private let wifi = WiFi()
    private var library: TransferLibrary?
    private var radio: BluetoothClassroom?

    public override func load() {
        let files = FileManager.default
        guard var folder = files.urls(for: .applicationSupportDirectory, in: .userDomainMask).first?.appendingPathComponent("lessons"),
              let catalog = Bundle.main.url(forResource: "catalog", withExtension: "json", subdirectory: "public"),
              let data = try? Data(contentsOf: catalog) else { return }
        library = TransferOpen(folder.path, data, wifi, nil)
        var options = URLResourceValues()
        options.isExcludedFromBackup = true
        try? folder.setResourceValues(options)
        NotificationCenter.default.addObserver(self, selector: #selector(stop), name: UIApplication.didEnterBackgroundNotification, object: nil)
    }

    @objc private func stop() { radio?.stop(); library?.stop() }

    @objc func run(_ call: CAPPluginCall) {
        guard let library, let action = call.getString("action") else {
            call.reject("Unable to verify this app’s lesson catalog."); return
        }
        let argument = call.getString("arg") ?? ""
        if action == "stop" {
            DispatchQueue.main.async { self.stop(); call.resolve(["value": ""]) }
            return
        }
        if action == "bluetooth" || (action == "receive" && TransferBluetoothPSM(argument) > 0) {
            DispatchQueue.main.async { [weak self] in
                guard let self else { call.reject("Sharing stopped."); return }
                guard self.radio == nil else { call.reject("Stop the current session first."); return }
                let session = BluetoothClassroom(library, call, argument)
                self.radio = session
                session.finished = { [weak self] in self?.radio = nil }
                session.start(host: action == "bluetooth")
            }
            return
        }
        DispatchQueue.global(qos: .userInitiated).async { [wifi] in
            let ip = action == "share" || action == "receive" ? wifi.address() : ""
            var error: NSError?
            let result = library.call(action, arg: argument, ip: ip, error: &error)
            if let error { call.reject(error.localizedDescription) }
            else { call.resolve(["value": result]) }
        }
    }
}
