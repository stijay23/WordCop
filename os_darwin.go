package main

import (
	_ "embed"
	"os"
	"os/exec"
	"path/filepath"
	"strings"
)

//go:embed tools/wordcop.icns
var icns []byte

const (
	installOffer   = "• WordCop.app in deinem Programme-Ordner (auch über Spotlight und das Launchpad zu finden)\n• Deinstallieren: WordCop.app in den Papierkorb ziehen"
	installedWhere = "WordCop ist jetzt in deinem Programme-Ordner und über Spotlight zu finden"
)

func home() string        { h, _ := os.UserHomeDir(); return h }
func dataDir() string     { return filepath.Join(home(), "Library", "Application Support", appName) }
func appBundle() string   { return filepath.Join(home(), "Applications", appName+".app") }
func installedExe() string { return filepath.Join(appBundle(), "Contents", "MacOS", appName) }

func browserPaths() []string {
	var out []string
	for _, a := range []string{"Google Chrome", "Microsoft Edge", "Brave Browser", "Chromium"} {
		for _, root := range []string{"/Applications", filepath.Join(home(), "Applications")} {
			out = append(out, filepath.Join(root, a+".app", "Contents", "MacOS", a))
		}
	}
	return out
}

func openDefault(url string) { _ = exec.Command("open", url).Start() }

func osa(script string) bool { return exec.Command("osascript", "-e", script).Run() == nil }
func asText(s string) string {
	return `"` + strings.NewReplacer(`\`, `\\`, `"`, `\"`, "\n", `\n`).Replace(s) + `"`
}

// „Nein“ bricht den Dialog ab -> osascript endet mit Fehler -> false.
func ask(text string) bool {
	return osa(`display dialog ` + asText(text) + ` with title "WordCop" buttons {"Nein", "Ja"} default button "Ja" cancel button "Nein"`)
}
func info(text string) { osa(`display dialog ` + asText(text) + ` with title "WordCop" buttons {"OK"} default button "OK"`) }

const plist = `<?xml version="1.0" encoding="UTF-8"?>
<!DOCTYPE plist PUBLIC "-//Apple//DTD PLIST 1.0//EN" "http://www.apple.com/DTDs/PropertyList-1.0.dtd">
<plist version="1.0"><dict>
<key>CFBundleName</key><string>WordCop</string>
<key>CFBundleDisplayName</key><string>WordCop</string>
<key>CFBundleIdentifier</key><string>io.github.stijay23.wordcop</string>
<key>CFBundleVersion</key><string>` + version + `</string>
<key>CFBundleShortVersionString</key><string>` + version + `</string>
<key>CFBundleExecutable</key><string>WordCop</string>
<key>CFBundleIconFile</key><string>WordCop</string>
<key>CFBundlePackageType</key><string>APPL</string>
<key>LSUIElement</key><true/>
</dict></plist>
`

func install() error {
	if err := copySelf(installedExe()); err != nil {
		return err
	}
	res := filepath.Join(appBundle(), "Contents", "Resources")
	if err := os.MkdirAll(res, 0o755); err != nil {
		return err
	}
	if err := os.WriteFile(filepath.Join(res, "WordCop.icns"), icns, 0o644); err != nil {
		return err
	}
	if err := os.WriteFile(filepath.Join(appBundle(), "Contents", "Info.plist"), []byte(plist), 0o644); err != nil {
		return err
	}
	// Aus dem Internet geladene Dateien sperrt Gatekeeper – die eigene Kopie entsperren.
	_ = exec.Command("xattr", "-dr", "com.apple.quarantine", appBundle()).Run()
	return nil
}

func uninstall() {
	if !ask("WordCop wirklich deinstallieren?\n\nDeine Dokumente bleiben erhalten, bis du diesen Ordner selbst löschst:\n" + dataDir()) {
		return
	}
	_ = os.RemoveAll(appBundle())
	info("WordCop wurde deinstalliert.")
}
