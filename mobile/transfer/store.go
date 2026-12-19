// Package transfer is shared by the two native apps. Only app-bundled,
// signed catalog entries can be prepared, offered, received or played.
package transfer

import (
	"context"
	"crypto/ed25519"
	"crypto/sha256"
	"encoding/base64"
	"encoding/hex"
	"encoding/json"
	"errors"
	"io"
	"os"
	"path/filepath"
	"strings"
	"sync"
	"sync/atomic"

	"golang.org/x/sync/errgroup"
)

// WiFi is implemented by each OS. Fetch is exclusively for explicit
// internet preparation. Peer downloads use Bind and never call Fetch.
type WiFi interface {
	Fetch(path string, size int64) ([]byte, error)
	Bind(fd int64) error
}

type file struct {
	Hash string
	Size int64
}
type pack struct {
	Grade         string
	Week, Quarter int
	Paths         []string
}
type catalog struct {
	Files map[string]file
	Packs []pack
}
type selection struct {
	ID    string
	Paths []string
	Packs []string
	Files map[string]file
	Bytes int64
}

type Library struct {
	root        string
	disk        func(string) (int64, int64, error)
	data        catalog
	wifi        WiFi
	mu          sync.Mutex
	cancel      context.CancelFunc
	hosting     *session
	done, total atomic.Int64
}

var invalid = errors.New("The lesson files do not match this app. Check for an app update on Wi-Fi.")
var stopped = errors.New("Transfer stopped. Reconnect and try again. Verified files are saved.")

func hash(b []byte) string { h := sha256.Sum256(b); return hex.EncodeToString(h[:]) }
func encode(v any) string  { b, _ := json.Marshal(v); return string(b) }

func Open(root string, bundle []byte, wifi WiFi) (*Library, error) {
	var envelope struct {
		PublicKey          string
		Payload, Signature []byte
	}
	if json.Unmarshal(bundle, &envelope) != nil {
		return nil, invalid
	}
	key, err := base64.RawURLEncoding.DecodeString(envelope.PublicKey)
	if err != nil || len(key) != ed25519.PublicKeySize || !ed25519.Verify(key, envelope.Payload, envelope.Signature) {
		return nil, invalid
	}
	l := &Library{root: root, wifi: wifi, disk: diskSpace}
	if json.Unmarshal(envelope.Payload, &l.data) != nil || len(l.data.Packs) == 0 {
		return nil, invalid
	}
	for _, f := range l.data.Files {
		if _, err := hex.DecodeString(f.Hash); err != nil || len(f.Hash) != 64 || f.Size < 1 || f.Size > 8<<20 {
			return nil, invalid
		}
	}
	if err := os.MkdirAll(root, 0700); err != nil {
		return nil, err
	}
	return l, nil
}

func (l *Library) pick(id string) (*selection, error) {
	s := &selection{ID: id, Files: map[string]file{}}
	for _, p := range l.data.Packs {
		if id != p.Grade+".0" && id != p.Grade+"."+encode(p.Quarter) {
			continue
		}
		if len(p.Paths) == 0 {
			return nil, invalid
		}
		s.Packs = append(s.Packs, p.Paths[0])
		for _, path := range p.Paths {
			f, ok := l.data.Files[path]
			if !ok {
				return nil, invalid
			}
			if _, ok := s.Files[f.Hash]; ok {
				continue
			}
			s.Paths = append(s.Paths, path)
			s.Files[f.Hash] = f
			s.Bytes += f.Size
		}
	}
	if s.Bytes < 1 || s.Bytes >= 1_000_000_000 {
		return nil, invalid
	}
	return s, nil
}

func (l *Library) read(f file) ([]byte, error) {
	b, e := os.ReadFile(filepath.Join(l.root, f.Hash))
	if e != nil || int64(len(b)) != f.Size || hash(b) != f.Hash {
		return nil, invalid
	}
	return b, nil
}

// A rename publishes a complete blob. A second atomic rename activates
// all selected lessons together, only after every dependency is verified.
func (l *Library) write(name string, b []byte) error {
	tmp, e := os.CreateTemp(l.root, ".part-")
	if e != nil {
		return e
	}
	defer os.Remove(tmp.Name())
	_, e = tmp.Write(b)
	if closeErr := tmp.Close(); e != nil || closeErr != nil {
		return errors.New("Free up space and try again.")
	}
	return os.Rename(tmp.Name(), filepath.Join(l.root, name))
}
func (l *Library) put(f file, b []byte) error {
	if int64(len(b)) != f.Size || hash(b) != f.Hash {
		return invalid
	}
	if e := l.write(f.Hash, b); e != nil {
		return e
	}
	l.done.Add(f.Size)
	return nil
}
func (l *Library) installed() map[string]string {
	v := map[string]string{}
	b, _ := os.ReadFile(filepath.Join(l.root, "installed.json"))
	if json.Unmarshal(b, &v) != nil || v == nil {
		return map[string]string{}
	}
	return v
}
func (l *Library) version(p pack) string {
	files := make([]file, 0, len(p.Paths))
	for _, path := range p.Paths {
		files = append(files, l.data.Files[path])
	}
	return hash([]byte(encode(files)))
}
func (l *Library) activate(s *selection) error {
	active := l.installed()
	for _, p := range l.data.Packs {
		if _, ok := s.Files[l.data.Files[p.Paths[0]].Hash]; ok {
			active[p.Paths[0]] = l.version(p)
		}
	}
	return l.write("installed.json", []byte(encode(active)))
}
func (l *Library) lessons() string {
	active := l.installed()
	out := []json.RawMessage{}
	for _, p := range l.data.Packs {
		path := p.Paths[0]
		if active[path] != l.version(p) {
			continue
		}
		if b, e := l.read(l.data.Files[path]); e == nil {
			out = append(out, b)
		}
	}
	return encode(out)
}

func (l *Library) missing(ctx context.Context, s *selection) ([]string, error) {
	var missing []string
	for _, path := range s.Paths {
		if ctx.Err() != nil {
			return nil, stopped
		}
		f := l.data.Files[path]
		if _, err := l.read(f); err != nil {
			missing = append(missing, path)
		}
	}
	return missing, nil
}

func (l *Library) prepare(ctx context.Context, paths []string) error {
	group, ctx := errgroup.WithContext(ctx)
	group.SetLimit(4)
	for _, path := range paths {
		if ctx.Err() != nil {
			break
		}
		group.Go(func() error {
			if ctx.Err() != nil {
				return stopped
			}
			f := l.data.Files[path]
			b, err := l.wifi.Fetch(path, f.Size)
			if err != nil {
				return errors.New("Use unmetered Wi-Fi with internet for preparation. Check that this edition is available.")
			}
			return l.put(f, b)
		})
	}
	return group.Wait()
}

// Call handles the WebView actions. It never accepts file names
// for writes, a remote URL for preparation, a public key or a manifest.
func (l *Library) Call(action, arg, ip string) (string, error) {
	return l.call(action, arg, ip, nil)
}

func (l *Library) call(action, arg, ip string, link *Link) (string, error) {
	switch action {
	case "storage":
		return l.inspect(arg)
	case "lessons":
		return l.lessons(), nil
	case "media":
		f, ok := l.data.Files[arg]
		if !ok || !strings.HasPrefix(arg, "/packs/media/") {
			return "", invalid
		}
		b, e := l.read(f)
		if e != nil {
			return "", e
		}
		return base64.StdEncoding.EncodeToString(b), nil
	case "status":
		l.mu.Lock()
		defer l.mu.Unlock()
		return encode(map[string]any{"done": l.done.Load(), "total": l.total.Load(), "sharing": l.hosting != nil}), nil
	case "stop":
		l.Stop()
		return "", nil
	}
	l.mu.Lock()
	if l.cancel != nil || l.hosting != nil {
		l.mu.Unlock()
		return "", errors.New("Stop the current session first.")
	}
	ctx, cancel := context.WithCancel(context.Background())
	l.cancel = cancel
	l.done.Store(0)
	l.total.Store(0)
	l.mu.Unlock()
	defer func() { cancel(); l.mu.Lock(); l.cancel = nil; l.mu.Unlock() }()

	var code invitation
	var e error
	if action == "receive" {
		code, e = parse(arg)
		if e != nil {
			return "", e
		}
		if (channel(code.address) != 0) != (link != nil) {
			return "", badCode
		}
		arg = code.id
	}
	s, e := l.pick(arg)
	if e != nil {
		return "", e
	}
	if action == "receive" && code.edition != s.edition() {
		return "", invalid
	}
	paths, e := l.missing(ctx, s)
	if e != nil {
		return "", e
	}
	l.total.Store(s.Bytes)
	if action == "receive" || action == "prepare" {
		// Repeat before the first request. Device space may have changed
		// since the student scanned the QR or selected this quarter.
		r, err := l.space(s, paths)
		if err != nil {
			return "", err
		}
		if !r.Enough {
			return "", storageFull
		}
		l.done.Store(r.Reused)
	}
	switch action {
	case "prepare":
		e = l.prepare(ctx, paths)
	case "receive":
		e = l.receive(ctx, s, paths, code, ip, link)
	case "share", "bluetooth":
		if len(paths) != 0 {
			return "", errors.New("Prepare these lessons on Wi-Fi before sharing.")
		}
		return l.share(ctx, s, ip, action == "bluetooth")
	default:
		return "", invalid
	}
	if e != nil {
		return "", e
	}
	if ctx.Err() != nil || l.done.Load() != s.Bytes {
		return "", stopped
	}
	return s.ID, l.activate(s)
}

func (l *Library) Stop() {
	l.mu.Lock()
	if l.cancel != nil {
		l.cancel()
	}
	h := l.hosting
	l.hosting = nil
	l.mu.Unlock()
	if h != nil {
		h.stop()
	}
}

func (l *Library) saveStream(ctx context.Context, files []file, r io.Reader) error {
	for _, f := range files {
		if ctx.Err() != nil {
			return stopped
		}
		b := make([]byte, f.Size)
		if _, e := io.ReadFull(r, b); e != nil {
			return stopped
		}
		if e := l.put(f, b); e != nil {
			return e
		}
	}
	return nil
}
