package transfer

import (
	"context"
	"errors"
	"strings"
	"syscall"
)

// This report is for the device's own UI only. It never enters an
// invitation, a file request, the TLS listener or a learner record.
type storageReport struct {
	Free     int64 `json:"free"`
	Missing  int64 `json:"missing"`
	Reused   int64 `json:"reused"`
	Required int64 `json:"required"`
	Buffer   int64 `json:"buffer"`
	Enough   bool  `json:"enough"`
}

var storageUnknown = errors.New("Could not check storage on this phone. Try again before saving.")
var storageFull = errors.New("Free up storage on this phone, then try again.")

func diskSpace(root string) (free, block int64, err error) {
	var disk syscall.Statfs_t
	if err = syscall.Statfs(root, &disk); err != nil || disk.Bsize <= 0 {
		return 0, 0, storageUnknown
	}
	block = int64(disk.Bsize)
	return max(0, int64(disk.Bavail)) * block, block, nil
}

func (l *Library) space(s *selection, paths []string) (storageReport, error) {
	var r storageReport
	free, block, err := l.disk(l.root)
	if err != nil || block <= 0 || free < 0 {
		return r, storageUnknown
	}
	r.Free = free
	// Leave room for the installed index and unrelated writes. Even a tiny
	// recording can occupy a full filesystem block.
	r.Buffer = 16 << 20
	r.Required = r.Buffer
	for _, path := range paths {
		n := l.data.Files[path].Size
		r.Missing += n
		r.Required += (n + block - 1) / block * block
	}
	r.Reused = s.Bytes - r.Missing
	r.Enough = free >= r.Required
	return r, nil
}

func (l *Library) inspect(arg string) (string, error) {
	var expected string
	if strings.HasPrefix(arg, "MM1|") {
		c, err := parse(arg)
		if err != nil {
			return "", err
		}
		arg, expected = c.id, c.edition
	}
	s, err := l.pick(arg)
	if err != nil {
		return "", err
	}
	if expected != "" && expected != s.edition() {
		return "", invalid
	}
	missing, err := l.missing(context.Background(), s)
	if err != nil {
		return "", err
	}
	r, err := l.space(s, missing)
	if err != nil {
		return "", err
	}
	return encode(r), nil
}
