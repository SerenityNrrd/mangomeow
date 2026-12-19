#!/bin/sh
set -eu
cd "$(dirname "$0")/transfer"
# Use the same pinned toolchain on each build machine.
export PATH="$(go env GOPATH)/bin:$PATH"
go install golang.org/x/mobile/cmd/gomobile golang.org/x/mobile/cmd/gobind
if [ "${1:-both}" != ios ]; then
  mkdir -p ../android/app/libs
  gomobile bind -target=android -androidapi 26 -o ../android/app/libs/transfer.aar .
fi
if [ "${1:-both}" != android ]; then
  gomobile bind -target=ios,iossimulator -iosversion 16.0 -o ../ios/App/Transfer.xcframework .
fi
