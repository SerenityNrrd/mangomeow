package net.nrrdy.meow;

import android.annotation.SuppressLint;
import android.bluetooth.*;
import android.bluetooth.le.*;
import android.content.Context;
import android.os.*;
import androidx.annotation.RequiresApi;
import java.io.*;
import java.util.Arrays;
import java.util.Collections;
import java.util.concurrent.*;
import transfer.Library;
import transfer.Link;
import transfer.Transfer;

// Android 10+ LE credit-based channels. Filter for the teacher's rotating
// UUID only. The PIN, token and all content verification live in Transfer.
@RequiresApi(29)
@SuppressLint("MissingPermission") // Checked by ClassroomPlugin before construction.
final class BluetoothReceiver implements Closeable {
    private final CompletableFuture<BluetoothDevice> found = new CompletableFuture<>();
    private final BluetoothLeScanner scanner;
    private final Link link = Transfer.newLink();
    private final Handler timer = new Handler(Looper.getMainLooper());
    private final Runnable timeout = this::close;
    private final ScanCallback callback = new ScanCallback() {
        @Override public void onScanResult(int type, ScanResult result) { found.complete(result.getDevice()); }
        @Override public void onScanFailed(int error) { found.completeExceptionally(new IOException()); }
    };
    private volatile BluetoothSocket socket;
    private volatile boolean closed;

    BluetoothReceiver(Context context) throws IOException {
        BluetoothManager service = context.getSystemService(BluetoothManager.class);
        BluetoothAdapter adapter = service == null ? null : service.getAdapter();
        scanner = adapter == null ? null : adapter.getBluetoothLeScanner();
        if (scanner == null) throw new IOException("Turn on Bluetooth and try again.");
    }

    private BluetoothDevice locate(String code) throws Exception {
        ParcelUuid uuid = ParcelUuid.fromString(Transfer.bluetoothService(code));
        ScanFilter filter = new ScanFilter.Builder().setServiceUuid(uuid).build();
        ScanSettings settings = new ScanSettings.Builder().setScanMode(ScanSettings.SCAN_MODE_LOW_LATENCY).build();
        try {
            scanner.startScan(Collections.singletonList(filter), settings, callback);
            return found.get(30, TimeUnit.SECONDS);
        } finally {
            try { scanner.stopScan(callback); } catch (RuntimeException ignored) {}
        }
    }

    String receive(Library library, String code) throws Exception {
        try {
            BluetoothDevice teacher = locate(code);
            if (closed) throw new IOException();
            // Avoid persistent OS pairing. The channel carries only TLS 1.3
            // pinned to the certificate scanned from the teacher's screen.
            socket = teacher.createInsecureL2capChannel((int)Transfer.bluetoothPSM(code));
            if (closed) throw new IOException();
            timer.postDelayed(timeout, 25000);
            socket.connect();
            timer.removeCallbacks(timeout);
            InputStream input = socket.getInputStream();
            OutputStream output = socket.getOutputStream();
            new Thread(() -> {
                try {
                    byte[] buf = new byte[16384];
                    for (int n; (n = input.read(buf)) != -1;) {
                        if (n > 0 && !link.push(Arrays.copyOf(buf, n))) break;
                    }
                } catch (IOException ignored) {} finally { close(); }
            }, "MangoMeow-LE-input").start();
            new Thread(() -> {
                try {
                    int size = Math.max(23, socket.getMaxTransmitPacketSize());
                    for (byte[] data; (data = link.pull()) != null && data.length != 0;) {
                        for (int pos = 0; pos < data.length; pos += size) {
                            output.write(data, pos, Math.min(size, data.length - pos));
                        }
                    }
                } catch (IOException ignored) {} finally { close(); }
            }, "MangoMeow-LE-output").start();
        } catch (Exception e) {
            throw new IOException("Could not connect. Keep both phones nearby with Bluetooth on. On Android 10 or 11, turn on Location for Bluetooth discovery.");
        }
        return library.receiveBluetooth(code, link);
    }

    @Override public void close() {
        closed = true;
        timer.removeCallbacks(timeout);
        found.cancel(false);
        link.close();
        BluetoothSocket current = socket;
        if (current != null) try { current.close(); } catch (IOException ignored) {}
    }
}
