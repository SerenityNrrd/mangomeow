package transfer

import (
	"os"
	"strings"
	"testing"
	"time"
)

// Model the native stream pumps, including short reads and partial writes.
// No IP socket, Wi-Fi callback or internet access participates in this test.
func overRadio(t *testing.T, sender, receiver *Library, code string) error {
	t.Helper()
	a, b := sender.AcceptBluetooth(), NewLink()
	if a == nil {
		t.Fatal("cannot open Bluetooth channel")
	}
	defer a.Close()
	defer b.Close()
	pump := func(src, dst *Link) {
		defer dst.Close()
		for {
			data := src.Pull()
			if len(data) == 0 {
				return
			}
			for len(data) > 0 {
				n := min(137, len(data))
				if !dst.Push(data[:n]) {
					return
				}
				data = data[n:]
			}
		}
	}
	go pump(a, b)
	go pump(b, a)
	done := make(chan error, 1)
	go func() { _, err := receiver.ReceiveBluetooth(code, b); done <- err }()
	select {
	case err := <-done:
		return err
	case <-time.After(45 * time.Second):
		t.Fatal("stream blocked")
	}
	return nil
}

func TestDirectBluetooth(t *testing.T) {
	data, wifi := fixture(t)
	teacher := library(t, data, wifi)
	if _, err := teacher.Call("prepare", "3.0", ""); err != nil {
		t.Fatal(err)
	}
	if _, err := teacher.Call("bluetooth", "3.1", "1"); err == nil {
		t.Fatal("invalid LE PSM")
	}
	code, err := teacher.Call("bluetooth", "3.1", "135")
	if err != nil {
		t.Fatal(err)
	}
	if BluetoothPSM(code) != 135 || len(BluetoothService(code)) != 36 {
		t.Fatal("missing discovery parameters")
	}
	net := &mockWiFi{failBind: true}
	student := library(t, data, net)
	if _, err := student.Call("receive", code, "192.168.1.5"); err == nil {
		t.Fatal("cross-transport invitation")
	}
	c, _ := parse(code)
	for _, v := range []*string{&c.token, &c.pin, &c.edition} {
		old := *v
		*v = strings.Repeat("a", 64)
		if overRadio(t, teacher, student, c.text()) == nil || student.lessons() != "[]" {
			t.Fatal("accepted altered code")
		}
		*v = old
	}
	if err := overRadio(t, teacher, student, code); err != nil {
		t.Fatal(err)
	}
	if student.lessons() != `[{"id":"p1"}]` {
		t.Fatal("incorrect quarter")
	}
	if err := overRadio(t, teacher, student, code); err != nil {
		t.Fatal("cached quarter", err)
	}
	teacher.Stop()
	if teacher.AcceptBluetooth() != nil {
		t.Fatal("channel after stop")
	}
	next, err := teacher.Call("bluetooth", "3.0", "135")
	if err != nil || BluetoothService(next) == BluetoothService(code) {
		t.Fatal("session was reused")
	}
	if overRadio(t, teacher, student, code) == nil {
		t.Fatal("accepted expired session")
	}
	if err := overRadio(t, teacher, student, next); err != nil {
		t.Fatal(err)
	}
	if student.lessons() != teacher.lessons() || net.calls != 0 {
		t.Fatal("incomplete or used network")
	}
}

func TestBluetoothDisconnect(t *testing.T) {
	data, wifi := fixture(t)
	teacher := library(t, data, wifi)
	teacher.Call("prepare", "3.0", "")
	code, _ := teacher.Call("bluetooth", "3.0", "128")
	student := library(t, data, &mockWiFi{failBind: true})
	link := NewLink()
	done := make(chan error, 1)
	go func() { _, err := student.ReceiveBluetooth(code, link); done <- err }()
	if len(link.Pull()) == 0 {
		t.Fatal("missing handshake")
	}
	link.Close()
	select {
	case err := <-done:
		if err == nil || student.lessons() != "[]" {
			t.Fatal("partial publication")
		}
	case <-time.After(time.Second):
		t.Fatal("stuck on disconnect")
	}
	if err := overRadio(t, teacher, student, code); err != nil {
		t.Fatal(err)
	}
}

// After mobile:sync, exercise a real grade (multiple batches and recordings)
// through the same Link API used by the two OS adapters.
func TestBluetoothBundledGrade(t *testing.T) {
	data, err := os.ReadFile("../www/catalog.json")
	if os.IsNotExist(err) {
		t.Skip("run npm run mobile:sync to test the bundled catalog")
	}
	if err != nil {
		t.Fatal(err)
	}
	wifi := &mockWiFi{data: map[string][]byte{}}
	teacher := library(t, data, wifi)
	s, err := teacher.pick("3.0")
	if err != nil {
		t.Fatal(err)
	}
	for _, path := range s.Paths {
		f, err := os.ReadFile("../.." + path)
		if err != nil {
			t.Fatal(err)
		}
		wifi.data[path] = f
	}
	if _, err = teacher.Call("prepare", "3.0", ""); err != nil {
		t.Fatal(err)
	}
	text, err := teacher.Call("bluetooth", "3.0", "255")
	if err != nil {
		t.Fatal(err)
	}
	blocked := &mockWiFi{failBind: true}
	student := library(t, data, blocked)
	if err = overRadio(t, teacher, student, text); err != nil {
		t.Fatal(err)
	}
	if blocked.calls != 0 || teacher.lessons() != student.lessons() {
		t.Fatal("unexpected network or lessons")
	}
	for _, f := range s.Files {
		if _, err = student.read(f); err != nil {
			t.Fatal(err)
		}
	}
	t.Logf("Verified %d unique files (%d bytes)", len(s.Files), s.Bytes)
}
