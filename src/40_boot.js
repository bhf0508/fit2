/* =======================================================================
   事件中枢 + 启动
   ======================================================================= */

function findEx(day, exId){
  if(!day) return null;
  for(var i=0;i<day.exercises.length;i++){
    if(day.exercises[i].exId === exId) return day.exercises[i];
  }
  return null;
}

function handleAct(act, node, e){
  var p = curProfile();

  /* ---- 导航 ---- */
  if(act === 'tab'){ goto(node.getAttribute('data-k')); return; }
  if(act === 'go-posture'){ goto('more'); return; }

  /* ---- 引导问卷 ---- */
  if(act === 'ob-next'){ obNext(); return; }
  if(act === 'ob-prev'){ obPrev(); return; }
  if(act === 'ob-gen'){ obGenerate(); return; }
  if(act === 'ob-sex'){ UI.obForm.sex = node.getAttribute('data-v'); render(); return; }
  if(act === 'ob-level'){ UI.obForm.level = node.getAttribute('data-v'); render(); return; }
  if(act === 'ob-goal'){ UI.obForm.goal = node.getAttribute('data-v'); render(); return; }
  if(act === 'ob-days'){ UI.obForm.days = Number(node.getAttribute('data-v')); render(); return; }
  if(act === 'ob-equip'){ obToggle('equip', node.getAttribute('data-v')); return; }
  if(act === 'ob-focus'){ obToggle('focus', node.getAttribute('data-v')); return; }
  if(act === 'ob-eqall'){
    UI.obForm.equip = EQUIP.map(function(x){ return x.id; });
    render();
    return;
  }
  if(act === 'ob-eqnone'){
    UI.obForm.equip = [];
    render();
    return;
  }
  if(act === 'ob-num'){
    var kk = node.getAttribute('data-k');
    var dv = Number(node.getAttribute('data-d'));
    var vv = Number(UI.obForm[kk]) + dv;
    var lim = { age:[12, 90], height:[120, 230], weight:[30, 220] }[kk];
    if(lim){ vv = Math.max(lim[0], Math.min(lim[1], vv)); }
    vv = Math.round(vv * 10) / 10;
    UI.obForm[kk] = vv;
    render();
    return;
  }

  if(!p) return;

  var date = curDate();
  var day = dayForDate(p, date);

  /* ---- 日期切换 ---- */
  if(act === 'day-prev'){ UI.pickDate = addDays(date, -1); render(); window.scrollTo(0, 0); return; }
  if(act === 'day-next'){ UI.pickDate = addDays(date, 1); render(); window.scrollTo(0, 0); return; }
  if(act === 'day-today'){ UI.pickDate = null; render(); window.scrollTo(0, 0); return; }

  /* ---- 选训练日 ---- */
  if(act === 'pick-day'){
    var k = node.getAttribute('data-k');
    ensureLog(p, date, k);
    save();
    render();
    window.scrollTo(0, 0);
    return;
  }
  if(act === 'pick-rest'){
    if(p.logs[date]) { delete p.logs[date]; save(); }
    render();
    return;
  }

  /* ---- 动作展开 ---- */
  if(act === 'ex-toggle'){
    var id = node.getAttribute('data-id');
    OPEN_EX[id] = !OPEN_EX[id];
    render();
    return;
  }

  /* ---- 组操作 ---- */
  if(act === 'w-dec' || act === 'w-inc' || act === 'r-dec' || act === 'r-inc' || act === 'chk'){
    var exId = node.getAttribute('data-ex');
    var idx = Number(node.getAttribute('data-i'));
    var exDef = findEx(day, exId);
    if(!exDef) return;
    var arr = getSets(p, date, exDef);
    var cur = arr[idx] || { w: '', r: exDef.lo, done: 0 };

    if(act === 'chk'){
      var newDone = cur.done ? 0 : 1;
      setEntry(p, date, day.key, exDef, idx, { done: newDone });
      if(newDone){
        buzz(50);
        startTimer(exDef.rest, exDef.name + ' · 第 ' + (idx + 1) + ' 组后');
        var after = getSets(p, date, exDef);
        if(doneCount(after) === after.length){
          toast('这个动作做完了 ✓');
        }
      }else{
        stopTimer();
      }
      render();
      return;
    }

    if(act === 'w-dec' || act === 'w-inc'){
      var w0 = Number(cur.w);
      if(!isFinite(w0) || cur.w === '') w0 = 0;
      var step = Number(exDef.inc) || 2.5;
      var w1 = act === 'w-inc' ? w0 + step : Math.max(0, w0 - step);
      w1 = Math.round(w1 * 100) / 100;
      setEntry(p, date, day.key, exDef, idx, { w: w1 === 0 ? '' : w1 });
      render();
      return;
    }

    if(act === 'r-dec' || act === 'r-inc'){
      var r0 = Number(cur.r) || 0;
      var r1 = act === 'r-inc' ? r0 + 1 : Math.max(0, r0 - 1);
      setEntry(p, date, day.key, exDef, idx, { r: r1 });
      render();
      return;
    }
  }

  /* ---- 结束训练 ---- */
  if(act === 'finish-day'){
    if(!p.logs[date] || !p.logs[date].ex){
      toast('还没有记录任何一组');
      return;
    }
    p.done[date] = 1;
    save();
    toast('记录已保存 · 总容量 ' + totalVolume(p, date) + 'kg');
    window.scrollTo(0, 0);
    goto('data');
    return;
  }

  /* ---- 体重围度 ---- */
  if(act === 'body-open'){ UI.entryOpen = true; render(); return; }
  if(act === 'body-cancel'){ UI.entryOpen = false; render(); return; }
  if(act === 'body-save'){
    var dEl = document.getElementById('bd-date');
    var rec = { d: dEl ? dEl.value : isoDate() };
    var m = { 'bd-w':'w', 'bd-chest':'chest', 'bd-arm':'arm', 'bd-waist':'waist' };
    for(var key in m){
      if(!Object.prototype.hasOwnProperty.call(m, key)) continue;
      var el = document.getElementById(key);
      if(el && el.value !== ''){
        var v = Number(el.value);
        if(isFinite(v) && v > 0) rec[m[key]] = v;
      }
    }
    if(!rec.w && !rec.chest && !rec.arm && !rec.waist){ toast('至少填一项'); return; }
    addBody(p, rec);
    UI.entryOpen = false;
    render();
    toast('已记录');
    return;
  }

  /* ---- 档案 ---- */
  if(act === 'regen' || act === 'edit-prof'){
    UI.editing = p.id;
    UI.obStep = 0;
    UI.obForm = {
      name: p.name, sex: p.sex, age: p.age, height: p.height, weight: p.weight,
      level: p.level, goal: p.goal, days: p.days,
      equip: p.equip.slice(), focus: p.focus.slice()
    };
    document.body.className = 'nobar';
    var app = document.getElementById('app');
    if(app) app.innerHTML = viewOnboard();
    window.scrollTo(0, 0);
    return;
  }
  if(act === 'new-prof'){
    if(D.profiles.length >= MAX_PROFILES){ toast('最多 ' + MAX_PROFILES + ' 个档案'); return; }
    UI.editing = null;
    UI.obStep = 0;
    UI.obForm = null;
    document.body.className = 'nobar';
    var app2 = document.getElementById('app');
    if(app2) app2.innerHTML = viewOnboard();
    window.scrollTo(0, 0);
    return;
  }
  if(act === 'switch-prof'){
    switchProfile(node.getAttribute('data-id'));
    UI.pickDate = null;
    render();
    window.scrollTo(0, 0);
    return;
  }

  /* ---- 体态打卡 ---- */
  if(act === 'posture-done'){
    var t = isoDate();
    var i = p.posture.indexOf(t);
    if(i >= 0){ p.posture.splice(i, 1); toast('已取消打卡'); }
    else { p.posture.push(t); toast('体态打卡完成'); }
    save();
    render();
    return;
  }

  /* ---- 数据管理 ---- */
  if(act === 'download'){
    try{
      var blob = new Blob([exportJSON()], { type: 'application/json' });
      var url = URL.createObjectURL(blob);
      var a = document.createElement('a');
      a.href = url;
      a.download = 'qnxfit-backup-' + isoDate() + '.json';
      document.body.appendChild(a);
      a.click();
      document.body.removeChild(a);
      setTimeout(function(){ URL.revokeObjectURL(url); }, 4000);
      toast('已生成备份文件');
    }catch(err){ toast('下载失败，改用「查看 JSON」复制'); }
    return;
  }
  if(act === 'export'){
    var io = document.getElementById('io');
    if(io){ io.value = exportJSON(); toast('已生成，可复制保存'); }
    return;
  }
  if(act === 'copy'){
    var io2 = document.getElementById('io');
    var txt = io2 && io2.value ? io2.value : exportJSON();
    if(io2 && !io2.value) io2.value = txt;
    if(navigator.clipboard && navigator.clipboard.writeText){
      navigator.clipboard.writeText(txt).then(function(){ toast('已复制'); }, function(){ toast('复制失败，请长按选择'); });
    }else{
      toast('请长按文本框手动复制');
    }
    return;
  }
  if(act === 'import'){
    var io3 = document.getElementById('io');
    if(!io3 || !io3.value.trim()){ toast('先把 JSON 粘贴到文本框'); return; }
    try{
      var n = importJSON(io3.value.trim());
      UI.pickDate = null;
      render();
      toast('已恢复 ' + n + ' 个档案');
    }catch(err2){
      toast('导入失败：' + err2.message);
    }
    return;
  }
  if(act === 'pick'){
    var f = document.getElementById('impfile');
    if(f) f.click();
    return;
  }
  if(act === 'reset'){
    if(confirm('确定清空全部数据？这个操作不能撤销。')){
      resetAll();
      UI.pickDate = null;
      UI.tab = 'today';
      render();
      toast('已清空');
    }
    return;
  }

}

/* ---------------- 输入框失焦提交 ---------------- */
function bindInputs(){
  document.addEventListener('change', function(e){
    var n = e.target;
    if(!n || !n.getAttribute) return;
    var act = n.getAttribute('data-act');
    if(act !== 'w-set' && act !== 'r-set') return;
    var p = curProfile();
    if(!p) return;
    var date = curDate();
    var day = dayForDate(p, date);
    if(!day) return;
    var exId = n.getAttribute('data-ex');
    var idx = Number(n.getAttribute('data-i'));
    var exDef = findEx(day, exId);
    if(!exDef) return;
    var v = Number(n.value);
    if(!isFinite(v) || v < 0) v = 0;
    if(act === 'w-set'){
      setEntry(p, date, day.key, exDef, idx, { w: v === 0 ? '' : v });
    }else{
      setEntry(p, date, day.key, exDef, idx, { r: v });
    }
    render();
  });

  document.addEventListener('change', function(e){
    var n = e.target;
    if(!n || n.id !== 'impfile') return;
    var f = n.files && n.files[0];
    if(!f) return;
    var rd = new FileReader();
    rd.onload = function(){
      try{
        var cnt = importJSON(String(rd.result));
        UI.pickDate = null;
        render();
        toast('已从文件恢复 ' + cnt + ' 个档案');
      }catch(err){
        toast('文件无效：' + err.message);
      }
    };
    rd.readAsText(f);
  });
}

/* ---------------- 启动 ---------------- */
function boot(){
  var hk = tabFromHash();
  if(hk) UI.tab = hk;
  ensureDB();
  bindGlobal();
  bindOnboard();
  bindInputs();
  render();

  if(!STORAGE_OK){
    setTimeout(function(){ toast('本机存储不可用，请及时导出备份'); }, 1200);
  }
}

if(document.readyState === 'loading'){
  document.addEventListener('DOMContentLoaded', boot);
}else{
  boot();
}
