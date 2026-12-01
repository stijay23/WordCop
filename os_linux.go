package main

import (
	"io/fs"
	"os"
	"os/exec"
	"path/filepath"
)

const (
	installOffer   = "• Eintrag im App-Menü (auch über die Suche zu finden)\n• Deinstallieren: WordCop --uninstall"
	installedWhere = "WordCop ist jetzt in deinem App-Menü"
)

func home() string { h, _ := os.UserHomeDir(); return h }
func xdg(env, fallback string) string {
	if v := os.Getenv(env); v != "" {
		return v
	}
	return filepath.Join(home(), fallback)
}
func dataDir() string      { return filepath.Join(xdg("XDG_DATA_HOME", ".local/share"), appName) }
func installedExe() string { return filepath.Join(dataDir(), "bin", "wordcop") }
func desktopFile() string {
	return filepath.Join(xdg("XDG_DATA_HOME", ".local/share"), "applications", "wordcop.desktop")
}
func iconFile() string {
	return filepath.Join(xdg("XDG_DATA_HOME", ".local/share"), "icons", "hicolor", "512x512", "apps", "wordcop.png")
}

func browserPaths() []string {
	var out []string
	for _, b := range []string{"microsoft-edge", "google-chrome", "google-chrome-stable", "chromium", "chromium-browser", "brave-browser"} {
		if p, err := exec.LookPath(b); err == nil {
			out = append(out, p)
		}
	}
	return out
}

func openDefault(url string) { _ = exec.Command("xdg-open", url).Start() }

// Dialoge über zenity oder kdialog, falls vorhanden. Ohne beides wird nichts gefragt.
func ask(text string) bool {
	if p, err := exec.LookPath("zenity"); err == nil {
		return exec.Command(p, "--question", "--title=WordCop", "--text="+text, "--ok-label=Ja", "--cancel-label=Nein").Run() == nil
	}
	if p, err := exec.LookPath("kdialog"); err == nil {
		return exec.Command(p, "--title", "WordCop", "--yesno", text).Run() == nil
	}
	return false
}
func info(text string) {
	if p, err := exec.LookPath("zenity"); err == nil {
		_ = exec.Command(p, "--info", "--title=WordCop", "--text="+text).Run()
	} else if p, err := exec.LookPath("kdialog"); err == nil {
		_ = exec.Command(p, "--title", "WordCop", "--msgbox", text).Run()
	} else {
		println(text)
	}
}

func install() error {
	if err := copySelf(installedExe()); err != nil {
		return err
	}
	png, err := fs.ReadFile(files, "app/icon.png")
	if err != nil {
		return err
	}
	for _, d := range []string{filepath.Dir(iconFile()), filepath.Dir(desktopFile())} {
		if err := os.MkdirAll(d, 0o755); err != nil {
			return err
		}
	}
	if err := os.WriteFile(iconFile(), png, 0o644); err != nil {
		return err
	}
	entry := "[Desktop Entry]\nType=Application\nName=WordCop\nComment=Offline-Schreibprogramm\nExec=" + installedExe() +
		"\nIcon=wordcop\nCategories=Office;WordProcessor;\nStartupWMClass=WordCop\nTerminal=false\n"
	return os.WriteFile(desktopFile(), []byte(entry), 0o644)
}

// Wird im Terminal aufgerufen (wordcop --uninstall), daher ohne Rückfrage.
func uninstall() {
	_ = os.Remove(desktopFile())
	_ = os.Remove(iconFile())
	_ = os.RemoveAll(filepath.Dir(installedExe()))
	println("WordCop wurde deinstalliert. Deine Dokumente bleiben in " + filepath.Join(dataDir(), "Profil"))
}
