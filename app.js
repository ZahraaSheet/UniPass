const C = window.UNIPASS, $ = s => document.querySelector(s);
const sb = window.supabase.createClient(C.SUPABASE_URL, C.SUPABASE_ANON_KEY);
let lang = localStorage.getItem('lang') || 'en', user = null, prof = null, sub = null;
const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const CATS = {cafes:['Cafés','مقاهي'],restaurants:['Restaurants','مطاعم'],fashion:['Fashion','أزياء'],gyms:['Gyms','نوادي رياضية'],beauty:['Beauty','تجميل']};
const T = {
en:{home:'Home',how:'How it works',offers:'Offers',pricing:'Pricing',business:'For Businesses',about:'About',faq:'FAQ',contact:'Contact',login:'Log in',signup:'Sign up',dash:'My pass',logout:'Log out',
h1:'Your semester, covered.',h2:'One pass for every student discount in Lebanon.',cta:'Get your pass',
s1:'Sign up',s1d:'Create an account with your LIU email.',s2:'Pay '+C.PRICE+' with Whish',s2d:'Send the semester fee and enter your Whish reference.',s3:'Show your QR',s3d:'Show your pass at any partner and the discount is yours.',
price:C.PRICE+' / semester',pf:['Every partner discount','Digital QR pass','One semester of access, '+C.MONTHS+' months'],
locked:'Subscribe to unlock this offer',none:'No offers yet. Check back soon.',all:'All',
name:'Full name',uni:'University',major:'Major',phone:'Phone number',email:'University email',pass:'Password',
bad_email:'Use your LIU university email (ending in '+C.DOMAIN+').',check:'Account created. Check your email to confirm it, then log in.',
nopass:'Pay '+C.PRICE+' via Whish to '+C.WHISH+', then enter the Whish transaction reference below.',ref:'Whish reference',send:'Submit payment',
pending:'Payment received. We will activate your pass shortly.',active:'Active until',member:'Member code',expired:'Your pass has expired. Pay again to renew.',
biz_t:'Partner with UniPass',biz_d:'Reach verified students. No upfront cost.',bname:'Business name',cname:'Contact name',cat:'Category',msg:'Message',apply:'Send application',sent:'Thank you! We will contact you soon.',
about_t:'About UniPass',about_d:'UniPass connects Lebanese university students with local brands that offer exclusive discounts. Student discounts. More possibilities.',
faq:[['Who can join?','LIU students with a university email.'],['How do I pay?','Send the fee with Whish and enter the reference. We confirm and activate your pass.'],['How long does a pass last?','One semester ('+C.MONTHS+' months).'],['How do I use a discount?','Show your QR or member code at the partner.']],
contact_t:'Contact us',v_t:'Verify a member',code:'Member code',partner:'Partner',check_btn:'Verify',valid:'Valid member',invalid:'Not valid or expired',
need:'Please log in first.',err:'Something went wrong. Try again.'},
ar:{home:'الرئيسية',how:'كيف يعمل',offers:'العروض',pricing:'الأسعار',business:'للشركات',about:'من نحن',faq:'أسئلة شائعة',contact:'تواصل معنا',login:'تسجيل الدخول',signup:'إنشاء حساب',dash:'بطاقتي',logout:'تسجيل الخروج',
h1:'فصلك الدراسي، مغطّى.',h2:'بطاقة واحدة لكل خصومات الطلاب في لبنان.',cta:'احصل على بطاقتك',
s1:'سجّل',s1d:'أنشئ حساباً ببريدك الجامعي في LIU.',s2:'ادفع '+C.PRICE+' عبر Whish',s2d:'أرسل رسوم الفصل وأدخل رقم مرجع Whish.',s3:'أظهر رمز QR',s3d:'أظهر بطاقتك عند أي شريك واحصل على الخصم.',
price:C.PRICE+' / فصل',pf:['كل خصومات الشركاء','بطاقة QR رقمية','فصل دراسي كامل، '+C.MONTHS+' أشهر'],
locked:'اشترك لفتح هذا العرض',none:'لا توجد عروض بعد. عد قريباً.',all:'الكل',
name:'الاسم الكامل',uni:'الجامعة',major:'الاختصاص',phone:'رقم الهاتف',email:'البريد الجامعي',pass:'كلمة المرور',
bad_email:'استخدم بريدك الجامعي في LIU (ينتهي بـ '+C.DOMAIN+').',check:'تم إنشاء الحساب. تحقق من بريدك لتأكيده ثم سجّل الدخول.',
nopass:'ادفع '+C.PRICE+' عبر Whish إلى '+C.WHISH+'، ثم أدخل رقم مرجع العملية أدناه.',ref:'مرجع Whish',send:'أرسل الدفع',
pending:'تم استلام الدفع. سنفعّل بطاقتك قريباً.',active:'فعّالة حتى',member:'رمز العضو',expired:'انتهت صلاحية بطاقتك. ادفع مجدداً للتجديد.',
biz_t:'كن شريكاً مع UniPass',biz_d:'تواصل مع طلاب موثّقين. بلا كلفة مسبقة.',bname:'اسم المتجر',cname:'اسم المسؤول',cat:'الفئة',msg:'رسالتك',apply:'أرسل الطلب',sent:'شكراً! سنتواصل معك قريباً.',
about_t:'عن UniPass',about_d:'UniPass يربط طلاب الجامعات اللبنانية بعلامات محلية تقدّم خصومات حصرية. خصومات للطلاب. إمكانيات أكثر.',
faq:[['من يمكنه الانضمام؟','طلاب LIU ببريد جامعي.'],['كيف أدفع؟','أرسل الرسوم عبر Whish وأدخل المرجع. نؤكد الدفع ونفعّل بطاقتك.'],['كم تدوم البطاقة؟','فصل دراسي واحد ('+C.MONTHS+' أشهر).'],['كيف أستخدم الخصم؟','أظهر رمز QR أو رمز العضو عند الشريك.']],
contact_t:'تواصل معنا',v_t:'التحقق من عضو',code:'رمز العضو',partner:'الشريك',check_btn:'تحقق',valid:'عضو صالح',invalid:'غير صالح أو منتهي',
need:'الرجاء تسجيل الدخول أولاً.',err:'حدث خطأ. حاول مجدداً.'}};
const t = k => T[lang][k] ?? k;
const cat = c => (CATS[c] || [c, c])[lang === 'ar' ? 1 : 0];
const view = h => { $('#app').innerHTML = h; window.scrollTo(0, 0); };
const fld = (id, label, type = 'text', extra = '') => `<label>${label}<input id="${id}" type="${type}" ${extra} required></label>`;
const catSel = id => `<label>${t('cat')}<select id="${id}">${Object.keys(CATS).map(k => `<option value="${k}">${cat(k)}</option>`).join('')}</select></label>`;
const note = (el, text, cls = '') => { el.innerHTML = `<div class="msg ${cls}">${esc(text)}</div>`; };
const emailOk = e => { e = e.trim().toLowerCase(); return e.endsWith('@' + C.DOMAIN) || e.endsWith('.' + C.DOMAIN); };

async function loadUser() {
  const { data } = await sb.auth.getSession(); user = data.session?.user || null; prof = sub = null;
  if (user) {
    prof = (await sb.from('profiles').select('*').eq('id', user.id).maybeSingle()).data;
    sub = (await sb.from('subscriptions').select('*').eq('user_id', user.id).order('created_at', { ascending: false }).limit(1).maybeSingle()).data;
  }
}
const isActive = () => sub && sub.status === 'active' && new Date(sub.ends_at) > new Date();

function chrome() {
  document.documentElement.lang = lang; document.documentElement.dir = lang === 'ar' ? 'rtl' : 'ltr';
  const L = [['','home'],['how','how'],['offers','offers'],['pricing','pricing'],['business','business'],['about','about'],['faq','faq'],['contact','contact']];
  if (user) { L.push(['dashboard','dash']); if (prof?.role === 'admin') L.push(['admin', 'Admin']); } else L.push(['login','login'], ['signup','signup']);
  $('#nav').innerHTML = L.map(([h, k]) => `<a href="#/${h}">${esc(T[lang][k] || k)}</a>`).join('') + (user ? `<a href="#" id="out">${t('logout')}</a>` : '');
  $('#lang').textContent = lang === 'ar' ? 'English' : 'عربي';
  $('#foot').innerHTML = `© UniPass · <a href="${C.INSTAGRAM}" target="_blank" rel="noopener">Instagram</a> · <a href="tel:${C.PHONE.replace(/\s/g,'')}">${C.PHONE}</a> · <a href="mailto:${C.EMAIL}">${C.EMAIL}</a>`;
  const o = $('#out'); if (o) o.onclick = async e => { e.preventDefault(); await sb.auth.signOut(); location.hash = '#/'; };
}

const pages = {
  home() { view(`<section class="hero"><div><h1>${t('h1')}</h1><p>${t('h2')}</p><a class="btn" href="#/${user ? 'dashboard' : 'signup'}">${t('cta')}</a></div>
    <div class="passcard"><b>UniPass</b><span>STUDENT PASS · LIU</span></div></section>
    <div class="grid">${[1,2,3].map(i => `<div class="card"><h3>${t('s'+i)}</h3><p>${t('s'+i+'d')}</p></div>`).join('')}</div>`); },
  how() { view(`<h2>${t('how')}</h2><div class="grid">${[1,2,3].map(i => `<div class="card"><h3>${t('s'+i)}</h3><p>${t('s'+i+'d')}</p></div>`).join('')}</div>`); },
  pricing() { view(`<h2>${t('pricing')}</h2><div class="card" style="max-width:420px"><h1 style="margin:0">${t('price')}</h1><ul>${t('pf').map(x => `<li>${x}</li>`).join('')}</ul><a class="btn dark" href="#/signup">${t('cta')}</a></div>`); },
  about() { view(`<h2>${t('about_t')}</h2><p style="max-width:60ch">${t('about_d')}</p>`); },
  faq() { view(`<h2>FAQ</h2>${t('faq').map(([q, a]) => `<div class="card" style="margin-bottom:.8rem"><h3>${q}</h3><p>${a}</p></div>`).join('')}`); },
  contact() { view(`<h2>${t('contact_t')}</h2><div class="card"><p>Instagram: <a href="${C.INSTAGRAM}" target="_blank" rel="noopener">@unipass._</a></p><p>${t('phone')}: <a href="tel:${C.PHONE.replace(/\s/g,'')}">${C.PHONE}</a></p><p>Email: <a href="mailto:${C.EMAIL}">${C.EMAIL}</a></p></div>`); },
  async offers() {
    view('<h2>' + t('offers') + '</h2><div id="ol"></div>');
    const { data } = await sb.rpc('get_offers'); const rows = data || [];
    $('#ol').innerHTML = !rows.length ? `<p>${t('none')}</p>` : `<div class="grid">${rows.map(r => `<div class="card ${r.offer ? '' : 'lock'}"><span class="tag">${cat(r.category)}</span><h3>${esc(r.name)}</h3>
      ${r.offer ? `<p><b>${esc(r.offer)}</b></p><p>${esc(r.description)}</p>` : `<p class="lockt">20% off for students</p><p><a href="#/${user ? 'dashboard' : 'signup'}">${t('locked')}</a></p>`}</div>`).join('')}</div>`;
  },
  business() {
    view(`<h2>${t('biz_t')}</h2><p>${t('biz_d')}</p><form id="f">${fld('bn', t('bname'))}${fld('cn', t('cname'))}${fld('ph', t('phone'), 'tel')}${catSel('ct')}<label>${t('msg')}<textarea id="ms" rows="3"></textarea></label><button class="btn dark">${t('apply')}</button><div id="r"></div></form>`);
    $('#f').onsubmit = async e => { e.preventDefault();
      const { error } = await sb.from('partner_applications').insert({ business: $('#bn').value, contact: $('#cn').value, phone: $('#ph').value, category: $('#ct').value, message: $('#ms').value });
      error ? note($('#r'), t('err'), 'bad') : (e.target.reset(), note($('#r'), t('sent'), 'ok')); };
  },
  signup() {
    view(`<h2>${t('signup')}</h2><form id="f">${fld('n', t('name'))}<label>${t('uni')}<select id="u"><option>LIU</option></select></label>${fld('m', t('major'))}${fld('p', t('phone'), 'tel')}${fld('e', t('email'), 'email')}${fld('pw', t('pass'), 'password', 'minlength="8"')}<button class="btn dark">${t('signup')}</button><div id="r"></div></form>`);
    $('#f').onsubmit = async e => { e.preventDefault();
      if (!emailOk($('#e').value)) return note($('#r'), t('bad_email'), 'bad');
      const { error } = await sb.auth.signUp({ email: $('#e').value.trim(), password: $('#pw').value, options: { data: { name: $('#n').value, university: $('#u').value, major: $('#m').value, phone: $('#p').value } } });
      error ? note($('#r'), error.message, 'bad') : note($('#r'), t('check'), 'ok'); };
  },
  login() {
    view(`<h2>${t('login')}</h2><form id="f">${fld('e', t('email'), 'email')}${fld('pw', t('pass'), 'password')}<button class="btn dark">${t('login')}</button><div id="r"></div></form>`);
    $('#f').onsubmit = async e => { e.preventDefault();
      const { error } = await sb.auth.signInWithPassword({ email: $('#e').value.trim(), password: $('#pw').value });
      error ? note($('#r'), error.message, 'bad') : (location.hash = '#/dashboard'); };
  },
  dashboard() {
    if (!user) return view(`<p class="msg">${t('need')} <a href="#/login">${t('login')}</a></p>`);
    let body;
    if (isActive()) body = `<p class="msg ok">${t('active')} ${new Date(sub.ends_at).toLocaleDateString()}</p><div class="qr" id="qr"></div><p>${t('member')}: <b style="font-size:1.4rem;letter-spacing:.1em">${esc(prof.member_code)}</b></p>`;
    else if (sub && sub.status === 'pending') body = `<p class="msg">${t('pending')}</p>`;
    else body = `${sub ? `<p class="msg bad">${t('expired')}</p>` : ''}<p class="msg">${t('nopass')}</p><form id="f">${fld('rf', t('ref'))}<button class="btn dark">${t('send')}</button><div id="r"></div></form>`;
    view(`<h2>${esc(prof?.name || '')}</h2>${body}`);
    if ($('#qr')) { const q = qrcode(0, 'M'); q.addData(location.origin + location.pathname + '#/verify/' + prof.member_code); q.make(); $('#qr').innerHTML = q.createSvgTag(6, 0); }
    if ($('#f')) $('#f').onsubmit = async e => { e.preventDefault();
      const { error } = await sb.from('subscriptions').insert({ user_id: user.id, whish_ref: $('#rf').value.trim(), status: 'pending' });
      error ? note($('#r'), t('err'), 'bad') : render(); };
  },
  async verify(code = '') {
    const { data } = await sb.rpc('get_offers');
    view(`<h2>${t('v_t')}</h2><form id="f">${fld('c', t('code'), 'text', `value="${esc(code)}"`)}<label>${t('partner')}<select id="pt">${(data || []).map(r => `<option value="${r.id}">${esc(r.name)}</option>`).join('')}</select></label><button class="btn dark">${t('check_btn')}</button><div id="r"></div></form>`);
    const run = async () => { const { data: d, error } = await sb.rpc('verify_member', { p_code: $('#c').value.trim(), p_partner: $('#pt').value || null });
      if (error) return note($('#r'), t('err'), 'bad');
      d.valid ? note($('#r'), `${t('valid')}: ${d.name}`, 'ok') : note($('#r'), t('invalid'), 'bad'); };
    $('#f').onsubmit = e => { e.preventDefault(); run(); };
  },
  async admin() {
    if (prof?.role !== 'admin') return view('<p class="msg bad">Admin only.</p>');
    const [s, p, a, r] = await Promise.all([
      sb.from('subscriptions').select('*,profiles(name,phone,member_code)').eq('status', 'pending').order('created_at'),
      sb.from('partners').select('*').order('created_at'),
      sb.from('partner_applications').select('*').order('created_at', { ascending: false }),
      sb.from('redemptions').select('id', { count: 'exact', head: true })]);
    const S = s.data || [], P = p.data || [], A = a.data || [];
    view(`<h2>Admin</h2><p class="msg">Redemptions so far: <b>${r.count ?? 0}</b></p>
    <h3>Pending payments</h3>${S.length ? `<table>${S.map(x => `<tr><td>${esc(x.profiles?.name)}<br>${esc(x.profiles?.phone)}</td><td>Whish ref: <b>${esc(x.whish_ref)}</b></td><td><button class="btn sm" data-ap="${x.id}">Approve</button> <button class="btn sm dark" data-rj="${x.id}">Reject</button></td></tr>`).join('')}</table>` : '<p>None.</p>'}
    <h3>Partners</h3><table>${P.map(x => `<tr><td>${esc(x.name)}</td><td>${esc(x.offer)}</td><td><button class="btn sm" data-tg="${x.id}" data-v="${x.active}">${x.active ? 'Hide' : 'Show'}</button></td></tr>`).join('')}</table>
    <h3>Add partner</h3><form id="f">${fld('pn', 'Name')}${catSel('pc')}${fld('po', 'Offer (e.g. 15% off)')}<label>Description<input id="pd"></label><button class="btn dark">Add</button></form>
    <h3>Partner applications</h3>${A.length ? `<table>${A.map(x => `<tr><td>${esc(x.business)}<br>${esc(x.contact)}</td><td>${esc(x.phone)}</td><td>${esc(x.category)}: ${esc(x.message)}</td></tr>`).join('')}</table>` : '<p>None.</p>'}`);
    const done = () => render();
    document.querySelectorAll('[data-ap]').forEach(b => b.onclick = async () => { const end = new Date(); end.setMonth(end.getMonth() + C.MONTHS);
      await sb.from('subscriptions').update({ status: 'active', starts_at: new Date().toISOString(), ends_at: end.toISOString() }).eq('id', b.dataset.ap); done(); });
    document.querySelectorAll('[data-rj]').forEach(b => b.onclick = async () => { await sb.from('subscriptions').update({ status: 'rejected' }).eq('id', b.dataset.rj); done(); });
    document.querySelectorAll('[data-tg]').forEach(b => b.onclick = async () => { await sb.from('partners').update({ active: b.dataset.v !== 'true' }).eq('id', b.dataset.tg); done(); });
    $('#f').onsubmit = async e => { e.preventDefault(); await sb.from('partners').insert({ name: $('#pn').value, category: $('#pc').value, offer: $('#po').value, description: $('#pd').value }); done(); };
  }
};
T.en.phone = 'Phone'; T.ar.phone = 'الهاتف';

async function render() {
  const [p, arg] = location.hash.slice(2).split('/');
  try { await loadUser(); } catch (e) {}
  chrome(); await (pages[p || 'home'] || pages.home)(arg);
}
$('#lang').onclick = () => { lang = lang === 'ar' ? 'en' : 'ar'; localStorage.setItem('lang', lang); render(); };
window.addEventListener('hashchange', render);
sb.auth.onAuthStateChange(() => render());
render();
