<div align="center">

<img src="https://img.shields.io/badge/Version-1.1.0-2563eb?style=for-the-badge" alt="Version">
<img src="https://img.shields.io/badge/Lizenz-MIT-22c55e?style=for-the-badge" alt="Lizenz">
<img src="https://img.shields.io/badge/Plattform-Windows%2010%20%2F%2011-0ea5e9?style=for-the-badge" alt="Plattform">
<img src="https://img.shields.io/badge/100%25%20lokal-22c55e?style=for-the-badge" alt="100% lokal">

<br><br>

<img src="screenshots/clc-icon.png" width="120" alt="CabelLocalCode">

<h1>🚀 CabelLocalCode</h1>

<p><strong>Ein lokaler KI-Programmierassistent — kostenlos, privat und vollständig offline</strong></p>

<p><em><strong>CLC</strong> ist die Kurzform von <strong>CabelLocalCode</strong>. Nur lokale Modelle: keine Cloud, keine Anmeldung, keine Zusatzverkäufe.</em></p>

<p>
<a href="README.md">English</a> ·
<a href="README.ru.md">Русский</a> ·
<a href="README.zh-CN.md">中文</a> ·
<b>Deutsch</b> ·
<a href="README.es.md">Español</a> ·
<a href="README.fr.md">Français</a>
</p>

</div>

---

> **CLC = CabelLocalCode.** Beide Namen meinen diese App.

> **Version 1.1.0. Das Local-AI-Panel hat jetzt einen Hugging-Face-Tab: öffentliche GGUF-Repositorys durchsuchen, exakte Größen der Quantisierungen vergleichen und den VRAM-Bedarf mit KV-Cache-Schätzung prüfen. Wähle vor dem Download oder für jedes heruntergeladene Ollama-Modell ein Kontextfenster von 4K bis 4M (4.194.304 Token). CabelLocalCode bietet außerdem ein eigenständiges Windows-CLI mit derselben lokalen Modellverwaltung, beschrieben in einer separaten [CLI-Anleitung](CLI.md). Außerdem behebt dieses Release einen 404-Fehler beim Chatten mit lokalen Modellen, zeigt den Start von Ollama und den Live-Fortschritt von Downloads an, statt defekt zu wirken, und übersetzt alle Texte des Local-AI-Panels in alle App-Sprachen. Der Windows-Installer lädt Ollama jetzt automatisch herunter und installiert es, wenn es fehlt — auch bei stillen Installationen und Updates.**

---

## Screenshots

<div align="center">

| Hauptseite | Local-AI-Panel |
|:---:|:---:|
| <img src="screenshots/main-page.png" width="440" alt="Hauptseite"> | <img src="screenshots/local-ai-panel.png" width="440" alt="Local-AI-Panel"> |
| **Hauptseite** | **Local-AI-Panel** |

| Über |
|:---:|
| <img src="screenshots/about.png" width="440" alt="Über"> |
| **Über** |

</div>

---

## Warum CabelLocalCode?

Die Modelle laufen auf deinem eigenen Rechner, die App liefert die passende Oberfläche. Dein Code bleibt bei dir, und es gibt nichts zu bezahlen.

| | **CabelLocalCode** |
|---|---|
| Code-Privatsphäre | **dein Code verlässt deinen PC nie** |
| Kosten | **dauerhaft kostenlos** |
| Internet | **funktioniert offline** |
| Grenzen | **nur deine Hardware** |

---

## Funktionen

- 🧠 **Nur lokale Modelle** — Ollama, LM Studio, vLLM oder jeder OpenAI-kompatible Server
- 📚 **Modellkatalog** — integrierte Liste von Coding-Modellen mit Größen und Anforderungen: suchen, vergleichen und direkt in der App über Ollama herunterladen
- 🤗 **Hugging Face GGUF** — öffentliche GGUF-Repositorys durchsuchen, jede Quantisierung mit exakter Größe und VRAM-Prüfung vergleichen und über Ollama herunterladen
- 🧠 **Kontextfenster** — 4K bis 4M (4.194.304 Token) Kontext für einen Download oder jedes gespeicherte Ollama-Modell in der App oder im CLI wählen, mit KV-Cache- und Frei-VRAM-Check
- ✅ **Hardware-Prüfung** — jedes Modell zeigt, ob es **auf deinen PC passt** (CPU, RAM, VRAM)
- 📥 **Modellstatus** — was heruntergeladen ist, was gerade geladen ist und wie stark das System belastet wird
- 📊 **Local-AI-Panel** — aus der Seitenleiste geöffnet, mit Live-Werten zu CPU / RAM / VRAM, allen Modellen nach Status gruppiert und denselben Kompatibilitätsurteilen wie im Katalog
- 🗂️ **Modellverwaltung** — ein geladenes Modell aus dem Arbeitsspeicher entladen oder ein heruntergeladenes von der Festplatte löschen, direkt im Local-AI-Panel
- 🖥️ **Jede GPU, jeder Server** — erkennt NVIDIA-, AMD- und Intel-Adapter (auch mehrere Karten), zeigt den Status jeder lokalen Laufzeit an und erlaubt es, Adresse und Port direkt im Panel zu ändern
- 🆕 **Neu-Markierung** — frisch geladene Modelle werden in der Liste markiert
- 🔍 **Suche** — schneller Filter nach Name, Anbieter, Parameterzahl und Quantisierung
- 🖥️ **Native Windows-App** — aufgeräumte Oberfläche ohne Terminal-Einrichtung
- 🎨 **Vollständig eigenes Branding** — eigener Name, eigene Icons und getrennte Datenordner, sodass CLC und OpenCode nebeneinander bestehen können

---

## So funktioniert es

```
1. CabelLocalCode starten
        ↓
2. Die App sucht Ollama / LM Studio / vLLM
        ↓
   ├── gefunden      → verbindet und listet deine Modelle
   └── nicht gefunden → kurzer Hinweis, danach wird weiter gesucht
        ↓
3. Modellkatalog öffnen
        ↓
4. Der Katalog zeigt, welche Modelle zu deinem PC passen
        ↓
5. Modell herunterladen und loslegen
```

> 💡 **Der Windows-Installer richtet Ollama für dich ein.** Fehlt Ollama, wird es automatisch heruntergeladen und installiert; ist es vorhanden, kannst du im Installer einfach seinen Ordner auswählen. CabelLocalCode selbst spricht nur mit lokalen Laufzeiten.

---

## Unterstützte Anbieter

| Anbieter | Was es ist | Download in der App | Website |
|---|---|:---:|---|
| **Ollama** | Der einfachste Weg, lokale Modelle zu starten | ✅ | [ollama.com](https://ollama.com) |
| **LM Studio** | Grafische Oberfläche zur Modellverwaltung | — | [lmstudio.ai](https://lmstudio.ai) |
| **vLLM** | Hochleistungs-Inferenzserver | — | [docs.vllm.ai](https://docs.vllm.ai) |
| **OpenAI-kompatibel** | Jeder Server mit `/v1`-API | — | — |

---

## Anforderungen

| | Minimum | Empfohlen |
|---|---|---|
| **CPU** | 4 Kerne | 8+ Kerne |
| **RAM** | 8 GB | 16+ GB |
| **Speicher** | 10 GB frei | 30+ GB (mehrere Modelle) |
| **GPU** | optional | NVIDIA RTX 3060+ / AMD RX 6600+ |
| **OS** | Windows 10 / 11 | Windows 11 (aktuell) |

> 🍏 Builds für **macOS und Linux** sind geplant. Die erste Version ist für Windows 10 und 11.

> 🖥️ **Auch ohne GPU nutzbar** — Modelle antworten dann langsamer. Die Kompatibilitätsprüfung berücksichtigt beide Fälle.

---

## Installation

### 1. Installer starten

| OS | Datei | Status |
|---|---|---|
| **Windows 10 / 11** | `CabelLocalCode-Setup-1.1.0.exe` | ✅ Aktuelle Version |
| **Windows CLI** | `CabelLocalCode-CLI-1.1.0.exe` | ✅ Aktuelle Version |
| **macOS** | `CabelLocalCode-1.1.0.dmg` | 🚧 Geplant |
| **Linux** | `CabelLocalCode-1.1.0.AppImage` | 🚧 Geplant |

> 💻 `CabelLocalCode-CLI-1.1.0.exe` ist ein optionaler eigenständiger Konsolen-Build. Er nutzt dieselben lokalen Modelle und Einstellungen wie die Desktop-App; siehe die [CLI-Anleitung](CLI.md) und die Kurzübersicht unter [CLI-Befehle](#cli-befehle).

> 🪟 Diese Version ist nur für Windows (x64). macOS und Linux stehen auf der [Roadmap](#roadmap).

> 🛡️ **Noch unsigniert.** Windows SmartScreen kann „Windows hat den PC geschützt“ melden. Wähle **Weitere Informationen → Trotzdem ausführen** — der Build stammt aus diesem Repository.

### 2. Installationsordner wählen

Der Installer ist ein normaler Setup-Assistent, kein stiller Ein-Klick-Installer:

- beliebigen Ordner für CabelLocalCode wählen;
- entscheiden, ob **Ollama** automatisch eingerichtet wird, oder auf einen **vorhandenen Ollama-Ordner** zeigen (bereits installierte Kopien werden automatisch erkannt);
- die Desktop-Verknüpfung auf der letzten Seite behalten oder ändern.

<div align="center">

| Setup |
|:---:|
| <img src="screenshots/installer-01-welcome.png" width="400" alt="Willkommen"> |
| **Willkommen** |

</div>

> 🧠 **Warum Ollama?** Ollama ist die lokale Engine, die Modelle speichert und ausführt. Der Installer lädt sie automatisch von [ollama.com](https://ollama.com) herunter und installiert sie, wenn sie fehlt — auch bei stillen/unbeaufsichtigten Installationen und Updates —, nutzt eine vorhandene Installation weiter und startet den Ollama-Server versteckt, damit der erste Start bereit ist. Ohne Internet wird die Installation trotzdem fertig — installiere Ollama später, CabelLocalCode findet es beim nächsten Start.

### 3. Starten und ein Modell herunterladen

Beim ersten Start:

1. prüft die App lokale Anbieter;
2. verbindet sie sich mit Ollama (oder LM Studio / vLLM) auf diesem PC;
3. öffnet sich das **Local-AI-Panel** mit dem **Modellkatalog** darunter.

Wähle ein Modell mit grünem Kompatibilitäts-Badge und drücke **Herunterladen**. Der Download wird sofort eingereiht, auch während Ollama noch startet, und der Katalog zeigt Live-Status, Prozent und Größe (fertig/gesamt); während des Starts zeigt das Panel **Starten…** statt eines Fehlers und fragt automatisch nach, bis Ollama antwortet.

---

## Modellkatalog

Der Katalog zeigt für jedes Modell:

| Spalte | Bedeutung |
|---|---|
| **Name** | Modellname und eine kurze Beschreibung |
| **Größe** | benötigter Speicherplatz |
| **Parameter · Quantisierung** | z. B. `7B · Q4_K_M` |
| **Kompatibilität** | 🟢 VRAM · ⚪ nur CPU · 🔴 zu groß |
| **Aktion** | **Herunterladen** über Ollama, Live-Fortschritt oder **Installiert** |

> 🔎 **So prüft Windows** — die App liest CPU und RAM vom System, fragt `nvidia-smi` nach dem genauen VRAM von NVIDIA-Karten und liest AMD-, Intel- und andere Adapter aus Windows-WMI und der Display-Registry (genauer VRAM, wenn Windows ihn speichert, sonst AdapterRAM). Terminal oder Zusatzwerkzeuge sind nicht nötig.

### Local-AI-Panel

Der Eintrag **Local AI** in der Seitenleiste öffnet eine Live-Übersicht statt einer statischen Liste:

| Block | Zeigt |
|---|---|
| **Dieser PC** | CPU-Name, belegter / gesamter RAM, VRAM jeder GPU |
| **Server** | Adresse jedes lokalen Servers und Status Running / Stopped, mit Schaltfläche zum Ändern der URL |
| **Last** | Speicher der aktuell geladenen Modelle |
| **Neu** | Modelle, die seit dem letzten Öffnen geladen wurden |
| **Geladen** | Modelle, die ein Anbieter gerade im Speicher hält |
| **Heruntergeladen** | Modelle auf der Festplatte, bereit zum Laden |
| **Verfügbar** | Modelle, die der Server laden kann, die du aber noch nicht hast |

Jede Zeile behält Größe, Parameterzahl, Quantisierung und das Urteil **passt auf deinen PC**, und die Suche filtert alle Gruppen gleichzeitig.

Das Panel hat zwei Tabs:

- **Installiert** — die Live-Übersicht oben, mit einer **Kontext**-Auswahl für jedes heruntergeladene Ollama-Modell (4K bis 4M, 4.194.304 Token).
- **Hugging Face** — öffentliche GGUF-Repositorys durchsuchen, nach Downloads oder letzten Updates sortieren und ein Repository öffnen, um jede Quantisierung mit exakter Dateigröße zu sehen. Die Badges zeigen, ob Gewichte plus Kontext in den **freien VRAM**, **knappen VRAM**, CPU-RAM passen oder zu groß sind. Wähle vor dem Download ein Kontext-Preset (4K bis 4M); das Panel schätzt den KV-Cache und den Gesamtspeicher für Gewichte plus Kontext.

Wenn Ollama gestoppt ist, startet das Panel es im Hintergrund und zeigt **Starten…** statt eines Fehlers und aktualisiert die Ansicht, sobald es antwortet. Laufende Downloads zeigen Status, Prozent und Größe; Fehler erscheinen direkt in der Zeile und als Hinweis.

### Empfohlene Coding-Modelle

| Modell | Größe | Braucht | Geeignet für |
|---|---|---|---|
| `qwen2.5-coder:0.5b` | ~0,4 GB | 2 GB | schwache Rechner, kleine Änderungen |
| `qwen2.5-coder:1.5b` | ~1 GB | 4 GB | schnelle Antworten auf dem Laptop |
| `qwen2.5-coder:7b` | ~4,7 GB | 8 GB | der beste Kompromiss |
| `qwen3:8b` | ~5,2 GB | 8 GB | allgemeines Schlussfolgern |
| `deepseek-coder:6.7b` | ~3,8 GB | 8 GB | solides Programmieren |
| `qwen2.5-coder:14b` | ~9 GB | 12 GB | anspruchsvolle Coding-Aufgaben |

---

## CLI-Befehle

> 📖 **Vollständige CLI-Anleitung:** [CLI.md](CLI.md) — Installation, Verbindungsmodi, alle Befehle und Optionen, JSON-Ausgabe, Exit-Codes, Kontextfenster-Syntax und Beispiele.

`CabelLocalCode-CLI-1.1.0.exe` ist ein eigenständiger Windows-Konsolen-Build mit derselben lokalen Modellverwaltung wie die Desktop-App. Ohne Argumente startet die interaktive TUI; mit `models`-Befehlen steuerst du Modelle direkt. Mit `--standalone` startet ein eigener lokaler Server für diesen Befehl; mit `--server <url>` verbindet sie sich mit einem vorhandenen Server statt des Hintergrunddienstes. `models pull` streamt Status und Fortschritt des Downloads jede Sekunde.

```bash
# Status aller Modelle (heruntergeladen, geladen, Kontext, Kompatibilität)
CabelLocalCode-CLI-1.1.0.exe models status

# Nur aktuell geladene Modelle
CabelLocalCode-CLI-1.1.0.exe models status --loaded

# Nach Namen suchen und maschinenlesbare Ausgabe
CabelLocalCode-CLI-1.1.0.exe models status --search qwen --json

# Integrierter Modellkatalog
CabelLocalCode-CLI-1.1.0.exe models catalog

# Hugging-Face-GGUF-Repositorys durchsuchen und Quantisierungen auflisten
CabelLocalCode-CLI-1.1.0.exe models search qwen2.5-coder --limit 10
CabelLocalCode-CLI-1.1.0.exe models quants unsloth/Qwen3-8B-GGUF

# Modell herunterladen und Kontextfenster setzen (bis 4M)
CabelLocalCode-CLI-1.1.0.exe models pull qwen2.5-coder:7b --context 128K

# Kontextfenster eines installierten Modells ändern (z. B. 128K oder 4M)
CabelLocalCode-CLI-1.1.0.exe models context qwen2.5-coder:7b 4M

# Aus dem Speicher entladen oder von der Festplatte löschen
CabelLocalCode-CLI-1.1.0.exe models unload qwen2.5-coder:7b
CabelLocalCode-CLI-1.1.0.exe models delete qwen2.5-coder:7b
```

> 🧠 **Kontextfenster bis 4M.** Sowohl das Local-AI-Panel als auch `models context` akzeptieren exakte Tokenzahlen sowie K/M-Suffixe (`128K`, `1.5M`, `4M`) von 1 bis 4.194.304 Token. Nach einer Änderung wird das Modell entladen, damit die nächste Anfrage den neuen Wert nutzt.

> 📦 **Fortschritt und Exit-Codes.** `models pull` gibt Status von Ollama, Prozent und Größe jede Sekunde aus und endet bei einem Fehler mit einem Exit-Code ungleich null; `models search` und `models quants` beenden sich bei Hugging-Face-Fehlern ebenfalls mit Code 1.

---

## FAQ

<details>
<summary><b>Brauche ich Internet?</b></summary>

Nur um ein Modell herunterzuladen. Danach arbeitet die App vollständig offline.
</details>

<details>
<summary><b>Was, wenn Ollama fehlt?</b></summary>

Der Windows-Installer kann es herunterladen und einrichten. Falls das nicht klappt (z. B. ohne Internet), installiere Ollama von [ollama.com](https://ollama.com) — CabelLocalCode findet es beim nächsten Start. Du kannst auch einen vorhandenen LM-Studio- oder vLLM-Server verbinden.
</details>

<details>
<summary><b>Kann ich meine bestehende Ollama-Installation behalten?</b></summary>

Ja. Wähle auf der Ollama-Seite des Installers **Vorhandene Ollama-Installation verwenden** und den Ordner mit `ollama.exe`. Nichts wird heruntergeladen, deine Modelle bleiben, wo sie sind.
</details>

<details>
<summary><b>Wo werden Modelle gespeichert?</b></summary>

Modelle liegen im Verzeichnis des Anbieters (z. B. `~/.ollama/models` für Ollama). CabelLocalCode speichert Einstellungen und Verlauf im eigenen Ordner `cabellocalcode`, sodass CLC nie mit einem installierten OpenCode kollidiert.
</details>

<details>
<summary><b>Funktioniert es ohne GPU?</b></summary>

Ja. Der Katalog zeigt, welche Modelle auf der CPU laufen, und markiert zu schwere.
</details>

<details>
<summary><b>Wie entferne ich ein Modell oder entlade es?</b></summary>

Offne **Local AI**, suche das Modell und wahle **Delete**, um Speicherplatz freizugeben, oder **Unload**, um Arbeitsspeicher freizugeben und die Datei zu behalten.
</details>

<details>
<summary><b>Die Modellliste ist leer. Was tun?</b></summary>

Offne **Local AI** und klicke auf **Refresh**. Ist Ollama installiert, startet CLC es fur dich. Erscheint nach ein paar Sekunden nichts, beende CLC und starte es neu - Modelle erscheinen, sobald Ollama antwortet.
</details>

---

## Roadmap

- [x] Ausschließlich lokale Anbieter
- [x] Hardware-Kompatibilitätsprüfung
- [x] Status: heruntergeladen / geladen / neu
- [x] Modellsuche
- [x] Live-Metriken für GPU / CPU (Local-AI-Panel)
- [x] Integrierter Modellkatalog mit Download in der App
- [x] Windows-Installer mit Ordnerauswahl und automatischer Ollama-Einrichtung
- [x] Hugging-Face-GGUF-Integration
- [x] Kontext-Presets mit KV-Cache-Schätzung (4K bis 4M)
- [x] Eigenständiges Windows-CLI mit Befehlen für lokale Modelle
- [ ] Hooks-System zur Anpassung
- [ ] macOS-Build
- [ ] Linux-Build

---

## Community

Tritt der CabelLocalCode-Community auf Reddit bei — mit Neuigkeiten, Tipps und Diskussionen:

- [r/CabelLocalCode](https://www.reddit.com/r/CabelLocalCode/) — Neuigkeiten, Fragen und Modell-Empfehlungen
- [u/CLC_Owner](https://www.reddit.com/user/CLC_Owner/) — der Projektbetreuer auf Reddit

---

## Mitmachen

1. Repository forken
2. Branch erstellen: `git checkout -b model-catalog`
3. Committen: `git commit -m "feat: add model catalog"`
4. Pushen: `git push origin model-catalog`
5. Pull Request öffnen

---

## Lizenz

[MIT](LICENSE) — frei nutzen, ändern und weitergeben.

---

<div align="center">

<sub>CLC · CabelLocalCode · Basierend auf <a href="https://github.com/anomalyco/opencode">OpenCode</a> · mit ❤️ für Menschen, die Privatsphäre schätzen</sub>

</div>
