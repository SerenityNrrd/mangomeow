package transfer

import (
	"bytes"
	"encoding/json"
	"net/http/httptest"
	"os"
	"path/filepath"
	"strings"
	"testing"
)

func TestStorageBeforeTransfer(t *testing.T) {
	data, wifi := fixture(t)
	l := library(t, data, wifi)
	s, _ := l.pick("3.0")
	free := int64(16<<20) + 3*4096 // Three unique files, including a reused recording.
	l.disk = func(string) (int64, int64, error) { return free, 4096, nil }
	check := func(arg string) storageReport {
		t.Helper()
		value, err := l.Call("storage", arg, "")
		var r storageReport
		if err != nil || json.Unmarshal([]byte(value), &r) != nil {
			t.Fatal("no report", err)
		}
		return r
	}
	h := strings.Repeat("a", 64)
	qr := invitation{"ble:128", h, h, s.ID, s.edition()}.text()
	if r := check(qr); !r.Enough || r.Required != free || r.Missing != s.Bytes || r.Reused != 0 {
		t.Fatal(r)
	}
	if wifi.calls != 0 || l.lessons() != "[]" {
		t.Fatal("inspection made changes")
	}
	free-- // Disk space changed after inspection.
	if _, err := l.Call("prepare", s.ID, ""); err != storageFull || wifi.calls != 0 {
		t.Fatal("started download on full phone")
	}
	link := NewLink()
	defer link.Close()
	if _, err := l.ReceiveBluetooth(qr, link); err != storageFull {
		t.Fatal("Bluetooth ignored full phone")
	}
	if r := check(s.ID); r.Enough {
		t.Fatal("reports enough space")
	}
	if _, err := l.Call("prepare", "3.1", ""); err != nil {
		t.Fatal(err)
	}
	if r := check(qr); !r.Enough || r.Required != 16<<20+4096 || r.Reused == 0 || r.Missing != int64(len(wifi.data["/packs/p2.json"])) {
		t.Fatal("bad reuse", r)
	}
	if err := os.WriteFile(filepath.Join(l.root, hash([]byte("hello"))), []byte("wrong"), 0600); err != nil {
		t.Fatal(err)
	}
	if r := check(s.ID); r.Required != 16<<20+2*4096 {
		t.Fatal("corrupt file counted as reusable")
	}
	l.disk = func(string) (int64, int64, error) { return 0, 0, os.ErrPermission }
	for _, a := range []string{"prepare", "storage"} {
		if _, err := l.Call(a, "3.0", ""); err != storageUnknown {
			t.Fatal("ignored unknown capacity", a)
		}
	}
}

func TestListenerAllowsOnlySelectedLessonData(t *testing.T) {
	data, wifi := fixture(t)
	l := library(t, data, wifi)
	if _, err := l.Call("prepare", "3.0", ""); err != nil {
		t.Fatal(err)
	}
	s, _ := l.pick("3.1")
	handler := l.handler(s, "test-token")
	secret := []byte("private learner record")
	path := filepath.Join(l.root, hash(secret))
	if err := os.WriteFile(path, secret, 0600); err != nil {
		t.Fatal(err)
	}
	before := l.lessons()
	for _, tc := range []struct{ method, path, body string }{
		{"GET", "/", ""}, {"GET", "/installed.json", ""}, {"GET", "/files", ""},
		{"POST", "/storage", ""}, {"POST", "/lessons", ""}, {"POST", "/files", encode([]string{hash(secret)})},
		{"POST", "/files", encode([]string{l.data.Files["/packs/p2.json"].Hash})},
		{"POST", "/files", encode([]string{"../../installed.json"})},
		{"PUT", "/files", "untrusted content"}, {"DELETE", "/files", ""}, {"POST", "/files?name=record", "[]"},
		{"POST", "/files", strings.Repeat("x", 5000)},
	} {
		req := httptest.NewRequest(tc.method, tc.path, strings.NewReader(tc.body))
		req.Header.Set("Authorization", "Bearer test-token")
		res := httptest.NewRecorder()
		handler.ServeHTTP(res, req)
		if res.Code < 400 || res.Body.Len() != 0 {
			t.Fatal("out of scope request permitted", tc.method, tc.path)
		}
	}
	actual, err := os.ReadFile(path)
	if err != nil || !bytes.Equal(actual, secret) || l.lessons() != before {
		t.Fatal("peer changed private data")
	}
}
