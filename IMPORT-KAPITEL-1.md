# Import-Liste für Kapitel 1 („Die Garagen“)

> ⚠️ **Wichtig:** Die Dateien **nicht** im Windows-Explorer in den Ordner `KoopHorrorShooter\Content\` kopieren!
> Unreal erkennt dort keine `.fbx`, `.glb`, `.png` oder `.ogg`. Die Dateien müssen **im Unreal-Editor**
> importiert werden: Explorer-Fenster und Unreal nebeneinander, Datei aus dem Explorer auf das
> **Content-Browser-Fenster in Unreal** ziehen. Erst dann entstehen `.uasset`-Dateien.
> Richtig importiert erkennt man es daran, dass GitHub Desktop Dateien mit der Endung **`.uasset`** anzeigt.

**So funktioniert es:**
1. Alle ZIPs liegen entpackt in einem Ordner **außerhalb** des Repos, z. B. `C:\Projekte\Assets-Rohdaten\`.
2. Unreal mit `KoopHorrorShooter\KoopHorrorShooter.uproject` öffnen.
3. Im **Content Browser** die Ordner aus der linken Spalte anlegen (Rechtsklick → *New Folder*).
4. In den Ordner klicken, die Dateien aus dem Windows-Explorer **hineinziehen** → *Import*.
5. Zum Schluss **File → Save All** und mit GitHub Desktop **Commit** + **Push**.

> Die Pfade unten beginnen im jeweiligen **entpackten Ordner**. Je nachdem, wie entpackt wurde, steht davor
> eventuell noch einmal der Paketname (z. B. `PSX Mega Pack II v1.8\PSX Mega Pack II v1.8\...`). Das ist egal,
> einfach weiterklicken bis zu den genannten Ordnern.

---

## 1. Umgebung → `Content/Tiefenruh/Environment/Industrial`

Aus **PSX Mega Pack II** → `PSX Mega Pack II\Models\GLB (recommended)\`

| Unterordner im Paket | Dateien |
|---|---|
| `Buildings\` | `garages_block_hr_1.glb`, `garage_hl_1.glb`, `garage_hm_1.glb`, `warehouse_mx_1.glb`, `warehouse_mx_2.glb`, `shed_ax_1.glb` |
| `Doors & Gates\` | `door_hr_6.glb`, `door_hr_8.glb`, `gate_1.glb` |
| `Modular Structures\` | `garage_door_frame_hr_1.glb`, `asphalt_hr_1.glb`, `asphalt_hr_1_large.glb` |
| `Modular Props\` | `metal_fence_hr_1.glb`, `metal_fence_hr_1_pillar_1.glb`, `concrete_fence_hr_1.glb`, `barricade_a_1.glb`, `barricade_b_1.glb` |
| `Large Props & Machinery\` | `shipping_container_mx_1.glb` |
| `Debris & Misc\` | `bricks_stacked_mx_1.glb`, `debris_bricks_mx_1.glb` |
| `Light Sources\` | `lamp_mx_1_a_on.glb`, `lamp_mx_1_a_off.glb`, `lamp_mx_2_on.glb` |
| `Decals\` | `graffiti_mx_1.glb`, `graffiti_mx_2.glb` |

Aus **PSX Bunkers** → `PSX Bunkers\Models\other-formats\GLB\`
- `trash_1.glb`, `trash_2.glb`, `sign_1.glb`

Aus **PSX Kidnapper's Van** → `PSX Kidnapper's Van\Models\GLB\`
- `van_1.glb`

## 2. Himmel → `Content/Tiefenruh/Environment/Sky`

Aus **Brutal Skyboxes** → `Brutal Skyboxes\Textures\Skyboxes\`
- `skybox_emx_33.png` (dunkler, bewölkter Nachthimmel)

## 3. Rätsel-Gegenstände → `Content/Tiefenruh/Items`

Aus **PSX Mega Pack** → `PSX Mega Pack\Models\GLB (recommended)\`

| Unterordner im Paket | Dateien |
|---|---|
| `Small Props\` | `keypad_1.glb`, `padlock_1.glb` |
| `Items & Weapons\` | `flashlight_mp_1.glb`, `battery_mp_1.glb`, `walkie_talkie_1.glb`, `ammo_box_mp_1.glb`, `bandage_mp_1.glb` |

Aus **PSX Bunkers** → `PSX Bunkers\Models\other-formats\GLB\`
- `note_1.glb` (der Zettel mit dem halben Code)

## 4. Waffen → `Content/Tiefenruh/Weapons`

Aus **PSX Mega Pack** → `PSX Mega Pack\Models\GLB (recommended)\Items & Weapons\`
- `pistol_mp_1.glb`, `pistol_mp_1_mag_loaded.glb`, `suppressor_mp_1.glb`
- `knife_mp_1.glb`, `police_baton_mp_1.glb`

## 5. Figuren (FBX)

Beim Import: **Skeletal Mesh an**, **Import Animations an**, **Create Physics Asset an**.

| Ziel im Content Browser | Paket → Datei |
|---|---|
| `Content/Tiefenruh/Characters/Arms` | **psx-first-person-arms-free-game-assets** → `arms_rig.fbx` (nicht aus „Old Versions“) |
| `Content/Tiefenruh/Characters/Creatures/Wrapper` | **TheWrapper.V2** → `MonsterPSX.fbx` |
| `Content/Tiefenruh/Characters/Creatures/TrayHound` | **thetrayhound_psx_fab** → `TheTrayHound\SK_TrayHound.fbx` |
| `Content/Tiefenruh/Characters/Creatures/Dragger` | **thedragger_psx_fab** → `TheDragger\SK_Dragger.fbx` |

Falls die Monster nach dem Import grau/ohne Farbe sind: die Texturen aus dem `Textures\`-Ordner des Pakets
(256er oder 512er) in denselben Unreal-Ordner ziehen und im Material als *Base Color* einsetzen.

## 6. Audio

### → `Content/Tiefenruh/Audio/Ambience`
- **ROT - Horror Audio Bundle** → `Audio\Ambiences\Module-1\`
  `ambience_the_mystery_mx_1_loop.ogg`, `ambience_it_sees_you_mx_1_loop.ogg`
- **Echoes - Audio Super Kit** → `Audio\Ambiences\`
  `ambience_d28_outdoors_loop.ogg`

### → `Content/Tiefenruh/Audio/Creatures`
- **ROT - Horror Audio Bundle** → `Audio\Sound Effects\Entities\`
  `unknown_entity_mx_1.ogg`, `unknown_entity_distant_mx_1.ogg`, `monster_mx_1.ogg`, `dog_hybrid_mx_1.ogg`

### → `Content/Tiefenruh/Audio/SFX`
- **ROT - Horror Audio Bundle** → `Audio\Sound Effects\Buttons & Levers\button_mx_1.ogg`
- **ROT - Horror Audio Bundle** → `Audio\Sound Effects\Doors & Gates\rusty_gate_mx_1.ogg`
- **Echoes - Audio Super Kit** → `Audio\SFX\Doors & Drawers\`
  `heavy_door_lock-unlock_1.ogg`, `heavy_door_open-close_1.ogg`
- **Echoes - Audio Super Kit** → `Audio\SFX\Player\Footsteps\`
  alle `footstep_concrete_a_*.ogg`
- **Echoes - Audio Super Kit** → `Audio\# Bonus Content\Pure Horror\One-shots\`
  `stinger_ph_1.ogg`, `stinger_ph_2.ogg`, `stinger_ph_3.ogg` (**Jumpscare-Sounds**)

### → `Content/Tiefenruh/Audio/Weapons`
- **Rust & Blood - SFX Library** → `Audio\Sound Effects\Firearms\Fire\`
  alle `pistol_fire_ufx_*.ogg` und `pistol_fire_suppressed_ufx_*.ogg`
- **Rust & Blood - SFX Library** → `Audio\Sound Effects\Firearms\Reloading\`
  `pistol_reloading_mag_in_ufx_1.ogg`, `pistol_reloading_mag_out_ufx_1.ogg`
- **Rust & Blood - SFX Library** → `Audio\Sound Effects\Melee\Swing\`
  `swing_miss_light_ufx_1.ogg`, `swing_miss_light_ufx_2.ogg`
- **Rust & Blood - SFX Library** → `Audio\Sound Effects\Melee\Hit\`
  alle `blunt_hit_body_ufx_*.ogg`, `sharp_hit_light_bloody_ufx_1.ogg`

### → `Content/Tiefenruh/Audio/UI`
- **Rust & Blood - SFX Library** → `Audio\Sound Effects\Player\Interactions\`
  `item_pickup_ufx_1.ogg`, `view_note_ufx_1.ogg`

Loops (`*_loop.ogg`) nach dem Import doppelklicken → **Looping** anhaken.

---

## Fertige Ordnerstruktur in Unreal

```
Content/Tiefenruh/
├── Environment/
│   ├── Industrial/
│   └── Sky/
├── Items/
├── Weapons/
├── Characters/
│   ├── Arms/
│   └── Creatures/
│       ├── Wrapper/
│       ├── TrayHound/
│       └── Dragger/
└── Audio/
    ├── Ambience/
    ├── Creatures/
    ├── SFX/
    ├── Weapons/
    └── UI/
```

Danach: **File → Save All** → GitHub Desktop → **Commit to main** → **Push origin**.
