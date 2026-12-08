(() => {
'use strict';
/* =====================================================================
   Zombie Rush - 2D top-down survival shooter (canvas, no dependencies)
   ===================================================================== */
const CFG = Object.assign({ title1: 'ZOMBIE', title2: 'RUSH', apiBase: '' }, window.ZR_CONFIG || {});
const Q = new URLSearchParams(location.search);
const DEBUG = Q.has('debug');
const SIM = DEBUG && Q.has('sim');
let W = 360; const HMIN = 600, HMAX = 820; let UIX = 0, UIK = 1, UIW = false;
let H = 640, S = 1, DPR = 1, UIOY = 0;
const cv = document.getElementById('c'); let ctx = cv.getContext('2d');

/* ---------- i18n ---------- */
const I18N = {
en: {
  adDouble:'WATCH AD: DOUBLE COINS (+{n})', adDone:'Bonus coins added',
  perkTitle:'CHOOSE A PERK', perkSub:'Lasts until the run ends', perkMax:'MAX',
  pk_dmg:'Hollow Points', pkd_dmg:'+15% damage', pk_rate:'Quick Hands', pkd_rate:'+12% fire rate', pk_hp:'Thick Skin', pkd_hp:'+25 max health, heal 25',
  pk_spd:'Light Boots', pkd_spd:'+8% move speed', pk_mag:'Scavenger', pkd_mag:'+50% pickup range', pk_regen:'Second Wind', pkd_regen:'Regain 0.5 HP per second',
  pk_pierce:'Armor Piercing', pkd_pierce:'Bullets pierce +1 zombie', pk_crit:'Sharp Shooter', pkd_crit:'+6% critical hit chance', pk_cdr:'Adrenaline', pkd_cdr:'Ability cooldown -15%',
  pk_coin:'Lucky Find', pkd_coin:'+15% coins from kills',
  st_5:'KILLING SPREE', st_10:'RAMPAGE', st_20:'UNSTOPPABLE', st_35:'MASSACRE', st_50:'APOCALYPSE', combo:'COMBO',

  music:'Music', tabHero:'HEROES', heroBtn:'HEROES', hero_ranger:'RANGER', hero_sapper:'SAPPER', hero_warden:'WARDEN',
  ab_dash:'Dash', ab_nade:'Grenades', ab_wave:'Shockwave',
  ad_ranger:'Dash through zombies. Safe while dashing.',
  ad_sapper:'Lob grenades that blast zombie groups.',
  ad_warden:'Ring blast: hurts, stuns, blocks spit.',
  pas_ranger:'Passive: +8% speed', pas_sapper:'Passive: +25% pickup range', pas_warden:'Passive: +25 max health',
  as_dash:'Cooldown {cd}s | Dash {d}px | Safe {i}s', as_nade:'Cooldown {cd}s | {n} grenade(s) | Radius {r}', as_wave:'Cooldown {cd}s | Radius {r} | Stun {s}s',
  abn_nade:'Next: +1 grenade, shorter cooldown', abn_gen:'Next: shorter cooldown, stronger effect', abn_max:'Ability fully upgraded',
  selectB:'SELECT', selectedB:'SELECTED', unlockB:'UNLOCK', upgAb:'UPGRADE', abLv:'Ability Lv {a}/{b}', locked:'LOCKED',
  abHint:'Tap the ability button (or press E / Space)', abReady:'READY',
  armorBreak:'Armor broken!', rank:'Rank', rankUp:'RANK UP!', rankNext:'Next rank at wave {n}', rankMax:'Top rank reached', rankW:'Waves {a}-{b}', rankW2:'Wave {a}+',
  play:'PLAY', cont:'CONTINUE', newGame:'NEW GAME', fromWave:'from wave {n}', upgrades:'UPGRADES', settings:'SETTINGS', back:'BACK',
  tagline:'Survive the waves. Grab the weapons.', bestWave:'Best wave', bestScore:'Best score', kills:'Zombies killed', coins:'Coins', level:'Level',
  signedIn:'Signed in as {u}', guestNote:'Guest mode: progress is saved on this device only.',
  wave:'WAVE', score:'SCORE', bossWave:'BOSS WAVE', getReady:'Get ready...', tutorial:'Drag anywhere to move (WASD / arrows too). Shooting is automatic.',
  cleared:'WAVE CLEARED', coinsPlus:'+{n} coins', paused:'PAUSED', resume:'RESUME', quit:'QUIT TO MENU', autosave:'Progress is saved automatically.',
  died:'YOU DIED', reached:'Reached wave {n}', scoreBest:'Score {n} (best!)', scoreN:'Score {n}', killed:'Zombies killed {n}', earned:'Coins earned {n}', total:'Total coins {n}',
  retry:'RETRY', retryFrom:'from wave {n} (checkpoint)', menu:'MENU', checkpoints:'Checkpoints: waves 6, 11, 16, ...',
  tabChar:'CHARACTER', tabWeap:'WEAPONS', max:'MAX', lv:'Lv {a}/{b}',
  u_dmg:'DAMAGE', d_dmg:'+12% bullet damage', u_hp:'MAX HEALTH', d_hp:'+20 health', u_rate:'FIRE RATE', d_rate:'+7% faster shooting',
  u_time:'WEAPON TIME', d_time:'+3s for weapon drops', u_coin:'COIN BONUS', d_coin:'+10% coins', u_magnet:'MAGNET', d_magnet:'Pick up drops from farther away', u_armor:'ARMOR', d_armor:'-5% damage taken',
  wdesc:'+12% damage with this weapon',
  w_revolver:'REVOLVER', w_flamer:'FLAMER', w_arc:'ARC GUN', w_grenadel:'GRENADE L.', w_sniper:'SNIPER', wp5_revolver:'Pierce +1', wp5_flamer:'Burns 50% longer', wp5_arc:'+2 chain jumps', wp5_grenadel:'+30% blast radius', wp5_sniper:'Pierce +3',
  hero_medic:'MEDIC', hero_marksman:'MARKSMAN', hero_pyro:'PYRO', hero_ghost:'GHOST', ab_heal:'Medkit', ab_focus:'Focus', ab_fire:'Inferno', ab_phase:'Phase',
  ad_medic:'Heals you and keeps healing for 4s.', ad_marksman:'Big damage, faster shots and extra pierce.', ad_pyro:'A ring of fire sets zombies burning.', ad_ghost:'Become untouchable and faster for a short time.',
  pas_medic:'Passive: slow health regeneration', pas_marksman:'Passive: +8% damage', pas_pyro:'Passive: +20% explosion damage', pas_ghost:'Passive: +10% speed',
  as_heal:'Cooldown {cd}s | Heal {p}% of max health', as_focus:'Cooldown {cd}s | Focus {s}s', as_fire:'Cooldown {cd}s | Radius {r} | Burn {s}s', as_phase:'Cooldown {cd}s | Untouchable {s}s',
  w_pistol:'PISTOL', w_smg:'SMG', w_shotgun:'SHOTGUN', w_rifle:'RIFLE', w_laser:'LASER', w_rocket:'ROCKETS', w_minigun:'MINIGUN',
  boss:'BOSS', health:'+HEALTH', nuke:'NUKE!', sound:'SOUND', vibration:'VIBRATION', shake:'SCREEN SHAKE', language:'LANGUAGE', langName:'English', on:'ON', off:'OFF',
  logout:'LOG OUT', login:'LOG IN / SIGN UP', changePw:'CHANGE PASSWORD', backup:'BACKUP CODE', copyCode:'COPY SAVE CODE', loadCode:'LOAD SAVE CODE', resetAll:'RESET PROGRESS',
  copied:'Copied. Keep it somewhere safe.', loaded:'Progress loaded.', badCode:'That code is not valid.', confirmReset:'Delete all progress on this device? This cannot be undone.',
  pasteCode:'Paste your save code:', oldPw:'Current password:', newPw:'New password (6+ characters):', pwChanged:'Password changed.',
  loading:'Loading...', syncFail:'Could not reach the server. Retrying...', offline:'Server unavailable. Playing as guest.',
  a_title:'Welcome', a_sub:'Sign in to save your progress on the server.', a_user:'Username', a_pass:'Password', a_login:'Log in', a_reg:'Create account', a_guest:'Play as guest', a_show:'Show', a_hide:'Hide',
  e_bad_login:'Wrong username or password.', e_username_taken:'That username is taken.', e_bad_username:'Username: 3-20 letters, numbers, . _ -', e_bad_password:'Password must be 6 characters or more.',
  e_too_many:'Too many attempts. Try again later.', e_banned:'This account is suspended.', e_network:'Cannot reach the server. Check your connection.', e_server:'Server error. Try again.', e_empty:'Enter a username and password.',
  tip:'Tip: pick up crates for temporary weapons.', b_city:'CITY STREETS', b_forest:'DEAD FOREST', b_factory:'TOXIC FACTORY', hl_0:'Cap', hl_1:'Steel helmet', hl_2:'Tactical helmet', hl_3:'Visor helmet', hl_4:'Elite helmet', vs_0:'T-shirt', vs_1:'Light vest', vs_2:'Plate carrier', vs_3:'Heavy armor', vs_4:'Elite armor', pk_0:'Small pack', pk_1:'Field pack', pk_2:'Expedition pack', gv_0:'Bare hands', gv_1:'Combat gloves', gv_2:'Energy gloves', look_helm:'HELMET', look_vest:'ARMOR', look_pack_l:'BACKPACK', look_glove_l:'GLOVES', look_armor:'Helmet look changes at Lv 1, 3, 6, 8', look_hp:'Armor look changes at Lv 1, 4, 7, 10', look_pack:'Backpack grows (Time + Magnet)', look_glove:'Gloves upgrade (Damage + Rate)', look_gold:'Gold trim from Lv 4', look_gold_on:'GOLD TRIM', look_sight_on:'LASER SIGHT', stat:'DMG {d}   |   {r} shots/s', wp_next:'Next:', wp_dmg:'+12% damage', wp_l3:'+10% fire rate (and +12% damage)', wp5_pistol:'Bullets pierce +1', wp5_smg:'Tighter spread', wp5_shotgun:'+2 pellets', wp5_rifle:'Pierce +2', wp5_laser:'Thicker beam', wp5_rocket:'+30% blast radius', wp5_minigun:'+15% fire rate', wp_max:'MAX MASTERY', mod_horde:'HORDE!', mod_fast:'FAST ZOMBIES!', pausedUps:'YOUR UPGRADES', mastery:'mastery', confirmNew:'TAP AGAIN: START OVER (lose checkpoint)'
},
ar: {
  adDouble:'شاهد إعلان: ضاعف العملات (+{n})', adDone:'تمت إضافة العملات',
  perkTitle:'اختار ميزة', perkSub:'بتفضل لحد آخر الجولة', perkMax:'أقصى',
  pk_dmg:'رصاص مجوّف', pkd_dmg:'ضرر +15%', pk_rate:'إيد سريعة', pkd_rate:'سرعة إطلاق +12%', pk_hp:'جلد سميك', pkd_hp:'صحة قصوى +25 وعلاج 25',
  pk_spd:'حذاء خفيف', pkd_spd:'سرعة حركة +8%', pk_mag:'جامع الغنائم', pkd_mag:'مدى التقاط +50%', pk_regen:'نَفَس تاني', pkd_regen:'تستعيد 0.5 صحة كل ثانية',
  pk_pierce:'خارق للدروع', pkd_pierce:'الرصاصة تخترق زومبي زيادة', pk_crit:'قنّاص', pkd_crit:'فرصة ضربة حرجة +6%', pk_cdr:'أدرينالين', pkd_cdr:'انتظار القدرة -15%',
  pk_coin:'حظ سعيد', pkd_coin:'عملات أكتر +15%',
  st_5:'سلسلة ضربات', st_10:'اشتعال', st_20:'مفيش حد يوقفك', st_35:'اكتساح', st_50:'نهاية العالم', combo:'كومبو',

  music:'الموسيقى', tabHero:'الأبطال', heroBtn:'الأبطال', hero_ranger:'الرينجر', hero_sapper:'المُفجّر', hero_warden:'الحارس',
  ab_dash:'اندفاع', ab_nade:'قنابل', ab_wave:'موجة صدمة',
  ad_ranger:'اندفاعة محمية بتصيب اللي في طريقك.',
  ad_sapper:'بترمي قنابل تفجّر مجموعات الزومبي.',
  ad_warden:'موجة بتصيب وتعطّل وتصد البصق.',
  pas_ranger:'ميزة: سرعة +8%', pas_sapper:'ميزة: مدى التقاط +25%', pas_warden:'ميزة: صحة قصوى +25',
  as_dash:'الانتظار {cd}ث | اندفاع {d} | حماية {i}ث', as_nade:'الانتظار {cd}ث | {n} قنبلة | نطاق {r}', as_wave:'الانتظار {cd}ث | نطاق {r} | تعطيل {s}ث',
  abn_nade:'التالي: قنبلة زيادة وانتظار أقل', abn_gen:'التالي: انتظار أقل وتأثير أقوى', abn_max:'القدرة وصلت للحد الأقصى',
  selectB:'اختيار', selectedB:'مختار', unlockB:'فتح', upgAb:'تطوير', abLv:'القدرة م {a}/{b}', locked:'مقفول',
  abHint:'اضغط زر القدرة (أو E / مسافة)', abReady:'جاهز',
  armorBreak:'الدرع اتكسر!', rank:'الرتبة', rankUp:'ترقية!', rankNext:'الرتبة الجاية عند الموجة {n}', rankMax:'وصلت لأعلى رتبة', rankW:'الموجات {a}-{b}', rankW2:'الموجة {a}+',
  play:'العب', cont:'كمّل', newGame:'لعبة جديدة', fromWave:'من الموجة {n}', upgrades:'التطويرات', settings:'الإعدادات', back:'رجوع',
  tagline:'اصمد قدام الموجات وخد الأسلحة', bestWave:'أفضل موجة', bestScore:'أفضل نتيجة', kills:'الزومبي المقتول', coins:'العملات', level:'المستوى',
  signedIn:'مسجل باسم {u}', guestNote:'وضع الضيف: التقدم محفوظ على الجهاز ده بس.',
  wave:'الموجة', score:'النقاط', bossWave:'موجة الزعيم', getReady:'استعد...', tutorial:'اسحب في أي اتجاه للحركة (أو WASD / الأسهم). الإطلاق أوتوماتيك.',
  cleared:'خلصت الموجة', coinsPlus:'+{n} عملة', paused:'متوقف', resume:'كمّل', quit:'خروج للقائمة', autosave:'التقدم بيتحفظ تلقائي.',
  died:'خسرت', reached:'وصلت للموجة {n}', scoreBest:'النقاط {n} (أفضل نتيجة!)', scoreN:'النقاط {n}', killed:'الزومبي المقتول {n}', earned:'العملات المكسوبة {n}', total:'إجمالي العملات {n}',
  retry:'حاول تاني', retryFrom:'من الموجة {n} (نقطة حفظ)', menu:'القائمة', checkpoints:'نقاط الحفظ: الموجات 6 و11 و16 ...',
  tabChar:'الشخصية', tabWeap:'الأسلحة', max:'أقصى', lv:'م {a}/{b}',
  u_dmg:'القوة', d_dmg:'+12% ضرر الطلقات', u_hp:'أقصى صحة', d_hp:'+20 صحة', u_rate:'سرعة الإطلاق', d_rate:'+7% إطلاق أسرع',
  u_time:'مدة السلاح', d_time:'+3 ثواني للأسلحة الساقطة', u_coin:'زيادة العملات', d_coin:'+10% عملات', u_magnet:'المغناطيس', d_magnet:'التقاط الغنائم من مسافة أبعد', u_armor:'الدرع', d_armor:'-5% ضرر مستلم',
  wdesc:'+12% ضرر بالسلاح ده',
  w_revolver:'ريفولفر', w_flamer:'قاذف لهب', w_arc:'مسدس كهربا', w_grenadel:'قاذف قنابل', w_sniper:'قناص', wp5_revolver:'اختراق +1', wp5_flamer:'الحرق أطول 50%', wp5_arc:'+2 قفزة كهربا', wp5_grenadel:'+30% مساحة الانفجار', wp5_sniper:'اختراق +3',
  hero_medic:'المسعف', hero_marksman:'القناص', hero_pyro:'اللهّاب', hero_ghost:'الشبح', ab_heal:'علاج', ab_focus:'تركيز', ab_fire:'جحيم', ab_phase:'اختفاء',
  ad_medic:'بيعالجك وبيكمل علاج 4 ثواني.', ad_marksman:'ضرر كبير وطلقات أسرع واختراق زيادة.', ad_pyro:'دايرة نار بتولّع الزومبي.', ad_ghost:'مفيش حاجة بتلمسك وبتبقى أسرع لفترة قصيرة.',
  pas_medic:'ميزة: علاج بطيء مستمر', pas_marksman:'ميزة: ضرر +8%', pas_pyro:'ميزة: ضرر الانفجار +20%', pas_ghost:'ميزة: سرعة +10%',
  as_heal:'الانتظار {cd}ث | علاج {p}% من الصحة', as_focus:'الانتظار {cd}ث | تركيز {s}ث', as_fire:'الانتظار {cd}ث | نطاق {r} | حرق {s}ث', as_phase:'الانتظار {cd}ث | محصّن {s}ث',
  w_pistol:'مسدس', w_smg:'رشاش خفيف', w_shotgun:'شوتجن', w_rifle:'بندقية', w_laser:'ليزر', w_rocket:'صواريخ', w_minigun:'ميني جان',
  boss:'زعيم', health:'+صحة', nuke:'قنبلة!', sound:'الصوت', vibration:'الاهتزاز', shake:'اهتزاز الشاشة', language:'اللغة', langName:'العربية', on:'شغال', off:'مقفول',
  logout:'تسجيل الخروج', login:'دخول / حساب جديد', changePw:'تغيير كلمة السر', backup:'كود النسخ الاحتياطي', copyCode:'انسخ كود الحفظ', loadCode:'ادخل كود الحفظ', resetAll:'مسح التقدم',
  copied:'اتنسخ. احتفظ بيه في مكان آمن.', loaded:'اتحمل التقدم.', badCode:'الكود ده مش صحيح.', confirmReset:'تمسح كل التقدم على الجهاز ده؟ مفيش رجوع.',
  pasteCode:'الصق كود الحفظ:', oldPw:'كلمة السر الحالية:', newPw:'كلمة السر الجديدة (6 حروف أو أكتر):', pwChanged:'اتغيرت كلمة السر.',
  loading:'جاري التحميل...', syncFail:'مش قادر أوصل للسيرفر. هحاول تاني...', offline:'السيرفر مش متاح. بتلعب كضيف.',
  a_title:'أهلاً', a_sub:'سجّل دخول علشان تحفظ تقدمك على السيرفر.', a_user:'اسم المستخدم', a_pass:'كلمة السر', a_login:'دخول', a_reg:'إنشاء حساب', a_guest:'العب كضيف', a_show:'إظهار', a_hide:'إخفاء',
  e_bad_login:'اسم المستخدم أو كلمة السر غلط.', e_username_taken:'الاسم ده مستخدم.', e_bad_username:'الاسم: 3 إلى 20 حرف إنجليزي أو رقم أو . _ -', e_bad_password:'كلمة السر لازم 6 حروف أو أكتر.',
  e_too_many:'محاولات كتير. جرب بعد شوية.', e_banned:'الحساب ده موقوف.', e_network:'مش قادر أوصل للسيرفر. اتأكد من النت.', e_server:'مشكلة في السيرفر. جرب تاني.', e_empty:'اكتب اسم المستخدم وكلمة السر.',
  tip:'نصيحة: التقط الصناديق للحصول على أسلحة مؤقتة.', b_city:'شوارع المدينة', b_forest:'الغابة الميتة', b_factory:'المصنع السام', hl_0:'كاب', hl_1:'خوذة حديد', hl_2:'خوذة تكتيكية', hl_3:'خوذة بقناع', hl_4:'خوذة النخبة', vs_0:'تيشيرت', vs_1:'سترة خفيفة', vs_2:'سترة بألواح', vs_3:'درع ثقيل', vs_4:'درع النخبة', pk_0:'شنطة صغيرة', pk_1:'شنطة ميدان', pk_2:'شنطة رحلات', gv_0:'بدون قفازات', gv_1:'قفازات قتال', gv_2:'قفازات طاقة', look_helm:'الخوذة', look_vest:'الدرع', look_pack_l:'الشنطة', look_glove_l:'القفازات', look_armor:'شكل الخوذة بيتغير عند م 1 و3 و6 و8', look_hp:'شكل الدرع بيتغير عند م 1 و4 و7 و10', look_pack:'الشنطة بتكبر (المدة + المغناطيس)', look_glove:'القفازات بتتطور (القوة + السرعة)', look_gold:'تفاصيل ذهبية من م 4', look_gold_on:'ذهبي', look_sight_on:'مؤشر ليزر', stat:'الضرر {d}   |   {r} طلقة/ث', wp_next:'التالي:', wp_dmg:'+12% ضرر', wp_l3:'+10% سرعة إطلاق (و+12% ضرر)', wp5_pistol:'الطلقة تخترق +1', wp5_smg:'تشتت أقل', wp5_shotgun:'+2 رصاصة', wp5_rifle:'اختراق +2', wp5_laser:'شعاع أسمك', wp5_rocket:'+30% مساحة الانفجار', wp5_minigun:'+15% سرعة إطلاق', wp_max:'أقصى مستوى', mod_horde:'هجوم جماعي!', mod_fast:'زومبي سريع!', pausedUps:'تطويراتك', mastery:'إتقان', confirmNew:'اضغط تاني: ابدأ من الأول (هتفقد نقطة الحفظ)'
}};
const CFGKEY = 'zr.cfg';
let cfg = { lang: (navigator.language || '').toLowerCase().startsWith('ar') ? 'ar' : 'en', sound: true, music: true, vib: true, shake: !(window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches) };
try { Object.assign(cfg, JSON.parse(localStorage.getItem(CFGKEY)) || {}); } catch (e) {}
if (Q.has('lang')) cfg.lang = Q.get('lang') === 'ar' ? 'ar' : 'en';
function saveCfg() { try { localStorage.setItem(CFGKEY, JSON.stringify(cfg)); } catch (e) {} applyLang(); }
const T = (k, p) => { let s = (I18N[cfg.lang] && I18N[cfg.lang][k]) || I18N.en[k] || k; if (p) for (const x in p) s = s.replace('{' + x + '}', p[x]); return s; };
const isAr = () => cfg.lang === 'ar';
const langHooks = [];
function applyLang() { document.documentElement.lang = cfg.lang; document.documentElement.dir = isAr() ? 'rtl' : 'ltr'; buildAuthText(); langHooks.forEach(f => f()); }

/* ---------- sizing ---------- */
function resize() {
  const iw = window.innerWidth || 360, ih = window.innerHeight || 640;
  W = 360;
  if (window.ZR_3D && iw > ih * 1.15) { H = 480; S = ih / H; W = Math.round(Math.min(1100, Math.max(360, iw / S))); S = Math.min(iw / W, ih / H); }
  else {
  H = Math.max(HMIN, Math.min(HMAX, Math.round(W * ih / iw)));
  S = Math.min(iw / W, ih / H); }
  DPR = Math.min(window.devicePixelRatio || 1, 2.5);
  cv.style.width = Math.floor(W * S) + 'px'; cv.style.height = Math.floor(H * S) + 'px';
  cv.width = Math.round(W * S * DPR); cv.height = Math.round(H * S * DPR);
  UIOY = 0;
}
window.addEventListener('resize', resize);
window.addEventListener('orientationchange', () => setTimeout(resize, 150));
resize();

/* ---------- game data ---------- */
const WEAPONS = {
  pistol:{col:'#ffd54a',dmg:12,rate:.30,n:1,spread:.02,spd:640,pierce:0,life:1.3,r:3},
  smg:{col:'#ffb74d',dmg:7.5,rate:.085,n:1,spread:.10,spd:660,pierce:0,life:1.2,r:2.5},
  shotgun:{col:'#ff8a65',dmg:9,rate:.62,n:6,spread:.55,spd:560,pierce:0,life:.42,r:2.5},
  rifle:{col:'#aed581',dmg:36,rate:.30,n:1,spread:.01,spd:850,pierce:3,life:1.2,r:3},
  laser:{col:'#4dd0e1',dmg:15,rate:.07,n:1,spread:0,spd:950,pierce:99,life:1,r:2.5},
  rocket:{col:'#ef5350',dmg:50,rate:.8,n:1,spread:.02,spd:430,pierce:0,life:1.6,r:5,aoe:78},
  minigun:{col:'#ce93d8',dmg:9.5,rate:.042,n:1,spread:.16,spd:700,pierce:0,life:1.2,r:2.5},
  revolver:{col:'#ffcc66',dmg:58,rate:.52,n:1,spread:.012,spd:780,pierce:1,life:1.2,r:3.4},
  flamer:{col:'#ff7a1a',dmg:5.2,rate:.045,n:2,spread:.3,spd:330,pierce:4,life:.32,r:5.5,burn:2.2},
  arc:{col:'#7ab8ff',dmg:22,rate:.24,n:1,spread:.02,spd:900,pierce:0,life:1,r:3,chain:3},
  grenadel:{col:'#b0ff60',dmg:78,rate:1.0,n:1,spread:.03,spd:360,pierce:0,life:1.5,r:5.5,aoe:96},
  sniper:{col:'#80f0ff',dmg:160,rate:1.05,n:1,spread:0,spd:1300,pierce:6,life:1.1,r:3}
};
const WORDER = ['pistol','smg','shotgun','rifle','laser','rocket','minigun','revolver','flamer','arc','grenadel','sniper'];
const WM = { pistol:{max:5,base:40}, smg:{max:5,base:70}, shotgun:{max:5,base:70}, rifle:{max:5,base:110}, laser:{max:5,base:150}, rocket:{max:5,base:190}, minigun:{max:5,base:240}, revolver:{max:5,base:90}, flamer:{max:5,base:130}, arc:{max:5,base:170}, grenadel:{max:5,base:210}, sniper:{max:5,base:260} };
const UPS = [
  {k:'dmg',max:10,base:60},{k:'hp',max:10,base:50},{k:'rate',max:10,base:70},{k:'time',max:8,base:60},{k:'coin',max:8,base:80},{k:'magnet',max:6,base:40},{k:'armor',max:8,base:90}
];
const cost = (d, lv) => Math.round(d.base * Math.pow(1.55, lv));
function dropPool(w) { const a = ['smg','shotgun']; if (w>=3) a.push('rifle','rifle'); if (w>=5) a.push('laser'); if (w>=7) a.push('rocket'); if (w>=9) a.push('minigun'); if (w>=2) a.push('revolver'); if (w>=4) a.push('flamer'); if (w>=6) a.push('arc'); if (w>=8) a.push('grenadel'); if (w>=10) a.push('sniper'); return a; }
const ZT = { walker:{col:'#6aa84f',r:13,pts:10,coin:1}, runner:{col:'#c9b537',r:11,pts:15,coin:1}, brute:{col:'#8e5aa0',r:20,pts:40,coin:4}, bloater:{col:'#8fc24b',r:16,pts:25,coin:2}, boss:{col:'#b3302c',r:34,pts:400,coin:40}, crawler:{col:'#8f9f7a',r:9,pts:12,coin:1}, spitter:{col:'#b6c25a',r:13,pts:30,coin:3},
  screamer:{col:'#cfc6d8',r:11,pts:35,coin:3}, armored:{col:'#8f9a7a',r:17,pts:55,coin:5}, leaper:{col:'#b0704a',r:12,pts:30,coin:3}, necro:{col:'#9a8ac0',r:14,pts:70,coin:6}, frost:{col:'#a8d8ee',r:13,pts:40,coin:4}, charger:{col:'#b5543a',r:19,pts:60,coin:5}, splitter:{col:'#b8c860',r:16,pts:45,coin:4} };
const NEWZ = { screamer:{skin:'#cfc6d8',cloth:'#5a4a66',sx:.8,eye:'#ffffff'}, armored:{skin:'#8f9a7a',cloth:'#4a5560',sx:1.1,eye:'#ff5a2a'}, leaper:{skin:'#b0704a',cloth:'#3a2a22',sx:.85,eye:'#ffd03a'}, necro:{skin:'#9a8ac0',cloth:'#2a1a44',sx:.95,eye:'#c070ff'}, frost:{skin:'#a8d8ee',cloth:'#3a5a78',sx:.95,eye:'#7ad8ff'}, charger:{skin:'#b5543a',cloth:'#4a2a22',sx:1.15,eye:'#ff2a1a'}, splitter:{skin:'#b8c860',cloth:'#6a7a2a',sx:1.1,eye:'#fff06a'} };
const ZNAME = { walker:['Walker','ماشي'], runner:['Runner','جري'], crawler:['Crawler','زاحف'], spitter:['Spitter','بصّاق'], brute:['Brute','غول'], bloater:['Bloater','منفوخ'], boss:['Boss','زعيم'], screamer:['Screamer','صارخ'], armored:['Armored','مدرّع'], leaper:['Leaper','قفّاز'], necro:['Necromancer','ساحر'], frost:['Frost','متجمّد'], charger:['Charger','هجّام'], splitter:['Splitter','منقسم'] };
const rnd = (a, b) => a + Math.random() * (b - a);
const clamp = (v, a, b) => v < a ? a : v > b ? b : v;

/* ---------- save / account ---------- */
const KEY = 'zombierush.save.v1';
const HERO = { ranger: { price: 0, col: '#6fd36a' }, sapper: { price: 900, col: '#ff9a2a' }, warden: { price: 1600, col: '#4ab8ff' }, medic: { price: 1200, col: '#ff6a7a' }, marksman: { price: 2000, col: '#a8d060' }, pyro: { price: 2800, col: '#ff7a1a' }, ghost: { price: 3600, col: '#b48cff' } };
const HORDER = ['ranger', 'sapper', 'warden', 'medic', 'marksman', 'pyro', 'ghost'];
const ABM = { ranger: { max: 5, base: 60 }, sapper: { max: 5, base: 90 }, warden: { max: 5, base: 120 }, medic: { max: 5, base: 100 }, marksman: { max: 5, base: 130 }, pyro: { max: 5, base: 160 }, ghost: { max: 5, base: 200 } };
const ABKEY = { ranger: 'dash', sapper: 'nade', warden: 'wave', medic: 'heal', marksman: 'focus', pyro: 'fire', ghost: 'phase' };
const defCh = () => ({ own: ['ranger'], sel: 'ranger', ab: {} });
function normCh(c) { const d = defCh(); if (!c || typeof c !== 'object') return d; const own = ['ranger']; for (const h of HORDER) if (h !== 'ranger' && Array.isArray(c.own) && c.own.indexOf(h) >= 0) own.push(h); const ab = {}; for (const h of HORDER) ab[h] = clamp((c.ab && c.ab[h]) | 0, 0, 5); return { own, sel: own.indexOf(c.sel) >= 0 ? c.sel : 'ranger', ab }; }
const SKD = window.ZR_SKINS;
const defSave = () => ({ v:1, coins:0, best:0, bestScore:0, kills:0, runs:0, up:{}, wl:{}, ch: defCh(), sk: SKD.norm(null, true), snap:null });
function normSave(s) { const d = defSave(); if (!s || typeof s !== 'object') return d; const o = Object.assign(d, s); o.up = Object.assign({}, s.up); o.wl = Object.assign({}, s.wl); o.ch = normCh(s.ch); o.sk = SKD.norm(s.sk, true); return o; }
let save = defSave();
let mode = 'loading';        // 'loading' | 'user' | 'guest'
let username = null;
let netOk = true, toastMsg = null, toastT = 0;
const toast = (m) => { toastMsg = m; toastT = 3; };
function loadGuest() { try { save = normSave(JSON.parse(localStorage.getItem(KEY))); } catch (e) { save = defSave(); } }
function persistGuest() { if (mode !== 'guest' || SIM) return; try { localStorage.setItem(KEY, JSON.stringify(save)); } catch (e) {} }
const lvl = (k) => save.up[k] || 0;
const wlv = (k) => save.wl[k] || 0;
const abl = (h) => (save.ch.ab && save.ch.ab[h]) || 0;
function applyUser(u) { save = normSave({ coins:u.coins, best:u.best, bestScore:u.bestScore, kills:u.kills, runs:u.runs, up:u.up, wl:u.wl, ch:u.ch, snap:u.snap }); save.sk = SKD.norm(u.sk, false); username = u.username; }

const skinId = (k) => (save.sk && save.sk.sel[k]) || SKD.DEFAULT[k];
const skinDef = (k) => { const d = SKD.DEF[skinId(k)]; return d && d.k === k ? d : SKD.DEF[SKD.DEFAULT[k]]; };
async function pickSkin(id) {
  const d = SKD.DEF[id]; if (!d || save.sk.own.indexOf(id) < 0) return false;
  if (mode === 'user') { const j = await api('skin/select', { k: id }); applyUser(j.user); } else { save.sk.sel[d.k] = id; persistGuest(); }
  return true;
}
async function api(path, body, keepalive) {
  const opt = body === undefined ? { credentials: 'same-origin' } : { method: 'POST', credentials: 'same-origin', headers: { 'content-type': 'application/json', 'x-requested-with': 'zr' }, body: JSON.stringify(body), keepalive: !!keepalive };
  let r;
  try { r = await fetch(CFG.apiBase + '/api/' + path, opt); } catch (e) { const er = new Error('network'); er.status = 0; throw er; }
  let j = {}; try { j = await r.json(); } catch (e) {}
  if (!r.ok) { const er = new Error(j.error || 'server'); er.status = r.status; throw er; }
  return j;
}
const authLost = () => { mode = 'loading'; state = 'menu'; showAuth(); };

/* ---------- auth overlay (DOM) ---------- */
const $ = (id) => document.getElementById(id);
function buildAuthText() {
  $('aTitle').textContent = T('a_title'); $('aSub').textContent = T('a_sub'); $('aUL').textContent = T('a_user'); $('aPL').textContent = T('a_pass');
  $('aLogin').textContent = T('a_login'); $('aReg').textContent = T('a_reg'); $('aGuest').textContent = T('a_guest');
  $('aShow').textContent = $('aP').type === 'password' ? T('a_show') : T('a_hide');
  $('aLang').textContent = isAr() ? 'English' : 'العربية';
}
function showAuth(msg) { $('auth').hidden = false; $('aErr').textContent = msg || ''; buildAuthText(); setTimeout(() => $('aU').focus(), 50); }
function hideAuth() { $('auth').hidden = true; $('aP').value = ''; $('aErr').textContent = ''; }
function errText(e) { if (e.status === 0) return T('e_network'); const k = 'e_' + e.message; return I18N.en[k] ? T(k) : T('e_server'); }
async function submitAuth(kind) {
  const u = $('aU').value.trim(), p = $('aP').value;
  const err = $('aErr');
  if (!u || !p) { err.textContent = T('e_empty'); return; }
  if (kind === 'register') {
    if (!/^[A-Za-z0-9_.-]{3,20}$/.test(u)) { err.textContent = T('e_bad_username'); return; }
    if (p.length < 6) { err.textContent = T('e_bad_password'); return; }
  }
  const btns = [$('aLogin'), $('aReg'), $('aGuest')]; btns.forEach(b => b.disabled = true); err.textContent = '';
  try {
    const j = await api(kind, { username: u, password: p });
    applyUser(j.user); mode = 'user'; hideAuth(); state = 'menu';
  } catch (e) { err.textContent = errText(e); }
  btns.forEach(b => b.disabled = false);
}
$('authForm').addEventListener('submit', (e) => { e.preventDefault(); submitAuth('login'); });
$('aReg').addEventListener('click', () => submitAuth('register'));
$('aGuest').addEventListener('click', () => { mode = 'guest'; loadGuest(); hideAuth(); state = 'menu'; });
$('aLang').addEventListener('click', () => { cfg.lang = isAr() ? 'en' : 'ar'; saveCfg(); });
$('aShow').addEventListener('click', () => { const p = $('aP'); p.type = p.type === 'password' ? 'text' : 'password'; buildAuthText(); });
applyLang();

/* ---------- audio ---------- */
let AC = null, sndCount = 0, SBUS = null, MBUS = null;
function buses() { if (SBUS || !AC) return; const cp = AC.createDynamicsCompressor(); cp.threshold.value = -14; cp.ratio.value = 6; cp.connect(AC.destination); SBUS = AC.createGain(); SBUS.gain.value = .9; SBUS.connect(cp); MBUS = AC.createGain(); MBUS.gain.value = .5; MBUS.connect(cp); }
function ensureAudio() { if (SIM) return; if (!AC) { try { AC = new (window.AudioContext || window.webkitAudioContext)(); } catch (e) {} } if (AC) { buses(); if (AC.state === 'suspended') AC.resume(); startMusic(); } }
function tone(f, d, type, vol, slide) {
  if (!AC || !SBUS || !cfg.sound || sndCount > 10) return; sndCount++;
  f *= 1 + (Math.random() - .5) * .08; const t = AC.currentTime, o = AC.createOscillator(), g = AC.createGain();
  o.type = type || 'square'; o.frequency.setValueAtTime(f, t);
  if (slide) o.frequency.exponentialRampToValueAtTime(Math.max(30, f + slide), t + d);
  g.gain.setValueAtTime(vol || .04, t); g.gain.exponentialRampToValueAtTime(.0001, t + d);
  o.connect(g); g.connect(SBUS); o.start(t); o.stop(t + d + .02);
}
let nbuf = null;
function noise(d, vol, cut) {
  if (!AC || !SBUS || !cfg.sound || sndCount > 10) return; sndCount++;
  if (!nbuf) { nbuf = AC.createBuffer(1, AC.sampleRate * .5, AC.sampleRate); const a = nbuf.getChannelData(0); for (let i = 0; i < a.length; i++) a[i] = Math.random() * 2 - 1; }
  const s = AC.createBufferSource(), f = AC.createBiquadFilter(), g = AC.createGain(), t = AC.currentTime;
  s.buffer = nbuf; f.type = 'lowpass'; f.frequency.value = cut || 1200;
  g.gain.setValueAtTime(vol || .08, t); g.gain.exponentialRampToValueAtTime(.0001, t + d);
  s.connect(f); f.connect(g); g.connect(SBUS); s.start(t); s.stop(t + d + .02);
}
const buzz = (ms) => { if (cfg.vib && navigator.vibrate && !SIM) try { navigator.vibrate(ms); } catch (e) {} };
const SFX = {
  shoot: w => {
    if (w === 'pistol') { noise(.07, .08, 3000); tone(520, .09, 'square', .03, -380); }
    else if (w === 'smg') { noise(.05, .06, 3500); tone(380, .05, 'square', .022, -200); }
    else if (w === 'shotgun') { noise(.22, .14, 1800); tone(120, .18, 'sawtooth', .07, -70); }
    else if (w === 'rifle') { noise(.09, .1, 4500); tone(240, .12, 'sawtooth', .05, -160); tone(900, .04, 'square', .02, -500); }
    else if (w === 'laser') { tone(1100, .1, 'sawtooth', .03, -800); tone(1650, .06, 'sine', .02, -900); }
    else if (w === 'rocket') { noise(.35, .12, 1200); tone(160, .3, 'sawtooth', .06, -110); }
    else if (w === 'revolver') { noise(.12, .12, 2400); tone(150, .14, 'square', .06, -90); }
    else if (w === 'flamer') { noise(.07, .07, 900); }
    else if (w === 'arc') { tone(1500, .08, 'sawtooth', .03, -1100); noise(.04, .05, 6000); }
    else if (w === 'grenadel') { noise(.2, .1, 800); tone(110, .2, 'square', .06, -60); }
    else if (w === 'sniper') { noise(.18, .16, 5000); tone(180, .22, 'sawtooth', .06, -140); tone(1200, .05, 'square', .02, -900); }
    else { noise(.04, .05, 4000); tone(200, .04, 'square', .02, -80); }
  },
  hit: () => { noise(.05, .05, 1500); tone(150, .05, 'sawtooth', .03, -60); }, crit: () => { tone(1200, .12, 'triangle', .06, 600); tone(1800, .08, 'sine', .03, 0); },
  die: () => { noise(.18, .08, 700); tone(110, .18, 'sawtooth', .05, -60); }, groan: () => { tone(80 + Math.random() * 40, .6, 'sawtooth', .02, -25); },
  pick: () => { tone(660, .07, 'triangle', .06, 200); setTimeout(() => tone(990, .1, 'triangle', .05, 0), 70); }, coin: () => tone(1400 + Math.random() * 300, .06, 'square', .02, 300),
  boom: () => { noise(.5, .2, 600); tone(70, .4, 'sawtooth', .09, -35); buzz(40); }, hurt: () => { noise(.1, .08, 900); tone(160, .2, 'sawtooth', .07, -90); buzz(60); },
  dash: () => { noise(.18, .07, 3000); tone(240, .16, 'triangle', .05, 600); }, throw: () => { tone(220, .14, 'triangle', .05, 260); noise(.08, .04, 2500); },
  wave: () => { tone(110, .5, 'sawtooth', .07, 0); tone(165, .5, 'sawtooth', .05, 0); }, shock: () => { noise(.35, .12, 500); tone(60, .4, 'sine', .12, -25); tone(300, .3, 'triangle', .04, 500); buzz(40); },
  streak: () => { tone(523, .08, 'square', .04, 0); setTimeout(() => tone(659, .08, 'square', .04, 0), 80); setTimeout(() => tone(784, .14, 'square', .05, 0), 160); },
  boss: () => { tone(55, 1.1, 'sawtooth', .09, -15); noise(.9, .1, 400); },
  over: () => { tone(200, .8, 'sawtooth', .07, -150); buzz(200); }, click: () => tone(440, .05, 'square', .03, 0)
};


/* ---------- procedural music (synthesized in the browser, no audio files) ---------- */
const MSET = [
  { bpm: 104, root: 45, sc: [0, 3, 5, 7, 10], prog: [0, 0, 5, 3] },   // city: A minor pentatonic
  { bpm: 92,  root: 40, sc: [0, 2, 3, 7, 8],  prog: [0, 3, 0, 5] },   // forest: darker
  { bpm: 118, root: 43, sc: [0, 3, 5, 6, 10], prog: [0, 0, 3, 6] }    // factory: blues-y, driving
];
let mus = { on: false, step: 0, next: 0, timer: 0 };
const mf = (n) => 440 * Math.pow(2, (n - 69) / 12);
function mnote(t, f, d, type, vol, lp) {
  const o = AC.createOscillator(), g = AC.createGain(), fl = AC.createBiquadFilter(); o.type = type; o.frequency.value = f; fl.type = 'lowpass'; fl.frequency.value = lp || 1800;
  g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(vol, t + .015); g.gain.exponentialRampToValueAtTime(.0001, t + d);
  o.connect(fl); fl.connect(g); g.connect(MBUS); o.start(t); o.stop(t + d + .05);
}
function mnoise(t, d, vol, hp) {
  if (!nbuf) { nbuf = AC.createBuffer(1, AC.sampleRate * .5, AC.sampleRate); const a = nbuf.getChannelData(0); for (let i = 0; i < a.length; i++) a[i] = Math.random() * 2 - 1; }
  const s = AC.createBufferSource(), f = AC.createBiquadFilter(), g = AC.createGain(); s.buffer = nbuf; f.type = 'highpass'; f.frequency.value = hp;
  g.gain.setValueAtTime(vol, t); g.gain.exponentialRampToValueAtTime(.0001, t + d); s.connect(f); f.connect(g); g.connect(MBUS); s.start(t); s.stop(t + d + .02);
}
function musicLevel() { if (!cfg.sound || cfg.music === false) return -1; if (state === 'pause' || state === 'loading') return -1; if (state === 'play') return wv.state === 'fight' ? (wv.boss && zs.some(z => z.type === 'boss') ? 3 : 2) : 1; return 0; }
function musicStep() {
  const lv = musicLevel(), st = mus.step++, bi = (state === 'play' || state === 'over') && P ? biomeOf(wv.n) : 0, M = MSET[bi], spb = 60 / M.bpm / 4, t = mus.next; mus.next += spb;
  if (lv < 0) return; const bar = (st >> 4) & 3, k = st & 15, root = M.root + M.prog[bar];
  if (lv >= 0 && k === 0) { for (const iv of [0, 7, 12 + M.sc[1]]) mnote(t, mf(root + 12 + iv), spb * 15, 'sine', .035, 900); }
  if (lv >= 1 || k % 4 === 0) { if ([0, 3, 6, 8, 11, 14].indexOf(k) >= 0 && (lv >= 1 || k === 0 || k === 8)) mnote(t, mf(root + (k === 6 || k === 14 ? 12 : 0)), spb * 1.6, 'sawtooth', lv >= 2 ? .1 : .07, 520); }
  if (lv >= 1 && (k === 0 || k === 8 || (lv >= 2 && (k === 10 || (lv >= 3 && k % 4 === 2))))) { const o = AC.createOscillator(), g = AC.createGain(); o.frequency.setValueAtTime(130, t); o.frequency.exponentialRampToValueAtTime(40, t + .12); g.gain.setValueAtTime(.25, t); g.gain.exponentialRampToValueAtTime(.0001, t + .16); o.connect(g); g.connect(MBUS); o.start(t); o.stop(t + .2); }
  if (lv >= 2 && (k === 4 || k === 12)) mnoise(t, .14, .14, 1500);
  if (lv >= 1 && k % 2 === 0) mnoise(t, .03, lv >= 2 ? .06 : .035, 7000);
  if (lv >= 2 && k % 2 === 1 && st % 4 !== 3) { const n = M.sc[(st * 7 + bar * 3) % M.sc.length]; if (Math.random() < .55) mnote(t, mf(root + 24 + n), spb * 1.4, 'square', .03, 2600); }
  if (lv >= 3 && k % 4 === 0) mnote(t, mf(root + 36 + M.sc[(st >> 2) % M.sc.length]), spb * 3, 'sawtooth', .03, 3000);
}
function startMusic() {
  if (SIM || !AC || mus.on) return; mus.on = true; mus.next = AC.currentTime + .1;
  mus.timer = setInterval(() => { if (!AC || AC.state !== 'running') { mus.next = Math.max(mus.next, AC ? AC.currentTime : 0); return; } if (mus.next < AC.currentTime - .5) mus.next = AC.currentTime + .05; let g = 0; while (mus.next < AC.currentTime + .2 && g++ < 8) musicStep(); }, 50);
}


/* ---------- perks, hit effects, streaks ---------- */
const PERKS = [['dmg', '#ff7a4a'], ['rate', '#ffd24a'], ['hp', '#ff5a6a'], ['spd', '#6adfff'], ['mag', '#b48aff'], ['regen', '#66ff88'], ['pierce', '#e0e0e0'], ['crit', '#ffe082'], ['cdr', '#4ab8ff'], ['coin', '#f0c030']];
const perk = (k) => (P && P.pk && P.pk[k]) || 0;
let perkOpts = [], perkT0 = 0;
const PERK_LOCK = 650, PERK_TIME = 8000;
const perkOk = () => performance.now() - perkT0 > PERK_LOCK;
function openPerks() {
  const pool = PERKS.filter(q => perk(q[0]) < 3); for (let i = pool.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [pool[i], pool[j]] = [pool[j], pool[i]]; }
  perkOpts = pool.slice(0, 3); if (!perkOpts.length) { startWave(wv.n + 1); return; }
  if (bot) { pickPerk(perkOpts[Math.floor(Math.random() * perkOpts.length)][0]); return; }
  perkT0 = performance.now(); state = 'perk';
}
function pickPerk(k) {
  P.pk[k] = (P.pk[k] || 0) + 1; if (k === 'hp') { P.maxhp += 25; P.hp = Math.min(P.maxhp, P.hp + 25); }
  SFX.pick(); parts.push({ x: P.x, y: P.y, vx: 0, vy: 0, t: .5, t0: .5, k: 'pring', col: '#ffe082', r: 0 }); state = 'play'; startWave(wv.n + 1);
}
function hitFx(b, z) {
  if (parts.length > 260) return; const a = Math.atan2(b.vy, b.vx), bc = z.type === 'bloater' || z.type === 'spitter' ? '#9acd32' : '#b01818';
  for (let k = 0; k < 4; k++) { const q = a + rnd(-.55, .55), sp = rnd(90, 240); parts.push({ x: b.x, y: b.y, vx: Math.cos(q) * sp, vy: Math.sin(q) * sp, t: rnd(.18, .35), k: 'spark', col: '#ffe9a0', r: 1.5 }); }
  for (let k = 0; k < 4; k++) { const q = a + rnd(-.5, .5), sp = rnd(50, 170); parts.push({ x: b.x, y: b.y, vx: Math.cos(q) * sp, vy: Math.sin(q) * sp, t: rnd(.3, .6), col: bc, r: rnd(1.4, 3) }); }
  parts.push({ x: b.x, y: b.y, vx: 0, vy: 0, t: .16, t0: .16, k: 'pring', col: '#fff2b0', r: 0 });
  z.x += b.vx * .004; z.y += b.vy * .004; if (P.wep === 'shotgun' || P.wep === 'rocket') shake = Math.max(shake, 2.5);
}
function streakKill() {
  G.streak = (G.streak || 0) + 1; G.streakT = 2.4; if (G.streak > (G.bestStreak || 0)) G.bestStreak = G.streak;
  if (G.streak === 5 || G.streak === 10 || G.streak === 20 || G.streak === 35 || G.streak === 50) { G.banner = { s: T('st_' + G.streak), t: 1.6 }; SFX.streak(); shake = Math.max(shake, 5); }
}
function drawPerk() {
  const left = PERK_TIME - (performance.now() - perkT0);
  if (left <= 0) { const o = perkOpts.slice().sort((a, b) => perk(a[0]) - perk(b[0]))[0]; pickPerk(o[0]); return; }
  drawWorld(); ctx.fillStyle = 'rgba(2,4,8,.78)'; ctx.fillRect(0, 0, W, H); uiBegin();
  { const lk = !perkOk(); ctx.fillStyle = 'rgba(255,255,255,.15)'; rr(20, 118, W - 40, 8, 4); ctx.fill(); ctx.fillStyle = lk ? '#8a8f96' : '#ffd24a'; rr(20, 118, Math.max(8, (W - 40) * left / PERK_TIME), 8, 4); ctx.fill(); text(String(Math.ceil(left / 1000)), W - 20, 108, 14, '#ffd24a', 'right'); }
  title(T('perkTitle'), W / 2, 70, 30, '#fff0b0', '#e0780f', '#ff9a20'); text(T('perkSub'), W / 2, 104, 12, '#9fb0bb', null, false);
  perkOpts.forEach((q, i) => {
    const y = 140 + i * 128, k = q[0], col = q[1], have = perk(k);
    button(20, y, W - 40, 114, '', '#26323c', () => { if (perkOk()) pickPerk(k); }, 14); ctx.strokeStyle = rgba(col, .8); ctx.lineWidth = 2; rr(20, y, W - 40, 114, 14); ctx.stroke();
    const ix = isAr() ? W - 70 : 70; ctx.fillStyle = rgba(col, .18); ctx.beginPath(); ctx.arc(ix, y + 57, 32, 0, TAU); ctx.fill(); ctx.strokeStyle = col; ctx.lineWidth = 2; ctx.stroke(); star(ix, y + 57, 20, col);
    text(T('pk_' + k), 118, y + 34, 19, '#fff', 'left'); text(T('pkd_' + k), 118, y + 62, 13, col, 'left', true, false);
    for (let n = 0; n < 3; n++) { ctx.fillStyle = n < have ? col : 'rgba(255,255,255,.2)'; const px = isAr() ? W - 128 - n * 18 : 128 + n * 18; ctx.beginPath(); ctx.arc(px, y + 90, 5.5, 0, TAU); ctx.fill(); }
    text(String(i + 1), isAr() ? 40 : W - 40, y + 20, 13, '#7d8f9a');
  });
  uiEnd();
}

/* ---------- run state ---------- */
let state = 'menu';   // menu play pause over shop settings loading
let obs = [], eb = [], obsT = 2;
let P, zs = [], bs = [], ds = [], parts = [], texts = [], wv = { n: 1, state: 'banner', timer: 0, toSpawn: 0 }, G = { score: 0, kills: 0, earned: 0, t: 0 };
let slowT = 0, shake = 0, scroll = 0, time = 0;
let pend = { e: 0, k: 0 }, inflightE = 0;
let bot = DEBUG && (Q.has('bot') || SIM);
let newArmed = 0, shopTab = 0, buying = false, note = '';
const coinsShown = () => save.coins + (mode === 'user' ? pend.e + inflightE : 0);

const blood = document.createElement('canvas'); blood.width = W; blood.height = HMAX; const bctx = blood.getContext('2d');
const clearBlood = () => { decals.length = 0; };
const maxHp = () => 100 + 20 * lvl('hp') + (save.ch.sel === 'warden' ? 25 : 0);
const abCd = (h, l) => h === 'ranger' ? 6.5 - .5 * l : h === 'sapper' ? 9 - .7 * l : h === 'medic' ? 14 - l : h === 'marksman' ? 16 - 1.2 * l : h === 'pyro' ? 12 - l : h === 'ghost' ? 15 - 1.2 * l : 10 - .8 * l;
const abNades = (l) => l >= 4 ? 3 : l >= 2 ? 2 : 1;
const abStat = (h, l) => h === 'medic' ? T('as_heal', { cd: abCd(h, l).toFixed(1), p: 20 + 6 * l }) : h === 'marksman' ? T('as_focus', { cd: abCd(h, l).toFixed(1), s: (4 + .5 * l).toFixed(1) }) : h === 'pyro' ? T('as_fire', { cd: abCd(h, l).toFixed(1), r: 150 + 14 * l, s: (3 + .4 * l).toFixed(1) }) : h === 'ghost' ? T('as_phase', { cd: abCd(h, l).toFixed(1), s: (1.5 + .3 * l).toFixed(1) }) : h === 'ranger' ? T('as_dash', { cd: abCd(h, l).toFixed(1), d: 120 + 12 * l, i: (.3 + .06 * l).toFixed(2) }) : h === 'sapper' ? T('as_nade', { cd: abCd(h, l).toFixed(1), n: abNades(l), r: 66 + 8 * l }) : T('as_wave', { cd: abCd(h, l).toFixed(1), r: 140 + 16 * l, s: (1 + .25 * l).toFixed(2) });
let grs = [], ghosts = [];
function useAbility() {
  if (state !== 'play' || !P || P.acd > 0 || wv.state === 'banner' && wv.timer > 1.7) return;
  const h = P.ch, l = P.al, sc = 1 + wv.n * .035; P.acd = abCd(h, l) * (1 - .15 * perk('cdr'));
  if (h === 'ranger') {
    let dx = P.tx - P.x, dy = P.ty - P.y, m = Math.hypot(dx, dy); if (m < 10) { dx = P.ld.x; dy = P.ld.y; m = 1; }
    dx /= m; dy /= m; const dist = 120 + 12 * l; P.dash = { t: .18, dx, dy, sp: dist / .18, hit: [], dmg: (30 + 15 * l) * sc }; P.inv = Math.max(P.inv, .3 + .06 * l);
    SFX.dash(); buzz(25);
  } else if (h === 'sapper') {
    const t = nearest(), tx = t ? t.x : P.x, ty = t ? t.y : Math.max(110, P.y - 150), n = abNades(l);
    for (let i = 0; i < n; i++) grs.push({ x0: P.x, y0: P.y - 6, x1: clamp(tx + (n > 1 ? (i - (n - 1) / 2) * 38 : 0), 20, W - 20), y1: ty + (n > 1 ? (i % 2 ? 22 : -14) : 0), t: -i * .16, dur: .6, r: 66 + 8 * l, dmg: (110 + 35 * l) * sc });
    SFX.throw();
  } else if (h === 'medic') {
    P.hp = Math.min(P.maxhp, P.hp + P.maxhp * (.2 + .06 * l)); P.rg = 4; SFX.pick(); buzz(20);
    parts.push({ x: P.x, y: P.y, vx: 0, vy: 0, t: .6, t0: .6, ring: 90, col: '#7aff9a', r: 0 }); for (let k = 0; k < 14; k++) parts.push({ x: P.x + rnd(-16, 16), y: P.y + rnd(-6, 12), vx: rnd(-20, 20), vy: rnd(-90, -40), t: rnd(.5, .9), k: 'spark', col: '#9affb0', r: 2.2 }); addText(P.x, P.y - 34, '+' + Math.round(P.maxhp * (.2 + .06 * l)), '#7aff9a');
  } else if (h === 'marksman') {
    P.focus = 4 + .5 * l; P.cd = 0; SFX.dash(); parts.push({ x: P.x, y: P.y, vx: 0, vy: 0, t: .5, t0: .5, ring: 70, col: '#c8ff6a', r: 0 }); addText(P.x, P.y - 34, T('ab_focus'), '#c8ff6a');
  } else if (h === 'pyro') {
    const R = 150 + 14 * l; SFX.boom(); shake = Math.max(shake, 6); parts.push({ x: P.x, y: P.y, vx: 0, vy: 0, t: .6, t0: .6, ring: R, col: '#ff7a1a', r: 0 }); parts.push({ x: P.x, y: P.y, vx: 0, vy: 0, t: .45, t0: .45, ring: R * .6, col: '#ffd03a', r: 0 });
    for (const z of zs) if (z.hp > 0 && Math.hypot(z.x - P.x, z.y - P.y) < R + z.r) { z.burn = 3 + .4 * l; z.bdps = (16 + 7 * l) * sc; }
    for (let k = 0; k < 26; k++) { const a = k / 26 * TAU; parts.push({ x: P.x + Math.cos(a) * 18, y: P.y + Math.sin(a) * 18, vx: Math.cos(a) * 200, vy: Math.sin(a) * 200, t: rnd(.3, .55), t0: .55, k: 'fire', col: Math.random() < .5 ? '#ff8a1a' : '#ffd03a', r: rnd(5, 9) }); }
  } else if (h === 'ghost') {
    P.phase = 1.5 + .3 * l; P.inv = Math.max(P.inv, P.phase); SFX.dash(); parts.push({ x: P.x, y: P.y, vx: 0, vy: 0, t: .5, t0: .5, ring: 60, col: '#b48cff', r: 0 });
  } else {
    const R = 140 + 16 * l, dm = (30 + 14 * l) * sc, st = 1 + .25 * l; SFX.shock(); shake = Math.max(shake, 9); buzz(40);
    parts.push({ x: P.x, y: P.y, vx: 0, vy: 0, t: .55, t0: .55, ring: R, col: '#4ab8ff', r: 0 }); parts.push({ x: P.x, y: P.y, vx: 0, vy: 0, t: .4, t0: .4, ring: R * .7, col: '#bfeaff', r: 0 });
    for (const z of zs.slice()) { if (z.hp <= 0) continue; const dx = z.x - P.x, dy = z.y - P.y, d = Math.hypot(dx, dy) || 1; if (d < R + z.r) { const k = (z.type === 'boss' ? .35 : 1) * (60 + 10 * l) * (1 - d / (R + z.r) * .5); z.x = clamp(z.x + dx / d * k, 10, W - 10); z.y += dy / d * k; z.stun = Math.max(z.stun || 0, z.type === 'boss' ? st * .4 : st); damageZ(z, dm, true); } }
    for (let i = eb.length - 1; i >= 0; i--) if (Math.hypot(eb[i].x - P.x, eb[i].y - P.y) < R) { for (let k = 0; k < 3; k++) parts.push({ x: eb[i].x, y: eb[i].y, vx: rnd(-60, 60), vy: rnd(-60, 60), t: .3, col: '#bfeaff', r: 2 }); eb.splice(i, 1); }
    for (let k = 0; k < 20; k++) { const a = k / 20 * TAU; parts.push({ x: P.x + Math.cos(a) * 20, y: P.y + Math.sin(a) * 20, vx: Math.cos(a) * 240, vy: Math.sin(a) * 240, t: .35, k: 'spark', col: '#9ad8ff', r: 1.8 }); }
  }
}
function stepAbilities(dt) {
  if (perk('regen')) P.hp = Math.min(P.maxhp, P.hp + dt * .5 * perk('regen'));
  if (G.streakT > 0) { G.streakT -= dt; if (G.streakT <= 0) G.streak = 0; } if (G.banner) { G.banner.t -= dt; if (G.banner.t <= 0) G.banner = null; }
  if (P.acd > 0) P.acd -= dt; if (P.inv > 0) P.inv -= dt;
  if (P.rg > 0) { P.rg -= dt; P.hp = Math.min(P.maxhp, P.hp + 4 * dt); if (Math.random() < dt * 10) parts.push({ x: P.x + rnd(-12, 12), y: P.y + rnd(-4, 10), vx: 0, vy: -50, t: .5, k: 'spark', col: '#9affb0', r: 1.8 }); }
  if (P.ch === 'medic') P.hp = Math.min(P.maxhp, P.hp + .3 * dt);
  if (P.slow > 0) P.slow -= dt; if (P.focus > 0) P.focus -= dt; if (P.phase > 0) { P.phase -= dt; if (Math.random() < .8) ghosts.push({ x: P.x, y: P.y, ang: P.ang, t: .25 }); }
  for (const z of zs.slice()) if (z.burn > 0 && z.hp > 0) { z.burn -= dt; damageZ(z, (z.bdps || 8) * dt, true); if (Math.random() < dt * 14) parts.push({ x: z.x + rnd(-z.r * .5, z.r * .5), y: z.y + rnd(-z.r * .5, 0), vx: rnd(-10, 10), vy: rnd(-50, -20), t: .35, t0: .35, k: 'fire', col: Math.random() < .5 ? '#ff8a1a' : '#ffd03a', r: rnd(3, 6) }); }
  for (let i = ghosts.length - 1; i >= 0; i--) { ghosts[i].t -= dt; if (ghosts[i].t <= 0) ghosts.splice(i, 1); }
  for (let i = grs.length - 1; i >= 0; i--) { const g = grs[i]; g.t += dt; if (g.t >= g.dur) { explode(g.x1, g.y1, g.r, g.dmg, false); grs.splice(i, 1); } }
  const d = P.dash; if (d) {
    const st = d.sp * dt; P.x = clamp(P.x + d.dx * st, 18, W - 18); P.y = clamp(P.y + d.dy * st, 100, H - 62); P.tx = P.x; P.ty = P.y; d.t -= dt;
    if (Math.random() < .9) ghosts.push({ x: P.x, y: P.y, ang: P.ang, t: .22 });
    for (const z of zs) if (z.hp > 0 && d.hit.indexOf(z) < 0 && Math.hypot(z.x - P.x, z.y - P.y) < z.r + 18) { d.hit.push(z); z.x = clamp(z.x + d.dx * 18, 10, W - 10); z.y += d.dy * 18; damageZ(z, d.dmg, true); }
    if (d.t <= 0) P.dash = null;
  }
}
function heroTint(h, vt, c) { if (vt >= 2) return c; if (h === 'sapper') return vt ? ['#c98a38', '#6a4216'] : ['#b9772c', '#5e3612']; if (h === 'warden') return vt ? ['#5f86b4', '#26405e'] : ['#4f78a6', '#22395a']; if (h === 'medic') return vt ? ['#f4f6f7', '#a8b0b5'] : ['#e6eaec', '#8e989e']; if (h === 'marksman') return vt ? ['#6d7e46', '#34421f'] : ['#5c6b3a', '#2c371a']; if (h === 'pyro') return vt ? ['#b2402a', '#561a10'] : ['#8a2a1a', '#451208']; if (h === 'ghost') return vt ? ['#3a3a52', '#171722'] : ['#2b2b3c', '#101018']; return c; }
function heroBody(h, vt) {
  if (h === 'sapper') { ctx.strokeStyle = '#3a2a14'; ctx.lineWidth = 3; ctx.beginPath(); ctx.moveTo(-10, -6); ctx.lineTo(10, 6); ctx.stroke(); for (let k = 0; k < 3; k++) { const x = -6 + k * 6, y = -3 + k * 3; ctx.fillStyle = '#3d5a2a'; ctx.beginPath(); ctx.arc(x, y, 2.8, 0, TAU); ctx.fill(); ctx.fillStyle = '#ffb02a'; ctx.fillRect(x - .8, y - 4.2, 1.6, 1.8); } }
  else if (h === 'warden') { for (const s of [-1, 1]) { const g = ctx.createRadialGradient(s * 13, -6, 1, s * 13, -4, 9); g.addColorStop(0, '#9fd8ff'); g.addColorStop(1, '#2a5a8a'); ctx.fillStyle = g; ctx.beginPath(); ctx.ellipse(s * 13.5, -4, 7.5, 6, s * .4, 0, TAU); ctx.fill(); ctx.strokeStyle = 'rgba(0,0,0,.65)'; ctx.lineWidth = 1.1; ctx.stroke(); } ctx.fillStyle = '#d8f0ff'; ctx.fillRect(-1.2, -6, 2.4, 9); ctx.fillRect(-4, -2.4, 8, 2.4); }
  else if (h === 'medic') { ctx.fillStyle = '#e03a4a'; ctx.fillRect(-1.8, -7, 3.6, 10); ctx.fillRect(-5, -3.8, 10, 3.6); ctx.fillStyle = '#fff'; ctx.fillRect(-9, 3, 4, 3); }
  else if (h === 'marksman') { ctx.strokeStyle = '#3a2a14'; ctx.lineWidth = 2.4; ctx.beginPath(); ctx.moveTo(-9, -7); ctx.lineTo(9, 7); ctx.stroke(); ctx.fillStyle = '#c8a850'; for (let k = 0; k < 4; k++) ctx.fillRect(-6 + k * 4, -5 + k * 3.4, 2, 3); ctx.fillStyle = '#2f3a1a'; for (const s of [-1, 1]) { ctx.beginPath(); ctx.ellipse(s * 12, -4, 6, 4.5, s * .3, 0, TAU); ctx.fill(); } }
  else if (h === 'pyro') { ctx.fillStyle = '#2a2a2e'; rr(-5.5, -7, 11, 11, 3); ctx.fill(); ctx.fillStyle = '#ff8a1a'; ctx.beginPath(); ctx.moveTo(0, -6); ctx.quadraticCurveTo(4, -1, 0, 3); ctx.quadraticCurveTo(-4, -1, 0, -6); ctx.fill(); ctx.fillStyle = '#ffd03a'; ctx.beginPath(); ctx.arc(0, 0, 1.6, 0, TAU); ctx.fill(); for (const s of [-1, 1]) { ctx.fillStyle = '#6a3a1a'; ctx.beginPath(); ctx.ellipse(s * 12.5, -4, 6.5, 5, s * .3, 0, TAU); ctx.fill(); } }
  else if (h === 'ghost') { ctx.strokeStyle = '#7aeaff'; ctx.lineWidth = 1.3; ctx.globalCompositeOperation = 'lighter'; ctx.beginPath(); ctx.moveTo(-8, -6); ctx.lineTo(-2, 0); ctx.lineTo(-8, 6); ctx.moveTo(8, -6); ctx.lineTo(2, 0); ctx.lineTo(8, 6); ctx.stroke(); ctx.moveTo(-4, 5); ctx.lineTo(4, 5); ctx.stroke(); ctx.globalCompositeOperation = 'source-over'; }
  else { ctx.strokeStyle = '#6fd36a'; ctx.lineWidth = 2; ctx.beginPath(); ctx.moveTo(-5, -4); ctx.lineTo(0, 1); ctx.lineTo(5, -4); ctx.stroke(); }
}
function heroHead(h, ht) {
  if (h === 'sapper') { ctx.strokeStyle = '#3a2a14'; ctx.lineWidth = 2; ctx.beginPath(); ctx.arc(0, -1, 8.4, Math.PI * 1.05, Math.PI * 1.95); ctx.stroke(); for (const s of [-1, 1]) { ctx.fillStyle = '#262626'; ctx.beginPath(); ctx.arc(s * 3.4, -7.4, 3, 0, TAU); ctx.fill(); ctx.fillStyle = '#ffc24a'; ctx.beginPath(); ctx.arc(s * 3.4, -7.4, 1.9, 0, TAU); ctx.fill(); } }
  else if (h === 'warden') { ctx.fillStyle = '#4ab8ff'; rr(-6.5, -9.5, 13, 3.6, 1.8); ctx.fill(); ctx.globalCompositeOperation = 'lighter'; ctx.fillStyle = 'rgba(160,220,255,.6)'; rr(-5.5, -9, 11, 2.4, 1.2); ctx.fill(); ctx.globalCompositeOperation = 'source-over'; }
  else if (h === 'medic') { ctx.fillStyle = '#f2f4f5'; ctx.beginPath(); ctx.arc(0, -1, 8.6, Math.PI, TAU); ctx.fill(); ctx.strokeStyle = 'rgba(0,0,0,.45)'; ctx.lineWidth = 1; ctx.stroke(); ctx.fillStyle = '#e03a4a'; ctx.fillRect(-1.2, -8.4, 2.4, 6); ctx.fillRect(-3, -6.6, 6, 2.4); }
  else if (h === 'marksman') { ctx.fillStyle = '#3c4a22'; ctx.beginPath(); ctx.ellipse(0, -2, 11.5, 9.5, 0, 0, TAU); ctx.fill(); ctx.strokeStyle = 'rgba(0,0,0,.5)'; ctx.lineWidth = 1; ctx.stroke(); ctx.fillStyle = '#556a30'; ctx.beginPath(); ctx.arc(0, -2, 6, 0, TAU); ctx.fill(); ctx.fillStyle = '#8a7a3a'; ctx.fillRect(-6, -4, 12, 2); }
  else if (h === 'pyro') { ctx.fillStyle = '#26262a'; ctx.beginPath(); ctx.arc(0, -1, 8.6, Math.PI * .95, Math.PI * 2.05); ctx.fill(); ctx.fillStyle = '#ffb02a'; for (const s of [-1, 1]) { ctx.beginPath(); ctx.arc(s * 3.4, -3.4, 2.6, 0, TAU); ctx.fill(); } ctx.fillStyle = '#ff5a2a'; ctx.fillRect(-6, -9.6, 12, 2); }
  else if (h === 'ghost') { ctx.fillStyle = '#16161f'; ctx.beginPath(); ctx.arc(0, -1, 9.6, 0, TAU); ctx.fill(); ctx.fillStyle = '#242436'; ctx.beginPath(); ctx.arc(0, -1.6, 7, 0, TAU); ctx.fill(); ctx.globalCompositeOperation = 'lighter'; ctx.fillStyle = '#7aeaff'; for (const s of [-1, 1]) { ctx.beginPath(); ctx.ellipse(s * 2.8, -2.4, 1.8, 1.2, 0, 0, TAU); ctx.fill(); } ctx.globalCompositeOperation = 'source-over'; }
  else { ctx.fillStyle = '#6fd36a'; ctx.beginPath(); ctx.moveTo(-7.5, -3); ctx.lineTo(7.5, -3); ctx.lineTo(7.5, -5.6); ctx.lineTo(-7.5, -5.6); ctx.closePath(); ctx.fill(); ctx.fillStyle = '#4aa84a'; ctx.beginPath(); ctx.moveTo(7, -4.4); ctx.lineTo(12, -1); ctx.lineTo(8, -1.6); ctx.closePath(); ctx.fill(); }
}
function drawAbIcon(h, x, y, r, col) {
  ctx.save(); ctx.translate(x, y); ctx.strokeStyle = col; ctx.fillStyle = col; ctx.lineWidth = r * .16; ctx.lineCap = 'round'; ctx.lineJoin = 'round';
  if (h === 'ranger') { for (let k = 0; k < 3; k++) { ctx.globalAlpha = .45 + k * .27; ctx.beginPath(); ctx.moveTo(-r * .55 + k * r * .42, -r * .5); ctx.lineTo(-r * .15 + k * r * .42, 0); ctx.lineTo(-r * .55 + k * r * .42, r * .5); ctx.stroke(); } ctx.globalAlpha = 1; }
  else if (h === 'sapper') { ctx.fillStyle = '#35502a'; ctx.beginPath(); ctx.arc(0, r * .15, r * .5, 0, TAU); ctx.fill(); ctx.stroke(); ctx.fillStyle = col; ctx.fillRect(-r * .16, -r * .55, r * .32, r * .26); ctx.beginPath(); ctx.arc(r * .3, -r * .5, r * .16, 0, TAU); ctx.stroke(); }
  else if (h === 'medic') { ctx.fillRect(-r * .16, -r * .55, r * .32, r * 1.1); ctx.fillRect(-r * .55, -r * .16, r * 1.1, r * .32); }
  else if (h === 'marksman') { ctx.beginPath(); ctx.arc(0, 0, r * .5, 0, TAU); ctx.stroke(); ctx.beginPath(); ctx.moveTo(-r * .75, 0); ctx.lineTo(-r * .2, 0); ctx.moveTo(r * .2, 0); ctx.lineTo(r * .75, 0); ctx.moveTo(0, -r * .75); ctx.lineTo(0, -r * .2); ctx.moveTo(0, r * .2); ctx.lineTo(0, r * .75); ctx.stroke(); }
  else if (h === 'pyro') { ctx.beginPath(); ctx.moveTo(0, -r * .7); ctx.quadraticCurveTo(r * .6, -r * .1, r * .15, r * .6); ctx.quadraticCurveTo(-r * .55, r * .5, -r * .35, -r * .05); ctx.quadraticCurveTo(-r * .2, -r * .3, 0, -r * .7); ctx.fill(); }
  else if (h === 'ghost') { ctx.globalAlpha = .9; ctx.beginPath(); ctx.arc(0, -r * .1, r * .45, Math.PI, TAU); ctx.lineTo(r * .45, r * .55); ctx.lineTo(r * .2, r * .35); ctx.lineTo(0, r * .55); ctx.lineTo(-r * .2, r * .35); ctx.lineTo(-r * .45, r * .55); ctx.closePath(); ctx.stroke(); ctx.globalAlpha = 1; }
  else { for (let k = 1; k <= 3; k++) { ctx.globalAlpha = 1.1 - k * .28; ctx.beginPath(); ctx.arc(0, 0, r * .2 * k + r * .08, 0, TAU); ctx.stroke(); } ctx.globalAlpha = 1; }
  ctx.restore();
}
function drawAbilityBtn() {
  const h = P.ch, hc = HERO[h].col, cx = W - 42, cy = H - 82, r = 30, f = P.acd > 0 ? clamp(1 - P.acd / (abCd(h, P.al) * (1 - .15 * perk('cdr'))), 0, 1) : 1, rdy = P.acd <= 0;
  btns.push({ x: cx - r - 8, y: cy - r - 8, w: 2 * r + 16, h: 2 * r + 16, fn: useAbility, inst: true });
  ctx.save(); ctx.beginPath(); ctx.arc(cx, cy, r, 0, TAU); ctx.fillStyle = rdy ? 'rgba(10,16,24,.82)' : 'rgba(10,16,24,.7)'; ctx.fill();
  if (rdy) { ctx.globalCompositeOperation = 'lighter'; drawGlow(cx, cy, r * 1.7, hc, .28 + .12 * Math.sin(time * 5)); ctx.globalCompositeOperation = 'source-over'; }
  ctx.lineWidth = 4; ctx.strokeStyle = 'rgba(255,255,255,.14)'; ctx.beginPath(); ctx.arc(cx, cy, r - 2, 0, TAU); ctx.stroke();
  ctx.strokeStyle = hc; ctx.lineCap = 'round'; ctx.beginPath(); ctx.arc(cx, cy, r - 2, -Math.PI / 2, -Math.PI / 2 + TAU * f); ctx.stroke();
  ctx.globalAlpha = rdy ? 1 : .45; drawAbIcon(h, cx, cy - 1, r * .8, hc); ctx.globalAlpha = 1;
  if (!rdy) text(P.acd.toFixed(P.acd < 10 ? 1 : 0), cx, cy, 15, '#fff');
  ctx.restore(); text(rdy ? T('abReady') : T('ab_' + ABKEY[h]), cx, cy + r + 9, 9.5, rdy ? hc : '#9fb0bb', null, true);
}
function drawGrenades() {
  for (const g of grs) { if (g.t < 0) continue; const f = g.t / g.dur, x = g.x0 + (g.x1 - g.x0) * f, y = g.y0 + (g.y1 - g.y0) * f - Math.sin(f * Math.PI) * 60;
    ctx.fillStyle = 'rgba(0,0,0,.3)'; ctx.beginPath(); ctx.ellipse(g.x0 + (g.x1 - g.x0) * f, g.y0 + (g.y1 - g.y0) * f, 6, 3, 0, 0, TAU); ctx.fill();
    ctx.save(); ctx.translate(x, y); ctx.rotate(f * 14); ctx.fillStyle = '#3d5a2a'; ctx.beginPath(); ctx.arc(0, 0, 5.5, 0, TAU); ctx.fill(); ctx.strokeStyle = 'rgba(0,0,0,.6)'; ctx.lineWidth = 1; ctx.stroke(); ctx.fillStyle = '#ffb02a'; ctx.fillRect(-1.2, -8, 2.4, 3); ctx.restore();
    ctx.strokeStyle = 'rgba(255,120,40,' + (.2 + .3 * f) + ')'; ctx.lineWidth = 1.5; ctx.beginPath(); ctx.arc(g.x1, g.y1, g.r * Math.min(1, .3 + f), 0, TAU); ctx.stroke(); }
}

function snapNow() { return { wave: wv.n, hp: Math.round(P.hp), score: G.score }; }
function newRun(snap) {
  P = { x: W/2, y: Math.round(H*.72), ty: Math.round(H*.72), hp: snap && snap.hp ? Math.min(snap.hp, maxHp()) : maxHp(), maxhp: maxHp(), wep: 'pistol', wt: 0, wlvl: 0, cd: 0, ang: -Math.PI/2, flash: 0, hurt: 0, tx: W/2, ch: save.ch.sel, al: abl(save.ch.sel), acd: 1.5, inv: 0, pk: {}, dash: null, ld: { x: 0, y: -1 } };
  grs = []; ghosts = [];
  zs = []; bs = []; ds = []; parts = []; texts = [];
  G = { score: snap ? snap.score || 0 : 0, kills: 0, earned: 0, t: 0 };
  clearBlood(); obs = []; eb = []; obsT = 2; for (let q = 0; q < 8 && obs.length < 4; q++) makeObs(rnd(110, H * .62));
  startWave(DEBUG && Q.has('wave') ? +Q.get('wave') : (snap ? snap.wave : 1));
  if (DEBUG && Q.has('weapon')) { P.wep = Q.get('weapon'); P.wt = 999; }
  if (DEBUG && Q.has('spawn')) setTimeout(() => { wv.toSpawn = 0; wv.spawnT = 999; zs.length = 0; Q.get('spawn').split(',').forEach((t, i) => { if (ZT[t]) { spawnZ(t, 50 + (i % 4) * 90, 150 + Math.floor(i / 4) * 110); const q = zs[zs.length - 1]; if (Q.has('still')) { q.spd = 0; q.atk = 99; } } }); }, +(Q.get('spd') || 0));
  state = 'play';
}
async function beginRun(useSnap) {
  if (mode === 'user') {
    state = 'loading';
    try {
      const j = await api('run/start', { fresh: !useSnap });
      if (!useSnap) save.snap = null;
      newRun(useSnap && save.snap ? Object.assign({}, save.snap, { wave: j.startWave }) : null);
    } catch (e) { state = 'menu'; if (e.status === 401) authLost(); else toast(T('syncFail')); }
  } else {
    if (!useSnap) save.snap = null;
    newRun(useSnap ? save.snap : null);
  }
}
let chain = Promise.resolve();
function commit(final, snap) {
  if (mode !== 'user') {
    if (final) { save.runs++; if (wv.n > save.best) save.best = wv.n; if (G.score > save.bestScore) save.bestScore = G.score; }
    if (snap !== undefined) save.snap = snap;
    persistGuest(); return Promise.resolve();
  }
  const body = { earned: pend.e, kills: pend.k, wave: wv.n, score: G.score, final: !!final };
  if (snap !== undefined) body.snap = snap;
  const sE = pend.e, sK = pend.k; pend.e = 0; pend.k = 0; inflightE += sE;
  chain = chain.then(() => api('run', body, true)).then(j => { applyUser(j.user); netOk = true; })
    .catch(e => { pend.e += sE; pend.k += sK; netOk = false; if (e.status === 401) authLost(); else if (e.status !== 409) toast(T('syncFail')); })
    .then(() => { inflightE -= sE; });
  return chain;
}
const RANKS = [
  { w: 1, en: 'Recruit', ar: 'مجنّد', c: '#9aa7b0' }, { w: 11, en: 'Scout', ar: 'مستكشف', c: '#6ad06a' }, { w: 21, en: 'Survivor', ar: 'ناجي', c: '#4fc3f7' },
  { w: 31, en: 'Fighter', ar: 'مقاتل', c: '#ffd54a' }, { w: 41, en: 'Hunter', ar: 'صيّاد', c: '#ff9a3a' }, { w: 51, en: 'Veteran', ar: 'محارب قديم', c: '#ff6a5a' },
  { w: 66, en: 'Elite', ar: 'نخبة', c: '#c070ff' }, { w: 81, en: 'Commander', ar: 'قائد', c: '#ff4fa0' }, { w: 101, en: 'Slayer', ar: 'قاتل الزومبي', c: '#ff3030' }, { w: 131, en: 'Legend', ar: 'أسطورة', c: '#fff06a' }];
const rankIdx = (n) => { let r = 0; for (let i = 0; i < RANKS.length; i++) if (n >= RANKS[i].w) r = i; return r; };
const rankName = (i) => isAr() ? RANKS[i].ar : RANKS[i].en;
function rankBadge(x, y, i, sz) {
  const c = RANKS[i].c; ctx.save(); ctx.translate(x, y); ctx.fillStyle = 'rgba(0,0,0,.55)'; ctx.beginPath(); ctx.moveTo(0, -sz - 2); ctx.lineTo(sz + 2, -sz * .45); ctx.lineTo(sz + 2, sz * .35); ctx.lineTo(0, sz + 2); ctx.lineTo(-sz - 2, sz * .35); ctx.lineTo(-sz - 2, -sz * .45); ctx.closePath(); ctx.fill();
  ctx.fillStyle = c; ctx.beginPath(); ctx.moveTo(0, -sz); ctx.lineTo(sz, -sz * .42); ctx.lineTo(sz, sz * .32); ctx.lineTo(0, sz); ctx.lineTo(-sz, sz * .32); ctx.lineTo(-sz, -sz * .42); ctx.closePath(); ctx.fill();
  ctx.strokeStyle = 'rgba(0,0,0,.45)'; ctx.lineWidth = 1.5; ctx.stroke(); ctx.restore();
  const n = i % 5 + 1; ctx.strokeStyle = 'rgba(20,20,20,.85)'; ctx.lineWidth = Math.max(1.5, sz * .13); ctx.lineCap = 'round';
  for (let k = 0; k < n; k++) { const yy = y + sz * .35 - k * sz * .3 - (n - 1) * sz * -.0 ; ctx.beginPath(); ctx.moveTo(x - sz * .5, yy); ctx.lineTo(x, yy - sz * .3); ctx.lineTo(x + sz * .5, yy); ctx.stroke(); }
  if (i >= 5) star(x, y - sz * .55, sz * .22, 'rgba(20,20,20,.85)');
}
function startWave(n) {
  const mod = (n >= 3 && n % 5 !== 0 && Math.random() < .4) ? (Math.random() < .5 ? 'horde' : 'fast') : null;
  wv = { n, toSpawn: Math.round((10 + n * 5) * (mod === 'horde' ? 1.45 : 1)), spawnT: .8, interval: Math.max(.22, .85 - .03 * n) * (mod === 'horde' ? .8 : 1), boss: n % 5 === 0, bossT: 1.5, state: 'banner', timer: 2.2, bonus: 0, mod, zspd: (1 + Math.min(.45, n * .014)) * (mod === 'fast' ? 1.3 : 1) };
  if (wv.boss) wv.toSpawn = Math.round(wv.toSpawn * .5);
  wv.rankUp = n > 1 && rankIdx(n) > rankIdx(n - 1); wv.total = wv.toSpawn + (wv.boss ? 1 : 0); const nb = biomeOf(n); if (nb !== curBiome) { wv.fade = 1.2; curBiome = nb; } getBiome(nb);
  commit(false, snapNow());
  SFX.wave();
}
function spawnZ(type, sx, sy) {
  const n = wv.n, t = ZT[type]; let hp, spd, dmg;
  if (type === 'walker') { hp = 32 + n * 7; spd = rnd(38, 54); dmg = 11; }
  else if (type === 'runner') { hp = 22 + n * 4.5; spd = rnd(95, 120); dmg = 9; }
  else if (type === 'crawler') { hp = 14 + n * 2.5; spd = rnd(88, 112); dmg = 7; }
  else if (type === 'spitter') { hp = 40 + n * 6; spd = rnd(40, 52); dmg = 10; }
  else if (type === 'brute') { hp = 170 + n * 30; spd = rnd(30, 38); dmg = 22; }
  else if (type === 'bloater') { hp = 80 + n * 9; spd = rnd(42, 52); dmg = 11; }
  else if (type === 'screamer') { hp = 28 + n * 4; spd = rnd(58, 72); dmg = 6; }
  else if (type === 'armored') { hp = 90 + n * 12; spd = rnd(30, 38); dmg = 17; }
  else if (type === 'leaper') { hp = 24 + n * 3.5; spd = rnd(60, 76); dmg = 10; }
  else if (type === 'necro') { hp = 70 + n * 9; spd = rnd(34, 42); dmg = 8; }
  else if (type === 'frost') { hp = 50 + n * 6; spd = rnd(42, 54); dmg = 8; }
  else if (type === 'charger') { hp = 130 + n * 20; spd = rnd(32, 38); dmg = 24; }
  else if (type === 'splitter') { hp = 70 + n * 8; spd = rnd(40, 50); dmg = 12; }
  else { hp = 1300 + n * 190; spd = 28; dmg = 32; }
  let x, y;
  if (sx != null) { x = sx; y = sy; }
  else if (type === 'boss') { x = W / 2; y = -50; }
  else if (n >= 2 && Math.random() < .28) { x = Math.random() < .5 ? t.r + 4 : W - t.r - 4; y = rnd(10, 150); }
  else { x = rnd(22, W - 22); y = -24; }
  const zn = { type, x, y, hp, mhp: hp, spd, dmg, r: t.r, flash: 0, atk: 0, ph: Math.random() * 6.28, sp: type === 'boss' ? 0 : rnd(1, 2.4), fan: 3, v: Math.floor(Math.random() * 3), ph0: Math.random() * 6, fa: Math.PI / 2 };
  if (type === 'armored') { zn.armor = 60 + n * 8; zn.marm = zn.armor; } if (type === 'leaper') zn.lc = rnd(1, 2); if (type === 'charger') zn.cc = rnd(2, 3.5); if (type === 'screamer') zn.scT = rnd(2, 4); if (type === 'necro') zn.sp = rnd(3, 5);
  zs.push(zn);
}
function specialMove(z, dx, dy, d, ta, sf, dt) {
  const t = z.type;
  if (t === 'screamer') {
    z.scT -= dt; if (z.scT <= 0 && z.y > 10 && zs.length > 1) { z.scT = rnd(4.5, 6); z.scr = .6; SFX.groan(); parts.push({ x: z.x, y: z.y, vx: 0, vy: 0, t: .6, t0: .6, ring: 190, col: '#e0d0ff', r: 0 }); for (const o of zs) if (o !== z && o.type !== 'boss' && Math.hypot(o.x - z.x, o.y - z.y) < 190) o.haste = 3.2; shake = Math.max(shake, 2.5); }
    if (z.scr > 0) z.scr -= dt; return false;
  }
  if (t === 'leaper') {
    if (z.lj) { z.x = clamp(z.x + z.lj.dx * 620 * dt, 10, W - 10); z.y += z.lj.dy * 620 * dt; z.lj.t -= dt; if (!z.lj.hit && d < z.r + 16) { z.lj.hit = 1; hurtPlayer(z.dmg + 8); } if (z.lj.t <= 0) z.lj = null; return true; }
    z.lc -= dt; if (z.lw > 0) { z.lw -= dt; if (z.lw <= 0) z.lj = { dx: dx / d, dy: dy / d, t: .34 }; return true; }
    if (z.lc <= 0 && d < 210 && d > 70 && z.y > 20) { z.lw = .5; z.lc = 2.8; return true; }
    return false;
  }
  if (t === 'charger') {
    if (z.chg) { z.x = clamp(z.x + z.chg.dx * 440 * dt, 10, W - 10); z.y += z.chg.dy * 440 * dt; z.chg.t -= dt; if (!z.chg.hit && d < z.r + 14) { z.chg.hit = 1; hurtPlayer(z.dmg); shake = Math.max(shake, 8); } if (z.chg.t <= 0 || z.y > H + 30) z.chg = null; return true; }
    z.cc -= dt; if (z.cw > 0) { z.cw -= dt; z.fa = ta; if (z.cw <= 0) z.chg = { dx: dx / d, dy: dy / d, t: 1 }; return true; }
    if (z.cc <= 0 && d < 400 && d > 130 && z.y > 20) { z.cw = .8; z.cc = 4.2; return true; }
    return false;
  }
  if (t === 'necro') {
    z.sp -= dt; if (z.sp <= 0 && z.y > 10 && zs.length < 60) { z.sp = rnd(5, 6.5); z.sm = .5; for (let k = 0; k < 2; k++) { const hp = 26 + wv.n * 4; zs.push({ type: 'walker', x: clamp(z.x + (k ? 22 : -22), 12, W - 12), y: z.y + 10, hp, mhp: hp, spd: rnd(50, 66), dmg: 9, r: 13, flash: 0, atk: 0, ph: 0, sp: 1, fan: 3, v: Math.floor(Math.random() * 3), ph0: Math.random() * 6, fa: Math.PI / 2 }); } for (let k = 0; k < 14; k++) parts.push({ x: z.x + rnd(-14, 14), y: z.y + rnd(-10, 10), vx: rnd(-30, 30), vy: rnd(-70, -20), t: .6, k: 'spark', col: '#c070ff', r: 2 }); }
    if (z.sm > 0) z.sm -= dt;
    if (d > 230) { z.x += dx / d * z.spd * sf * dt; z.y += dy / d * z.spd * sf * dt; } else if (d < 170) { z.x -= dx / d * z.spd * .7 * dt; z.y -= dy / d * z.spd * .7 * dt; } else z.x += Math.sin(z.ph * .5) * 18 * dt;
    if (d < z.r + 14) { z.atk -= dt; if (z.atk <= 0) { z.atk = .8; hurtPlayer(z.dmg); } }
    z.x = clamp(z.x, 10, W - 10); return true;
  }
  return false;
}
function pickType() {
  const n = wv.n, w = [['walker', Math.max(18, 44 - n * 2)]]; if (n >= 2) w.push(['runner', 18]); if (n >= 3) w.push(['crawler', 14]); if (n >= 4) w.push(['spitter', 11]); if (n >= 5) w.push(['brute', 8 + Math.min(8, n)]); if (n >= 7) w.push(['bloater', 9]); if (n >= 6) w.push(['screamer', 7]); if (n >= 8) w.push(['leaper', 8]); if (n >= 10) w.push(['frost', 8]); if (n >= 12) w.push(['splitter', 8]); if (n >= 14) w.push(['armored', 8]); if (n >= 16) w.push(['charger', 7]); if (n >= 18) w.push(['necro', 6]);
  let tot = 0; for (const a of w) tot += a[1]; let r = Math.random() * tot; for (const a of w) { r -= a[1]; if (r <= 0) return a[0]; } return 'walker';
}
function pushOut(e, rad, o) {
  const hx = o.w / 2, hy = o.h / 2, nx = clamp(e.x, o.x - hx, o.x + hx), ny = clamp(e.y, o.y - hy, o.y + hy), dx = e.x - nx, dy = e.y - ny, d2 = dx * dx + dy * dy; if (d2 >= rad * rad) return 0;
  if (d2 < .0001) { const px = hx - Math.abs(e.x - o.x), py = hy - Math.abs(e.y - o.y); if (px < py) { e.x += (e.x < o.x ? -1 : 1) * (px + rad); return 1; } e.y += (e.y < o.y ? -1 : 1) * (py + rad); return 2; }
  const d = Math.sqrt(d2); e.x += dx / d * (rad - d); e.y += dy / d * (rad - d); return Math.abs(dy) > Math.abs(dx) ? 2 : 1;
}
const inRect = (x, y, o, pad) => Math.abs(x - o.x) < o.w / 2 + (pad || 0) && Math.abs(y - o.y) < o.h / 2 + (pad || 0);
function slowAt(x, y) { for (const o of obs) if (o.t === 'wire' && inRect(x, y, o, 2)) return .45; return 1; }
const CARCOL = ['#7a2a24', '#2c4a66', '#bdbdb4', '#3a5a3a'];
function makeObs(y, force) {
  const n = wv ? wv.n : 1; let t = Math.random(); t = t < .34 ? 'barrier' : t < .58 ? 'sand' : t < .78 ? 'wire' : (n >= 2 ? 'car' : 'barrier');
  let o;
  if (t === 'barrier') { const hz = Math.random() < .65; o = { t, w: hz ? 84 : 20, h: hz ? 20 : 74, hp: 380 }; }
  else if (t === 'sand') o = { t, w: 60, h: 22, hp: 170 };
  else if (t === 'wire') o = { t, w: 96, h: 28, hp: 9999 };
  else o = { t, w: 46, h: 92, hp: 760, col: CARCOL[Math.floor(Math.random() * 4)] };
  o.mhp = o.hp; o.x = rnd(o.w / 2 + 14, W - o.w / 2 - 14); o.y = y; o.hit = 0; o.seed = Math.random() * 100;
  for (const q of obs) if (Math.abs(q.x - o.x) < (q.w + o.w) / 2 + 40 && Math.abs(q.y - o.y) < (q.h + o.h) / 2 + 60) return null;
  if (P && Math.abs(o.x - P.x) < o.w / 2 + 30 && Math.abs(o.y - P.y) < o.h / 2 + 30) return null;
  obs.push(o); return o;
}
function breakObs(o) {
  const col = o.t === 'sand' ? '#b7a070' : o.t === 'car' ? '#6a4a40' : '#8a8d90';
  for (let i = 0; i < 12; i++) { const a = Math.random() * 6.28, sp = rnd(30, 150); parts.push({ x: o.x + rnd(-o.w / 2, o.w / 2), y: o.y + rnd(-o.h / 2, o.h / 2), vx: Math.cos(a) * sp, vy: Math.sin(a) * sp, t: rnd(.5, 1), k: 'gib', rot: Math.random() * 6, col, r: rnd(2, 4.5) }); }
  for (let i = 0; i < 5; i++) parts.push({ x: o.x + rnd(-o.w / 3, o.w / 3), y: o.y + rnd(-o.h / 3, o.h / 3), vx: rnd(-15, 15), vy: rnd(-15, 15), t: 1, t0: 1, k: 'smoke', col: '#666', r: 7, al: .4 });
  shake = Math.max(shake, 3);
}
function fireSpit(z, ang, spd, dmg, fr) { eb.push({ x: z.x + Math.cos(ang) * z.r, y: z.y + Math.sin(ang) * z.r, vx: Math.cos(ang) * spd, vy: Math.sin(ang) * spd, dmg, life: 4, fr: fr ? 1 : 0 }); }
/* ---------- logic ---------- */
const dmgMul = () => (1 + .12*lvl('dmg')) * (1 + .12*wlv(P.wep)) * (1 + wv.n*.035) * (1 + .2*P.wlvl) * (1 + .15*perk('dmg')) * (P.focus > 0 ? 1.8 : 1) * (P.ch === 'marksman' ? 1.08 : 1);
const rateMul = () => (P.focus > 0 ? .75 : 1) / ((1 + .07*lvl('rate')) * (1 + .12*perk('rate')));
const addText = (x, y, s, col) => { texts.push({ x, y, s, col, t: .7 }); if (texts.length > 40) texts.shift(); };
function addBlood(x, y, n, col, big) {
  const gc = col || '#a01818';
  for (let i = 0; i < n; i++) { const a = Math.random()*6.28, sp = rnd(30, big?260:150); parts.push({ x, y, vx: Math.cos(a)*sp, vy: Math.sin(a)*sp, t: rnd(.25,.6), col: gc, r: rnd(1.2, big?3.5:2.5) }); }
  if (big) for (let i = 0; i < 4; i++) { const a = Math.random()*6.28, sp = rnd(60,190); parts.push({ x, y, vx: Math.cos(a)*sp, vy: Math.sin(a)*sp, t: rnd(.5,.9), k:'gib', rot: Math.random()*6, col: col ? '#5a7a22' : '#6a1010', r: rnd(2,4) }); }
  if (parts.length > 320) parts.splice(0, parts.length - 320);
  const m = big ? 6 : 2; if (Math.random() < (big ? 1 : .35)) { const b = []; for (let i = 0; i < m; i++) b.push([rnd(-9,9), rnd(-9,9), rnd(1.5, big?6:3.5)]); decals.push({ x, y, b, col: col ? 'rgba(80,120,30,.55)' : 'rgba(110,10,10,.55)' }); if (decals.length > 90) decals.shift(); }
}
function nearest() { let best = null, bd = 1e9; for (const z of zs) { if (z.y < -8 || z.y > H + 8) continue; const d = (z.x-P.x)**2 + (z.y-P.y)**2; if (d < bd) { bd = d; best = z; } } return best; }
function shoot() {
  const w = WEAPONS[P.wep], t = nearest(); let ang = -Math.PI/2; if (t) ang = Math.atan2(t.y - (P.y-4), t.x - P.x);
  P.ang = ang; P.flash = .07; P.rec = 1; { const sd = P.x + Math.cos(ang+1.57)*8, sy = P.y + Math.sin(ang+1.57)*8; if (P.wep !== 'laser' && P.wep !== 'rocket' && Math.random() < .6) parts.push({ x: sd, y: sy, vx: Math.cos(ang+1.57)*rnd(60,110) + rnd(-20,20), vy: Math.sin(ang+1.57)*rnd(60,110) - 20, t: .5, k:'casing', rot: Math.random()*6, col:'#e0b84a', r: 1 }); } const dm = dmgMul();
  const wl = wlv(P.wep), pk = wl >= 5, nn = w.n + (pk && P.wep === 'shotgun' ? 2 : 0), spr = w.spread * (pk && P.wep === 'smg' ? .6 : 1), prc = w.pierce + perk('pierce') + (P.focus > 0 ? 2 : 0) + (pk && P.wep === 'pistol' ? 1 : pk && P.wep === 'rifle' ? 2 : pk && P.wep === 'revolver' ? 1 : pk && P.wep === 'sniper' ? 3 : 0), rad = w.r + (pk && P.wep === 'laser' ? 1.2 : 0), aoe = (w.aoe || 0) * (pk ? 1.3 : 1);
  for (let i = 0; i < nn; i++) { const a = ang + (Math.random()-.5)*spr*2; bs.push({ x: P.x+Math.cos(ang)*20, y: P.y-4+Math.sin(ang)*20, vx: Math.cos(a)*w.spd, vy: Math.sin(a)*w.spd, dmg: w.dmg*dm, pierce: prc, life: w.life, col: (!aoe && skinDef('w').tr) || w.col, sk: (!aoe && skinDef('w').fx) ? skinDef('w') : null, r: rad, aoe, hit: [], burn: w.burn ? w.burn * (pk ? 1.5 : 1) : 0, chain: w.chain ? w.chain + (pk ? 2 : 0) : 0 }); }
  { const sd = skinDef('w'); if (sd.fx) { const mx = P.x + Math.cos(ang) * 22, my = P.y - 4 + Math.sin(ang) * 22, cs = [sd.c2, sd.c3, sd.c1]; for (let i = 0; i < 4 && parts.length < 240; i++) parts.push({ x: mx, y: my, vx: Math.cos(ang + rnd(-.7, .7)) * rnd(40, 120), vy: Math.sin(ang + rnd(-.7, .7)) * rnd(40, 120) - 20, t: .35, t0: .35, k: i < 2 ? 'fire' : 'spark', col: cs[i % 3], r: i < 2 ? rnd(5, 9) : 1.6 }); } }
  SFX.shoot(P.wep); P.cd = wRate(P.wep, wl) * rateMul();
}
function chainHit(z0, b) {
  let cur = z0; const done = [z0];
  for (let k = 0; k < b.chain; k++) {
    let best = null, bd = 130 * 130; for (const q of zs) { if (q.hp <= 0 || done.indexOf(q) >= 0) continue; const d = (q.x - cur.x) ** 2 + (q.y - cur.y) ** 2; if (d < bd) { bd = d; best = q; } }
    if (!best) break; const n = 5; for (let i = 0; i <= n; i++) { const f = i / n; parts.push({ x: cur.x + (best.x - cur.x) * f + rnd(-4, 4), y: cur.y + (best.y - cur.y) * f + rnd(-4, 4), vx: 0, vy: 0, t: .14, k: 'spark', col: '#bfe4ff', r: 2 }); }
    damageZ(best, b.dmg * .6, true); done.push(best); cur = best;
  }
}
function explode(x, y, r, dmg, hurtP) {
  if (!hurtP && P && P.ch === 'pyro') dmg *= 1.2;
  shake = Math.max(shake, 6); SFX.boom();
  parts.push({ x, y, vx:0, vy:0, t:.45, t0:.45, ring:r, col:'#ffb300', r:0 });
  for (let i = 0; i < 12; i++) { const a = Math.random()*6.28, sp = rnd(20,110); parts.push({ x, y, vx: Math.cos(a)*sp, vy: Math.sin(a)*sp, t: rnd(.35,.7), t0: .7, k:'fire', col: Math.random()<.5?'#ff8a1a':'#ffd03a', r: rnd(6,12) }); }
  for (let i = 0; i < 8; i++) { const a = Math.random()*6.28, sp = rnd(10,70); parts.push({ x, y, vx: Math.cos(a)*sp, vy: Math.sin(a)*sp - 10, t: rnd(.7,1.2), t0: 1.2, k:'smoke', col: '#3a3a3a', r: rnd(8,14), al: .5 }); }
  for (let i = 0; i < 14; i++) { const a = Math.random()*6.28, sp = rnd(80,300); parts.push({ x, y, vx: Math.cos(a)*sp, vy: Math.sin(a)*sp, t: rnd(.2,.5), k:'spark', col: '#ffe08a', r: 1.6 }); }
  decals.push({ x, y, kind:'scorch', r: r*.8 }); if (decals.length > 90) decals.shift();
  for (const z of zs.slice()) { if (z.hp <= 0) continue; const d = Math.hypot(z.x-x, z.y-y); if (d < r + z.r) damageZ(z, dmg*(1 - d/(r+z.r)*.5), true); }
  if (hurtP && Math.hypot(P.x-x, P.y-y) < r) hurtPlayer(18);
}
function damageZ(z, d, quiet) {
  if (z.hp <= 0) return; let crit = false; if (Math.random() < .08 + .06 * perk('crit')) { d *= 2; crit = true; if (!quiet) SFX.crit(); }
  if (z.armor > 0) { const ab = d * .7; if (z.armor >= ab) { z.armor -= ab; d -= ab; } else { d -= z.armor; z.armor = 0; addText(z.x, z.y - z.r, T('armorBreak'), '#cfd8e0'); } for (let k = 0; k < 3; k++) parts.push({ x: z.x, y: z.y, vx: rnd(-120, 120), vy: rnd(-120, 120), t: .2, k: 'spark', col: '#dfe8f0', r: 1.4 }); }
  z.hp -= d; z.flash = .08; z.y -= z.type==='boss' ? .5 : 2.5; if (!quiet) SFX.hit();
  if (crit || d > 45) addText(z.x, z.y - z.r, String(Math.round(d)), crit ? '#ffe082' : '#fff');
  addBlood(z.x, z.y, 2, z.type==='bloater' ? '#9acd32' : null, false);
  if (z.hp <= 0) killZ(z);
}
function gain(c, k) { G.earned += c; if (mode === 'user') { pend.e += c; pend.k += k; } else { save.coins += c; save.kills += k; } G.kills += k; }
function killZ(z) {
  const i = zs.indexOf(z); if (i >= 0) zs.splice(i, 1); const t = ZT[z.type];
  G.score += t.pts; gain(Math.max(1, Math.round(t.coin * (1 + .1*lvl('coin') + .15*perk('coin')))), 1); streakKill();
  addBlood(z.x, z.y, z.type==='boss' ? 40 : 10, z.type==='bloater' ? '#9acd32' : null, true); SFX.die(); SFX.coin();
  if (z.type === 'bloater') explode(z.x, z.y, 64, 70 + wv.n*5, true);
  if (z.type === 'splitter') { for (let k = 0; k < 3; k++) spawnZ('crawler', clamp(z.x + (k - 1) * 18, 12, W - 12), z.y + rnd(-6, 6)); for (let k = 0; k < 8; k++) parts.push({ x: z.x, y: z.y, vx: rnd(-90, 90), vy: rnd(-90, 90), t: .5, k: 'gib', rot: Math.random() * 6, col: '#8a9a2a', r: rnd(2, 4) }); }
  if (z.type === 'boss') { for (let k = 0; k < 3; k++) dropAt(z.x + rnd(-30,30), z.y, 'weapon'); dropAt(z.x, z.y, 'heal'); shake = 14; slowT = 1.3; parts.push({ x: z.x, y: z.y, vx:0, vy:0, t:.8, t0:.8, ring:220, col:'#ff5a3a', r:0 }); }
  else { const r = Math.random(); if (r < .09) dropAt(z.x, z.y, 'weapon'); else if (r < .14) dropAt(z.x, z.y, 'heal'); else if (r < .15) dropAt(z.x, z.y, 'nuke'); }
}
function dropAt(x, y, kind) { const d = { x: clamp(x,20,W-20), y, kind, life: 11, ph: Math.random()*6 }; if (kind === 'weapon') { const p = dropPool(wv.n); d.w = p[Math.floor(Math.random()*p.length)]; } ds.push(d); }
function hurtPlayer(d) { if (P.inv > 0) return; P.hp -= d * (1 - .05*lvl('armor')); P.hurt = .25; shake = Math.max(shake, 5); SFX.hurt(); if (P.hp <= 0 && state === 'play') gameOver(); }
function pickup(d) {
  SFX.pick(); parts.push({ x: d.x, y: d.y, vx:0, vy:0, t:.4, t0:.4, k:'pring', col: dropColor(d), r:0 });
  if (d.kind === 'heal') { P.hp = Math.min(P.maxhp, P.hp + 35); addText(P.x, P.y-30, T('health'), '#66ff88'); }
  else if (d.kind === 'nuke') { addText(P.x, P.y-30, T('nuke'), '#ffe082'); shake = 16; SFX.boom(); parts.push({ x: W/2, y: H/2, vx:0, vy:0, t:.6, t0:.6, ring:400, col:'#fff176', r:0 }); for (const z of zs.slice()) damageZ(z, z.type==='boss' ? 300 + wv.n*10 : 9999, true); }
  else { const maxT = 18 + 3*lvl('time'); const nm = T('w_' + d.w); if (P.wep === d.w) { P.wt = maxT; P.wlvl = Math.min(4, P.wlvl+1); addText(P.x, P.y-30, nm + ' LV' + (P.wlvl+1), WEAPONS[d.w].col); } else { P.wep = d.w; P.wt = maxT; P.wlvl = 0; addText(P.x, P.y-30, nm + '!', WEAPONS[d.w].col); } }
}
function gameOver() {
  state = 'over'; SFX.over();
  const ck = Math.max(1, Math.floor((wv.n - 1) / 5) * 5 + 1);
  G.reached = wv.n; G.ck = ck; G.bestScoreRun = G.score > save.bestScore;
  commit(true, ck > 1 ? { wave: ck, hp: null, score: 0 } : null);
}
function update(dt) {
  sndCount = 0; G.t += dt; scroll += dt * 40; stepAbilities(dt);
  for (let i = decals.length - 1; i >= 0; i--) { decals[i].y += dt * 40; if (decals[i].y > H + 60) decals.splice(i, 1); }
  if (wv.fade > 0) wv.fade -= dt; if (P.rec > 0) P.rec = Math.max(0, P.rec - dt * 9);
  if (P.flash > 0) P.flash -= dt; if (P.hurt > 0) P.hurt -= dt; if (shake > 0) shake = Math.max(0, shake - dt * 30);
  for (let i = obs.length - 1; i >= 0; i--) { const o = obs[i]; o.y += dt * 40; if (o.hit > 0) o.hit -= dt; if (o.hp <= 0) { breakObs(o); obs.splice(i, 1); } else if (o.y - o.h / 2 > H + 20) obs.splice(i, 1); }
  obsT -= dt; if (obsT <= 0) { obsT = rnd(3.2, 6); if (obs.length < 7) makeObs(-60); }
  if (wv.state === 'banner') { wv.timer -= dt; if (wv.timer <= 0) wv.state = 'fight'; }
  else if (wv.state === 'fight') {
    wv.spawnT -= dt;
    if (wv.toSpawn > 0 && wv.spawnT <= 0 && zs.length < 70) {
      const k = wv.n >= 8 && Math.random() < .35 ? 2 : 1;
      for (let i = 0; i < k && wv.toSpawn > 0; i++) { const ty = pickType(); if (ty === 'crawler') { const bx = rnd(40, W - 40), by = -20; for (let q = 0; q < 4 && wv.toSpawn > 0; q++) { spawnZ('crawler', bx + (q - 1.5) * 16, by - (q % 2) * 12); wv.toSpawn--; } } else { spawnZ(ty); wv.toSpawn--; } }
      wv.spawnT = wv.interval;
    }
    if (wv.boss) { wv.bossT -= dt; if (wv.bossT <= 0) { wv.boss = false; spawnZ('boss'); addText(W / 2, 60, T('boss'), '#ff5252'); shake = 8; SFX.boss(); } }
    if (wv.toSpawn <= 0 && !wv.boss && zs.length === 0) {
      wv.state = 'clear'; wv.timer = 2.4; const bonus = 10 + wv.n * 3; wv.bonus = bonus; G.score += wv.n * 50;
      G.earned += bonus; if (mode === 'user') pend.e += bonus; else save.coins += bonus;
      dropAt(W / 2 + rnd(-60, 60), 90, 'weapon'); if (P.hp < P.maxhp * .6) dropAt(W / 2 + rnd(-60, 60), 70, 'heal');
    }
  } else if (wv.state === 'clear') { wv.timer -= dt; if (wv.timer <= 0) openPerks(); }
  if (bot) {
    let fx = 0, fy = 0, near = 1e9;
    for (const z of zs) { const dx = P.x - z.x, dy = P.y - z.y, d = Math.hypot(dx, dy) || 1; if (d < near) near = d; const R = z.type === 'boss' ? 230 : z.type === 'spitter' ? 120 : 175; if (d < R) { const w = Math.pow(1 - d / R, 1.5) * (z.type === 'brute' || z.type === 'boss' ? 1.5 : 1); fx += dx / d * w * 3; fy += dy / d * w * 3; } }
    for (const q of eb) { const dx = P.x - q.x, dy = P.y - q.y, d = Math.hypot(dx, dy) || 1; if (d < 70) { fx += -dy / d * 1.5; fy += dx / d * 1.5; } }
    if (P.x < 50) fx += (50 - P.x) * .06; if (P.x > W - 50) fx -= (P.x - (W - 50)) * .06; if (P.y < 140) fy += (140 - P.y) * .06; if (P.y > H - 80) fy -= (P.y - (H - 80)) * .06;
    fy += (H * .66 - P.y) * .006;
    if (ds.length && near > 85) { let dd = ds[0], bd = 1e9; for (const d of ds) { const q = Math.hypot(d.x - P.x, d.y - P.y); if (q < bd) { bd = q; dd = d; } } fx += (dd.x - P.x) / (bd || 1) * 1.1; fy += (dd.y - P.y) / (bd || 1) * 1.1; }
    if (P.acd <= 0) { let nn = 0; for (const z of zs) if (Math.hypot(z.x - P.x, z.y - P.y) < 115) nn += z.type === 'boss' ? 3 : 1; if (nn >= 3) { const m0 = Math.hypot(fx, fy); if (m0 > .12) { P.tx = clamp(P.x + fx / m0 * 90, 18, W - 18); P.ty = clamp(P.y + fy / m0 * 90, 100, H - 62); } useAbility(); } }
    const m = Math.hypot(fx, fy); if (m > .12) { P.tx = clamp(P.x + fx / m * 90, 18, W - 18); P.ty = clamp(P.y + fy / m * 90, 100, H - 62); } else { P.tx = P.x; P.ty = P.y; }
  }
  if (kb.l || kb.r || kb.u || kb.d) { P.tx = clamp(P.x + ((kb.r ? 1 : 0) - (kb.l ? 1 : 0)) * 900 * dt, 18, W - 18); P.ty = clamp(P.y + ((kb.d ? 1 : 0) - (kb.u ? 1 : 0)) * 900 * dt, 100, H - 62); }
  { const ox = P.x, oy = P.y, sp = 330 * (P.ch === 'ranger' ? 1.08 : P.ch === 'ghost' ? 1.1 : 1) * (P.phase > 0 ? 1.4 : 1) * (P.slow > 0 ? .55 : 1) * (1 + .08 * perk('spd')) * slowAt(P.x, P.y) * dt, dx = P.tx - P.x, dy = P.ty - P.y, dd = Math.hypot(dx, dy) || 1, st = P.dash ? 0 : Math.min(dd, sp);
    P.x = clamp(P.x + dx / dd * st, 18, W - 18); P.y = clamp(P.y + dy / dd * st, 100, H - 62);
    for (const o of obs) if (o.t !== 'wire') pushOut(P, 11, o);
    P.x = clamp(P.x, 18, W - 18); P.y = clamp(P.y, 100, H - 62);
    P.vx = (P.x - ox) / Math.max(dt, .001); P.vy = (P.y - oy) / Math.max(dt, .001); { const vm = Math.hypot(P.vx, P.vy); if (vm > 20) P.ld = { x: P.vx / vm, y: P.vy / vm }; } P.wp = (P.wp || 0) + Math.hypot(P.vx, P.vy) * dt * .12 + dt * 2; }
  if (P.wep !== 'pistol') { P.wt -= dt; if (P.wt <= 0) { P.wep = 'pistol'; P.wlvl = 0; addText(P.x, P.y - 30, T('w_pistol'), '#ffd54a'); } }
  P.cd -= dt; if (P.cd <= 0 && zs.length > 0 && wv.state !== 'banner') shoot(); else if (P.cd <= 0) P.cd = 0;
  for (let i = bs.length - 1; i >= 0; i--) {
    const b = bs[i]; if (b.aoe && Math.random() < .6) parts.push({ x: b.x - b.vx * .012, y: b.y - b.vy * .012, vx: rnd(-10, 10), vy: rnd(-10, 10), t: .5, t0: .5, k: 'smoke', col: '#555', r: 3, al: .4 });
    if (b.sk && parts.length < 230 && Math.random() < .75) parts.push({ x: b.x, y: b.y, vx: rnd(-14, 14) - b.vx * .06, vy: rnd(-14, 14) - b.vy * .06, t: .32, t0: .32, k: Math.random() < .25 ? 'spark' : 'fire', col: [b.sk.c2, b.sk.c3, b.sk.c1][(Math.random() * 3) | 0], r: Math.random() < .25 ? 1.5 : rnd(3, 6) });
    b.x += b.vx * dt; b.y += b.vy * dt; b.life -= dt; if (b.burn && Math.random() < .7) parts.push({ x: b.x, y: b.y, vx: rnd(-25, 25), vy: rnd(-25, 25), t: .28, t0: .28, k: 'fire', col: Math.random() < .5 ? '#ff8a1a' : '#ffd03a', r: rnd(4, 8) });
    let dead = b.life <= 0 || b.y < -20 || b.x < -20 || b.x > W + 20 || b.y > H + 20;
    if (!dead) for (const o of obs) if (o.t !== 'wire' && inRect(b.x, b.y, o, 0)) { o.hp -= b.dmg * .35; o.hit = .1; parts.push({ x: b.x, y: b.y, vx: rnd(-80, 80), vy: rnd(-80, 80), t: .25, k: 'spark', col: '#ffe08a', r: 1.4 }); if (b.aoe) explode(b.x, b.y, b.aoe, b.dmg, false); dead = true; break; }
    if (!dead) for (const z of zs) { if (z.hp <= 0 || b.hit.indexOf(z) >= 0) continue; const rr2 = z.r + b.r; if ((z.x - b.x) ** 2 + (z.y - b.y) ** 2 < rr2 * rr2) { if (b.aoe) { explode(b.x, b.y, b.aoe, b.dmg, false); dead = true; break; } hitFx(b, z); damageZ(z, b.dmg); b.hit.push(z); if (b.burn && z.hp > 0) { z.burn = b.burn; z.bdps = Math.max(z.bdps || 0, b.dmg * 1.5); } if (b.chain) chainHit(z, b); if (b.pierce <= 0) { dead = true; break; } b.pierce--; } }
    if (dead) bs.splice(i, 1);
  }
  for (let i = eb.length - 1; i >= 0; i--) {
    const q = eb[i]; q.x += q.vx * dt; q.y += q.vy * dt; q.life -= dt; let dead = q.life <= 0 || q.x < -20 || q.x > W + 20 || q.y < -30 || q.y > H + 20;
    if (!dead) for (const o of obs) if (o.t !== 'wire' && inRect(q.x, q.y, o, 0)) { o.hp -= q.dmg * 1.5; o.hit = .1; dead = true; for (let k = 0; k < 4; k++) parts.push({ x: q.x, y: q.y, vx: rnd(-60, 60), vy: rnd(-60, 60), t: .35, col: '#9aff3a', r: 2 }); break; }
    if (!dead && (q.x - P.x) ** 2 + (q.y - P.y) ** 2 < 14 * 14) { hurtPlayer(q.dmg); if (q.fr) P.slow = 2.2; dead = true; for (let k = 0; k < 6; k++) parts.push({ x: q.x, y: q.y, vx: rnd(-80, 80), vy: rnd(-80, 80), t: .4, col: '#9aff3a', r: 2.4 }); if (state !== 'play') return; }
    if (dead) eb.splice(i, 1);
  }
  for (let i = zs.length - 1; i >= 0; i--) {
    const z = zs[i]; if (!z) continue; if (z.flash > 0) z.flash -= dt; z.ph += dt * (z.spd / 12); if (z.stun > 0) { z.stun -= dt; continue; }
    if (Math.random() < dt * .05 && z.y > 0 && z.y < H) SFX.groan();
    const dx = P.x - z.x, dy = P.y - z.y, d = Math.hypot(dx, dy) || 1, ta = Math.atan2(dy, dx); let da = ta - z.fa; while (da > Math.PI) da -= 6.2832; while (da < -Math.PI) da += 6.2832; z.fa += clamp(da, -5 * dt, 5 * dt);
    const sf = slowAt(z.x, z.y) * wv.zspd * (1 + .22 * Math.sin(z.ph * 2));
    if (z.haste > 0) z.haste -= dt;
    const sf2 = sf * (z.haste > 0 ? 1.5 : 1);
    if (specialMove(z, dx, dy, d, ta, sf2, dt)) { if (state !== 'play') return; }
    else if (z.type === 'spitter' || z.type === 'frost') {
      z.sp -= dt; if (d < 210 && z.sp <= 0 && z.y > 10) { z.sp = rnd(2.2, 3.2); fireSpit(z, ta, z.type === 'frost' ? 130 + wv.n * 2 : 150 + wv.n * 3, z.type === 'frost' ? 8 : 11, z.type === 'frost'); }
      if (d > 190) { z.x += dx / d * z.spd * sf * dt; z.y += dy / d * z.spd * sf * dt; } else if (d < 120) { z.x -= dx / d * z.spd * .6 * dt; z.y -= dy / d * z.spd * .6 * dt; }
      else z.x += Math.sin(z.ph * .5) * 16 * dt;
      if (d < z.r + 14) { z.atk -= dt; if (z.atk <= 0) { z.atk = .7; hurtPlayer(z.dmg); if (state !== 'play') return; } }
    } else if (d < z.r + 14) { z.atk -= dt; if (z.atk <= 0) { z.atk = .7; hurtPlayer(z.dmg); if (state !== 'play') return; } }
    else { const sw = Math.sin(z.ph * .7) * 9; z.x += (dx / d * z.spd * sf2 + (-dy / d) * sw) * dt; z.y += (dy / d * z.spd * sf2 + (dx / d) * sw) * dt; }
    if (z.type === 'boss') {
      z.sp -= dt; if (z.sp <= 0 && zs.length < 70) { z.sp = 3.2; const hp = 34 + wv.n * 5; zs.push({ type: 'walker', x: z.x + rnd(-30, 30), y: z.y + 20, hp, mhp: hp, spd: rnd(55, 75), dmg: 10, r: 13, flash: 0, atk: 0, ph: 0, sp: 1, fan: 3, v: Math.floor(Math.random() * 3), ph0: Math.random() * 6, fa: Math.PI / 2 }); }
      z.fan -= dt; if (z.fan <= 0 && z.y > 0) { z.fan = 4.5; for (let k = -2; k <= 2; k++) fireSpit(z, ta + k * .22, 140, 14); }
    }
    for (const o of obs) if (o.t !== 'wire') { const hit = pushOut(z, z.r * .85, o); if (hit) { o.hp -= 16 * dt; o.hit = Math.max(o.hit, .03); if (hit === 2) z.x += (z.x < o.x ? -1 : 1) * z.spd * 1.2 * dt; else z.y += (z.y < o.y ? -1 : 1) * z.spd * 1.0 * dt; } }
    z.x = clamp(z.x, z.r * .6, W - z.r * .6); if (z.y > H + 40) z.y = H + 40;
  }
  for (let i = 0; i < zs.length; i++) for (let j = i + 1; j < zs.length; j++) { const a = zs[i], b = zs[j], dx = b.x - a.x, dy = b.y - a.y, m = a.r + b.r - 4, d2 = dx * dx + dy * dy; if (d2 < m * m && d2 > .01) { const d = Math.sqrt(d2), p = (m - d) * .5, nx = dx / d, ny = dy / d; if (a.type !== 'boss') { a.x -= nx * p; a.y -= ny * p; } if (b.type !== 'boss') { b.x += nx * p; b.y += ny * p; } } }
  const mag = (26 + 10 * lvl('magnet')) * (P.ch === 'sapper' ? 1.25 : 1) * (1 + .5 * perk('mag'));
  for (let i = ds.length - 1; i >= 0; i--) {
    const d = ds[i]; d.life -= dt; d.ph += dt * 4; d.y += 40 * dt;
    const dist = Math.hypot(d.x - P.x, d.y - (P.y - 8));
    if (lvl('magnet') && dist < mag * 2.2) { d.x += (P.x - d.x) * Math.min(1, dt * 3); d.y += (P.y - 8 - d.y) * Math.min(1, dt * 3); }
    if (dist < mag) { pickup(d); ds.splice(i, 1); continue; } if (d.life <= 0 || d.y > H + 30) ds.splice(i, 1);
  }
  for (let i = parts.length - 1; i >= 0; i--) { const p = parts[i]; p.t -= dt; p.x += p.vx * dt; p.y += p.vy * dt; { const dr = p.k === 'smoke' ? .96 : p.k === 'casing' ? .97 : .92; p.vx *= dr; p.vy *= dr; if (p.k === 'casing') p.vy += 160 * dt; } if (p.t <= 0) parts.splice(i, 1); }
  for (let i = texts.length - 1; i >= 0; i--) { const t = texts[i]; t.t -= dt; t.y -= 30 * dt; if (t.t <= 0) texts.splice(i, 1); }
}

/* ---------- input ---------- */
const kb = { l: false, r: false, u: false, d: false };
const typing = (e) => e.target && (e.target.tagName === 'INPUT' || e.target.tagName === 'TEXTAREA');
window.addEventListener('keydown', e => {
  if (typing(e)) return; ensureAudio();
  if (e.key === 'ArrowLeft' || e.key === 'a' || e.key === 'A') kb.l = true; if (e.key === 'ArrowRight' || e.key === 'd' || e.key === 'D') kb.r = true;
  if (e.key === 'ArrowUp' || e.key === 'w' || e.key === 'W') { kb.u = true; e.preventDefault(); } if (e.key === 'ArrowDown' || e.key === 's' || e.key === 'S') { kb.d = true; e.preventDefault(); }
  if (state === 'perk' && (e.key === '1' || e.key === '2' || e.key === '3') && perkOpts[+e.key - 1] && perkOk()) pickPerk(perkOpts[+e.key - 1][0]);
  if (state === 'play' && (e.key === 'e' || e.key === 'E' || e.key === 'Shift' || e.key === ' ')) { e.preventDefault(); useAbility(); }
  if ((e.key === 'p' || e.key === 'P' || e.key === 'Escape') && (state === 'play' || state === 'pause')) state = state === 'play' ? 'pause' : 'play';
  if ((e.key === 'Enter' || e.key === ' ') && state === 'menu' && mode !== 'loading') { e.preventDefault(); beginRun(!!(save.snap && save.snap.wave > 1)); }
});
window.addEventListener('keyup', e => { if (e.key === 'ArrowUp' || e.key === 'w' || e.key === 'W') kb.u = false; if (e.key === 'ArrowDown' || e.key === 's' || e.key === 'S') kb.d = false; if (e.key === 'ArrowLeft' || e.key === 'a' || e.key === 'A') kb.l = false; if (e.key === 'ArrowRight' || e.key === 'd' || e.key === 'D') kb.r = false; });
window.addEventListener('blur', () => { kb.l = kb.r = kb.u = kb.d = false; if (state === 'play') state = 'pause'; });
let btns = [], drag = null, clipBand = null; const scr = { y: 0, max: 0, d: null };
const pt = (e) => { const r = cv.getBoundingClientRect(); return { x: (e.clientX - r.left) / r.width * W, y: (e.clientY - r.top) / r.height * H }; };
const hitBtn = (p) => { for (let i = btns.length - 1; i >= 0; i--) { const b = btns[i]; if (b.cb && (p.y < b.cb[0] || p.y > b.cb[1])) continue; if (p.x >= b.x && p.x <= b.x + b.w && p.y >= b.y && p.y <= b.y + b.h) return b; } return null; };
cv.addEventListener('pointerdown', e => { e.preventDefault(); ensureAudio(); const p = pt(e); if (state === 'shop') scr.d = { id: e.pointerId, y: p.y, s0: scr.y, moved: false }; { const bb = state === 'play' ? hitBtn(p) : null; if (bb && bb.inst) { bb.fn(); return; } } if (state === 'play' && !hitBtn(p)) { drag = { id: e.pointerId, px: p.x, x0: P.x, py: p.y, y0: P.y }; if (!Q.has('bot')) bot = false; } try { cv.setPointerCapture(e.pointerId); } catch (_) {} });
cv.addEventListener('pointermove', e => { if (scr.d && e.pointerId === scr.d.id) { const p = pt(e), dy = p.y - scr.d.y; if (Math.abs(dy) > 8) scr.d.moved = true; if (scr.d.moved) scr.y = clamp(scr.d.s0 - dy / UIK, 0, scr.max); } if (drag && e.pointerId === drag.id && state === 'play') { const p = pt(e); P.tx = clamp(drag.x0 + (p.x - drag.px) * 1.15, 18, W-18); P.ty = clamp(drag.y0 + (p.y - drag.py) * 1.15, 100, H-62); } });
const endDrag = (e) => { if (drag && e.pointerId === drag.id) drag = null; };
cv.addEventListener('wheel', e => { if (state === 'shop' && scr.max > 0) { scr.y = clamp(scr.y + e.deltaY * .6, 0, scr.max); e.preventDefault(); } }, { passive: false });
cv.addEventListener('pointerup', e => { if (scr.d && e.pointerId === scr.d.id) { const mv = scr.d.moved; scr.d = null; if (mv) { endDrag(e); return; } } const was = drag && e.pointerId === drag.id; const p = pt(e); const b = hitBtn(p); if (b && !b.inst && (!was || state !== 'play' || p.y < 60)) { SFX.click(); b.fn(); } endDrag(e); });
cv.addEventListener('pointercancel', endDrag);
cv.addEventListener('contextmenu', e => e.preventDefault());
document.addEventListener('visibilitychange', () => { if (document.hidden) { if (state === 'play') state = 'pause'; if (mode === 'user' && P && (pend.e || pend.k)) commit(false); else persistGuest(); } });
window.addEventListener('pagehide', () => { if (mode === 'user' && P && (pend.e || pend.k)) commit(false); else persistGuest(); });

/* ---------- art: helpers ---------- */
const HEAD = 'Impact,"Arial Black",Haettenschweiler,"Segoe UI","Noto Sans Arabic",system-ui,sans-serif';
const FONT = 'system-ui,-apple-system,"Segoe UI","Noto Sans Arabic","Noto Naskh Arabic",Roboto,sans-serif';
function rr(x, y, w, h, r) { ctx.beginPath(); ctx.moveTo(x+r,y); ctx.arcTo(x+w,y,x+w,y+h,r); ctx.arcTo(x+w,y+h,x,y+h,r); ctx.arcTo(x,y+h,x,y,r); ctx.arcTo(x,y,x+w,y,r); ctx.closePath(); }
function rrg(g, x, y, w, h, r) { g.beginPath(); g.moveTo(x+r,y); g.arcTo(x+w,y,x+w,y+h,r); g.arcTo(x+w,y+h,x,y+h,r); g.arcTo(x,y+h,x,y,r); g.arcTo(x,y,x+w,y,r); g.closePath(); }
const _pc = {};
function hx(c) { let v = _pc[c]; if (!v) { const n = parseInt(c.slice(1), 16); v = _pc[c] = [n >> 16, (n >> 8) & 255, n & 255]; } return v; }
function mix(a, b, t) { const x = hx(a), y = hx(b); return 'rgb(' + Math.round(x[0] + (y[0]-x[0])*t) + ',' + Math.round(x[1] + (y[1]-x[1])*t) + ',' + Math.round(x[2] + (y[2]-x[2])*t) + ')'; }
function rgba(c, a) { const x = hx(c); return 'rgba(' + x[0] + ',' + x[1] + ',' + x[2] + ',' + a + ')'; }
const glowCache = {};
function glow(col) {
  let c = glowCache[col];
  if (!c) { const s = 64; c = document.createElement('canvas'); c.width = c.height = s; const g = c.getContext('2d'); const gr = g.createRadialGradient(s/2, s/2, 0, s/2, s/2, s/2); gr.addColorStop(0, rgba(col, 1)); gr.addColorStop(.3, rgba(col, .5)); gr.addColorStop(.65, rgba(col, .15)); gr.addColorStop(1, rgba(col, 0)); g.fillStyle = gr; g.fillRect(0, 0, s, s); glowCache[col] = c; }
  return c;
}
function drawGlow(x, y, r, col, a) { ctx.globalAlpha = a; ctx.drawImage(glow(col), x - r, y - r, r * 2, r * 2); ctx.globalAlpha = 1; }
function rng(seed) { return function () { seed |= 0; seed = seed + 0x6D2B79F5 | 0; let t = Math.imul(seed ^ seed >>> 15, 1 | seed); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; }; }
const TAU = 6.28318;

/* ---------- art: levels (3 biomes, code-drawn, seamless vertical tiles) ---------- */
const TH = 1024, TS = 2;
const BIOMES = [
  { key: 'city',    amb: '#04081a', ambA: .40, fog: '#8fa6c0', dust: '#9fb0c8' },
  { key: 'forest',  amb: '#020f0a', ambA: .48, fog: '#7fbf9f', dust: '#b6ff9a' },
  { key: 'factory', amb: '#100806', ambA: .38, fog: '#c0a890', dust: '#ff9a50' }
];
const biomeCache = [];
const biomeOf = (wave) => Math.floor((wave - 1) / 5) % 3;
function getBiome(i) { if (!biomeCache[i]) biomeCache[i] = buildBiome(i); return biomeCache[i]; }
function mkTile(h) { const c = document.createElement('canvas'); c.width = W * TS; c.height = h * TS; const g = c.getContext('2d'); g.scale(TS, TS); return { c, g }; }
function speckle(g, R, x0, y0, w, h, n, cols, smax) { for (let i = 0; i < n; i++) { g.fillStyle = cols[Math.floor(R() * cols.length)]; g.fillRect(x0 + R() * w, y0 + R() * h, 1 + R() * smax, 1 + R() * smax); } }
function blotch(g, x, y, r, col) { const gr = g.createRadialGradient(x, y, 0, x, y, r); gr.addColorStop(0, col); gr.addColorStop(1, 'rgba(0,0,0,0)'); g.fillStyle = gr; g.fillRect(x - r, y - r, r * 2, r * 2); }
function wrapY(y, r, fn) { for (const o of [-TH, 0, TH]) if (y + o > -r && y + o < TH + r) fn(y + o); }
function crack(g, R, x, y) { g.beginPath(); g.moveTo(x, y); let cx = x, cy = y; for (let k = 0; k < 6; k++) { cx += (R() - .5) * 22; cy += 6 + R() * 16; g.lineTo(cx, cy); } g.strokeStyle = 'rgba(0,0,0,.6)'; g.lineWidth = 1.2; g.stroke(); g.translate(1, 1); g.strokeStyle = 'rgba(255,255,255,.07)'; g.lineWidth = 1; g.stroke(); g.translate(-1, -1); }
function carTop(g, x, y, rot, col) {
  g.save(); g.translate(x, y); g.rotate(rot);
  g.shadowColor = 'rgba(0,0,0,.6)'; g.shadowBlur = 10; g.shadowOffsetX = 4; g.shadowOffsetY = 6;
  rrg(g, -23, -48, 46, 96, 10); g.fillStyle = col; g.fill(); g.shadowColor = 'transparent';
  const gr = g.createLinearGradient(-23, 0, 23, 0); gr.addColorStop(0, 'rgba(255,255,255,.22)'); gr.addColorStop(.5, 'rgba(255,255,255,0)'); gr.addColorStop(1, 'rgba(0,0,0,.35)'); rrg(g, -23, -48, 46, 96, 10); g.fillStyle = gr; g.fill();
  g.fillStyle = 'rgba(10,18,26,.88)'; rrg(g, -17, -22, 34, 14, 4); g.fill(); rrg(g, -17, 22, 34, 12, 4); g.fill();
  g.fillStyle = 'rgba(255,255,255,.1)'; g.fillRect(-14, -20, 10, 3);
  g.fillStyle = mix(col, '#000000', .25); rrg(g, -16, -6, 32, 26, 6); g.fill();
  g.fillStyle = 'rgba(120,50,20,.35)'; for (let i = 0; i < 6; i++) { g.beginPath(); g.arc((Math.sin(i * 7 + x) * 14), (Math.cos(i * 5 + y) * 38), 2 + (i % 3), 0, TAU); g.fill(); }
  g.fillStyle = '#ff2a2a'; g.fillRect(-20, 44, 8, 3); g.fillRect(12, 44, 8, 3);
  g.fillStyle = '#111'; g.fillRect(-26, -34, 5, 14); g.fillRect(21, -34, 5, 14); g.fillRect(-26, 20, 5, 14); g.fillRect(21, 20, 5, 14);
  g.restore();
}
function barrel(g, x, y, col) { g.save(); g.shadowColor = 'rgba(0,0,0,.6)'; g.shadowBlur = 6; g.shadowOffsetX = 3; g.shadowOffsetY = 4; g.beginPath(); g.arc(x, y, 12, 0, TAU); g.fillStyle = col; g.fill(); g.shadowColor = 'transparent'; const gr = g.createRadialGradient(x - 4, y - 4, 1, x, y, 12); gr.addColorStop(0, 'rgba(255,255,255,.35)'); gr.addColorStop(1, 'rgba(0,0,0,.4)'); g.fillStyle = gr; g.beginPath(); g.arc(x, y, 12, 0, TAU); g.fill(); g.strokeStyle = 'rgba(0,0,0,.5)'; g.lineWidth = 1.5; g.beginPath(); g.arc(x, y, 8, 0, TAU); g.stroke(); g.fillStyle = 'rgba(0,0,0,.35)'; g.beginPath(); g.arc(x, y, 3, 0, TAU); g.fill(); g.restore(); }
function crate(g, x, y, s, rot) { g.save(); g.translate(x, y); g.rotate(rot); g.shadowColor = 'rgba(0,0,0,.6)'; g.shadowBlur = 8; g.shadowOffsetX = 4; g.shadowOffsetY = 5; g.fillStyle = '#6b4a2b'; g.fillRect(-s/2, -s/2, s, s); g.shadowColor = 'transparent'; g.strokeStyle = '#3d2a17'; g.lineWidth = 3; g.strokeRect(-s/2 + 1.5, -s/2 + 1.5, s - 3, s - 3); g.beginPath(); g.moveTo(-s/2, -s/2); g.lineTo(s/2, s/2); g.moveTo(s/2, -s/2); g.lineTo(-s/2, s/2); g.stroke(); const gr = g.createLinearGradient(-s/2, -s/2, s/2, s/2); gr.addColorStop(0, 'rgba(255,255,255,.18)'); gr.addColorStop(1, 'rgba(0,0,0,.25)'); g.fillStyle = gr; g.fillRect(-s/2, -s/2, s, s); g.restore(); }
function tree(g, x, y, r, R, dark) {
  g.save(); g.fillStyle = 'rgba(0,0,0,.35)'; g.beginPath(); g.arc(x + 10, y + 12, r, 0, TAU); g.fill();
  for (let k = 0; k < 9; k++) { const a = R() * TAU, d = R() * r * .55, rr0 = r * (.45 + R() * .3); const cx = x + Math.cos(a) * d, cy = y + Math.sin(a) * d; const gr = g.createRadialGradient(cx - rr0 * .3, cy - rr0 * .3, 1, cx, cy, rr0); gr.addColorStop(0, dark ? '#2f6a35' : '#3f8a3f'); gr.addColorStop(.7, dark ? '#1b4524' : '#25602b'); gr.addColorStop(1, '#0f2a15'); g.fillStyle = gr; g.beginPath(); g.arc(cx, cy, rr0, 0, TAU); g.fill(); }
  for (let k = 0; k < 40; k++) { g.fillStyle = 'rgba(140,220,110,' + (.05 + R() * .12) + ')'; g.beginPath(); g.arc(x + (R() - .5) * r * 1.4 - 4, y + (R() - .5) * r * 1.4 - 4, 1 + R() * 2.5, 0, TAU); g.fill(); }
  g.restore();
}
function buildBiome(i) {
  const R = rng(900 + i * 131), G = mkTile(TH), O = mkTile(TH), g = G.g, o = O.g, lights = [];
  let hasOver = false;
  if (i === 0) {
    g.fillStyle = '#25272b'; g.fillRect(0, 0, W, TH);
    for (let k = 0; k < 70; k++) blotch(g, R() * W, R() * TH, 20 + R() * 70, R() < .55 ? 'rgba(0,0,0,.20)' : 'rgba(255,255,255,.045)');
    speckle(g, R, 0, 0, W, TH, 5200, ['rgba(255,255,255,.06)', 'rgba(0,0,0,.14)', 'rgba(120,120,130,.09)'], 2);
    for (const [x0, x1] of [[0, 34], [326, 360]]) {
      g.fillStyle = '#4d4f53'; g.fillRect(x0, 0, x1 - x0, TH);
      g.strokeStyle = 'rgba(0,0,0,.4)'; g.lineWidth = 1; for (let y = 0; y < TH; y += 48) { g.beginPath(); g.moveTo(x0, y + .5); g.lineTo(x1, y + .5); g.stroke(); }
      speckle(g, R, x0, 0, x1 - x0, TH, 700, ['rgba(255,255,255,.07)', 'rgba(0,0,0,.16)'], 2);
    }
    g.fillStyle = '#7b7e83'; g.fillRect(32, 0, 3, TH); g.fillRect(325, 0, 3, TH);
    let sg = g.createLinearGradient(35, 0, 45, 0); sg.addColorStop(0, 'rgba(0,0,0,.5)'); sg.addColorStop(1, 'rgba(0,0,0,0)'); g.fillStyle = sg; g.fillRect(35, 0, 10, TH);
    sg = g.createLinearGradient(325, 0, 315, 0); sg.addColorStop(0, 'rgba(0,0,0,.5)'); sg.addColorStop(1, 'rgba(0,0,0,0)'); g.fillStyle = sg; g.fillRect(315, 0, 10, TH);
    for (const lx of [132, 228]) for (let y = 0; y < TH; y += 72) { g.fillStyle = 'rgba(226,214,160,' + (.55 + R() * .25) + ')'; g.fillRect(lx - 2, y, 4, 34); }
    for (let x = 46; x < 316; x += 26) { g.fillStyle = 'rgba(230,230,225,.62)'; g.fillRect(x, 300, 14, 64); }
    g.fillStyle = 'rgba(230,230,225,.6)'; g.fillRect(40, 372, 280, 5);
    for (let k = 0; k < 14; k++) crack(g, R, 50 + R() * 260, R() * TH);
    for (let k = 0; k < 8; k++) { const x = 60 + R() * 240, y = R() * TH; g.save(); g.translate(x, y); g.scale(1, .6); const gr = g.createRadialGradient(0, 0, 2, 0, 0, 14); gr.addColorStop(0, 'rgba(0,0,0,.8)'); gr.addColorStop(.8, 'rgba(0,0,0,.5)'); gr.addColorStop(1, 'rgba(120,120,125,.35)'); g.fillStyle = gr; g.beginPath(); g.arc(0, 0, 14, 0, TAU); g.fill(); g.restore(); }
    for (const [mx, my] of [[90, 140], [270, 520], [180, 820]]) { g.beginPath(); g.arc(mx, my, 12, 0, TAU); g.fillStyle = '#17181b'; g.fill(); g.strokeStyle = '#3d4045'; g.lineWidth = 2; g.stroke(); g.strokeStyle = 'rgba(255,255,255,.07)'; g.lineWidth = 1; for (let k = -8; k <= 8; k += 4) { g.beginPath(); g.moveTo(mx - 9, my + k); g.lineTo(mx + 9, my + k); g.stroke(); } }
    for (let k = 0; k < 5; k++) blotch(g, 70 + R() * 220, R() * TH, 26 + R() * 20, 'rgba(0,0,0,.45)');
    for (let k = 0; k < 40; k++) { g.save(); g.translate(40 + R() * 280, R() * TH); g.rotate(R() * TAU); g.fillStyle = 'rgba(' + (180 + R() * 60) + ',' + (180 + R() * 50) + ',' + (170 + R() * 40) + ',.35)'; g.fillRect(-4, -3, 8, 6); g.restore(); }
    wrapY(210, 70, y => carTop(g, 10, y, .12, '#7a2a24')); wrapY(570, 70, y => carTop(g, 352, y, -.14, '#2c4a66')); wrapY(880, 70, y => carTop(g, 18, y, .06, '#bdbdb4'));
    wrapY(690, 20, y => { g.save(); g.translate(58, y); g.rotate(.15); g.shadowColor = 'rgba(0,0,0,.6)'; g.shadowBlur = 6; g.shadowOffsetX = 3; g.shadowOffsetY = 4; g.fillStyle = '#9a9a98'; rrg(g, -22, -8, 44, 16, 3); g.fill(); g.shadowColor = 'transparent'; g.fillStyle = '#c0392b'; for (let q = -18; q < 18; q += 12) g.fillRect(q, -8, 6, 16); g.restore(); });
    wrapY(430, 20, y => { for (let q = 0; q < 6; q++) { g.fillStyle = '#b39b6a'; g.beginPath(); g.ellipse(300 + (q % 3) * 12, y + Math.floor(q / 3) * 9, 8, 5, 0, 0, TAU); g.fill(); g.strokeStyle = 'rgba(0,0,0,.4)'; g.stroke(); } });
    wrapY(120, 18, y => { barrel(g, 338, y, '#35383b'); lights.push({ x: 338, y, r: 120, col: '#ff8a30', flick: 1 }); });
    for (const [lx, ly] of [[17, 150], [343, 406], [17, 662], [343, 918]]) { wrapY(ly, 40, y => { const gr = g.createRadialGradient(lx < 100 ? lx + 40 : lx - 40, y, 4, lx < 100 ? lx + 40 : lx - 40, y, 120); gr.addColorStop(0, 'rgba(255,214,150,.22)'); gr.addColorStop(1, 'rgba(255,214,150,0)'); g.fillStyle = gr; g.fillRect(0, y - 130, W, 260); g.fillStyle = '#222'; g.beginPath(); g.arc(lx, y, 5, 0, TAU); g.fill(); lights.push({ x: lx < 100 ? lx + 30 : lx - 30, y, r: 170, col: '#ffd9a0' }); }); }
    hasOver = true; o.strokeStyle = 'rgba(8,8,10,.7)'; o.lineWidth = 1.6; for (const wy of [180, 692]) for (const dy of [0, 10]) { o.beginPath(); o.moveTo(-5, wy + dy); o.quadraticCurveTo(W / 2, wy + dy + 26, W + 5, wy + dy - 6); o.stroke(); }
    for (const [lx, ly] of [[17, 150], [343, 406], [17, 662], [343, 918]]) wrapY(ly, 30, y => { o.fillStyle = '#26282b'; rrg(o, lx - 10 + (lx < 100 ? 10 : -10), y - 4, 30, 8, 4); o.fill(); o.fillStyle = '#ffe9bf'; o.beginPath(); o.arc(lx + (lx < 100 ? 34 : -34), y, 4, 0, TAU); o.fill(); });
  } else if (i === 1) {
    const cx = (y) => 180 + 26 * Math.sin(TAU * y / TH) + 12 * Math.sin(2 * TAU * y / TH + 1), hw = (y) => 104 + 9 * Math.sin(5 * TAU * y / TH);
    g.fillStyle = '#16301b'; g.fillRect(0, 0, W, TH);
    for (let k = 0; k < 80; k++) blotch(g, R() * W, R() * TH, 20 + R() * 60, R() < .5 ? 'rgba(0,0,0,.25)' : 'rgba(60,120,50,.12)');
    speckle(g, R, 0, 0, W, TH, 4500, ['rgba(40,90,40,.5)', 'rgba(10,30,15,.5)', 'rgba(70,130,60,.35)'], 2);
    g.strokeStyle = 'rgba(80,150,70,.35)'; g.lineWidth = 1; for (let k = 0; k < 2600; k++) { const x = R() * W, y = R() * TH; g.beginPath(); g.moveTo(x, y); g.lineTo(x + (R() - .5) * 3, y - 3 - R() * 4); g.stroke(); }
    g.beginPath(); for (let y = 0; y <= TH; y += 8) g.lineTo(cx(y) - hw(y), y); for (let y = TH; y >= 0; y -= 8) g.lineTo(cx(y) + hw(y), y); g.closePath();
    g.fillStyle = '#5a4630'; g.fill(); g.save(); g.clip();
    for (let k = 0; k < 90; k++) blotch(g, R() * W, R() * TH, 18 + R() * 40, R() < .5 ? 'rgba(0,0,0,.2)' : 'rgba(150,110,70,.16)');
    speckle(g, R, 40, 0, 280, TH, 5000, ['rgba(255,220,170,.10)', 'rgba(0,0,0,.2)', 'rgba(110,80,50,.4)'], 2);
    for (const off of [-46, 46]) { g.beginPath(); for (let y = 0; y <= TH; y += 8) g.lineTo(cx(y) + off, y); g.strokeStyle = 'rgba(25,16,8,.5)'; g.lineWidth = 16; g.stroke(); g.strokeStyle = 'rgba(0,0,0,.35)'; g.lineWidth = 8; g.stroke(); }
    for (let k = 0; k < 14; k++) { const y = R() * TH, x = cx(y) + (R() < .5 ? -46 : 46); wrapY(y, 20, yy => { g.save(); g.translate(x, yy); g.scale(1, 2.2); const gr = g.createRadialGradient(0, 0, 1, 0, 0, 10); gr.addColorStop(0, 'rgba(80,130,150,.85)'); gr.addColorStop(1, 'rgba(40,70,85,.5)'); g.fillStyle = gr; g.beginPath(); g.arc(0, 0, 10, 0, TAU); g.fill(); g.strokeStyle = 'rgba(190,230,255,.35)'; g.beginPath(); g.arc(-2, -2, 6, 3.6, 5.2); g.stroke(); g.restore(); }); }
    for (let k = 0; k < 700; k++) { const y = R() * TH; g.fillStyle = R() < .5 ? 'rgba(150,80,30,.5)' : 'rgba(110,60,25,.5)'; g.fillRect(cx(y) + (R() - .5) * 200, y, 2 + R() * 3, 1.5 + R() * 2); }
    g.restore();
    for (let k = 0; k < 80; k++) { const y = R() * TH, side = R() < .5 ? -1 : 1; g.fillStyle = 'rgba(0,0,0,.35)'; g.beginPath(); g.ellipse(cx(y) + side * (hw(y) + 2), y, 7, 3, R(), 0, TAU); g.fill(); }
    for (let k = 0; k < 18; k++) { const y = R() * TH, side = R() < .5 ? -1 : 1, x = cx(y) + side * (hw(y) + 14 + R() * 40); wrapY(y, 20, yy => { g.save(); g.translate(x, yy); const gr = g.createRadialGradient(-3, -3, 1, 0, 0, 11); gr.addColorStop(0, '#9aa09c'); gr.addColorStop(1, '#4a504d'); g.fillStyle = gr; g.shadowColor = 'rgba(0,0,0,.6)'; g.shadowBlur = 5; g.shadowOffsetX = 3; g.shadowOffsetY = 4; g.beginPath(); g.ellipse(0, 0, 10 + R() * 5, 8, R() * 3, 0, TAU); g.fill(); g.restore(); }); }
    for (const [lx, ly, ang] of [[48, 330, .3], [316, 760, -.25], [60, 900, -.1]]) wrapY(ly, 30, y => { g.save(); g.translate(lx, y); g.rotate(ang); g.shadowColor = 'rgba(0,0,0,.6)'; g.shadowBlur = 6; g.shadowOffsetX = 3; g.shadowOffsetY = 5; const gr = g.createLinearGradient(0, -9, 0, 9); gr.addColorStop(0, '#6b4a2b'); gr.addColorStop(1, '#3a2815'); g.fillStyle = gr; rrg(g, -34, -9, 68, 18, 8); g.fill(); g.shadowColor = 'transparent'; g.strokeStyle = 'rgba(0,0,0,.4)'; for (let q = -28; q < 30; q += 9) { g.beginPath(); g.moveTo(q, -8); g.lineTo(q + 3, 8); g.stroke(); } g.fillStyle = '#c9a572'; g.beginPath(); g.ellipse(34, 0, 4, 9, 0, 0, TAU); g.fill(); g.restore(); });
    for (const [mx, my] of [[38, 120], [322, 440], [30, 620], [330, 960]]) wrapY(my, 20, y => { for (let q = 0; q < 4; q++) { const x = mx + (q - 1.5) * 6, yy = y + (q % 2) * 5; g.fillStyle = '#c9ffe9'; g.beginPath(); g.arc(x, yy, 3, 0, TAU); g.fill(); } lights.push({ x: mx, y, r: 70, col: '#7affc8' }); });
    for (const [lx, ly] of [[44, 220], [316, 720]]) wrapY(ly, 30, y => { g.fillStyle = '#2a2018'; g.fillRect(lx - 2, y - 2, 4, 6); lights.push({ x: lx + (lx < 100 ? 22 : -22), y, r: 150, col: '#c8ffd8' }); });
    hasOver = true;
    for (let k = 0; k < 15; k++) { const y = R() * TH, left = k % 2 === 0, x = left ? -10 + R() * 45 : W + 10 - R() * 45, r = 38 + R() * 28; wrapY(y, r + 20, yy => { tree(o, x, yy, r, R, k % 3 === 0); g.fillStyle = 'rgba(0,0,0,.28)'; g.beginPath(); g.arc(x + 16, yy + 18, r * .95, 0, TAU); g.fill(); }); }
    o.strokeStyle = 'rgba(25,18,10,.85)'; o.lineWidth = 5; o.lineCap = 'round'; o.beginPath(); o.moveTo(-5, 380); o.quadraticCurveTo(100, 360, 190, 405); o.stroke(); o.lineWidth = 3; o.beginPath(); o.moveTo(365, 840); o.quadraticCurveTo(260, 820, 170, 870); o.stroke();
    for (let k = 0; k < 30; k++) { const t = R(); o.fillStyle = 'rgba(40,110,45,.9)'; o.beginPath(); o.ellipse(t * 190, 385 - Math.sin(t * 3) * 14 + R() * 10, 6, 3, R() * 3, 0, TAU); o.fill(); }
  } else {
    g.fillStyle = '#383a3e'; g.fillRect(0, 0, W, TH);
    for (let k = 0; k < 60; k++) blotch(g, R() * W, R() * TH, 20 + R() * 60, R() < .6 ? 'rgba(0,0,0,.22)' : 'rgba(255,255,255,.04)');
    speckle(g, R, 0, 0, W, TH, 4500, ['rgba(255,255,255,.06)', 'rgba(0,0,0,.16)'], 2);
    g.strokeStyle = 'rgba(0,0,0,.4)'; g.lineWidth = 1.2; for (let y = 0; y < TH; y += 64) { g.beginPath(); g.moveTo(0, y + .5); g.lineTo(W, y + .5); g.stroke(); } for (let x = 0; x < W; x += 60) { g.beginPath(); g.moveTo(x + .5, 0); g.lineTo(x + .5, TH); g.stroke(); }
    g.strokeStyle = 'rgba(255,255,255,.06)'; for (let y = 0; y < TH; y += 64) { g.beginPath(); g.moveTo(0, y + 2); g.lineTo(W, y + 2); g.stroke(); }
    for (let y = 0; y < TH; y += 64) for (let x = 0; x < W; x += 60) { g.fillStyle = 'rgba(0,0,0,.45)'; for (const [bx, by] of [[4, 4], [56, 4], [4, 60], [56, 60]]) { g.beginPath(); g.arc(x + bx, y + by, 1.6, 0, TAU); g.fill(); } }
    for (let k = 0; k < 24; k++) blotch(g, R() * W, R() * TH, 14 + R() * 26, 'rgba(120,60,25,.28)');
    for (const [x0, w] of [[0, 14], [W - 14, 14]]) { g.save(); g.beginPath(); g.rect(x0, 0, w, TH); g.clip(); g.fillStyle = '#d8b21f'; g.fillRect(x0, 0, w, TH); g.fillStyle = '#17181a'; for (let y = -w; y < TH + w; y += 22) { g.beginPath(); g.moveTo(x0, y); g.lineTo(x0 + w, y - w); g.lineTo(x0 + w, y - w + 11); g.lineTo(x0, y + 11); g.closePath(); g.fill(); } g.restore(); }
    for (const lx of [64, 296]) { g.fillStyle = 'rgba(214,180,40,.7)'; g.fillRect(lx - 1.5, 0, 3, TH); for (let y = 0; y < TH; y += 256) { g.fillStyle = 'rgba(214,180,40,.75)'; g.beginPath(); g.moveTo(lx - 10, y + 60); g.lineTo(lx, y + 36); g.lineTo(lx + 10, y + 60); g.lineTo(lx + 4, y + 60); g.lineTo(lx + 4, y + 82); g.lineTo(lx - 4, y + 82); g.lineTo(lx - 4, y + 60); g.closePath(); g.fill(); } }
    for (const [gx, gy] of [[100, 150], [250, 470], [140, 760], [240, 940]]) { g.fillStyle = '#17181a'; g.fillRect(gx - 22, gy - 10, 44, 20); g.strokeStyle = 'rgba(160,165,170,.35)'; g.lineWidth = 1.2; for (let q = -18; q <= 18; q += 6) { g.beginPath(); g.moveTo(gx + q, gy - 10); g.lineTo(gx + q, gy + 10); g.stroke(); } g.strokeStyle = 'rgba(255,255,255,.2)'; g.strokeRect(gx - 22, gy - 10, 44, 20); }
    for (const [px, py] of [[90, 300], [270, 640], [170, 900]]) wrapY(py, 30, y => { g.save(); g.translate(px, y); g.scale(1.5, .9); const gr = g.createRadialGradient(0, 0, 2, 0, 0, 20); gr.addColorStop(0, 'rgba(110,255,70,.85)'); gr.addColorStop(.7, 'rgba(50,160,40,.7)'); gr.addColorStop(1, 'rgba(10,40,10,.8)'); g.fillStyle = gr; g.beginPath(); g.arc(0, 0, 20, 0, TAU); g.fill(); g.strokeStyle = 'rgba(0,0,0,.6)'; g.lineWidth = 2; g.stroke(); g.restore(); lights.push({ x: px, y, r: 100, col: '#6bff4a' }); });
    for (let k = 0; k < 6; k++) blotch(g, 50 + R() * 260, R() * TH, 24 + R() * 16, 'rgba(0,0,0,.4)');
    for (const [cx0, cy0, kind] of [[26, 100, 0], [334, 330, 1], [28, 560, 1], [336, 780, 0], [30, 960, 1]]) wrapY(cy0, 40, y => { if (kind) { crate(g, cx0, y, 34, R() * .4 - .2); crate(g, cx0 + (cx0 < 100 ? 22 : -22), y + 22, 26, R() * .4); } else { barrel(g, cx0, y, '#a02a22'); barrel(g, cx0 + (cx0 < 100 ? 24 : -24), y + 8, '#d0a21c'); barrel(g, cx0 + (cx0 < 100 ? 8 : -8), y + 26, '#a02a22'); } });
    for (const [lx, ly] of [[22, 250], [338, 640], [22, 860]]) wrapY(ly, 40, y => { g.fillStyle = '#300'; g.beginPath(); g.arc(lx, y, 6, 0, TAU); g.fill(); lights.push({ x: lx + (lx < 100 ? 20 : -20), y, r: 140, col: '#ff3030', pulse: 1 }); });
    for (const by of [200, 712]) { wrapY(by, 40, y => { const sg = g.createLinearGradient(0, y + 8, 0, y + 34); sg.addColorStop(0, 'rgba(0,0,0,.5)'); sg.addColorStop(1, 'rgba(0,0,0,0)'); g.fillStyle = sg; g.fillRect(0, y + 8, W, 26); }); }
    hasOver = true;
    for (const by of [200, 712]) wrapY(by, 20, y => { const sg = o.createLinearGradient(0, y - 8, 0, y + 8); sg.addColorStop(0, '#6c727a'); sg.addColorStop(.5, '#40454b'); sg.addColorStop(1, '#23262a'); o.fillStyle = sg; o.fillRect(0, y - 8, W, 16); o.fillStyle = 'rgba(0,0,0,.5)'; for (let x = 8; x < W; x += 24) { o.beginPath(); o.arc(x, y, 1.8, 0, TAU); o.fill(); } o.fillStyle = 'rgba(255,255,255,.18)'; o.fillRect(0, y - 8, W, 2); });
    for (const px of [5, W - 5]) { const sg = o.createLinearGradient(px - 5, 0, px + 5, 0); sg.addColorStop(0, '#2a2d31'); sg.addColorStop(.4, '#7b8189'); sg.addColorStop(1, '#2a2d31'); o.fillStyle = sg; o.fillRect(px - 5, 0, 10, TH); o.fillStyle = '#25282c'; for (let y = 60; y < TH; y += 120) o.fillRect(px - 8, y, 16, 6); }
  }
  return { tile: G.c, over: hasOver ? O.c : null, lights, def: BIOMES[i] };
}

/* ---------- art: UI primitives ---------- */
function text(s, x, y, size, col, align, bold, ol) {
  s = String(s); ctx.font = (bold === false ? '' : 'bold ') + size + 'px ' + FONT; ctx.textBaseline = 'middle';
  if (align === 'left_abs') align = 'left'; else if (isAr() && align === 'left') { align = 'right'; x = W - x; } else if (isAr() && align === 'right') { align = 'left'; x = W - x; }
  ctx.direction = /[\u0600-\u06FF]/.test(s) ? 'rtl' : 'ltr'; ctx.textAlign = align || 'center';
  if (ol !== false && bold !== false && size >= 11) { ctx.lineJoin = 'round'; ctx.lineWidth = Math.max(2, size * .16); ctx.strokeStyle = 'rgba(0,0,0,.55)'; ctx.strokeText(s, x, y); }
  ctx.fillStyle = col || '#fff'; ctx.fillText(s, x, y);
}
function title(s, x, y, size, c1, c2, glowCol) {
  ctx.font = size + 'px ' + HEAD; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.direction = 'ltr'; ctx.lineJoin = 'round';
  ctx.save(); if (glowCol) { ctx.shadowColor = glowCol; ctx.shadowBlur = 22; }
  ctx.lineWidth = size * .2; ctx.strokeStyle = '#05070a'; ctx.strokeText(s, x, y + 3); ctx.restore();
  ctx.fillStyle = 'rgba(0,0,0,.6)'; ctx.fillText(s, x, y + size * .07);
  const g = ctx.createLinearGradient(0, y - size * .5, 0, y + size * .5); g.addColorStop(0, c1); g.addColorStop(.5, mix(c1, c2, .5)); g.addColorStop(.52, c2); g.addColorStop(1, mix(c2, '#000000', .35));
  ctx.fillStyle = g; ctx.fillText(s, x, y);
  ctx.lineWidth = 1.2; ctx.strokeStyle = 'rgba(255,255,255,.35)'; ctx.strokeText(s, x, y - 1);
}
function glass(x, y, w, h, r, a) {
  rr(x, y, w, h, r); ctx.fillStyle = 'rgba(8,12,18,' + (a || .62) + ')'; ctx.fill();
  const g = ctx.createLinearGradient(0, y, 0, y + h); g.addColorStop(0, 'rgba(255,255,255,.14)'); g.addColorStop(.5, 'rgba(255,255,255,.02)'); g.addColorStop(1, 'rgba(255,255,255,0)'); rr(x, y, w, h, r); ctx.fillStyle = g; ctx.fill();
  rr(x + .5, y + .5, w - 1, h - 1, r); ctx.strokeStyle = 'rgba(255,255,255,.18)'; ctx.lineWidth = 1; ctx.stroke();
}
function button(x, y, w, h, label, col, fn, size, sub) {
  btns.push({ x: UIX + x * UIK, y: (y + UIOY) * UIK, w: w * UIK, h: h * UIK, fn, cb: clipBand }); col = col || '#2e7d32';
  const rad = Math.min(14, h / 2.6);
  ctx.fillStyle = 'rgba(0,0,0,.45)'; rr(x, y + 4, w, h, rad); ctx.fill();
  const g = ctx.createLinearGradient(0, y, 0, y + h); g.addColorStop(0, mix(col, '#ffffff', .22)); g.addColorStop(.5, col); g.addColorStop(1, mix(col, '#000000', .35));
  rr(x, y, w, h, rad); ctx.fillStyle = g; ctx.fill();
  ctx.save(); rr(x, y, w, h, rad); ctx.clip(); const gl = ctx.createLinearGradient(0, y, 0, y + h * .55); gl.addColorStop(0, 'rgba(255,255,255,.32)'); gl.addColorStop(1, 'rgba(255,255,255,0)'); ctx.fillStyle = gl; ctx.fillRect(x, y, w, h * .55); ctx.restore();
  rr(x + .75, y + .75, w - 1.5, h - 1.5, rad); ctx.strokeStyle = 'rgba(255,255,255,.4)'; ctx.lineWidth = 1.5; ctx.stroke();
  rr(x, y, w, h, rad); ctx.strokeStyle = 'rgba(0,0,0,.55)'; ctx.lineWidth = 1; ctx.stroke();
  if (sub) { text(label, x + w / 2, y + h / 2 - 8, size || 20, '#fff'); text(sub, x + w / 2, y + h / 2 + 13, 12, 'rgba(255,255,255,.85)', null, false); } else text(label, x + w / 2, y + h / 2 + 1, size || 20, '#fff');
}
function iconCoin(x, y, r) {
  const g = ctx.createRadialGradient(x - r * .3, y - r * .3, 1, x, y, r); g.addColorStop(0, '#fff3b0'); g.addColorStop(.5, '#ffc928'); g.addColorStop(1, '#b8780a');
  ctx.fillStyle = g; ctx.beginPath(); ctx.arc(x, y, r, 0, TAU); ctx.fill(); ctx.strokeStyle = '#7a4a05'; ctx.lineWidth = 1.2; ctx.stroke();
  ctx.strokeStyle = 'rgba(122,74,5,.7)'; ctx.lineWidth = 1; ctx.beginPath(); ctx.arc(x, y, r * .62, 0, TAU); ctx.stroke();
  ctx.fillStyle = 'rgba(122,74,5,.8)'; ctx.fillRect(x - r * .12, y - r * .35, r * .24, r * .7);
}
function iconHeart(x, y, s, col) { ctx.fillStyle = col || '#ff4a5a'; ctx.beginPath(); ctx.moveTo(x, y + s * .9); ctx.bezierCurveTo(x - s * 1.5, y - s * .1, x - s * .6, y - s * 1.1, x, y - s * .3); ctx.bezierCurveTo(x + s * .6, y - s * 1.1, x + s * 1.5, y - s * .1, x, y + s * .9); ctx.fill(); ctx.strokeStyle = 'rgba(0,0,0,.5)'; ctx.lineWidth = 1; ctx.stroke(); ctx.fillStyle = 'rgba(255,255,255,.5)'; ctx.beginPath(); ctx.ellipse(x - s * .5, y - s * .35, s * .22, s * .14, -.6, 0, TAU); ctx.fill(); }
function iconUp(k, x, y, s, col) {
  ctx.save(); ctx.translate(x, y); ctx.lineCap = 'round'; ctx.lineJoin = 'round'; ctx.fillStyle = col; ctx.strokeStyle = col; ctx.lineWidth = s * .18;
  if (k === 'dmg') { ctx.beginPath(); ctx.arc(0, 0, s * .6, 0, TAU); ctx.stroke(); ctx.beginPath(); ctx.moveTo(-s * .95, 0); ctx.lineTo(-s * .3, 0); ctx.moveTo(s * .95, 0); ctx.lineTo(s * .3, 0); ctx.moveTo(0, -s * .95); ctx.lineTo(0, -s * .3); ctx.moveTo(0, s * .95); ctx.lineTo(0, s * .3); ctx.stroke(); ctx.beginPath(); ctx.arc(0, 0, s * .12, 0, TAU); ctx.fill(); }
  else if (k === 'hp') { ctx.restore(); iconHeart(x, y, s * .7, col); return; }
  else if (k === 'rate') { for (const o of [-.45, .15]) { ctx.beginPath(); ctx.moveTo(-s * .5 + o * s, -s * .6); ctx.lineTo(s * .1 + o * s, 0); ctx.lineTo(-s * .5 + o * s, s * .6); ctx.stroke(); } }
  else if (k === 'time') { ctx.beginPath(); ctx.arc(0, 0, s * .75, 0, TAU); ctx.stroke(); ctx.beginPath(); ctx.moveTo(0, 0); ctx.lineTo(0, -s * .5); ctx.moveTo(0, 0); ctx.lineTo(s * .35, s * .2); ctx.stroke(); }
  else if (k === 'coin') { ctx.restore(); iconCoin(x, y, s * .72); return; }
  else if (k === 'magnet') { ctx.lineWidth = s * .3; ctx.beginPath(); ctx.arc(0, -s * .05, s * .55, Math.PI, 0); ctx.lineTo(s * .55, s * .6); ctx.moveTo(-s * .55, -s * .05); ctx.lineTo(-s * .55, s * .6); ctx.stroke(); ctx.strokeStyle = '#ffffff'; ctx.lineWidth = s * .3; ctx.beginPath(); ctx.moveTo(-s * .55, s * .6); ctx.lineTo(-s * .55, s * .45); ctx.moveTo(s * .55, s * .6); ctx.lineTo(s * .55, s * .45); ctx.stroke(); }
  else if (k === 'armor') { ctx.beginPath(); ctx.moveTo(0, -s * .85); ctx.lineTo(s * .7, -s * .55); ctx.lineTo(s * .6, s * .2); ctx.quadraticCurveTo(s * .4, s * .65, 0, s * .9); ctx.quadraticCurveTo(-s * .4, s * .65, -s * .6, s * .2); ctx.lineTo(-s * .7, -s * .55); ctx.closePath(); ctx.globalAlpha = .3; ctx.fill(); ctx.globalAlpha = 1; ctx.stroke(); }
  ctx.restore();
}

/* ---------- art: weapons ---------- */
function lum(c) { const v = hx(c); return (v[0] + v[1] + v[2]) / 765; }
function wsprite(name, rot, flashA, WS) {
  const c = ctx, steel = '#3b4048', hi = '#6b727c';
  if (WS && WS.fx) { c.save(); c.globalCompositeOperation = 'lighter'; const fl = .55 + .2 * Math.sin(time * 9); c.globalAlpha = fl; c.drawImage(glow(WS.gl), -26, -34, 52, 60); c.restore(); }
  const body = (x, w, y0, y1, col) => { if (WS && WS.m) { const L = lum(col); col = L < .18 ? mix(WS.g || WS.m, '#000000', .3) : mix(WS.m, L > .35 ? '#ffffff' : '#000000', Math.abs(L - .3) * .8); } const g = c.createLinearGradient(x - w / 2, 0, x + w / 2, 0); g.addColorStop(0, mix(col, '#ffffff', .25)); g.addColorStop(.45, col); g.addColorStop(1, mix(col, '#000000', .45)); c.fillStyle = g; c.fillRect(x - w / 2, y0, w, y1 - y0); };
  let tip = -16;
  if (name === 'pistol') { body(0, 4.5, -16, 3, steel); body(0, 3, -16, -9, hi); c.fillStyle = '#17191c'; c.fillRect(-1.2, -2, 2.4, 4); tip = -16; }
  else if (name === 'smg') { body(0, 5.5, -20, 6, steel); body(-3.8, 2, -14, -6, '#222'); body(0, 2.2, -20, -14, hi); body(0, 4, 6, 12, '#2a2d31'); tip = -20; }
  else if (name === 'shotgun') { body(0, 4, -28, 5, '#2a2d31'); body(0, 2.6, -28, -10, hi); body(0, 6.5, -15, -8, '#7a4a25'); body(0, 5.5, 5, 14, '#7a4a25'); tip = -28; }
  else if (name === 'rifle') { body(0, 4.8, -30, 6, '#2e3a2a'); body(0, 2.2, -30, -18, hi); body(0, 3.6, -12, -4, '#101214'); c.fillStyle = '#6fd0ff'; c.fillRect(-1, -12.5, 2, 1.5); body(0, 5.5, 6, 15, '#2a2d31'); tip = -30; }
  else if (name === 'laser') { body(0, 7, -24, 6, '#cfd8e0'); c.fillStyle = '#18d4e8'; c.fillRect(-1.3, -22, 2.6, 24); c.fillStyle = '#0a2630'; c.fillRect(-4, -8, 8, 3); body(0, 3, -28, -24, '#8fa0ad'); tip = -28; }
  else if (name === 'rocket') { body(0, 10, -26, 8, '#5c6b3a'); body(0, 12.5, -28, -24, '#3d4727'); c.fillStyle = '#e64a3a'; c.beginPath(); c.moveTo(-4, -28); c.lineTo(0, -35); c.lineTo(4, -28); c.fill(); c.fillStyle = '#d6c14a'; c.fillRect(-5, -12, 10, 2); tip = -35; }
  else if (name === 'minigun') { body(0, 9, -14, 8, '#2f3138'); const a0 = time * 28; for (let i = 0; i < 6; i++) { const o = Math.sin(a0 + i * 1.0472) * 3.4; c.strokeStyle = i % 2 ? '#7a808a' : '#4a4f58'; c.lineWidth = 1.7; c.beginPath(); c.moveTo(o, -14); c.lineTo(o, -30); c.stroke(); } body(0, 10, -17, -13, '#8a909a'); body(7.5, 4, 0, 12, '#5a4a1a'); tip = -30; }
  if (name === 'revolver') { body(0, 4.2, -19, 4, '#9aa0aa'); body(0, 6, -7, 1, '#6b727c'); body(0, 4.2, 4, 11, '#6a3f1f'); c.fillStyle = '#222'; c.fillRect(-1, -19, 2, 3); tip = -19; }
  else if (name === 'flamer') { body(0, 8, -20, 6, '#8a2a1a'); body(-8, 5, -6, 12, '#c9ccd2'); body(8, 5, -6, 12, '#c9ccd2'); body(0, 3, -27, -20, '#3a3d44'); c.fillStyle = '#ff9a2a'; c.beginPath(); c.arc(0, -28, 2.6 + Math.sin(time * 30) * .6, 0, TAU); c.fill(); tip = -28; }
  else if (name === 'arc') { body(0, 6, -22, 5, '#2c4a7a'); c.strokeStyle = '#7ab8ff'; c.lineWidth = 1.2; for (let k = 0; k < 4; k++) { c.beginPath(); c.moveTo(-4.5, -20 + k * 5); c.lineTo(4.5, -20 + k * 5); c.stroke(); } body(0, 2.4, -27, -22, '#bfe4ff'); c.fillStyle = 'rgba(160,210,255,' + (.5 + .4 * Math.sin(time * 25)) + ')'; c.beginPath(); c.arc(0, -28, 3, 0, TAU); c.fill(); tip = -28; }
  else if (name === 'grenadel') { body(0, 9, -17, 6, '#4a5a3a'); body(0, 12, -7, 1, '#2f3a28'); body(0, 6, -25, -17, '#222'); body(0, 4, 6, 12, '#5a4a2a'); tip = -25; }
  else if (name === 'sniper') { body(0, 3.6, -37, 6, '#2a2f36'); body(0, 4.4, -18, -7, '#101214'); c.fillStyle = '#6fd0ff'; c.fillRect(-1.6, -18.6, 3.2, 1.6); body(0, 5, 6, 15, '#4a3a2a'); body(0, 2, -37, -30, '#555a62'); tip = -37; }
  return tip;
}

/* ---------- art: player ---------- */
function playerGear(src) {
  const g = src || { a: lvl('armor'), h: lvl('hp'), d: lvl('dmg'), r: lvl('rate'), t: lvl('time'), m: lvl('magnet'), c: lvl('coin') };
  return { g, helm: g.a === 0 ? 0 : g.a <= 2 ? 1 : g.a <= 5 ? 2 : g.a <= 7 ? 3 : 4, vest: g.h === 0 ? 0 : g.h <= 3 ? 1 : g.h <= 6 ? 2 : g.h <= 9 ? 3 : 4,
    pack: (g.t >= 5 || g.m >= 4) ? 2 : (g.t >= 2 || g.m >= 2) ? 1 : 0, glove: (g.d + g.r) >= 16 ? 2 : (g.d + g.r) >= 6 ? 1 : 0, gold: g.c >= 4, sight: g.d >= 5,
    total: g.a + g.h + g.d + g.r + g.t + g.m + g.c };
}
function drawPlayer() {
  for (const g of ghosts) { ctx.globalAlpha = g.t * 2.2; drawFig(g.x, g.y, g.ang, { gear: playerGear(), ch: P.ch, wep: P.wep, vx: 0, wp: 0 }); } ctx.globalAlpha = 1;
  if (P.inv > 0) { ctx.globalCompositeOperation = 'lighter'; drawGlow(P.x, P.y, 34 + 3 * Math.sin(time * 20), HERO[P.ch].col, .5); ctx.globalCompositeOperation = 'source-over'; }
  drawFig(P.x, P.y, P.ang, { cs: skinDef('c'), ws: skinDef('w'), ch: P.ch, gear: playerGear(), wep: P.wep, vx: P.vx || 0, wp: P.wp || 0, rec: P.rec || 0, hurt: P.hurt > 0 });
  drawGrenades();
}
function drawFig(x, y, ang, o) {
  const gr0 = o.gear, vt = gr0.vest, ht = gr0.helm, moving = Math.abs(o.vx || 0) > 8, wp = o.wp || 0;
  ctx.save(); ctx.translate(x, y); if (o.sc) ctx.scale(o.sc, o.sc);
  if (gr0.total >= 25) { ctx.globalCompositeOperation = 'lighter'; drawGlow(0, 4, 40, gr0.total >= 45 ? '#ffcf40' : '#40c8ff', .32 + .1 * Math.sin(time * 3)); ctx.globalCompositeOperation = 'source-over'; }
  ctx.fillStyle = 'rgba(0,0,0,.4)'; ctx.beginPath(); ctx.ellipse(3, 10, 17, 10, 0, 0, TAU); ctx.fill();
  const sw = moving ? Math.sin(wp) : 0;
  for (const s of [-1, 1]) { const fy = 9 + s * sw * 5 + 2; ctx.fillStyle = '#1b1f1a'; rr(s * 5.5 - 3.5, fy - 5, 7, 10, 3); ctx.fill(); if (gr0.gold) { ctx.fillStyle = '#e0b030'; ctx.fillRect(s * 5.5 - 3.5, fy + 1, 7, 2); } ctx.fillStyle = 'rgba(255,255,255,.12)'; ctx.fillRect(s * 5.5 - 2.5, fy - 4, 2, 5); ctx.fillStyle = vt >= 2 ? '#2a3038' : '#2e3a2e'; rr(s * 5 - 3, fy - 10, 6, 8, 2); ctx.fill(); }
  const lean = clamp((o.vx || 0) / 340, -1, 1) * .25; ctx.rotate(lean);
  const pk = gr0.pack;
  if (pk === 0) { ctx.fillStyle = '#26301f'; rr(-8, 4, 16, 9, 3); ctx.fill(); ctx.fillStyle = '#3a4a2c'; rr(-6, 5, 12, 5, 2); ctx.fill(); }
  else if (pk === 1) { ctx.fillStyle = '#2a3322'; rr(-10, 3, 20, 12, 4); ctx.fill(); ctx.fillStyle = '#3f5030'; rr(-8, 4.5, 16, 7, 3); ctx.fill(); ctx.fillStyle = '#1e251a'; rr(-12, 6, 4, 7, 2); ctx.fill(); rr(8, 6, 4, 7, 2); ctx.fill(); }
  else { ctx.fillStyle = '#242b20'; rr(-12, 2, 24, 15, 5); ctx.fill(); ctx.fillStyle = '#44582f'; rr(-9.5, 3.5, 19, 9, 3); ctx.fill(); ctx.fillStyle = '#1b2118'; rr(-15, 6, 5, 9, 2); ctx.fill(); rr(10, 6, 5, 9, 2); ctx.fill(); ctx.fillStyle = '#8a7a4a'; ctx.beginPath(); ctx.ellipse(0, 16, 9, 3.2, 0, 0, TAU); ctx.fill(); ctx.strokeStyle = '#9aa0a8'; ctx.lineWidth = 1; ctx.beginPath(); ctx.moveTo(9, 3); ctx.lineTo(13, -6); ctx.stroke(); ctx.fillStyle = '#ff4a3a'; ctx.beginPath(); ctx.arc(13, -6.5, 1.3, 0, TAU); ctx.fill(); }
  let C0 = [['#6a7a4a', '#3f4c2e'], ['#58704a', '#2d3b27'], ['#56626e', '#242b33'], ['#454d5a', '#1c2027'], ['#2f3542', '#101319']][vt];
  C0 = heroTint(o.ch, vt, C0); const CS = o.cs && o.cs.m ? o.cs : null; if (CS) C0 = [mix(CS.m, '#ffffff', .12), mix(CS.m, '#000000', .45)];
  let g = ctx.createLinearGradient(-15, -8, 15, 10); g.addColorStop(0, o.hurt ? '#ff9a8a' : C0[0]); g.addColorStop(1, o.hurt ? '#c0392b' : C0[1]);
  ctx.fillStyle = g; ctx.beginPath(); ctx.ellipse(0, 0, 15, 10.5, 0, 0, TAU); ctx.fill(); ctx.strokeStyle = 'rgba(0,0,0,.55)'; ctx.lineWidth = 1.2; ctx.stroke();
  if (vt >= 1) { ctx.fillStyle = 'rgba(0,0,0,.35)'; ctx.fillRect(-9, -2, 18, 2.4); ctx.fillStyle = '#c9a24a'; for (const q of [-9, -4.5, 1.5, 6]) ctx.fillRect(q, .6, 3, 4); ctx.strokeStyle = 'rgba(0,0,0,.5)'; ctx.lineWidth = 2; ctx.beginPath(); ctx.moveTo(-7, -9); ctx.lineTo(-4, 0); ctx.moveTo(7, -9); ctx.lineTo(4, 0); ctx.stroke(); }
  if (vt >= 2) { const pg = ctx.createLinearGradient(-8, -7, 8, 5); pg.addColorStop(0, '#9aa2ac'); pg.addColorStop(1, '#4a525c'); ctx.fillStyle = pg; rr(-7.5, -7, 15, 11, 3); ctx.fill(); ctx.strokeStyle = 'rgba(0,0,0,.6)'; ctx.lineWidth = 1; ctx.stroke(); ctx.fillStyle = 'rgba(255,255,255,.25)'; ctx.fillRect(-6, -6, 12, 2); ctx.fillStyle = '#1d2127'; rr(-13, -1, 4.5, 6, 1.5); ctx.fill(); rr(8.5, -1, 4.5, 6, 1.5); ctx.fill(); }
  if (vt >= 3) { for (const s of [-1, 1]) { const pg = ctx.createRadialGradient(s * 12, -6, 1, s * 13, -4, 8); pg.addColorStop(0, vt === 4 ? '#f2d070' : '#b8c0ca'); pg.addColorStop(1, vt === 4 ? '#8a6a18' : '#4a525c'); ctx.fillStyle = pg; ctx.beginPath(); ctx.ellipse(s * 13, -4, 6.5, 5, s * .4, 0, TAU); ctx.fill(); ctx.strokeStyle = 'rgba(0,0,0,.65)'; ctx.lineWidth = 1.1; ctx.stroke(); ctx.fillStyle = 'rgba(0,0,0,.5)'; ctx.beginPath(); ctx.arc(s * 13, -4, 1, 0, TAU); ctx.fill(); } }
  else { ctx.fillStyle = vt === 0 ? '#7a8a58' : '#6c8a58'; ctx.beginPath(); ctx.ellipse(-8, -5, 4, 2.4, -.4, 0, TAU); ctx.fill(); ctx.beginPath(); ctx.ellipse(8, -5, 4, 2.4, .4, 0, TAU); ctx.fill(); }
  if (vt === 4) { ctx.globalCompositeOperation = 'lighter'; drawGlow(0, -1, 9, '#40e0ff', .9); ctx.globalCompositeOperation = 'source-over'; ctx.fillStyle = '#c8f8ff'; ctx.beginPath(); ctx.arc(0, -1, 2.2, 0, TAU); ctx.fill(); }
  heroBody(o.ch || 'ranger', vt);
  ctx.save(); ctx.rotate(ang + Math.PI / 2); ctx.translate(0, (o.rec || 0) * 3);
  const sleeve = vt >= 2 ? '#3c444d' : vt === 1 ? '#4b6340' : '#6a7a4a';
  ctx.strokeStyle = sleeve; ctx.lineWidth = 5.5; ctx.lineCap = 'round'; ctx.beginPath(); ctx.moveTo(-11, 1); ctx.lineTo(-4, -8); ctx.moveTo(11, 1); ctx.lineTo(4, -13); ctx.stroke();
  wsprite(o.wep, 0, 0, o.ws);
  const gl = gr0.glove; ctx.fillStyle = gl === 0 ? '#d9a97a' : gl === 1 ? '#1f2226' : '#2a2f36'; ctx.beginPath(); ctx.arc(-3.5, -9, 3.2, 0, TAU); ctx.arc(3.5, -14, 3.2, 0, TAU); ctx.fill();
  if (gl >= 1) { ctx.strokeStyle = gl === 2 ? '#ffa030' : '#d04030'; ctx.lineWidth = 1.4; ctx.beginPath(); ctx.arc(-3.5, -9, 3.2, 0, TAU); ctx.arc(3.5, -14, 3.2, 0, TAU); ctx.stroke(); }
  if (gl === 2) { ctx.globalCompositeOperation = 'lighter'; drawGlow(-3.5, -9, 8, '#ff9a30', .7); drawGlow(3.5, -14, 8, '#ff9a30', .7); ctx.globalCompositeOperation = 'source-over'; }
  ctx.restore();
  const hr = ht === 0 ? 6.4 : ht === 1 ? 7.6 : 8.2;
  ctx.fillStyle = ht === 0 ? '#3a2a1c' : '#0f120d'; ctx.beginPath(); ctx.arc(0, -.5, ht === 0 ? 7.8 : 8.6, 0, TAU); ctx.fill();
  const HC = [['#7a8a50', '#4a5a30'], ['#7f9b66', '#2a3a22'], ['#7a8794', '#262c34'], ['#3c424c', '#0e1115'], ['#4a4f5c', '#0a0c10']][ht];
  g = ctx.createRadialGradient(-2.5, -3.5, 1, 0, -1, 8.5); g.addColorStop(0, HC[0]); g.addColorStop(1, HC[1]); ctx.fillStyle = g; ctx.beginPath(); ctx.arc(0, -1, hr, 0, TAU); ctx.fill();
  ctx.strokeStyle = 'rgba(0,0,0,.45)'; ctx.lineWidth = 1; ctx.beginPath(); ctx.arc(0, -1, hr, 0, TAU); ctx.stroke();
  if (ht === 0) { ctx.fillStyle = '#3e4a28'; rr(-5.5, -9.5, 11, 3, 1.5); ctx.fill(); }
  if (ht === 2) { ctx.strokeStyle = '#161a1f'; ctx.lineWidth = 1.2; ctx.beginPath(); ctx.moveTo(-5, -6); ctx.lineTo(-5, 3); ctx.moveTo(5, -6); ctx.lineTo(5, 3); ctx.stroke(); ctx.fillStyle = '#10141a'; rr(-3, -10.5, 6, 4, 1); ctx.fill(); ctx.fillStyle = '#5cff7a'; ctx.beginPath(); ctx.arc(0, -8.5, 1.1, 0, TAU); ctx.fill(); }
  if (ht >= 3) { ctx.fillStyle = '#1b1f26'; for (const s of [-1, 1]) { ctx.beginPath(); ctx.ellipse(s * 8.2, -.5, 2.2, 3.6, 0, 0, TAU); ctx.fill(); } ctx.strokeStyle = '#4ae0ff'; ctx.lineWidth = 2.4; ctx.beginPath(); ctx.arc(0, -1, hr - 1.6, Math.PI * 1.18, Math.PI * 1.82); ctx.stroke(); ctx.globalCompositeOperation = 'lighter'; ctx.strokeStyle = 'rgba(74,224,255,.5)'; ctx.lineWidth = 4.5; ctx.beginPath(); ctx.arc(0, -1, hr - 1.6, Math.PI * 1.2, Math.PI * 1.8); ctx.stroke(); ctx.globalCompositeOperation = 'source-over'; }
  if (ht === 4) { ctx.strokeStyle = '#e8b830'; ctx.lineWidth = 1.3; ctx.beginPath(); ctx.arc(0, -1, hr, 0, TAU); ctx.stroke(); ctx.fillStyle = '#e8b830'; ctx.fillRect(-1, -8, 2, 14); }
  if (gr0.gold && ht < 4) { ctx.fillStyle = '#f0c030'; ctx.beginPath(); ctx.arc(0, -4.5, 1.7, 0, TAU); ctx.fill(); }
  ctx.fillStyle = 'rgba(255,255,255,.3)'; ctx.beginPath(); ctx.ellipse(-2.6, -4.2, 2.8, 1.5, -.6, 0, TAU); ctx.fill();
  heroHead(o.ch || 'ranger', ht);
  if (CS) skin2dHead(CS, hr);
  ctx.restore();
}
function skin2dHead(cs, hr) {
  const acc = {}; (cs.acc || []).forEach(a => { acc[a[0]] = a[1]; });
  if (acc.aura) { ctx.globalCompositeOperation = 'lighter'; drawGlow(0, 2, 30, acc.aura, .35); ctx.globalCompositeOperation = 'source-over'; }
  const cap = acc.helmet || acc.hood || acc.dhelm;
  if (cap) { ctx.fillStyle = cap; ctx.beginPath(); ctx.arc(0, -1, hr + .6, Math.PI * 1.0, Math.PI * 2.0); ctx.lineTo(hr + .6, 1.6); ctx.lineTo(-hr - .6, 1.6); ctx.closePath(); ctx.fill(); ctx.strokeStyle = 'rgba(0,0,0,.5)'; ctx.lineWidth = 1; ctx.stroke(); ctx.fillStyle = 'rgba(255,255,255,.28)'; ctx.beginPath(); ctx.ellipse(-2.4, -5, 2.6, 1.3, -.5, 0, TAU); ctx.fill(); }
  if (acc.band) { ctx.fillStyle = acc.band; ctx.fillRect(-hr, -4.2, hr * 2, 2.6); }
  if (acc.crest) { ctx.fillStyle = acc.crest; ctx.beginPath(); ctx.moveTo(-1.6, -hr - 1); ctx.lineTo(0, -hr - 7); ctx.lineTo(1.6, -hr - 1); ctx.closePath(); ctx.fill(); }
  if (acc.visor) { ctx.fillStyle = acc.visor; rr(-5.2, -5.2, 10.4, 3.2, 1.4); ctx.fill(); ctx.globalCompositeOperation = 'lighter'; drawGlow(0, -3.6, 9, acc.visor, .5); ctx.globalCompositeOperation = 'source-over'; }
  if (acc.horns) { ctx.fillStyle = acc.horns; for (const s of [-1, 1]) { ctx.beginPath(); ctx.moveTo(s * 5, -hr + 1); ctx.quadraticCurveTo(s * 13, -hr - 1, s * 12, -hr - 9); ctx.quadraticCurveTo(s * 9, -hr - 3, s * 2.5, -hr - 1.5); ctx.closePath(); ctx.fill(); } }
  if (acc.flamecrown) { ctx.globalCompositeOperation = 'lighter'; const tt = performance.now() / 1000; for (let k = -2; k <= 2; k++) { const h = (9 - Math.abs(k) * 1.6) * (1 + .25 * Math.sin(tt * 9 + k * 1.7)); ctx.fillStyle = k % 2 ? '#ffb02a' : acc.flamecrown; ctx.beginPath(); ctx.moveTo(k * 3 - 2, -hr + 1); ctx.lineTo(k * 3, -hr - h); ctx.lineTo(k * 3 + 2, -hr + 1); ctx.closePath(); ctx.fill(); } drawGlow(0, -hr - 4, 18, acc.flamecrown, .45); ctx.globalCompositeOperation = 'source-over'; }
  if (acc.visor || acc.dhelm) { const ec = cs.eye || acc.visor; if (ec && !acc.visor) { ctx.fillStyle = ec; rr(-5, -4.6, 10, 2.4, 1.2); ctx.fill(); ctx.globalCompositeOperation = 'lighter'; drawGlow(0, -3.4, 9, ec, .5); ctx.globalCompositeOperation = 'source-over'; } }
  if (acc.spikes) { ctx.fillStyle = acc.spikes; for (const s of [-1, 1]) { ctx.beginPath(); ctx.moveTo(s * 11, -5); ctx.lineTo(s * 17, -10); ctx.lineTo(s * 13, -1); ctx.closePath(); ctx.fill(); } }
}
function thumb2d(kind, id) {
  const def = SKD.DEF[id], c = document.createElement('canvas'); c.width = c.height = 176; const g = c.getContext('2d'), old = ctx; ctx = g;
  try {
    const bg = g.createRadialGradient(88, 80, 8, 88, 88, 100); bg.addColorStop(0, '#2a3a2e'); bg.addColorStop(1, '#10160f'); g.fillStyle = bg; g.fillRect(0, 0, 176, 176);
    g.translate(88, 96);
    if (kind === 'c') { g.scale(2.7, 2.7); drawFig(0, 0, -Math.PI / 2, { cs: def, ws: SKD.DEF.w_default, ch: 'ranger', gear: playerGear([{ a: 0, h: 0, d: 0, r: 0, t: 0, m: 0, c: 0 }][0]), wep: 'rifle', vx: 0, wp: 0, rec: 0 }); }
    else { const oc = document.createElement('canvas'); oc.width = oc.height = 176; const og = oc.getContext('2d'); ctx = og; og.translate(88, 96); og.rotate(-Math.PI / 2 + .3); og.scale(2.9, 2.9); og.translate(0, 8); wsprite('rifle', 0, 0, def);
      if (def && def.fx) { og.setTransform(1, 0, 0, 1, 0, 0); og.globalCompositeOperation = 'source-atop'; const gr = og.createLinearGradient(0, 176, 176, 0); gr.addColorStop(0, rgba(def.c1, .75)); gr.addColorStop(.5, rgba(def.c2, .75)); gr.addColorStop(1, rgba(def.c3, .75)); og.fillStyle = gr; og.fillRect(0, 0, 176, 176); }
      ctx = g; g.setTransform(1, 0, 0, 1, 0, 0); g.drawImage(oc, 0, 0); }
  } finally { ctx = old; }
  return c.toDataURL('image/png');
}
function muzzlePos() { const tip = (({ pistol: 16, smg: 20, shotgun: 28, rifle: 30, laser: 28, rocket: 35, minigun: 30 })[P.wep] || 20) + 8; return { x: P.x + Math.cos(P.ang) * tip, y: P.y + Math.sin(P.ang) * tip }; }

/* ---------- art: zombies ---------- */
const SKIN = ['#97ad80', '#a7a58e', '#86a38e'], CLOTH = ['#56688c', '#8c5a46', '#4c6a50'];
function limb(x1, y1, x2, y2, w, c) { ctx.strokeStyle = c; ctx.lineWidth = w; ctx.lineCap = 'round'; ctx.beginPath(); ctx.moveTo(x1, y1); ctx.lineTo(x2, y2); ctx.stroke(); }
function claws(x, y, dx, dy, len, col) { ctx.strokeStyle = col; ctx.lineWidth = Math.max(1, len * .16); ctx.lineCap = 'round'; for (let k = -1; k <= 1; k++) { ctx.beginPath(); ctx.moveTo(x + k * len * .22, y); ctx.lineTo(x + k * len * .35 + dx * len, y + dy * len); ctx.stroke(); } }
function drawBossBar(cx, y, z) {
  const w = 96, x = cx - w / 2, f = Math.max(0, Math.min(1, z.hp / z.mhp)), pul = f < .3 ? .6 + .4 * Math.sin(time * 10) : 1;
  ctx.save(); ctx.fillStyle = 'rgba(0,0,0,.8)'; rr(x - 2, y - 2, w + 4, 13, 6); ctx.fill();
  const g = ctx.createLinearGradient(0, y, 0, y + 9); g.addColorStop(0, '#ff8a80'); g.addColorStop(1, '#b3150f'); ctx.globalAlpha = pul; ctx.fillStyle = g; rr(x, y, Math.max(4, w * f), 9, 4.5); ctx.fill(); ctx.globalAlpha = 1;
  ctx.strokeStyle = 'rgba(255,255,255,.5)'; ctx.lineWidth = 1; rr(x - 2, y - 2, w + 4, 13, 6); ctx.stroke();
  text(isAr() ? 'زعيم' : 'BOSS', cx, y - 7, 11, '#ffd0c8', 'center', true, true); ctx.restore();
}
function drawZombie(z, noBar) {
  if (z.cw > 0 && !noBar) { ctx.save(); ctx.strokeStyle = 'rgba(255,50,30,' + (.22 + .22 * Math.sin(time * 28)) + ')'; ctx.lineWidth = z.r * 1.5; ctx.lineCap = 'butt'; ctx.beginPath(); ctx.moveTo(z.x, z.y); ctx.lineTo(z.x + Math.cos(z.fa) * 380, z.y + Math.sin(z.fa) * 380); ctx.stroke(); ctx.restore(); }
  drawZombie0(z, noBar);
  if ((z.lw > 0 || z.cw > 0) && !noBar) text('!', z.x, z.y - z.r - 14, 17, '#ffd03a');
  if (z.stun > 0) { ctx.save(); ctx.translate(z.x, z.y - z.r - 6); ctx.strokeStyle = '#9ad8ff'; ctx.lineWidth = 1.6; for (let k = 0; k < 3; k++) { const a = time * 6 + k * 2.1; ctx.beginPath(); ctx.arc(Math.cos(a) * 7, Math.sin(a) * 2.5, 1.7, 0, TAU); ctx.stroke(); } ctx.restore(); }
}
function drawZombie0(z, noBar) {
  const r = z.r, ty = z.type, f = z.flash > 0, C = c => f ? '#ffffff' : c, v = (z.v | 0) % 3, ph = z.ph, ph0 = z.ph0 || 0;
  const s = Math.sin(ph), c2 = Math.cos(ph), run = ty === 'runner', bos = ty === 'boss', bru = ty === 'brute', blo = ty === 'bloater', cra = ty === 'crawler', spi = ty === 'spitter';
  const fa = z.fa == null ? Math.PI / 2 : z.fa, nz = NEWZ[ty];
  ctx.fillStyle = 'rgba(0,0,0,.38)'; ctx.beginPath(); ctx.ellipse(z.x + r * .25, z.y + r * .4, r * 1.1, r * .8, 0, 0, TAU); ctx.fill();
  ctx.save(); ctx.translate(z.x, z.y); ctx.rotate(fa - Math.PI / 2 + Math.sin(ph * .5 + ph0) * (run ? .08 : cra ? .22 : .14));
  const skin = nz ? nz.skin : blo ? '#a6b86a' : bos ? '#a8453b' : bru ? '#8d7aa0' : run ? '#b3b384' : spi ? '#b6c25a' : cra ? '#8f9f7a' : SKIN[v];
  const cloth = nz ? nz.cloth : blo ? '#6a7a45' : bos ? '#3a1618' : bru ? '#46404e' : run ? '#b3a03a' : spi ? '#5a6a3a' : cra ? '#4a4f5c' : CLOTH[v];
  const skinD = mix(skin, '#000000', .38), clothD = mix(cloth, '#000000', .42), rot = mix(skin, '#3a4a2a', .55);
  const rx = (nz ? nz.sx : 1) * r * (bru ? 1.12 : run ? .82 : blo ? 1.0 : spi ? .8 : bos ? 1.05 : cra ? .75 : .98), ry = r * (blo ? .9 : cra ? .95 : .6);
  if (!cra) for (const sd of [-1, 1]) { const fy = -r * .42 + sd * s * r * (run ? .45 : .28); ctx.fillStyle = C(clothD); ctx.beginPath(); ctx.ellipse(sd * r * .34, fy * .6 - r * .1, r * .27, r * .42, 0, 0, TAU); ctx.fill(); ctx.fillStyle = C('#17181b'); ctx.beginPath(); ctx.ellipse(sd * r * .34, fy - r * .1, r * .24, r * .3, 0, 0, TAU); ctx.fill(); }
  if (bos) { ctx.fillStyle = C('#2a0d0f'); for (let i = -3; i <= 3; i++) { ctx.beginPath(); ctx.moveTo(i * r * .24 - 3, -r * .15); ctx.lineTo(i * r * .24, -r * (.95 + .12 * Math.abs(i % 2))); ctx.lineTo(i * r * .24 + 3, -r * .15); ctx.fill(); } }
  const aw = r * (bru ? .5 : blo ? .3 : run ? .3 : cra ? .26 : .36);
  for (const sd of [-1, 1]) {
    const lur = sd * s * r * (cra ? .35 : .14), big = bos && sd === 1 ? 1.35 : 1;
    let sx = sd * rx * .82, sy = r * (cra ? .1 : .05), ex = sd * r * (cra ? .85 : 1.05) * big, ey = r * (cra ? .9 : .6) + lur, hx = sd * r * (run ? .5 : cra ? .55 : .62), hy = r * (cra ? 1.7 : run ? 1.6 : blo ? 1.15 : 1.42) + lur * 1.6;
    if (v === 1 && sd === -1 && !run && !cra && !bru && !bos) { ex = -r * 1.1; ey = r * .35; hx = -r * 1.0; hy = r * .85 + Math.sin(ph * .8) * 2; }
    if (blo) { hx = sd * r * .9; hy = r * .9; }
    limb(sx, sy, ex, ey, aw * big, C(cloth)); if (!f) { ctx.fillStyle = clothD; ctx.beginPath(); ctx.arc(ex, ey, aw * .6 * big, 0, TAU); ctx.fill(); }
    limb(ex, ey, hx, hy, aw * .78 * big, C(skin)); if (!f) { ctx.strokeStyle = 'rgba(90,20,20,.5)'; ctx.lineWidth = 1.1; ctx.beginPath(); ctx.moveTo(ex + (hx - ex) * .35 - 2, ey + (hy - ey) * .35); ctx.lineTo(ex + (hx - ex) * .5 + 2, ey + (hy - ey) * .55); ctx.stroke(); }
    ctx.fillStyle = C(skinD); ctx.beginPath(); ctx.arc(hx, hy, aw * .6 * big, 0, TAU); ctx.fill();
    claws(hx, hy, Math.sign(hx) * .15, 1, aw * (bos ? 2.6 : 1.5) * big, C(bos ? '#f2e6c8' : '#d6d0b0'));
  }
  ctx.fillStyle = C(cloth); ctx.beginPath(); ctx.ellipse(0, 0, rx, ry, 0, 0, TAU); ctx.fill();
  if (!f) {
    ctx.fillStyle = 'rgba(0,0,0,.28)'; ctx.beginPath(); ctx.ellipse(r * .1, -r * .12, rx * .85, ry * .6, 0, 0, TAU); ctx.fill();
    ctx.fillStyle = 'rgba(255,255,255,.12)'; ctx.beginPath(); ctx.ellipse(-rx * .3, ry * .35, rx * .45, ry * .2, -.2, 0, TAU); ctx.fill();
    ctx.strokeStyle = 'rgba(0,0,0,.5)'; ctx.lineWidth = 1; ctx.beginPath(); ctx.ellipse(0, 0, rx, ry, 0, 0, TAU); ctx.stroke();
    if (!blo && !bru && !cra) { ctx.fillStyle = rot; ctx.beginPath(); ctx.moveTo(-r * .55, -r * .05); ctx.lineTo(-r * .2, -r * .25); ctx.lineTo(-r * .05, r * .05); ctx.lineTo(-r * .3, r * .25); ctx.closePath(); ctx.fill(); ctx.strokeStyle = 'rgba(100,15,15,.8)'; ctx.lineWidth = 1.2; ctx.stroke(); ctx.strokeStyle = 'rgba(230,225,200,.55)'; ctx.lineWidth = 1; for (const o of [-.1, .02]) { ctx.beginPath(); ctx.moveTo(-r * .45, r * o); ctx.lineTo(-r * .15, r * o - r * .05); ctx.stroke(); } }
    ctx.fillStyle = 'rgba(110,10,10,.65)'; ctx.beginPath(); ctx.ellipse(r * .38 + v * 2, -r * .18, r * .2, r * .12, .4, 0, TAU); ctx.fill(); ctx.beginPath(); ctx.ellipse(r * .1, -r * .35, r * .1, r * .07, 0, 0, TAU); ctx.fill();
    ctx.fillStyle = clothD; ctx.beginPath(); ctx.moveTo(-rx * .8, -ry * .6); for (let k = 0; k < 6; k++) ctx.lineTo(-rx * .8 + k * rx * .32, -ry * (.85 + (k % 2) * .25)); ctx.lineTo(rx * .8, -ry * .6); ctx.closePath(); ctx.fill();
  }
  if (bru) { for (const sd of [-1, 1]) { ctx.fillStyle = f ? '#fff' : '#8a929c'; rr(sd * r * .7 - r * .3, -r * .3, r * .6, r * .62, 5); ctx.fill(); ctx.strokeStyle = 'rgba(0,0,0,.6)'; ctx.lineWidth = 1.2; ctx.stroke(); if (!f) { ctx.fillStyle = '#c0c6cc'; for (const yy of [-.1, .2]) { ctx.beginPath(); ctx.arc(sd * r * .7, r * yy, 1.5, 0, TAU); ctx.fill(); } ctx.fillStyle = '#5a5f66'; ctx.beginPath(); ctx.moveTo(sd * r * .95, r * .02); ctx.lineTo(sd * r * 1.3, r * .1); ctx.lineTo(sd * r * .95, r * .2); ctx.fill(); } } if (!f) { ctx.fillStyle = '#5c626a'; rr(-r * .45, -r * .35, r * .9, r * .5, 4); ctx.fill(); ctx.strokeStyle = 'rgba(0,0,0,.6)'; ctx.stroke(); } }
  if (blo) { const pu = 1 + .12 * Math.sin(time * 6 + ph0 * 3); for (const [a, b, c] of [[-.45, -.1, .34], [.5, .1, .38], [-.05, -.4, .26], [.15, .4, .22]]) { const g = ctx.createRadialGradient(a * r - 2, b * r - 2, 1, a * r, b * r, c * r * pu); g.addColorStop(0, '#f1ffa8'); g.addColorStop(.6, '#9ad63a'); g.addColorStop(1, '#4d7a1a'); ctx.fillStyle = f ? '#fff' : g; ctx.beginPath(); ctx.arc(a * r, b * r, c * r * pu, 0, TAU); ctx.fill(); ctx.strokeStyle = 'rgba(30,60,10,.6)'; ctx.lineWidth = 1; ctx.stroke(); } }
  if (bos && !f) { ctx.strokeStyle = '#ff7a2a'; ctx.lineWidth = 1.6; ctx.beginPath(); ctx.moveTo(-r * .4, -r * .2); ctx.lineTo(-r * .15, r * .05); ctx.lineTo(-r * .3, r * .3); ctx.moveTo(r * .35, -r * .25); ctx.lineTo(r * .1, 0); ctx.lineTo(r * .3, r * .28); ctx.stroke(); }
  const hr = r * (bru ? .36 : run ? .44 : blo ? .38 : bos ? .42 : spi ? .5 : cra ? .5 : .46), hx0 = Math.sin(ph * .7 + ph0) * r * .12, hy0 = r * (bru ? .3 : cra ? .75 : run ? .5 : .28) + Math.abs(s) * 1.2;
  if (run) { ctx.fillStyle = C('#8a7a28'); ctx.beginPath(); ctx.arc(hx0, hy0 - hr * .6, hr * 1.1, 0, TAU); ctx.fill(); }
  const hg = ctx.createRadialGradient(hx0 - hr * .35, hy0 - hr * .35, 1, hx0, hy0, hr * 1.1); hg.addColorStop(0, mix(skin, '#ffffff', .22)); hg.addColorStop(1, skinD);
  ctx.fillStyle = f ? '#fff' : hg; ctx.beginPath(); ctx.arc(hx0, hy0, hr, 0, TAU); ctx.fill();
  if (!f) {
    ctx.strokeStyle = 'rgba(0,0,0,.5)'; ctx.lineWidth = 1; ctx.stroke();
    ctx.fillStyle = skinD; for (const sd of [-1, 1]) { ctx.beginPath(); ctx.ellipse(hx0 + sd * hr * .98, hy0 + hr * .05, hr * .16, hr * .24, 0, 0, TAU); ctx.fill(); }
    if (!run && !spi) { ctx.fillStyle = v === 1 ? '#bda98a' : '#2a1c14'; ctx.beginPath(); ctx.arc(hx0, hy0, hr * .97, -Math.PI / 2 - 1.25, -Math.PI / 2 + 1.0); ctx.lineTo(hx0, hy0); ctx.closePath(); ctx.fill(); }
    ctx.fillStyle = '#d8d2b8'; ctx.beginPath(); ctx.ellipse(hx0 + hr * .45, hy0 - hr * .25, hr * .3, hr * .22, .5, 0, TAU); ctx.fill(); ctx.strokeStyle = 'rgba(90,15,15,.7)'; ctx.lineWidth = .9; ctx.stroke();
    const mo = hr * (.18 + .12 * Math.max(0, Math.sin(ph * .9 + ph0))); ctx.fillStyle = '#1e0808'; ctx.beginPath(); ctx.ellipse(hx0, hy0 + hr * .62, hr * .42, mo, 0, 0, TAU); ctx.fill(); ctx.fillStyle = '#e6e0c4'; for (let q = -1; q <= 1; q++) ctx.fillRect(hx0 + q * hr * .22 - 1, hy0 + hr * .62 - mo * .8, 2, Math.min(3, mo * .8));
    if (bru) { ctx.fillStyle = '#7a8088'; ctx.beginPath(); ctx.arc(hx0, hy0 - hr * .1, hr * 1.04, -Math.PI / 2 - 1.5, -Math.PI / 2 + 1.5); ctx.closePath(); ctx.fill(); ctx.strokeStyle = 'rgba(0,0,0,.55)'; ctx.stroke(); }
    if (bos) { ctx.fillStyle = '#e8dcc0'; for (const sd of [-1, 1]) { ctx.beginPath(); ctx.moveTo(hx0 + sd * hr * .55, hy0 - hr * .1); ctx.quadraticCurveTo(hx0 + sd * hr * 1.7, hy0 + hr * .1, hx0 + sd * hr * 1.5, hy0 + hr * 1.5); ctx.quadraticCurveTo(hx0 + sd * hr * 1.1, hy0 + hr * .3, hx0 + sd * hr * .2, hy0 + hr * .1); ctx.fill(); } }
    if (spi) { const pu = .8 + .2 * Math.sin(time * 7 + ph0); const g = ctx.createRadialGradient(hx0, hy0 + hr * 1.1, 1, hx0, hy0 + hr * 1.1, hr * .8 * pu); g.addColorStop(0, '#eaff7a'); g.addColorStop(1, '#5a9a1a'); ctx.fillStyle = g; ctx.beginPath(); ctx.arc(hx0, hy0 + hr * 1.1, hr * .75 * pu, 0, TAU); ctx.fill(); ctx.strokeStyle = 'rgba(30,60,10,.6)'; ctx.stroke(); }
    ctx.fillStyle = '#1a0606'; const er = Math.max(1.8, hr * .24); ctx.beginPath(); ctx.arc(hx0 - hr * .38, hy0 + hr * .25, er * 1.25, 0, TAU); ctx.arc(hx0 + hr * .38, hy0 + hr * .25, er * 1.25, 0, TAU); ctx.fill();
    ctx.fillStyle = nz ? nz.eye : bos ? '#ffe44a' : spi ? '#d8ff3a' : '#ff3b2a'; ctx.beginPath(); ctx.arc(hx0 - hr * .38, hy0 + hr * .27, er * .75, 0, TAU); ctx.arc(hx0 + hr * .38, hy0 + hr * .27, er * .75, 0, TAU); ctx.fill();
  }

  if (nz && !f) {
    const P2 = (a, b, c2_, d2) => { ctx.beginPath(); ctx.moveTo(a, b); ctx.lineTo(c2_, d2); };
    if (ty === 'screamer') { ctx.fillStyle = '#120408'; ctx.beginPath(); ctx.ellipse(hx0, hy0 + hr * .5, hr * .55, hr * (.45 + .25 * Math.abs(Math.sin(time * 18 + ph0))), 0, 0, TAU); ctx.fill(); if (z.scr > 0) { ctx.strokeStyle = 'rgba(230,215,255,' + z.scr + ')'; ctx.lineWidth = 1.5; for (let k = 1; k <= 3; k++) { ctx.beginPath(); ctx.arc(hx0, hy0 + hr * .5, hr * (.8 + k * .55), .6, Math.PI - .6); ctx.stroke(); } } }
    else if (ty === 'armored') { ctx.fillStyle = z.armor > 0 ? '#7d8894' : '#5a626b'; rr(-rx * .72, -ry * .85, rx * 1.44, ry * 1.6, 4); ctx.fill(); ctx.strokeStyle = 'rgba(0,0,0,.6)'; ctx.lineWidth = 1.2; ctx.stroke(); ctx.fillStyle = '#c2cad2'; for (const sd of [-1, 1]) { ctx.beginPath(); ctx.arc(sd * rx * .5, -ry * .55, 1.3, 0, TAU); ctx.arc(sd * rx * .5, ry * .4, 1.3, 0, TAU); ctx.fill(); }
      ctx.fillStyle = z.armor > 0 ? '#6a7580' : '#4a5058'; ctx.beginPath(); ctx.arc(hx0, hy0 - hr * .1, hr * 1.08, -Math.PI / 2 - 1.5, -Math.PI / 2 + 1.5); ctx.closePath(); ctx.fill(); ctx.stroke(); ctx.fillStyle = '#0a0a0c'; ctx.fillRect(hx0 - hr * .7, hy0 + hr * .1, hr * 1.4, hr * .22);
      if (!(z.armor > 0)) { ctx.strokeStyle = 'rgba(255,120,40,.8)'; ctx.lineWidth = 1; P2(-rx * .3, -ry * .4, 0, 0); ctx.stroke(); P2(rx * .2, -ry * .3, rx * .05, ry * .2); ctx.stroke(); } }
    else if (ty === 'leaper') { ctx.fillStyle = '#d8cfb0'; for (let k = -2; k <= 2; k++) { ctx.beginPath(); ctx.moveTo(k * r * .24 - 2.5, -ry * .75); ctx.lineTo(k * r * .24, -ry * 1.5 - Math.abs(k) * -.6); ctx.lineTo(k * r * .24 + 2.5, -ry * .75); ctx.fill(); } ctx.strokeStyle = 'rgba(255,208,58,.7)'; ctx.lineWidth = 1; ctx.beginPath(); ctx.arc(hx0, hy0, hr * 1.25, .3, Math.PI - .3); ctx.stroke(); }
    else if (ty === 'necro') { ctx.fillStyle = '#1b0f2e'; ctx.beginPath(); ctx.ellipse(hx0, hy0 - hr * .15, hr * 1.3, hr * 1.2, 0, Math.PI, TAU); ctx.lineTo(hx0 + hr * 1.3, hy0 + hr * .5); ctx.quadraticCurveTo(hx0, hy0 + hr * .1, hx0 - hr * 1.3, hy0 + hr * .5); ctx.closePath(); ctx.fill(); ctx.strokeStyle = 'rgba(190,120,255,.8)'; ctx.lineWidth = 1.1; ctx.stroke(); ctx.fillStyle = nz.eye; for (const sd of [-1, 1]) { ctx.beginPath(); ctx.arc(hx0 + sd * hr * .38, hy0 + hr * .3, hr * .2, 0, TAU); ctx.fill(); }
      const pu = 1 + .2 * Math.sin(time * 6) + (z.sm > 0 ? 1.2 : 0); const og = ctx.createRadialGradient(rx * 1.15, r * .8, 1, rx * 1.15, r * .8, 7 * pu); og.addColorStop(0, '#f0d8ff'); og.addColorStop(1, 'rgba(150,60,230,0)'); ctx.fillStyle = og; ctx.beginPath(); ctx.arc(rx * 1.15, r * .8, 7 * pu, 0, TAU); ctx.fill(); }
    else if (ty === 'frost') { ctx.fillStyle = 'rgba(200,240,255,.85)'; ctx.strokeStyle = 'rgba(40,110,160,.8)'; ctx.lineWidth = 1; for (const sd of [-1, 1]) for (let k = 0; k < 3; k++) { const bx = sd * rx * (.75 + k * .12), by = -ry * .5 + k * ry * .5; ctx.beginPath(); ctx.moveTo(bx, by - 3); ctx.lineTo(bx + sd * (7 + k * 2), by); ctx.lineTo(bx, by + 3); ctx.closePath(); ctx.fill(); ctx.stroke(); } for (let k = -1; k <= 1; k++) { ctx.beginPath(); ctx.moveTo(hx0 + k * hr * .5 - 2.5, hy0 - hr * .7); ctx.lineTo(hx0 + k * hr * .6, hy0 - hr * 1.7 + Math.abs(k) * 4); ctx.lineTo(hx0 + k * hr * .5 + 2.5, hy0 - hr * .7); ctx.fill(); ctx.stroke(); } }
    else if (ty === 'charger') { ctx.fillStyle = '#e8dcc0'; ctx.strokeStyle = 'rgba(0,0,0,.55)'; ctx.lineWidth = 1; for (const sd of [-1, 1]) { ctx.beginPath(); ctx.moveTo(hx0 + sd * hr * .7, hy0 - hr * .1); ctx.quadraticCurveTo(hx0 + sd * hr * 1.9, hy0 + hr * .1, hx0 + sd * hr * 1.6, hy0 + hr * 1.5); ctx.quadraticCurveTo(hx0 + sd * hr * 1.2, hy0 + hr * .3, hx0 + sd * hr * .3, hy0 + hr * .1); ctx.fill(); ctx.stroke(); ctx.fillStyle = '#6a7078'; ctx.beginPath(); ctx.moveTo(sd * rx * .8, -ry * .4); ctx.lineTo(sd * rx * 1.45, -ry * .7); ctx.lineTo(sd * rx * .9, ry * .1); ctx.fill(); ctx.fillStyle = '#e8dcc0'; } if (z.chg || z.cw > 0) { ctx.globalCompositeOperation = 'lighter'; ctx.fillStyle = 'rgba(255,60,30,.35)'; ctx.beginPath(); ctx.arc(0, 0, r * 1.3, 0, TAU); ctx.fill(); ctx.globalCompositeOperation = 'source-over'; } }
    else if (ty === 'splitter') { ctx.strokeStyle = 'rgba(255,240,100,' + (.55 + .3 * Math.sin(time * 5 + ph0)) + ')'; ctx.lineWidth = 1.6; ctx.beginPath(); ctx.moveTo(-rx * .6, -ry * .5); ctx.lineTo(-rx * .1, ry * .1); ctx.lineTo(-rx * .4, ry * .6); ctx.moveTo(rx * .6, -ry * .6); ctx.lineTo(rx * .15, -ry * .05); ctx.lineTo(rx * .5, ry * .5); ctx.stroke(); const g2 = ctx.createRadialGradient(rx * .8, ry * .3, 1, rx * .8, ry * .3, hr * .7); g2.addColorStop(0, mix(nz.skin, '#ffffff', .2)); g2.addColorStop(1, mix(nz.skin, '#000000', .4)); ctx.fillStyle = g2; ctx.beginPath(); ctx.arc(rx * .8, ry * .3, hr * .62, 0, TAU); ctx.fill(); ctx.strokeStyle = 'rgba(0,0,0,.5)'; ctx.lineWidth = 1; ctx.stroke(); ctx.fillStyle = nz.eye; ctx.beginPath(); ctx.arc(rx * .8 - 2, ry * .3 + 1.5, 1.4, 0, TAU); ctx.arc(rx * .8 + 2, ry * .3 + 1.5, 1.4, 0, TAU); ctx.fill(); }
  }
  ctx.restore();
  if (!noBar && z.type === 'boss') drawBossBar(z.x, z.y - z.r - 18, z);
  else if (!noBar && z.mhp > 60 && z.hp < z.mhp) { const w = Math.max(30, r * 2.2), x = z.x - w / 2, y = z.y - r - 12; ctx.fillStyle = 'rgba(0,0,0,.7)'; rr(x - 1, y - 1, w + 2, 7, 3.5); ctx.fill(); const g = ctx.createLinearGradient(0, y, 0, y + 5); g.addColorStop(0, bos ? '#ff8a80' : '#b9f26a'); g.addColorStop(1, bos ? '#c0201a' : '#4f9a22'); ctx.fillStyle = g; rr(x, y, Math.max(3, w * Math.max(0, z.hp / z.mhp)), 5, 2.5); ctx.fill(); }
}
function drawLineup() {
  backdrop(.25, false); const ts = ['walker', 'runner', 'brute', 'bloater', 'crawler', 'spitter', 'boss'];
  ts.forEach((t, i) => { const cx = 70 + (i % 3) * 110, cy = 90 + Math.floor(i / 3) * 190; ctx.save(); ctx.translate(cx, cy); ctx.scale(2.4, 2.4); drawZombie({ type: t, x: 0, y: 0, r: ZT[t].r > 25 ? 20 : ZT[t].r, ph: 1.0, ph0: 1, v: i % 3, hp: 1, mhp: 1, flash: 0, fa: Math.PI / 2 }, true); ctx.restore(); text(t, cx, cy + 62, 11, '#fff'); });
  ctx.save(); ctx.translate(200, 520); drawZombie({ type: 'walker', x: 0, y: 0, r: 13, ph: 2, ph0: 2, v: 1, hp: 1, mhp: 1, flash: 0, fa: 0 }, true); ctx.restore();
  for (let k = 0; k < 4; k++) drawFig(60 + k * 85, 520 + 80, -1.57, { gear: playerGear([{ a: 0, h: 0, d: 0, r: 0, t: 0, m: 0, c: 0 }, { a: 2, h: 3, d: 3, r: 3, t: 2, m: 1, c: 2 }, { a: 5, h: 6, d: 6, r: 6, t: 4, m: 3, c: 4 }, { a: 8, h: 10, d: 10, r: 10, t: 8, m: 6, c: 8 }][k]), wep: 'rifle', sc: 2 });
}

/* ---------- art: drops ---------- */
function dropColor(d) { return d.kind === 'weapon' ? WEAPONS[d.w].col : d.kind === 'heal' ? '#ff5a6a' : '#ffe03a'; }
function drawDropBox(d) {
  const y = d.y + Math.sin(d.ph) * 2.5; if (d.life < 3 && Math.floor(d.life * 6) % 2) return; const col = dropColor(d);
  ctx.save(); ctx.translate(d.x, y);
  ctx.fillStyle = 'rgba(0,0,0,.4)'; ctx.beginPath(); ctx.ellipse(3, 13, 16, 6, 0, 0, TAU); ctx.fill();
  const g = ctx.createLinearGradient(0, -13, 0, 13); g.addColorStop(0, '#4a525c'); g.addColorStop(1, '#1d2127'); ctx.fillStyle = g; rr(-17, -13, 34, 26, 6); ctx.fill();
  ctx.strokeStyle = col; ctx.lineWidth = 2.5; rr(-17, -13, 34, 26, 6); ctx.stroke(); ctx.fillStyle = 'rgba(255,255,255,.12)'; rr(-15, -11, 30, 8, 4); ctx.fill();
  ctx.fillStyle = col; for (const [a, b] of [[-13, -9], [13, -9], [-13, 9], [13, 9]]) { ctx.beginPath(); ctx.arc(a, b, 1.5, 0, TAU); ctx.fill(); }
  if (d.kind === 'heal') { ctx.fillStyle = '#fff'; rr(-10, -10, 20, 20, 4); ctx.fill(); ctx.fillStyle = '#e8283a'; ctx.fillRect(-2.5, -7, 5, 14); ctx.fillRect(-7, -2.5, 14, 5); }
  else if (d.kind === 'nuke') { ctx.fillStyle = '#ffe03a'; rr(-12, -9, 24, 18, 4); ctx.fill(); ctx.fillStyle = '#111'; for (let k = 0; k < 3; k++) { ctx.beginPath(); ctx.moveTo(0, 0); ctx.arc(0, 0, 8, k * 2.0944 - .5, k * 2.0944 + .55); ctx.closePath(); ctx.fill(); } ctx.fillStyle = '#ffe03a'; ctx.beginPath(); ctx.arc(0, 0, 2.4, 0, TAU); ctx.fill(); }
  else { ctx.save(); ctx.rotate(Math.PI / 2); ctx.scale(.78, .78); ctx.translate(0, 3); wsprite(d.w, 0); ctx.restore(); }
  ctx.restore();
}
function drawDrop(d) { drawDropBox(d); if (d.life < 3 && Math.floor(d.life * 6) % 2) return; const y = d.y + Math.sin(d.ph) * 2.5, lab = d.kind === 'weapon' ? T('w_' + d.w) : d.kind === 'heal' ? T('health') : T('nuke'); ctx.font = 'bold 10px ' + FONT; const tw = ctx.measureText(lab).width + 12; ctx.fillStyle = 'rgba(0,0,0,.7)'; rr(d.x - tw / 2, y + 16, tw, 14, 7); ctx.fill(); text(lab, d.x, y + 23.5, 10, dropColor(d), null, true, false); }
function drawDropFx(d) {
  if (d.life < 3 && Math.floor(d.life * 6) % 2) return; const col = dropColor(d), y = d.y + Math.sin(d.ph) * 2.5, pu = .5 + .5 * Math.sin(d.ph * 1.3);
  ctx.globalCompositeOperation = 'lighter';
  const g = ctx.createLinearGradient(0, y - 80, 0, y); g.addColorStop(0, rgba(col, 0)); g.addColorStop(1, rgba(col, .38)); ctx.fillStyle = g; ctx.fillRect(d.x - 7, y - 80, 14, 80);
  drawGlow(d.x, y, 34 + pu * 8, col, .55);
  ctx.strokeStyle = rgba(col, .6 * (1 - pu)); ctx.lineWidth = 2; ctx.beginPath(); ctx.ellipse(d.x, y + 10, 14 + pu * 14, 5 + pu * 5, 0, 0, TAU); ctx.stroke();
  ctx.globalCompositeOperation = 'source-over';
}

/* ---------- art: scene ---------- */
const decals = [];
const lightCv = document.createElement('canvas'), lctx = lightCv.getContext('2d');
const fogCache = {};
function fogTex(col) {
  if (fogCache[col]) return fogCache[col]; const c = document.createElement('canvas'); c.width = W; c.height = 256; const g = c.getContext('2d'), R = rng(77);
  for (let i = 0; i < 26; i++) { const x = R() * W, y = R() * 256, r = 40 + R() * 70; for (const ox of [-W, 0, W]) for (const oy of [-256, 0, 256]) { const gr = g.createRadialGradient(x + ox, y + oy, 0, x + ox, y + oy, r); gr.addColorStop(0, rgba(col, .16)); gr.addColorStop(1, rgba(col, 0)); g.fillStyle = gr; g.fillRect(x + ox - r, y + oy - r, r * 2, r * 2); } }
  return fogCache[col] = c;
}
function groundAt(bi, sc) { const b = getBiome(bi), off = ((sc % TH) + TH) % TH; ctx.drawImage(b.tile, 0, 0, W * TS, TH * TS, 0, off - TH, W, TH); if (off < H) ctx.drawImage(b.tile, 0, 0, W * TS, TH * TS, 0, off, W, TH); return off; }
function overAt(bi, sc) { const b = getBiome(bi); if (!b.over) return; const off = ((sc % TH) + TH) % TH; ctx.drawImage(b.over, 0, 0, W * TS, TH * TS, 0, off - TH, W, TH); if (off < H) ctx.drawImage(b.over, 0, 0, W * TS, TH * TS, 0, off, W, TH); }
function biomeLights(bi, off, out) { const b = getBiome(bi); for (const L of b.lights) for (let k = -1; k <= 0; k++) { const y = L.y + off + k * TH; if (y > -L.r && y < H + L.r) out.push({ x: L.x, y, r: L.r * (L.flick ? .9 + .1 * Math.sin(time * 19 + L.x) : 1), out: .85, col: L.col, add: L.pulse ? .22 + .2 * Math.sin(time * 3) : .3 }); } }
function lightPass(list, bi) {
  const d = BIOMES[bi], LW = Math.ceil(W / 2), LH = Math.ceil(H / 2); if (lightCv.width !== LW || lightCv.height !== LH) { lightCv.width = LW; lightCv.height = LH; }
  lctx.globalCompositeOperation = 'source-over'; lctx.clearRect(0, 0, LW, LH); lctx.fillStyle = rgba(d.amb, d.ambA); lctx.fillRect(0, 0, LW, LH);
  lctx.globalCompositeOperation = 'destination-out'; const gw = glow('#ffffff');
  for (const l of list) if (l.out) { lctx.globalAlpha = l.out; lctx.drawImage(gw, (l.x - l.r) / 2, (l.y - l.r) / 2, l.r, l.r); }
  lctx.globalAlpha = 1; lctx.globalCompositeOperation = 'source-over';
  ctx.drawImage(lightCv, -6, -6, W + 12, H + 12);
  ctx.globalCompositeOperation = 'lighter'; for (const l of list) if (l.add) { ctx.globalAlpha = l.add; ctx.drawImage(glow(l.col), l.x - l.r * (l.ar || .8), l.y - l.r * (l.ar || .8), l.r * 2 * (l.ar || .8), l.r * 2 * (l.ar || .8)); }
  ctx.globalAlpha = 1; ctx.globalCompositeOperation = 'source-over';
}
function atmos(bi) {
  const d = BIOMES[bi], ft = fogTex(d.fog); ctx.globalAlpha = .55;
  for (const [sp, dx, a] of [[11, 0, 1], [19, 60, .7]]) { const oy = (time * sp) % 256, ox = Math.sin(time * .15 + dx) * 30 - 10; ctx.globalAlpha = .5 * a; for (let y = oy - 256; y < H; y += 256) ctx.drawImage(ft, ox, y, W, 256); }
  ctx.globalAlpha = 1; ctx.globalCompositeOperation = 'lighter';
  for (let i = 0; i < 24; i++) { const x = (i * 97 + Math.sin(time * .4 + i) * 20 + time * (6 + i % 5)) % W, y = (i * 61 + time * (10 + i % 7)) % H; ctx.globalAlpha = .25 + .2 * Math.sin(time * 2 + i); ctx.drawImage(glow(d.dust), x - 3, y - 3, 6, 6); }
  ctx.globalAlpha = 1; ctx.globalCompositeOperation = 'source-over';
}
function vignette() { const g = ctx.createRadialGradient(W / 2, H / 2, H * .3, W / 2, H / 2, H * .78); g.addColorStop(0, 'rgba(0,0,0,0)'); g.addColorStop(1, 'rgba(0,0,0,.6)'); ctx.fillStyle = g; ctx.fillRect(0, 0, W, H); }
function drawBullet(b) {
  const L = b.col === '#4dd0e1' ? .09 : b.pierce > 0 ? .05 : .035, tx = b.x - b.vx * L, ty = b.y - b.vy * L;
  const g = ctx.createLinearGradient(b.x, b.y, tx, ty); g.addColorStop(0, '#ffffff'); g.addColorStop(.25, b.col); g.addColorStop(1, rgba(b.col, 0));
  ctx.strokeStyle = g; ctx.lineWidth = b.r * 1.7; ctx.lineCap = 'round'; ctx.beginPath(); ctx.moveTo(b.x, b.y); ctx.lineTo(tx, ty); ctx.stroke();
  if (b.aoe) { ctx.save(); ctx.translate(b.x, b.y); ctx.rotate(Math.atan2(b.vy, b.vx) + Math.PI / 2); ctx.fillStyle = '#6b7a45'; rr(-3, -8, 6, 14, 2); ctx.fill(); ctx.fillStyle = '#e64a3a'; ctx.beginPath(); ctx.moveTo(-3, -8); ctx.lineTo(0, -13); ctx.lineTo(3, -8); ctx.fill(); ctx.restore(); }
}
function bulletFx(b) { if (b.sk) { const sp = Math.hypot(b.vx, b.vy) || 1, ux = b.vx / sp, uy = b.vy / sp; for (let i = 1; i <= 4; i++) { ctx.globalAlpha = .5 / i; ctx.drawImage(glow(b.sk.c2), b.x - ux * i * 6 - b.r * 4, b.y - uy * i * 6 - b.r * 4, b.r * 8, b.r * 8); } ctx.globalAlpha = .9; ctx.drawImage(glow(b.sk.c3), b.x - b.r * 3, b.y - b.r * 3, b.r * 6, b.r * 6); ctx.globalAlpha = 1; return; } ctx.globalAlpha = .7; ctx.drawImage(glow(b.col), b.x - b.r * 5, b.y - b.r * 5, b.r * 10, b.r * 10); ctx.globalAlpha = 1; }
function drawParts(add) {
  for (const p of parts) {
    const k = p.k, a = clamp(p.t * 3, 0, 1);
    if (p.ring) { if (!add) continue; const f = 1 - clamp(p.t / (p.t0 || .4), 0, 1); ctx.strokeStyle = rgba(p.col.length === 7 ? p.col : '#ffb300', clamp(1 - f, 0, 1) * .9); ctx.lineWidth = 5 * (1 - f) + 1; ctx.beginPath(); ctx.arc(p.x, p.y, p.ring * (.15 + f * .85), 0, TAU); ctx.stroke(); if (p.ring >= 300) { ctx.fillStyle = 'rgba(255,250,200,' + clamp(p.t * 1.6, 0, .75) + ')'; ctx.fillRect(0, 0, W, H); } continue; }
    if (k === 'fire' || k === 'spark' || k === 'pring') { if (!add) continue; }
    else if (add) continue;
    if (k === 'smoke') { const f = 1 - p.t / p.t0; ctx.globalAlpha = (1 - f) * (p.al || .35); ctx.fillStyle = p.col; ctx.beginPath(); ctx.arc(p.x, p.y, p.r * (1 + f * 2.2), 0, TAU); ctx.fill(); ctx.globalAlpha = 1; }
    else if (k === 'fire') { const f = p.t / p.t0; ctx.globalAlpha = clamp(f * 1.4, 0, 1); ctx.drawImage(glow(p.col), p.x - p.r * 3 * f - 2, p.y - p.r * 3 * f - 2, p.r * 6 * f + 4, p.r * 6 * f + 4); ctx.globalAlpha = 1; }
    else if (k === 'spark') { ctx.strokeStyle = p.col; ctx.globalAlpha = a; ctx.lineWidth = p.r; ctx.lineCap = 'round'; ctx.beginPath(); ctx.moveTo(p.x, p.y); ctx.lineTo(p.x - p.vx * .035, p.y - p.vy * .035); ctx.stroke(); ctx.globalAlpha = 1; }
    else if (k === 'pring') { const f = 1 - p.t / p.t0; ctx.strokeStyle = rgba(p.col, 1 - f); ctx.lineWidth = 2.5; ctx.beginPath(); ctx.arc(p.x, p.y, 8 + f * 34, 0, TAU); ctx.stroke(); }
    else if (k === 'casing') { ctx.save(); ctx.translate(p.x, p.y); ctx.rotate(p.rot + p.t * 14); ctx.globalAlpha = a; ctx.fillStyle = '#e0b84a'; ctx.fillRect(-2, -1, 4, 2); ctx.restore(); ctx.globalAlpha = 1; }
    else if (k === 'gib') { ctx.save(); ctx.translate(p.x, p.y); ctx.rotate(p.rot + p.t * 6); ctx.globalAlpha = a; ctx.fillStyle = p.col; ctx.fillRect(-p.r, -p.r * .7, p.r * 2, p.r * 1.4); ctx.fillStyle = 'rgba(0,0,0,.25)'; ctx.fillRect(-p.r, 0, p.r * 2, p.r * .7); ctx.restore(); ctx.globalAlpha = 1; }
    else { ctx.fillStyle = p.col; ctx.globalAlpha = a; ctx.beginPath(); ctx.arc(p.x, p.y, p.r, 0, TAU); ctx.fill(); ctx.globalAlpha = 1; }
  }
}
function drawDecals() {
  for (const d of decals) {
    if (d.kind === 'scorch') { const g = ctx.createRadialGradient(d.x, d.y, 2, d.x, d.y, d.r); g.addColorStop(0, 'rgba(0,0,0,.75)'); g.addColorStop(.6, 'rgba(10,8,6,.5)'); g.addColorStop(1, 'rgba(0,0,0,0)'); ctx.fillStyle = g; ctx.fillRect(d.x - d.r, d.y - d.r, d.r * 2, d.r * 2); }
    else { ctx.fillStyle = d.col; for (const b of d.b) { ctx.beginPath(); ctx.arc(d.x + b[0], d.y + b[1], b[2], 0, TAU); ctx.fill(); } }
  }
}
function worldLights(bi, off) {
  const L = []; biomeLights(bi, off, L);
  L.push({ x: P.x, y: P.y - 8, r: 280, out: .95, col: '#ffe6bd', add: .1 });
  if (P.flash > 0) { const m = muzzlePos(); L.push({ x: m.x, y: m.y, r: 170, out: .8, col: WEAPONS[P.wep].col, add: .55, ar: .55 }); }
  let n = 0; for (const b of bs) { if ((n++) % 2 && bs.length > 16) continue; L.push({ x: b.x, y: b.y, r: 54, out: .5, col: b.col, add: 0 }); }
  for (const q of eb) L.push({ x: q.x, y: q.y, r: 46, out: .5, col: q.fr ? '#7ad8ff' : '#9aff3a', add: 0 });
  for (const d of ds) L.push({ x: d.x, y: d.y, r: 80, out: .75, col: dropColor(d), add: .3 });
  for (const z of zs) { if (z.type === 'boss') L.push({ x: z.x, y: z.y, r: 130, out: .5, col: '#ff2a1a', add: .5, ar: 1 }); else if (z.type === 'bloater') L.push({ x: z.x, y: z.y, r: 56, out: .45, col: '#9aff3a', add: .35 }); L.push({ x: z.x, y: z.y + z.r * .7, r: 13, out: 0, col: z.type === 'boss' ? '#ffe44a' : '#ff3b2a', add: .8, ar: 1 }); }
  let q = 0; for (const p of parts) { if (p.ring && p.ring < 300) L.push({ x: p.x, y: p.y, r: p.ring * 2.2, out: .9 * clamp(p.t * 3, 0, 1), col: '#ff9a30', add: .5 * clamp(p.t * 3, 0, 1) }); else if (p.k === 'fire' && (q++ % 3) === 0) L.push({ x: p.x, y: p.y, r: 60, out: .5, col: '#ff8a30', add: .25 }); }
  return L;
}
let curBiome = 0;
function drawWorld() {
  if (UIW) return;
  if (window.ZR_3D) { draw3dOverlay(); return; }
  const bi = biomeOf(wv.n); ctx.save();
  if (shake > 0 && cfg.shake) ctx.translate(rnd(-shake, shake) * .5, rnd(-shake, shake) * .5);
  const off = groundAt(bi, scroll); drawDecals(); for (const o of obs) drawObs(o);
  for (const d of ds) drawDrop(d);
  zs.slice().sort((a, b) => a.y - b.y).forEach(z => drawZombie(z)); drawPlayer();
  for (const b of bs) drawBullet(b); drawEnemyBullets(false);
  overAt(bi, scroll * 1.25 + 40);
  drawParts(false);
  lightPass(worldLights(bi, off), bi);
  ctx.globalCompositeOperation = 'lighter'; for (const b of bs) bulletFx(b); drawEnemyBullets(true); if (lvl('dmg') >= 5 && zs.length) { const m = muzzlePos(), g = ctx.createLinearGradient(m.x, m.y, m.x + Math.cos(P.ang) * 170, m.y + Math.sin(P.ang) * 170); g.addColorStop(0, 'rgba(255,50,50,.6)'); g.addColorStop(1, 'rgba(255,50,50,0)'); ctx.strokeStyle = g; ctx.lineWidth = 1.2; ctx.beginPath(); ctx.moveTo(m.x, m.y); ctx.lineTo(m.x + Math.cos(P.ang) * 170, m.y + Math.sin(P.ang) * 170); ctx.stroke(); } ctx.globalCompositeOperation = 'source-over';
  for (const d of ds) drawDropFx(d);
  ctx.globalCompositeOperation = 'lighter'; if (P.flash > 0) { const m = muzzlePos(); ctx.save(); ctx.translate(m.x, m.y); ctx.rotate(P.ang + Math.PI / 2); ctx.fillStyle = '#fff3b0'; ctx.beginPath(); ctx.moveTo(0, -16); ctx.lineTo(-3, -4); ctx.lineTo(-9, -8); ctx.lineTo(-4, 1); ctx.lineTo(4, 1); ctx.lineTo(9, -8); ctx.lineTo(3, -4); ctx.closePath(); ctx.fill(); ctx.restore(); { const sd = skinDef('w'); drawGlow(m.x, m.y, sd.fx ? 40 : 22, (sd.fx && sd.fl) || WEAPONS[P.wep].col, .9); } }
  ctx.globalCompositeOperation = 'source-over';
  drawParts(true); atmos(bi);
  for (const t of texts) { ctx.globalAlpha = clamp(t.t * 2, 0, 1); text(t.s, t.x, t.y, t.big ? 17 : 14, t.col); ctx.globalAlpha = 1; }
  ctx.restore();
  vignette();
  if (P.hp < P.maxhp * .3) { const a = .12 + .08 * Math.sin(time * 6); const g = ctx.createRadialGradient(W / 2, H / 2, H * .3, W / 2, H / 2, H * .7); g.addColorStop(0, 'rgba(160,0,0,0)'); g.addColorStop(1, 'rgba(200,0,0,' + (a * 3) + ')'); ctx.fillStyle = g; ctx.fillRect(0, 0, W, H); }
  if (P.hurt > 0) { ctx.fillStyle = 'rgba(255,20,20,' + (P.hurt * .55) + ')'; ctx.fillRect(0, 0, W, H); }
  if (wv.fade > 0) { ctx.fillStyle = 'rgba(0,0,0,' + clamp(wv.fade, 0, 1) + ')'; ctx.fillRect(0, 0, W, H); }
}


/* ---------- art: obstacles ---------- */
function drawObs(o) {
  const w = o.w, h = o.h; ctx.save(); ctx.translate(o.x, o.y);
  if (o.t === 'car') { carTop(ctx, 0, 0, 0, o.col); }
  else if (o.t === 'barrier') {
    ctx.fillStyle = 'rgba(0,0,0,.4)'; rr(-w / 2 + 4, -h / 2 + 5, w, h, 4); ctx.fill();
    const hz = w >= h, g = hz ? ctx.createLinearGradient(0, -h / 2, 0, h / 2) : ctx.createLinearGradient(-w / 2, 0, w / 2, 0); g.addColorStop(0, '#c4c6c8'); g.addColorStop(.5, '#9a9da0'); g.addColorStop(1, '#6a6d72');
    ctx.fillStyle = g; rr(-w / 2, -h / 2, w, h, 4); ctx.fill(); ctx.strokeStyle = 'rgba(0,0,0,.6)'; ctx.lineWidth = 1.2; ctx.stroke();
    ctx.fillStyle = 'rgba(255,255,255,.28)'; if (hz) ctx.fillRect(-w / 2 + 3, -h / 2 + 2, w - 6, 2.5); else ctx.fillRect(-w / 2 + 2, -h / 2 + 3, 2.5, h - 6);
    ctx.save(); rr(-w / 2, -h / 2, w, h, 4); ctx.clip(); ctx.fillStyle = '#d8a820'; const n = 3;
    for (const end of [-1, 1]) for (let i = 0; i < n; i++) { if (i % 2) continue; if (hz) ctx.fillRect(end * (w / 2 - 6) - 3 + i * 0, -h / 2, 6, h); }
    if (!hz) { ctx.fillStyle = '#d8a820'; ctx.fillRect(-w / 2, -h / 2 + 4, w, 6); ctx.fillRect(-w / 2, h / 2 - 10, w, 6); }
    ctx.fillStyle = '#17181a'; if (hz) { ctx.fillRect(-w / 2 + 14, -2, w - 28, 4); } else ctx.fillRect(-2, -h / 2 + 14, 4, h - 28);
    ctx.restore();
  }
  else if (o.t === 'sand') {
    ctx.fillStyle = 'rgba(0,0,0,.38)'; rr(-w / 2 + 4, -h / 2 + 5, w, h, 8); ctx.fill();
    for (let row = 0; row < 2; row++) for (let i = 0; i < 4; i++) { const bx = -w / 2 + (i + .5 + (row ? .5 : 0)) * (w / 4.2), by = row ? h * .22 : -h * .22; if (bx > w / 2) continue; const g = ctx.createRadialGradient(bx - 3, by - 3, 1, bx, by, w / 6); g.addColorStop(0, '#d8c490'); g.addColorStop(1, '#8a7646'); ctx.fillStyle = g; ctx.beginPath(); ctx.ellipse(bx, by, w / 8.2, h * .33, 0, 0, TAU); ctx.fill(); ctx.strokeStyle = 'rgba(60,45,20,.6)'; ctx.lineWidth = 1; ctx.stroke(); ctx.beginPath(); ctx.moveTo(bx - w / 14, by); ctx.lineTo(bx + w / 14, by); ctx.stroke(); }
  }
  else {
    ctx.fillStyle = 'rgba(0,0,0,.2)'; ctx.beginPath(); ctx.ellipse(0, 3, w / 2, h / 2 + 3, 0, 0, TAU); ctx.fill();
    ctx.strokeStyle = '#a8adb4'; ctx.lineWidth = 1.2; for (let row = 0; row < 2; row++) { ctx.beginPath(); for (let i = 0; i <= 24; i++) { const x = -w / 2 + i * w / 24; ctx.lineTo(x, (row ? 1 : -1) * 4 + Math.sin(i * 2.1 + row) * 6); } ctx.stroke(); }
    ctx.strokeStyle = '#6f757c'; ctx.lineWidth = 1; for (let i = 0; i < 14; i++) { const x = -w / 2 + 4 + i * (w - 8) / 13, y = Math.sin(i * 2.3) * 7; ctx.beginPath(); ctx.moveTo(x - 2, y - 2); ctx.lineTo(x + 2, y + 2); ctx.moveTo(x + 2, y - 2); ctx.lineTo(x - 2, y + 2); ctx.stroke(); }
    for (const s of [-1, 1]) { ctx.fillStyle = '#5a4630'; ctx.fillRect(s * (w / 2 - 3) - 2.5, -h / 2 + 2, 5, h - 4); ctx.fillStyle = '#d83a2a'; ctx.fillRect(s * (w / 2 - 3) - 5, -h / 2 + 2, 6, 4); }
  }
  if (o.hit > 0) { ctx.fillStyle = 'rgba(255,255,255,' + clamp(o.hit * 5, 0, .5) + ')'; rr(-w / 2, -h / 2, w, h, 4); ctx.fill(); }
  if (o.t !== 'wire' && o.hp < o.mhp * .55) { ctx.strokeStyle = 'rgba(0,0,0,.65)'; ctx.lineWidth = 1.3; const R = rng(Math.floor(o.seed * 1000)); for (let k = 0; k < (o.hp < o.mhp * .25 ? 5 : 2); k++) { let x = (R() - .5) * w * .7, y = (R() - .5) * h * .6; ctx.beginPath(); ctx.moveTo(x, y); for (let q = 0; q < 4; q++) { x += (R() - .5) * 12; y += (R() - .5) * 12; ctx.lineTo(x, y); } ctx.stroke(); } }
  ctx.restore();
  if (o.t !== 'wire' && o.hp < o.mhp) { const bw = Math.min(40, w), x = o.x - bw / 2, y = o.y - h / 2 - 8; ctx.fillStyle = 'rgba(0,0,0,.6)'; ctx.fillRect(x, y, bw, 3); ctx.fillStyle = o.hp > o.mhp * .5 ? '#9ad05a' : '#e0a030'; ctx.fillRect(x, y, bw * clamp(o.hp / o.mhp, 0, 1), 3); }
}
function drawEnemyBullets(add) {
  for (const q of eb) { if (add) { ctx.drawImage(glow(q.fr ? '#7ad8ff' : '#9aff3a'), q.x - 14, q.y - 14, 28, 28); continue; } const g = ctx.createRadialGradient(q.x - 1.5, q.y - 1.5, 1, q.x, q.y, 6); g.addColorStop(0, q.fr ? '#e6fbff' : '#eaffa0'); g.addColorStop(1, q.fr ? '#2a7ab0' : '#4a9a1a'); ctx.fillStyle = g; ctx.beginPath(); ctx.arc(q.x, q.y, 5.5, 0, TAU); ctx.fill(); ctx.strokeStyle = 'rgba(20,50,5,.6)'; ctx.lineWidth = 1; ctx.stroke(); }
}

/* ---------- art: HUD ---------- */
function drawHUD() {
  if (UIW) return;
  glass(8, 8, 188, 50, 12);
  iconHeart(24, 22, 7);
  const bx = 38, bw = 148, f = clamp(P.hp / P.maxhp, 0, 1);
  ctx.fillStyle = 'rgba(0,0,0,.55)'; rr(bx, 15, bw, 14, 7); ctx.fill();
  const c0 = f > .5 ? '#7bea6a' : f > .25 ? '#ffd24a' : '#ff6a5a', c1 = f > .5 ? '#2f9a3a' : f > .25 ? '#c98a10' : '#b3261e';
  const hg = ctx.createLinearGradient(0, 15, 0, 29); hg.addColorStop(0, c0); hg.addColorStop(1, c1); ctx.fillStyle = hg; rr(bx, 15, Math.max(8, bw * f), 14, 7); ctx.fill();
  ctx.fillStyle = 'rgba(255,255,255,.25)'; rr(bx + 2, 16, Math.max(4, bw * f - 4), 4, 2); ctx.fill();
  text(Math.max(0, Math.ceil(P.hp)) + ' / ' + P.maxhp, bx + bw / 2, 22.5, 10, '#fff');
  const tot = wv.total || 1, prog = clamp(1 - (wv.toSpawn + zs.length + (wv.boss ? 1 : 0)) / tot, 0, 1);
  ctx.fillStyle = 'rgba(0,0,0,.55)'; rr(bx, 40, bw, 8, 4); ctx.fill();
  const pg = ctx.createLinearGradient(0, 40, 0, 48); pg.addColorStop(0, '#ffcf6a'); pg.addColorStop(1, '#e0801a'); ctx.fillStyle = pg; rr(bx, 40, Math.max(6, bw * (wv.state === 'clear' ? 1 : prog)), 8, 4); ctx.fill();
  iconUp('dmg', 24, 44, 8, '#ffb74d');
  text(T('wave') + ' ' + wv.n, 12, 74, 16, '#fff', 'left'); text(T('score') + ' ' + G.score, 12, 93, 12, '#d6e0e6', 'left'); { const ri = rankIdx(wv.n); rankBadge(22, 117, ri, 9); text(rankName(ri), 36, 118, 12, RANKS[ri].c, 'left'); }
  const cs = String(coinsShown()); ctx.font = 'bold 14px ' + FONT; const cw = Math.max(52, ctx.measureText(cs).width + 38);
  glass(W - 52 - cw, 8, cw, 34, 12); iconCoin(W - 52 - cw + 17, 25, 8.5); text(cs, W - 52 - cw + 30, 25.5, 14, '#ffd54a', 'left_abs');
  btns.push({ x: W - 44, y: 8, w: 36, h: 34, fn: () => { state = 'pause'; } }); glass(W - 44, 8, 36, 34, 12); ctx.fillStyle = '#fff'; rr(W - 33, 17, 5, 16, 2); ctx.fill(); rr(W - 24, 17, 5, 16, 2); ctx.fill();
  const w = WEAPONS[P.wep]; const px = W / 2 - 90, py = H - 46; glass(px, py, 180, 34, 12, .55);
  ctx.save(); ctx.translate(px + 26, py + 17); ctx.rotate(Math.PI / 2); ctx.scale(.7, .7); ctx.translate(0, 6); wsprite(P.wep, 0); ctx.restore();
  text(T('w_' + P.wep) + (P.wlvl ? ' LV' + (P.wlvl + 1) : ''), px + 50, py + 12, 12, w.col, 'left_abs'); { const wl = wlv(P.wep); for (let i = 0; i < 5; i++) star(px + 124 + i * 11, py + 12, 4.2, i < wl ? w.col : 'rgba(255,255,255,.2)'); }
  if (P.wep !== 'pistol') { const mt = 18 + 3 * lvl('time'); ctx.fillStyle = 'rgba(0,0,0,.6)'; rr(px + 50, py + 21, 120, 6, 3); ctx.fill(); ctx.fillStyle = w.col; rr(px + 50, py + 21, Math.max(4, 120 * clamp(P.wt / mt, 0, 1)), 6, 3); ctx.fill(); } else text('\u221E', px + 110, py + 24, 14, '#cfd8dc');
  drawAbilityBtn();
  if (G.streak >= 3) { ctx.globalAlpha = clamp(G.streakT, 0, 1); text(T('combo') + ' x' + G.streak, W - 12, 62, 15, G.streak >= 20 ? '#ff7a4a' : '#ffe082', 'right'); ctx.globalAlpha = 1; }
  if (G.banner) { const a = clamp(G.banner.t * 2, 0, 1); ctx.globalAlpha = a; title(G.banner.s, W / 2, H * .22, 28, '#ffe9a0', '#e0780f', '#ff9a20'); ctx.globalAlpha = 1; }
  if (wv.state === 'banner') {
    const a = clamp(wv.timer / .5, 0, 1), sl = clamp((2.2 - wv.timer) / .35, 0, 1), bossW = wv.n % 5 === 0; ctx.globalAlpha = Math.min(1, (a > 0 ? a + .2 : 1) * sl);
    const yy = H * .33 - (1 - sl) * 14; if (wv.mod) text(T('mod_' + wv.mod), W / 2, yy - 40, 18, '#ff8a5a'); title(bossW ? T('bossWave') + ' ' + wv.n : T('wave') + ' ' + wv.n, W / 2, yy, bossW ? 36 : 44, bossW ? '#ff9a8a' : '#ffffff', bossW ? '#e02a20' : '#9ad0ff', bossW ? '#ff2a1a' : null);
    if ((wv.n - 1) % 5 === 0) text(T('b_' + BIOMES[biomeOf(wv.n)].key), W / 2, yy + 34, 15, '#ffd54a');
    if (wv.rankUp) { const ri = rankIdx(wv.n); rankBadge(W / 2, yy - 88, ri, 22); text(T('rankUp') + ' ' + rankName(ri), W / 2, yy - 60, 17, RANKS[ri].c, null, true); }
    if (wv.n === 1) text(T('abHint'), W / 2, yy + 74, 11, HERO[P.ch].col, null, true);
    text(wv.n === 1 ? T('tutorial') : T('getReady'), W / 2, yy + ((wv.n - 1) % 5 === 0 ? 56 : 36), 13, '#d6e0e6', null, false); ctx.globalAlpha = 1;
  } else if (wv.state === 'clear') { title(T('cleared'), W / 2, H * .33, 32, '#d8ff9a', '#4aa82a', '#7aff4a'); iconCoin(W / 2 - 40, H * .33 + 34, 8); text(T('coinsPlus', { n: wv.bonus }), W / 2 + 6, H * .33 + 34, 15, '#ffd54a'); }
}

/* ---------- art: menus ---------- */
const levelOf = () => 1 + Math.floor(Math.sqrt(save.kills / 25));
function uiBegin() { UIOY = Math.round((H - 640) / 2); ctx.save(); ctx.translate(0, UIOY); }
function uiEnd() { ctx.restore(); }
let menuZ = null;
function draw3dOverlay() {
  const bs3 = window.ZR_BOSS_SCREEN; if (bs3) for (const b of bs3) drawBossBar(b.x, b.y, b.z);
  for (const t of texts) { ctx.globalAlpha = clamp(t.t * 2, 0, 1); text(t.s, t.x, t.y, t.big ? 17 : 14, t.col); ctx.globalAlpha = 1; }
  if (P.hp < P.maxhp * .3) { const a = .12 + .08 * Math.sin(time * 6); const g = ctx.createRadialGradient(W / 2, H / 2, H * .3, W / 2, H / 2, H * .7); g.addColorStop(0, 'rgba(160,0,0,0)'); g.addColorStop(1, 'rgba(200,0,0,' + (a * 3) + ')'); ctx.fillStyle = g; ctx.fillRect(0, 0, W, H); }
  if (P.hurt > 0) { ctx.fillStyle = 'rgba(255,20,20,' + (P.hurt * .4) + ')'; ctx.fillRect(0, 0, W, H); }
  if (wv.fade > 0) { ctx.fillStyle = 'rgba(0,0,0,' + clamp(wv.fade, 0, 1) + ')'; ctx.fillRect(0, 0, W, H); }
}
function backdrop(dim, live) {
  if (window.ZR_3D) { ctx.fillStyle = 'rgba(2,4,8,' + Math.max(0, dim - .1) + ')'; ctx.fillRect(0, 0, W, H); return; }
  const bi = live ? 0 : biomeOf(P && state !== 'menu' ? wv.n : 1), sc = time * 26, off = groundAt(bi, sc), L = []; biomeLights(bi, off, L);
  if (live) {
    if (!menuZ) { menuZ = []; const ts = ['walker', 'walker', 'runner', 'brute', 'walker', 'bloater']; for (let i = 0; i < 6; i++) menuZ.push({ type: ts[i], x: 40 + (i * 61) % 280, y: -40 + (i * 137) % 760, r: ZT[ts[i]].r, ph: i * 1.7, ph0: i, v: i, hp: 1, mhp: 1, flash: 0, sp: 18 + (i % 3) * 8 }); }
    for (const z of menuZ) { z.y += z.sp * (1 / 60) * 1; z.ph += .06 * (z.sp / 18); if (z.y > H + 50) { z.y = -50; z.x = 40 + Math.random() * 280; } }
    for (const z of menuZ) drawZombie(z, true); overAt(bi, sc * 1.25 + 40);
    for (const z of menuZ) L.push({ x: z.x, y: z.y + z.r * .7, r: 13, out: 0, col: '#ff3b2a', add: .8, ar: 1 });
    L.push({ x: W / 2, y: H * .3, r: 300, out: .5, col: '#ffffff', add: 0 });
  }
  lightPass(L, bi); atmos(bi); vignette();
  ctx.fillStyle = 'rgba(2,4,8,' + dim + ')'; ctx.fillRect(0, 0, W, H);
}
function drawMenu() {
  backdrop(.38, true); uiBegin();
  const tb = Math.sin(time * 1.6) * 1.5;
  title(CFG.title1, W / 2, 92 + tb, 58, '#e6ffb0', '#5fbf2a', '#7aff3a'); title(CFG.title2, W / 2, 148 - tb, 58, '#ffb0a0', '#d8281e', '#ff3020');
  text(T('tagline'), W / 2, 188, 13, '#c9d6de', null, false);
  let y = 218;
  const canCont = save.snap && save.snap.wave > 1;
  if (canCont) { button(40, y, W - 80, 64, T('cont'), '#2e8b3a', () => beginRun(true), 26, T('fromWave', { n: save.snap.wave })); y += 74; }
  else { button(40, y, W - 80, 64, T('play'), '#2e8b3a', () => beginRun(false), 30); y += 74; }
  button(40, y, W - 80, 46, T('upgrades'), '#e0780f', () => { state = 'shop'; }, 18); y += 56;
  { const hw = (W - 88) / 2; button(40, y, hw, 42, T('heroBtn'), '#2a5a8a', () => { state = 'shop'; shopTab = 2; scr.y = 0; }, 14);
    button(48 + hw, y, hw, 42, T('skinsBtn'), '#8a2fb8', () => { if (window.ZR_SKINS_UI) window.ZR_SKINS_UI.open(); }, 15, ''); y += 50; }
  button(40, y, W - 80, 42, T('settings'), '#41525e', () => { state = 'settings'; note = ''; }, 16); y += 54;
  glass(30, y, W - 60, 62, 14, .6);
  iconCoin(48, y + 18, 8); text(T('level') + ' ' + levelOf() + '    ' + coinsShown(), 62, y + 18, 15, '#ffd54a', 'left_abs');
  text(T('bestWave') + ' ' + save.best + '   |   ' + T('bestScore') + ' ' + save.bestScore, W / 2, y + 38, 12, '#d6e0e6', null, true, false);
  text(T('kills') + ' ' + save.kills, W / 2, y + 53, 11, '#9fb0bb', null, false);
  { const ri = rankIdx(save.best || 1), nx = RANKS[ri + 1]; glass(30, y + 68, W - 60, 46, 12, .6); rankBadge(54, y + 91, ri, 14); text(T('rank') + ': ' + rankName(ri), 80, y + 82, 15, RANKS[ri].c, 'left_abs');
    text(nx ? T('rankNext', { n: nx.w }) : T('rankMax'), 80, y + 102, 11, '#9fb0bb', 'left_abs', false);
    if (nx) { const a = RANKS[ri].w, f = clamp(((save.best || 1) - a) / (nx.w - a), 0, 1); ctx.fillStyle = 'rgba(0,0,0,.55)'; rr(W - 118, y + 86, 78, 8, 4); ctx.fill(); ctx.fillStyle = RANKS[ri].c; rr(W - 118, y + 86, Math.max(6, 78 * f), 8, 4); ctx.fill(); } }
  y += 134;
  text(mode === 'user' ? T('signedIn', { u: username }) : T('guestNote'), W / 2, y, 11, '#8ea0ab', null, false);
  uiEnd();
}
function wRate(w, wl) { let r = WEAPONS[w].rate; if (wl >= 3) r *= .9; if (w === 'minigun' && wl >= 5) r *= .85; return r; }
function star(x, y, r, col) { ctx.fillStyle = col; ctx.beginPath(); for (let i = 0; i < 10; i++) { const a = -Math.PI / 2 + i * Math.PI / 5, rad = i % 2 ? r * .45 : r; ctx.lineTo(x + Math.cos(a) * rad, y + Math.sin(a) * rad); } ctx.closePath(); ctx.fill(); }
function shopIcon(it, cx, cy) {
  if (it.kind === 'up') iconUp(it.k, cx, cy, 11, it.col); else { ctx.save(); ctx.translate(cx, cy); ctx.rotate(Math.PI / 2); ctx.scale(.62, .62); ctx.translate(0, 8); wsprite(it.k, 0); ctx.restore(); }
}
const LOOKHINT = { armor: 'look_armor', hp: 'look_hp', time: 'look_pack', magnet: 'look_pack', dmg: 'look_glove', rate: 'look_glove', coin: 'look_gold' };
function scrollBegin(top, bottom, total) {
  scr.max = Math.max(0, total - (bottom - top)); scr.y = clamp(scr.y, 0, scr.max); ctx.save(); ctx.beginPath(); ctx.rect(0, top, W, bottom - top); ctx.clip(); ctx.translate(0, -scr.y);
  scr._oy = UIOY; clipBand = [(top + UIOY) * UIK, (bottom + UIOY) * UIK]; UIOY = UIOY - scr.y; scr._top = top; scr._bot = bottom; scr._tot = total;
}
function scrollEnd() {
  ctx.restore(); UIOY = scr._oy; clipBand = null;
  if (scr.max > 0) { const h = scr._bot - scr._top, th = Math.max(26, h * h / scr._tot), ty = scr._top + (h - th) * (scr.y / scr.max); ctx.fillStyle = 'rgba(255,255,255,.28)'; rr(W - 8, ty, 4, th, 2); ctx.fill(); }
}
function drawShop() {
  backdrop(.62, false); uiBegin(); const ar = isAr();
  title(T('upgrades'), W / 2, 30, 28, '#ffe0a0', '#e0780f', '#ff9a20');
  const cs = String(coinsShown()); ctx.font = 'bold 16px ' + FONT; const cw = ctx.measureText(cs).width + 44; glass(W / 2 - cw / 2, 48, cw, 26, 13, .6); iconCoin(W / 2 - cw / 2 + 16, 61, 8); text(cs, W / 2 - cw / 2 + 30, 61.5, 16, '#ffd54a', 'left_abs');
  const tw = (W - 36 - 8) / 3, tbs = [['tabChar', 0], ['tabWeap', 1], ['tabHero', 2]]; tbs.forEach((tb, i) => button(14 + i * (tw + 4), 80, tw, 32, T(tb[0]), shopTab === tb[1] ? '#e0780f' : '#3a4852', () => { shopTab = tb[1]; scr.y = 0; }, 12));
  if (shopTab === 2) { scrollBegin(116, 592, 4 + HORDER.length * 144); drawHeroes(); scrollEnd(); button(40, 597, W - 80, 38, T('back'), '#4a5d6a', () => { state = 'menu'; }, 16); uiEnd(); return; }
  if (shopTab === 0) {
    const gr = playerGear(); glass(14, 120, W - 28, 104, 12, .6);
    const fx = ar ? W - 64 : 64; ctx.save(); ctx.beginPath(); rr(ar ? W - 108 : 20, 124, 88, 96, 10); ctx.clip(); const bg = ctx.createRadialGradient(fx, 176, 4, fx, 176, 60); bg.addColorStop(0, 'rgba(120,150,170,.35)'); bg.addColorStop(1, 'rgba(0,0,0,0)'); ctx.fillStyle = bg; ctx.fillRect(0, 120, W, 104); ctx.restore();
    drawFig(fx, 178, -Math.PI / 2 + Math.sin(time * 1.2) * .25, { ch: save.ch.sel, gear: gr, wep: 'pistol', wp: 0, rec: 0, sc: 2.3 });
    const items = [['look_helm', T('hl_' + gr.helm)], ['look_vest', T('vs_' + gr.vest)], ['look_pack_l', T('pk_' + gr.pack)], ['look_glove_l', T('gv_' + gr.glove)]];
    for (let i = 0; i < 4; i++) { const cx = 124 + (i % 2) * 112, cy = 140 + Math.floor(i / 2) * 44; text(T(items[i][0]), cx, cy, 9.5, '#8ea0ab', 'left', false, false); text(items[i][1], cx, cy + 14, 12, '#fff', 'left'); }
    if (gr.gold || gr.sight) text((gr.gold ? T('look_gold_on') : '') + (gr.gold && gr.sight ? '  ' : '') + (gr.sight ? T('look_sight_on') : ''), 124, 212, 9.5, '#ffd54a', 'left', false, false);
  }
  let y = shopTab === 0 ? 232 : 122; const rh = shopTab === 0 ? 48 : 60, step = rh + 3;
  const list = shopTab === 0 ? UPS.map(u => ({ kind: 'up', k: u.k, def: u, lv: lvl(u.k), name: T('u_' + u.k), desc: T('d_' + u.k), col: '#ffb74d' })) : WORDER.map(w => ({ kind: 'wl', k: w, def: WM[w], lv: wlv(w), name: T('w_' + w), col: WEAPONS[w].col }));
  if (shopTab === 1) scrollBegin(116, 592, 8 + list.length * step);
  for (const it of list) {
    const maxed = it.lv >= it.def.max, c = cost(it.def, it.lv), can = !maxed && coinsShown() >= c;
    glass(14, y, W - 28, rh, 12, .55); const ix = ar ? W - 14 - 26 : 14 + 26, cy = y + rh / 2;
    ctx.fillStyle = 'rgba(255,255,255,.07)'; ctx.beginPath(); ctx.arc(ix, cy, 17, 0, TAU); ctx.fill(); ctx.strokeStyle = rgba(it.col, .7); ctx.lineWidth = 1.5; ctx.stroke(); shopIcon(it, ix, cy);
    text(it.name + '   ' + T('lv', { a: it.lv, b: it.def.max }), 54, y + 12, 13, '#fff', 'left');
    if (it.kind === 'up') {
      text(it.desc, 54, y + 26, 10, '#aebcc6', 'left', false, false); text(T(LOOKHINT[it.k]), 54, y + 39, 9.5, '#ffd54a', 'left', false, false);
    } else {
      const wl = it.lv, w = WEAPONS[it.k], dm = w.dmg * (1 + .12 * wl), rt = 1 / wRate(it.k, wl);
      text(T('stat', { d: dm.toFixed(1) + (w.n > 1 ? 'x' + (w.n + (wl >= 5 && it.k === 'shotgun' ? 2 : 0)) : ''), r: rt.toFixed(1) }), 54, y + 26, 10.5, '#d6e0e6', 'left', true, false);
      const nx = maxed ? T('wp_max') : (wl + 1 === 3 ? T('wp_l3') : wl + 1 === 5 ? T('wp5_' + it.k) : T('wp_dmg')); text(T('wp_next') + ' ' + nx, 54, y + 40, 9.5, maxed ? '#8ea0ab' : '#ffd54a', 'left', false, false);
      for (let i = 0; i < 5; i++) star(ar ? W - 62 - i * 11 : 62 + i * 11, y + rh - 5, 4.2, i < wl ? it.col : 'rgba(255,255,255,.18)');
    }
    const bxx = ar ? 22 : W - 108; button(bxx, y + (rh - 34) / 2, 86, 34, '', maxed ? '#4a5d6a' : can ? '#2e8b3a' : '#6a4a3a', () => buyItem(it, c, maxed), 14);
    if (maxed) text(T('max'), bxx + 43, cy + 1, 14, '#fff'); else { iconCoin(bxx + 18, cy + 1, 7.5); text(String(c), bxx + 30, cy + 1.5, 14, can ? '#fff' : '#e0c0a0', 'left_abs'); }
    y += step;
  }
  if (shopTab === 1) scrollEnd();
  button(40, 597, W - 80, 38, T('back'), '#4a5d6a', () => { state = 'menu'; }, 16);
  uiEnd();
}
function drawHeroes() {
  const ar = isAr(); let y = 120;
  for (const h of HORDER) {
    const own = save.ch.own.indexOf(h) >= 0, sel = save.ch.sel === h, l = abl(h), hc = HERO[h].col, mx = ABM[h].max, maxed = l >= mx, ac = cost(ABM[h], l), can = own && !maxed && coinsShown() >= ac, ucan = coinsShown() >= HERO[h].price;
    glass(14, y, W - 28, 140, 12, .6); if (sel) { ctx.strokeStyle = hc; ctx.lineWidth = 2; rr(14, y, W - 28, 140, 12); ctx.stroke(); }
    const fx = ar ? W - 14 - 46 : 14 + 46; ctx.save(); ctx.beginPath(); rr(ar ? W - 14 - 90 : 18, y + 4, 86, 132, 10); ctx.clip(); const bg = ctx.createRadialGradient(fx, y + 76, 4, fx, y + 76, 62); bg.addColorStop(0, rgba(hc, .35)); bg.addColorStop(1, 'rgba(0,0,0,0)'); ctx.fillStyle = bg; ctx.fillRect(0, y, W, 140); ctx.restore();
    ctx.globalAlpha = own ? 1 : .55; drawFig(fx, y + 80, -Math.PI / 2 + Math.sin(time * 1.2 + y) * .25, { ch: h, gear: playerGear(), wep: 'pistol', wp: 0, rec: 0, sc: 2.1 }); ctx.globalAlpha = 1;
    if (!own) text(T('locked'), fx, y + 124, 10, '#ffd54a');
    text(T('hero_' + h), 112, y + 14, 15, '#fff', 'left'); text(T('pas_' + h), 112, y + 29, 9.5, '#9fd8a8', 'left', false, false);
    text(T('ab_' + ABKEY[h]) + '   ' + T('abLv', { a: l, b: mx }), 112, y + 43, 11.5, hc, 'left');
    text(T('ad_' + h), 112, y + 56, 9, '#aebcc6', 'left', false, false); text(abStat(h, l), 112, y + 69, 9.5, '#d6e0e6', 'left', true, false);
    text(maxed ? T('abn_max') : h === 'sapper' && (l === 1 || l === 3) ? T('abn_nade') : T('abn_gen'), 112, y + 82, 9.5, maxed ? '#8ea0ab' : '#ffd54a', 'left', false, false);
    for (let i = 0; i < mx; i++) star(ar ? W - 118 - i * 12 : 118 + i * 12, y + 95, 4.6, i < l ? hc : 'rgba(255,255,255,.2)');
    const b1 = ar ? W - 112 - 108 : 112, b2 = ar ? W - 226 - 108 : 226, by = y + 103;
    if (own) button(b1, by, 108, 32, sel ? T('selectedB') : T('selectB'), sel ? '#4a5d6a' : '#2e8b3a', () => { if (!sel) heroAct('sel', h, 0); }, 12);
    else { button(b1, by, 108, 32, '', ucan ? '#2e8b3a' : '#6a4a3a', () => heroAct('char', h, HERO[h].price), 12); text(T('unlockB'), b1 + 33, by + 16.5, 10.5, '#fff'); iconCoin(b1 + 70, by + 16, 6); text(String(HERO[h].price), b1 + 78, by + 16.5, 11, ucan ? '#fff' : '#e0c0a0', 'left_abs'); }
    button(b2, by, 108, 32, '', maxed || !own ? '#4a5d6a' : can ? '#e0780f' : '#6a4a3a', () => { if (own && !maxed) heroAct('ab', h, ac); }, 12);
    if (maxed) text(T('max'), b2 + 54, by + 16.5, 12, '#fff'); else { text(T('upgAb'), b2 + (own ? 33 : 54), by + 16.5, 10.5, own ? '#fff' : '#9aa6ae'); if (own) { iconCoin(b2 + 70, by + 16, 6); text(String(ac), b2 + 78, by + 16.5, 11, can ? '#fff' : '#e0c0a0', 'left_abs'); } }
    y += 144;
  }
}
async function heroAct(kind, h, c) {
  if (buying) return; if (kind !== 'sel' && coinsShown() < c) { SFX.hurt(); return; }
  buying = true;
  try {
    if (mode === 'user') { const j = kind === 'sel' ? await api('select', { k: h }) : await api('buy', { kind, k: h }); applyUser(j.user); }
    else { if (kind === 'char') { save.coins -= c; if (save.ch.own.indexOf(h) < 0) save.ch.own.push(h); } else if (kind === 'ab') { save.coins -= c; save.ch.ab[h] = abl(h) + 1; } else save.ch.sel = h; persistGuest(); }
    SFX.pick();
  } catch (e) { SFX.hurt(); if (e.status === 401) authLost(); else toast(errText(e)); }
  buying = false;
}
async function buyItem(it, c, maxed) {
  if (buying) return; if (maxed || coinsShown() < c) { SFX.hurt(); return; }
  buying = true;
  try {
    if (mode === 'user') { const j = await api('buy', { kind: it.kind, k: it.k }); applyUser(j.user); }
    else { save.coins -= c; (it.kind === 'up' ? save.up : save.wl)[it.k] = it.lv + 1; persistGuest(); }
    SFX.pick();
  } catch (e) { SFX.hurt(); if (e.status === 401) authLost(); else toast(errText(e)); }
  buying = false;
}
const toCode = () => { try { return btoa(unescape(encodeURIComponent(JSON.stringify(save)))); } catch (e) { return ''; } };
function fromCode(c) { try { const o = JSON.parse(decodeURIComponent(escape(atob(c.trim())))); if (o && o.v === 1 && typeof o.coins === 'number') { save = normSave(o); persistGuest(); return true; } } catch (e) {} return false; }
function drawSettings() {
  backdrop(.68, false); uiBegin();
  title(T('settings'), W / 2, 38, 30, '#d0e8ff', '#3a8ae0', '#4aa0ff'); let y = 70;
  const tog = (label, on, fn) => { button(30, y, W - 60, 42, label + ': ' + (on ? T('on') : T('off')), on ? '#2e8b3a' : '#4a5d6a', fn, 15); y += 50; };
  tog(T('sound'), cfg.sound, () => { cfg.sound = !cfg.sound; saveCfg(); });
  tog(T('music'), cfg.music !== false, () => { cfg.music = cfg.music === false; saveCfg(); });
  tog(T('vibration'), cfg.vib, () => { cfg.vib = !cfg.vib; saveCfg(); buzz(30); });
  tog(T('shake'), cfg.shake, () => { cfg.shake = !cfg.shake; saveCfg(); });
  button(30, y, W - 60, 42, T('language') + ': ' + T('langName'), '#7a2aa8', () => { cfg.lang = isAr() ? 'en' : 'ar'; saveCfg(); }, 15); y += 50;
  if (save.snap && save.snap.wave > 1) { button(30, y, W - 60, 42, T('startOver'), '#8a3a1a', () => { if (window.ZR_SKINS_UI) window.ZR_SKINS_UI.confirm(T('so_title'), T('so_msg', { n: save.snap.wave }), T('so_ok'), () => { newArmed = 0; beginRun(false); }); }, 14); y += 50; }
  y += 8;
  if (mode === 'user') {
    text(T('signedIn', { u: username }), W / 2, y, 13, '#d6e0e6'); y += 22;
    button(30, y, W - 60, 42, T('changePw'), '#41525e', () => { if (window.ZR_SKINS_UI) window.ZR_SKINS_UI.changePw(); }, 14); y += 50;
    button(30, y, W - 60, 42, T('logout'), '#a02a2a', async () => { try { await api('logout', {}); } catch (e) {} mode = 'loading'; username = null; save = defSave(); state = 'menu'; showAuth(); }, 14); y += 50;
  } else {
    button(30, y, W - 60, 42, T('login'), '#1a6ad0', () => { showAuth(); }, 14); y += 50;
    button(30, y, (W - 70) / 2, 40, T('copyCode'), '#41525e', () => { const c = toCode(); if (navigator.clipboard && navigator.clipboard.writeText) navigator.clipboard.writeText(c).then(() => { note = T('copied'); }).catch(() => window.prompt('', c)); else window.prompt('', c); }, 11);
    button(40 + (W - 70) / 2, y, (W - 70) / 2, 40, T('loadCode'), '#41525e', () => { const c = window.prompt(T('pasteCode')); if (c) note = fromCode(c) ? T('loaded') : T('badCode'); }, 11); y += 48;
    button(30, y, W - 60, 36, T('resetAll'), '#7a2a2a', () => { if (window.confirm(T('confirmReset'))) { save = defSave(); persistGuest(); } }, 13); y += 44;
  }
  text(note, W / 2, y + 4, 13, '#ffd54a');
  button(40, 640 - 52, W - 80, 44, T('back'), '#4a5d6a', () => { state = 'menu'; note = ''; }, 17);
  uiEnd();
}
const ADS = () => window.ZR_ADS || { enabled: false };
let adBusy = false, adRuns = 0;
function claimDouble() {
  if (adBusy || G.bonusDone) return; adBusy = true;
  ADS().showRewarded(async (ok) => {
    if (ok) { try { if (mode === 'user') { const j = await api('bonus', {}); applyUser(j.user); } else { save.coins += G.earned; persistGuest(); } G.bonusDone = true; SFX.pick(); toast(T('adDone')); } catch (e) { toast(errText(e)); } }
    adBusy = false;
  });
}
function afterAd(fn) { const a = ADS(); if (a.enabled && a.interstitialEveryRuns > 0 && ++adRuns % a.interstitialEveryRuns === 0) a.showInterstitial(fn); else fn(); }
function drawOver() {
  drawWorld(); ctx.fillStyle = 'rgba(4,0,0,.72)'; ctx.fillRect(0, 0, W, H); uiBegin();
  title(T('died'), W / 2, 100, 50, '#ffb0a0', '#d8201a', '#ff2a1a'); text(T('reached', { n: G.reached || wv.n }), W / 2, 156, 22, '#fff'); { const ri = rankIdx(G.reached || wv.n); rankBadge(W / 2 - 62, 166, ri, 9); text(rankName(ri), W / 2 - 46, 167, 13, RANKS[ri].c, 'left_abs'); }
  glass(30, 176, W - 60, 106, 14, .55);
  text(T(G.bestScoreRun ? 'scoreBest' : 'scoreN', { n: G.score }), W / 2, 198, 16, G.bestScoreRun ? '#ffe082' : '#d6e0e6'); text(T('killed', { n: G.kills }), W / 2, 222, 15, '#d6e0e6');
  text(T('earned', { n: G.earned }), W / 2, 246, 15, '#ffd54a'); text(T('total', { n: coinsShown() }), W / 2, 268, 13, '#ffd54a', null, false);
  let y = 300;
  if (ADS().enabled && ADS().rewardedDoubleCoins && G.earned > 0 && !G.bonusDone) { button(30, y, W - 60, 44, T('adDouble', { n: G.earned }), '#7a2aa8', claimDouble, 14); y += 52; }
  if (G.ck > 1) button(40, y, W - 80, 58, T('retry'), '#2e8b3a', () => afterAd(() => beginRun(true)), 24, T('retryFrom', { n: G.ck })); else button(40, y, W - 80, 58, T('retry'), '#2e8b3a', () => afterAd(() => beginRun(false)), 24);
  y += 70; button(40, y, W - 80, 46, T('upgrades'), '#e0780f', () => { state = 'shop'; }, 18); y += 56; button(40, y, W - 80, 46, T('menu'), '#4a5d6a', () => { state = 'menu'; }, 18); y += 60;
  text(T('checkpoints'), W / 2, y, 12, '#8ea0ab', null, false); text(T('tip'), W / 2, y + 20, 12, '#8ea0ab', null, false);
  uiEnd();
}
function drawPause() {
  drawWorld(); drawHUD(); ctx.fillStyle = 'rgba(2,4,8,.7)'; ctx.fillRect(0, 0, W, H); uiBegin();
  title(T('paused'), W / 2, 170, 44, '#ffffff', '#9ab0c0', '#6a90b0');
  button(40, 220, W - 80, 58, T('resume'), '#2e8b3a', () => { state = 'play'; }, 22);
  button(40, 292, W - 80, 44, T('sound') + ': ' + (cfg.sound ? T('on') : T('off')), '#41525e', () => { cfg.sound = !cfg.sound; saveCfg(); }, 15);
  button(40, 348, W - 80, 44, T('quit'), '#4a5d6a', () => { commit(false); state = 'menu'; }, 16);
  text(T('autosave'), W / 2, 416, 12, '#9fb0bb', null, false);
  glass(20, 430, W - 40, 104, 14, .6); text(T('pausedUps'), W / 2, 445, 11, '#ffd54a'); const sx = (W - 60) / 7; UPS.forEach((u, i) => { const x = 30 + sx * (i + .5); iconUp(u.k, x, 470, 9, '#ffb74d'); text(String(lvl(u.k)), x, 492, 11, '#fff'); });
  { const wl = wlv(P.wep), wc = WEAPONS[P.wep].col; text(T('w_' + P.wep) + ' ' + T('mastery'), W / 2 - 30, 516, 11, wc); for (let i = 0; i < 5; i++) star(W / 2 + 40 + i * 12, 516, 4.6, i < wl ? wc : 'rgba(255,255,255,.2)'); }
  uiEnd();
}
function drawLoading() { backdrop(.5, false); text(T('loading'), W / 2, H / 2, 18, '#d6e0e6'); }
function render() {
  ctx.setTransform(S * DPR, 0, 0, S * DPR, 0, 0); btns = []; UIOY = 0;
  if (window.ZR_3D) ctx.clearRect(0, 0, W, H); else { ctx.fillStyle = '#05070a'; ctx.fillRect(0, 0, W, H); }
  const chain = () => {
  if (mode === 'loading' || state === 'loading') drawLoading();
  else if (state === 'menu') drawMenu(); else if (state === 'shop') drawShop(); else if (state === 'settings') drawSettings();
  else if (state === 'lineup') drawLineup(); else if (state === 'over') drawOver(); else if (state === 'pause') drawPause(); else if (state === 'perk') drawPerk(); else { drawWorld(); drawHUD(); }
  };
  if (W !== 360 && (mode === 'loading' || state === 'loading' || ['menu', 'shop', 'settings', 'lineup', 'over', 'pause', 'perk'].indexOf(state) >= 0)) {
    const w0 = W, h0 = H; ctx.fillStyle = 'rgba(2,4,8,.5)'; ctx.fillRect(0, 0, w0, h0); ctx.save(); UIK = h0 / 640; UIX = Math.round((w0 - 360 * UIK) / 2); ctx.translate(UIX, 0); ctx.scale(UIK, UIK); W = 360; H = 640; UIW = true;
    try { chain(); } finally { W = w0; H = h0; UIW = false; UIK = 1; UIX = 0; ctx.restore(); }
  } else chain();
  if (toastT > 0 && toastMsg) { UIOY = 0; ctx.globalAlpha = Math.min(1, toastT); glass(20, H - 96, W - 40, 36, 12, .85); text(toastMsg, W / 2, H - 78, 13, '#fff'); ctx.globalAlpha = 1; }
}

/* ---------- boot ---------- */
getBiome(0);
async function boot() {
  if (DEBUG && (Q.has('guest') || Q.has('wave') || Q.has('autostart') || SIM)) { mode = 'guest'; if (!SIM) { loadGuest(); if (Q.has('char')) { save.ch.own = HORDER.slice(); save.ch.sel = Q.get('char'); } if (Q.has('abl')) for (const h of HORDER) save.ch.ab[h] = +Q.get('abl'); for (const [qk, tgt] of [['ups', save.up], ['wl', save.wl]]) if (Q.has(qk)) for (const u of Q.get(qk).split(',')) { const [k, v] = u.split(':'); if (k) tgt[k] = +v; } } return; }
  try {
    const j = await api('me');
    if (j.user) { applyUser(j.user); mode = 'user'; } else { showAuth(); }
  } catch (e) { mode = 'guest'; loadGuest(); toast(T('offline')); }
}
window.ZR_GAME = { get state() { return state; }, get P() { return P; }, get zs() { return zs; }, get bs() { return bs; }, get ds() { return ds; }, get obs() { return obs; }, get eb() { return eb; }, get parts() { return parts; }, get wv() { return wv; }, get scroll() { return scroll; }, get time() { return time; }, get ghosts() { return ghosts; }, get grs() { return grs; }, get W() { return W; }, get H() { return H; }, cv, biomeOf, ZT, WEAPONS, T, gear: () => playerGear(), dropColor, skin: (k) => skinDef(k), thumb2d,
  ui: { api, T, isAr, mode: () => mode, showAuth, sk: () => save.sk, pick: pickSkin, applyUser, errText, refresh: async () => { if (mode !== 'user') return; const j = await api('me'); if (j.user) applyUser(j.user); }, addI18n: (en, ar) => { Object.assign(I18N.en, en); Object.assign(I18N.ar, ar); }, onLang: (f) => { langHooks.push(f); }, coins: () => save.coins }, skinIds: () => ({ c: skinId('c'), w: skinId('w') }), SKD };
if (DEBUG) {
  window.__z = { openPerks, setBot: v => { bot = v; }, get state() { return state; }, get P() { return P; }, get wv() { return wv; }, get G() { return G; }, get mode() { return mode; }, save: () => save, setState: s => { state = s; }, setSave: o => { save = normSave(o); }, newRun: () => newRun(null), lineup: () => { state = 'lineup'; }, setTab: t => { shopTab = t; }, setLang: l => { cfg.lang = l; applyLang(); }, setBot: b => { bot = b; }, useAbility: () => useAbility(), press: (x, y) => { const b = hitBtn({ x, y }); if (b) b.fn(); return !!b; } };
}
if (SIM) {
  mode = 'guest'; save = defSave();
  const secs = +Q.get('sim') || 300, runs = +Q.get('runs') || 1, out = [];
  if (Q.has('char')) { save.ch.own = HORDER.slice(); save.ch.sel = Q.get('char'); } if (Q.has('abl')) for (const h of HORDER) save.ch.ab[h] = +Q.get('abl');
  for (const u of (Q.get('ups') || '').split(',').filter(Boolean)) { const [k, v] = u.split(':'); save.up[k] = +v; }
  for (let r = 0; r < runs; r++) { newRun(null); let t = 0, err = null; try { while (state === 'play' && t < secs) { time += 1/60; update(1/60); t += 1/60; } } catch (e) { err = String(e && e.stack || e); } out.push({ wave: wv.n, t: Math.round(t), kills: G.kills, earned: G.earned, perSec: +(G.earned / Math.max(1, t)).toFixed(2), score: G.score, hp: Math.round(P.hp), state, err }); if (err) break; }
  $('out').textContent = JSON.stringify(out); document.title = 'SIMDONE';
} else {
  boot().then(() => {
    if (DEBUG && (Q.has('wave') || Q.has('autostart'))) newRun(null);
    if (DEBUG && Q.has('ff')) { bot = true; for (let i = 0; i < (+Q.get('ff')) * 60 && state === 'play'; i++) { time += 1/60; update(1/60); } }
    if (DEBUG && Q.has('tab')) shopTab = +Q.get('tab');
    if (DEBUG && Q.has('state')) { if (Q.has('coins')) save.coins = +Q.get('coins'); state = Q.get('state'); }
  });
  let last = 0;
  const frame = (t) => { time = t / 1000; let dt = Math.min(.05, (t - last) / 1000 || 0); last = t; if (toastT > 0) toastT -= dt; if (slowT > 0) { slowT -= dt; dt *= .4; } if (state === 'play' && mode !== 'loading') update(dt); render(); requestAnimationFrame(frame); };
  requestAnimationFrame(frame);
}
})();
