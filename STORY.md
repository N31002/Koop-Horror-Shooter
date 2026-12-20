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

| Kreatur | Verhalten | Umsetzung |
|---|---|---|
| **Die Hüllen** | Ehemalige Vermisste. Stehen regungslos in dunklen Räumen und **warten**, bis jemand nah genug ist. | Menschen-Modelle (KneeSoup), verdreht, mit Masken (`mask_mx_*`) |
| **Der Lauscher** | Blind, jagt nur nach **Geräuschen**. Rennen und Schießen locken ihn an. | AI Perception (Hearing); belohnt Schalldämpfer und leisen Nahkampf |
| **Der Hund** | Schnell, kommt in Rudeln, wenn Alarm ausgelöst wird. | Sound `dog_hybrid_mx_1` |
| **Der Zeitverzerrer** | Lässt Licht flackern, Räume verändern sich hinter dem Rücken der Spieler. | Sounds `time_warper_mx_1`, `distorted_reality_mx_*` |
| **Das Wesen** | Endgegner hinter dem Portal. Ab Kapitel 1 aus der Ferne hörbar. | Sounds `unknown_entity_*`, `monster_*` |

---

## Die Kapitel

### 1. Die Garagen *(Industriegebiet, nachts)*
- Den Lieferwagen finden. Im Handschuhfach liegt ein Zettel mit dem halben Code, die andere Hälfte steht
  als Graffiti an einer Garage.
- Der Code öffnet die Lagerhalle. Dort steht die erste Hülle still im Dunkeln.
- **Assets:** PSX Mega Pack II (Garagen, Lagerhallen, Container, Zäune), PSX Kidnapper's Van, Brutal Skyboxes

### 2. Das Wohnheim *(Flure, Wohnungen, Aufzug)*
- Der Strom ist aus. Die Spieler müssen **Sicherungen** in mehreren Wohnungen finden und in den
  Sicherungskasten setzen. Im Koop teilt man sich auf, was gefährlicher ist.
- Eine **Kassette** im Wohnzimmer verrät die Reihenfolge der Hebel. Danach fährt der Aufzug in den Keller.
- **Assets:** PSX Mega Pack (Flure, Möbel, Aufzug), PSX Tech (Sicherungskasten, Hebel)

### 3. Die Stollen *(Tunnel, Kanalisation)*
- Fast ganz dunkel, Batterien für die Taschenlampe sind knapp.
- Das **Strahlenmessgerät** zeigt, welcher Tunnel sicher ist.
- Hier jagt der Lauscher: Schleichen statt Schießen.
- **Assets:** PSX Mega Pack (Tunnel), Modular Retro FPS Kit, PSX Bunkers (Schächte, Gullys)

### 4. Anlage Tiefenruh *(Bunker)*
- Schlüsselkarten der **Stufe 1 bis 4** öffnen Schritt für Schritt tiefere Bereiche.
- **Disketten** enthalten Forschungsprotokolle, die man am Terminal liest.
- Das **Funkgerät** gibt manchmal falsche Codes durch. Das Wesen lügt.
- **Assets:** PSX Bunkers (Panzertür, Generatoren, Computer), PSX Tech (Terminals, Schalttafeln)

### 5. Der Riss *(Labor mit Portal und Testmaschine)*
- Finale: Die Maschine muss an mehreren Schalttafeln **gleichzeitig** abgeschaltet werden, während
  Kreaturen aus dem Portal kommen. Allein mit Bots, im Koop verteilt man sich.
- Der vermisste Freund steht vor dem Portal und trägt eine Maske …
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

1. **Kreatur-Modelle**: In den Paketen sind nur Menschen. Entweder Monster-Pakete besorgen oder die
   Menschen-Modelle in Blender verzerren.
2. **Arme/Hände für die Ego-Perspektive.**
3. **Weitere Fernkampfwaffen** (z. B. Schrotflinte): Sounds sind vorhanden, Modelle nicht.
4. **Animationen** für Figuren (z. B. über Mixamo).
5. Alle Assets liegen als **FBX/GLB** vor und müssen in UE5 importiert werden.

## Nächste Schritte

1. UE5-Projekt anlegen, Git LFS einrichten
2. Assets importieren, PSX-Look einstellen
3. Prototyp Kapitel 1: Code-Tür, eine Hülle, ein Jumpscare
4. Koop-Grundlagen (Listen Server) von Anfang an einplanen
