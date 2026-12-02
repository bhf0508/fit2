/* =======================================================================
   存储层：本机档案 / 训练日志 / 体重围度
   ======================================================================= */

var KEY = 'qnxfit.v2';
var BAK = 'qnxfit.v2.bak';
var MAX_PROFILES = 6;

var STORAGE_OK = (function(){
  try{
    localStorage.setItem('__qnx_probe', '1');
    localStorage.removeItem('__qnx_probe');
    return true;
  }catch(e){ return false; }
})();

var MEM_RAW = null;

function rawRead(){
  if(MEM_RAW) return MEM_RAW;
  try{
    var s = localStorage.getItem(KEY);
    if(!s) s = localStorage.getItem(BAK);
    if(s) MEM_RAW = s;
    return s;
  }catch(e){ return null; }
}

function rawWrite(s){
  MEM_RAW = s;
  try{
    localStorage.setItem(KEY, s);
    localStorage.setItem(BAK, s);
  }catch(e){ /* 空间不足或隐私模式，靠内存兜底 */ }
}

/* ---------------- 日期 ---------------- */
function pad2(n){ return n < 10 ? '0' + n : '' + n; }

function isoDate(d){
  d = d || new Date();
  return d.getFullYear() + '-' + pad2(d.getMonth() + 1) + '-' + pad2(d.getDate());
}

function parseISO(s){
  if(!s) return new Date();
  var p = String(s).split('-');
  return new Date(+p[0], (+p[1]) - 1, +p[2]);
}

function addDays(iso, n){
  var d = parseISO(iso);
  d.setDate(d.getDate() + n);
  return isoDate(d);
}

function daysBetween(a, b){
  return Math.round((parseISO(b) - parseISO(a)) / 86400000);
}

/* 0 = 周一 … 6 = 周日 */
function weekdayIdx(d){
  d = d || new Date();
  return (d.getDay() + 6) % 7;
}

var WD_CN = ['一', '二', '三', '四', '五', '六', '日'];

/* ---------------- 数据容器 ---------------- */
var D = null;

function emptyDB(){ return { v:2, profiles:[], activeId:null }; }

function ensureDB(){
  if(D) return D;
  var raw = rawRead();
  if(raw){
    try{
      var o = JSON.parse(raw);
      if(o && o.v === 2 && o.profiles){
        D = o;
        return D;
      }
    }catch(e){ /* 坏数据，重建 */ }
  }
  D = emptyDB();
  return D;
}

function save(){
  ensureDB();
  rawWrite(JSON.stringify(D));
}

/* ---------------- 档案 ---------------- */
function uid(){
  return 'p' + Date.now().toString(36) + Math.random().toString(36).slice(2, 5);
}

function profiles(){ ensureDB(); return D.profiles; }

function curProfile(){
  ensureDB();
  for(var i=0;i<D.profiles.length;i++){
    if(D.profiles[i].id === D.activeId) return D.profiles[i];
  }
  return null;
}

function newProfile(form){
  ensureDB();
  var p = {
    id: uid(),
    name: form.name || ('档案' + (D.profiles.length + 1)),
    sex: form.sex || 'm',
    age: form.age || 20,
    height: form.height || 173,
    weight: form.weight || 63,
    level: form.level || 'returner',
    goal: form.goal || 'muscle',
    days: form.days || 4,
    equip: (form.equip || []).slice(),
    focus: (form.focus || []).slice(),
    createdAt: isoDate(),
    startDate: isoDate(),
    plan: null,
    logs: {},
    body: [],
    posture: [],
    done: {}
  };
  p.plan = genPlan(p);
  D.profiles.push(p);
  D.activeId = p.id;
  save();
  return p;
}

function updateProfile(id, patch){
  ensureDB();
  for(var i=0;i<D.profiles.length;i++){
    if(D.profiles[i].id === id){
      for(var k in patch){
        if(Object.prototype.hasOwnProperty.call(patch, k)) D.profiles[i][k] = patch[k];
      }
      save();
      return D.profiles[i];
    }
  }
  return null;
}

function regenPlan(p){
  if(!p) return null;
  p.plan = genPlan(p);
  p.startDate = isoDate();
  save();
  return p.plan;
}

function delProfile(id){
  ensureDB();
  for(var i=0;i<D.profiles.length;i++){
    if(D.profiles[i].id === id){
      D.profiles.splice(i, 1);
      break;
    }
  }
  if(D.activeId === id){
    D.activeId = D.profiles.length ? D.profiles[0].id : null;
  }
  save();
}

function switchProfile(id){
  ensureDB();
  D.activeId = id;
  save();
}

/* ---------------- 训练日志 ---------------- */
function logFor(p, date){
  if(!p) return null;
  return p.logs[date] || null;
}

function ensureLog(p, date, dayKey){
  if(!p) return null;
  if(!p.logs[date]) p.logs[date] = { k: dayKey, ex: {} };
  if(dayKey && !p.logs[date].k) p.logs[date].k = dayKey;
  return p.logs[date];
}

function setsOf(p, date, exId){
  var lg = logFor(p, date);
  if(!lg || !lg.ex[exId]) return null;
  return lg.ex[exId];
}

function ensureSets(p, date, dayKey, exDef){
  var lg = ensureLog(p, date, dayKey);
  if(!lg) return null;
  if(!lg.ex[exDef.exId]){
    var arr = [];
    var w = exDef.startW === null || exDef.startW === undefined ? '' : exDef.startW;
    for(var i=0;i<exDef.sets;i++){
      arr.push({ w: w, r: exDef.lo, done: 0 });
    }
    lg.ex[exDef.exId] = arr;
  }
  return lg.ex[exDef.exId];
}

function setEntry(p, date, dayKey, exDef, idx, patch){
  var arr = ensureSets(p, date, dayKey, exDef);
  if(!arr || !arr[idx]) return;
  for(var k in patch){
    if(Object.prototype.hasOwnProperty.call(patch, k)) arr[idx][k] = patch[k];
  }
  save();
}

/* 某动作最近一次的历史（含今天的） */
function lastSets(p, exId, beforeDate){
  if(!p) return null;
  var best = null;
  for(var d in p.logs){
    if(!Object.prototype.hasOwnProperty.call(p.logs, d)) continue;
    if(beforeDate && d >= beforeDate) continue;
    var lg = p.logs[d];
    if(lg && lg.ex && lg.ex[exId]) {
      if(!best || d > best.date) best = { date:d, sets: lg.ex[exId] };
    }
  }
  return best;
}

/* ---------------- 加重建议 ----------------
   规则：达到次数上限且所有组完成 → 加一档；否则保持
------------------------------------------------ */
function suggestFor(p, exDef, date){
  var prev = lastSets(p, exDef.exId, date);
  if(!prev){
    return { w: exDef.startW, why: '首次：先按起始建议做，第一组做完按 RIR 微调' };
  }
  var arr = prev.sets;
  var done = [], i;
  for(i=0;i<arr.length;i++){
    if(arr[i].done) done.push(arr[i]);
  }
  if(done.length === 0) return { w: exDef.startW, why: '上次没有完成记录' };

  var maxW = 0, minR = 999, allTop = true;
  for(i=0;i<done.length;i++){
    var w = Number(done[i].w) || 0;
    var r = Number(done[i].r) || 0;
    if(w > maxW) maxW = w;
    if(r < minR) minR = r;
    if(r < exDef.hi) allTop = false;
  }
  if(allTop && maxW > 0){
    return { w: maxW + exDef.inc, why: '上次每组都做到 ' + exDef.hi + ' 次 → 加 ' + exDef.inc + 'kg' };
  }
  if(minR < exDef.lo && done.length >= 2){
    return { w: Math.max(0, Math.round(maxW * 0.9 / 2.5) * 2.5), why: '连续达不到下限 → 减重 10% 重建次数' };
  }
  return { w: maxW, why: '上次 ' + maxW + 'kg × ' + minR + '～' + (done[0] ? done[0].r : minR) + ' 次，先保持重量冲次数' };
}

/* ---------------- 体重围度 ---------------- */
function addBody(p, rec){
  if(!p) return;
  var d = rec.d || isoDate();
  for(var i=0;i<p.body.length;i++){
    if(p.body[i].d === d){
      p.body[i] = rec;
      save();
      return;
    }
  }
  p.body.push(rec);
  p.body.sort(function(a,b){ return a.d < b.d ? -1 : (a.d > b.d ? 1 : 0); });
  if(rec.w) p.weight = rec.w;
  save();
}

function bodySeries(p){
  if(!p || !p.body) return [];
  return p.body.slice().filter(function(x){ return x && x.d; });
}

/* ---------------- 统计 ---------------- */
function weekStats(p, date){
  if(!p) return { done:0, total:0 };
  var start = addDays(date, -weekdayIdx(parseISO(date)));
  var total = (p.plan && p.plan.schedule) ? p.plan.schedule.length : 0;
  var done = 0;
  for(var i=0;i<7;i++){
    var d = addDays(start, i);
    var lg = p.logs[d];
    if(lg && lg.ex){
      for(var k in lg.ex){
        if(!Object.prototype.hasOwnProperty.call(lg.ex, k)) continue;
        var arr = lg.ex[k];
        for(var j=0;j<arr.length;j++){
          if(arr[j].done){ done++; break; }
        }
      }
    }
  }
  return { done: Math.min(done, total), total: total, sessions: countSessions(p) };
}

function countSessions(p){
  if(!p) return 0;
  var n = 0;
  for(var d in p.logs){
    if(!Object.prototype.hasOwnProperty.call(p.logs, d)) continue;
    var lg = p.logs[d];
    if(!lg || !lg.ex) continue;
    for(var k in lg.ex){
      if(!Object.prototype.hasOwnProperty.call(lg.ex, k)) continue;
      var arr = lg.ex[k];
      for(var j=0;j<arr.length;j++){
        if(arr[j].done){ n++; break; }
      }
    }
  }
  return n;
}

function totalVolume(p, date){
  var lg = logFor(p, date);
  if(!lg) return 0;
  var v = 0;
  for(var k in lg.ex){
    if(!Object.prototype.hasOwnProperty.call(lg.ex, k)) continue;
    var arr = lg.ex[k];
    for(var i=0;i<arr.length;i++){
      if(arr[i].done) v += (Number(arr[i].w) || 0) * (Number(arr[i].r) || 0);
    }
  }
  return Math.round(v);
}

/* ---------------- 导入导出 ---------------- */
function exportJSON(){
  ensureDB();
  return JSON.stringify(D, null, 2);
}

function importJSON(text){
  var o = JSON.parse(text);
  if(!o || o.v !== 2 || !o.profiles || !o.profiles.length){
    throw new Error('不是有效的备份文件');
  }
  D = o;
  if(!D.activeId || !D.profiles.some(function(x){ return x.id === D.activeId; })){
    D.activeId = D.profiles[0].id;
  }
  save();
  return D.profiles.length;
}

function resetAll(){
  D = emptyDB();
  rawWrite(JSON.stringify(D));
  try{ localStorage.removeItem(KEY); localStorage.removeItem(BAK); }catch(e){}
  MEM_RAW = null;
}
