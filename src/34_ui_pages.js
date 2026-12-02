/* =======================================================================
   计划 / 数据 / 动作库 / 更多
   ======================================================================= */

function drawCharts(){ /* SVG 已内联，占位 */ }

/* =======================================================================
   计划页
   ======================================================================= */
function viewPlan(p){
  var date = curDate();
  var wk = currentWeek(p, date);
  var ph = phaseOf(wk);
  var totalWeeks = p.plan.weeks || 8;
  var pct = Math.min(100, Math.round(wk / totalWeeks * 100));

  var hd = header('8 周周期', '训练计划', '<div class="wk-badge"><span>WEEK</span><b>' + wk + '</b></div>');

  var h = '';
  /* 进度环 */
  h += '<div class="card" style="display:flex;gap:14px;align-items:center">' +
    '<div class="ring">' + ringSVG(pct) +
      '<div style="position:absolute;inset:0;display:flex;flex-direction:column;align-items:center;justify-content:center">' +
      '<b style="font-size:20px;font-weight:800">' + pct + '%</b>' +
      '<span class="tiny muted">W' + wk + '/' + totalWeeks + '</span></div>' +
    '</div>' +
    '<div style="flex:1;min-width:0">' +
      '<div style="font-weight:800;font-size:17px">第 ' + wk + ' 周 · ' + ph.name + '</div>' +
      '<div class="tiny muted" style="margin-top:4px;line-height:1.7">' + ph.note + '</div>' +
      '<div style="display:flex;gap:6px;margin-top:8px;flex-wrap:wrap">' +
        '<span class="pill o">RIR ' + ph.rir + '</span>' +
        '<span class="pill">' + ph.pct + '</span>' +
        '<span class="pill b">' + (p.plan.days.length) + ' 天/周</span>' +
      '</div>' +
    '</div>' +
  '</div>';

  /* 8 周阶段 */
  h += '<div class="sec-title">周期安排</div><div class="card tight">';
  for(var i=0;i<PHASES.length;i++){
    var pp = PHASES[i];
    var on = (wk >= pp.w[0] && wk <= pp.w[1]);
    h += '<div style="display:flex;align-items:center;gap:10px;padding:9px 0' + (i ? ';border-top:1px solid var(--line)' : '') + '">' +
      '<span class="pill' + (on ? ' g' : '') + '" style="min-width:52px;justify-content:center">W' + pp.w[0] + (pp.w[1] > pp.w[0] ? '–' + pp.w[1] : '') + '</span>' +
      '<div style="flex:1"><div style="font-weight:700;font-size:13.5px">' + pp.name + '</div>' +
      '<div class="tiny muted" style="margin-top:2px">RIR ' + pp.rir + ' · ' + pp.pct + '</div></div>' +
    '</div>';
  }
  h += '</div>';

  /* 每周安排 */
  h += '<div class="sec-title">每周安排</div><div class="card tight">' +
    '<div style="display:grid;grid-template-columns:repeat(7,1fr);gap:5px">';
  for(var d=0;d<7;d++){
    var idx = p.plan.schedule.indexOf(d);
    var nm = idx >= 0 ? p.plan.days[idx % p.plan.days.length].name : '休';
    var isToday = (d === weekdayIdx(parseISO(date)));
    h += '<div style="text-align:center;padding:8px 2px;border-radius:9px;' +
      (idx >= 0 ? 'background:var(--panel2)' : 'opacity:.4') +
      (isToday ? ';outline:1.5px solid var(--acc)' : '') + '">' +
      '<div class="tiny muted">' + WD_CN[d] + '</div>' +
      '<div style="font-size:11px;font-weight:700;margin-top:3px;line-height:1.2">' + nm + '</div></div>';
  }
  h += '</div></div>';

  /* 每天的动作 */
  h += '<div class="sec-title">动作明细</div>';
  for(var k=0;k<p.plan.days.length;k++){
    var day = p.plan.days[k];
    h += '<details class="lib"><summary><span class="dot"></span>' + day.name +
      '<span class="tiny muted" style="margin-left:auto;font-weight:500">' + day.exercises.length + ' 个动作</span>' +
      '<span class="arw">›</span></summary><div class="lib-body">';
    h += '<div class="tiny muted" style="margin-bottom:8px">' + day.focus + ' · 热身：' + day.warm + '</div><ul>';
    for(var e=0;e<day.exercises.length;e++){
      var ex = day.exercises[e];
      h += '<li><b>' + ex.name + '</b> — ' + ex.sets + ' × ' + ex.lo + '–' + ex.hi +
        ' 次 · 组间 ' + ex.rest + 's' +
        (ex.startW ? ' · 起 ' + ex.startW + 'kg' + (ex.db ? '/手' : '') : '') + '</li>';
    }
    h += '</ul></div></details>';
  }

  /* 进阶规则 */
  h += '<div class="sec-title">进阶规则</div><div class="card tight">' +
    '<div class="tiny muted" style="line-height:1.9">' +
      '· 达到次数上限且还有余力 → 上肢 +2.5kg，下肢 +5kg，孤立动作 +1–2kg<br>' +
      '· 连续 2 次达不到次数下限 → 减重 10%，重建次数<br>' +
      '· 动作变形立刻停，不要"再挤两个"<br>' +
      '· 体重 2 周不涨 → 每天加 200 kcal；涨太快且腰围猛涨 → 减 200 kcal' +
    '</div></div>';

  h += '<button class="btn ghost block" data-act="regen" style="margin-top:14px">改条件，重新生成计划</button>';

  return hd + '<div class="wrap">' + h + '</div>';
}

function ringSVG(pct){
  var r = 26, c = 2 * Math.PI * r;
  var off = c * (1 - Math.min(100, Math.max(0, pct)) / 100);
  return '<svg viewBox="0 0 64 64" style="width:72px;height:72px;transform:rotate(-90deg)">' +
    '<circle cx="32" cy="32" r="' + r + '" fill="none" stroke="rgba(255,255,255,.08)" stroke-width="6"/>' +
    '<circle cx="32" cy="32" r="' + r + '" fill="none" stroke="var(--acc)" stroke-width="6" ' +
    'stroke-linecap="round" stroke-dasharray="' + c.toFixed(1) + '" stroke-dashoffset="' + off.toFixed(1) + '"/>' +
  '</svg>';
}

/* =======================================================================
   数据页
   ======================================================================= */
function viewData(p){
  var date = curDate();
  var ws = weekStats(p, date);
  var hd = header('体重 · 围度 · 记录', '数据');
  var h = '';
  h += '<div class="kpi" style="display:grid;grid-template-columns:1fr 1fr;gap:8px">' +
    '<div class="card tight"><div class="tiny muted">累计完成</div>' +
    '<div style="font-size:22px;font-weight:800;color:var(--acc)">' + ws.sessions + ' <span style="font-size:12px">次</span></div></div>' +
    '<div class="card tight"><div class="tiny muted">本周</div>' +
    '<div style="font-size:22px;font-weight:800">' + ws.done + '<span style="font-size:13px;opacity:.6">/' + ws.total + '</span></div></div>' +
  '</div>';

  /* 体重曲线 */
  var bw = [];
  for(var i=0;i<p.body.length;i++){
    if(p.body[i] && p.body[i].w) bw.push({ d: p.body[i].d, v: Number(p.body[i].w) });
  }
  h += '<div class="sec-title">体重曲线（kg）</div>' +
    '<div class="card chartbox">' + chartSVG(bw, 'var(--acc)') +
    (bw.length >= 2 ?
      '<div class="tiny muted" style="margin-top:6px">起始 ' + bw[0].v + ' → 现在 ' + bw[bw.length - 1].v +
      ' · 变化 <b style="color:' + (bw[bw.length - 1].v >= bw[0].v ? 'var(--acc)' : 'var(--warn)') + '">' +
      ((bw[bw.length - 1].v - bw[0].v) > 0 ? '+' : '') + (bw[bw.length - 1].v - bw[0].v).toFixed(1) + ' kg</b></div>' : '') +
    '</div>';

  /* 围度 */
  var metrics = [
    {k:'chest', n:'胸围', c:'#5aa9ff'},
    {k:'arm',   n:'上臂围', c:'#ff8e6b'},
    {k:'waist', n:'腰围', c:'#a78bfa'}
  ];
  var anyBody = false;
  for(var m=0;m<metrics.length;m++){
    var arr = [];
    for(var j=0;j<p.body.length;j++){
      var rec = p.body[j];
      if(rec && rec[metrics[m].k]) arr.push({ d: rec.d, v: Number(rec[metrics[m].k]) });
    }
    if(arr.length){
      anyBody = true;
      h += '<div class="sec-title">' + metrics[m].n + '（cm）</div>' +
        '<div class="card chartbox">' + chartSVG(arr, metrics[m].c) + '</div>';
    }
  }
  if(!anyBody && bw.length === 0){
    h += emptyBox('◔', '还没有数据', '第一次训练后开始记录体重和围度，2 周后曲线才有意义。<br>固定同一时间测（早晨空腹最佳）。', '记录一次', 'body-open');
  }

  h += '<button class="btn pri block" data-act="body-open" style="margin-top:12px">记录体重 / 围度</button>';

  /* 训练记录 */
  h += '<div class="sec-title">训练记录</div><div class="card tight"><div class="hist">';
  var keys = [];
  for(var d2 in p.logs){
    if(Object.prototype.hasOwnProperty.call(p.logs, d2)) keys.push(d2);
  }
  keys.sort(function(a, b){ return a < b ? 1 : -1; });
  if(!keys.length){
    h += '<div class="tiny muted" style="padding:14px 0;text-align:center">还没有训练记录</div>';
  }
  for(var q=0;q<Math.min(keys.length, 14);q++){
    var dt = keys[q];
    var lg = p.logs[dt];
    var dk = findDay(p, lg.k);
    var n = 0, v = totalVolume(p, dt);
    for(var ex in lg.ex){
      if(!Object.prototype.hasOwnProperty.call(lg.ex, ex)) continue;
      var a2 = lg.ex[ex];
      for(var z=0;z<a2.length;z++){ if(a2[z].done){ n++; break; } }
    }
    h += '<div class="h"><span>' + dt.slice(5).replace('-', '.') + ' · ' + (dk ? dk.name : lg.k) + '</span>' +
      '<span class="tiny muted">' + n + ' 动作 · ' + v + 'kg</span></div>';
  }
  h += '</div></div>';

  /* 录入表单 */
  if(UI.entryOpen){
    h += '<div class="sec-title">记录</div><div class="card tight">' +
      '<div class="numrow"><label>日期</label>' +
        '<input id="bd-date" type="date" value="' + isoDate() + '" style="background:var(--panel2);border:1px solid var(--line);border-radius:8px;padding:6px 10px;color:var(--txt);font-size:13px"></div>' +
      '<div class="numrow"><label>体重 kg</label><input id="bd-w" type="number" inputmode="decimal" placeholder="' + (p.weight || '') + '" style="width:90px;text-align:right"></div>' +
      '<div class="numrow"><label>胸围 cm</label><input id="bd-chest" type="number" inputmode="decimal" placeholder="—" style="width:90px;text-align:right"></div>' +
      '<div class="numrow"><label>上臂围 cm</label><input id="bd-arm" type="number" inputmode="decimal" placeholder="—" style="width:90px;text-align:right"></div>' +
      '<div class="numrow"><label>腰围 cm</label><input id="bd-waist" type="number" inputmode="decimal" placeholder="—" style="width:90px;text-align:right"></div>' +
      '<div style="display:flex;gap:8px;margin-top:10px">' +
        '<button class="btn pri" style="flex:1" data-act="body-save">保存</button>' +
        '<button class="btn ghost" data-act="body-cancel">取消</button>' +
      '</div>' +
    '</div>';
  }

  return hd + '<div class="wrap">' + h + '</div>';
}

/* ---------------- 折线图 ---------------- */
function chartSVG(pts, color){
  var W = 340, H = 140, PL = 40, PR = 12, PT = 14, PB = 26;
  var n = pts.length;
  if(n < 2){
    return '<div class="tiny muted" style="padding:26px 0;text-align:center">记录满 2 次后显示曲线</div>';
  }
  var mn = pts[0].v, mx = pts[0].v, i;
  for(i = 1; i < n; i++){
    if(pts[i].v < mn) mn = pts[i].v;
    if(pts[i].v > mx) mx = pts[i].v;
  }
  if(mx - mn < 0.01){ mx = mx + 1; mn = mn - 1; }
  var padY = (mx - mn) * 0.18;
  mn -= padY; mx += padY;

  function X(k){ return PL + (W - PL - PR) * k / (n - 1); }
  function Y(v){ return PT + (H - PT - PB) * (1 - (v - mn) / (mx - mn)); }

  var d = '', j;
  for(j = 0; j < n; j++){
    d += (j ? 'L' : 'M') + X(j).toFixed(1) + ' ' + Y(pts[j].v).toFixed(1) + ' ';
  }
  var area = d + 'L' + X(n - 1).toFixed(1) + ' ' + (H - PB) + ' L' + X(0).toFixed(1) + ' ' + (H - PB) + ' Z';

  var gid = 'g' + Math.floor(Math.random() * 1e6);
  var s = '<svg viewBox="0 0 ' + W + ' ' + H + '" style="width:100%;height:auto;display:block">' +
    '<defs><linearGradient id="' + gid + '" x1="0" y1="0" x2="0" y2="1">' +
    '<stop offset="0%" stop-color="' + color + '" stop-opacity=".35"/>' +
    '<stop offset="100%" stop-color="' + color + '" stop-opacity="0"/></linearGradient></defs>';

  /* 网格 + Y 轴刻度 */
  for(var g = 0; g <= 2; g++){
    var yy = PT + (H - PT - PB) * g / 2;
    var val = mx - (mx - mn) * g / 2;
    s += '<line x1="' + PL + '" y1="' + yy.toFixed(1) + '" x2="' + (W - PR) + '" y2="' + yy.toFixed(1) + '" stroke="rgba(255,255,255,.06)"/>';
    s += '<text x="' + (PL - 6) + '" y="' + (yy + 3.5).toFixed(1) + '" fill="rgba(255,255,255,.38)" font-size="9" text-anchor="end">' + val.toFixed(1) + '</text>';
  }

  s += '<path d="' + area + '" fill="url(#' + gid + ')"/>';
  s += '<path d="' + d + '" fill="none" stroke="' + color + '" stroke-width="2" stroke-linejoin="round" stroke-linecap="round"/>';

  for(j = 0; j < n; j++){
    s += '<circle cx="' + X(j).toFixed(1) + '" cy="' + Y(pts[j].v).toFixed(1) + '" r="2.6" fill="' + color + '"/>';
  }

  /* 首尾日期 */
  s += '<text x="' + PL + '" y="' + (H - 8) + '" fill="rgba(255,255,255,.38)" font-size="9">' + pts[0].d.slice(5).replace('-', '.') + '</text>';
  s += '<text x="' + (W - PR) + '" y="' + (H - 8) + '" fill="rgba(255,255,255,.38)" font-size="9" text-anchor="end">' + pts[n - 1].d.slice(5).replace('-', '.') + '</text>';

  return s + '</svg>';
}

/* =======================================================================
   动作库
   ======================================================================= */
function viewLib(p){
  var hd = header('按你的器械筛选', '动作库');
  var h = '';
  var equip = p.equip || [];
  var inPlan = {};
  for(var i=0;i<p.plan.days.length;i++){
    for(var j=0;j<p.plan.days[i].exercises.length;j++){
      inPlan[p.plan.days[i].exercises[j].exId] = 1;
    }
  }

  var groups = {}, order = [];
  for(var k=0;k<POOL.length;k++){
    var ex = POOL[k];
    if(!hasEquip(ex, equip)) continue;
    if(!groups[ex.g]){ groups[ex.g] = []; order.push(ex.g); }
    groups[ex.g].push(ex);
  }

  h += '<div class="card tight"><div class="tiny muted" style="line-height:1.7">' +
    '这里只显示你现有器械能做的动作。点开看要点和常见错误。' +
    '带「计划中」标记的是当前计划里在用的。</div></div>';

  for(var gi=0;gi<order.length;gi++){
    h += '<div class="sec-title">' + order[gi] + '</div>';
    var arr = groups[order[gi]];
    for(var ai=0;ai<arr.length;ai++){
      var e2 = arr[ai];
      h += '<details class="lib"><summary><span class="dot"></span>' + e2.n +
        (inPlan[e2.id] ? '<span class="pill g" style="margin-left:auto">计划中</span>' : '<span class="pill" style="margin-left:auto">备选</span>') +
        '<span class="arw">›</span></summary>' +
        '<div class="lib-body">' +
          '<h5>要点</h5><ul>';
      for(var c=0;c<(e2.cue || []).length;c++) h += '<li>' + esc(e2.cue[c]) + '</li>';
      h += '</ul>';
      if(e2.err && e2.err.length){
        h += '<h5>常见错误</h5><ul>';
        for(var er=0;er<e2.err.length;er++) h += '<li>' + esc(e2.err[er]) + '</li>';
        h += '</ul>';
      }
      h += '</div></details>';
    }
  }
  return hd + '<div class="wrap">' + h + '</div>';
}

/* =======================================================================
   更多
   ======================================================================= */
function viewMore(p){
  var hd = header('档案 · 设置 · 数据管理', '更多');
  var h = '';
  var nut = nutritionFor(p);

  /* 档案 */
  h += '<div class="sec-title">当前档案</div><div class="card">' +
    '<div style="display:flex;align-items:center;gap:12px">' +
      '<div class="avatar" style="width:44px;height:44px;border-radius:14px;display:flex;align-items:center;justify-content:center;background:var(--panel2);font-weight:800;font-size:17px">' +
        (p.name ? p.name.slice(0, 1) : 'Q') + '</div>' +
      '<div style="flex:1;min-width:0">' +
        '<div style="font-weight:800;font-size:16px">' + esc(p.name || '未命名') + '</div>' +
        '<div class="tiny muted" style="margin-top:3px">' +
          (p.sex === 'm' ? '男' : '女') + ' · ' + p.age + ' 岁 · ' + p.height + 'cm · ' + p.weight + 'kg</div>' +
      '</div>' +
    '</div>' +
    '<div style="display:flex;gap:6px;flex-wrap:wrap;margin-top:12px">' +
      '<span class="pill">' + GOALS[p.goal].n + '</span>' +
      '<span class="pill">' + LEVELS[p.level].n.split(' / ')[0] + '</span>' +
      '<span class="pill">' + p.plan.days.length + ' 天/周</span>' +
      '<span class="pill b">' + p.equip.length + ' 件器械</span>' +
    '</div>' +
    '<div class="tiny muted" style="margin-top:10px">建档 ' + p.createdAt + ' · 周期起点 ' + p.startDate + '</div>' +
  '</div>';

  h += '<div style="display:flex;gap:8px;margin-top:10px">' +
    '<button class="btn ghost" style="flex:1" data-act="edit-prof">改条件重排计划</button>' +
    '<button class="btn ghost" style="flex:1" data-act="new-prof">新建档案</button>' +
  '</div>';

  /* 多档案 */
  if(D.profiles.length > 1){
    h += '<div class="sec-title">切换档案</div><div class="card tight">';
    for(var i=0;i<D.profiles.length;i++){
      var pr = D.profiles[i];
      h += '<div class="prof' + (pr.id === p.id ? ' on' : '') + '" data-act="switch-prof" data-id="' + pr.id + '" ' +
        'style="display:flex;align-items:center;gap:10px;padding:10px 0' + (i ? ';border-top:1px solid var(--line)' : '') + '">' +
        '<div style="width:30px;height:30px;border-radius:10px;background:var(--panel2);display:flex;align-items:center;justify-content:center;font-weight:800;font-size:13px">' +
          (pr.name ? pr.name.slice(0, 1) : 'Q') + '</div>' +
        '<div style="flex:1"><div style="font-weight:700;font-size:13.5px">' + esc(pr.name || '未命名') + '</div>' +
        '<div class="tiny muted">' + GOALS[pr.goal].n + ' · ' + pr.plan.days.length + ' 天/周 · ' + pr.weight + 'kg</div></div>' +
        (pr.id === p.id ? '<span class="pill g">当前</span>' : '<span class="tiny muted">切换</span>') +
      '</div>';
    }
    h += '</div>';
  }

  /* 营养 */
  h += '<div class="sec-title">营养目标（按 ' + p.weight + 'kg 算）</div><div class="card tight">';
  var rows = [
    ['基础代谢', nut.bmr + ' kcal'],
    ['日常消耗', nut.tdee + ' kcal'],
    ['目标摄入', '<b style="color:var(--acc)">' + nut.kcal + ' kcal</b>'],
    ['蛋白质', nut.protein + ' g（约 ' + (nut.protein / p.weight).toFixed(1) + ' g/kg）'],
    ['脂肪', nut.fat + ' g'],
    ['碳水', nut.carb + ' g（按胃口上下浮动 30g 都正常）'],
    ['水', nut.water],
    ['肌酸', nut.creatine]
  ];
  for(var r=0;r<rows.length;r++){
    h += '<div style="display:flex;justify-content:space-between;gap:10px;padding:8px 0' +
      (r ? ';border-top:1px solid var(--line)' : '') + '">' +
      '<span class="tiny muted">' + rows[r][0] + '</span>' +
      '<span style="font-size:13px;font-weight:600;text-align:right">' + rows[r][1] + '</span></div>';
  }
  h += '<div class="tiny muted" style="margin-top:10px;line-height:1.7">睡眠 7–8 小时，23:30 前睡。睡不够，练得再对也长不上去。</div></div>';

  /* 体态 */
  h += '<div class="sec-title">体态纠正 · 每天 8 分钟</div><div class="card tight">';
  var todayDone = p.posture.indexOf(isoDate()) >= 0;
  for(var q=0;q<POSTURE.length;q++){
    h += '<div style="display:flex;justify-content:space-between;align-items:center;padding:8px 0' +
      (q ? ';border-top:1px solid var(--line)' : '') + '">' +
      '<div><div style="font-weight:600;font-size:13.5px">' + POSTURE[q].n + '</div>' +
      '<div class="tiny muted" style="margin-top:2px">' + POSTURE[q].how + '</div></div>' +
      '<span class="pill">' + POSTURE[q].tag + '</span></div>';
  }
  h += '<button class="btn ' + (todayDone ? 'ghost' : 'pri') + ' block" data-act="posture-done" style="margin-top:10px">' +
    (todayDone ? '今天已打卡 ✓' : '今天打卡') + '</button></div>';

  /* 数据管理 */
  h += '<div class="sec-title">数据管理</div><div class="card tight">' +
    '<div class="tiny muted" style="line-height:1.7">' +
      (STORAGE_OK ? '● 本机存储已开启，数据保存在这台设备' : '● 本机存储不可用，关掉页面数据会丢') +
      '<br>换设备前先备份。' +
    '</div>' +
    '<button class="btn pri block" data-act="download" style="margin-top:10px">下载备份文件（.json）</button>' +
    '<div style="display:flex;gap:8px;margin-top:8px">' +
      '<button class="btn ghost" style="flex:1" data-act="pick">选择文件恢复</button>' +
      '<button class="btn ghost" style="flex:1" data-act="export">查看 JSON</button>' +
      '<button class="btn ghost" style="flex:1" data-act="copy">复制</button>' +
    '</div>' +
    '<textarea id="io" placeholder="导出的 JSON 会出现在这里；粘贴 JSON 后点「粘贴导入」即可恢复" ' +
      'style="width:100%;height:86px;margin-top:8px;background:var(--panel2);border:1px solid var(--line);' +
      'border-radius:10px;color:var(--txt);font-size:11px;padding:9px;font-family:ui-monospace,monospace"></textarea>' +
    '<div style="display:flex;gap:8px;margin-top:8px">' +
      '<button class="btn ghost" style="flex:1" data-act="import">粘贴导入</button>' +
      '<button class="btn ghost" style="flex:1;color:var(--warn)" data-act="reset">清空全部</button>' +
    '</div>' +
  '</div>';

  h += '<div class="tiny muted" style="text-align:center;margin-top:18px;line-height:1.8">' +
    'QNX Fit · 单文件离线应用<br>数据只在本机，不上传任何服务器</div>';

  return hd + '<div class="wrap">' + h + '</div>';
}
