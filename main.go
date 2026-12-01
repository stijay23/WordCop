// WordCop – Offline-Startprogramm für Windows, macOS und Linux.
// Liefert die eingebettete App nur an 127.0.0.1 aus und öffnet sie in einem
// eigenen App-Fenster (Edge, Chrome, Brave oder Chromium). Kein Internetzugriff:
// Der Server lauscht nur lokal, das Fenster bekommt einen toten Proxy.
// Beim ersten Start bietet es an, sich zu installieren. Was das pro System
// bedeutet, steht in os_windows.go, os_darwin.go und os_linux.go.
package main

import (
	"embed"
	"fmt"
	"io"
	"io/fs"
	"net"
	"net/http"
	"os"
	"os/exec"
	"path/filepath"
	"strings"
	"sync/atomic"
	"time"
)

//go:embed app
var files embed.FS

const (
	addr    = "127.0.0.1:47811"
	appName = "WordCop"
	version = "3.1.0"
)

var lastPing atomic.Int64

func copyFile(src, dst string, mode os.FileMode) error {
	in, err := os.Open(src)
	if err != nil {
		return err
	}
	defer in.Close()
	tmp := dst + ".neu"
	out, err := os.OpenFile(tmp, os.O_CREATE|os.O_WRONLY|os.O_TRUNC, mode)
	if err != nil {
		return err
	}
	if _, err = io.Copy(out, in); err != nil {
		out.Close()
		return err
	}
	out.Close()
	_ = os.Remove(dst)
	return os.Rename(tmp, dst)
}

// copySelf kopiert die laufende Datei nach dst (nichts tun, wenn sie schon dort läuft).
func copySelf(dst string) error {
	self, err := os.Executable()
	if err != nil {
		return err
	}
	if strings.EqualFold(filepath.Clean(self), filepath.Clean(dst)) {
		return nil
	}
	if err := os.MkdirAll(filepath.Dir(dst), 0o755); err != nil {
		return err
	}
	return copyFile(self, dst, 0o755)
}

func runningInstalled() bool {
	self, _ := os.Executable()
	return strings.EqualFold(filepath.Clean(self), filepath.Clean(installedExe()))
}

func openWindow(url string) *exec.Cmd {
	profile := filepath.Join(dataDir(), "Profil")
	_ = os.MkdirAll(profile, 0o755)
	args := []string{
		"--app=" + url,
		"--user-data-dir=" + profile,
		"--class=" + appName, // Linux: Fenster gehört zum WordCop-Symbol
		"--window-size=1400,900",
		"--no-first-run", "--no-default-browser-check",
		"--disable-background-networking", "--disable-sync", "--disable-component-update",
		"--disable-domain-reliability", "--disable-client-side-phishing-detection",
		"--disable-background-timer-throttling", "--disable-renderer-backgrounding",
		"--disable-features=Translate,msEdgeSidebarV2,msUndersideButton,EdgeCollections,msEdgeShopping,AutofillServerCommunication",
		// Alles außer 127.0.0.1 geht an einen nicht erreichbaren Proxy -> kein Internet.
		"--proxy-server=http://127.0.0.1:9", "--proxy-bypass-list=127.0.0.1;localhost",
	}
	for _, p := range browserPaths() {
		if _, err := os.Stat(p); err == nil {
			cmd := exec.Command(p, args...)
			if cmd.Start() == nil {
				return cmd
			}
		}
	}
	// shortcut: ohne Chromium-Browser öffnet sich der Standardbrowser – dort greift die Proxy-Sperre nicht.
	openDefault(url)
	return nil
}

func newMux() *http.ServeMux {
	sub, _ := fs.Sub(files, "app")
	mux := http.NewServeMux()
	mux.HandleFunc("/ping", func(w http.ResponseWriter, r *http.Request) {
		lastPing.Store(time.Now().Unix())
		w.Header().Set("Cache-Control", "no-store")
		w.WriteHeader(204)
	})
	mux.HandleFunc("/install", func(w http.ResponseWriter, r *http.Request) {
		if r.Method != http.MethodPost || r.Header.Get("X-WordCop") != "1" {
			w.WriteHeader(405)
			return
		}
		if err := install(); err != nil {
			w.WriteHeader(500)
			fmt.Fprint(w, "Installation fehlgeschlagen: "+err.Error())
			return
		}
		fmt.Fprint(w, "Installiert – "+installedWhere)
	})
	static := http.FileServer(http.FS(sub))
	mux.HandleFunc("/", func(w http.ResponseWriter, r *http.Request) {
		w.Header().Set("Cache-Control", "no-cache")
		w.Header().Set("X-Content-Type-Options", "nosniff")
		// Kein Internet: die Seite darf nur Dateien von hier laden.
		w.Header().Set("Content-Security-Policy", "default-src 'self' data: blob:; script-src 'self' 'unsafe-inline'; style-src 'self' 'unsafe-inline'")
		static.ServeHTTP(w, r)
	})
	return mux
}

func main() {
	for _, a := range os.Args[1:] {
		switch a {
		case "--uninstall":
			uninstall()
			return
		case "--install":
			if err := install(); err != nil {
				info("Installation fehlgeschlagen: " + err.Error())
			}
			return
		}
	}
	url := "http://" + addr + "/"
	ln, err := net.Listen("tcp", addr)
	if err != nil {
		openWindow(url) // läuft schon
		return
	}

	// Erster Start außerhalb des Installationsordners: Installation anbieten.
	if _, statErr := os.Stat(installedExe()); !runningInstalled() && os.IsNotExist(statErr) {
		if ask("WordCop auf diesem Computer installieren?\n\n" + installOffer + "\n\n„Nein“ startet WordCop nur dieses Mal.") {
			if err := install(); err != nil {
				info("Installation fehlgeschlagen: " + err.Error())
			} else {
				info("Fertig! " + installedWhere + ".")
			}
		}
	}

	srv := &http.Server{Handler: newMux()}
	go srv.Serve(ln)

	lastPing.Store(time.Now().Unix() + 60)
	cmd := openWindow(url)
	windowClosed := atomic.Bool{}
	if cmd != nil {
		go func() { _ = cmd.Wait(); windowClosed.Store(true) }()
	}
	for {
		time.Sleep(3 * time.Second)
		idle := time.Now().Unix() - lastPing.Load()
		if (cmd == nil || windowClosed.Load()) && idle > 12 {
			break
		}
		if idle > 600 {
			break
		}
	}
	_ = srv.Close()
}
