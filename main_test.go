package main

import (
	"io/fs"
	"net/http"
	"net/http/httptest"
	"regexp"
	"strings"
	"testing"
)

// Offline-Garantie: index.html lädt nichts aus dem Internet, alle Skripte sind eingebettet.
func TestOfflineBundle(t *testing.T) {
	b, err := fs.ReadFile(files, "app/index.html")
	if err != nil {
		t.Fatal(err)
	}
	for _, m := range regexp.MustCompile(`(?:src|href)="([^"]+)"`).FindAllStringSubmatch(string(b), -1) {
		u := m[1]
		if strings.Contains(u, "://") {
			t.Errorf("externe Adresse in index.html: %s", u)
			continue
		}
		if _, err := fs.Stat(files, "app/"+u); err != nil {
			t.Errorf("fehlende Datei: %s", u)
		}
	}
}

func TestServer(t *testing.T) {
	h := newMux()
	for _, c := range []struct {
		method, path string
		want         int
	}{{"GET", "/", 200}, {"GET", "/ping", 204}, {"POST", "/install", 405}, {"GET", "/js/core.js", 200}} {
		w := httptest.NewRecorder()
		h.ServeHTTP(w, httptest.NewRequest(c.method, c.path, nil))
		if w.Code != c.want {
			t.Errorf("%s %s = %d, erwartet %d", c.method, c.path, w.Code, c.want)
		}
	}
	w := httptest.NewRecorder()
	h.ServeHTTP(w, httptest.NewRequest("GET", "/", nil))
	if !strings.Contains(w.Header().Get("Content-Security-Policy"), "default-src 'self'") {
		t.Error("CSP fehlt")
	}
	_ = http.StatusOK
}
