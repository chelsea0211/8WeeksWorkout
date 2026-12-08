/* 8 週課表（靜態資料）。
 * 項目格式：[動作 id, 部分 w暖身|m主要|c緩和, 組數, 次數或秒數(null=用動作預設), 每組後休息秒]
 * id／組數／量 可寫成 4 個值的陣列，依序對應第 1–2、3–4、5–6、7–8 週；組數 0 代表該階段不做。
 */
(function (root) {
  'use strict';

  var TEMPLATES = {
    F_arch: { name: '足弓日', nameEn: 'Arch day', minutes: 10, items: [
      ['ankle_circle','w',1,null,5],
      [['short_foot_sit','short_foot_stand','short_foot_stand','half_squat_arch'],'m',[3,3,2,2],[10,8,8,10],15],
      ['short_foot_single','m',[0,0,2,2],[20,20,20,25],10],
      [['heel_raise_tripod','heel_raise_tripod','heel_raise_single','heel_raise_single'],'m',[2,3,2,2],[10,10,6,8],[20,20,15,15]],
      ['foot_roll','c',1,[45,45,45,30],5],
      ['calf_stretch','c',1,null,0] ] },
    F_toe: { name: '拇趾日', nameEn: 'Big-toe day', minutes: 10, items: [
      ['toe_spread','w',2,null,10],
      ['big_toe_lift','m',[2,2,3,3],null,15],
      ['band_toe_abduct','m',3,[12,15,12,12],15],
      ['towel_scrunch','m',1,[30,30,40,40],10],
      ['marble_pickup','m',1,[8,8,6,6],10] ] },
    F_calf: { name: '小腿與踝日', nameEn: 'Calf and ankle day', minutes: 10, items: [
      ['ankle_circle','w',1,null,5],
      ['toe_heel_walk','w',2,null,10],
      [['heel_raise_tripod','heel_raise_tripod','heel_raise_single','heel_raise_single'],'m',[2,3,2,2],[10,10,6,6],[20,20,15,15]],
      [['tandem_stand','tandem_stand','short_foot_single','short_foot_single'],'m',2,[30,30,20,25],10],
      ['calf_stretch','c',[2,1,2,2],null,5],
      ['foot_roll','c',1,30,5] ] },
    F_light: { name: '足部輕鬆版', nameEn: 'Easy foot care', minutes: 5, items: [
      ['ankle_circle','w',1,20,5],
      ['foot_roll','m',1,60,5],
      ['big_toe_lift','m',1,8,10],
      ['calf_stretch','c',1,null,0] ] },

    S1: { name: '背肌', nameEn: 'Back', minutes: 10, items: [
      ['cat_cow','w',1,null,0],
      ['band_row','m',[2,3,3,3],null,15],
      ['band_pull_apart','m',[2,2,3,3],null,15],
      ['prone_ytw','m',[2,2,1,1],null,15],
      ['bird_dog','m',1,null,15],
      ['thoracic_rotation','c',1,null,0],
      ['chest_stretch','c',1,null,0] ] },
    S2: { name: '腿臀', nameEn: 'Legs and glutes', minutes: 10, items: [
      ['march','w',1,null,0],
      ['hip_hinge','w',1,null,15],
      ['chair_squat','m',[2,3,2,2],null,20],
      ['glute_bridge','m',[2,2,3,3],null,15],
      ['band_side_walk','m',[2,2,1,1],null,15],
      ['reverse_lunge','m',[1,1,2,2],null,15],
      ['hip_flexor_stretch','c',1,null,0],
      ['childs_pose','c',1,null,0] ] },
    S3: { name: '核心與代謝循環', nameEn: 'Core circuit', minutes: 10, items: [
      ['march','w',1,null,0],
      ['dead_bug','m',2,null,15],
      ['side_plank_knee','m',2,[20,25,30,30],15],
      ['knee_drive','m',2,null,[15,15,10,10]],
      ['step_jack','m',2,null,[15,15,10,10]],
      ['chair_squat','m',1,8,[15,15,10,10]],
      ['hip_flexor_stretch','c',1,null,0],
      ['childs_pose','c',1,null,0] ] },
    S4: { name: '背肌與肩', nameEn: 'Back and shoulders', minutes: 10, items: [
      ['cat_cow','w',1,null,0],
      ['sps_external_rotation','m',2,null,15],
      ['wall_angel','m',2,null,15],
      ['prone_ytw','m',[2,1,1,1],null,15],
      ['band_row','m',[1,2,2,2],null,15],
      ['chest_stretch','c',1,null,0],
      ['thoracic_rotation','c',1,null,0] ] },
    S5: { name: '單腳平衡腿力', nameEn: 'Single-leg balance', minutes: 10, items: [
      ['march','w',1,null,0],
      ['tandem_stand','m',[2,1,1,1],null,10],
      ['single_leg_stand','m',[2,2,2,1],[20,30,30,45],10],
      [['hip_hinge','single_rdl','single_rdl','single_rdl'],'m',2,[10,6,6,6],15],
      ['split_ready','m',2,null,15],
      ['calf_stretch','c',1,null,0],
      ['hip_flexor_stretch','c',1,null,0] ] },

    P1: { name: '旋轉核心', nameEn: 'Rotational core', minutes: 10, items: [
      ['march','w',1,null,0],
      [['pallof_press','pallof_rotate','pallof_rotate','pallof_rotate'],'m',2,null,15],
      ['band_chop','m',2,null,15],
      ['band_lift','m',2,null,15],
      ['hip_9090','c',1,null,0],
      ['thoracic_rotation','c',1,null,0] ] },
    P2: { name: '反應與視覺', nameEn: 'Reaction and vision', minutes: 10, items: [
      ['eye_tracking','w',2,null,10],
      ['ball_toss_switch','m',[4,1,1,1],null,20],
      ['two_ball_catch','m',[0,3,3,3],null,20],
      ['wall_ball','m',[2,2,1,1],null,15],
      ['single_leg_catch','m',[0,0,2,2],null,15],
      ['thoracic_rotation','c',1,null,0],
      ['chest_stretch','c',1,null,0] ] },
    P3: { name: '旋轉步法', nameEn: 'Rotational footwork', minutes: 10, items: [
      ['march','w',1,null,0],
      ['step_rotate','m',2,null,15],
      ['squat_rotate','m',[2,3,3,3],null,15],
      ['side_step','m',2,null,15],
      ['hip_9090','m',2,null,15],
      ['thoracic_rotation','c',1,null,0],
      ['calf_stretch','c',1,null,0] ] },
    P4: { name: '握力與前臂', nameEn: 'Grip and forearm', minutes: 10, items: [
      ['cat_cow','w',1,null,0],
      ['grip_squeeze','m',2,null,15],
      ['wrist_extension','m',1,null,15],
      ['finger_spread','m',2,null,15],
      ['rotation_row','m',2,null,15],
      ['chest_stretch','c',1,null,0] ] },
    P5: { name: '整合雙任務', nameEn: 'Integration (dual task)', minutes: 10, items: [
      ['march','w',1,null,0],
      [['tandem_stand','single_leg_catch','single_leg_catch','single_leg_catch'],'m',2,[30,20,20,20],15],
      [['squat_rotate','rdl_rotate','rdl_rotate','rdl_rotate'],'m',2,[10,6,6,6],15],
      ['split_ready','m',2,null,15],
      [['ball_toss_switch','catch_rotate','catch_rotate','catch_rotate'],'m',2,null,20],
      ['hip_flexor_stretch','c',1,null,0],
      ['thoracic_rotation','c',1,null,0] ] }
  };

  /* 週一…週日。步驟 4 的「週規劃」會讓你改打球日與休息日。 */
  var DEFAULT_WEEK = [
    { foot: 'F_arch', strength: 'S1', power: 'P1' },
    { foot: 'F_toe',  strength: 'S2', power: 'P2' },
    { foot: 'F_light' },
    { foot: 'F_calf', strength: 'S3', power: 'P3' },
    { foot: 'F_arch', strength: 'S4', power: 'P4' },
    { foot: 'F_toe',  strength: 'S5', power: 'P5' },
    { foot: 'F_light' }
  ];

  root.Plan = {
    START_DATE: '2026-12-14', // 第 1 週的星期一
    WEEKS: 8,
    TEMPLATES: TEMPLATES,
    DEFAULT_WEEK: DEFAULT_WEEK,
    PHASES: [
      { name: '學動作', nameEn: 'Learn' },
      { name: '加量', nameEn: 'Build' },
      { name: '加難度', nameEn: 'Challenge' },
      { name: '整合', nameEn: 'Integrate' }
    ]
  };
})(typeof window !== 'undefined' ? window : globalThis);
