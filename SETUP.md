# Projekt aufsetzen – Schritt für Schritt

Diese Anleitung macht aus dem Repo ein Unreal-Engine-5-Projekt namens **Tiefenruh**.

---

## 1. Programme installieren

| Programm | Wofür | Download |
|---|---|---|
| **Epic Games Launcher + Unreal Engine 5** (neueste 5er-Version) | Die Engine | epicgames.com |
| **GitHub Desktop** | Repo herunterladen und hochladen, ohne Kommandozeile. Kümmert sich auch um Git LFS | desktop.github.com |
| **Blender** (optional) | Modelle ansehen oder anpassen | blender.org |

---

## 2. Repo auf den PC holen

1. GitHub Desktop öffnen und mit deinem GitHub-Konto anmelden.
2. **File → Clone repository** → `N31002/Koop-Horror-Shooter` auswählen.
3. Als Ziel einen Ordner **ohne Leerzeichen und nicht zu tief** wählen, z. B. `C:\Projekte\Koop-Horror-Shooter`.
   Unreal mag lange Pfade nicht.
4. Auf **Clone** klicken.

---

## 3. Unreal-Projekt erstellen

1. Unreal Engine starten → **Games** → Vorlage **First Person** wählen.
2. Einstellungen:
   - **Blueprint** (nicht C++). Damit fangen wir an, C++ kann später dazukommen.
   - Zielplattform: **Desktop**
   - **Starter Content: aus**
   - **Raytracing: aus**
3. Projektname: **`Tiefenruh`** (keine Bindestriche oder Leerzeichen).
   Speicherort: **irgendein anderer Ordner**, z. B. `C:\Temp`.
4. **Create** klicken, warten, bis der Editor offen ist, dann **Unreal wieder schließen**.
5. Den **Inhalt** des neuen Ordners `C:\Temp\Tiefenruh` (also `Config`, `Content`, `Tiefenruh.uproject` usw.)
   in den Repo-Ordner `C:\Projekte\Koop-Horror-Shooter` **kopieren**.
   Danach liegt `Tiefenruh.uproject` direkt neben `README.md` und `STORY.md`.
6. Ab jetzt immer **`Tiefenruh.uproject` im Repo-Ordner** öffnen.

---

## 4. Ordnerstruktur im Content Browser

Alles Eigene kommt in einen Ordner `Content/Tiefenruh/`:

```
Content/Tiefenruh/
├── Blueprints/
│   ├── Player/          (Spielfigur, Waffen-Logik)
│   ├── AI/              (Gegner-KI, Behavior Trees)
│   ├── Interactables/   (Türen, Code-Schlösser, Hinweise, Sicherungskästen)
│   └── Game/            (GameMode, Koop-Logik)
├── Characters/
│   ├── Creatures/       (ein Unterordner pro Kreatur: Brute, Dragger, Maw …)
│   ├── Humans/          (KneeSoup-Figuren)
│   └── Arms/            (FPS-Arme)
├── Weapons/
├── Environment/
│   ├── Industrial/      (PSX Mega Pack II)
│   ├── Interior/        (PSX Mega Pack)
│   ├── Bunker/          (PSX Bunkers, PSX Tech)
│   ├── Tunnels/         (Modular Retro FPS Kit)
│   └── Nature/          (PSX Nature)
├── Items/
├── Audio/
│   ├── Ambience/
│   ├── Music/
│   ├── SFX/
│   └── Creatures/
├── Materials/
├── UI/
└── Maps/                (ein Level pro Kapitel)
```

**Wichtig:** Nicht alle 2,3 GB auf einmal importieren. Nur das, was für das aktuelle Kapitel gebraucht wird.
Das hält das Projekt klein (siehe Punkt 8).

---

## 5. Assets importieren

### Kreaturen (FBX aus The Facility, Wrapper, Creepy Doll)
1. ZIP entpacken, `SK_<Name>.fbx` in den passenden Ordner unter `Characters/Creatures/` ziehen.
2. Im Import-Fenster:
   - **Skeletal Mesh: an**
   - **Import Animations: an**
   - **Create Physics Asset: an**
3. Für den PSX-Look die **256er- oder 512er-Texturen** aus dem Ordner `Textures/` nehmen.
4. Die Animationen laufen **auf der Stelle** („in place“). Die Laufgeschwindigkeit stellen wir später in der KI ein.
   Die Werte stehen in der `README.txt` jeder Kreatur (z. B. Brute: Walk 78 cm/s, Run 350 cm/s).
5. Falls die **Idle-Animation zittert**: Animation öffnen → *Asset Details → Compression →
   Bone Compression Settings* → **ACL Uniformly Sampled** → *Apply*.

### FPS-Arme
- `arms_rig.fbx` (nicht den Ordner „Old Versions“) nach `Characters/Arms/` importieren, ebenfalls mit Animationen.

### Umgebung und Props (GLB)
- Die Ordner `GLB (recommended)` nutzen. GLB-Dateien kann man direkt in den Content Browser ziehen.

### Texturen (PSX-Look)
Für jede Textur (oder mehrere markieren → *Asset Actions → Bulk Edit via Property Matrix*):
- **Filter: Nearest** → Pixel bleiben scharf, typisch PSX
- **Texture Group: 2D Pixels (unfiltered)** (alternativ zu Filter)

### Audio
- `.wav` und `.ogg` in die passenden `Audio/`-Ordner ziehen. Atmosphären-Loops (`*_loop`) auf **Looping** stellen.

---

## 6. PSX-Look einstellen

Unter **Edit → Project Settings**:
- *Rendering → Default Settings → Anti-Aliasing Method:* **None** oder **FXAA**
- *Rendering → Default Settings → Motion Blur:* **aus**
- *Rendering → Global Illumination:* **Lumen** kann für dunkle Räume bleiben. Wenn es zu „modern“ aussieht: **None**
  und mit einfachen Lichtern arbeiten.

Für eine niedrigere Auflösung (pixeliger): In der Konsole (Taste `^` im Spiel) `r.ScreenPercentage 50` testen.

---

## 7. Multiplayer testen

1. Neben dem **Play**-Knopf auf die drei Punkte klicken.
2. **Number of Players: 2**
3. **Net Mode: Play As Listen Server**
4. Play. Es öffnen sich zwei Fenster, eins pro Spieler.

So testen wir von Anfang an, ob alles auch im Koop funktioniert.

---

## 8. Hochladen mit GitHub Desktop

1. GitHub Desktop zeigt alle neuen Dateien an.
2. Unten links eine Beschreibung eintragen, z. B. „Unreal-Projekt erstellt“ → **Commit to main**.
3. Oben auf **Push origin** klicken.

Die Dateien `.gitignore` und `.gitattributes` im Repo sorgen dafür, dass:
- temporäre Unreal-Ordner (`Intermediate`, `Saved`, `DerivedDataCache` …) **nicht** hochgeladen werden,
- große Dateien (`.uasset`, `.umap`, Modelle, Texturen, Audio) über **Git LFS** gespeichert werden.

⚠️ **Speicherplatz:** GitHub bietet für Git LFS nur ein begrenztes kostenloses Kontingent.
Deshalb nur importieren, was wirklich gebraucht wird. Wenn das Kontingent nicht reicht, finden wir eine Lösung.

---

## 9. Danach

Wenn das Projekt hochgeladen ist, bauen wir den **Prototyp für Kapitel 1**:
- Ein kleines Stück Industriegebiet
- Ein Zettel und ein Graffiti mit je einer Hälfte des Codes
- Eine Tür mit Code-Schloss
- Eine Hülle, die im Dunkeln wartet
- Ein Jumpscare beim Öffnen der Tür
