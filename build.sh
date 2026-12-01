#!/bin/sh
# Baut WordCop für Windows, macOS und Linux nach build/. Braucht Go 1.21+ und Node 18+ (nur fürs Windows-Symbol).
set -e
cd "$(dirname "$0")"
go test ./...
mkdir -p build
b() { GOOS=$1 GOARCH=$2 CGO_ENABLED=0 go build -trimpath -ldflags "$3 -s -w" -o "build/$4" .; }
b windows amd64 "-H windowsgui" raw.exe
b darwin  arm64 "" WordCop-macOS-AppleSilicon
b darwin  amd64 "" WordCop-macOS-Intel
b linux   amd64 "" WordCop-Linux-x64
b linux   arm64 "" WordCop-Linux-arm64
[ -d tools/node_modules ] || npm --prefix tools install --silent
node tools/icon.js build/raw.exe build/WordCop.exe tools/wordcop.ico
rm build/raw.exe
echo "Fertig:"; ls -1 build
