'use strict';

const crypto = require('node:crypto');

const PAGE = `<!doctype html>
<html lang="fa" dir="rtl">
<head>
<meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">
<meta name="theme-color" content="#090914">
<title>RAHMAN-ANTI | Control Center</title>
<style>
:root{color-scheme:dark;--bg:#090914;--side:#0e0e1b;--panel:#131324;--card:#17172b;--line:#292941;--purple:#9270ff;--cyan:#62d7e8;--green:#35d6a0;--yellow:#f3bd62;--red:#ff7185;--text:#f4f1ff;--muted:#9c9ab4}
*{box-sizing:border-box}body{margin:0;background:radial-gradient(ellipse at 75% -10%,#30215b66,transparent 38%),var(--bg);color:var(--text);font:14px/1.7 Tahoma,Arial,sans-serif}
button,input{font:inherit}button{cursor:pointer}.layout{min-height:100vh;display:grid;grid-template-columns:245px minmax(0,1fr)}
aside{background:linear-gradient(180deg,#111123,#0b0b16);border-left:1px solid var(--line);padding:24px 16px;display:flex;flex-direction:column;gap:25px}
.brand{display:flex;align-items:center;gap:12px;padding:4px 8px}.logo{width:42px;height:42px;border-radius:13px;background:linear-gradient(135deg,#8068ff,#35c9d9);display:grid;place-items:center;font-size:23px;font-weight:900;color:white;box-shadow:0 8px 28px #7259d744}.brand b{display:block;font:800 17px Arial;letter-spacing:1px}.brand small{color:var(--muted);font-size:11px}
.navlabel{color:#77758f;font-size:10px;font-weight:bold;letter-spacing:1.5px;padding:0 12px}.nav{display:grid;gap:6px}.nav a{color:#aaa8c0;text-decoration:none;padding:11px 13px;border-radius:11px;display:flex;align-items:center;gap:11px}.nav a.active,.nav a:hover{background:#282044;color:#fff}.nav .ico{width:20px;text-align:center;font-size:16px}
.sidefoot{margin-top:auto;border:1px solid var(--line);background:#141426;border-radius:14px;padding:13px}.sidefoot b{font-size:12px}.sidefoot p{color:var(--muted);font-size:11px;margin:5px 0 0}
main{padding:28px clamp(16px,3vw,42px);max-width:1500px;width:100%;margin:auto}.top{display:flex;align-items:center;justify-content:space-between;gap:14px;margin-bottom:26px}.eyebrow{color:var(--purple);font-size:11px;font-weight:bold;letter-spacing:1px}.top h1{font-size:24px;margin:3px 0 0}.top p{margin:3px 0 0;color:var(--muted);font-size:12px}.actions{display:flex;gap:9px;flex-wrap:wrap}
.btn{border:1px solid var(--line);background:#1a1a30;color:var(--text);padding:9px 14px;border-radius:10px}.btn.primary{background:linear-gradient(110deg,#715be0,#8e59c7);border:0;font-weight:bold}.btn.danger{color:#ff9cab;border-color:#673342}
.banner{display:flex;align-items:center;justify-content:space-between;gap:14px;background:linear-gradient(100deg,#211b3d,#15172d);border:1px solid #39305f;border-radius:16px;padding:16px 18px;margin-bottom:18px}.banner strong{display:block;font-size:14px}.banner small{color:#b9b3d0}.pill{display:inline-flex;align-items:center;gap:7px;border-radius:999px;padding:5px 11px;background:#26213d;color:#c9baff;font-size:11px;white-space:nowrap}.dot{width:7px;height:7px;border-radius:50%;background:var(--yellow);box-shadow:0 0 12px currentColor}.dot.good{background:var(--green)}.dot.bad{background:var(--red)}
.grid{display:grid;grid-template-columns:repeat(4,minmax(0,1fr));gap:13px;margin:0 0 18px}.stat{background:linear-gradient(145deg,#19192d,#121221);border:1px solid var(--line);border-radius:15px;padding:16px;min-height:116px}.stathead{display:flex;justify-content:space-between;color:var(--muted);font-size:11px}.staticon{font-size:17px}.stat strong{display:block;font:800 27px Arial;margin:10px 0 1px}.stat small{color:var(--muted);font-size:10px}
.cols{display:grid;grid-template-columns:minmax(0,1.5fr) minmax(260px,.9fr);gap:15px}.panel{background:#121222;border:1px solid var(--line);border-radius:16px;padding:18px;margin-bottom:15px;min-width:0}.panelhead{display:flex;justify-content:space-between;align-items:center;gap:10px;margin-bottom:13px}.panel h2{font-size:14px;margin:0}.panelhead small{color:var(--muted);font-size:11px}.empty{border:1px dashed #34344e;border-radius:12px;padding:22px;text-align:center;color:var(--muted);font-size:12px}
.rowitem{display:flex;align-items:center;justify-content:space-between;gap:10px;padding:12px 0;border-bottom:1px solid #25253a}.rowitem:last-child{border-bottom:0}.rowitem b{font-size:12px}.rowitem small{display:block;color:var(--muted);font-size:10px}.status{font-size:11px;color:var(--yellow)}.status.online{color:var(--green)}.status.offline{color:var(--red)}.session-actions{display:flex;gap:6px;flex-wrap:wrap;justify-content:flex-end}.session-actions button{border:1px solid var(--line);background:#202039;color:var(--text);border-radius:8px;padding:5px 8px;font-size:10px}.session-actions button.danger{color:#ff9cab;border-color:#673342}
input{width:100%;background:#0c0c19;color:white;border:1px solid #373750;border-radius:10px;padding:11px 12px;outline:none;direction:ltr;text-align:left}input:focus{border-color:var(--purple)}.login{display:grid;grid-template-columns:1fr auto;gap:8px;margin-top:12px}.hint{font-size:10px;color:var(--muted);margin-top:9px}.warning{color:#ffd28a;background:#35291666;border:1px solid #70552e;border-radius:11px;padding:12px;font-size:11px;margin-top:12px}
.links{display:grid;gap:9px}.linkcard{display:flex;align-items:center;justify-content:space-between;gap:10px;padding:12px;border-radius:11px;background:#19192d;border:1px solid #2c2c45;color:var(--text);text-decoration:none}.linkcard span{color:var(--muted);font-size:11px}
footer{text-align:center;color:#65637c;font-size:10px;padding:12px}
@media(max-width:900px){.grid{grid-template-columns:repeat(2,minmax(0,1fr))}.cols{grid-template-columns:1fr}.layout{grid-template-columns:205px minmax(0,1fr)}}
@media(max-width:640px){.layout{display:block}aside{padding:12px 14px;border-left:0;border-bottom:1px solid var(--line);gap:10px}.brand{padding:0}.navlabel,.sidefoot{display:none}.nav{display:flex;overflow:auto}.nav a{white-space:nowrap;padding:7px 10px;font-size:11px}.nav a .ico{display:none}main{padding:18px 13px}.top{align-items:flex-start;flex-direction:column}.top h1{font-size:21px}.banner{align-items:flex-start;flex-direction:column}.grid{gap:8px}.stat{padding:12px;min-height:105px}.stat strong{font-size:23px}.panel{padding:14px}.login{grid-template-columns:1fr}.actions{width:100%}.actions .btn{flex:1}}
</style></head>
<body>
<div class="layout">
<aside>
 <div class="brand"><div class="logo">ϟ</div><div><b>RAHMAN-ANTI</b><small>SMART GROUP PROTECTION</small></div></div>
 <div><div class="navlabel">منوی اصلی / MAIN MENU</div><nav class="nav">
  <a class="active" href="#overview"><span class="ico">▦</span>داشبورد / Dashboard</a>
  <a href="#sessions"><span class="ico">◉</span>اتصال‌ها / Sessions</a>
  <a href="/pair"><span class="ico">⌁</span>اتصال واتساپ / Pairing</a>
  <a href="#security"><span class="ico">◇</span>امنیت گروه / Security</a>
 </nav></div>
 <div class="sidefoot"><b>RAIS RAHMAN</b><p>مدیریت هوشمند گروه‌های واتساپ<br>WhatsApp group protection</p></div>
</aside>
<main id="overview">
 <header class="top"><div><div class="eyebrow">CONTROL CENTER · V7.1</div><h1>داشبورد مدیریت</h1><p>نمای کلی و کنترل ربات واتساپ / WhatsApp bot overview</p></div><div class="actions"><button class="btn" id="refresh">↻ بروزرسانی</button><a class="btn primary" href="/pair" style="text-decoration:none">＋ اتصال واتساپ</a></div></header>
 <section class="banner"><div><strong id="heroStatus">در حال بررسی وضعیت سرور...</strong><small id="heroSub">اتصال واقعی واتساپ پس از جفت‌سازی نمایش داده می‌شود.</small></div><span class="pill"><i class="dot" id="heroDot"></i><span id="heroBadge">در حال بررسی / Checking</span></span></section>
 <section class="grid">
  <div class="stat"><div class="stathead"><span>وضعیت واتساپ / WhatsApp</span><span class="staticon">◉</span></div><strong id="whatsStat">—</strong><small>وضعیت اتصال حساب‌ها</small></div>
  <div class="stat"><div class="stathead"><span>نشست‌های فعال / Active</span><span class="staticon">⌁</span></div><strong id="activeStat">—</strong><small>از ظرفیت کل نشست‌ها</small></div>
  <div class="stat"><div class="stathead"><span>حالت ربات / Mode</span><span class="staticon">◈</span></div><strong id="modeStat">—</strong><small>عمومی یا خصوصی</small></div>
  <div class="stat"><div class="stathead"><span>ارائه‌دهنده هوش مصنوعی / AI</span><span class="staticon">✧</span></div><strong id="aiStat" style="font-size:18px">—</strong><small>تنظیم فعلی ربات</small></div>
 </section>
 <div class="cols">
  <div>
   <section class="panel" id="sessions"><div class="panelhead"><h2>اتصال‌های واتساپ / WhatsApp sessions</h2><small id="sessionCount">در انتظار اطلاعات</small></div><div id="sessionList" class="empty">برای نمایش نشست‌ها، ابتدا وارد پنل مدیریت شوید.</div></section>
   <section class="panel" id="security"><div class="panelhead"><h2>مرکز امنیت / Security center</h2><small>وضعیت قابلیت‌ها</small></div>
    <div class="rowitem"><div><b>ضدلینک / Anti-link</b><small>حذف لینک‌های غیرمجاز در گروه</small></div><span class="pill">تنظیم از داخل گروه</span></div>
    <div class="rowitem"><div><b>ضداسپم / Anti-spam</b><small>محافظت در برابر پیام‌های تکراری</small></div><span class="pill">تنظیم از داخل گروه</span></div>
    <div class="rowitem"><div><b>فیلتر کلمات / Word filter</b><small>مدیریت فهرست کلمات مسدود</small></div><span class="pill">تنظیم از داخل گروه</span></div>
    <p class="hint">این بخش وضعیت زندهٔ هر گروه را هنوز دریافت نمی‌کند؛ فرمان‌های امنیتی از داخل گروه واتساپ مدیریت می‌شوند.</p>
   </section>
  </div>
  <div>
   <section class="panel"><div class="panelhead"><h2>دسترسی مالک / Owner access</h2><span class="pill">محافظت‌شده</span></div>
    <label for="token">رمز مدیریت / Admin token</label><input id="token" type="password" autocomplete="current-password" placeholder="توکن محرمانه را وارد کنید">
    <div class="login"><button class="btn primary" id="login">ورود و دریافت اطلاعات</button><button class="btn" id="logout">پاک‌کردن</button></div>
    <div class="hint" id="authHint">توکن فقط در حافظه همین صفحه استفاده می‌شود و ذخیره نمی‌شود.</div>
    <div class="warning" id="adminWarning" hidden>دسترسی مدیریت هنوز روی سرور فعال نشده است. متغیر ADMIN_TOKEN باید در تنظیمات Render تعریف شود (حداقل ۳۲ نویسه).</div>
   </section>
   <section class="panel"><div class="panelhead"><h2>دسترسی سریع / Quick links</h2></div><div class="links">
    <a class="linkcard" href="/pair"><b>صفحه اتصال واتساپ</b><span>Pairing portal ↗</span></a>
    <a class="linkcard" href="/health"><b>سلامت سرور</b><span>Health API ↗</span></a>
    <a class="linkcard" href="https://github.com/rahmantek578-lgtm/RAHMAN-ANTI" target="_blank" rel="noopener"><b>مخزن پروژه</b><span>GitHub ↗</span></a>
   </div></section>
   <section class="panel"><div class="panelhead"><h2>کنترل حالت ربات / Bot mode</h2></div><div class="actions"><button class="btn" id="privateMode">خصوصی / Private</button><button class="btn" id="publicMode">عمومی / Public</button></div><p class="hint" id="modeHint">برای تغییر حالت، ابتدا با توکن مالک وارد شوید.</p></section>
  </div>
 </div>
 <footer>RAHMAN-ANTI · CREATED BY RAIS RAHMAN · BILINGUAL CONTROL PANEL</footer>
</main></div>
<script>
const $=id=>document.getElementById(id);let token='';let health=null;
function authHeaders(){return {'authorization':'Bearer '+token,'content-type':'application/json'};}
async function request(path,options={}){const r=await fetch('/admin/api/'+path,{...options,headers:{...authHeaders(),...(options.headers||{})}});const d=await r.json().catch(()=>({error:'پاسخ سرور نامعتبر است'}));if(!r.ok)throw Error(d.error||('HTTP '+r.status));return d}
function showStatus(online){$('heroDot').className='dot '+(online?'good':'');$('heroBadge').textContent=online?'آنلاین / Online':'منتظر اتصال / Waiting';$('heroStatus').textContent=online?'حداقل یک حساب واتساپ متصل است':'سرور آماده است؛ واتساپ هنوز متصل نیست';$('heroSub').textContent=online?'اتصال واتساپ برقرار است.':'برای فعال‌شدن ربات، از صفحه اتصال یک حساب را جفت‌سازی کنید.';$('whatsStat').textContent=online?'ONLINE':'WAITING';$('whatsStat').style.color=online?'var(--green)':'var(--yellow)'}
async function refreshHealth(){try{const r=await fetch('/health',{cache:'no-store'});if(!r.ok)throw Error();health=await r.json();const online=health.status==='online';showStatus(online);$('activeStat').textContent=(health.activeSessions??0)+' / '+(health.maxSessions??'—');$('modeStat').textContent=health.mode==='public'?'PUBLIC':'PRIVATE';}catch{$('heroStatus').textContent='ارتباط با سرور برقرار نشد';$('heroSub').textContent='آدرس سرویس یا وضعیت شبکه را بررسی کنید.';$('heroBadge').textContent='Server unavailable';$('heroDot').className='dot bad';}}
function renderSessions(rows){
 const box=$('sessionList');$('sessionCount').textContent=rows.length+' نشست';box.replaceChildren();
 if(!rows.length){box.className='empty';box.textContent='هنوز هیچ حساب واتساپی اضافه نشده است. از دکمه «اتصال واتساپ» استفاده کنید.';return}
 box.className='';
 for(const s of rows){
  const row=document.createElement('div');row.className='rowitem';
  const info=document.createElement('div');const name=document.createElement('b');name.textContent=s.phoneNumber;
  const meta=document.createElement('small');meta.textContent=(s.status||'unknown')+' · '+(s.mode||'private');info.append(name,meta);
  const actions=document.createElement('div');actions.className='session-actions';
  const state=document.createElement('span');state.className='status '+(s.status==='online'?'online':s.status==='offline'?'offline':'');
  state.textContent=s.status==='online'?'متصل / Online':'وضعیت / '+s.status;
  const mode=document.createElement('button');mode.textContent=s.mode==='public'?'تغییر به خصوصی':'تغییر به عمومی';
  mode.onclick=async()=>{mode.disabled=true;try{await request('sessions/'+s.id+'/mode',{method:'POST',body:JSON.stringify({mode:s.mode==='public'?'private':'public'})});await loadAdmin()}catch(e){$('authHint').textContent=e.message;mode.disabled=false}};
  const remove=document.createElement('button');remove.className='danger';remove.textContent='حذف نشست';
  remove.onclick=async()=>{if(!confirm('این اتصال واتساپ حذف شود؟'))return;remove.disabled=true;try{await request('sessions/'+s.id,{method:'DELETE'});await loadAdmin()}catch(e){$('authHint').textContent=e.message;remove.disabled=false}};
  actions.append(state,mode,remove);row.append(info,actions);box.append(row);
 }
}
async function loadAdmin(){if(!token){$('authHint').textContent='ابتدا توکن مدیریت را وارد کنید.';return}try{const [s,ss]=await Promise.all([request('status'),request('sessions')]);$('aiStat').textContent=s.aiProvider||'Not set';$('modeStat').textContent=(s.mode||'private').toUpperCase();$('activeStat').textContent=(ss.sessions.filter(x=>x.status==='online').length)+' / '+s.maxSessions;renderSessions(ss.sessions);$('authHint').textContent='ورود موفق بود؛ اطلاعات مدیریت دریافت شد.';$('adminWarning').hidden=true;$('modeHint').textContent='حالت ربات را با دکمه‌های بالا تغییر دهید.';}catch(e){$('authHint').textContent=e.message;if(/disabled|Unauthorized|غیرمجاز/i.test(e.message))$('adminWarning').hidden=false;}}
async function setMode(mode){try{const d=await request('mode',{method:'POST',body:JSON.stringify({mode})});$('modeHint').textContent=d.message;await refreshHealth();await loadAdmin()}catch(e){$('modeHint').textContent=e.message}}
$('login').onclick=loadAdmin;$('refresh').onclick=async()=>{await refreshHealth();await loadAdmin()};$('logout').onclick=()=>{token='';$('token').value='';$('authHint').textContent='توکن پاک شد.';renderSessions([])};$('privateMode').onclick=()=>setMode('private');$('publicMode').onclick=()=>setMode('public');
refreshHealth();setInterval(refreshHealth,15000);
</script></body></html>`;

function safeEqual(a, b) {
  const left = Buffer.from(String(a));
  const right = Buffer.from(String(b));
  return left.length === right.length && crypto.timingSafeEqual(left, right);
}

function createAdminPanel({ token, getStatus, setMode, getSessions = () => [], removeSession = async () => false, setSessionMode = async () => {} }) {
  const failedAttempts = new Map();
  const failureWindowMs = 10 * 60 * 1000;
  const maxFailures = 8;
  return async function handle(req, res) {
    let pathname;
    try { pathname = new URL(req.url || '/', 'http://localhost').pathname; }
    catch { pathname = ''; }
    if (pathname === '/admin' || pathname === '/admin/') {
      if (req.method !== 'GET') { res.writeHead(405); return res.end(); }
      res.writeHead(200, { 'content-type': 'text/html; charset=utf-8', 'cache-control': 'no-store', 'x-content-type-options': 'nosniff' });
      return res.end(PAGE);
    }
    if (!pathname.startsWith('/admin/api/')) return false;
    const clientIp = String(req.socket?.remoteAddress || 'unknown');
    const now = Date.now();
    const attempts = (failedAttempts.get(clientIp) || []).filter(time => now - time < failureWindowMs);
    if (attempts.length >= maxFailures) {
      res.writeHead(429, { 'content-type': 'application/json; charset=utf-8', 'cache-control': 'no-store', 'retry-after': '600' });
      res.end(JSON.stringify({ error: 'تلاش‌های ناموفق زیاد است؛ بعداً دوباره امتحان کن. / Too many failed attempts; try again later.' }));
      return true;
    }
    const supplied = String(req.headers.authorization || '').replace(/^Bearer\s+/i, '');
    if (!token || token.length < 32 || !safeEqual(supplied, token)) {
      attempts.push(now);
      failedAttempts.set(clientIp, attempts);
      if (failedAttempts.size > 2000) {
        for (const [ip, times] of failedAttempts) {
          if (!times.length || now - times[times.length - 1] > failureWindowMs) failedAttempts.delete(ip);
        }
      }
      res.writeHead(401, { 'content-type': 'application/json; charset=utf-8', 'cache-control': 'no-store' });
      res.end(JSON.stringify({ error: !token || token.length < 32 ? 'ADMIN_TOKEN روی سرور تنظیم نشده است. / Admin access is not configured.' : 'دسترسی غیرمجاز / Unauthorized' }));
      return true;
    }
    failedAttempts.delete(clientIp);
    const send = (status, data) => {
      res.writeHead(status, { 'content-type': 'application/json; charset=utf-8', 'cache-control': 'no-store' });
      res.end(JSON.stringify(data));
    };
    if (pathname === '/admin/api/status' && req.method === 'GET') { send(200, getStatus()); return true; }
    if (pathname === '/admin/api/sessions' && req.method === 'GET') { send(200, { sessions: getSessions() }); return true; }
    const sessionModeMatch = pathname.match(/^\/admin\/api\/sessions\/([a-f0-9-]{36})\/mode$/i);
    if (sessionModeMatch && req.method === 'POST') {
      let raw = ''; let tooLarge = false;
      req.on('data', chunk => { if (tooLarge) return; raw += chunk; if (raw.length > 1024) { tooLarge = true; send(413, { error: 'درخواست بیش از حد بزرگ است. / Request too large.' }); } });
      req.on('end', async () => { if (tooLarge) return; try { const data = JSON.parse(raw || '{}'); if (!['public','private'].includes(data.mode)) return send(400,{error:'حالت نامعتبر است.'}); await setSessionMode(sessionModeMatch[1],data.mode); send(200,{message:'حالت نشست تغییر کرد. / Session mode updated.'}); } catch(error){send(400,{error:error.message||'درخواست نامعتبر است.'});} });
      return true;
    }
    const removeMatch = pathname.match(/^\/admin\/api\/sessions\/([a-f0-9-]{36})$/i);
    if (removeMatch && req.method === 'DELETE') { try { const removed=await removeSession(removeMatch[1]); send(removed?200:404,{message:removed?'نشست حذف شد. / Session removed.':'نشست پیدا نشد. / Session not found.'}); } catch { send(500,{error:'حذف نشست ناموفق بود. / Could not remove session.'}); } return true; }
    if (pathname === '/admin/api/mode' && req.method === 'POST') {
      let raw='';let tooLarge=false;
      req.on('data',chunk=>{if(tooLarge)return;raw+=chunk;if(raw.length>2048){tooLarge=true;send(413,{error:'درخواست بیش از حد بزرگ است. / Request too large.'});}});
      req.on('end',async()=>{if(tooLarge)return;try{const data=JSON.parse(raw||'{}');if(!['public','private'].includes(data.mode))return send(400,{error:'حالت نامعتبر است.'});await setMode(data.mode);send(200,{message:'حالت ربات تغییر کرد. / Bot mode updated.'});}catch{send(400,{error:'درخواست نامعتبر است.'});}});
      return true;
    }
    send(404,{error:'Not found'});return true;
  };
}
module.exports = { createAdminPanel };
