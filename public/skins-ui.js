// Skins shop + dialogs (DOM). Payment is manual: the player sends money by InstaPay / Vodafone Cash and submits the
// transaction reference; the shop owner confirms it in the admin page; the skin then unlocks on the player's account.
(function () {
  var G = window.ZR_GAME, U = G.ui, S = G.SKD, T = U.T;
  var EN = {
    skinsBtn: 'SKINS', sk_title: 'Skins', sk_chars: 'Characters', sk_weps: 'Weapons', sk_orders: 'My orders', sk_free: 'FREE', sk_equip: 'Equip', sk_equipped: 'Equipped',
    sk_buy: 'Buy', sk_pending: 'Pending', sk_na: 'Unavailable', sk_soon: 'Coming soon', egp: 'EGP', sk_close: 'Close', sk_owned: 'Owned',
    sk_guest: 'Sign in to buy skins. Your skins are saved on your account.', sk_signin: 'Sign in',
    sk_manual: 'Payment is manual. Send the money by InstaPay or Vodafone Cash, then submit the transaction reference. The skin unlocks after the owner confirms the payment.',
    sk_loadfail: 'Could not load the shop. Check your connection.', sk_unlocked: '{n} unlocked!', sk_tier1: 'RARE', sk_tier2: 'EPIC', sk_tier3: 'LEGENDARY', sk_wnote: 'Weapon skins change the finish, glow and bullet trails of all your weapons.',
    pay_title: 'Buy {n}', pay_method: 'Pay with', pay_instapay: 'InstaPay', pay_vodafone: 'Vodafone Cash', pay_to: 'Send {p} EGP to:', pay_copy: 'Copy', pay_copied: 'Copied',
    pay_ref: 'Transaction reference', pay_ref_hint: '6-32 letters or numbers, from your payment confirmation.', pay_payer: 'Sent from (optional)', pay_payer_hint: 'Your InstaPay address or phone number, so the payment is easy to find.',
    pay_submit: 'Send order', pay_cancel: 'Cancel', pay_none: 'Payment details are not set up yet. Please try again later.',
    pay_note: 'The skin unlocks after the owner checks your payment. Wrong or reused references are rejected.', pay_done: 'Order sent. Your skin unlocks when it is confirmed.',
    v_ref: 'Enter 6-32 letters or numbers, no spaces.', v_payer: 'Use 3-40 letters, numbers or . _ @ + -', v_method: 'Choose how you paid.',
    e_ref_used: 'That reference was already used.', e_already_pending: 'You already have a pending order for this skin.', e_already_owned: 'You already own this skin.', e_shop_closed: 'The shop is paused right now.',
    e_too_many_pending: 'Too many pending orders. Wait for them to be confirmed.', e_method_unavailable: 'That payment method is not available.', e_bad_ref: 'Enter 6-32 letters or numbers, no spaces.', e_bad_payer: 'Use 3-40 letters, numbers or . _ @ + -', e_not_for_sale: 'This skin is not for sale.', e_auth: 'Please sign in again.',
    ord_pending: 'Pending', ord_confirmed: 'Confirmed', ord_rejected: 'Rejected', ord_cancelled: 'Cancelled', ord_cancel: 'Cancel order', ord_none: 'No orders yet.', ord_ref: 'Ref',
    startOver: 'START OVER', so_title: 'Start over from wave 1?', so_msg: 'Your current run (wave {n}) will be lost. Your coins and upgrades stay.', so_ok: 'Start over',
    pw_title: 'Change password', pw_old: 'Current password', pw_new: 'New password', pw_new2: 'Repeat new password', pw_save: 'Save', v_pw: 'At least 6 characters.', v_pw2: 'The passwords do not match.', v_pw_old: 'Enter your current password.'
  };
  var AR = {
    skinsBtn: 'السكنات', sk_title: 'السكنات', sk_chars: 'الشخصيات', sk_weps: 'الأسلحة', sk_orders: 'طلباتي', sk_free: 'مجاني', sk_equip: 'استخدم', sk_equipped: 'مستخدم',
    sk_buy: 'اشتري', sk_pending: 'قيد المراجعة', sk_na: 'غير متاح', sk_soon: 'قريباً', egp: 'جنيه', sk_close: 'إغلاق', sk_owned: 'مملوك',
    sk_guest: 'سجّل دخول علشان تشتري سكنات. السكنات بتتحفظ على حسابك.', sk_signin: 'تسجيل الدخول',
    sk_manual: 'الدفع يدوي. ابعت الفلوس بإنستاباي أو فودافون كاش، وبعدين ابعت رقم العملية. السكن بيتفتح بعد ما صاحب اللعبة يأكد الدفع.',
    sk_loadfail: 'مش قادر أحمّل المتجر. اتأكد من النت.', sk_unlocked: 'اتفتح {n}!', sk_tier1: 'نادر', sk_tier2: 'ملحمي', sk_tier3: 'أسطوري', sk_wnote: 'سكنات الأسلحة بتغيّر الشكل واللمعان وخط الطلقات لكل أسلحتك.',
    pay_title: 'شراء {n}', pay_method: 'ادفع بـ', pay_instapay: 'إنستاباي', pay_vodafone: 'فودافون كاش', pay_to: 'ابعت {p} جنيه على:', pay_copy: 'نسخ', pay_copied: 'اتنسخ',
    pay_ref: 'رقم العملية (المرجع)', pay_ref_hint: 'من 6 لـ 32 حرف أو رقم، من رسالة تأكيد الدفع.', pay_payer: 'اتبعت من (اختياري)', pay_payer_hint: 'عنوان إنستاباي أو رقم الموبايل اللي بعت منه، علشان نلاقي الدفع بسهولة.',
    pay_submit: 'ابعت الطلب', pay_cancel: 'إلغاء', pay_none: 'بيانات الدفع لسه متضافتش. جرّب بعدين.',
    pay_note: 'السكن بيتفتح بعد ما صاحب اللعبة يراجع الدفع. المرجع الغلط أو المستخدم قبل كده بيترفض.', pay_done: 'الطلب اتبعت. السكن هيتفتح لما يتأكد.',
    v_ref: 'اكتب من 6 لـ 32 حرف أو رقم، من غير مسافات.', v_payer: 'استخدم من 3 لـ 40 حرف أو رقم أو . _ @ + -', v_method: 'اختار طريقة الدفع.',
    e_ref_used: 'المرجع ده اتستخدم قبل كده.', e_already_pending: 'عندك طلب قيد المراجعة للسكن ده.', e_already_owned: 'السكن ده معاك أصلاً.', e_shop_closed: 'المتجر متوقف مؤقتاً.',
    e_too_many_pending: 'طلبات كتير قيد المراجعة. استنى لما يتأكدوا.', e_method_unavailable: 'طريقة الدفع دي مش متاحة.', e_bad_ref: 'اكتب من 6 لـ 32 حرف أو رقم، من غير مسافات.', e_bad_payer: 'استخدم من 3 لـ 40 حرف أو رقم أو . _ @ + -', e_not_for_sale: 'السكن ده مش للبيع.', e_auth: 'سجّل دخول تاني.',
    ord_pending: 'قيد المراجعة', ord_confirmed: 'اتأكد', ord_rejected: 'اترفض', ord_cancelled: 'اتلغى', ord_cancel: 'إلغاء الطلب', ord_none: 'مفيش طلبات لسه.', ord_ref: 'المرجع',
    startOver: 'ابدأ من الأول', so_title: 'تبدأ من الموجة 1؟', so_msg: 'هتخسر تقدمك في الجولة الحالية (الموجة {n}). الكوينز والتطويرات هتفضل زي ما هي.', so_ok: 'ابدأ من الأول',
    pw_title: 'تغيير كلمة السر', pw_old: 'كلمة السر الحالية', pw_new: 'كلمة السر الجديدة', pw_new2: 'كرر كلمة السر الجديدة', pw_save: 'حفظ', v_pw: '6 حروف على الأقل.', v_pw2: 'كلمتا السر مش متطابقتين.', v_pw_old: 'اكتب كلمة السر الحالية.'
  };
  U.addI18n(EN, AR);

  function h(tag, attrs, kids) {
    var e = document.createElement(tag);
    for (var k in attrs || {}) { if (k === 'text') e.textContent = attrs[k]; else if (k.slice(0, 2) === 'on') e.addEventListener(k.slice(2), attrs[k]); else if (attrs[k] != null) e.setAttribute(k, attrs[k]); }
    (kids || []).forEach(function (c) { if (c != null) e.appendChild(typeof c === 'string' ? document.createTextNode(c) : c); });
    return e;
  }
  function asciiDigits(s) { return String(s).replace(/[\u0660-\u0669]/g, function (d) { return String(d.charCodeAt(0) - 0x660); }).replace(/[\u06f0-\u06f9]/g, function (d) { return String(d.charCodeAt(0) - 0x6f0); }); }
  function nm(id) { var d = S.DEF[id]; return U.isAr() ? d.ar : d.en; }

  var st = { tab: 'c', shop: null, orders: [], root: null, grid: null, bar: null, poll: 0, loaded: false, thumbs: {}, err: '' };
  var pendIds = function () { return st.orders.filter(function (o) { return o.status === 'pending'; }).map(function (o) { return o.skin; }); };

  // ---------- thumbnails ----------
  function thumb(kind, id) {
    var key = kind + id;
    if (st.thumbs[key]) return Promise.resolve(st.thumbs[key]);
    var R = window.ZR_R3D;
    var p = R && R.ready() ? Promise.resolve().then(function () { return R.thumb(kind, id); }).catch(function () { return G.thumb2d(kind, id); }) : Promise.resolve(G.thumb2d(kind, id));
    return p.then(function (u) { if (R && R.ready()) st.thumbs[key] = u; return u; });
  }

  // ---------- generic modal ----------
  var modal = null;
  function closeModal() { if (modal) { modal.el.remove(); var f = modal.back; modal = null; if (f && f.focus) f.focus(); } }
  function openModal(title, body, wide) {
    closeModal();
    var back = document.activeElement;
    var el = h('div', { class: 'zmod', role: 'dialog', 'aria-modal': 'true', 'aria-label': title, onclick: function (e) { if (e.target === el) closeModal(); } }, [
      h('div', { class: 'zbox' + (wide ? ' wide' : '') }, [h('h2', { text: title })].concat(body))]);
    el.addEventListener('keydown', function (e) { e.stopPropagation(); if (e.key === 'Escape') closeModal(); });
    el.addEventListener('keyup', function (e) { e.stopPropagation(); });
    document.body.appendChild(el); modal = { el: el, back: back };
    var first = el.querySelector('input,button'); if (first) setTimeout(function () { first.focus(); }, 30);
    return el;
  }
  function pwField(id, label, auto) {
    var inp = h('input', { id: id, type: 'password', autocomplete: auto, maxlength: '100', autocapitalize: 'none', spellcheck: 'false' });
    var tg = h('button', { type: 'button', class: 'ghost', text: T('a_show'), 'aria-label': T('a_show') + ' / ' + T('a_hide'), onclick: function () { var hid = inp.type === 'password'; inp.type = hid ? 'text' : 'password'; tg.textContent = hid ? T('a_hide') : T('a_show'); } });
    var err = h('div', { class: 'ferr', id: id + 'E', role: 'alert' });
    return { inp: inp, err: err, node: h('div', { class: 'fld' }, [h('label', { for: id, text: label }), h('div', { class: 'pw' }, [inp, tg]), err]) };
  }

  function confirmDlg(title, msg, okText, fn) {
    var ok = h('button', { type: 'button', class: 'primary', text: okText, onclick: function () { closeModal(); fn(); } });
    var no = h('button', { type: 'button', class: 'secondary', text: T('pay_cancel'), onclick: closeModal });
    openModal(title, [h('p', { class: 'muted', text: msg, style: 'font-size:15px' }), h('div', { class: 'brow' }, [no, ok])]);
    no.focus();
  }
  // ---------- change password ----------
  function changePw() {
    if (U.mode() !== 'user') { U.showAuth(); return; }
    var o = pwField('cpO', T('pw_old'), 'current-password'), n = pwField('cpN', T('pw_new'), 'new-password'), n2 = pwField('cpN2', T('pw_new2'), 'new-password');
    var top = h('div', { class: 'ferr', role: 'alert' }), ok = h('div', { class: 'fok', role: 'status' });
    var btn = h('button', { type: 'submit', class: 'primary', text: T('pw_save') });
    var form = h('form', { novalidate: 'novalidate', onsubmit: function (e) {
      e.preventDefault(); top.textContent = ''; ok.textContent = ''; o.err.textContent = n.err.textContent = n2.err.textContent = '';
      var bad = false;
      if (!o.inp.value) { o.err.textContent = T('v_pw_old'); bad = true; }
      if (n.inp.value.length < 6 || n.inp.value.length > 100) { n.err.textContent = T('v_pw'); bad = true; }
      if (n2.inp.value !== n.inp.value) { n2.err.textContent = T('v_pw2'); bad = true; }
      if (bad) return;
      btn.disabled = true;
      U.api('password', { oldPassword: o.inp.value, newPassword: n.inp.value }).then(function () { ok.textContent = T('pwChanged'); o.inp.value = n.inp.value = n2.inp.value = ''; setTimeout(closeModal, 1200); })
        .catch(function (er) { top.textContent = U.errText(er); }).then(function () { btn.disabled = false; });
    } }, [o.node, n.node, n2.node, top, ok, h('div', { class: 'brow' }, [btn, h('button', { type: 'button', class: 'secondary', text: T('pay_cancel'), onclick: closeModal })])]);
    openModal(T('pw_title'), [form]);
  }

  // ---------- purchase ----------
  function priceOf(id) { var p = st.shop && st.shop.prices ? st.shop.prices[id] : null; return p == null ? S.DEF[id].price : p; }
  function buy(id) {
    if (U.mode() !== 'user') { U.showAuth(); close(); return; }
    var shop = st.shop, price = priceOf(id);
    var methods = shop ? ['instapay', 'vodafone'].filter(function (m) { return shop.methods && shop.methods[m]; }) : [];
    var img = h('img', { class: 'pthumb', alt: nm(id) }); thumb(S.DEF[id].k, id).then(function (u) { img.src = u; });
    var head = h('div', { class: 'phead' }, [img, h('div', {}, [h('div', { class: 'pname', text: nm(id) }), h('div', { class: 'pprice', text: price + ' ' + T('egp') })])]);
    if (!shop || !shop.open || !methods.length) { openModal(T('pay_title', { n: nm(id) }), [head, h('p', { class: 'muted', text: shop && !shop.open ? T('e_shop_closed') : T('pay_none') }), h('div', { class: 'brow' }, [h('button', { class: 'secondary', text: T('sk_close'), onclick: closeModal })])]); return; }
    var method = methods[0];
    var target = h('div', { class: 'target' }), tText = h('span', { class: 'tval' }), cp = h('button', { type: 'button', class: 'ghost', text: T('pay_copy') });
    var tLabel = h('div', { class: 'muted' });
    cp.addEventListener('click', function () { var v = shop.methods[method]; if (navigator.clipboard && navigator.clipboard.writeText) navigator.clipboard.writeText(v).then(function () { cp.textContent = T('pay_copied'); setTimeout(function () { cp.textContent = T('pay_copy'); }, 1500); }).catch(function () {}); });
    target.appendChild(tText); target.appendChild(cp);
    function setMethod(m) { method = m; tLabel.textContent = T('pay_to', { p: price }); tText.textContent = shop.methods[m]; }
    var radios = h('div', { class: 'meth', role: 'radiogroup', 'aria-label': T('pay_method') }, methods.map(function (m, i) {
      var r = h('input', { type: 'radio', name: 'pm', value: m, id: 'pm_' + m }); if (i === 0) r.checked = true; r.addEventListener('change', function () { setMethod(m); });
      return h('label', { for: 'pm_' + m, class: 'mopt' }, [r, h('span', { text: T('pay_' + m) })]);
    }));
    setMethod(method);
    var ref = h('input', { id: 'pRef', maxlength: '40', autocomplete: 'off', autocapitalize: 'none', spellcheck: 'false', inputmode: 'text', 'aria-describedby': 'pRefE' }), refE = h('div', { class: 'ferr', id: 'pRefE', role: 'alert' });
    var payer = h('input', { id: 'pPay', maxlength: '40', autocomplete: 'off', autocapitalize: 'none', spellcheck: 'false', 'aria-describedby': 'pPayE' }), payE = h('div', { class: 'ferr', id: 'pPayE', role: 'alert' });
    var top = h('div', { class: 'ferr', role: 'alert' });
    var btn = h('button', { type: 'submit', class: 'primary', text: T('pay_submit') });
    var note = U.isAr() ? shop.note_ar || shop.note_en : shop.note_en || shop.note_ar;
    function vRef() { var v = asciiDigits(ref.value.trim()); var okv = /^[A-Za-z0-9_-]{6,32}$/.test(v); refE.textContent = okv ? '' : T('v_ref'); ref.setAttribute('aria-invalid', okv ? 'false' : 'true'); return okv; }
    function vPay() { var v = asciiDigits(payer.value.trim()); var okv = !v || /^[A-Za-z0-9._@+-]{3,40}$/.test(v); payE.textContent = okv ? '' : T('v_payer'); payer.setAttribute('aria-invalid', okv ? 'false' : 'true'); return okv; }
    ref.addEventListener('blur', function () { if (ref.value) vRef(); }); payer.addEventListener('blur', vPay);
    var form = h('form', { novalidate: 'novalidate', onsubmit: function (e) {
      e.preventDefault(); top.textContent = '';
      var a = vRef(), b = vPay(); if (!a || !b) { (a ? payer : ref).focus(); return; }
      btn.disabled = true;
      U.api('order', { skin: id, method: method, ref: asciiDigits(ref.value.trim()), payer: asciiDigits(payer.value.trim()) })
        .then(function (j) { st.orders = j.orders || []; closeModal(); st.tab = 'orders'; render(); toastSay(T('pay_done')); startPoll(); })
        .catch(function (er) { top.textContent = U.errText(er); if (er.message === 'ref_used') ref.focus(); btn.disabled = false; });
    } }, [
      tLabel, target, h('div', { class: 'muted', text: T('pay_method') }), radios,
      h('div', { class: 'fld' }, [h('label', { for: 'pRef', text: T('pay_ref') }), ref, h('div', { class: 'hint', text: T('pay_ref_hint') }), refE]),
      h('div', { class: 'fld' }, [h('label', { for: 'pPay', text: T('pay_payer') }), payer, h('div', { class: 'hint', text: T('pay_payer_hint') }), payE]),
      note ? h('p', { class: 'snote', text: note }) : null,
      h('p', { class: 'muted', text: T('pay_note') }), top,
      h('div', { class: 'brow' }, [btn, h('button', { type: 'button', class: 'secondary', text: T('pay_cancel'), onclick: closeModal })])]);
    openModal(T('pay_title', { n: nm(id) }), [head, form], true);
  }

  // ---------- main overlay ----------
  var toastEl = null, toastT = 0;
  function toastSay(msg) { if (!toastEl) { toastEl = h('div', { class: 'ztoast', role: 'status' }); document.body.appendChild(toastEl); } toastEl.textContent = msg; toastEl.className = 'ztoast on'; clearTimeout(toastT); toastT = setTimeout(function () { toastEl.className = 'ztoast'; }, 3500); }

  function build() {
    if (st.root) return;
    var title = h('h1', { id: 'skT' }), closeB = h('button', { class: 'xbtn', 'aria-label': 'Close', text: '\u00d7', onclick: close });
    st.tabs = h('div', { class: 'tabs', role: 'tablist' });
    st.bar = h('div', { class: 'sbar' }); st.grid = h('div', { class: 'sgrid' }); st.list = h('div', { class: 'olist' });
    st.root = h('div', { id: 'skins', role: 'dialog', 'aria-modal': 'true', 'aria-labelledby': 'skT', hidden: 'hidden' }, [h('div', { class: 'spanel' }, [h('div', { class: 'shead' }, [title, closeB]), st.tabs, st.bar, st.grid, st.list])]);
    st.root.addEventListener('keydown', function (e) { e.stopPropagation(); if (e.key === 'Escape' && !modal) close(); });
    st.root.addEventListener('keyup', function (e) { e.stopPropagation(); });
    st.title = title; document.body.appendChild(st.root);
    U.onLang(function () { if (!st.root.hidden) render(); });
  }
  function pill(text, cls) { return h('span', { class: 'pill ' + (cls || ''), text: text }); }
  function statusText(s) { return T('ord_' + s); }
  function render() {
    if (!st.root) return;
    st.title.textContent = T('sk_title');
    var pc = pendIds().length;
    st.tabs.textContent = '';
    [['c', T('sk_chars')], ['w', T('sk_weps')], ['orders', T('sk_orders') + (pc ? ' (' + pc + ')' : '')]].forEach(function (t) {
      st.tabs.appendChild(h('button', { role: 'tab', 'aria-selected': st.tab === t[0] ? 'true' : 'false', class: st.tab === t[0] ? 'on' : '', text: t[1], onclick: function () { st.tab = t[0]; render(); } }));
    });
    st.bar.textContent = '';
    if (U.mode() !== 'user') st.bar.appendChild(h('div', { class: 'guest' }, [h('span', { text: T('sk_guest') }), h('button', { class: 'primary', text: T('sk_signin'), onclick: function () { close(); U.showAuth(); } })]));
    else st.bar.appendChild(h('div', { class: 'muted', text: T('sk_manual') }));
    if (st.err) st.bar.appendChild(h('div', { class: 'ferr', role: 'alert', text: st.err }));
    if (st.tab === 'w') st.bar.appendChild(h('div', { class: 'muted', text: T('sk_wnote') }));
    st.grid.textContent = ''; st.list.textContent = '';
    st.grid.hidden = st.tab === 'orders'; st.list.hidden = st.tab !== 'orders';
    if (st.tab === 'orders') return renderOrders();
    var sk = U.sk(), pend = pendIds(), kind = st.tab;
    S.ORDER[kind].forEach(function (id) {
      var d = S.DEF[id], own = sk.own.indexOf(id) >= 0, eq = sk.sel[kind] === id, price = priceOf(id), isPend = pend.indexOf(id) >= 0;
      var img = h('img', { class: 'thumb', alt: nm(id), width: '176', height: '176', draggable: 'false' });
      thumb(kind, id).then(function (u) { img.src = u; });
      var act;
      if (eq) act = h('button', { class: 'act eq', disabled: 'disabled', text: T('sk_equipped') });
      else if (own) act = h('button', { class: 'act', text: T('sk_equip'), onclick: function () { U.pick(id).then(function () { st.err = ''; render(); }).catch(function (er) { st.err = U.errText(er); render(); }); } });
      else if (isPend) act = h('button', { class: 'act', disabled: 'disabled', text: T('sk_pending') });
      else if (price <= 0 || (st.shop && !st.shop.open)) act = h('button', { class: 'act', disabled: 'disabled', text: T('sk_na') });
      else if (!st.shop || !st.shop.methods || !(st.shop.methods.instapay || st.shop.methods.vodafone)) act = h('button', { class: 'act', disabled: 'disabled', text: T('sk_soon') });
      else act = h('button', { class: 'act buy', text: T('sk_buy') + ' \u00b7 ' + price + ' ' + T('egp'), onclick: function () { buy(id); } });
      st.grid.appendChild(h('div', { class: 'scard t' + d.tier + (eq ? ' sel' : '') }, [
        d.tier ? h('span', { class: 'tier', text: T('sk_tier' + d.tier) }) : null, img,
        h('div', { class: 'sname', text: nm(id) }),
        h('div', { class: 'sprice' }, [d.price === 0 ? pill(T('sk_free'), 'free') : own ? pill(T('sk_owned'), 'own') : pill(price > 0 ? price + ' ' + T('egp') : '-', 'cost')]), act]));
    });
  }
  function renderOrders() {
    if (U.mode() !== 'user') return;
    if (!st.orders.length) { st.list.appendChild(h('p', { class: 'muted', text: T('ord_none') })); return; }
    var loc = U.isAr() ? 'ar-EG' : 'en-GB';
    st.orders.forEach(function (o) {
      var sid = S.DEF[o.skin] ? o.skin : null;
      st.list.appendChild(h('div', { class: 'orow' }, [
        h('div', { class: 'oinfo' }, [h('b', { text: sid ? nm(sid) : o.skin }), h('div', { class: 'muted', text: o.price + ' ' + T('egp') + ' \u00b7 ' + T('pay_' + o.method) + ' \u00b7 ' + T('ord_ref') + ' ' + o.ref }), h('div', { class: 'muted', text: new Date(o.created).toLocaleString(loc) }), o.note ? h('div', { class: 'ferr', text: o.note }) : null]),
        h('div', { class: 'oright' }, [pill(statusText(o.status), 'st-' + o.status), o.status === 'pending' ? h('button', { class: 'secondary sm', text: T('ord_cancel'), onclick: function () { U.api('order/cancel', { id: o.id }).then(function (j) { st.orders = j.orders; render(); }).catch(function (er) { st.err = U.errText(er); render(); }); } }) : null])]));
    });
  }
  function load() {
    if (U.mode() !== 'user') { render(); return Promise.resolve(); }
    st.err = '';
    return Promise.all([U.api('shop'), U.api('orders'), U.refresh()]).then(function (r) { st.shop = r[0]; st.orders = r[1].orders || []; st.loaded = true; }).catch(function (er) { st.err = er.status === 0 ? T('sk_loadfail') : U.errText(er); }).then(render);
  }
  function startPoll() {
    clearInterval(st.poll);
    st.poll = setInterval(function () {
      if (st.root.hidden || U.mode() !== 'user') { clearInterval(st.poll); return; }
      var before = pendIds();
      Promise.all([U.api('orders'), U.refresh()]).then(function (r) {
        st.orders = r[0].orders || [];
        before.forEach(function (id) { if (U.sk().own.indexOf(id) >= 0) toastSay(T('sk_unlocked', { n: nm(id) })); });
        render(); if (!pendIds().length) clearInterval(st.poll);
      }).catch(function () {});
    }, 15000);
  }
  function open(tab) {
    build(); if (tab) st.tab = tab; st.root.hidden = false; document.documentElement.classList.add('zmodal'); render();
    load().then(function () { if (pendIds().length) startPoll(); });
    var b = st.root.querySelector('.tabs button'); if (b) b.focus();
  }
  function close() { closeModal(); if (st.root) st.root.hidden = true; clearInterval(st.poll); document.documentElement.classList.remove('zmodal'); }
  window.ZR_SKINS_UI = { open: open, close: close, changePw: changePw, confirm: confirmDlg };
})();
