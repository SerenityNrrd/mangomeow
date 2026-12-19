package transfer

import (
	"errors"
	"net"
	"strconv"
	"strings"
	"sync"
)

// Bluetooth carries the same pinned TLS stream as the classroom LAN.
// The native adapters have no path to a TCP address or internet fallback.
var lostBluetooth = errors.New("Bluetooth connection lost. Move closer, check the teacher’s code and try again.")

func channel(address string) int {
	psm, err := strconv.Atoi(strings.TrimPrefix(address, "ble:"))
	if err != nil || psm < 128 || psm > 255 || address != "ble:"+strconv.Itoa(psm) {
		return 0
	}
	return psm
}

// Only advertise a per-session discovery UUID. It is derived from a
// public certificate fingerprint, never from the QR's bearer secret.
func BluetoothService(text string) string {
	c, err := parse(text)
	if err != nil || channel(c.address) == 0 {
		return ""
	}
	v := c.pin
	return v[:8] + "-" + v[8:12] + "-" + v[12:16] + "-" + v[16:20] + "-" + v[20:32]
}

func BluetoothPSM(text string) int {
	c, err := parse(text)
	if err != nil {
		return 0
	}
	return channel(c.address)
}

// Link is a bounded duplex byte stream. Native code supplies the Bluetooth
// side and pumps the two directions independently, off the UI thread.
// Closing either side wakes up blocked readers and writers.
type Link struct {
	radio, tls net.Conn
}

func NewLink() *Link {
	a, b := net.Pipe()
	return &Link{a, b}
}

func (p *Link) Close() { p.radio.Close() }
func (p *Link) Pull() []byte {
	b := make([]byte, 16384)
	n, _ := p.radio.Read(b)
	if n == 0 {
		return nil
	}
	return b[:n]
}
func (p *Link) Push(b []byte) bool {
	n, err := p.radio.Write(b)
	return n == len(b) && err == nil
}

// A private listener accepts only native channels. No local TCP port is
// opened, including on loopback, and it cannot be used by a LAN session.
type radioListener struct {
	mu      sync.Mutex
	pending chan net.Conn
	psm     string
	closed  bool
}

type radioAddress string

func (r radioAddress) Network() string  { return "bluetooth" }
func (r radioAddress) String() string   { return string(r) }
func (r *radioListener) Addr() net.Addr { return radioAddress(r.psm) }
func (r *radioListener) Accept() (net.Conn, error) {
	conn, ok := <-r.pending
	if !ok {
		return nil, net.ErrClosed
	}
	return conn, nil
}

func (r *radioListener) Close() error {
	r.mu.Lock()
	defer r.mu.Unlock()
	if r.closed {
		return nil
	}
	r.closed = true
	close(r.pending)
	for conn := range r.pending {
		conn.Close()
	}
	return nil
}

func (l *Library) AcceptBluetooth() *Link {
	l.mu.Lock()
	defer l.mu.Unlock()
	if l.hosting == nil || l.hosting.radio == nil {
		return nil
	}
	r := l.hosting.radio
	r.mu.Lock()
	defer r.mu.Unlock()
	if r.closed {
		return nil
	}
	link := NewLink()
	select {
	case r.pending <- link.tls:
		return link
	default:
		link.Close()
		return nil
	}
}

func (l *Library) ReceiveBluetooth(text string, link *Link) (string, error) {
	if link == nil {
		return "", badCode
	}
	defer link.tls.Close()
	return l.call("receive", text, "", link)
}
