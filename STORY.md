# TIEFENRUH – Story & Spielkonzept

Langsamer Koop-Survival-Horror in der Ego-Perspektive (Unreal Engine 5).
Spielbar allein (mit Bots) oder online mit bis zu 4 Spielern.

---

## Die Geschichte

In einer kleinen Industriestadt verschwinden seit Wochen Menschen. Zeugen erinnern sich nur an einen
**weißen Lieferwagen**, der nachts durch die Straßen fährt.

Die Spieler sind eine Gruppe von 1–4 Leuten, deren Freund vor drei Tagen verschwunden ist. Sie finden den
Lieferwagen verlassen am Rand des Industriegebiets, mit laufendem Funkgerät. Eine Stimme flüstert Zahlen.

Die Spur führt unter die Stadt in **„Anlage Tiefenruh“**, einen vergessenen Bunker aus dem Kalten Krieg.
Dort wurde eine Maschine gebaut, die einen Riss in eine andere Welt öffnet. Seitdem kommt etwas von der
anderen Seite herüber. Es braucht **Menschen als Hülle**. Der Lieferwagen bringt sie.

---

## Die Kreaturen

Alle Kreaturen haben ein Skelett und Animationen (außer Spinne und Wespe, siehe unten).

| Kreatur | Modell | Verhalten | Animationen |
|---|---|---|---|
| **Die Hüllen** | The Wrapper + Menschen (KneeSoup) | Häufigster Gegner. Ehemalige Vermisste. Stehen still im Dunkeln und **warten**. Wenn einer **schreit**, kommen die anderen. | Idle_Watchful, Walk_Nervous, Run_Frantic, Attack_Lunge, Scream, WallSlam_Recover |
| **Der Schlepper** | The Dragger | Langsam, hört nie auf zu verfolgen. **Schleppt Opfer weg** (zum Lieferwagen / zum Portal). Kann nicht rennen, aber ist nicht aufzuhalten. | Idle ×3, Walk, Attack, Hit, Death |
| **Der Hund** | The Tray Hound | Kommt in **Rudeln**. **Schnüffelt** nach Spielern, die sich verstecken. Auf dem Kopf trägt er Chirurgen-Werkzeug. | Idle, Idle_Sniff, Walk, Run, Run_Shred, Attack_Shred |
| **Der Lauscher** | The Weaver | Blind, **hängt an der Decke** und **horcht**. Reagiert nur auf Geräusche. | Idle_Hang, Idle_Listen, Walk_Hang, Walk, Run, Attack |
| **Der Verrenkte** | The Contortionist | Spinnenartiger Mensch. Lauert in **Zimmerecken und an Decken**. Klassischer Jumpscare-Gegner. | Idle, Walk, Run, Attack (Kiefer separat animierbar) |
| **Der Schlund** | The Maw | **Wartet in einem Raum** mit offenem Maul in der Brust. Packt einen Spieler und **frisst** ihn, außer ein Mitspieler rettet ihn rechtzeitig. | Idle_Breathe, Idle_Hungry, Crawl, Run_Chomp, Attack_Swipe, Attack_Eat |
| **Der Schachtwurm** | The Vent Crawler | Riesiger Tausendfüßler. Kommt aus **Lüftungsschächten** und Gullys. Bäumt sich auf, bevor er zuschlägt. | Idle_Coil, Idle_Ground, Idle_Rear, Run_Snake, Run_Rear, Attack |
| **Der Wärter** | The Brute | **Mini-Boss**, 2,5 m groß, mit einem Betonblock am Arm. Bewacht im Bunker die Schlüsselkarte der Stufe 4. | Idle, Walk, Run, Attack_Slam, Attack_Swing |
| **Die Puppe** | Creepy Doll | Bewegt sich **nur, wenn niemand hinschaut**. Steht plötzlich woanders. Reiner Psycho-Schreck. | Idle, Walk |
| **Die Gemeinde** | The Congregation | **Endgegner.** Alle Vermissten, zu einem Körper verschmolzen. Einer davon ist der vermisste Freund. | Idle ×2, Walk, Run, Run_Spider, Attack_Pound, Attack_Leap |

**Der Zeitverzerrer** ist kein eigenes Monster mehr, sondern ein **Ereignis**: Licht flackert, Flure sehen beim
Zurückschauen anders aus (Sounds `time_warper_mx_1`, `distorted_reality_mx_*`).

**Spinne (Huntsman Spider) und Wespe (Xeno Wasp)** haben **kein Skelett**. Vorerst nur als Deko
(z. B. tote Insekten im Labor). Später in Blender riggen und als Schwarm einsetzen.

### Kreatur-Sounds
`unknown_entity_*`, `monster_*`, `dog_hybrid_mx_1` (Hund), `npc_talk_ufx_*` (Hüllen flüstern), Nahkampf-Treffer aus Rust & Blood.

---

## Die Kapitel

### 1. Die Garagen *(Industriegebiet, nachts)*
- Den Lieferwagen finden. Im Handschuhfach liegt ein Zettel mit dem halben Code, die andere Hälfte steht
  als Graffiti an einer Garage.
- **Erster Schreck:** Am Ende der Straße sieht man kurz den **Schlepper**, der einen Körper hinter eine Garage zieht.
- Der Code öffnet die Lagerhalle. Dort steht die erste **Hülle** still im Dunkeln.
- **Gegner:** Hüllen, ein Rudel **Hunde** beim Rückweg
- **Assets:** PSX Mega Pack II (Garagen, Lagerhallen, Container, Zäune), PSX Kidnapper's Van, Brutal Skyboxes

### 2. Das Wohnheim *(Flure, Wohnungen, Aufzug)*
- Der Strom ist aus. Die Spieler müssen **Sicherungen** in mehreren Wohnungen finden und in den
  Sicherungskasten setzen. Im Koop teilt man sich auf, was gefährlicher ist.
- Eine **Kassette** im Wohnzimmer verrät die Reihenfolge der Hebel. Danach fährt der Aufzug in den Keller.
- Die **Puppe** sitzt im Flur und ist bei jedem Zurückschauen etwas näher.
- In einer Wohnung **wartet der Schlund**, der **Verrenkte** hängt in einem Badezimmer an der Decke.
- **Assets:** PSX Mega Pack (Flure, Möbel, Aufzug), PSX Tech (Sicherungskasten, Hebel)

### 3. Die Stollen *(Tunnel, Kanalisation)*
- Fast ganz dunkel, Batterien für die Taschenlampe sind knapp.
- Das **Strahlenmessgerät** zeigt, welcher Tunnel sicher ist.
- Hier hängt der **Lauscher** an der Decke: Schleichen statt Schießen.
- Der **Schachtwurm** bricht aus einem Gully.
- **Assets:** PSX Mega Pack (Tunnel), Modular Retro FPS Kit, PSX Bunkers (Schächte, Gullys)

### 4. Anlage Tiefenruh *(Bunker)*
- Schlüsselkarten der **Stufe 1 bis 4** öffnen Schritt für Schritt tiefere Bereiche.
- **Disketten** enthalten Forschungsprotokolle, die man am Terminal liest.
- Das **Funkgerät** gibt manchmal falsche Codes durch. Das Wesen lügt.
- Der **Wärter** bewacht die Karte der Stufe 4 (Mini-Boss). **Schachtwürmer** kommen aus der Lüftung.
- **Assets:** PSX Bunkers (Panzertür, Generatoren, Computer), PSX Tech (Terminals, Schalttafeln)

### 5. Der Riss *(Labor mit Portal und Testmaschine)*
- Finale: Die Maschine muss an mehreren Schalttafeln **gleichzeitig** abgeschaltet werden, während
  Kreaturen aus dem Portal kommen. Allein mit Bots, im Koop verteilt man sich.
- Aus dem Portal kriecht **die Gemeinde**: alle Vermissten in einem Körper. Mittendrin das Gesicht
  des vermissten Freundes …
- **Assets:** `portal_mx_1`, `test_machine_mx_1`, PSX Tech

---

## Hinweise & Codes

- Codes sind **auf mehrere Orte verteilt**: Zettel, Graffiti, Kassetten, Disketten, Funksprüche.
- Bei jedem Durchlauf werden sie **neu gewürfelt**, damit niemand sie auswendig kennt.
- Hinter manchen Türen wartet ein **Jumpscare**, hinter anderen nichts.
- **Falsche Hinweise** vom Funkgerät führen in Fallen.

## Waffen

| Typ | Waffe | Besonderheit |
|---|---|---|
| Fernkampf | Pistole | Laut, lockt Kreaturen an. Mit **Schalldämpfer** leiser |
| Nahkampf | Messer, Fleischermesser, Schraubenzieher | Leise, schnell, wenig Schaden |
| Nahkampf | Schlagstock, Handsäge, Schwert | Leise, langsamer, mehr Schaden |

Grundregel: **Nahkampf ist leise, Fernkampf ist laut.**

## Items

Munition, Verbände, Pillen, Spritzen, Heiltränke, Taschenlampe + Batterien, Konserven,
Schlüssel, Schlüsselkarten (Stufe 1–4), Disketten, Kassetten, Funkgerät, Strahlenmessgerät.

---

## Was noch fehlt

1. ~~Kreatur-Modelle~~ ✅ (The Facility + Wrapper + Creepy Doll)
2. ~~Arme für die Ego-Perspektive~~ ✅ (PSX First Person Arms: Messer, Faustkampf, Greifen, Schubsen)
3. **Pistolen-Animationen für die Arme**: Die Arme haben Messer-Animationen, aber keine für die Pistole.
   Lösung: Pistole an die Hand hängen und Rückstoß/Nachladen in UE5 selbst animieren.
4. **Weitere Fernkampfwaffen** (z. B. Schrotflinte): Sounds sind vorhanden, Modelle nicht.
5. **Animationen für die Menschen-Modelle** (z. B. über Mixamo).
6. **Spinne und Wespe** riggen (optional).
7. Alle Assets liegen als **FBX/GLB** vor und müssen in UE5 importiert werden.

## Nächste Schritte

1. UE5-Projekt anlegen, Git LFS einrichten
2. Assets importieren, PSX-Look einstellen
3. Prototyp Kapitel 1: Code-Tür, eine Hülle, ein Jumpscare
4. Koop-Grundlagen (Listen Server) von Anfang an einplanen
