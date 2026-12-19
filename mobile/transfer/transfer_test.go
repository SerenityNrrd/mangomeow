package transfer

import (
	"bytes"
	"context"
	"crypto/ed25519"
	"crypto/rand"
	"encoding/base64"
	"errors"
	"net"
	"net/http/httptest"
	"os"
	"path/filepath"
	"strings"
	"sync"
	"testing"
	"time"
)

type mockWiFi struct {
	mu       sync.Mutex
	data     map[string][]byte
	calls    int
	failBind bool
}

func (w *mockWiFi) Bind(fd int64) error {
	if w.failBind {
		return noWifi
	}
	return nil
}
func (w *mockWiFi) Fetch(path string, n int64) ([]byte, error) {
	w.mu.Lock()
	defer w.mu.Unlock()
	w.calls++
	if w.data == nil {
		return nil, errors.New("students cannot use the internet")
	}
	return w.data[path], nil
}
func fixture(t *testing.T) ([]byte, *mockWiFi) {
	a, b, c, d := "/packs/p1.json", "/packs/p2.json", "/packs/media/en/shared.mp3", "/packs/media/en/alias.mp3"
	w := &mockWiFi{data: map[string][]byte{a: []byte(`{"id":"p1"}`), b: []byte(`{"id":"p2"}`), c: []byte("hello"), d: []byte("hello")}}
	catalog := catalog{Files: map[string]file{}, Packs: []pack{{"3", 1, 1, []string{a, c}}, {"3", 10, 2, []string{b, d}}}}
	for path, data := range w.data {
		catalog.Files[path] = file{hash(data), int64(len(data))}
	}
	payload := []byte(encode(catalog))
	pub, key, _ := ed25519.GenerateKey(rand.Reader)
	return []byte(encode(map[string]any{"publicKey": base64.RawURLEncoding.EncodeToString(pub), "payload": payload, "signature": ed25519.Sign(key, payload)})), w
}
func library(t *testing.T, b []byte, w WiFi) *Library {
	t.Helper()
	l, e := Open(t.TempDir(), b, w)
	if e != nil {
		t.Fatal(e)
	}
	t.Cleanup(l.Stop)
	return l
}
func TestCatalogIntegrity(t *testing.T) {
	b, w := fixture(t)
	bad := bytes.Clone(b)
	i := bytes.Index(bad, []byte(`"payload":"`)) + len(`"payload":"`)
	bad[i] ^= 1
	if _, e := Open(t.TempDir(), bad, w); e == nil {
		t.Fatal("tampered catalog")
	}
	l := library(t, b, w)
	if _, e := l.Call("prepare", "3.4", ""); e == nil {
		t.Fatal("empty quarter")
	}
	if _, e := l.Call("share", "3.1", ""); e == nil {
		t.Fatal("unprepared class")
	}
	if _, e := l.Call("media", "../../private", ""); e == nil {
		t.Fatal("unexpected file")
	}
	if _, e := l.Call("prepare", "3.1", ""); e != nil {
		t.Fatal(e)
	}
	if l.lessons() != `[{"id":"p1"}]` {
		t.Fatal("wrong quarter")
	}
	w.data["/packs/p2.json"] = []byte(`{"id":"xx"}`)
	if _, e := l.Call("prepare", "3.0", ""); e == nil {
		t.Fatal("bad bytes")
	}
	if l.lessons() != `[{"id":"p1"}]` {
		t.Fatal("changed activated set after failed download")
	}
	w.data["/packs/p2.json"] = []byte(`{"id":"p2"}`)
	if _, e := l.Call("prepare", "3.0", ""); e != nil {
		t.Fatal(e)
	}
	if w.calls != 4 {
		t.Fatal("duplicated content", w.calls)
	}
	if _, e := l.Call("prepare", "3.0", ""); e != nil || w.calls != 4 {
		t.Fatal("unnecessary download")
	}
	if os.WriteFile(filepath.Join(l.root, hash([]byte("hello"))), []byte("wrong"), 0600) != nil {
		t.Fatal("fixture")
	}
	if _, e := l.Call("media", "/packs/media/en/shared.mp3", ""); e == nil {
		t.Fatal("played damaged audio")
	}
	if _, e := l.Call("prepare", "3.0", ""); e != nil || w.calls != 5 {
		t.Fatal("did not repair")
	}
}
func TestInterruptedTransfer(t *testing.T) {
	b, w := fixture(t)
	l := library(t, b, w)
	s, _ := l.pick("3.1")
	fs := []file{l.data.Files[s.Paths[0]], l.data.Files[s.Paths[1]]}
	if l.saveStream(context.Background(), fs, bytes.NewReader([]byte(`{"id":"p1"}he`))) == nil {
		t.Fatal("accepted short transfer")
	}
	if l.lessons() != "[]" {
		t.Fatal("published partial lessons")
	}
	if _, e := l.Call("prepare", "3.1", ""); e != nil || w.calls != 1 {
		t.Fatal("did not resume")
	}
	handler := l.handler(s, "test")
	for _, body := range []string{"[]", "junk", encode([]string{l.data.Files["/packs/p2.json"].Hash})} {
		req := httptest.NewRequest("POST", "/files", strings.NewReader(body))
		req.Header.Set("Authorization", "Bearer test")
		res := httptest.NewRecorder()
		handler.ServeHTTP(res, req)
		if res.Code < 400 || res.Body.Len() != 0 {
			t.Fatal("exposed unexpected file")
		}
	}
}
func TestInvitationScope(t *testing.T) {
	h := strings.Repeat("a", 64)
	for _, dest := range []string{"evil.com:5555", "127.0.0.1:8080", "192.168.1.4:80", "8.8.8.8:9000", "[::1]:9000", "169.254.0.1:9999"} {
		if _, e := parse(invitation{dest, h, h, "3.0", h}.text()); e == nil {
			t.Fatal(dest)
		}
	}
}

// Optional real TLS integration test. Bind only to an explicitly chosen
// private interface. Fixture lessons contain no learner data.
func TestClassroomLAN(t *testing.T) {
	ip := os.Getenv("MANGO_TEST_WIFI")
	if ip == "" {
		t.Skip("set MANGO_TEST_WIFI to a local private IPv4 address")
	}
	if net.ParseIP(ip) == nil {
		t.Fatal("invalid LAN IP")
	}
	b, w := fixture(t)
	teacher := library(t, b, w)
	if _, e := teacher.Call("prepare", "3.0", ""); e != nil {
		t.Fatal(e)
	}
	text, e := teacher.Call("share", "3.0", ip)
	if e != nil {
		t.Fatal(e)
	}
	c, e := parse(text)
	if e != nil {
		t.Fatal(e)
	}
	studentNet := &mockWiFi{}
	student := library(t, b, studentNet)
	for _, field := range []*string{&c.pin, &c.token, &c.edition} {
		orig := *field
		*field = strings.Repeat("a", 64)
		if _, e := student.Call("receive", c.text(), ip); e == nil {
			t.Fatal("accepted incorrect invitation")
		}
		*field = orig
	}
	studentNet.failBind = true
	if _, e = student.Call("receive", text, ip); e == nil {
		t.Fatal("accepted without Wi-Fi binding")
	}
	studentNet.failBind = false
	var wg sync.WaitGroup
	for range 12 {
		l := library(t, b, studentNet)
		wg.Add(1)
		go func() {
			defer wg.Done()
			if _, e := l.Call("receive", text, ip); e != nil {
				t.Error(e)
				return
			}
			if l.lessons() != teacher.lessons() {
				t.Error("incomplete files")
			}
		}()
	}
	wg.Wait()
	teacher.mu.Lock()
	teacher.hosting.timer.Reset(time.Millisecond)
	teacher.mu.Unlock()
	time.Sleep(100 * time.Millisecond)
	if _, e = student.Call("receive", text, ip); e == nil {
		t.Fatal("expired session")
	}
	if studentNet.calls != 0 {
		t.Fatal("internet fallback")
	}
}
