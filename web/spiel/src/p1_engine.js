// TIEFENRUH – Kapitel 1: Industriegebiet · Wald · Bunker · Hotel
import * as THREE from 'three';
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js';
import * as SkeletonUtils from 'three/addons/utils/SkeletonUtils.js';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';
import { MeshBVH } from 'three-mesh-bvh';

let zufall = Math.random;
const $ = id => document.getElementById(id);
const DEG = Math.PI / 180;
const ss = (a, b, x) => { const t = Math.min(1, Math.max(0, (x - a) / (b - a))); return t * t * (3 - 2 * t); };
let seed = 11;
const R = (a = 0, b = 1) => { seed = (seed * 16807) % 2147483647; return a + (b - a) * (seed / 2147483647); };
const RP = arr => arr[Math.floor(R(0, arr.length - 1e-9))];
const rnd = (a, b) => a + zufall() * (b - a);
const pick = arr => arr[(zufall() * arr.length) | 0];

// ---------------------------------------------------------------- Dateien
const MODELS = [
  // Wald
  'h_diner', 'barricade_a_1', 'barricade_a_2', 'barricade_b_1', 'barricade_b_3', 'fence_a_1', 'fence_b_1', 'fence_b_pillar', 'fence_e_1', 'fence_e_pillar_1', 'garage_hl_1', 'shed_ax_2', 'wooden_plank_2', 'wooden_plank_4', 'door_hr_13', 'door_hr_12', 'wooden_crate_2_a', 'wooden_board_2', 'pillow_mp_1', 'book_mp_4', 'plate_mp_1', 'planter_pot_mp_1_full', 'lamp_5_on', 'lamp_3_on', 'curtain_rod_mp_1', 'ceiling_fan_mp_1', 'bed_4_2', 'armchair_2', 'coffee_table_1_2', 'pine_tree_n_1_3', 'pine_tree_n_2_4', 'pine_tree_n_3_3',
  'pills_bottle_1',
  'bench_mx_1_1', 'catwalk_1', 'ceiling_lamp_4_off', 'ceiling_lamp_4_on', 'cement_bags_mp_1_pallet_1', 'chair_mp_3', 'coffee_table_1', 'door_mp_1_loose', 'door_mp_6_loose', 'garage_hl_2', 'garage_hm_2', 'gear_mx_1', 'hanging_shelf_mx_1', 'mail_box_mx_1', 'pc_mp_1', 'photo_frame_mp_1', 'pickles_jar_mp_1_medium', 'pickles_jar_mp_1_small', 'pipe_valve_holder_large_2', 'platform_b_handrail_1', 'platform_mx_1', 'saw_blade_1', 'shed_ax_3', 'shed_ax_4', 'shelf_mx_1', 'shelf_mx_6', 'shelf_mx_8', 'sofa_4', 'spring_mx_1_large', 'stand_mx_1', 'stand_mx_2', 'stool_mx_1_1', 'toilet_cabin_mp_1', 'tv_mp_1', 'vending_machine_1', 'vent_mp_1', 'walkie_talkie_1', 'wall_top_part_hr_1', 'wall_top_part_hs_1', 'wall_top_part_rg_1', 'warehouse_mx_3', 'warehouse_mx_4', 'wires_hr_1', 'wires_hr_2', 'wooden_barrel_1',
  'di_bag', 'di_bags', 'di_booth', 'di_boxes', 'di_coffee', 'di_cooler', 'di_cubicles', 'di_fridge', 'di_fryer', 'di_hood', 'di_oven', 'di_plant', 'di_prep', 'di_rack', 'di_shelf', 'di_sink', 'di_soda', 'di_stool', 'di_stove', 'di_stoves', 'di_table', 'di_toilet', 'di_trash', 'di_vending', 'di_washbasin', 'ho_cart', 'ho_curtain', 'ho_pillow', 'ho_plank', 'ho_plaster', 'ho_radiator', 'ho_tile',
  'z_man', 'z_woman', 'z_cop', 'z_nurse', 'z_mech', 'z_haz', 'h_cottage', 'h_store', 'h_church', 'mine_tunnel', 'mine_barrel', 'mine_barrel2', 'mine_crate', 'mine_crate2', 'mine_generator', 'mine_tnt', 'mine_wagon', 'mine_fence',
  'car_01', 'car_02', 'car_03', 'car_04', 'car_05', 'metro_station', 'ub_busstop', 'ub_busstop_graffiti', 'ub_construction_cone', 'ub_duct', 'ub_dumpster_diagonal_closed', 'ub_dumpster_full_lid_open_red', 'ub_dumpster_lid_closed_blue', 'ub_flat_lshape', 'ub_flat_lshape_brick', 'ub_flat_lshape_large_alt', 'ub_flat_square_brick', 'ub_flat_square_brick_alt', 'ub_flat_square_concrete', 'ub_flat_square_concrete_alt', 'ub_hangar1', 'ub_jersey_barrier', 'ub_jersey_barrier_broken_center_dirty', 'ub_metaltrashcan_beaten', 'ub_metaltrashcan_beaten_overflowing', 'ub_pipe_rusted', 'ub_plackard_broken', 'ub_plackard_closed', 'ub_road_3_corner', 'ub_road_3_junction', 'ub_road_3_straight', 'ub_road_3_tjunction', 'ub_street_light', 'ub_traffic_cone_round', 'ub_traffic_light', 'ub_trash_can_overflowing', 'ub_type_3_barrier_3_planks', 'ub_valve_red_with_handle',
  'baseball_bat_mx_1', 'baseball_bat_mx_2', 'butcher_knife_mp_1', 'cell_phone_hammer_mx_1', 'hammer_mx_1', 'hammer_mx_2', 'hand_saw_1', 'machete_mx_1', 'makeshift_melee_mx_1', 'melee_cross_mx_1', 'melee_fish_skewer_mx_1', 'melee_stale_baguette_mx_1', 'pick_axe_mx_1', 'pipe_melee_mx_1', 'rolling_pin_mx_1', 'rubber_hammer_mx_1', 'screwdriver_mp_1', 'shovel_mx_1', 'sickle_mx_1', 'sword_mp_1', 'wp_ak', 'wp_aug', 'wp_awp', 'wp_beretta', 'wp_famas', 'wp_galil', 'wp_glock', 'wp_m249', 'wp_m4', 'wp_mag7', 'wp_mk1', 'wp_r8', 'wp_sawed', 'wp_sg553', 'wp_tec9', 'wp_usp', 'wp_xm', 'wrench_mx_1', 'wrench_mx_2', 'of_armchair_green', 'of_book_case', 'of_coffee_machine', 'of_computer_keyboard', 'of_computer_monitor', 'of_conference_chair_grey', 'of_couch_blue', 'of_desk1_alt_weathered', 'of_desk1_weathered', 'of_desk2_alt_weathered', 'of_desk2_weathered', 'of_desk_phone_with_cable', 'of_desktop_brick', 'of_divider_wood_low', 'of_file_cabinet_large', 'of_file_cabinet_large_open', 'of_file_cabinet_largest', 'of_file_cabinet_small', 'of_file_cabinet_small_open', 'of_mug', 'of_office_chair_black', 'of_office_chair_grey', 'of_office_chair_grey_alt', 'of_paper_single_sheet', 'of_paper_stack', 'of_square_desklamp', 'of_wall_clock', 'of_water_cooler_bottle_attached', 'of_whiteboard',
  // Industriegebiet
  'warehouse_mx_1',
  'shed_ax_1', 'storage_tank_mx_1', 'tank_system_mx_1', 'distillery_mx_1', 'electrical_equipment_1', 'electrical_equipment_2', 'shipping_container_mx_1_1', 'shipping_container_mx_2', 'shipping_container_mx_2_1', 'pipe_2',
  'lamp_mx_2_on', 'lamp_mx_3_on', 'lamp_mx_4_on', 'concrete_fence_hr_1', 'concrete_fence_hr_1_pillar_1',
  'metal_fence_hr_1', 'metal_fence_hr_1_pillar_1', 'debris_bricks_mx_1', 'debris_bricks_mx_2', 'bricks_stacked_mx_1',
  'gravel_pile_hr_1', 'gravel_pile_hr_2', 'poster_cx_4', 'poster_cx_9', 'poster_cx_11', 'poster_cx_13', 'graffiti_mx_1', 'graffiti_mx_2',
  'graffiti_mx_4', 'graffiti_mx_5', 'cage_mx_1', 'machinery_mx_1', 'test_machine_mx_1', 'van_1', 'tire_1', 'tire_2',
  'old_mattress_mx_1', 'concrete_pipe_hm_1_middle', 'metal_barrel_hr_1', 'metal_barrel_hr_3', 'gas_cylinder_mx_1', 'jerrycan_mx_1', 'scrap_metal_mx_1', 'trash_1', 'trash_2', 'trash_3', 'wooden_crate_1', 'glass_bottle_mx_3_broken', 'ladder_hr_1_long', 'beam_hl_1', 'bench_mx_1', 'boiler_hx_4', 'brick_mx_1', 'concrete_block_mx_1', 'doorway_hr_1', 'doorway_hr_1_wide', 'doorway_hs_1_wide', 'doorway_rg_2_wide', 'doorway_rtx_1_wide', 'fence_e_2', 'floor_ceiling_rtx_1', 'floor_ceiling_rtx_2', 'floor_ceiling_rtx_3', 'garage_door_frame_hr_1', 'garage_door_frame_hr_2', 'garage_door_frame_hs_1', 'garage_door_frame_hs_2', 'garage_door_frame_rg_1', 'garage_door_frame_rg_2', 'lamp_mx_1_b_on', 'luggage_mp_1', 'pillar_hr_5', 'pillar_hs_5', 'pillar_rg_5', 'pipe_dx_2', 'pipes_hr_1_horizontal_middle_1', 'pipes_hr_5_middle', 'platform_ax_2', 'portal_mx_1', 'poster_cx_12', 'poster_cx_15', 'poster_cx_5', 'roof_mh_4_a_1', 'roof_mh_4_b_1', 'roof_mh_4_b_2', 'roof_mh_4_b_3', 'roof_mh_4_b_4', 'shipping_container_mx_1_hollow_1', 'shipping_container_mx_1_hollow_1_1', 'speaker_mx_1', 'wall_hr_1', 'wall_hr_15', 'wall_hr_1_double', 'wall_hr_1_hole_1', 'wall_hr_1_m_2', 'wall_hs_1', 'wall_hs_15', 'wall_hs_1_double', 'wall_hs_1_m_2', 'wall_rg_1', 'wall_rg_15', 'wall_rg_1_double', 'wall_rg_1_m_2', 'wall_rtx_1', 'warehouse_hl_1', 'water_tower_hm_1', 'window_hr_1', 'window_hs_1', 'window_rg_1', 'window_rtx_1', 'windows_hr_1', 'windows_hs_1', 'windows_rg_1', 'wooden_board_1', 'wooden_crate_hx_2', 'wooden_crate_hx_2_1', 'wooden_crate_hx_4', 'wooden_crate_hx_5', 'wooden_plank_1',
  // Wald
  'pine_tree_n_1', 'pine_tree_n_2', 'pine_tree_n_1_1', 'pine_tree_n_2_2', 'pine_tree_n_3', 'pine_tree_n_3_2', 'tree_5', 'tree_6', 'tree_7', 'tree_8',
  'tree_1', 'tree_9', 'fern_1', 'fern_2', 'fern_3', 'grass_1', 'grass_2', 'grass_3', 'grass_4', 'wheat_1', 'stone_1', 'stone_2', 'stone_3',
  'stone_4', 'stone_5', 'tree_log_1', 'tree_stump_1', 'mushroom_n_1', 'mushroom_n_3', 'sign_2',
  // Bunker
  'arc_ceilingdebris', 'bars_metal_1', 'bars_metal_2', 'beam_rtx_2_pipes', 'bed_1', 'bed_2_1', 'concrete_pipe_hm_1_end_bars_1', 'dec_graffiti_dontleave', 'dec_paper_scatter', 'dec_water_stain', 'fix_curtain_a', 'fix_radiator', 'fur_beamseating_3', 'map_mx_1', 'mask_mx_3', 'med_bed_a', 'med_bed_b', 'med_bedsidecabinet_a', 'med_ivpole_a', 'med_overbedtable_a', 'med_stretcher_a', 'med_stretcher_b', 'med_wheelchair', 'military_radio_2', 'of_computer_tower', 'of_tv', 'open_book_mp_1', 'pc_monitor_mp_1', 'pipe_cx_1', 'pipe_e_1', 'pipes_hr_1', 'prp_poster_a', 'shelf_mp_3', 'sign_1', 'sign_3', 'sign_4', 'supply_crate_1_2', 'supply_crate_1_3_empty', 'wires_hr_4', 'wooden_crate_9',
  'bunker_entrance_1', 'blast_door_1_frame', 'tunnel_straight', 'tunnel_junction_four_way', 'tunnel_hole_2', 'wall_1_plain',
  'pillar_11', 'beam_6', 'beam_7', 'bars_metal_3', 'lamp_0', 'generator_1', 'machinery_1', 'machinery_2', 'machinery_3', 'metal_crate_3',
  'metal_shelf_1', 'metal_shelf_2', 'military_radio_1', 'table_large_3', 'chair_wooden_1', 'power_supply_1', 'scanner_1', 'drain_cover_2',
  'vent_4', 'wall_box_1', 'wall_box_2', 'wall_box_3', 'wood_pallet_1', 'wooden_crate_8', 'water_barrel_1',
  'supply_box_1', 'computer_1', 'canned_food_3', 'trash_4', 'trash_5', 'cardboard_box_1', 'cardboard_box_2', 'keypad_1', 'wires_hr_3', 'canned_food_mp_5_rusty',
  'bars_metal_4', 'bed_2', 'bucket_mx_1', 'bucket_mx_2', 'canned_food_4', 'canned_food_5', 'canned_food_mp_1', 'canned_food_mp_2', 'canned_food_mp_3', 'chair_mp_4', 'doorway_2_plain', 'doorway_3_plain', 'doorway_4_plain', 'first_aid_kit_hr_1', 'glass_bottle_1', 'jerrycan_1', 'metal_barrel_hr_2', 'paint_can_mx_1', 'pipe_1', 'plastic_bottle_mx_1', 'shelf_mx_3', 'shelf_mx_7', 'stool_mx_1', 'toolbox_mx_1', 'tunnel_ancle', 'tunnel_junction_three_way', 'tunnel_manhole_shaft_beginning_1', 'wooden_crate_3',
  // Hotel
  'armchair_1_2', 'armchair_2_2', 'bed_1_frame', 'bed_4_1', 'bed_4_4', 'bed_5_1', 'bed_5_4', 'bedside_table_1_2', 'bedside_table_2', 'bedside_table_2_2', 'book_mp_1', 'book_mp_6', 'ceiling_fan_mp_2', 'ceiling_lamp_mp_1_off', 'chair_mp_5', 'chair_mp_5_2', 'clock_2', 'coffee_table_1_3', 'dinner_table_1_2', 'display_cabinet_mp_2', 'display_cabinet_mp_2_2', 'door_3_loose', 'door_4_loose', 'elevator_2', 'elevator_buttons_1', 'elevator_call_button_1', 'elevator_doorway_2', 'elevator_screen_1', 'elevator_sign_1', 'fork_mp_1', 'glass_bottle_2', 'glass_bottle_mx_1', 'glass_bottle_mx_2', 'handheld_fm_radio_etx_1', 'lamp_2_2_on', 'lamp_2_off', 'lamp_5_off', 'lamp_mx_1_b_off', 'notebook_1', 'photo_frame_mp_2', 'pillow_mp_2', 'planter_pot_mp_1_empty', 'potted_cactus_mp_1', 'soap_mx_1', 'sofa_1_2', 'sofa_3_2', 'sofa_4_2', 'sofa_5', 'sofa_5_2', 'spoon_mp_1', 'table_large_2_2', 'table_large_3_3', 'toilet_mp_1_1', 'tv_mp_1_1', 'tv_table_4', 'tv_table_4_2', 'wardrobe_mp_1_2', 'wardrobe_mp_1_3',
  'bed_4', 'bed_5', 'bedside_table_1', 'wardrobe_mp_1', 'armchair_1', 'sofa_1', 'sofa_3', 'tv_table_1', 'toilet_mp_1', 'painting_1',
  'carpet_mp_1', 'ceiling_lamp_mp_1_on', 'door_1_loose', 'door_2_loose', 'elevator_1', 'elevator_doorway_1',
  'table_large_2', 'display_cabinet_mp_1', 'shelf_mp_2', 'shelf_mp_5', 'cobweb_4', 'clock_1', 'dinner_table_1', 'old_mattress_mp_1', 'cross_1', 'monitoring_screen_mp_1', 'chair_mp_1',
  // Gegenstände & Waffen
  'knife_mp_1', 'rusty_crowbar_mx_1', 'axe_mx_1', 'ammo_box_mp_1', 'bandage_mp_1', 'note_1', 'battery_mp_1', 'key_mp_2',
  'car_battery_1', 'keycard_1_authorization_level_2',
  // Kreaturen & Arme
  'hound', 'wrapper', 'contort', 'brute', 'weaver', 'doll', 'dragger', 'arms',
  'char_1', 'char_2', 'char_3', 'char_4',
];
const TEXS = ['concrete_wall_12', 'metal_floor_2', 'concrete_tx_3', 'dirt_3', 'misc_tx_1', 'misc_tx_2', 'misc_tx_4', 'plaster_1', 'wood_floor_1',
  'wood_wall_1', 'tiles_floor_3', 'hl_office_complex_style_drop_ceiling_1', 'blood_wall_hell_1', 'concrete_wall_13', 'concrete_wall_5', 'concrete_7', 'concrete_tx_2', 'metal_rusty_tsk_1', 'asphalt_hr_1', 'misc_tx_3', 'wood_floor_2', 'fabric_tx_1', 'rock_3', 'stone_3', 'roofing_2', 'metal_roof_tx_1', 'wood_2', 'wood_6', 'grass_4', 'dirt_5', 'water_2',
  'concrete_wall_10', 'concrete_wall_11', 'concrete_wall_9', 'concrete_wall_8', 'concrete_wall_20', 'concrete_wall_18', 'concrete_wall_tx_5', 'metal_wall_tx_3', 'tile_floor_tx_3', 'concrete_wall_tx_4', 'hl_office_complex_style_concrete_wall_1', 'hl_office_complex_style_concrete_wall_2_3', 'hl_office_complex_style_carpet_floor_1', 'wall_6_plain', 'wall_rx_1', 'tiles_floor_4', 'tiles_floor_5'];
const SOUNDS = ['ambience_d28_outdoors', 'ambience_the_mystery_1', 'ambience_it_sees_you_1', 'ambience_natural_mx_1_loop', 'ambience_nightmares_mx_1_loop',
  'ambience_pressure_mx_1_loop', 'ambience_whispers_mx_1_loop', 'ambience_it_is_getting_closer_mx_1_loop', 'static_loop_1', 'generator_1_loop',
  'footstep_concrete_a_1', 'footstep_concrete_a_2', 'footstep_concrete_a_3', 'footstep_concrete_a_4', 'footstep_dirt_ufx_1', 'footstep_dirt_ufx_2',
  'footstep_dirt_ufx_3', 'footstep_dirt_ufx_4', 'footstep_wood_a_1', 'footstep_wood_a_2', 'footstep_wood_a_3', 'footstep_wood_a_4', 'footstep_metal_a_1', 'footstep_metal_a_2',
  'heavy_door_lock-unlock_1', 'heavy_door_open-close_1', 'door_1_open', 'unknown_entity_distant_1', 'unknown_entity_distant_3', 'unknown_entity_1',
  'unknown_entity_mx_2', 'unknown_entity_mx_3', 'monster_1', 'monster_2', 'monster_mx_1', 'monster_roar_1', 'monster_roar_2', 'zombie_roar_1', 'zombie_roar_2',
  'daemon_roar_1', 'dog_hybrid_1', 'stinger_ph_1', 'stinger_ph_2', 'sfx_stinger_mx_1', 'sfx_stinger_mx_2', 'sfx_stinger_mx_3', 'sfx_stinger_mx_4',
  'sfx_shocker_scream_mx_1', 'sfx_poltergeist_mx_2', 'sfx_someone_is_watching_you_mx_1', 'sfx_something_is_off_mx_1', 'sfx_chills_mx_1', 'sfx_impact_mx_5',
  'impact_glass', 'blunt_hit_body', 'blunt_hit_metal', 'bones_breaking_1', 'crack_1_wood', 'sharp_hit_light_bloody', 'swing_miss_light', 'swing_miss_heavy',
  'firearm_universal_empty_barrel', 'item_pickup', 'item_equip', 'medkit_use',
  'new_objective', 'lever_1', 'rusty_gate_mx_1', 'button_1', 'button_2', 'view_note', 'monster_approaching_distant_1'];

// ---------------------------------------------------------------- Renderer
const canvas = $('view');
const renderer = new THREE.WebGLRenderer({ canvas, antialias: false, powerPreference: 'high-performance' });
renderer.setPixelRatio(1);
renderer.shadowMap.enabled = true;
renderer.shadowMap.type = THREE.PCFSoftShadowMap;
renderer.autoClear = false;
let quality = 1;
let psx = false;
// Einstellungen (im Browser gespeichert)
const SET_DEF = { sens: 1, vol: 0.85, fov: 72, bright: 1, inv: false, psx: false, low: false, mparms: true, mus: 0.8, diff: 1 };
const SET = Object.assign({}, SET_DEF);
try { Object.assign(SET, JSON.parse(localStorage.getItem('tiefenruh_settings') || '{}')); } catch (e) {}
psx = !!SET.psx;
function saveSettings() { try { localStorage.setItem('tiefenruh_settings', JSON.stringify(SET)); } catch (e) {} }

const scene = new THREE.Scene();
scene.fog = new THREE.FogExp2(0x2b2a24, 0.02);
const camera = new THREE.PerspectiveCamera(72, 1, 0.05, 170);
camera.rotation.order = 'YXZ';
scene.add(camera);
// Arme (eigene Szene, wird über die Welt gezeichnet)
const fpScene = new THREE.Scene();
const fpCam = new THREE.PerspectiveCamera(74, 1, 0.01, 10);
fpScene.add(fpCam);
const fpAmb = new THREE.AmbientLight(0x8890a0, 0.9); fpScene.add(fpAmb);
const fpKey = new THREE.DirectionalLight(0xfff0d8, 1.6); fpKey.position.set(0.3, 0.6, 1); fpScene.add(fpKey);
const muzzle = new THREE.PointLight(0xffc070, 0, 4, 2); fpCam.add(muzzle); muzzle.position.set(0.15, -0.1, -0.6);
// Vollbild-Jumpscare
const scareScene = new THREE.Scene(); scareScene.background = new THREE.Color(0x000000);
const scareCam = new THREE.PerspectiveCamera(58, 1, 0.01, 30);

const rt = new THREE.WebGLRenderTarget(4, 4, { type: THREE.HalfFloatType, depthBuffer: true });
const post = new THREE.ShaderMaterial({
  uniforms: { tDiffuse: { value: rt.texture }, uTime: { value: 0 }, uRes: { value: new THREE.Vector2(1, 1) }, uExpo: { value: 1 },
    uLift: { value: new THREE.Vector3(0.02, 0.018, 0.008) }, uGain: { value: new THREE.Vector3(1.0, 0.97, 0.86) }, uVig: { value: 0.9 },
    uGrain: { value: 0.06 }, uPsx: { value: 0 }, uHurt: { value: 0 }, uWarp: { value: 0 } },
  vertexShader: 'varying vec2 vUv; void main(){ vUv = uv; gl_Position = vec4(position.xy, 0., 1.); }',
  fragmentShader: `
    uniform sampler2D tDiffuse; uniform float uTime, uExpo, uVig, uGrain, uPsx, uHurt, uWarp; uniform vec2 uRes; uniform vec3 uLift, uGain;
    varying vec2 vUv;
    vec3 aces(vec3 x){ x *= 0.8; return clamp((x*(2.51*x+0.03))/(x*(2.43*x+0.59)+0.14), 0., 1.); }
    float h(vec2 p){ return fract(sin(dot(p, vec2(12.9898,78.233))) * 43758.5453); }
    void main(){
      vec2 uv = vUv; vec2 c = uv - 0.5;
      uv.x += uWarp * 0.012 * sin(uv.y * 40. + uTime * 30.);
      float ca = dot(c,c) * (0.004 + uWarp * 0.05 + uHurt * 0.02);
      vec3 col = vec3(texture2D(tDiffuse, uv + c*ca*8.).r, texture2D(tDiffuse, uv).g, texture2D(tDiffuse, uv - c*ca*8.).b);
      col = aces(col * uExpo);
      col = pow(col, vec3(1./2.2));
      col = uLift + col * (uGain - uLift);
      float l = dot(col, vec3(0.299,0.587,0.114));
      col = mix(vec3(l), col, 0.8 - uHurt * 0.5);
      float vg = smoothstep(0.95, 0.2, length(c*vec2(1.15,1.)));
      col *= mix(1., vg, uVig);
      col = mix(col, col * vec3(1.3, 0.25, 0.2), uHurt * (1. - vg) * 1.4);
      float g = h(uv*uRes + fract(uTime*7.)*100.) - 0.5;
      col += g * (uGrain + uWarp * 0.3) * (1.2 - l);
      if (uPsx > 0.5) { col = floor(col*31. + h(floor(uv*uRes))*0.9) / 31.; }
      gl_FragColor = vec4(col, 1.);
    }`,
  depthTest: false, depthWrite: false,
});
const postScene = new THREE.Scene(), postCam = new THREE.OrthographicCamera(-1, 1, 1, -1, 0, 1);
postScene.add(new THREE.Mesh(new THREE.PlaneGeometry(2, 2), post));

function resize() {
  const w = innerWidth, h = innerHeight;
  const base = Math.min(devicePixelRatio || 1, 1.25) * quality;
  renderer.setPixelRatio(base); renderer.setSize(w, h, false);
  const s = psx ? Math.min(base, 300 / h) : base;
  const rw = Math.max(2, Math.round(w * s)), rh = Math.max(2, Math.round(h * s));
  rt.setSize(rw, rh);
  rt.texture.magFilter = psx ? THREE.NearestFilter : THREE.LinearFilter; rt.texture.minFilter = psx ? THREE.NearestFilter : THREE.LinearFilter; rt.texture.needsUpdate = true;
  post.uniforms.uRes.value.set(rw, rh); post.uniforms.uPsx.value = psx ? 1 : 0;
  camera.aspect = fpCam.aspect = scareCam.aspect = w / h;
  camera.updateProjectionMatrix(); fpCam.updateProjectionMatrix(); scareCam.updateProjectionMatrix();
}
addEventListener('resize', resize);

// ---------------------------------------------------------------- Laden
const gltfs = {}, buffers = {}, texs = {}; let ARMANIM = null;
const progress = {};
const TOTAL_BYTES = 86800000; let lastProg = performance.now();
function showProgress() {
  let l = 0; for (const k in progress) l += progress[k][0];
  lastProg = performance.now();
  $('bar').firstElementChild.style.width = Math.min(99, l / TOTAL_BYTES * 100).toFixed(1) + '%';
  $('loadtxt').textContent = (l / 1048576).toFixed(1) + ' von ' + (TOTAL_BYTES / 1048576).toFixed(0) + ' MB geladen';
}
const loader = new GLTFLoader();
const audioLoader = new THREE.AudioLoader();
const texLoader = new THREE.TextureLoader();
try { window.createImageBitmap = undefined; } catch (e) {}
// Datei holen: bricht ab, wenn 20 s lang nichts ankommt, und versucht es bis zu 4-mal
async function fetchBytes(url, key) {
  for (let tries = 0; ; tries++) {
    const ac = new AbortController(); let timer;
    const kick = () => { clearTimeout(timer); timer = setTimeout(() => ac.abort(), 20000); };
    try {
      kick(); const r = await fetch(url, { signal: ac.signal }); if (!r.ok) throw new Error(url + ': ' + r.status);
      const rd = r.body.getReader(), parts = []; let got = 0;
      for (;;) { kick(); const { done, value } = await rd.read(); if (done) break; parts.push(value); got += value.length; progress[key] = [got, got]; showProgress(); }
      clearTimeout(timer);
      const all = new Uint8Array(got); let o = 0; for (const p of parts) { all.set(p, o); o += p.length; }
      return all;
    } catch (e) {
      clearTimeout(timer); progress[key] = [0, 0];
      if (tries >= 3) throw e; await new Promise(r => setTimeout(r, 800 * (tries + 1)));
    }
  }
}
async function fetchText(url, key) { return new TextDecoder().decode(await fetchBytes(url, key)); }
// Texturbilder vorab holen (max. 6 gleichzeitig) und als blob:-URL an den GLTFLoader geben
const imgCache = new Map(); let imgSlots = 6; const imgWait = [];
const imgSlot = () => imgSlots > 0 ? (imgSlots--, Promise.resolve()) : new Promise(r => imgWait.push(r));
const imgFree = () => { const n = imgWait.shift(); if (n) n(); else imgSlots++; };
function preloadImg(uri) {
  if (!imgCache.has(uri)) imgCache.set(uri, (async () => {
    await imgSlot();
    try { const b = await fetchBytes(uri, uri); return URL.createObjectURL(new Blob([b], { type: uri.endsWith('.jpg') ? 'image/jpeg' : 'image/png' })); }
    catch (e) { console.warn('Textur fehlt', uri, e); return null; } finally { imgFree(); }
  })());
  return imgCache.get(uri);
}
const imgURL = {};
loader.manager.setURLModifier(u => imgURL[u] || u);
// Modelle liegen gebündelt in models/pack_NN.json ({name: glTF}), Liste in models/packs.json
async function loadPack(file) {
  const pack = JSON.parse(await fetchText('models/' + file, file));
  // neuere Pakete bringen ihre Texturen gleich mit (#tex: Pfad → base64)
  for (const u in pack['#tex'] || {}) imgCache.set(u, Promise.resolve(URL.createObjectURL(new Blob([Uint8Array.from(atob(pack['#tex'][u]), c => c.charCodeAt(0))], { type: u.endsWith('.jpg') ? 'image/jpeg' : 'image/png' }))));
  for (const n in pack) if (MODELS.includes(n)) { try { await buildModel(n, pack[n]); } catch (e) { console.warn(n, e); } }
}
async function buildModel(n, j) {
  await Promise.all((j.images || []).filter(i => i.uri).map(async i => { const u = await preloadImg(i.uri); if (u) imgURL[i.uri] = u; }));
  // Geometrie steht als base64 im Feld b64, Texturen liegen als eigene Bilddateien in mtex/
  const bs = atob(j.buffers[0].b64); delete j.buffers[0].b64; const bin = new Uint8Array(bs.length);
  for (let i = 0; i < bs.length; i++) bin[i] = bs.charCodeAt(i);
  const js = new TextEncoder().encode(JSON.stringify(j));
  const jl = (js.length + 3) & ~3, bl = (bin.length + 3) & ~3;
  const glb = new Uint8Array(12 + 8 + jl + 8 + bl), dv = new DataView(glb.buffer);
  dv.setUint32(0, 0x46546C67, true); dv.setUint32(4, 2, true); dv.setUint32(8, glb.length, true);
  dv.setUint32(12, jl, true); dv.setUint32(16, 0x4E4F534A, true); glb.fill(0x20, 20, 20 + jl); glb.set(js, 20);
  dv.setUint32(20 + jl, bl, true); dv.setUint32(24 + jl, 0x004E4942, true); glb.set(bin, 28 + jl);
  const g = await loader.parseAsync(glb.buffer, '');
  prepMaterials(g.scene);
  // Stadt-Bausatz: Modelle liegen versetzt im Raum → auf Mitte (x/z) und Boden (y) schieben
  if (n.startsWith('ub_')) { const b = new THREE.Box3().setFromObject(g.scene), c = b.getCenter(new THREE.Vector3()); for (const ch of g.scene.children) ch.position.sub(new THREE.Vector3(c.x, b.min.y, c.z)); }
  gltfs[n] = g;
}
const within = (p, ms) => Promise.race([p, new Promise(r => setTimeout(r, ms))]);
const loadTex = (url, key) => within(new Promise(res => texLoader.load(url, t => { t.colorSpace = THREE.SRGBColorSpace; texs[key] = t; res(); }, undefined, () => res())), 40000);
let ZANIM = null;
async function loadAll() {
  const jobs = [];
  // nicht alles gleichzeitig anfragen
  const queue = JSON.parse(await fetchText('models/packs.json', 'packs'));
  const worker = async () => { while (queue.length) { const f = queue.shift(); try { await loadPack(f); } catch (e) { console.warn(e); } } };
  for (let i = 0; i < 4; i++) jobs.push(worker());
  for (const n of SOUNDS) jobs.push(within(new Promise(res => audioLoader.load('audio/' + n + '.mp3', b => { buffers[n] = b; res(); },
    e => { progress[n] = [e.loaded, e.total || e.loaded]; showProgress(); }, () => res())), 60000));
  jobs.push(loadSfx().catch(e => console.warn('Waffenklänge fehlen', e)));
  jobs.push(fetchText('models/arms_anim.json', 'armanim').then(t => { ARMANIM = JSON.parse(t); }).catch(e => console.warn('Armanimationen fehlen', e)));
  jobs.push(fetchText('models/pack_fps.json', 'fps').then(t => { FPSD = JSON.parse(t); }).catch(e => console.warn('Waffenbewegungen fehlen', e)));
  jobs.push(fetchText('models/char_anim.json', 'charanim').then(t => { CHANIM = JSON.parse(t); }).catch(e => console.warn('Figurenanimationen fehlen', e)));
  jobs.push(fetchText('models/zom_anim.json', 'zomanim').then(t => { ZANIM = JSON.parse(t); }));
  for (const n of TEXS) jobs.push(loadTex('tex/' + n + '.png', n));
  jobs.push(loadTex('sky_yard.jpg', 'sky_yard'), loadTex('sky_forest.jpg', 'sky_forest'), loadTex('blood.png', 'blood'));
  const watch = setInterval(() => { if (performance.now() - lastProg > 15000) $('loadtxt').textContent = 'Verbindung langsam – es wird weiter versucht …'; }, 3000);
  await Promise.all(jobs); clearInterval(watch); zombieClips(ZANIM);
  $('bar').firstElementChild.style.width = '100%';
  { const failed = MODELS.filter(n => !gltfs[n]); if (failed.length > 12) throw new Error(failed.length + ' Modelle fehlen'); if (failed.length) console.warn('fehlend', failed); }
}
function prepMaterials(root) {
  root.traverse(o => {
    if (!o.isMesh) return;
    o.castShadow = o.receiveShadow = true;
    const mats = Array.isArray(o.material) ? o.material : [o.material];
    for (const m of mats) {
      if ('metalness' in m) { m.metalness = 0; m.roughness = Math.max(0.75, m.roughness); }
      if (m.isMeshPhysicalMaterial) { m.transmission = 0; m.thickness = 0; m.ior = 1.5; m.sheen = 0; m.clearcoat = 0; m.specularIntensity = 0.3; }
      for (const k of ['map', 'emissiveMap']) { const t = m[k]; if (t) { t.anisotropy = 4; t.needsUpdate = true; } }
      if (m.transparent && m.alphaTest === 0) { m.alphaTest = 0.4; m.transparent = false; m.depthWrite = true; }
      if (m.alphaTest > 0) { m.side = THREE.DoubleSide; o.userData.foliage = true; }
    }
  });
}

// ---------------------------------------------------------------- Audio
const listener = new THREE.AudioListener();
camera.add(listener);
function play(name, vol = 1, rate = 1) {
  const b = buffers[name]; if (!b) return null;
  const a = new THREE.Audio(listener); a.setBuffer(b); a.setVolume(vol); a.setPlaybackRate(rate); a.play(); return a;
}
// Waffenklänge: ein Paket {name: mp3 als base64}. Namen enden auf eine Nummer, SFXN zählt die Varianten.
const SFXN = {}, sfxLast = {};
async function loadSfx() {
  const P = JSON.parse(await fetchText('models/pack_sfx.json', 'sfx'));
  await Promise.all(Object.keys(P).map(async n => { try { buffers[n] = await listener.context.decodeAudioData(Uint8Array.from(atob(P[n]), c => c.charCodeAt(0)).buffer); const m = /^(.*)(\d)$/.exec(n); if (m) SFXN[m[1]] = Math.max(SFXN[m[1]] || 0, +m[2]); } catch (e) { console.warn('Klang', n, e); } }));
}
// zufällige Variante, nie zweimal dieselbe hintereinander
function sv(n) { const c = SFXN[n]; if (!c) return n; let i = 1 + Math.floor(zufall() * c); if (c > 1 && i === sfxLast[n]) i = i % c + 1; sfxLast[n] = i; return n + i; }
// Begrenzer am Ausgang: viele Schüsse gleichzeitig übersteuern nicht. Der Browser hebt danach an, das nimmt der zweite Regler zurück.
try { const cx = listener.context, l = cx.createDynamicsCompressor(), g = cx.createGain(); l.threshold.value = -5; l.ratio.value = 10; l.knee.value = 0; l.attack.value = 0.002; l.release.value = 0.12; g.gain.value = 0.733; listener.setFilter(l); l.disconnect(); l.connect(g); g.connect(cx.destination); } catch (e) { console.warn(e); }
const sndRoot = new THREE.Group(); scene.add(sndRoot);
function play3D(obj, name, vol = 1, ref = 4, rate = 1) {
  const b = buffers[name]; if (!b) return null;
  const a = new THREE.PositionalAudio(listener); a.setBuffer(b); a.setRefDistance(ref); a.setRolloffFactor(1.6);
  a.setVolume(vol); a.setPlaybackRate(rate); obj.add(a); a.play();
  a.source.onended = () => { obj.remove(a); };
  return a;
}
// Geräusch an einer Stelle der Welt (z. B. hinter dem Spieler)
function playAt(p, name, vol = 1, ref = 3, rate = 1) {
  const o = new THREE.Object3D(); o.position.copy(p); sndRoot.add(o);
  const a = play3D(o, name, vol, ref, rate); setTimeout(() => sndRoot.remove(o), 16000); return a;
}
const loops = {};
function loop2D(name, vol = 0) { const b = buffers[name]; if (!b) return null; const a = new THREE.Audio(listener); a.setBuffer(b); a.setLoop(true); a.setVolume(vol); a.play(); loops[name] = a; a.userData = { v: vol }; return a; }
function loopVol(name, v) { const a = loops[name]; if (a) a.userData.t = v; }
function updateLoops(dt) { for (const k in loops) { const a = loops[k]; const t = a.userData.t ?? a.userData.v; a.userData.v += (t - a.userData.v) * Math.min(1, dt * 1.2); a.setVolume(a.userData.v); } }

// ---------------------------------------------------------------- Welt-Helfer
const statics = [];                 // Meshes für die Kollision
const circles = [];                 // Baumstämme: [x, z, r]
const walls = [];                   // unsichtbare Grenzen (Box3)
let baseY = 0;                      // Höhe des Stockwerks, das gerade eingerichtet wird
const lamps = [];                   // Lichtquellen
const glowMat = {};

function place(name, p, rotY = 0, opts = {}) {
  const g = gltfs[name]; if (!g) { console.warn('fehlt', name); return new THREE.Object3D(); }
  const o = g.scene.clone(true);
  o.position.set(p[0], p[1] + baseY, p[2]);
  o.rotation.set((opts.rx || 0) * DEG, rotY * DEG, (opts.rz || 0) * DEG);
  if (opts.s) typeof opts.s === 'number' ? o.scale.setScalar(opts.s) : o.scale.set(...opts.s);
  if (opts.shadow === false) o.traverse(m => { if (m.isMesh) m.castShadow = false; });
  scene.add(o);
  o.updateMatrixWorld(true);
  if (DYN[name] && (opts.collide !== false || name === 'glass_bottle_1')) { o.userData.dyn = true; dynObjs.push({ name, o }); }      // loser Gegenstand (Physik)
  else if (opts.collide !== false) statics.push(o);
  return o;
}
const deco = (n, p, r = 0, o = {}) => place(n, p, r, { collide: false, shadow: false, ...o });
// An Wände angedockte Objekte: werden nach dem Bau per Strahl bündig an die echte Wandfläche geschoben
const mounts = [], shelfFill = [];
function mount(n, p, r = 0, o = {}) { const obj = deco(n, p, r, o); const m = { o: obj, r, off: o.off ?? 0.015, ry: o.ry ?? 0, far: o.far ?? 6 }; mounts.push(m); return m; }
const _corners = [new THREE.Vector3(), new THREE.Vector3(), new THREE.Vector3(), new THREE.Vector3(), new THREE.Vector3(), new THREE.Vector3(), new THREE.Vector3(), new THREE.Vector3()];
function minAlong(obj, nv) {
  // kleinste Ausdehnung des Objekts entlang der Wandnormalen (Rückseite)
  let mn = 1e9; obj.updateMatrixWorld(true);
  obj.traverse(m => {
    if (!m.isMesh) return; if (!m.geometry.boundingBox) m.geometry.computeBoundingBox();
    const b = m.geometry.boundingBox; let i = 0;
    for (const x of [b.min.x, b.max.x]) for (const y of [b.min.y, b.max.y]) for (const z of [b.min.z, b.max.z]) _corners[i++].set(x, y, z).applyMatrix4(m.matrixWorld);
    for (const c of _corners) mn = Math.min(mn, c.x * nv.x + c.z * nv.z);
  });
  return mn;
}
function snapMounts() {
  const ray = new THREE.Ray(), nv = new THREE.Vector3();
  for (const m of mounts) {
    if (m.done) continue; m.done = true;
    nv.set(Math.sin(m.r * DEG), 0, Math.cos(m.r * DEG));
    let hit = null;
    // erst knapp davor, dann weiter weg (Gebäude mit Rampen oder Vorbauten)
    for (const out of [1.2, 3]) {
      ray.origin.copy(m.o.position).addScaledVector(nv, out); ray.origin.y += m.ry; ray.direction.copy(nv).negate();
      const h = collider.boundsTree.raycastFirst(ray, THREE.DoubleSide);
      if (h && h.distance < out + m.far) { hit = h; break; }
    }
    if (!hit) continue;
    const plane = hit.point.x * nv.x + hit.point.z * nv.z;
    m.o.position.x = hit.point.x; m.o.position.z = hit.point.z;
    const back = minAlong(m.o, nv);
    m.o.position.addScaledVector(nv, plane + m.off - back); m.o.updateMatrixWorld(true);
    if (m.lamp) { m.lamp.p.copy(m.o.position).add(m.d); m.lamp.sprite.position.copy(m.lamp.p); }
    if (m.after) m.after(m.o);
  }
  const filled = [];
  for (const f of shelfFill) {
    const fy = f.y || 0; ray.origin.set(f.x, fy + 2.6, f.z); ray.direction.set(0, -1, 0);
    const hits = collider.boundsTree.raycast(ray, THREE.DoubleSide).filter(h => h.face && Math.abs(h.face.normal.y) > 0.7 && h.point.y < fy + 2.6 && h.point.y > fy + 0.02).sort((a, b) => b.point.y - a.point.y);
    const lv = []; for (const h of hits) if (!lv.some(y => Math.abs(y - h.point.y) < 0.3)) lv.push(h.point.y);
    for (const y of lv) if (R() < f.p) filled.push(deco(RP(f.names), [f.x, y + 0.005, f.z], f.r + R(-12, 12)));
  }
  // Regalinhalt zu wenigen Netzen zusammenfassen
  if (filled.length) {
    for (const o of filled) { o.updateMatrixWorld(true); o.traverse(m => { if (m.isMesh && m.visible) bakeList.push([m, false, false]); }); scene.remove(o); }
    const n0 = scene.children.length; bakeKit();
    for (const m of scene.children.slice(n0)) { const c = m.geometry.boundingBox.getCenter(new THREE.Vector3()); if (c.x < 200) (c.z > -24 ? W.yardRoots : W.forestRoots).push(m); }
  }
  shelfFill.length = 0;
}
// Sprühfarbe direkt auf die Wand (für Code-Ziffern)
const decals = [];
function sprayDecal(text, p, r, opts = {}) {
  const c = document.createElement('canvas'); c.width = 512; c.height = 256; const g = c.getContext('2d');
  let fs = 170; const ff = (opts.font || 'bold 170px Impact, "Arial Black", sans-serif').replace(/\d+px/, () => { fs = +(opts.font || '170px').match(/(\d+)px/)[1]; return '%px'; });
  g.font = ff.replace('%', fs); while (fs > 30 && g.measureText(text).width > 470) { fs -= 6; g.font = ff.replace('%', fs); }
  g.textAlign = 'center'; g.textBaseline = 'middle';
  g.fillStyle = opts.color || '#d01818';
  for (let k = 0; k < 3; k++) { g.globalAlpha = 0.35; g.fillText(text, 256 + rnd(-4, 4), 128 + rnd(-4, 4)); }
  g.globalAlpha = 1; g.fillText(text, 256, 128);
  for (let k = 0; k < 14; k++) { g.globalAlpha = rnd(0.4, 0.9); g.fillRect(rnd(80, 430), rnd(150, 190), rnd(2, 5), rnd(20, 70)); }
  g.globalCompositeOperation = 'destination-out';
  for (let k = 0; k < 600; k++) { g.globalAlpha = rnd(0.1, 0.5); g.fillRect(rnd(0, 512), rnd(0, 256), 3, 3); }
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace;
  const w = opts.w || 1.6;
  const m = new THREE.Mesh(new THREE.PlaneGeometry(w, w / 2), new THREE.MeshStandardMaterial({ map: t, transparent: true, depthWrite: false, roughness: 0.9, polygonOffset: true, polygonOffsetFactor: -4 }));
  m.position.set(p[0], p[1] + baseY, p[2]); m.rotation.y = r * DEG; scene.add(m); m.updateMatrixWorld(true);
  mounts.push({ o: m, r, off: 0.02, ry: 0, far: 8 });
  return m;
}

// Viele gleiche Objekte (Bäume, Gras …) als InstancedMesh, in Kacheln für Frustum-Culling
const vegMeshes = [];
function scatter(name, items, opts = {}) {
  const g = gltfs[name]; if (!g || !items.length) return;
  const src = g.scene; src.updateMatrixWorld(true);
  const cells = new Map();
  for (const it of items) { const k = Math.floor(it[0] / 30) + ',' + Math.floor(it[2] / 30); if (!cells.has(k)) cells.set(k, []); cells.get(k).push(it); }
  const tm = new THREE.Matrix4(), q = new THREE.Quaternion(), e = new THREE.Euler(), sv = new THREE.Vector3(), pv = new THREE.Vector3();
  src.traverse(m => {
    if (!m.isMesh) return;
    for (const list of cells.values()) {
      const im = new THREE.InstancedMesh(m.geometry, m.material, list.length);
      list.forEach((it, i) => {
        e.set(it[5] || 0, it[3] || 0, it[6] || 0); q.setFromEuler(e); sv.setScalar(it[4] || 1); pv.set(it[0], it[1], it[2]);
        tm.compose(pv, q, sv).multiply(m.matrixWorld); im.setMatrixAt(i, tm);
      });
      im.castShadow = opts.shadow !== false; im.receiveShadow = true;
      im.computeBoundingSphere();
      if (opts.veg) { vegMeshes.push(im); im.userData.veg = !name.startsWith('tree'); }
      scene.add(im);
    }
  });
}

const matCache = {};
function texMat(name, sx, sy, tint = 0xffffff, rough = 0.95) {
  const key = [name, Math.round(sx * 4), Math.round(sy * 4), tint].join('|');
  if (matCache[key]) return matCache[key];
  const base = texs[name];
  const m = new THREE.MeshStandardMaterial({ color: tint, roughness: rough, metalness: 0 });
  if (base) { const t = base.clone(); t.wrapS = t.wrapT = THREE.RepeatWrapping; t.repeat.set(Math.max(1, sx / 2.5), Math.max(1, sy / 2.5)); t.anisotropy = 4; t.needsUpdate = true; m.map = t; }
  return matCache[key] = m;
}
function slab(cx, cy, cz, sx, sy, sz, tex, opts = {}) {
  const big = Math.max(sx, sz), tall = sy > 1 ? sy : Math.min(sx, sz);
  const m = new THREE.Mesh(new THREE.BoxGeometry(sx, sy, sz), texMat(tex, opts.rx || big, opts.ry || tall, opts.tint));
  m.position.set(cx, cy + baseY, cz); m.castShadow = opts.cast !== false; m.receiveShadow = true;
  scene.add(m); m.updateMatrixWorld(true);
  if (opts.collide !== false) statics.push(m);
  return m;
}
function boundary(x1, z1, x2, z2, h = 6) {
  const b = new THREE.Box3(new THREE.Vector3(Math.min(x1, x2), -20, Math.min(z1, z2)), new THREE.Vector3(Math.max(x1, x2), h, Math.max(z1, z2)));
  walls.push(b); return b;
}
function glowTexture() {
  const c = document.createElement('canvas'); c.width = c.height = 64; const x = c.getContext('2d');
  const g = x.createRadialGradient(32, 32, 0, 32, 32, 32);
  g.addColorStop(0, 'rgba(255,255,255,1)'); g.addColorStop(0.2, 'rgba(255,255,255,0.45)'); g.addColorStop(0.55, 'rgba(255,255,255,0.08)'); g.addColorStop(1, 'rgba(255,255,255,0)');
  x.fillStyle = g; x.fillRect(0, 0, 64, 64); const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; return t;
}
let glowTex = null;
function lamp(p, color = 0xffc77a, inten = 10, dist = 14, opts = {}) {
  glowTex ||= glowTexture(); if (baseY) p = [p[0], p[1] + baseY, p[2]];
  const sm = new THREE.SpriteMaterial({ map: glowTex, color, blending: THREE.AdditiveBlending, depthWrite: false, transparent: true, fog: true });
  const sp = new THREE.Sprite(sm); sp.position.set(p[0], p[1], p[2]); sp.scale.setScalar(opts.glow ?? 1.4); scene.add(sp);
  const L = { p: new THREE.Vector3(...p), color: new THREE.Color(color), inten, dist, flick: opts.flick || 0, sprite: sp, cur: 1, t: R(0, 10), on: opts.on ?? 1, dead: 0, group: opts.group || null };
  sp.userData.s = sp.scale.x;
  lamps.push(L); return L;
}
