/* =======================================================================
   今天：训练执行页
   ======================================================================= */

var OPEN_EX = {};

function curDate(){ return UI.pickDate || isoDate(); }

function findDay(p, key){
  if(!p || !p.plan) return null;
  for(var i=0;i<p.plan.days.length;i++){
    if(p.plan.days[i].key === key) return p.plan.days[i];
  }
  return null;
}

function dayForDate(p, date){
  var lg = p.logs[date];
  if(lg && lg.k){
    var d = findDay(p, lg.k);
    if(d) return d;
  }
  var wd = weekdayIdx(parseISO(date));
  var idx = p.plan.schedule.indexOf(wd);
  if(idx >= 0 && p.plan.days.length){
    return p.plan.days[idx % p.plan.days.length];
  }
  return null;
}

function currentWeek(p, date){
  var d = daysBetween(p.startDate, date || isoDate());
  if(d < 0) d = 0;
  return Math.floor(d / 7) + 1;
}

/* 当前周期实际要做几组：基础组数 + 周期偏移（减载周减半） */
function effectiveSets(p, date, ex){
  var ph = phaseOf(currentWeek(p, date || isoDate()));
  var n = ex.sets || 3;
  if(ph.sets < 0) n = Math.max(2, Math.round(n / 2));
  else n = n + ph.sets;
  return Math.max(2, Math.min(6, n));
}

/* 读取某动作的组记录；没有就返回一份未落盘的默认值 */
function getSets(p, date, exDef){
  var arr = setsOf(p, date, exDef.exId);
  if(arr && arr.length) return arr;
  var out = [];
  var sug = suggestFor(p, exDef, date);
  var w = (sug && sug.w !== null && sug.w !== undefined) ? sug.w : '';
  var n = effectiveSets(p, date, exDef);
  for(var i=0;i<n;i++){
    out.push({ w: w, r: exDef.lo, done: 0 });
  }
  return out;
}

function doneCount(arr){
  var n = 0;
  for(var i=0;i<arr.length;i++) if(arr[i].done) n++;
  return n;
}

/* ---------------- 主视图 ---------------- */
function viewToday(p){
  var date = curDate();
  var wk = currentWeek(p, date);
  var ph = phaseOf(wk);
  var day = dayForDate(p, date);
  var todayIso = isoDate();
  var isToday = (date === todayIso);

  var hd = header('第 ' + wk + ' 周 · ' + ph.name,
    day ? day.name : '休息日',
    '<div class="wk-badge"><span>WEEK</span><b>' + wk + '</b></div>');
  var h = '';

  /* 日期条 */
  h += '<div class="card tight" style="display:flex;align-items:center;gap:10px;padding:10px 12px">' +
    '<button class="btn sm ghost" data-act="day-prev" style="padding:6px 10px">‹</button>' +
    '<div style="flex:1;text-align:center">' +
      '<div style="font-weight:700;font-size:14px">' +
        (isToday ? '今天 · ' : '') + date.slice(5).replace('-', '.') + ' 周' + WD_CN[weekdayIdx(parseISO(date))] +
      '</div>' +
      (isToday ? '' : '<div class="tiny muted">补记 / 查看历史</div>') +
    '</div>' +
    '<button class="btn sm ghost" data-act="day-next" style="padding:6px 10px">›</button>' +
    (isToday ? '' : '<button class="btn sm ghost" data-act="day-today" style="padding:6px 10px">今</button>') +
  '</div>';

  /* 阶段卡 */
  h += '<div class="card" style="margin-top:10px">' +
    '<div style="display:flex;gap:8px;flex-wrap:wrap;align-items:center;margin-bottom:8px">' +
      '<span class="pill g">第 ' + wk + ' 周 · ' + ph.name + '</span>' +
      '<span class="pill o">RIR ' + ph.rir + ' · ' + ph.pct + '</span>' +
    '</div>' +
    '<div class="tiny muted" style="line-height:1.75">' + ph.note + '</div>' +
  '</div>';

  /* 训练日切换 */
  h += '<div class="sec-title">训练日</div><div class="chips">';
  for(var i=0;i<p.plan.days.length;i++){
    var dd = p.plan.days[i];
    var on = day && day.key === dd.key;
    h += '<button class="chip' + (on ? ' on' : '') + '" data-act="pick-day" data-k="' + dd.key + '">' + dd.name + '</button>';
  }
  h += '<button class="chip' + (!day ? ' on' : '') + '" data-act="pick-rest">休息</button></div>';

  /* 休息日 */
  if(!day){
    h += emptyBox('☾', '今天是休息日',
      '休息也是计划的一部分。想动的话做 20–30 分钟卧式单车（心率 120–135），或者把体态纠正 8 分钟做一遍。<br><br>如果今天想练，点上面任意一个训练日即可开始。',
      '看体态纠正', 'go-posture');
    return hd + '<div class="wrap">' + h + '</div>';
  }

  /* 今日主卡 */
  var totalSets = 0;
  for(var j=0;j<day.exercises.length;j++) totalSets += day.exercises[j].sets;

  h += '<div class="card" style="margin-top:10px">' +
    '<div class="tiny muted" style="letter-spacing:.12em;text-transform:uppercase">' +
      (isToday ? 'TODAY' : 'RECORD') + ' · ' + date.slice(5).replace('-', '.') + '</div>' +
    '<div style="display:flex;justify-content:space-between;align-items:flex-start;margin-top:4px">' +
      '<div><div style="font-size:22px;font-weight:800;letter-spacing:-.01em">' + day.name + '</div>' +
      '<div class="tiny muted" style="margin-top:3px">' + day.focus + '</div></div>' +
      '<span class="pill">' + day.exercises.length + ' 个动作</span>' +
    '</div>' +
    '<div class="tiny muted" style="margin-top:10px;line-height:1.7">热身：' + day.warm + '</div>' +
  '</div>';

  /* 动作卡 */
  for(var k=0;k<day.exercises.length;k++){
    h += exCard(p, date, day, day.exercises[k], k + 1);
  }

  /* 有氧 */
  var cd = cardioPlan(p.goal, p.plan.days.length);
  h += '<div class="sec-title">有氧 / 收尾</div><div class="card tight">';
  for(var c=0;c<cd.length;c++){
    h += '<div style="display:flex;justify-content:space-between;gap:10px;padding:8px 0' +
      (c ? ';border-top:1px solid var(--line)' : '') + '">' +
      '<div><div style="font-weight:700;font-size:13.5px">' + cd[c].t + '</div>' +
      '<div class="tiny muted" style="margin-top:2px">' + cd[c].note + '</div></div>' +
      '<div class="pill">' + cd[c].d + '</div></div>';
  }
  h += '</div>';

  /* 完成情况 */
  var vol = totalVolume(p, date);
  h += '<div class="card" style="margin-top:12px;text-align:center">' +
    '<div class="tiny muted">本次总容量</div>' +
    '<div style="font-size:26px;font-weight:800;color:var(--acc);margin:4px 0">' + vol + ' <span style="font-size:13px">kg</span></div>' +
    '<button class="btn pri block" data-act="finish-day" style="margin-top:8px">结束这次训练</button>' +
  '</div>';

  return hd + '<div class="wrap">' + h + '</div>';
}

/* ---------------- 单个动作卡 ---------------- */
function exCard(p, date, day, ex, idx){
  var arr = getSets(p, date, ex);
  var dn = doneCount(arr);
  var sug = suggestFor(p, ex, date);
  var open = !!OPEN_EX[ex.exId];
  var ph = phaseOf(currentWeek(p, date));

  var h = '<div class="ex">' +
    '<div class="ex-hd">' +
      '<div class="ex-idx">' + idx + '</div>' +
      '<div style="flex:1;min-width:0">' +
        '<div class="ex-name" data-act="ex-toggle" data-id="' + ex.exId + '">' + ex.name + '</div>' +
        '<div class="ex-meta">' + arr.length + ' 组 × ' + ex.lo + '–' + ex.hi + ' 次 · 组间 ' + ex.rest + 's · RIR ' + ph.rir + '</div>' +
        (sug.w !== null && sug.w !== undefined ?
          '<div class="ex-note">建议 <b>' + sug.w + ' kg' + (ex.db ? '（每手）' : '') + '</b> · ' + esc(sug.why) + '</div>'
          : '<div class="ex-note">自重动作 · ' + esc(sug.why) + '</div>') +
      '</div>' +
      '<div class="ex-pg">' + dn + '/' + arr.length + '</div>' +
    '</div>';

  if(open){
    h += '<div class="lib-body" style="margin:0 0 8px;background:var(--panel2);border-radius:10px">';
    if(ex.cue && ex.cue.length){
      h += '<h5>要点</h5><ul>';
      for(var i=0;i<ex.cue.length;i++) h += '<li>' + esc(ex.cue[i]) + '</li>';
      h += '</ul>';
    }
    if(ex.err && ex.err.length){
      h += '<h5>常见错误</h5><ul>';
      for(var j=0;j<ex.err.length;j++) h += '<li>' + esc(ex.err[j]) + '</li>';
      h += '</ul>';
    }
    h += '</div>';
  }

  h += '<div class="sets">';
  for(var s=0;s<arr.length;s++){
    var st = arr[s] || {};
    h += '<div class="set' + (st.done ? ' done' : '') + '">' +
      '<div class="set-n">' + (s + 1) + '</div>' +
      '<div class="stepper">' +
        '<button data-act="w-dec" data-ex="' + ex.exId + '" data-i="' + s + '">−</button>' +
        '<input type="number" inputmode="decimal" data-act="w-set" data-ex="' + ex.exId + '" data-i="' + s + '" value="' + (st.w === '' || st.w === null || st.w === undefined ? '' : st.w) + '" placeholder="—">' +
        '<button data-act="w-inc" data-ex="' + ex.exId + '" data-i="' + s + '">+</button>' +
      '</div>' +
      '<span class="u">kg</span>' +
      '<div class="stepper">' +
        '<button data-act="r-dec" data-ex="' + ex.exId + '" data-i="' + s + '">−</button>' +
        '<input type="number" inputmode="numeric" data-act="r-set" data-ex="' + ex.exId + '" data-i="' + s + '" value="' + (st.r || '') + '">' +
        '<button data-act="r-inc" data-ex="' + ex.exId + '" data-i="' + s + '">+</button>' +
      '</div>' +
      '<span class="u">次</span>' +
      '<button class="chk' + (st.done ? ' on' : '') + '" data-act="chk" data-ex="' + ex.exId + '" data-i="' + s + '">' + tickSVG() + '</button>' +
    '</div>';
  }
  h += '</div></div>';
  return h;
}
