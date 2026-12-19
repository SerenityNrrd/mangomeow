package transfer

import (
	"bytes"
	"context"
	"crypto/ed25519"
	"crypto/rand"
	"crypto/subtle"
	"crypto/tls"
	"crypto/x509"
	"encoding/hex"
	"encoding/json"
	"errors"
	"io"
	"log"
	"math/big"
	"net"
	"net/http"
	"net/netip"
	"strings"
	"sync/atomic"
	"syscall"
	"time"

	"golang.org/x/net/netutil"
)

const lifetime = 15 * time.Minute
const batch = 64

var noWifi = errors.New("Join the same classroom Wi-Fi and allow local network access on both phones.")
var badCode = errors.New("Check the sharing code or ask your teacher to share again.")

type invitation struct{ address, token, pin, id, edition string }

func (s *selection) edition() string { return hash([]byte(encode(s))) }
func (i invitation) text() string {
	return strings.Join([]string{"MM1", i.id, i.address, i.token, i.pin, i.edition}, "|")
}
func local(ip string) bool {
	a, e := netip.ParseAddr(ip)
	return e == nil && a.Is4() && a.IsPrivate()
}
func parse(text string) (invitation, error) {
	a := strings.Split(text, "|")
	if len(a) != 6 || len(text) > 280 || a[0] != "MM1" || len(a[1]) > 8 {
		return invitation{}, badCode
	}
	addr, e := netip.ParseAddrPort(a[2])
	if channel(a[2]) == 0 && (e != nil || addr.Port() < 1024 || !local(addr.Addr().String())) {
		return invitation{}, badCode
	}
	for _, v := range a[3:] {
		if _, e := hex.DecodeString(v); len(v) != 64 || e != nil {
			return invitation{}, badCode
		}
	}
	return invitation{a[2], a[3], a[4], a[1], a[5]}, nil
}

type session struct {
	radio  *radioListener
	server *http.Server
	timer  *time.Timer
}

func (s *session) stop() { s.timer.Stop(); s.server.Close() }

// A fresh certificate and capability per session. Nothing from this
// listener is passed to the web server, class API or device filesystem.
func (l *Library) share(ctx context.Context, s *selection, ip string, bluetooth bool) (string, error) {
	if (!bluetooth && !local(ip)) || (bluetooth && channel("ble:"+ip) == 0) {
		return "", noWifi
	}
	pub, key, e := ed25519.GenerateKey(rand.Reader)
	if e != nil {
		return "", e
	}
	cert := &x509.Certificate{SerialNumber: big.NewInt(1), NotBefore: time.Now().Add(-time.Minute), NotAfter: time.Now().Add(lifetime), KeyUsage: x509.KeyUsageDigitalSignature}
	der, e := x509.CreateCertificate(rand.Reader, cert, cert, pub, key)
	if e != nil {
		return "", e
	}
	var listener net.Listener
	var radio *radioListener
	if bluetooth {
		radio = &radioListener{psm: "ble:" + ip, pending: make(chan net.Conn, 4)}
		listener = radio
	} else {
		listener, e = net.Listen("tcp4", ip+":0")
		if e != nil {
			return "", noWifi
		}
	}
	token := make([]byte, 32)
	rand.Read(token)
	code := invitation{listener.Addr().String(), hex.EncodeToString(token), hash(der), s.ID, s.edition()}
	server := &http.Server{ReadTimeout: 15 * time.Second, WriteTimeout: 90 * time.Second, IdleTimeout: 10 * time.Second,
		MaxHeaderBytes: 4096, ErrorLog: log.New(io.Discard, "", 0),
		Handler: l.handler(s, code.token)}
	if bluetooth {
		server.WriteTimeout = 10 * time.Minute
		server.ReadTimeout = 30 * time.Second
	}
	cfg := &tls.Config{MinVersion: tls.VersionTLS13, Certificates: []tls.Certificate{{Certificate: [][]byte{der}, PrivateKey: key}}}
	l.mu.Lock()
	defer l.mu.Unlock()
	if ctx.Err() != nil {
		listener.Close()
		return "", stopped
	}
	h := &session{server: server, radio: radio}
	l.hosting = h
	h.timer = time.AfterFunc(lifetime, func() {
		l.mu.Lock()
		if l.hosting == h {
			l.hosting = nil
		}
		l.mu.Unlock()
		server.Close()
	})
	go func() {
		// Limit open connections, with pending connects waiting in the OS queue.
		server.Serve(tls.NewListener(netutil.LimitListener(listener, 8), cfg))
		l.mu.Lock()
		if l.hosting == h {
			l.hosting = nil
		}
		l.mu.Unlock()
	}()
	return code.text(), nil
}

func (l *Library) handler(s *selection, token string) http.Handler {
	return http.HandlerFunc(func(w http.ResponseWriter, r *http.Request) {
		if r.URL.RawQuery != "" || r.URL.IsAbs() || r.URL.RawPath != "" || subtle.ConstantTimeCompare([]byte("Bearer "+token), []byte(r.Header.Get("Authorization"))) != 1 {
			w.WriteHeader(403)
			return
		}
		if r.Method == "HEAD" && r.URL.Path == "/session" {
			w.WriteHeader(http.StatusNoContent)
			return
		}
		if r.Method != "POST" || r.URL.Path != "/files" {
			w.WriteHeader(http.StatusForbidden)
			return
		}
		b, e := io.ReadAll(http.MaxBytesReader(w, r.Body, batch*70))
		var ids []string
		if e != nil || json.Unmarshal(b, &ids) != nil || len(ids) > batch || len(ids) == 0 {
			w.WriteHeader(400)
			return
		}
		seen := map[string]bool{}
		for _, id := range ids {
			if _, ok := s.Files[id]; !ok || seen[id] {
				w.WriteHeader(403)
				return
			}
			seen[id] = true
		}
		w.Header().Set("Cache-Control", "no-store")
		w.Header().Set("Content-Type", "application/octet-stream")
		for _, id := range ids {
			data, err := l.read(s.Files[id])
			if err != nil {
				return
			}
			if _, err = w.Write(data); err != nil {
				return
			}
		}
	})
}

func (l *Library) receive(ctx context.Context, s *selection, paths []string, c invitation, ip string, link *Link) error {
	if link == nil && !local(ip) {
		return noWifi
	}
	dial := &net.Dialer{Timeout: 12 * time.Second, LocalAddr: &net.TCPAddr{IP: net.ParseIP(ip)},
		Control: func(_, _ string, conn syscall.RawConn) error {
			var bindErr error
			if err := conn.Control(func(fd uintptr) { bindErr = l.wifi.Bind(int64(fd)) }); err != nil {
				return err
			}
			return bindErr
		}}
	// Private classroom certificates have no public CA. Replace PKI/hostname
	// validation with the exact per-session SHA-256 pin scanned in person.
	transport := &http.Transport{DialContext: dial.DialContext, DisableCompression: true, MaxResponseHeaderBytes: 4096,
		TLSClientConfig: &tls.Config{MinVersion: tls.VersionTLS13, InsecureSkipVerify: true, VerifyConnection: func(cs tls.ConnectionState) error {
			if len(cs.PeerCertificates) != 1 || hash(cs.PeerCertificates[0].Raw) != c.pin {
				return badCode
			}
			return nil
		}}}
	timeout := 95 * time.Second
	host, failure := c.address, noWifi
	if link != nil {
		// Even a retry can only use the original Bluetooth channel.
		host, failure, timeout = "classroom.invalid", lostBluetooth, 10*time.Minute
		var used atomic.Bool
		transport.DialContext = func(context.Context, string, string) (net.Conn, error) {
			if used.Swap(true) {
				return nil, lostBluetooth
			}
			return link.tls, nil
		}
	}
	defer transport.CloseIdleConnections()
	client := &http.Client{Transport: transport, Timeout: timeout, CheckRedirect: func(*http.Request, []*http.Request) error { return http.ErrUseLastResponse }}
	// Even a fully cached selection must authenticate the classroom session
	// before marking another quarter or grade as received.
	if len(paths) == 0 {
		req, err := http.NewRequestWithContext(ctx, "HEAD", "https://"+host+"/session", nil)
		if err != nil {
			return badCode
		}
		req.Header.Set("Authorization", "Bearer "+c.token)
		res, err := client.Do(req)
		if err != nil {
			return failure
		}
		res.Body.Close()
		if res.StatusCode != http.StatusNoContent {
			return badCode
		}
	}
	for len(paths) > 0 {
		ids := []string{}
		files := []file{}
		var n int64
		for len(paths) > 0 && len(ids) < batch && n < 2<<20 {
			f := l.data.Files[paths[0]]
			paths = paths[1:]
			ids = append(ids, f.Hash)
			files = append(files, f)
			n += f.Size
		}
		req, e := http.NewRequestWithContext(ctx, "POST", "https://"+host+"/files", bytes.NewBufferString(encode(ids)))
		if e != nil {
			return badCode
		}
		req.Header.Set("Authorization", "Bearer "+c.token)
		req.Header.Set("User-Agent", "MangoMeow")
		res, e := client.Do(req)
		if e != nil {
			return failure
		}
		if res.StatusCode != 200 {
			res.Body.Close()
			return badCode
		}
		e = l.saveStream(ctx, files, res.Body)
		// Read the terminating chunk so the next batch reuses this TLS connection.
		if e == nil {
			if n, err := res.Body.Read(make([]byte, 1)); n != 0 || err != io.EOF {
				e = invalid
			}
		}
		res.Body.Close()
		if e != nil {
			return e
		}
	}
	return nil
}
