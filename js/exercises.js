/* 雙語動作庫。id 一旦寫進紀錄就不要改名。
 * E(id, 中文名, 英文名, mode, 預設量, 每下秒數, 左右各做, 負荷 none|low|high, 較輕替代 id, 中文要領×3, 英文要領×3, 安全提醒)
 * mode：'reps' 次數型、'time' 秒數型。
 */
(function (root) {
  'use strict';
  var list = [];
  function E(id, name, nameEn, mode, amount, secPerRep, perSide, load, easierId, cues, cuesEn, safety) {
    list.push({ id: id, name: name, nameEn: nameEn, mode: mode, amount: amount, secPerRep: secPerRep,
      perSide: !!perSide, load: load, easierId: easierId || '', cues: cues, cuesEn: cuesEn, safety: safety || '' });
  }
  var CHAIR = '手邊放一張穩固的椅子或靠牆 / Keep a sturdy chair or wall within reach';
  var BALL = '用軟球、在空曠處；頭暈就停 / Use a soft ball in a clear space; stop if dizzy';

  /* 足部 Foot */
  E('short_foot_sit','坐姿短足','Seated short foot','reps',10,6,false,'none','',
    ['腳掌貼地，腳趾放鬆不捲','腳跟往拇趾球拉近，足弓像小圓頂抬起','停 5 秒再放鬆'],
    ['Sole flat, toes relaxed','Draw heel toward big-toe ball so the arch domes','Hold 5 s, release']);
  E('short_foot_stand','站姿短足','Standing short foot','reps',8,6,false,'low','short_foot_sit',
    ['雙腳平均受力，膝微彎','足弓抬起，腳趾保持放鬆','停 5 秒再放鬆'],
    ['Weight even on both feet, soft knees','Lift the arches, toes stay relaxed','Hold 5 s, release']);
  E('short_foot_single','單腳站短足','Single-leg short foot','time',20,0,true,'high','short_foot_stand',
    ['先站穩再抬起另一腳','支撐腳足弓抬起','骨盆保持水平'],
    ['Balance first, then lift the other foot','Lift the standing arch','Keep hips level'], CHAIR);
  E('half_squat_arch','半蹲短足','Half squat with short foot','reps',10,5,false,'low','short_foot_stand',
    ['先做出短足','慢慢蹲到一半，膝蓋對腳尖','起身時足弓不塌'],
    ['Set the short foot first','Lower halfway, knees over toes','Stand up without losing the arch']);
  E('big_toe_lift','拇趾上抬與下壓','Big-toe lift and press','reps',10,3,true,'none','',
    ['拇趾單獨抬起，其他四趾壓地','再換拇趾壓地，四趾抬起','腳踝不要晃'],
    ['Lift only the big toe, press the others down','Then press the big toe, lift the others','Keep the ankle still']);
  E('toe_spread','五趾張開','Toe spread','time',20,0,false,'none','',
    ['腳跟與腳掌貼地','腳趾像扇子張開','不要勾腳趾'],
    ['Heel and forefoot stay down','Spread toes like a fan','Do not curl them']);
  E('band_toe_abduct','拇趾彈力繩外展','Band big-toe abduction','reps',12,3,false,'none','',
    ['彈力繩套雙腳大拇趾，腳跟靠攏','只用拇趾往外推','慢慢回，不用腳踝代償'],
    ['Loop band on both big toes, heels together','Push out with the big toes only','Return slowly without using the ankles']);
  E('towel_scrunch','毛巾抓取','Towel scrunch','time',30,0,true,'none','',
    ['坐穩，腳跟不離地','用腳趾把毛巾抓向自己','放開腳趾再抓一次'],
    ['Sit tall, heel stays down','Gather the towel with your toes','Release and repeat']);
  E('marble_pickup','彈珠夾取','Marble pickup','reps',8,6,true,'none','towel_scrunch',
    ['腳跟貼地','腳趾夾起彈珠放進碗','用腳趾動，不是整條腿'],
    ['Keep the heel down','Pick up a marble and drop it in a bowl','Move the toes, not the whole leg']);
  E('heel_raise_tripod','三點著地提踵','Tripod heel raise','reps',10,4,false,'low','',
    ['重心在拇趾球、小趾球、腳跟','踮起時腳踝不往外翻','3 秒慢慢放下'],
    ['Weight on big-toe ball, little-toe ball and heel','Rise without rolling the ankles out','Lower for 3 s'], CHAIR);
  E('heel_raise_single','單腳提踵','Single-leg heel raise','reps',6,4,true,'high','heel_raise_tripod',
    ['扶牆，單腳站','重心偏拇趾球往上踮','慢放，足弓不塌'],
    ['Hold the wall, stand on one leg','Rise through the big-toe ball','Lower slowly, keep the arch'], CHAIR);
  E('foot_roll','足底滾球','Foot ball roll','time',45,0,true,'none','',
    ['小球放腳底','從足跟慢慢滾到趾根','痠即可，不要痛'],
    ['Place a small ball under the foot','Roll slowly from heel to toe base','Mild soreness only, no pain']);
  E('ankle_circle','踝繞圈','Ankle circles','time',30,0,true,'none','',
    ['坐穩，一腳抬離地面','腳尖畫大圓，順逆各半','膝蓋不動'],
    ['Sit and lift one foot','Draw big circles both ways','Keep the knee still']);
  E('toe_heel_walk','腳尖與腳跟走','Toe and heel walk','time',30,0,false,'low','march',
    ['踮腳尖走一段','換腳跟走，腳趾翹起','步伐小而穩'],
    ['Walk on your toes','Then walk on your heels, toes up','Small steady steps'], CHAIR);
  E('calf_stretch','小腿靠牆伸展','Wall calf stretch','time',30,0,true,'low','',
    ['雙手扶牆，後腳伸直','後腳跟貼地、腳尖朝前','停住不彈震'],
    ['Hands on wall, back leg straight','Back heel down, toes forward','Hold without bouncing']);

  /* 暖身 Warm-up */
  E('march','原地踏步','March in place','time',60,0,false,'low','',
    ['腳掌踩穩再換腳','手臂自然擺動','呼吸保持順暢'],
    ['Plant each foot before switching','Swing arms naturally','Breathe easily']);
  E('cat_cow','貓牛式','Cat-cow','time',60,0,false,'none','',
    ['四足跪姿','吐氣拱背、吸氣放平再微微下沉','脊椎一節一節動'],
    ['On all fours','Exhale to round, inhale to extend gently','Move one segment at a time']);
  E('hip_hinge','雙腳髖鉸鏈','Hip hinge','reps',10,3,false,'low','',
    ['雙腳與髖同寬，膝微彎','臀部往後推，背保持平','用臀部發力站直'],
    ['Feet hip-width, soft knees','Push hips back, flat back','Drive up with your glutes']);

  /* 背肌與肩 Back and shoulders */
  E('band_row','彈力帶坐姿划船','Seated band row','reps',12,4,false,'none','',
    ['坐直，帶子繞腳掌','手肘貼身向後拉，肩胛夾緊','不聳肩，慢放'],
    ['Sit tall, band around feet','Elbows back, squeeze shoulder blades','No shrugging, return slowly']);
  E('band_pull_apart','彈力帶拉開','Band pull-apart','reps',12,3,false,'low','',
    ['手臂與肩同高向前伸','往兩側拉開到胸前','肩膀放鬆慢慢回'],
    ['Arms forward at shoulder height','Pull apart to your chest','Relax shoulders, return slowly']);
  E('prone_ytw','俯臥 Y-T-W','Prone Y-T-W','reps',8,5,false,'none','',
    ['趴姿，額頭輕靠毛巾','手臂依序做 Y、T、W 抬起','肩胛往下往後收'],
    ['Lie face down, forehead on a towel','Lift arms in Y, T, then W','Draw shoulder blades down and back']);
  E('bird_dog','鳥狗','Bird dog','reps',6,5,true,'none','',
    ['手在肩下、膝在髖下','對側手腳向前後伸長','骨盆不扭、腰不塌'],
    ['Hands under shoulders, knees under hips','Reach opposite arm and leg long','Hips level, no sagging']);
  E('wall_angel','靠牆天使','Wall angel','reps',8,5,false,'low','',
    ['背靠牆，膝微彎','手臂沿牆往上滑','不聳肩、不挺腰'],
    ['Back to wall, soft knees','Slide arms up the wall','No shrugging or arching']);
  E('sps_external_rotation','SPS 繩肩外旋','Shoulder external rotation','reps',10,3,true,'low','',
    ['手肘貼身彎 90 度','只轉前臂向外','慢慢回，身體不轉'],
    ['Elbow at your side, bent 90°','Rotate the forearm outward only','Return slowly, torso still']);

  /* 腿臀 Legs */
  E('sit_stand_assist','扶桌坐站','Assisted sit-to-stand','reps',8,4,false,'low','',
    ['雙手扶穩桌面','腳跟踩地站起','慢慢坐回'],
    ['Hold a sturdy table','Press through heels to stand','Sit back slowly']);
  E('chair_squat','椅子坐站','Chair sit-to-stand','reps',10,4,false,'low','sit_stand_assist',
    ['腳跟踩地，膝蓋對腳尖','站直夾臀','3 秒慢慢坐回'],
    ['Heels down, knees over toes','Stand tall and squeeze glutes','Sit back over 3 s']);
  E('glute_bridge','臀橋','Glute bridge','reps',12,3,false,'none','',
    ['躺姿屈膝，腳跟踩穩','臀部頂高到肩髖膝一直線','肋骨收下，不挺腰'],
    ['Lie down, knees bent, heels planted','Lift hips to a shoulder-hip-knee line','Ribs down, no arching']);
  E('band_side_walk','彈力帶側走','Band side walk','time',30,0,false,'high','clamshell',
    ['帶子套膝上，膝微彎','小步往側邊走','腳不拖地、膝不內夾'],
    ['Band above knees, soft knees','Take small side steps','No dragging, knees stay out']);
  E('clamshell','彈力帶蚌殼','Clamshell','reps',12,3,true,'none','',
    ['側躺屈膝，腳跟併攏','上面的膝蓋打開','骨盆不往後倒'],
    ['Side-lying, knees bent, heels together','Open the top knee','Do not roll the pelvis back']);
  E('reverse_lunge','後退弓步','Reverse lunge','reps',6,4,true,'high','chair_squat',
    ['扶椅站穩','一腳向後踩下蹲','前腳踩穩推回'],
    ['Hold the chair','Step back and lower','Push back through the front foot'], CHAIR);
  E('single_rdl','單腳硬舉','Single-leg deadlift','reps',6,4,true,'high','hip_hinge',
    ['扶椅，支撐膝微彎','髖往後推，後腳向後伸','背保持平、足弓不塌'],
    ['Hold the chair, soft standing knee','Hinge and reach the other leg back','Flat back, keep the arch'], CHAIR);

  /* 核心與循環 Core and circuit */
  E('dead_bug','死蟲','Dead bug','reps',6,4,true,'none','',
    ['仰躺，髖膝 90 度','對側手腳慢慢伸遠','腰貼地、吐氣'],
    ['Lie on back, hips and knees at 90°','Extend opposite arm and leg slowly','Low back down, exhale']);
  E('side_plank_knee','跪姿側撐','Kneeling side plank','time',20,0,true,'low','',
    ['手肘在肩膀正下方','膝蓋著地撐起髖部','身體成一直線'],
    ['Elbow under shoulder','Knees down, lift hips','Keep a straight line']);
  E('knee_drive','站姿抬膝摸手','Standing knee drive','time',30,0,false,'low','march',
    ['雙手舉高','抬膝同時手往下碰','不跳、節奏穩'],
    ['Reach arms up','Drive a knee up to meet your hands','No jumping, steady rhythm']);
  E('step_jack','低衝擊開合步','Low-impact step jack','time',30,0,false,'low','march',
    ['一腳向側邊踏出','手臂同時向上','換邊、不跳'],
    ['Step one foot out','Raise arms at the same time','Alternate without jumping']);

  /* 平衡與球場 Balance and court */
  E('tandem_stand','前後腳站','Tandem stand','time',30,0,true,'low','',
    ['一腳腳跟接另一腳腳尖','眼睛看前方一點','身體穩住不晃'],
    ['Heel touching toes in a line','Fix your eyes on one point','Hold steady'], CHAIR);
  E('single_leg_stand','單腳站','Single-leg stand','time',20,0,true,'high','tandem_stand',
    ['抬起一腳','支撐腳足弓抬起','進階再轉頭或閉眼'],
    ['Lift one foot','Keep the standing arch lifted','Progress to head turns or eyes closed'], CHAIR);
  E('side_step','側向小步移動','Lateral shuffle','time',30,0,false,'high','march',
    ['膝微彎、重心放低','小步向左右移動','腳不交叉'],
    ['Soft knees, stay low','Small steps side to side','Do not cross your feet']);
  E('split_ready','分腿預備蹲','Split-step ready stance','reps',10,3,false,'high','chair_squat',
    ['雙腳比肩寬，重心在前腳掌','輕輕下沉成預備姿勢','膝蓋對腳尖、不跳'],
    ['Feet wider than shoulders, on the balls','Sink lightly into ready position','Knees over toes, no hop']);

  /* 緩和 Cool-down */
  E('thoracic_rotation','胸椎旋轉','Thoracic rotation','reps',6,5,true,'none','',
    ['側躺屈膝，雙手向前','上手打開轉向另一側','眼睛跟著手'],
    ['Side-lying, knees bent, arms forward','Open the top arm to the other side','Follow your hand with your eyes']);
  E('chest_stretch','胸部伸展','Doorway chest stretch','time',30,0,true,'low','',
    ['前臂靠門框','身體微微向前轉開','感覺胸前拉長即可'],
    ['Forearm on a door frame','Turn gently away','Feel a mild stretch']);
  E('hip_flexor_stretch','髖屈肌伸展','Hip flexor stretch','time',30,0,true,'low','',
    ['單膝跪地','骨盆微後收再向前移','不要挺腰'],
    ['Half-kneel','Tuck pelvis, shift forward','Do not arch your back']);
  E('childs_pose','嬰兒式','Child’s pose','time',40,0,false,'none','',
    ['跪坐，上身向前趴','手臂向前放鬆','慢慢呼吸'],
    ['Sit back on heels, fold forward','Relax arms ahead','Breathe slowly']);

  /* 旋轉動力鍊 Rotational chain */
  E('pallof_press','Pallof 抗旋推','Pallof press','reps',8,4,true,'low','',
    ['側對固定點，帶子在胸前','雙手向前推','身體不要被拉轉'],
    ['Side-on to the anchor, band at chest','Press straight out','Resist the rotation']);
  E('pallof_rotate','Pallof 旋轉推','Pallof press with rotation','reps',8,4,true,'low','pallof_press',
    ['側對固定點推出','腳與髖帶動往外轉','慢慢控制回來'],
    ['Press out side-on','Turn away, led by feet and hips','Control the return']);
  E('band_chop','斜向劈砍（高到低）','High-to-low chop','reps',8,3,true,'low','',
    ['帶子固定高處','從高處斜拉到對側膝','後腳跟轉動帶動身體'],
    ['Anchor the band high','Pull diagonally to the opposite knee','Pivot the back heel']);
  E('band_lift','斜向上拉（低到高）','Low-to-high lift','reps',8,3,true,'low','',
    ['帶子固定低處','腳蹬地，斜拉到對側肩上','力量由腳經髖傳到手'],
    ['Anchor the band low','Push the floor and pull up across','Send force from feet to hips to hands']);
  E('rotation_row','站姿旋轉划船','Rotational row','reps',8,4,true,'low','band_row',
    ['面向固定點站穩','單手拉回同時轉髖','慢慢回到正面'],
    ['Face the anchor','Row one arm while turning the hips','Return to square slowly']);
  E('step_rotate','轉體踏步','Step and rotate','time',30,0,false,'high','thoracic_rotation',
    ['向側前方踏一步','髖先轉、胸再轉','踩穩再回原位'],
    ['Step out diagonally','Hips turn first, then chest','Land steady and return']);
  E('squat_rotate','蹲轉','Squat to rotation','reps',10,4,false,'low','chair_squat',
    ['淺蹲，雙手在胸前','起身時轉向一側','後腳跟跟著轉'],
    ['Shallow squat, hands at chest','Rise and rotate to one side','Let the back heel pivot']);
  E('hip_9090','髖 90/90 旋轉','Hip 90/90 rotation','reps',6,4,true,'none','',
    ['坐地，雙膝彎 90 度','膝蓋一起倒向另一側','上身保持直立'],
    ['Sit with knees bent 90°','Drop both knees to the other side','Keep torso tall']);
  E('rdl_rotate','單腳硬舉旋轉伸手','Single-leg RDL with reach','reps',6,4,true,'high','hip_hinge',
    ['扶椅，單腳站','前傾時對側手斜伸向支撐腳','起身時胸口打開'],
    ['Hold the chair, stand on one leg','Hinge and reach across to the standing foot','Open the chest as you rise'], CHAIR);

  /* 反應與動態視力 Reaction and vision */
  E('eye_tracking','追視練習','Eye tracking','time',30,0,false,'none','',
    ['拇指伸在眼前','頭不動，眼睛跟著拇指','左右、上下、斜向'],
    ['Hold a thumb in front of you','Keep head still, eyes follow','Side, up-down, diagonal'], BALL);
  E('ball_toss_switch','單球拋接換手','One-ball hand switch','time',40,0,false,'low','',
    ['雙腳站穩、膝微彎','單球從一手拋到另一手','眼睛追球的最高點'],
    ['Stand steady, soft knees','Toss one ball hand to hand','Track the top of the arc'], BALL);
  E('two_ball_catch','雙手交替接兩顆球','Two-ball alternate catch','time',40,0,false,'low','ball_toss_switch',
    ['雙手各拿一顆','一手拋出，另一手先交出再接','節奏慢而穩再加快'],
    ['One ball in each hand','Toss one, pass the other across, then catch','Slow and steady before speeding up'], BALL);
  E('wall_ball','牆面彈球接球','Wall ball catch','time',30,0,true,'low','ball_toss_switch',
    ['離牆約一大步','單手丟牆再接住','腳步跟著球調整'],
    ['Stand a big step from the wall','Throw and catch with one hand','Adjust your feet to the ball'], BALL);
  E('single_leg_catch','單腳站接球','Single-leg catch','time',20,0,true,'high','ball_toss_switch',
    ['靠牆邊單腳站','雙手拋接球','不穩就放下腳'],
    ['Stand on one leg near a wall','Toss and catch','Put the foot down if unsteady'], BALL);
  E('catch_rotate','轉體接球','Catch and rotate','time',40,0,false,'low','ball_toss_switch',
    ['預備姿勢拿球','拋球後轉髖換手接','回到正面再重複'],
    ['Ready stance with a ball','Toss, turn the hips and catch with the other hand','Reset and repeat'], BALL);

  /* 握力與前臂 Grip and forearm */
  E('grip_squeeze','握力器擠壓','Grip squeeze','reps',10,3,true,'none','',
    ['手腕保持中立','握緊停 1 秒','慢慢放開'],
    ['Keep the wrist neutral','Squeeze and hold 1 s','Release slowly']);
  E('wrist_extension','彈力繩腕伸展','Band wrist extension','reps',10,3,true,'none','',
    ['前臂放大腿上，掌心朝下','手背往上抬','3 秒慢放'],
    ['Forearm on thigh, palm down','Lift the back of the hand','Lower for 3 s']);
  E('finger_spread','手指張開','Finger spread','reps',12,3,false,'none','',
    ['彈力繩套在五指外','五指張開','慢慢收回'],
    ['Loop band around the fingers','Spread all five','Close slowly']);

  var byId = {};
  list.forEach(function (e) { byId[e.id] = e; });
  root.Exercises = { list: list, byId: byId };
})(typeof window !== 'undefined' ? window : globalThis);
