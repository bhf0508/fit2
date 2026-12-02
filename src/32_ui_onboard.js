/* =======================================================================
   引导问卷：第一次打开 → 生成专属计划
   ======================================================================= */

function obInit(){
  if(!UI.obForm){
    UI.obForm = {
      name: '', sex: 'm', age: 20, height: 173, weight: 63,
      level: 'returner', goal: 'muscle', days: 4,
      equip: ['bench'], focus: []
    };
  }
}

function obHas(arr, v){ return arr.indexOf(v) >= 0; }

function obToggle(key, v){
  var a = UI.obForm[key];
  var i = a.indexOf(v);
  if(i >= 0) a.splice(i, 1); else a.push(v);
  render();
}

function viewOnboard(){
  obInit();
  var f = UI.obForm, s = UI.obStep, total = 6;

  var dots = '';
  for(var i=0;i<total;i++) dots += '<i class="' + (i <= s ? 'on' : '') + '"></i>';

  var bodyH = '', canNext = true, nextLabel = '下一步';

  /* ---- 0 欢迎 ---- */
  if(s === 0){
    bodyH =
      '<div class="ob-h1">先花 1 分钟<br>把你的计划算出来</div>' +
      '<div class="ob-p">告诉我你的身体数据、想练成什么样、能用什么器械，' +
        '我会直接生成一份按周推进的训练计划，不是网上的通用模板。</div>' +
      '<div class="card tight" style="margin-top:16px">' +
        '<div class="field"><label>叫你什么（可留空）</label>' +
          '<input id="ob-name" type="text" maxlength="10" data-bind="name" placeholder="例如：阿哲" value="' + esc(f.name) + '"></div>' +
      '</div>' +
      '<div class="tiny muted" style="margin-top:14px;line-height:1.7">' +
        '所有数据只存在这台设备的浏览器里，不上传任何服务器。</div>';
    nextLabel = '开始';
  }

  /* ---- 1 身体数据 ---- */
  if(s === 1){
    bodyH =
      '<div class="ob-h2">你的身体数据</div>' +
      '<div class="ob-p">用来估算起始重量和热量目标，写个大概就行，之后可以随时改。</div>' +
      '<div class="opt-grid" style="grid-template-columns:1fr 1fr;margin-top:14px">' +
        '<div class="opt' + (f.sex === 'm' ? ' on' : '') + '" data-act="ob-sex" data-v="m">' +
          '<div class="opt-main"><div class="opt-t">男</div></div><div class="tick">' + tickSVG() + '</div></div>' +
        '<div class="opt' + (f.sex === 'f' ? ' on' : '') + '" data-act="ob-sex" data-v="f">' +
          '<div class="opt-main"><div class="opt-t">女</div></div><div class="tick">' + tickSVG() + '</div></div>' +
      '</div>' +
      '<div class="card tight" style="margin-top:14px">' +
        '<div class="numrow"><label>年龄</label>' +
          '<div class="stepper"><button data-act="ob-num" data-k="age" data-d="-1">−</button>' +
          '<input id="ob-age" data-bind="age" type="number" inputmode="numeric" value="' + f.age + '">' +
          '<button data-act="ob-num" data-k="age" data-d="1">+</button></div></div>' +
        '<div class="numrow"><label>身高 cm</label>' +
          '<div class="stepper"><button data-act="ob-num" data-k="height" data-d="-1">−</button>' +
          '<input id="ob-height" data-bind="height" type="number" inputmode="numeric" value="' + f.height + '">' +
          '<button data-act="ob-num" data-k="height" data-d="1">+</button></div></div>' +
        '<div class="numrow"><label>体重 kg</label>' +
          '<div class="stepper"><button data-act="ob-num" data-k="weight" data-d="-0.5">−</button>' +
          '<input id="ob-weight" data-bind="weight" type="number" inputmode="decimal" value="' + f.weight + '">' +
          '<button data-act="ob-num" data-k="weight" data-d="0.5">+</button></div></div>' +
        '<div class="numrow"><span class="hint">BMI ' + (f.weight / Math.pow(f.height / 100, 2)).toFixed(1) + '</span></div>' +
      '</div>';
  }

  /* ---- 2 经验 ---- */
  if(s === 2){
    bodyH =
      '<div class="ob-h2">你的训练经验</div>' +
      '<div class="ob-p">这个决定起始容量和动作难度，选真实的，不要选"希望自己是"的那档。</div>' +
      '<div class="opt-grid" style="margin-top:14px">';
    var ks = ['novice', 'returner', 'trained'];
    for(var i2=0;i2<ks.length;i2++){
      var k = ks[i2], o = LEVELS[k];
      bodyH += '<div class="opt' + (f.level === k ? ' on' : '') + '" data-act="ob-level" data-v="' + k + '">' +
        '<div class="opt-main"><div class="opt-t">' + o.n + '</div><div class="opt-d">' + o.d + '</div></div>' +
        '<div class="tick">' + tickSVG() + '</div></div>';
    }
    bodyH += '</div>';
  }

  /* ---- 3 目标 + 频率 ---- */
  if(s === 3){
    bodyH =
      '<div class="ob-h2">想练成什么样</div>' +
      '<div class="opt-grid" style="margin-top:12px">';
    var gk = ['muscle', 'strength', 'shaping', 'fatloss', 'performance'];
    for(var i3=0;i3<gk.length;i3++){
      var g = gk[i3], gg = GOALS[g];
      bodyH += '<div class="opt' + (f.goal === g ? ' on' : '') + '" data-act="ob-goal" data-v="' + g + '">' +
        '<div class="opt-main"><div class="opt-t">' + gg.n + '</div><div class="opt-d">' + gg.d + '</div></div>' +
        '<div class="tick">' + tickSVG() + '</div></div>';
    }
    bodyH += '</div>' +
      '<div class="ob-h2" style="margin-top:22px">每周能练几天</div>' +
      '<div class="ob-p">选你真正能坚持的数量，多一天不如少一天但练满。</div>' +
      '<div class="seg" style="margin-top:12px">';
    for(var d=2;d<=5;d++){
      bodyH += '<button class="' + (f.days === d ? 'on' : '') + '" data-act="ob-days" data-v="' + d + '">' + d + ' 天</button>';
    }
    bodyH += '</div>';
  }

  /* ---- 4 器械 ---- */
  if(s === 4){
    var groups = {}, order = [];
    for(var i4=0;i4<EQUIP.length;i4++){
      var eq = EQUIP[i4];
      if(!groups[eq.g]){ groups[eq.g] = []; order.push(eq.g); }
      groups[eq.g].push(eq);
    }
    bodyH =
      '<div class="ob-h2">你那里有什么器械</div>' +
      '<div class="ob-p">只勾你真能用的。器械越少，可选的替代动作越受限，动作数会相应减少。</div>' +
      '<div style="display:flex;gap:8px;margin-top:12px">' +
        '<button class="btn sm ghost" data-act="ob-eqall">全选</button>' +
        '<button class="btn sm ghost" data-act="ob-eqnone">清空</button>' +
        '<span class="tiny muted" style="align-self:center">已选 ' + f.equip.length + ' 项</span>' +
      '</div>';
    for(var gi=0;gi<order.length;gi++){
      bodyH += '<div class="sec-title" style="margin-top:16px">' + order[gi] + '</div><div class="chips">';
      var arr = groups[order[gi]];
      for(var ei=0;ei<arr.length;ei++){
        var e2 = arr[ei];
        bodyH += '<button class="chip' + (obHas(f.equip, e2.id) ? ' on' : '') + '" data-act="ob-equip" data-v="' + e2.id + '">' +
          e2.n + '</button>';
      }
      bodyH += '</div>';
    }
    nextLabel = '下一步';
  }

  /* ---- 5 重点部位 ---- */
  if(s === 5){
    bodyH =
      '<div class="ob-h2">想重点加强哪里</div>' +
      '<div class="ob-p">可多选，也可以不选。选中的部位会多安排一组容量，不是把别的砍掉。</div>' +
      '<div class="chips" style="margin-top:14px">';
    for(var i5=0;i5<FOCUS_OPTS.length;i5++){
      var fo = FOCUS_OPTS[i5];
      bodyH += '<button class="chip' + (obHas(f.focus, fo.id) ? ' on' : '') + '" data-act="ob-focus" data-v="' + fo.id + '">' +
        fo.n + '</button>';
    }
    bodyH += '</div>' +
      '<div class="card tight" style="margin-top:20px">' +
        '<div class="tiny muted" style="line-height:1.8">' +
          '接下来会按你的选择生成：<b>' + days3(f.days) + '</b> · <b>' + GOALS[f.goal].n + '</b> · ' +
          '<b>' + LEVELS[f.level].n.split(' / ')[0] + '</b> · 8 周周期。<br>' +
          '生成后随时可以在「更多」里改器械或目标重新生成。' +
        '</div>' +
      '</div>';
    nextLabel = '生成我的计划';
  }

  var isLast = (s === total - 1);

  return '<div class="ob-wrap">' +
    '<div class="ob-top">' +
      '<div class="ob-brand">QNX <span>FIT</span></div>' +
      '<div class="ob-step">' + dots + '</div>' +
    '</div>' +
    '<div class="ob-body">' + bodyH + '</div>' +
    '<div class="ob-foot">' +
      (s > 0 ? '<button class="btn back" data-act="ob-prev">上一步</button>' : '') +
      '<button class="btn pri" data-act="' + (isLast ? 'ob-gen' : 'ob-next') + '">' + nextLabel + '</button>' +
    '</div>' +
  '</div>';
}

function days3(n){
  return n + ' 天' + (n === 4 ? '（上肢 A/B · 下肢 A/B）' : (n === 3 ? '（推 / 拉 / 腿）' : (n === 5 ? '（部位分化）' : '（全身）')));
}

function tickSVG(){
  return '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="3" ' +
    'stroke-linecap="round" stroke-linejoin="round"><path d="M4 12.5l5 5L20 6.5"/></svg>';
}

function esc(s){
  return String(s === null || s === undefined ? '' : s)
    .replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}

/* ---------------- 引导页事件 ---------------- */
function bindOnboard(){
  document.addEventListener('input', function(e){
    var n = e.target;
    if(!n || !n.getAttribute) return;
    var k = n.getAttribute('data-bind');
    if(!k || !UI.obForm) return;
    if(k === 'name'){ UI.obForm.name = String(n.value || '').trim(); return; }
    var v = Number(n.value);
    if(isFinite(v) && v > 0) UI.obForm[k] = v;
  });
}

function obValidate(step){
  var f = UI.obForm;
  if(step === 1){
    if(f.age < 12 || f.age > 90) return '年龄填 12–90 之间';
    if(f.height < 120 || f.height > 230) return '身高填 120–230 cm';
    if(f.weight < 30 || f.weight > 220) return '体重填 30–220 kg';
  }
  if(step === 4){
    if(f.equip.length === 0) return '一件都不选的话只能做自重动作，建议至少勾训练凳或哑铃';
  }
  return null;
}

function obNext(){
  /* 第 1 步的名称输入框在这一步就卸载了，必须离开前读走 */
  if(UI.obStep === 0){
    var nameEl = document.getElementById('ob-name');
    if(nameEl) UI.obForm.name = nameEl.value.trim();
  }
  var err = obValidate(UI.obStep);
  if(err){ toast(err); return; }
  if(UI.obStep < 5){
    UI.obStep++;
    render();
    window.scrollTo(0, 0);
  }
}

function obPrev(){
  if(UI.obStep > 0){
    UI.obStep--;
    render();
    window.scrollTo(0, 0);
  }
}

function obGenerate(){
  var nameEl = document.getElementById('ob-name');
  if(nameEl) UI.obForm.name = nameEl.value.trim();

  var p = null;
  var isEdit = !!UI.editing;

  if(isEdit){
    var cur = curProfile();
    if(cur && cur.id === UI.editing){
      var f = UI.obForm;
      cur.name   = f.name || cur.name;
      cur.sex    = f.sex || cur.sex;
      cur.age    = f.age || cur.age;
      cur.height = f.height || cur.height;
      cur.weight = f.weight || cur.weight;
      cur.level  = f.level || cur.level;
      cur.goal   = f.goal || cur.goal;
      cur.days   = f.days || cur.days;
      cur.equip  = (f.equip || []).slice();
      cur.focus  = (f.focus || []).slice();
      cur.plan   = genPlan(cur);
      cur.updatedAt = isoDate();
      save();
      p = cur;
    }
  }

  if(!p) p = newProfile(UI.obForm);

  var issues = auditPlan(p.plan);

  UI.obForm = null;
  UI.obStep = 0;
  UI.editing = null;
  UI.tab = 'today';
  document.body.className = '';

  render();

  if(issues.length){
    toast(issues[0]);
  }else{
    toast((isEdit ? '计划已重新生成，' : '计划已生成，') + p.plan.days.length + ' 天 / 周');
  }
  window.scrollTo(0, 0);
}
