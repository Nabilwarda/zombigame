// Skin catalogue (visuals). Ids and default prices must match src/lib.js (SKINS). All art is generated in code.
// 'c' = character skin, 'w' = weapon skin. Paid skins unlock only on the server after the admin confirms the payment.
(function () {
  var D = {
    c_classic: { k: 'c', tier: 0, en: 'Classic', ar: 'كلاسيك', price: 0 },
    c_desert: { k: 'c', tier: 0, en: 'Desert', ar: 'صحراوي', price: 0, m: '#c2a36b', p: '#8a7448', acc: [['band', '#6b4a22']] },
    c_arctic: { k: 'c', tier: 0, en: 'Arctic', ar: 'قطبي', price: 0, m: '#e2ebf1', p: '#9fb1bf', acc: [['band', '#2f6fb8']] },
    c_nightops: { k: 'c', tier: 1, en: 'Night Ops', ar: 'عمليات ليلية', price: 49, m: '#1b2129', p: '#12161b', acc: [['helmet', '#222a33'], ['visor', '#3dff9a'], ['pack', '#1a1f26']] },
    c_crimson: { k: 'c', tier: 1, en: 'Crimson Guard', ar: 'الحرس القرمزي', price: 49, m: '#8f1d22', p: '#3a1013', acc: [['helmet', '#5c0f13'], ['spikes', '#d9d2c0'], ['visor', '#ffb03a']] },
    c_toxic: { k: 'c', tier: 2, en: 'Toxic Hazmat', ar: 'بدلة سامة', price: 69, m: '#d5c01a', p: '#a58f0e', acc: [['helmet', '#d5c01a'], ['visor', '#ff8a1a'], ['pack', '#3c4a1c']], em: ['#4a4000', .25] },
    c_cyber: { k: 'c', tier: 2, en: 'Cyber Neon', ar: 'سايبر نيون', price: 99, m: '#18285a', p: '#0e1736', acc: [['helmet', '#223678'], ['visor', '#33e0ff'], ['aura', '#33c8ff']], em: ['#1a78ff', .45] },
    c_phantom: { k: 'c', tier: 3, en: 'Phantom', ar: 'الشبح', price: 129, m: '#3a1e5a', p: '#1c1030', acc: [['hood', '#2a1546'], ['visor', '#b05aff'], ['cape', '#5a2a8a'], ['aura', '#9a4aff']], em: ['#6a22cc', .5] },
    c_gold: { k: 'c', tier: 3, en: 'Golden Elite', ar: 'النخبة الذهبية', price: 149, m: '#d6a62b', p: '#7a5a14', metal: .75, acc: [['helmet', '#e6b830'], ['crest', '#c4161c'], ['cape', '#b3141a'], ['aura', '#ffd24a']], em: ['#a87a00', .3] },
    c_dragon: { k: 'c', tier: 3, en: 'Dragon Knight', ar: 'فارس التنين', price: 179, m: '#0f5a46', p: '#0a2a22', metal: .6, acc: [['dhelm', '#12795e'], ['horns', '#f1e7c6'], ['wings', '#1fae88'], ['dscale', '#18e0a0'], ['aura', '#20e0a8']], em: ['#08604a', .35], eye: '#8affd0' },
    c_inferno: { k: 'c', tier: 3, en: 'Inferno Lord', ar: 'سيد الجحيم', price: 179, m: '#2a0e08', p: '#160804', metal: .35, acc: [['dhelm', '#3a120a'], ['horns', '#ff7a1a'], ['flamecrown', '#ff6a10'], ['wings', '#c23412'], ['aura', '#ff6a10']], em: ['#c82a00', .6], eye: '#ffc040' },
    w_default: { k: 'w', tier: 0, en: 'Standard', ar: 'عادي', price: 0 },
    w_olive: { k: 'w', tier: 0, en: 'Olive Drab', ar: 'زيتوني', price: 0, m: '#5d6e3c', g: '#3d3020', mt: .25, rg: .7 },
    w_chrome: { k: 'w', tier: 1, en: 'Chrome', ar: 'كروم', price: 29, m: '#d2d8de', g: '#23262b', mt: .95, rg: .12, tr: '#d5ecff', fx: 'shine', c1: '#ffffff', c2: '#bfe0ff', c3: '#ffffff', fl: '#d5ecff', gl: '#cfe8ff' },
    w_crimson: { k: 'w', tier: 1, en: 'Crimson', ar: 'قرمزي', price: 29, m: '#a8212a', g: '#2a1214', mt: .6, rg: .35, tr: '#ff5a4a', fx: 'neon', c1: '#ff2a3a', c2: '#ff7a7a', c3: '#ffd0d0', fl: '#ff5a4a', gl: '#ff2a3a' },
    w_neon: { k: 'w', tier: 2, en: 'Neon Blue', ar: 'نيون أزرق', price: 49, m: '#0f2233', g: '#0a141c', mt: .6, rg: .3, e: ['#27d6ff', .7], tr: '#4ae0ff', fx: 'neon', c1: '#27d6ff', c2: '#7af0ff', c3: '#ffffff', fl: '#4ae0ff', gl: '#27d6ff' },
    w_toxic: { k: 'w', tier: 2, en: 'Toxic Green', ar: 'أخضر سام', price: 49, m: '#2f4f0c', g: '#1b2a0a', mt: .5, rg: .35, e: ['#8aff2a', .6], tr: '#9aff3a', fx: 'toxic', c1: '#3aaa10', c2: '#b8ff3a', c3: '#e8ff9a', fl: '#9aff3a', gl: '#8aff2a' },
    w_gold: { k: 'w', tier: 3, en: 'Gold Plated', ar: 'مطلي بالذهب', price: 99, m: '#e2b231', g: '#4a2a10', mt: .95, rg: .18, tr: '#ffd24a', e: ['#6a4a00', .25], fx: 'shine', c1: '#fff2b0', c2: '#ffcf50', c3: '#ffffff', gl: '#ffcf50', fl: '#ffd24a' },
    w_dragon: { k: 'w', tier: 3, en: 'Dragon Fire', ar: 'نار التنين', price: 129, m: '#3a0f0a', g: '#601a0a', mt: .5, rg: .3, tr: '#ff7a1a', fx: 'scale', c1: '#ff3a08', c2: '#ffa030', c3: '#ffe27a', fl: '#ff8a2a', gl: '#ff5a14' },
    w_inferno: { k: 'w', tier: 3, en: 'Inferno', ar: 'الجحيم', price: 149, m: '#1c0c08', g: '#2a0f08', mt: .4, rg: .45, tr: '#ffb02a', fx: 'flame', c1: '#d41a00', c2: '#ff7a10', c3: '#fff0a0', fl: '#ffb02a', gl: '#ff6a10' },
    w_lava: { k: 'w', tier: 2, en: 'Lava', ar: 'حمم', price: 99, m: '#1a1412', g: '#2a1a14', mt: .2, rg: .85, tr: '#ff6a1a', fx: 'lava', c1: '#d82a00', c2: '#ffc840', c3: '#ff8a20', fl: '#ff7a20', gl: '#ff4a10' },
    w_scale: { k: 'w', tier: 3, en: 'Dragon Scale', ar: 'حراشف التنين', price: 129, m: '#12806a', g: '#10281f', mt: .75, rg: .28, tr: '#4affc0', fx: 'scale', c1: '#18e0a0', c2: '#e8c050', c3: '#b8ffe8', fl: '#6affd0', gl: '#20e0a8', dim: 1 },
    w_phoenix: { k: 'w', tier: 3, en: 'Phoenix', ar: 'العنقاء', price: 149, m: '#6a1208', g: '#3a0c08', mt: .5, rg: .3, tr: '#ffd040', fx: 'phoenix', c1: '#e01a10', c2: '#ff9a1a', c3: '#ffe870', fl: '#ffc040', gl: '#ff7a18' },
    w_frost: { k: 'w', tier: 3, en: 'Frost Dragon', ar: 'تنين الجليد', price: 129, m: '#1c4a78', g: '#0e2a48', mt: .55, rg: .15, tr: '#8ae8ff', fx: 'frost', c1: '#1a50b8', c2: '#bff2ff', c3: '#ffffff', fl: '#aaf0ff', gl: '#5ac8ff' }
  };
  var ORDER = { c: ['c_classic', 'c_desert', 'c_arctic', 'c_nightops', 'c_crimson', 'c_toxic', 'c_cyber', 'c_phantom', 'c_gold', 'c_dragon', 'c_inferno'], w: ['w_default', 'w_olive', 'w_chrome', 'w_crimson', 'w_neon', 'w_toxic', 'w_gold', 'w_lava', 'w_scale', 'w_frost', 'w_dragon', 'w_inferno', 'w_phoenix'] };
  var DEFAULT = { c: 'c_classic', w: 'w_default' };
  function norm(raw, freeOnly) {
    var o = raw && typeof raw === 'object' ? raw : {}, own = [];
    Object.keys(D).forEach(function (id) { if (D[id].price === 0 || (!freeOnly && Array.isArray(o.own) && o.own.indexOf(id) >= 0)) own.push(id); });
    var sel = {};
    ['c', 'w'].forEach(function (k) { var s = o.sel && o.sel[k]; sel[k] = D[s] && D[s].k === k && own.indexOf(s) >= 0 ? s : DEFAULT[k]; });
    return { own: own, sel: sel };
  }
  window.ZR_SKINS = { DEF: D, ORDER: ORDER, DEFAULT: DEFAULT, norm: norm };
})();
