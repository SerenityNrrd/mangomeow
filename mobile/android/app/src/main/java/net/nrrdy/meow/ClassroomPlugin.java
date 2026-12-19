package net.nrrdy.meow;

import android.net.*;
import android.net.wifi.WifiManager;
import android.os.Build;
import android.os.ParcelFileDescriptor;
import com.getcapacitor.*;
import com.getcapacitor.annotation.*;
import java.io.*;
import java.net.*;
import java.util.Collections;
import java.util.concurrent.*;
import java.util.concurrent.atomic.AtomicInteger;
import javax.net.ssl.HttpsURLConnection;
import transfer.*;

@CapacitorPlugin(name = "Classroom", permissions = {
    @Permission(alias = "radio", strings = {"android.permission.BLUETOOTH_SCAN", "android.permission.BLUETOOTH_CONNECT"}),
    @Permission(alias = "legacyRadio", strings = {"android.permission.ACCESS_FINE_LOCATION"}),
    @Permission(alias = "lan", strings = {"android.permission.ACCESS_LOCAL_NETWORK"}),
    @Permission(alias = "hotspot", strings = {"android.permission.NEARBY_WIFI_DEVICES"})
})
public class ClassroomPlugin extends Plugin implements WiFi {
    private final ExecutorService work = Executors.newFixedThreadPool(4);
    private volatile Library library;
    private volatile BluetoothReceiver receiver;
    private final android.os.Handler timer = new android.os.Handler(android.os.Looper.getMainLooper());
    private final Runnable stopNetwork = this::stop;
    private volatile WifiManager.LocalOnlyHotspotReservation hotspot;
    private final AtomicInteger generation = new AtomicInteger();

    private synchronized Library library() throws Exception {
        if (library == null) {
            try (InputStream in = getContext().getAssets().open("public/catalog.json")) {
                ByteArrayOutputStream bytes = new ByteArrayOutputStream();
                byte[] block = new byte[8192];
                for (int n; (n = in.read(block)) != -1;) bytes.write(block, 0, n);
                library = Transfer.open(new File(getContext().getNoBackupFilesDir(), "lessons").getPath(), bytes.toByteArray(), this);
            }
        }
        return library;
    }

    private ConnectivityManager manager() { return getContext().getSystemService(ConnectivityManager.class); }

    // Offline Wi-Fi may not be the default network. Never accept a VPN,
    // a cellular transport or an unverified route for internet preparation.
    private Network network(boolean internet) throws IOException {
        ConnectivityManager cm = manager();
        for (Network n : cm.getAllNetworks()) {
            NetworkCapabilities c = cm.getNetworkCapabilities(n);
            if (c == null || !c.hasTransport(NetworkCapabilities.TRANSPORT_WIFI)
                || c.hasTransport(NetworkCapabilities.TRANSPORT_CELLULAR)
                || !c.hasCapability(NetworkCapabilities.NET_CAPABILITY_NOT_VPN)) continue;
            if (internet && (!c.hasCapability(NetworkCapabilities.NET_CAPABILITY_NOT_METERED)
                || !c.hasCapability(NetworkCapabilities.NET_CAPABILITY_VALIDATED))) continue;
            return n;
        }
        throw new IOException("Connect to Wi-Fi and allow local network access.");
    }

    public void bind(long fd) throws Exception {
        try (ParcelFileDescriptor p = ParcelFileDescriptor.fromFd((int)fd)) {
            network(false).bindSocket(p.getFileDescriptor());
        }
    }

    public byte[] fetch(String path, long size) throws Exception {
        Network wifi = network(true);
        HttpsURLConnection c = (HttpsURLConnection) wifi.openConnection(new URL("https://meow.nrrdy.net" + path), java.net.Proxy.NO_PROXY);
        c.setInstanceFollowRedirects(false);
        c.setConnectTimeout(15000);
        c.setReadTimeout(30000);
        c.setUseCaches(false);
        c.setRequestProperty("User-Agent", "MangoMeow/1.0");
        try {
            if (c.getResponseCode() != 200) throw new IOException();
            try (DataInputStream in = new DataInputStream(c.getInputStream())) {
                byte[] b = new byte[(int)size];
                in.readFully(b);
                if (in.read() != -1) throw new IOException();
                return b;
            }
        } finally { c.disconnect(); }
    }

    private String address(boolean own) throws Exception {
        if (own) {
            for (NetworkInterface iface : Collections.list(NetworkInterface.getNetworkInterfaces())) {
                if (!iface.getName().matches("(ap|swlan|wlan|softap)[0-9]+")) continue;
                for (InetAddress a : Collections.list(iface.getInetAddresses())) {
                    if (a instanceof Inet4Address && a.isSiteLocalAddress() && a.getHostAddress().endsWith(".1"))
                        return a.getHostAddress();
                }
            }
        } else {
            LinkProperties link = manager().getLinkProperties(network(false));
            if (link != null) for (LinkAddress a : link.getLinkAddresses()) {
                if (a.getAddress() instanceof Inet4Address) return a.getAddress().getHostAddress();
            }
        }
        throw new IOException("Use a shared classroom Wi-Fi network on this phone.");
    }

    @PluginMethod
    public void run(PluginCall call) {
        String action = call.getString("action", "");
        if (action.equals("stop")) { stop(); call.resolve(new JSObject().put("value", "")); return; }
        if (action.equals("receive") && Transfer.bluetoothPSM(call.getString("arg", "")) > 0) {
            if (Build.VERSION.SDK_INT < 29) { call.reject("Bluetooth lessons require Android 10 or later. Use classroom Wi-Fi instead."); return; }
            String alias = Build.VERSION.SDK_INT >= 31 ? "radio" : "legacyRadio";
            if (getPermissionState(alias) != PermissionState.GRANTED) {
                requestPermissionForAlias(alias, call, "bluetoothResult"); return;
            }
            execute(call, "receiveBluetooth", generation.get(), null);
            return;
        }
        if (action.equals("networkStatus")) {
            call.resolve(new JSObject().put("value", hotspot != null ? "on" : "off")); return;
        }
        boolean networkOnly = action.equals("network");
        boolean own = action.equals("hotspot") || networkOnly;
        if (own && Build.VERSION.SDK_INT < 33) { call.reject("Use shared Wi-Fi on Android 12 or earlier."); return; }
        if ((own || action.equals("share") || action.equals("receive")) && Build.VERSION.SDK_INT >= 37
            && getPermissionState("lan") != PermissionState.GRANTED) {
            requestPermissionForAlias("lan", call, "lanResult"); return;
        }
        if (own && getPermissionState("hotspot") != PermissionState.GRANTED) {
            requestPermissionForAlias("hotspot", call, "hotspotResult"); return;
        }
        int start = generation.get();
        if (!own) { execute(call, action, start, null); return; }
        try {
            getContext().getSystemService(WifiManager.class).startLocalOnlyHotspot(new WifiManager.LocalOnlyHotspotCallback() {
                @Override public void onStarted(WifiManager.LocalOnlyHotspotReservation r) {
                    if (generation.get() != start) { r.close(); call.reject("Sharing stopped."); return; }
                    hotspot = r;
                    if (networkOnly) {
                        timer.postDelayed(stopNetwork, 15 * 60 * 1000L);
                        call.resolve(new JSObject().put("value", "network")
                            .put("ssid", r.getSoftApConfiguration().getSsid())
                            .put("password", r.getSoftApConfiguration().getPassphrase()));
                        return;
                    }
                    execute(call, "share", start, r);
                }
                @Override public void onFailed(int reason) { call.reject("Could not start a local hotspot. Use shared classroom Wi-Fi."); }
                @Override public void onStopped() { if (generation.get() == start) stop(); }
            }, null);
        } catch (Exception e) { call.reject("Could not start a local hotspot. Use shared classroom Wi-Fi."); }
    }

    @PermissionCallback private void bluetoothResult(PluginCall call) {
        String alias = Build.VERSION.SDK_INT >= 31 ? "radio" : "legacyRadio";
        if (getPermissionState(alias) == PermissionState.GRANTED) run(call);
        else call.reject(Build.VERSION.SDK_INT >= 31 ? "Allow Nearby devices to receive Bluetooth lessons." :
            "On Android 10 or 11, allow Location for Bluetooth discovery. MangoMeow does not read your location.");
    }
    @PermissionCallback private void lanResult(PluginCall call) { permissionResult(call, "lan"); }
    @PermissionCallback private void hotspotResult(PluginCall call) { permissionResult(call, "hotspot"); }
    private void permissionResult(PluginCall call, String permission) {
        if (getPermissionState(permission) == PermissionState.GRANTED) run(call);
        else call.reject("Allow nearby devices in Settings to share lessons.");
    }

    private void execute(PluginCall call, String action, int start, WifiManager.LocalOnlyHotspotReservation own) {
        work.execute(() -> {
            try {
                String ip = action.equals("receive") || action.equals("share") ? address(own != null) : "";
                Library lib = library();
                if (start != generation.get()) throw new IOException("Sharing stopped.");
                String value;
                if (action.equals("receiveBluetooth") && Build.VERSION.SDK_INT >= 29) {
                    try (BluetoothReceiver active = new BluetoothReceiver(getContext())) {
                        receiver = active;
                        if (start != generation.get()) throw new IOException("Sharing stopped.");
                        value = active.receive(lib, call.getString("arg", ""));
                    } finally { receiver = null; }
                } else {
                    value = lib.call(action, call.getString("arg", ""), ip);
                }
                JSObject result = new JSObject().put("value", value);
                if (own != null) {
                    result.put("ssid", own.getSoftApConfiguration().getSsid());
                    result.put("password", own.getSoftApConfiguration().getPassphrase());
                }
                call.resolve(result);
            } catch (Exception e) {
                if (own != null) stop();
                call.reject(e.getMessage() == null ? "Check your Wi-Fi and try again." : e.getMessage());
            }
        });
    }

    private synchronized void stop() {
        generation.incrementAndGet();
        timer.removeCallbacks(stopNetwork);
        BluetoothReceiver current = receiver;
        if (current != null && Build.VERSION.SDK_INT >= 29) current.close();
        if (library != null) library.stop();
        if (hotspot != null) { hotspot.close(); hotspot = null; }
    }
    @Override protected void handleOnStop() { stop(); }
    @Override protected void handleOnDestroy() { stop(); work.shutdownNow(); }
}
