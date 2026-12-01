package main

import (
	"fmt"
	"os"
	"os/exec"
	"path/filepath"
	"strings"
	"syscall"
	"unsafe"
)

const (
	installOffer   = "• Eintrag im Startmenü (auch über die Windows-Suche zu finden)\n• Verknüpfung auf dem Desktop\n• Deinstallieren jederzeit über Einstellungen → Apps"
	installedWhere = "WordCop ist jetzt im Startmenü und auf dem Desktop"
	uninstallKey   = `HKCU\Software\Microsoft\Windows\CurrentVersion\Uninstall\` + appName
)

func localAppData() string {
	if v := os.Getenv("LocalAppData"); v != "" {
		return v
	}
	return os.TempDir()
}
func dataDir() string      { return filepath.Join(localAppData(), appName) }
func installDir() string   { return filepath.Join(localAppData(), "Programs", appName) }
func installedExe() string { return filepath.Join(installDir(), appName+".exe") }
func startMenuDir() string {
	return filepath.Join(os.Getenv("AppData"), `Microsoft\Windows\Start Menu\Programs`)
}
func desktopDir() string { return filepath.Join(os.Getenv("UserProfile"), "Desktop") }

func browserPaths() []string {
	roots := []string{os.Getenv("ProgramFiles(x86)"), os.Getenv("ProgramFiles"), os.Getenv("LocalAppData")}
	rel := []string{`Microsoft\Edge\Application\msedge.exe`, `Google\Chrome\Application\chrome.exe`, `BraveSoftware\Brave-Browser\Application\brave.exe`, `Chromium\Application\chrome.exe`}
	var out []string
	for _, r := range rel {
		for _, p := range roots {
			if p != "" {
				out = append(out, filepath.Join(p, r))
			}
		}
	}
	return out
}

func openDefault(url string) { _ = exec.Command("rundll32", "url.dll,FileProtocolHandler", url).Start() }

func hidden(cmd *exec.Cmd) *exec.Cmd {
	cmd.SysProcAttr = &syscall.SysProcAttr{HideWindow: true, CreationFlags: 0x08000000}
	return cmd
}

func msgBox(text string, flags uintptr) int {
	t, _ := syscall.UTF16PtrFromString(text)
	c, _ := syscall.UTF16PtrFromString(appName)
	r, _, _ := syscall.NewLazyDLL("user32.dll").NewProc("MessageBoxW").Call(0, uintptr(unsafe.Pointer(t)), uintptr(unsafe.Pointer(c)), flags|0x40000)
	return int(r)
}
func ask(text string) bool { return msgBox(text, 0x04|0x20) == 6 } // Ja/Nein, Frage
func info(text string)     { msgBox(text, 0x40) }

func psQuote(s string) string { return "'" + strings.ReplaceAll(s, "'", "''") + "'" }

func shortcut(lnk, target string) error {
	ps := fmt.Sprintf("$s=(New-Object -ComObject WScript.Shell).CreateShortcut(%s);$s.TargetPath=%s;$s.WorkingDirectory=%s;$s.IconLocation=%s;$s.Description='WordCop – Schreibprogramm';$s.Save()",
		psQuote(lnk), psQuote(target), psQuote(filepath.Dir(target)), psQuote(target+",0"))
	return hidden(exec.Command("powershell", "-NoProfile", "-NonInteractive", "-ExecutionPolicy", "Bypass", "-Command", ps)).Run()
}

func install() error {
	if err := copySelf(installedExe()); err != nil {
		return err
	}
	if err := shortcut(filepath.Join(startMenuDir(), appName+".lnk"), installedExe()); err != nil {
		return err
	}
	_ = shortcut(filepath.Join(desktopDir(), appName+".lnk"), installedExe())
	set := func(name, typ, val string) {
		_ = hidden(exec.Command("reg", "add", uninstallKey, "/v", name, "/t", typ, "/d", val, "/f")).Run()
	}
	set("DisplayName", "REG_SZ", appName)
	set("DisplayIcon", "REG_SZ", installedExe()+",0")
	set("DisplayVersion", "REG_SZ", version)
	set("Publisher", "REG_SZ", "Jasper")
	set("InstallLocation", "REG_SZ", installDir())
	set("UninstallString", "REG_SZ", `"`+installedExe()+`" --uninstall`)
	set("NoModify", "REG_DWORD", "1")
	set("NoRepair", "REG_DWORD", "1")
	return nil
}

func uninstall() {
	if !ask("WordCop wirklich deinstallieren?\n\nDeine Dokumente bleiben erhalten, bis du diesen Ordner selbst löschst:\n" + dataDir()) {
		return
	}
	_ = os.Remove(filepath.Join(startMenuDir(), appName+".lnk"))
	_ = os.Remove(filepath.Join(desktopDir(), appName+".lnk"))
	_ = hidden(exec.Command("reg", "delete", uninstallKey, "/f")).Run()
	// Die laufende exe kann sich nicht selbst löschen – das übernimmt cmd nach kurzer Pause.
	_ = hidden(exec.Command("cmd", "/c", "ping 127.0.0.1 -n 3 >nul & rmdir /s /q \""+installDir()+"\"")).Start()
	info("WordCop wurde deinstalliert.")
}
