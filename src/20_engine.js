/* =======================================================================
   引擎层：问卷 → 个性化计划
   ======================================================================= */

/* 动作模式 → 部位分组（用于「重点加强」加权） */
var PAT_GRP = {
  hpush:'chest', vpush:'shoulder', hpull:'back', vpull:'back',
  knee:'leg', hinge:'glute', lunge:'leg', quad:'leg', ham:'leg',
  chestiso:'chest', backiso:'back', side:'shoulder', rear:'shoulder',
  bic:'arm', tri:'arm', core:'core', calf:'leg'
};

/* 复合模式（次数低、休息长、加重幅度大） */
var COMPOUND = ['hpush','vpush','hpull','vpull','knee','hinge','lunge'];

var FOCUS_OPTS = [
  {id:'chest',    n:'胸'},
  {id:'back',     n:'背'},
  {id:'shoulder', n:'肩'},
  {id:'arm',      n:'手臂'},
  {id:'leg',      n:'大腿'},
  {id:'glute',    n:'臀部'},
  {id:'core',     n:'核心'}
];

/* ---------------- 器械判定 ---------------- */
function hasEquip(ex, equip){
  if(!ex.eq || ex.eq.length === 0) return true;
  var any = false;
  for(var i=0;i<ex.eq.length;i++){
    if(equip.indexOf(ex.eq[i]) >= 0){ any = true; break; }
  }
  if(!any) return false;
  if(ex.eqHard){
    for(var j=0;j<ex.eqHard.length;j++){
      if(equip.indexOf(ex.eqHard[j]) < 0) return false;
    }
  }
  return true;
}

function lvCap(level){
  if(level === 'novice') return 1;
  if(level === 'trained') return 3;
  return 2;
}

/* ---------------- 选动作 ---------------- */
function pickEx(pattern, equip, level, used, focus, guse){
  var cap = lvCap(level);
  function candidates(maxLv){
    var out = [];
    for(var i=0;i<POOL.length;i++){
      var ex = POOL[i];
      if(ex.p !== pattern) continue;
      if(used[ex.id]) continue;
      if(ex.lv > maxLv) continue;
      if(!hasEquip(ex, equip)) continue;
      out.push(ex);
    }
    /* 排序：重点部位 > 用器械的优先于自重 > 难度贴合 > 器械越通用 */
    out.sort(function(a,b){
      var fa = (focus && focus.indexOf(PAT_GRP[a.p]) >= 0) ? 1 : 0;
      var fb = (focus && focus.indexOf(PAT_GRP[b.p]) >= 0) ? 1 : 0;
      if(fa !== fb) return fb - fa;
      /* 整个计划里用得越少的动作越优先，避免 A/B 日撞车 */
      var ua = (guse && guse[a.id]) || 0;
      var ub = (guse && guse[b.id]) || 0;
      if(ua !== ub) return ua - ub;
      var wa = (a.eq && a.eq.length) ? 0 : 1;
      var wb = (b.eq && b.eq.length) ? 0 : 1;
      if(wa !== wb) return wa - wb;
      var da = Math.abs(a.lv - cap), db = Math.abs(b.lv - cap);
      if(da !== db) return da - db;
      return (a.eq ? a.eq.length : 0) - (b.eq ? b.eq.length : 0);
    });
    return out;
  }
  var list = candidates(cap);
  if(list.length === 0) list = candidates(Math.min(3, cap + 1));  /* 兜底：只放宽一级难度 */
  if(list.length === 0) return null;
  return list[0];
}

/* ---------------- 组次方案 ---------------- */
function schemeFor(pattern, goal, lv, focus){
  var g = GOALS[goal] || GOALS.muscle;
  var isCompound = COMPOUND.indexOf(pattern) >= 0;
  var lo = g.lo, hi = g.hi;

  if(!isCompound){ lo += 2; hi += 3; }        /* 孤立动作次数更高 */
  if(pattern === 'core'){ lo = 10; hi = 20; }
  if(pattern === 'calf'){ lo = 12; hi = 20; }
  hi = Math.min(hi, 20);
  if(hi - lo < 3) lo = Math.max(4, hi - 3);

  var sets = 3 + lv.sets;
  if(focus && focus.indexOf(PAT_GRP[pattern]) >= 0) sets += 1;  /* 重点部位加一组 */
  sets = Math.max(2, Math.min(5, sets));

  var rest = Math.round(g.rest * (isCompound ? 1 : 0.6) / 15) * 15;
  rest = Math.max(45, Math.min(240, rest));

  var rir = g.rir;
  if(!isCompound) rir = Math.max(0, rir - 1);

  return { sets:sets, lo:lo, hi:hi, rest:rest, rir:rir };
}

/* ---------------- 加重幅度 ---------------- */
function incFor(pattern, ex){
  if(pattern === 'knee' || pattern === 'hinge' || pattern === 'lunge') return 5;
  if(COMPOUND.indexOf(pattern) >= 0) return 2.5;
  if(ex.eq && ex.eq.indexOf('dumbbell') >= 0) return 2;
  return 1;
}

/* ---------------- 起始重量建议 ----------------
   按体重比例估算，第一次训练用来定标；之后一律以实际记录为准
------------------------------------------------ */
var BW_RATIO = {
  knee:0.70, hinge:0.85, lunge:0.16, hpush:0.45, vpush:0.32,
  hpull:0.42, vpull:0.48, quad:0.28, ham:0.24, chestiso:0.12,
  backiso:0.18, side:0.06, rear:0.05, bic:0.09, tri:0.20,
  core:0, calf:0.35
};

/* 自重类动作（哪怕需要单杠/双杠，也不需要配重量） */
var BW_IDS = [
  'pushup','pike-pushup','pullup','assisted-pullup','dip-chest','dip-triceps',
  'inverted-row','bw-squat','bw-lunge','glute-bridge','plank','deadbug',
  'ab-wheel','hanging-legraise','bench-dip'
];

function startWeightFor(pattern, ex, bodyWeight, level){
  if(BW_IDS.indexOf(ex.id) >= 0) return null;
  var r = BW_RATIO[pattern];
  if(r === undefined || r === 0) return null;
  var w = bodyWeight * r;
  if(level === 'novice') w *= 0.75;
  if(level === 'returner') w *= 0.85;

  /* 纯自重动作不给重量 */
  if(!ex.eq || ex.eq.length === 0) return null;

  /* 哑铃动作落到 2.5kg 档，并标明是每手重量 */
  var isDb = ex.eq.indexOf('dumbbell') >= 0 && ex.eq.length === 1;
  var step = isDb ? 2.5 : 2.5;
  w = Math.round(w / step) * step;
  w = Math.max(2.5, Math.min(200, w));
  return w;
}

/* ---------------- 生成单日 ---------------- */
function buildDay(dayTpl, profile, guse){
  var goal = profile.goal, lv = LEVELS[profile.level];
  var equip = profile.equip || [];
  var focus = profile.focus || [];
  var used = {};
  var list = [];

  for(var i=0;i<dayTpl.slots.length;i++){
    var pattern = dayTpl.slots[i];
    var ex = pickEx(pattern, equip, profile.level, used, focus, guse);
    if(!ex) continue;
    used[ex.id] = 1;
    if(guse) guse[ex.id] = (guse[ex.id] || 0) + 1;

    var s = schemeFor(pattern, goal, lv, focus);
    var sw = startWeightFor(pattern, ex, profile.weight, profile.level);

    list.push({
      exId: ex.id,
      name: ex.n,
      g: ex.g,
      p: ex.p,
      sets: s.sets,
      lo: s.lo,
      hi: s.hi,
      rir: s.rir,
      rest: s.rest,
      inc: incFor(pattern, ex),
      cue: ex.cue || [],
      err: ex.err || [],
      startW: sw,
      db: !!(ex.eq && ex.eq.indexOf('dumbbell') >= 0 && ex.eq.length === 1)
    });
  }

  return {
    key: dayTpl.key,
    name: dayTpl.name,
    focus: dayTpl.focus,
    warm: dayTpl.warm,
    exercises: list
  };
}

/* ---------------- 生成完整计划 ---------------- */
function genPlan(profile){
  var lv = LEVELS[profile.level] || LEVELS.returner;
  var days = Math.max(2, Math.min(5, profile.days || 3));
  days = Math.min(days, lv.daysMax > 0 ? days : days);

  var split = SPLITS[days];
  var outDays = [];
  var guse = {};
  for(var i=0;i<split.length;i++){
    outDays.push(buildDay(split[i], profile, guse));
  }

  /* 训练日分布：优先用与天数匹配的固定表，否则均分 */
  var schedPool = SCHEDULE[days] || SCHEDULE[3];
  var sched = schedPool[0].slice();

  var goal = GOALS[profile.goal] || GOALS.muscle;

  return {
    days: outDays,
    schedule: sched,
    weeks: lv.weeks || 8,
    goal: profile.goal,
    level: profile.level,
    cardio: goal.cardio,
    generatedAt: new Date().toISOString()
  };
}

/* ---------------- 8 周周期化 ---------------- */
var PHASES = [
  {w:[1,2], name:'适应期',   sets:0,  pct:'60–70%', rir:3, note:'只求动作正确，不追重量。练完应该是「想再来一次」，不是瘫掉。'},
  {w:[3,4], name:'容量期',   sets:1,  pct:'70–75%', rir:2, note:'组数最多的一段。宁可次数掉一点，也不要把动作做变形。'},
  {w:[5,6], name:'强化期',   sets:1,  pct:'75–80%', rir:1, note:'重量上来了。每组的最后一次应该很吃力但动作不变形。'},
  {w:[7,7], name:'超负荷周', sets:2,  pct:'80–85%', rir:1, note:'全力周。睡眠和吃饭必须跟上，否则这周会崩。'},
  {w:[8,8], name:'减载复测', sets:-1, pct:'50–60%', rir:4, note:'不是休息周，是让身体吸收前面成果。组数减半，重量降下来。'}
];

function phaseOf(weekIdx){
  var w = ((weekIdx % 8) + 8) % 8;
  w = w === 0 ? 8 : w;
  for(var i=0;i<PHASES.length;i++){
    if(w >= PHASES[i].w[0] && w <= PHASES[i].w[1]) return PHASES[i];
  }
  return PHASES[0];
}

function weekNumber(startISO, now){
  var s = new Date(startISO + 'T00:00:00');
  var n = now ? new Date(now) : new Date();
  var d = Math.floor((n - s) / 86400000);
  if(d < 0) d = 0;
  return Math.floor(d / 7) + 1;
}

/* ---------------- 有氧方案 ---------------- */
function cardioPlan(goal, days){
  var g = GOALS[goal] || GOALS.muscle;
  if(g.cardio === 'h'){
    return [
      {t:'HIIT 划船机', d:'500m × 4–6 组', note:'组间休息 90 秒，全程发力'},
      {t:'LISS 卧式单车', d:'30–40 分钟', note:'心率 120–135，能说话但不轻松'}
    ];
  }
  if(g.cardio === 'm'){
    return [
      {t:'LISS 卧式单车', d:'30 分钟 × 2 次/周', note:'心率 120–135'},
      {t:'训练后收尾', d:'8–10 分钟', note:'每次都做，加速恢复'}
    ];
  }
  return [
    {t:'LISS 卧式单车', d:'30 分钟 × 1 次/周', note:'心率 120–135'},
    {t:'训练后收尾', d:'8–10 分钟', note:'每次都做，降低第二天酸痛'}
  ];
}

/* ---------------- 营养 ---------------- */
function nutritionFor(profile){
  var w = profile.weight || 63, h = profile.height || 173, age = profile.age || 20;
  var bmr = 10 * w + 6.25 * h - 5 * age + 5;
  var act = {novice:1.45, returner:1.55, trained:1.65}[profile.level] || 1.55;
  var tdee = Math.round(bmr * act / 10) * 10;

  var target, pro, fat, carb;
  if(profile.goal === 'fatloss'){
    target = tdee - 400;
    pro = Math.round(w * 2.0);
    fat = Math.round(w * 0.8);
  }else if(profile.goal === 'muscle' || profile.goal === 'strength'){
    target = tdee + 350;
    pro = Math.round(w * 2.0);
    fat = Math.round(w * 1.0);
  }else{
    target = tdee + 150;
    pro = Math.round(w * 1.8);
    fat = Math.round(w * 0.9);
  }
  carb = Math.round((target - pro * 4 - fat * 9) / 4);

  return {
    bmr: Math.round(bmr), tdee: tdee, kcal: target,
    protein: pro, fat: fat, carb: carb,
    water: (Math.round(w * 0.04 * 10) / 10) + '–' + (Math.round(w * 0.05 * 10) / 10) + ' L',
    creatine: '5 g / 天，任何时间，不需要冲击期'
  };
}

/* ---------------- 计划自检 ---------------- */
function auditPlan(plan){
  var issues = [];
  if(!plan || !plan.days || plan.days.length === 0){
    issues.push('计划没有任何训练日');
    return issues;
  }
  for(var i=0;i<plan.days.length;i++){
    var d = plan.days[i];
    if(d.exercises.length < 3){
      issues.push('「' + d.name + '」只有 ' + d.exercises.length + ' 个动作，器械可能不够');
    }
    var seenId = {}, seenPat = {};
    for(var j=0;j<d.exercises.length;j++){
      var e = d.exercises[j];
      if(seenId[e.exId]) issues.push('「' + d.name + '」重复了同一个动作：' + e.name);
      seenId[e.exId] = 1;
      seenPat[e.p] = (seenPat[e.p] || 0) + 1;
      if(seenPat[e.p] === 3) issues.push('「' + d.name + '」同一动作模式出现 3 次：' + e.p);
    }
  }
  return issues;
}
