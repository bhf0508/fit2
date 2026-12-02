/* =======================================================================
   数据层：器械清单 / 动作池 / 分化模板 / 目标参数
   ======================================================================= */

/* ---------------- 器械 ---------------- */
var EQUIP = [
  {id:'bench',        g:'基础',     n:'训练凳（长条凳 / 直角凳）', def:1, note:'卧推、划船、分腿蹲都靠它'},
  {id:'dumbbell',     g:'自由重量', n:'哑铃'},
  {id:'barbell',      g:'自由重量', n:'杠铃 + 杠铃片'},
  {id:'ezbar',        g:'自由重量', n:'曲杆 / EZ 杆'},
  {id:'kettlebell',   g:'自由重量', n:'壶铃'},
  {id:'band',         g:'自由重量', n:'弹力带'},
  {id:'smith',        g:'固定器械', n:'史密斯综合架'},
  {id:'latpull',      g:'固定器械', n:'高位下拉'},
  {id:'seatedrow',    g:'固定器械', n:'坐姿划船机'},
  {id:'chestpress',   g:'固定器械', n:'坐姿推胸机'},
  {id:'pecdeck',      g:'固定器械', n:'飞鸟夹胸机'},
  {id:'shoulderpress',g:'固定器械', n:'坐姿推肩机'},
  {id:'legpress',     g:'固定器械', n:'腿举 / 哈克机'},
  {id:'legext',       g:'固定器械', n:'坐姿腿屈伸'},
  {id:'legcurl',      g:'固定器械', n:'腿弯举机'},
  {id:'hipthrust',    g:'固定器械', n:'臀推机'},
  {id:'assistedpullup',g:'固定器械',n:'辅助引体向上机'},
  {id:'cable',        g:'固定器械', n:'龙门架 / 绳索'},
  {id:'calf',         g:'固定器械', n:'提踵机'},
  {id:'romanchair',   g:'基础',     n:'罗马椅'},
  {id:'pullupbar',    g:'基础',     n:'单杠'},
  {id:'dipbar',       g:'基础',     n:'双杠'},
  {id:'abwheel',      g:'基础',     n:'健腹轮'},
  {id:'rower',        g:'有氧',     n:'划船机'},
  {id:'bike',         g:'有氧',     n:'卧式 / 立式单车'},
  {id:'treadmill',    g:'有氧',     n:'跑步机'},
  {id:'elliptical',   g:'有氧',     n:'椭圆机'}
];

/* ---------------- 动作池 ----------------
   p: 动作模式  lv: 1 新手可做 / 2 有基础 / 3 进阶
   eq: 需要的器械（满足任一即可，空数组 = 自重）
   eqHard: 必须同时具备（默认与 eq 同时满足）
------------------------------------------- */
var POOL = [

/* ===== 水平推 hpush ===== */
{id:'smith-bench',n:'史密斯平板卧推',g:'胸',p:'hpush',eq:['smith'],lv:1,
 cue:['肩胛后缩下沉，胸口微抬形成稳定平台','杠下放至胸中下部，前臂与地面垂直，离心 2 秒'],
 err:['肩胛打开→肩前侧刺痛','落点太靠上变成推肩','臀部离凳借力顶上重量']},
{id:'db-bench',n:'哑铃平板卧推',g:'胸',p:'hpush',eq:['dumbbell'],eqHard:['bench'],lv:1,
 cue:['两只哑铃在胸口正上方，手腕中立不后折','下放至肘略低于躯干，感受胸大肌被拉长'],
 err:['哑铃对撞借力','下放太浅只做上半程']},
{id:'db-incline',n:'哑铃上斜卧推（30–45°）',g:'胸',p:'hpush',eq:['dumbbell'],eqHard:['bench'],lv:1,
 cue:['凳面 30–45°，太高就变成推肩','肘与躯干约 45°，别完全打开'],
 err:['角度过大导致肩前侧代偿','耸肩推起']},
{id:'barbell-bench',n:'杠铃平板卧推',g:'胸',p:'hpush',eq:['barbell'],eqHard:['bench'],lv:2,
 cue:['双脚踩实，肩胛后缩夹紧凳面','杠走一条略向头侧的斜线，不要直上直下'],
 err:['没有保护架时上大重量','手腕后折']},
{id:'machine-chestpress',n:'坐姿推胸机',g:'胸',p:'hpush',eq:['chestpress'],lv:1,
 cue:['座椅高度让把手与胸中段齐平','推到肘微屈即停，别锁死'],
 err:['肩部前伸离靠背','幅度过大拉扯肩关节']},
{id:'pushup',n:'俯卧撑',g:'胸',p:'hpush',eq:[],lv:1,
 cue:['身体一条直线，核心收紧','肘向后 45°，不是完全外展'],
 err:['塌腰翘臀','幅度只做一半']},
{id:'dip-chest',n:'双杠臂屈伸（前倾版）',g:'胸',p:'hpush',eq:['dipbar'],lv:3,
 cue:['躯干前倾 30°，肘向外打开','下放到肩略低于肘即停'],
 err:['下沉过深压迫肩关节','身体直立变成练三头']},

/* ===== 垂直推 vpush ===== */
{id:'shoulderpress-machine',n:'坐姿推肩机',g:'肩',p:'vpush',eq:['shoulderpress'],lv:1,
 cue:['背部贴紧靠背，核心收紧','推到头顶上方，肘不完全锁死'],
 err:['腰部代偿拱起','下放过低压迫肩关节']},
{id:'db-shoulderpress',n:'哑铃坐姿推举',g:'肩',p:'vpush',eq:['dumbbell'],eqHard:['bench'],lv:1,
 cue:['起始位哑铃在耳侧，前臂垂直地面','推起时哑铃略向中间靠但不碰撞'],
 err:['手腕后折','腰部离凳过度反弓']},
{id:'smith-ohp',n:'史密斯坐姿推举',g:'肩',p:'vpush',eq:['smith'],eqHard:['bench'],lv:1,
 cue:['凳背调至 80–85°，不要完全垂直','杠下放至下巴附近即可'],
 err:['下放至锁骨以下压迫肩','腰离开靠背']},
{id:'barbell-ohp',n:'站姿杠铃推举',g:'肩',p:'vpush',eq:['barbell'],lv:3,
 cue:['臀部和核心夹紧，不要用腰顶','杠过头顶后头部前送，让杠落在中足上方'],
 err:['过度反弓腰椎','推起路径绕头']},
{id:'pike-pushup',n:'派克俯卧撑',g:'肩',p:'vpush',eq:[],lv:1,
 cue:['臀部高抬成倒 V 字，头顶朝地面下放','肘向后 45°'],
 err:['下放位置太靠后变成练胸','塌腰']},

/* ===== 水平拉 hpull ===== */
{id:'seatedrow-machine',n:'坐姿划船机',g:'背',p:'hpull',eq:['seatedrow'],lv:1,
 cue:['先收肩胛再拉手，顺序不能反','拉到腹部即停，躯干保持竖直'],
 err:['身体前后大幅摆动借力','耸肩拉']},
{id:'cable-row',n:'龙门架坐姿划船',g:'背',p:'hpull',eq:['cable'],lv:1,
 cue:['坐姿稳定，腰椎保持中立','肘贴近身体向后拉，挤压肩胛'],
 err:['用腰发力后仰','只用手臂拉']},
{id:'db-row',n:'哑铃单臂划船',g:'背',p:'hpull',eq:['dumbbell'],eqHard:['bench'],lv:1,
 cue:['一手撑凳，背部与地面接近平行','肘沿身体向上拉，不要外展'],
 err:['躯干旋转借力','拉到胸口而不是腰部']},
{id:'barbell-row',n:'杠铃俯身划船',g:'背',p:'hpull',eq:['barbell'],lv:3,
 cue:['髋部后移，躯干前倾约 45°，背部挺直','拉到下腹，肘向后不过度外展'],
 err:['圆背','用髋部弹动甩起重量']},
{id:'smith-row',n:'史密斯俯身划船',g:'背',p:'hpull',eq:['smith'],lv:2,
 cue:['杠在膝盖下方起始，躯干固定','拉至腹部，肩胛后缩'],
 err:['站得太直变成耸肩','借力甩']},
{id:'inverted-row',n:'反向划船',g:'背',p:'hpull',eq:['smith','pullupbar'],lv:2,
 cue:['身体绷成一条直线，脚跟着地','胸口去够杠，肩胛先动'],
 err:['塌腰','只用手臂拉']},

/* ===== 垂直拉 vpull ===== */
{id:'lat-pulldown',n:'高位下拉（宽握）',g:'背',p:'vpull',eq:['latpull'],lv:1,
 cue:['先下沉肩胛再屈肘，拉到锁骨上方','躯干后仰不超过 15°'],
 err:['拉到颈后（伤肩）','身体大幅后仰借力']},
{id:'assisted-pullup',n:'辅助引体向上',g:'背',p:'vpull',eq:['assistedpullup'],lv:1,
 cue:['辅助重量越轻越难，逐步减辅助','胸口去够杠，不要只用手臂'],
 err:['半程就下','肩膀耸起']},
{id:'pullup',n:'引体向上',g:'背',p:'vpull',eq:['pullupbar'],lv:3,
 cue:['起始位肩胛下沉，不要完全放松悬垂','下巴过杠，控制下放 2 秒'],
 err:['摆荡借力','下放不控制']},
{id:'straight-arm-pulldown',n:'直臂下压',g:'背',p:'vpull',eq:['cable'],lv:2,
 cue:['手臂基本伸直，靠背阔肌发力把杆压到腿侧','躯干微前倾，核心收紧'],
 err:['变成三头下压（肘在动）','重量太大靠身体压']},

/* ===== 膝主导 knee ===== */
{id:'smith-squat',n:'史密斯深蹲',g:'腿',p:'knee',eq:['smith'],lv:1,
 cue:['脚掌踩实，膝盖与脚尖同向','下蹲至大腿平行或略低，起身时脚跟发力'],
 err:['膝盖内扣','起身时臀部先起（变成早安式）']},
{id:'barbell-squat',n:'杠铃深蹲',g:'腿',p:'knee',eq:['barbell'],lv:3,
 cue:['杠放在斜方肌上部，核心吸气收紧','髋膝同时启动，全程背部中立'],
 err:['圆背','下蹲不足']},
{id:'legpress',n:'腿举机',g:'腿',p:'knee',eq:['legpress'],lv:1,
 cue:['脚踩中上位置，膝盖与脚尖同向','下放到膝约 90°，不要让腰离开靠垫'],
 err:['下放过深导致腰椎卷曲','膝盖锁死']},
{id:'db-goblet-squat',n:'哑铃高脚杯深蹲',g:'腿',p:'knee',eq:['dumbbell','kettlebell'],lv:1,
 cue:['哑铃抱在胸前，肘向下','下蹲时膝盖主动向前，躯干保持竖直'],
 err:['含胸','脚跟离地']},
{id:'bw-squat',n:'徒手深蹲',g:'腿',p:'knee',eq:[],lv:1,
 cue:['双脚略宽于肩，脚尖外八 15°','下蹲到大腿平行，起身夹臀'],
 err:['膝盖内扣','速度过快靠惯性']},

/* ===== 髋主导 hinge ===== */
{id:'smith-rdl',n:'史密斯罗马尼亚硬拉',g:'腿',p:'hinge',eq:['smith'],lv:1,
 cue:['微屈膝固定，髋部向后推，杠贴腿下滑','下放到腘绳肌有拉伸感即可，别追求贴地'],
 err:['变成硬拉屈膝过多','圆背']},
{id:'barbell-rdl',n:'杠铃罗马尼亚硬拉',g:'腿',p:'hinge',eq:['barbell'],lv:2,
 cue:['杠贴大腿下滑，肩胛收紧','髋后推为主，膝只微屈'],
 err:['杠远离身体','下放过深导致圆背']},
{id:'db-rdl',n:'哑铃罗马尼亚硬拉',g:'腿',p:'hinge',eq:['dumbbell'],lv:1,
 cue:['哑铃贴腿，髋后推','感受腘绳肌拉伸，不是腰部'],
 err:['弓背','膝屈太多变成深蹲']},
{id:'hip-thrust',n:'臀推机',g:'臀',p:'hinge',eq:['hipthrust'],lv:1,
 cue:['下背贴紧靠垫，髋部顶点夹臀停 1 秒','发力来自臀部，不是腰'],
 err:['用腰过度伸展代替夹臀','幅度过小']},
{id:'barbell-hipthrust',n:'杠铃臀推',g:'臀',p:'hinge',eq:['barbell'],eqHard:['bench'],lv:2,
 cue:['上背靠凳，下巴微收','顶点时小腿垂直地面'],
 err:['腰先起','脚太远导致腘绳肌代偿']},
{id:'back-extension',n:'罗马椅挺身',g:'臀',p:'hinge',eq:['romanchair'],lv:1,
 cue:['髋部为支点，下放至腘绳肌拉伸','起身到身体一条直线即停，不要过伸'],
 err:['起身过高挤压腰椎','速度过快']},
{id:'glute-bridge',n:'自重臀桥',g:'臀',p:'hinge',eq:[],lv:1,
 cue:['脚跟靠近臀部，顶点夹臀停 2 秒','肋骨下沉，不要用腰顶'],
 err:['腰代偿','幅度过小']},

/* ===== 单腿 lunge ===== */
{id:'db-lunge',n:'哑铃箭步蹲',g:'腿',p:'lunge',eq:['dumbbell'],lv:2,
 cue:['前后脚都踩实，后膝垂直下落','躯干保持竖直，前脚整脚发力起身'],
 err:['前膝内扣','步幅过小']},
{id:'smith-lunge',n:'史密斯箭步蹲',g:'腿',p:'lunge',eq:['smith'],lv:2,
 cue:['杠在斜方肌上，前脚踩稳','下蹲时两膝都接近 90°'],
 err:['重心过度前移','后腿膝盖撞地']},
{id:'bulgarian',n:'保加利亚分腿蹲',g:'腿',p:'lunge',eq:['dumbbell'],eqHard:['bench'],lv:3,
 cue:['后脚搭凳，前脚离凳约一大步','身体略前倾，前脚整脚发力'],
 err:['前脚太近导致膝盖压力大','重心不稳晃动']},
{id:'bw-lunge',n:'徒手箭步蹲',g:'腿',p:'lunge',eq:[],lv:1,
 cue:['步幅约一大步，后膝接近地面','起身时用前脚发力，不要用后脚蹬'],
 err:['步幅不足','膝盖内扣']},

/* ===== 股四 / 腘绳 孤立 ===== */
{id:'legext',n:'坐姿腿屈伸',g:'腿',p:'quad',eq:['legext'],lv:1,
 cue:['膝对准器械转轴，脚踝贴紧滚垫','顶点停 1 秒收缩，下放控制 3 秒'],
 err:['速度过快甩腿','重量过大靠惯性']},
{id:'legcurl',n:'坐姿腿弯举',g:'腿',p:'ham',eq:['legcurl'],lv:1,
 cue:['膝对准转轴，收紧核心别抬臀','拉到最紧停 1 秒'],
 err:['臀部抬离座椅借力','下放不控制']},

/* ===== 胸 / 背 孤立 ===== */
{id:'pec-deck',n:'飞鸟夹胸机',g:'胸',p:'chestiso',eq:['pecdeck'],lv:1,
 cue:['肘微屈固定，用胸去夹手臂','打开到胸肌有拉伸感即可，别过度'],
 err:['肘部大幅屈伸变成推举','打开的幅度过大伤肩']},
{id:'db-fly',n:'哑铃飞鸟',g:'胸',p:'chestiso',eq:['dumbbell'],eqHard:['bench'],lv:1,
 cue:['肘保持固定微屈，像抱一棵树','合拢时胸肌主动收缩'],
 err:['重量太大变成卧推','下放过深']},
{id:'cable-fly',n:'龙门架夹胸',g:'胸',p:'chestiso',eq:['cable'],lv:1,
 cue:['身体略前倾，肘固定','两手在身前交叉，挤压胸肌'],
 err:['用肩膀发力','幅度过大']},
{id:'db-pullover',n:'哑铃直臂上拉',g:'背',p:'backiso',eq:['dumbbell'],eqHard:['bench'],lv:2,
 cue:['横躺凳上，只肩关节活动','下放到背阔肌拉伸，不要过深'],
 err:['肘部弯曲过多变成三头','下放太深伤肩']},
{id:'face-pull',n:'面拉',g:'肩',p:'rear',eq:['cable'],lv:1,
 cue:['绳索拉到脸前方，肘高抬','外旋到底，感受后束和上背'],
 err:['重量太大只用手臂','耸肩']},

/* ===== 肩中束 / 后束 ===== */
{id:'db-lateral',n:'哑铃侧平举',g:'肩',p:'side',eq:['dumbbell'],lv:1,
 cue:['小重量，肘微屈略高于手腕','抬到与肩同高即停，下放控制 3 秒'],
 err:['耸肩','甩起重量']},
{id:'cable-lateral',n:'绳索侧平举',g:'肩',p:'side',eq:['cable'],lv:1,
 cue:['绳索从身体后侧起，全程张力不断','小幅度高次数'],
 err:['身体摆动借力','重量太大']},
{id:'db-rearfly',n:'哑铃俯身飞鸟',g:'肩',p:'rear',eq:['dumbbell'],lv:1,
 cue:['躯干前倾接近水平，背部挺直','肘微屈向外打开，肩胛主动后缩'],
 err:['耸肩','用背阔肌拉']},

/* ===== 肱二头 bic ===== */
{id:'db-curl',n:'哑铃弯举',g:'手臂',p:'bic',eq:['dumbbell'],lv:1,
 cue:['肘固定在身侧，只有前臂活动','下放 3 秒控制，别甩'],
 err:['身体后仰借力','肘部前移']},
{id:'cable-curl',n:'绳索弯举',g:'手臂',p:'bic',eq:['cable'],lv:1,
 cue:['全程张力不断，顶点挤压 1 秒','肘贴身体'],
 err:['重量太大耸肩','用肩带动']},
{id:'barbell-curl',n:'杠铃弯举',g:'手臂',p:'bic',eq:['barbell','ezbar'],lv:2,
 cue:['握距与肩同宽，手腕中立','离心 3 秒'],
 err:['甩腰借力','手腕后折']},
{id:'hammer-curl',n:'锤式弯举',g:'手臂',p:'bic',eq:['dumbbell'],lv:1,
 cue:['掌心相对，拇指朝上','肘固定，不要前后摆'],
 err:['身体摆动','幅度不足']},
{id:'band-curl',n:'弹力带弯举',g:'手臂',p:'bic',eq:['band'],lv:1,
 cue:['踩住带子，全程保持张力','顶点停 1 秒'],
 err:['张力不足','速度过快']},

/* ===== 肱三头 tri ===== */
{id:'cable-pushdown',n:'绳索下压',g:'手臂',p:'tri',eq:['cable'],lv:1,
 cue:['肘固定在身侧，只有前臂动','下压到底手臂伸直，挤压 1 秒'],
 err:['肘向外散开','身体前倾压']},
{id:'db-overhead-ext',n:'哑铃颈后臂屈伸',g:'手臂',p:'tri',eq:['dumbbell'],lv:1,
 cue:['肘尖朝前，小幅活动','下放到脑后感到三头拉伸'],
 err:['肘外展','腰部过度反弓']},
{id:'close-grip-bench',n:'窄距卧推',g:'手臂',p:'tri',eq:['smith','barbell'],eqHard:['bench'],lv:2,
 cue:['握距略窄于肩，肘贴近身体','杠下放至胸下部'],
 err:['握太窄压迫手腕','变成普通卧推']},
{id:'bench-dip',n:'凳上臂屈伸',g:'手臂',p:'tri',eq:['bench'],lv:1,
 cue:['手撑凳沿，身体贴近凳','下放到肘约 90°，别更深'],
 err:['下沉过深压迫肩','用腿蹬地借力']},
{id:'dip-triceps',n:'双杠臂屈伸（直立版）',g:'手臂',p:'tri',eq:['dipbar'],lv:3,
 cue:['躯干保持竖直，肘向后','下放到肘 90° 即停'],
 err:['前倾变成练胸','下沉过深']},

/* ===== 核心 core ===== */
{id:'plank',n:'平板支撑',g:'核心',p:'core',eq:[],lv:1,
 cue:['肘在肩正下方，身体一条直线','夹臀收肋骨，别塌腰'],
 err:['塌腰翘臀','憋气']},
{id:'cable-crunch',n:'绳索卷腹',g:'核心',p:'core',eq:['cable'],lv:2,
 cue:['跪姿，靠腹部卷曲带动，不是用手拉','呼气时收缩'],
 err:['用手臂拉绳','髋部先动']},
{id:'hanging-legraise',n:'悬垂举腿',g:'核心',p:'core',eq:['pullupbar'],lv:3,
 cue:['骨盆后倾再抬腿，不是只抬大腿','控制下放'],
 err:['摆荡','只抬大腿']},
{id:'ab-wheel',n:'健腹轮',g:'核心',p:'core',eq:['abwheel'],lv:3,
 cue:['核心全程收紧，别塌腰','只滚到能力范围'],
 err:['腰部下塌','滚太远起不来']},
{id:'deadbug',n:'死虫式',g:'核心',p:'core',eq:[],lv:1,
 cue:['下背始终贴地','对侧手脚缓慢伸出'],
 err:['腰部离地','速度过快']},

/* ===== 小腿 calf ===== */
{id:'calf-machine',n:'提踵机',g:'腿',p:'calf',eq:['calf'],lv:1,
 cue:['全程范围，底部拉伸顶部收缩','顶点停 1 秒'],
 err:['弹震借力','幅度过小']},
{id:'smith-calf',n:'史密斯提踵',g:'腿',p:'calf',eq:['smith'],lv:1,
 cue:['前脚掌踩在杠铃片边缘增加幅度','下放到底拉伸'],
 err:['膝屈过多','速度过快']},
{id:'db-calf',n:'哑铃提踵',g:'腿',p:'calf',eq:['dumbbell'],lv:1,
 cue:['单手持哑铃，前脚掌垫高','顶点停 1 秒'],
 err:['幅度不足','身体晃动']}
];

/* ---------------- 分化模板 ----------------
   slots: 每天要填的动作模式，按顺序
------------------------------------------- */
var SPLITS = {
  2:[
    {key:'FA',name:'全身 A',focus:'蹲 + 推 + 拉',warm:'划船机 5 分钟 + 全身动态热身',
     slots:['knee','hpush','vpull','hinge','side','core']},
    {key:'FB',name:'全身 B',focus:'髋 + 拉 + 推',warm:'单车 5 分钟 + 髋部激活',
     slots:['hinge','vpush','hpull','lunge','bic','tri']}
  ],
  3:[
    {key:'PUSH',name:'推日',focus:'胸 · 肩 · 三头',warm:'划船机 5 分钟 + 肩袖激活 2 组',
     slots:['hpush','vpush','chestiso','side','tri','core']},
    {key:'PULL',name:'拉日',focus:'背 · 后肩 · 二头',warm:'划船机 5 分钟 + 肩胛激活 2 组',
     slots:['vpull','hpull','backiso','rear','bic','core']},
    {key:'LEG',name:'腿日',focus:'股四 · 臀 · 腘绳',warm:'单车 5 分钟 + 髋踝活动',
     slots:['knee','hinge','lunge','quad','calf','core']}
  ],
  4:[
    {key:'UA',name:'上肢 A',focus:'胸背主导 · 力量与围度',warm:'划船机 5 分钟 + 肩袖/肩胛激活 2 组',
     slots:['hpush','vpull','hpull','vpush','chestiso','bic','tri']},
    {key:'LA',name:'下肢 A',focus:'蹲主导 · 臀腿力量与围度',warm:'风阻划船机 5–6 分钟 + 髋/踝激活 2 组',
     slots:['knee','hinge','lunge','ham','calf','core']},
    {key:'UB',name:'上肢 B',focus:'背肩主导 · 宽度与细节',warm:'划船机 5 分钟 + 肩胛激活 2 组',
     slots:['vpull','hpush','hpull','side','rear','bic','tri']},
    {key:'LB',name:'下肢 B',focus:'髋主导 · 臀与后链',warm:'单车 5 分钟 + 臀肌激活 2 组',
     slots:['hinge','knee','lunge','quad','calf','core']}
  ],
  5:[
    {key:'C',name:'胸 + 三头',focus:'推的力量与容量',warm:'划船机 5 分钟 + 肩袖激活',
     slots:['hpush','hpush','chestiso','vpush','tri','core']},
    {key:'B',name:'背 + 二头',focus:'拉的宽度与厚度',warm:'划船机 5 分钟 + 肩胛激活',
     slots:['vpull','hpull','hpull','backiso','bic','core']},
    {key:'L',name:'腿',focus:'股四与臀',warm:'单车 5 分钟 + 髋踝活动',
     slots:['knee','knee','hinge','lunge','calf','core']},
    {key:'S',name:'肩 + 手臂',focus:'三角肌与手臂细节',warm:'划船机 5 分钟 + 肩袖激活',
     slots:['vpush','side','rear','bic','tri','core']},
    {key:'F',name:'全身 / 弱项',focus:'补齐频率与薄弱环节',warm:'划船机 5 分钟',
     slots:['hinge','hpush','vpull','lunge','calf','core']}
  ]
};

/* 训练日在一周中的分布（0 = 周一） */
var SCHEDULE = {
  2:[[0,3],[0,2],[0,3],[1,4]],
  3:[[0,2,4],[0,2,5],[0,3,5],[1,3,5]],
  4:[[0,1,3,4],[0,2,4,5],[1,2,4,5],[0,2,4,6]],
  5:[[0,1,3,4,5],[0,1,2,4,5]]
};

/* ---------------- 目标参数 ---------------- */
var GOALS = {
  muscle:      {n:'增肌',   d:'肌肉围度与体重优先',      lo:8, hi:12, sets:0, rest:120, rir:2, cardio:'l'},
  strength:    {n:'力量',   d:'大重量低次数为主',        lo:4, hi:6,  sets:1, rest:180, rir:1, cardio:'l'},
  shaping:     {n:'塑形',   d:'线条与体态优先，中高次数', lo:10,hi:15, sets:-1,rest:90,  rir:1, cardio:'m'},
  fatloss:     {n:'减脂',   d:'保持力量 + 增加有氧',     lo:10,hi:15, sets:-1,rest:75,  rir:1, cardio:'h'},
  performance: {n:'运动表现',d:'力量与爆发兼顾',         lo:6, hi:10, sets:0, rest:150, rir:2, cardio:'h'}
};

/* ---------------- 经验水平 ---------------- */
var LEVELS = {
  novice:  {n:'新手 / 停练超过 1 年', d:'动作质量优先，先建立习惯', sets:-1, daysMax:3, weeks:8},
  returner:{n:'有基础，正在恢复',    d:'肌肉记忆还在，恢复较快',   sets:0,  daysMax:4, weeks:8},
  trained: {n:'长期在练，比较熟练',  d:'可以承受更高容量',         sets:1,  daysMax:5, weeks:8}
};

/* ---------------- 体态纠正 ---------------- */
var POSTURE = [
  {id:'pec', n:'门框胸大肌拉伸',    how:'2×30 秒 / 侧', tag:'圆肩'},
  {id:'hipflex', n:'弓步髋屈肌拉伸', how:'2×30 秒 / 侧', tag:'骨盆前倾'},
  {id:'wallangel', n:'靠墙天使',    how:'2×10',        tag:'胸椎活动度'},
  {id:'catcow', n:'猫牛式',         how:'10 次',       tag:'脊柱节律'},
  {id:'bridge', n:'自重臀桥',       how:'2×15',        tag:'激活臀大肌'},
  {id:'chintuck', n:'收下巴 Chin Tuck', how:'2×10',    tag:'头前引'}
];
