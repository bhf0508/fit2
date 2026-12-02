/* =======================================================================
   外壳：路由 / 顶栏 / 底栏 / 提示 / 计时器
   ======================================================================= */

var UI = {
  tab: 'today',
  obStep: 0,
  obForm: null,
  pickDate: null
};

var TABS = [
  {k:'today', n:'今天', ic:'<path d="M4 5h16M4 12h16M4 19h10"/>'},
  {k:'plan',  n:'计划', ic:'<rect x="3.5" y="5" width="17" height="15" rx="2.5"/><path d="M8 3v4M16 3v4M3.5 10h17"/>'},
  {k:'data',  n:'数据', ic:'<path d="M4 19V9M10 19V5M16 19v-7M22 19H2"/>'},
  {k:'lib',   n:'动作库', ic:'<path d="M4 6h16M4 12h16M4 18h9"/><circle cx="19.5" cy="18" r="1.6"/>'},
  {k:'more',  n:'更多', ic:'<circle cx="12" cy="5" r="1.6"/><circle cx="12" cy="12" r="1.6"/><circle cx="12" cy="19" r="1.6"/>'}
];

var suppressHash = false;

function goto(k){
  if(!k) return;
  if(UI.tab === k){ render(); return; }
  UI.tab = k;
  suppressHash = true;
  if(location.hash !== '#' + k){
    try{ location.hash = k; }catch(e){}
  }
  setTimeout(function(){ suppressHash = false; }, 0);
  render();
}

function tabFromHash(){
  var h = (location.hash || '').replace('#', '');
  for(var i=0;i<TABS.length;i++){
    if(TABS[i].k === h) return h;
  }
  return null;
}

/* ---------------- 提示 ---------------- */
var toastT = null;

function toast(msg){
  var el = document.getElementById('toast');
  if(!el) return;
  el.textContent = msg;
  el.className = 'on';
  clearTimeout(toastT);
  toastT = setTimeout(function(){ el.className = ''; }, 2200);
}

/* ---------------- 声音 / 震动 ---------------- */
function beep(times, freq){
  times = times || 1;
  freq = freq || 880;
  try{
    var AC = window.AudioContext || window.webkitAudioContext;
    if(!AC) return;
    if(!window.__ac) window.__ac = new AC();
    var ac = window.__ac;
    for(var i=0;i<times;i++){
      var o = ac.createOscillator();
      var g = ac.createGain();
      o.connect(g); g.connect(ac.destination);
      o.frequency.value = freq;
      o.type = 'sine';
      var t0 = ac.currentTime + i * 0.28;
      g.gain.setValueAtTime(0.0001, t0);
      g.gain.exponentialRampToValueAtTime(0.28, t0 + 0.02);
      g.gain.exponentialRampToValueAtTime(0.0001, t0 + 0.22);
      o.start(t0);
      o.stop(t0 + 0.24);
    }
  }catch(e){}
}

function buzz(n){
  try{ if(navigator.vibrate) navigator.vibrate(n || 60); }catch(e){}
}

/* ---------------- 组间计时器 ---------------- */
var TIMER = { endAt:0, total:0, raf:null, label:'' };

function startTimer(sec, label){
  var bar = document.getElementById('timer');
  if(!bar) return;
  TIMER.total = sec * 1000;
  TIMER.endAt = Date.now() + TIMER.total;
  TIMER.label = label || '组间休息';
  bar.className = 'timerbar';
  tickTimer();
  if(TIMER.raf) clearInterval(TIMER.raf);
  TIMER.raf = setInterval(tickTimer, 250);
}

function stopTimer(){
  if(TIMER.raf) clearInterval(TIMER.raf);
  TIMER.raf = null;
  var bar = document.getElementById('timer');
  if(bar){ bar.className = 'timerbar'; bar.innerHTML = ''; }
}

function fmtClock(ms){
  if(ms < 0) ms = 0;
  var s = Math.ceil(ms / 1000);
  var m = Math.floor(s / 60);
  var ss = s % 60;
  return pad2(m) + ':' + pad2(ss);
}

function tickTimer(){
  var bar = document.getElementById('timer');
  if(!bar) return;
  var left = TIMER.endAt - Date.now();
  if(left <= 0){
    stopTimer();
    buzz(220);
    beep(3, 990);
    toast('休息结束，开始下一组');
    return;
  }
  var pct = Math.min(100, Math.max(0, (1 - left / (TIMER.total || 1)) * 100));
  bar.innerHTML = '<div class="inner">' +
    '<div style="flex:1;min-width:0">' +
      '<div class="tlabel">' + TIMER.label + '</div>' +
      '<div class="tbar"><i style="width:' + pct.toFixed(1) + '%"></i></div>' +
    '</div>' +
    '<div class="tclock">' + fmtClock(left) + '</div></div>';
}

/* ---------------- 顶栏 ---------------- */
function header(sub, title, badge){
  var d = new Date();
  return '<header><div class="hd">' +
    '<div class="hd-main">' +
      '<div class="hd-date">' + d.getFullYear() + '.' + pad2(d.getMonth() + 1) + '.' + pad2(d.getDate()) +
        ' 周' + WD_CN[weekdayIdx(d)] + (sub ? ' · ' + sub : '') + '</div>' +
      '<div class="hd-title">' + title + '</div>' +
    '</div>' +
    (badge || '') +
  '</div></header>';
}

/* ---------------- 底栏 ---------------- */
function renderTabbar(){
  var h = '<div class="tabbar">';
  for(var i=0;i<TABS.length;i++){
    var t = TABS[i];
    h += '<button data-act="tab" data-k="' + t.k + '" class="' + (UI.tab === t.k ? 'on' : '') + '">' +
      '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" ' +
      'stroke-linecap="round" stroke-linejoin="round">' + t.ic + '</svg>' +
      '<span>' + t.n + '</span></button>';
  }
  h += '</div>';
  return h;
}

/* ---------------- 空状态 ---------------- */
function emptyBox(icon, title, desc, btnText, act){
  return '<div class="card empty">' +
    '<div style="font-size:30px;opacity:.5;margin-bottom:10px">' + icon + '</div>' +
    '<div style="font-weight:750;font-size:16px;margin-bottom:6px">' + title + '</div>' +
    '<div class="tiny muted" style="line-height:1.7;margin-bottom:14px">' + desc + '</div>' +
    (btnText ? '<button class="btn pri" data-act="' + act + '">' + btnText + '</button>' : '') +
  '</div>';
}

/* ---------------- 主渲染 ---------------- */
function render(){
  ensureDB();
  var app = document.getElementById('app');
  if(!app) return;

  var p = curProfile();
  if(!p){
    document.body.className = 'nobar';
    app.innerHTML = viewOnboard();
    return;
  }

  var body = '';
  if(UI.tab === 'today')      body = viewToday(p);
  else if(UI.tab === 'plan')  body = viewPlan(p);
  else if(UI.tab === 'data')  body = viewData(p);
  else if(UI.tab === 'lib')   body = viewLib(p);
  else                        body = viewMore(p);

  document.body.className = '';
  app.innerHTML = body + renderTabbar();
  if(UI.tab === 'data') drawCharts(p);
}

/* ---------------- 全局事件 ---------------- */
function bindGlobal(){
  document.addEventListener('click', function(e){
    var t = e.target;
    var node = t && t.closest ? t.closest('[data-act]') : null;
    if(!node) return;
    var act = node.getAttribute('data-act');
    handleAct(act, node, e);
  });

  window.addEventListener('hashchange', function(){
    if(suppressHash) return;
    var k = tabFromHash();
    if(k && k !== UI.tab){
      UI.tab = k;
      render();
    }
  });

  document.addEventListener('visibilitychange', function(){
    if(document.visibilityState === 'hidden') save();
  });

  window.addEventListener('beforeunload', function(){ save(); });
}
