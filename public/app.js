const KEY='aion_bank_v1',BUILD='v17';
const mkIban=()=>'BE'+String(Math.floor(Math.random()*90)+10)+' '+(Math.floor(Math.random()*9000)+1000)+' '+(Math.floor(Math.random()*9000)+1000)+' '+(Math.floor(Math.random()*9000)+1000);
const seed={users:[
 {id:'u1',role:'user',name:'Jonas Verhoeven',cust:'44719822',email:'jonas@aionbank.finance',pass:'aionbank1',pin:'1234',frozen:{},
  accounts:[{id:'a1',label:'Euro account',kind:'current',cur:'EUR',iban:'BE68 5390 0754 7034',bic:'AIONBEBB',last4:'7034',open:2354.51},
            {id:'a2',label:'Dollar account',kind:'savings',cur:'USD',routing:'021000021',acct:'48291137',last4:'1137',open:8800.00}],
  payees:[{id:'p1',rail:'sepa',name:'Marta Silva',iban:'DE89 3704 0044 0532 0130 00',bic:'COBADEFFXXX'},
          {id:'p2',rail:'sepa',name:'Commune d\u2019Ixelles',iban:'BE71 0961 2345 6769',bic:'GEBABEBB'},
          {id:'p3',rail:'ach',name:'Ellie Marsh',routing:'011401533',acct:'48291137'},
          {id:'p4',rail:'ach',name:'R. Patel — landlord',routing:'021000021',acct:'77319045'}],
  tx:[{id:'t1',m:'Delhaize',d:'2026-12-05',a:'a1',v:-42.18,cat:'Groceries'},{id:'t2',m:'Interest',d:'2026-11-30',a:'a2',v:12.40,cat:'Interest'},
      {id:'t3',m:'Salary — Meridian SA',d:'2026-11-28',a:'a1',v:3100.00,cat:'Income'},{id:'t4',m:'Café Belga',d:'2026-11-26',a:'a1',v:-4.35,cat:'Eating out'},
      {id:'t5',m:'STIB',d:'2026-11-25',a:'a1',v:-2.80,cat:'Transport'},{id:'t6',m:'Rent',d:'2026-11-24',a:'a1',v:-1250.00,cat:'Housing'}]},
 {id:'u2',role:'user',name:'Sofie De Clercq',cust:'44720193',email:'sofie@aionbank.finance',pass:'aionbank1',pin:'1234',frozen:{},
  accounts:[{id:'b1',label:'Euro account',kind:'current',cur:'EUR',iban:'BE62 5100 0754 7061',bic:'AIONBEBB',last4:'7061',open:1120.00},
            {id:'b2',label:'Dollar account',kind:'savings',cur:'USD',routing:'021000021',acct:'66140228',last4:'0228',open:14250.00}],
  payees:[{id:'q1',rail:'sepa',name:'Marta Silva',iban:'DE89 3704 0044 0532 0130 00',bic:'COBADEFFXXX'}],
  tx:[{id:'s1',m:'Multipharma',d:'2026-12-06',a:'b1',v:-18.99,cat:'Health'},{id:'s2',m:'Salary — Northgate Studio',d:'2026-11-29',a:'b1',v:2450.00,cat:'Income'},
      {id:'s3',m:'Proximus',d:'2026-11-27',a:'b1',v:-31.00,cat:'Bills'},{id:'s4',m:'Interest',d:'2026-11-30',a:'b2',v:21.30,cat:'Interest'}]},
 {id:'u3',role:'user',name:'Mehdi Ouattara',cust:'44720648',email:'mehdi@aionbank.finance',pass:'aionbank1',pin:'1234',frozen:{},
  accounts:[{id:'c1',label:'Euro account',kind:'current',cur:'EUR',iban:'BE45 0011 6200 7741',bic:'AIONBEBB',last4:'7741',open:640.25}],
  payees:[{id:'r1',rail:'sepa',name:'Kestrel Logistics',iban:'BE29 6016 1331 9268',bic:'AIONBEBB'}],
  tx:[{id:'d1',m:'Brico',d:'2026-12-04',a:'c1',v:-86.40,cat:'Home'},{id:'d2',m:'Salary — Kestrel Logistics',d:'2026-11-28',a:'c1',v:1980.00,cat:'Income'},
      {id:'d3',m:'Q8 petrol',d:'2026-11-26',a:'c1',v:-54.10,cat:'Transport'}]},
 {id:'u0',role:'admin',name:'Administrator',cust:'00000001',email:'admin@aionbank.finance',pass:'aionbank1',pin:'0000',frozen:{},accounts:[],payees:[],tx:[]}]};
const branches=[
 {n:'Brussels — Centre',a:'Boulevard du Roi Albert II 6, 1000 Brussels',p:'Tel +32 2 588 21 00',h:'Mon–Fri 9:00–17:00 · Sat closed',open:true},
 {n:'Brussels — Louise',a:'Avenue Louise 149, 1050 Brussels',p:'Tel +32 2 626 21 11',h:'Mon–Fri 9:00–16:30 · Sat closed',open:true},
 {n:'Antwerp — Meir',a:'Meir 78, 2000 Antwerp',p:'Tel +32 3 232 40 60',h:'Mon–Fri 9:00–16:00 · Sat 9:00–12:30',open:false}];
let s=JSON.parse(localStorage.getItem(KEY)||'null')||seed;
let meId=sessionStorage.getItem('aion_sess')||null;
let view='home',filter='all',detail=null,adminPick=null,homeTab='Personal',mode='login',rst={step:'email',email:'',code:''},otp={id:null,email:'',code:''};
let pay={step:'account',acc:null,rail:null,pid:null,amt:'',ref:'',date:'',pid_ref:''};
const $=id=>document.getElementById(id),SYM={EUR:'€',USD:'$'};
const money=(v,cur='EUR')=>(v<0?'-':'')+SYM[cur]+Math.abs(v).toLocaleString(cur==='USD'?'en-US':'nl-BE',{minimumFractionDigits:2,maximumFractionDigits:2});
const me=()=>s.users.find(u=>u.id===meId)||null,user=id=>s.users.find(u=>u.id===id),acct=(u,id)=>u.accounts.find(a=>a.id===id);
const bal=(u,a)=>+(a.open+u.tx.filter(t=>t.a===a.id).reduce((n,t)=>n+t.v,0)).toFixed(2);
const curTotal=(u,cur)=>u.accounts.filter(a=>a.cur===cur).reduce((n,a)=>n+bal(u,a),0);
const save=()=>localStorage.setItem(KEY,JSON.stringify(s));
const reload=()=>{const raw=localStorage.getItem(KEY);if(raw){try{s=JSON.parse(raw);}catch(e){}}};
const esc=t=>String(t).replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/"/g,'&quot;');
const railName=r=>r==='ach'?'ACH · US dollars':'SEPA · euros';
const isBlocked=(uid,aid)=>{const u=user(uid),a=u&&u.accounts.find(x=>x.id===aid);return !!(a&&a.blocked)||localStorage.getItem('blk_'+uid+'_'+aid)==='1';};
const isSusp=uid=>{const u=user(uid);return !!(u&&u.suspended)||localStorage.getItem('susp_'+uid)==='1';};
const allFlags=()=>Object.keys(localStorage).filter(k=>/^(blk_|susp_)/.test(k)).map(k=>k+'='+localStorage.getItem(k));
function toast(t){const e=$('toast');e.textContent=t;e.classList.add('on');clearTimeout(window.tt);window.tt=setTimeout(()=>e.classList.remove('on'),4500);}
async function mail(kind,to,data){
 try{const r=await fetch('/api/email',{method:'POST',headers:{'content-type':'application/json'},body:JSON.stringify({kind,to,...data})});return r.ok;}
 catch(e){return false;}
}
const heroCopy={
 Personal:['One app for the money you move','Euro and dollar accounts under one login, with SEPA and ACH transfers built in.'],
 Everyday:['Everyday banking, handled','Payments, statements and card controls in one place, no branch visit.'],
 Plus:['A little more for 4.90 a month','Travel cover, higher limits and priority support on the Plus plan.'],
 Business:['Accounts built for trading','Multi-currency accounts with same-day settlement and free accounting.'],
 Private:['Discretion, by design','Relationship banking for portfolios above 5 million.']};
function cookies(){if(localStorage.getItem('aion_ck'))return;$('cookiebar').innerHTML=`<div class="cookie"><p>We use a small amount of local storage to keep you signed in and remember your data on this device.</p><button onclick="ck()">Accept</button></div>`;}
function ck(){localStorage.setItem('aion_ck','1');$('cookiebar').innerHTML='';}
let idle;
function resetIdle(){clearTimeout(idle);if(!me())return;idle=setTimeout(()=>{if(me())logoff('You were signed out after 20 minutes of inactivity.');},20*60*1000);}
['click','keydown','scroll','touchstart'].forEach(e=>document.addEventListener(e,resetIdle,{passive:true}));
function boot(){
 reload();
 if(meId&&!me()){meId=null;sessionStorage.removeItem('aion_sess');}
 let u=me();
 if(u&&isSusp(u.id)){meId=null;sessionStorage.removeItem('aion_sess');clearTimeout(idle);showSusp(u);u=null;}
 if(!u){$('hd').style.display='none';$('shell').innerHTML=homeView();return;}
 $('hd').style.display='';
 $('hdright').innerHTML=`<div class="who">${esc(u.name)}</div><div class="av">${esc(u.name.split(' ').map(w=>w[0]).join('').slice(0,2).toUpperCase())}</div><button class="off" onclick="logoff()">Log off</button>`;
 $('shell').innerHTML=actionHeader()+`<div class="body" id="body"></div>`;render();resetIdle();
}
const AH=[['accounts','Accounts','<path d="M4 10h16M4 10v9h16v-9"/><path d="M7 10V6h10v4"/>'],['pay','Pay','<path d="M3 12h14M12 6l6 6-6 6"/>'],
 ['tx','Statements','<path d="M6 3h9l4 4v14H6z"/><path d="M9 12h7M9 16h5"/>'],['cards','Cards','<rect x="2" y="6" width="20" height="12" rx="2"/><path d="M2 10h20"/>'],
 ['branches','Branch','<path d="M12 21s7-6.1 7-11a7 7 0 1 0-14 0c0 4.9 7 11 7 11z"/><circle cx="12" cy="10" r="2.5"/>']];
function actionHeader(){
 const items=[...AH];
 if(me().role==='admin')items.push(['admin','Admin','<path d="M12 3l8 4v6c0 5-3.5 7.5-8 8-4.5-.5-8-3-8-8V7z"/>']);
 return `<div class="ahead"><div class="ah ${view==='home'?'on':''}" onclick="go('home')"><svg viewBox="0 0 24 24"><path d="M3 11l9-7 9 7"/><path d="M6 10v10h12V10"/></svg>Home</div>${items.map(([k,l,ic])=>`<div class="ah ${view===k?'on':''}" onclick="go('${k}')"><svg viewBox="0 0 24 24">${ic}</svg>${l}</div>`).join('')}</div>`;
}
function go(v){view=v;detail=null;if(v==='pay')pay={step:'account',acc:null,rail:null,pid:null,amt:'',ref:'',date:'',pid_ref:''};boot();}
const MARK=`<span class="mark">A</span>`;
function homeView(){
 const u=me();if(!u)return guestHome();
 return `<div class="hero"><div class="herotxt"><h1>Good to see you, ${esc(u.name.split(' ')[0])}</h1><p>Euro and dollar accounts, one login. Send euros by SEPA, dollars by ACH.</p><button class="cta" onclick="go('pay')">Pay someone</button><button class="ghost" onclick="go('accounts')">Accounts</button></div>
 <div class="herocard"><div class="card"><h2>Your accounts</h2><p class="sub">Customer number ${esc(u.cust)}</p>
 <div class="totline"><span>Total in euro</span><b>${money(curTotal(u,'EUR'),'EUR')}</b></div>
 ${u.accounts.map(a=>`<div class="mini"><span>${esc(a.label)}<br><small class="rail">${a.cur==='USD'?'•••• '+esc(a.acct.slice(-4)):esc(a.iban)}</small></span><b class="${bal(u,a)<0?'neg':''}">${money(bal(u,a),a.cur)}</b></div>`).join('')||'<div class="cust">No accounts yet.</div>'}
 <a class="lnk" onclick="go('accounts')">View all accounts →</a></div></div></div>
 <div class="sec"><h3>Everyday banking</h3><p class="lede">Handled in the app, backed by people when you want them.</p><div class="prods">
 <div class="prod" onclick="toast('Euro account — SEPA transfers, no monthly fee.')"><div class="kicker">Account · EUR</div><b>Euro account</b><span>SEPA payments by IBAN and BIC, free across the euro area.</span></div>
 <div class="prod" onclick="toast('Dollar account — ACH in and out, 3.10% AER.')"><div class="kicker">Account · USD</div><b>Dollar account</b><span>US routing and account number, ACH in and out.</span></div>
 <div class="prod" onclick="toast('Everyday Plus — 4.90 a month, cancel anytime.')"><div class="kicker">Plus</div><b>Everyday Plus</b><span>Monthly plan with travel cover and higher limits.</span></div></div></div>
 <div class="rates"><b>Today's rates</b><br>Savings up to 3.10% AER · <a href="#">see all</a></div>${footer()}`;
}
function guestHome(){
 const [h,p]=heroCopy[homeTab];
 return `<div class="nav"><div class="navtop"><div class="brand" onclick="boot()">${MARK}<span>Aionbank</span></div></div>
 <div class="tabs">${Object.keys(heroCopy).map(t=>`<div class="tab ${homeTab===t?'on':''}" onclick="homeTab='${t}';boot()">${t}</div>`).join('')}</div>
 <button class="contact-btn" onclick="showContact()">Contact</button>
 <button class="logon-btn" onclick="$('em').focus()">Log on</button></div>
 <div class="hero"><div class="herotxt"><h1>${h}</h1><p>${p}</p><button class="cta" onclick="openReg()">Open an account</button></div>
 <div class="herocard"><div class="card" id="authcard">${authCard()}</div></div></div>
 <div class="quick">
 <div class="q" onclick="payFromHome()"><svg viewBox="0 0 24 24"><path d="M3 12h14M12 6l6 6-6 6"/></svg>Pay</div>
 <div class="q" onclick="goAuth('tx')"><svg viewBox="0 0 24 24"><path d="M6 3h9l4 4v14H6z"/><path d="M9 12h7M9 16h5"/></svg>Statements</div>
 <div class="q" onclick="goAuth('cards')"><svg viewBox="0 0 24 24"><rect x="2" y="6" width="20" height="12" rx="2"/><path d="M2 10h20"/></svg>Cards</div>
 <div class="q" onclick="goAuth('branches')"><svg viewBox="0 0 24 24"><path d="M12 21s7-6.1 7-11a7 7 0 1 0-14 0c0 4.9 7 11 7 11z"/><circle cx="12" cy="10" r="2.5"/></svg>Support</div></div>
 <div class="sec"><h3>Everyday banking</h3><p class="lede">Handled in the app, backed by people when you want them.</p><div class="prods">
 <div class="prod" onclick="toast('Euro account — SEPA transfers, no monthly fee.')"><div class="kicker">Account · EUR</div><b>Euro account</b><span>SEPA payments by IBAN and BIC, free across the euro area.</span></div>
 <div class="prod" onclick="toast('Dollar account — ACH in and out, 3.10% AER.')"><div class="kicker">Account · USD</div><b>Dollar account</b><span>US routing and account number, ACH in and out.</span></div>
 <div class="prod" onclick="toast('Everyday Plus — 4.90 a month, cancel anytime.')"><div class="kicker">Plus</div><b>Everyday Plus</b><span>Monthly plan with travel cover and higher limits.</span></div></div></div>
 <div class="rates"><b>Today's rates</b><br>Savings up to 3.10% AER · <a href="#">see all</a></div>${footer()}`;
}
function authCard(){
 if(mode==='register')return `<h2>Open an account</h2><p class="sub">Takes a minute. No documents needed.</p>
 <label for="rn">Full name</label><input id="rn" placeholder="First and last name" autocomplete="name">
 <label for="em">Email</label><input id="em" placeholder="Your email" autocomplete="email">
 <label for="pw">Password</label><div class="pw"><input id="pw" type="password" placeholder="At least 6 characters" autocomplete="new-password"><button onclick="togglePw()" id="pwbtn">SHOW</button></div>
 <label for="rpin">Transaction PIN (4 digits)</label><input id="rpin" type="password" inputmode="numeric" maxlength="4" placeholder="••••">
 <button class="go" onclick="register()">Open my account</button><div class="err" id="err"></div>
 <div class="links"><span>Already a customer?</span><a onclick="openLogin()">Log on</a></div>`;
 return `<h2>Log on</h2><p class="sub">Online banking</p>
 <label for="em">Email</label><input id="em" placeholder="Your email" autocomplete="username">
 <label for="pw">Password</label><div class="pw"><input id="pw" type="password" placeholder="Password" autocomplete="current-password"><button onclick="togglePw()" id="pwbtn">SHOW</button></div>
 <button class="go" onclick="logon()">Continue</button><div class="err" id="err"></div>
 <div class="links"><a onclick="forgot()">Forgotten details</a><a onclick="openReg()">Open an account</a></div>`;
}
function openReg(){mode='register';const c=$('authcard');if(c){c.innerHTML=authCard();$('rn').focus();}}
function openLogin(){mode='login';const c=$('authcard');if(c){c.innerHTML=authCard();$('em').focus();}}
function footer(){return `<footer><div class="cols"><div><a href="#">Accounts</a><br><a href="#">Savings</a><br><a href="#">Cards</a></div><div><a href="#">Loans</a><br><a href="#">Investing</a><br><a href="#">Help</a></div><div><a onclick="openReg()">Open an account</a><br><a onclick="goAuth('security')">Security</a></div></div><div class="fine">Aionbank · Brussels. An independent build; branding belongs to Aion Bank. Rates illustrative. Data is stored on this device.</div></footer>`;}
function payFromHome(){if(!me()){toast('Log on to send money.');const e=$('em');if(e)e.focus();return;}go('pay');}
function goAuth(v){if(!me()){toast('Log on first.');const e=$('em');if(e)e.focus();return;}go(v);}
function togglePw(){const p=$('pw'),b=$('pwbtn');if(!p)return;const h=p.type==='password';p.type=h?'text':'password';b.textContent=h?'HIDE':'SHOW';}
function showSusp(u){$('modal').innerHTML=`<div class="modal"><div class="sheet"><div class="ring" style="border-color:#e5484d"><svg width="40" height="40" viewBox="0 0 24 24" fill="none" stroke="#e5484d" stroke-width="2"><path d="M6 6l12 12M18 6L6 18"/></svg></div><h2>Account suspended</h2><p>Dear Customer, we have discovered suspicious activity on your account. An unauthorised IP address attempted a transaction, so the account has been flagged by our risk team. Visit your nearest branch with your ID card and a utility bill to confirm your identity, or write to queries@aionbank.finance.</p><button class="ok" onclick="closeModal()">OK</button></div></div>`;}
function closeModal(){$('modal').innerHTML='';}
function showContact(){
 $('modal').innerHTML=`<div class="modal" onclick="if(event.target===this)closeModal()"><div class="sheet"><h2>Contact us</h2><p>Queries, account questions and branch appointments.</p><div class="field"><label>Email</label><input value="queries@aionbank.finance" readonly onclick="this.select()"></div><p style="margin:0 0 4px;font-size:12px">Mon–Fri, 9:00–17:00 CET. Replies within one working day.</p><button class="ok" onclick="location.href='mailto:queries@aionbank.finance'">Open mail app</button><button class="ok" style="background:#fff;color:#111;border-color:#c9c9c9" onclick="closeModal()">Close</button></div></div>`;
}
function showOtp(){
 $('modal').innerHTML=`<div class="modal"><div class="sheet"><div class="ring"><svg width="34" height="34" viewBox="0 0 24 24" fill="none" stroke="#0C0D0B" stroke-width="1.8"><rect x="4" y="10" width="16" height="10" rx="2"/><path d="M8 10V7a4 4 0 0 1 8 0v3"/></svg></div>
 <h2>Enter your code</h2><p>We sent a 6-digit code to <b>${esc(otp.email)}</b>. It expires in 5 minutes.</p>
 <div class="field"><label>Code</label><input id="otpIn" inputmode="numeric" maxlength="6" autocomplete="one-time-code"></div>
 <button class="ok" onclick="checkOtp()">Continue</button>
 <button class="ok" style="background:#fff;color:#111;border-color:#c9c9c9" onclick="resendOtp()">Send a new code</button></div></div>`;
 setTimeout(()=>{const i=$('otpIn');if(i)i.focus();},60);
}
function checkOtp(){
 if(($('otpIn').value||'').trim()!==otp.code)return toast('That code does not match.');
 const u=user(otp.id);if(!u)return closeModal();
 closeModal();
 if(isSusp(u.id)){showSusp(u);return;}
 sessionStorage.removeItem('aion_fail');sessionStorage.removeItem('aion_lock');
 meId=u.id;sessionStorage.setItem('aion_sess',u.id);
 view=u.role==='admin'?'admin':'home';detail=null;mode='login';boot();toast('Signed in as '+u.name);
}
function resendOtp(){
 otp.code=String(Math.floor(Math.random()*900000)+100000);showOtp();
 mail('login',otp.email,{code:otp.code}).then(ok=>{if(!ok)toast('Mail failed — your code is '+otp.code);});
}
function forgot(){rst={step:'email',email:'',code:''};drawRst();}
function drawRst(){
 const st=rst.step;
 $('modal').innerHTML=`<div class="modal"><div class="sheet"><h2>Reset your password</h2>
 ${st==='email'?`<p>We will email a 6-digit code to the address on your account.</p><div class="field"><label>Email</label><input id="rse" value="${esc(rst.email)}" autocomplete="email"></div><button class="ok" onclick="sendReset()">Send code</button><button class="ok" style="background:#fff;color:#111;border-color:#c9c9c9" onclick="closeModal()">Cancel</button>`
 :st==='code'?`<p>A code was sent to <b>${esc(rst.email)}</b>. Enter it below.</p><div class="field"><label>Code</label><input id="rsc" inputmode="numeric" maxlength="6"></div><button class="ok" onclick="checkReset()">Continue</button><button class="ok" style="background:#fff;color:#111;border-color:#c9c9c9" onclick="forgot()">Start again</button>`
 :`<p>Choose a new password for <b>${esc(rst.email)}</b>.</p><div class="field"><label>New password</label><input id="rsp" type="password" placeholder="At least 6 characters"></div><button class="ok" onclick="doReset()">Save password</button>`}</div></div>`;
}
async function sendReset(){
 const e=($('rse').value||'').trim().toLowerCase();
 if(!s.users.some(x=>x.email===e))return toast('No account with that email.');
 rst.email=e;rst.code=String(Math.floor(Math.random()*900000)+100000);rst.step='code';drawRst();
 const ok=await mail('reset',e,{code:rst.code});
 toast(ok?'Code sent to '+e:'Mail failed — your code is '+rst.code);
}
function checkReset(){if(($('rsc').value||'').trim()!==rst.code)return toast('That code does not match.');rst.step='new';drawRst();}
function doReset(){
 const pw=$('rsp').value;
 if(pw.length<6)return toast('At least 6 characters.');
 const u=s.users.find(x=>x.email===rst.email);u.pass=pw;save();closeModal();toast('Password updated. You can log on.');
}
function logon(){
 reload();
 const e=($('em').value||'').trim().toLowerCase(),pw=$('pw').value,err=$('err');
 if(sessionStorage.getItem('aion_lock')){err.classList.add('on');err.textContent='Too many attempts. Reload the page to try again.';return;}
 if(!e){err.classList.add('on');err.textContent='Enter your email address.';return;}
 if(!pw){err.classList.add('on');err.textContent='Enter your password.';return;}
 const u=s.users.find(x=>x.email===e);
 if(!u||u.pass!==pw){const n=+(sessionStorage.getItem('aion_fail')||0)+1;sessionStorage.setItem('aion_fail',n);
  if(n>=5){sessionStorage.setItem('aion_lock','1');err.classList.add('on');err.textContent='Too many attempts. Reload the page to try again.';return;}
  err.classList.add('on');err.textContent="Your details don't match our records. "+(5-n)+' attempt'+((5-n)===1?'':'s')+' remaining.';return;}
 if(isSusp(u.id)){showSusp(u);return;}
 otp={id:u.id,email:u.email,code:String(Math.floor(Math.random()*900000)+100000)};
 showOtp();
 mail('login',u.email,{code:otp.code}).then(ok=>{if(!ok)toast('Mail failed — your code is '+otp.code);});
}
function register(){
 try{
  reload();
  const n=($('rn').value||'').trim(),e=($('em').value||'').trim().toLowerCase(),pw=$('pw').value,pin=($('rpin').value||'').trim(),err=$('err');
  err.classList.remove('on');
  if(n.split(/\s+/).filter(Boolean).length<2)return(err.classList.add('on'),err.textContent='Enter your first and last name.');
  if(!/^[^@\s]+@[^@\s]+\.[a-z]{2,}$/i.test(e))return(err.classList.add('on'),err.textContent='Enter a valid email address.');
  if(s.users.some(x=>x.email===e))return(err.classList.add('on'),err.textContent='An account already exists with that email. Try logging on.');
  if(pw.length<6)return(err.classList.add('on'),err.textContent='Your password needs at least 6 characters.');
  if(!/^\d{4}$/.test(pin))return(err.classList.add('on'),err.textContent='Choose a 4-digit transaction PIN.');
  const id='u'+Date.now(),iban=mkIban(),last=iban.replace(/\s/g,'').slice(-4);
  const rtn=String(Math.floor(Math.random()*900000000)+100000000),usAcct=String(Math.floor(Math.random()*90000000)+10000000);
  const u={id,role:'user',name:n,cust:String(Math.floor(Math.random()*90000000)+10000000),email:e,pass:pw,pin,frozen:{},blocked:false,suspended:false,
   accounts:[{id:id+'a',label:'Euro account',kind:'current',cur:'EUR',iban,bic:'AIONBEBB',last4:last,open:1500,blocked:false},
             {id:id+'b',label:'Dollar account',kind:'savings',cur:'USD',routing:rtn,acct:usAcct,last4:usAcct.slice(-4),open:2500,blocked:false}],
   payees:[{id:id+'p1',rail:'sepa',name:'Marta Silva',iban:'DE89 3704 0044 0532 0130 00',bic:'COBADEFFXXX'},
           {id:id+'p2',rail:'ach',name:'Ellie Marsh',routing:'011401533',acct:'48291137'}],tx:[]};
  s.users.push(u);
  save();
  const check=JSON.parse(localStorage.getItem(KEY)||'{"users":[]}');
  if(!check.users||!check.users.some(x=>x.id===id)){err.classList.add('on');err.textContent='This browser blocked storage. Allow cookies and site data, then try again.';return;}
  meId=id;sessionStorage.setItem('aion_sess',id);
  view='accounts';detail=null;mode='login';boot();
  toast('Welcome, '+n.split(/\s+/)[0]+'. Your account is open.');
  mail('welcome',e,{name:n,cust:u.cust});
 }catch(ex){const err=$('err');if(err){err.classList.add('on');err.textContent='Error: '+ex.message;}toast('Error: '+ex.message);}
}
function logoff(msg){if(me())toast(msg||'Signed off.');meId=null;sessionStorage.removeItem('aion_sess');detail=null;homeTab='Personal';view='home';mode='login';clearTimeout(idle);boot();}
function render(){
 const b=$('body');if(!b)return;const u=me();
 if(detail)return b.innerHTML=detailView();
 if(view==='home')b.innerHTML=homeView();
 if(view==='accounts')b.innerHTML=accountsView(u);
 if(view==='pay')b.innerHTML=payView(u);
 if(view==='tx')b.innerHTML=txView(u);
 if(view==='cards')b.innerHTML=cardsView(u);
 if(view==='branches')b.innerHTML=branchView();
 if(view==='security')b.innerHTML=securityView();
 if(view==='admin')b.innerHTML=adminView();
}
function securityView(){
 return `<h1>Security</h1><div class="cust" style="margin-bottom:14px">How a sign-in is protected here, and what is not real.</div>
 <div class="box"><h4 style="margin-bottom:8px">Two steps to sign in</h4><p class="cust" style="line-height:1.75">A password alone never opens an account. A 6-digit code goes to the address on file, and a 4-digit PIN is asked for before any payment leaves. Codes expire after five minutes, and five wrong passwords lock the form.</p></div>
 <div class="box"><h4 style="margin-bottom:8px">Card controls</h4><p class="cust" style="line-height:1.75">Freeze takes effect immediately and blocks new payments on that account. Transfers attempted on a blocked account show as pending instead of completing.</p></div>
 <div class="box"><h4 style="margin-bottom:8px">Where the data lives</h4><p class="cust" style="line-height:1.75">Balances, payees and statements sit in this browser's local storage rather than on a server. Clearing site data resets the demo to the seeded customers, and a different browser or private window starts empty.</p></div>
 <div class="box"><h4 style="margin-bottom:8px">If something looks wrong</h4><p class="cust" style="line-height:1.75">A suspended account shows the risk notice at sign-in and stays shut until it is reactivated from the admin console.</p><button class="lnk" onclick="showContact()">Contact us</button></div>`;
}
function accountsView(u){
 const list=[...u.tx].sort((x,y)=>y.d.localeCompare(x.d)).slice(0,6);
 const cur=[...new Set(u.accounts.map(a=>a.cur))];
 const blkd=u.accounts.filter(a=>isBlocked(u.id,a.id)).map(a=>a.cur);
 return `<h1>Your accounts</h1><div class="cust" style="margin-bottom:10px">Customer number ${esc(u.cust)}</div>
 ${blkd.length?`<div class="err on" style="margin-bottom:10px">Transfers blocked on ${blkd.join(', ')}. Payments will go pending.</div>`:''}
 <div class="box" style="margin-bottom:12px"><div class="cust">Total balance</div>${cur.map(c=>`<div class="big" style="margin:2px 0 0;font-size:19px">${money(curTotal(u,c),c)}</div>`).join('')||'<div class="big" style="font-size:19px">€0,00</div>'}</div>
 ${u.accounts.map(a=>`<div class="acct"><div><b>${esc(a.label)}${isBlocked(u.id,a.id)?'<span class="tag">blocked</span>':''}</b><small class="rail">${railName(a.cur==='USD'?'ach':'sepa')}</small><br><small class="mono">${a.cur==='USD'?'Routing '+esc(a.routing)+' · acct '+esc(a.acct):esc(a.iban)}</small></div><div class="right"><b class="${bal(u,a)<0?'neg':''}">${money(bal(u,a),a.cur)}</b><br><button class="lnk" onclick="openAcct('${a.id}')">View</button></div></div>`).join('')||'<div class="cust">No accounts yet.</div>'}
 <div class="h5">Recent activity</div>${list.map(t=>txRow(u,t)).join('')||'<div class="cust">No activity yet.</div>'}`;
}
function branchView(){
 return `<h1>Find a branch</h1><div class="cust" style="margin-bottom:10px">Brussels · hours illustrative.</div>
 ${branches.map(b=>`<div class="branch"><span class="${b.open?'open':'closed'}">${b.open?'Open':'Closed'}</span><b>${esc(b.n)}</b><small>${esc(b.a)}<br>${esc(b.p)}<br>${esc(b.h)}</small></div>`).join('')}
 <button class="btn sm" style="margin-top:4px" onclick="toast('Appointment booking not wired up.')">Book an appointment</button>`;
}
function payView(u){
 if(pay.step==='receipt')return receiptView();
 if(pay.step==='pending')return pendingView();
 const steps=`<div class="steps"><b>Account</b> › <b>Payee</b> › <b>Amount</b> › <b>Confirm</b></div>`;
 if(pay.step==='account')return `<h1>Pay someone</h1><div class="cust" style="margin-bottom:10px">The rail follows the currency.</div>
  ${u.accounts.map(a=>`<div class="payee" onclick="pickAccount('${a.id}')"><div><b>${esc(a.label)}${isBlocked(u.id,a.id)?'<span class="tag">blocked</span>':''}</b><small>${railName(a.cur==='USD'?'ach':'sepa')} · ${money(bal(u,a),a.cur)}</small></div><div class="arrow">→</div></div>`).join('')||'<div class="cust">No accounts to pay from.</div>'}`;
 const a=acct(u,pay.acc);
 if(pay.step==='payee'){
  const list=u.payees.filter(p=>p.rail===pay.rail);
  return `<button class="lnk" style="margin-bottom:8px" onclick="go('pay')">← Accounts</button>${steps}
  <h1>Pay from ${esc(a.label)}</h1><div class="cust" style="margin-bottom:10px">${railName(pay.rail)} · ${money(bal(u,a),a.cur)}</div>
  ${list.map(p=>`<div class="payee" onclick="pickPayee('${p.id}')"><div><b>${esc(p.name)}</b><small>${pay.rail==='ach'?'Routing '+esc(p.routing)+' · '+esc(p.acct):esc(p.iban)+' · '+esc(p.bic)}</small></div><div class="arrow">→</div></div>`).join('')||'<div class="cust">No payees on this rail.</div>'}
  <h2>${pay.rail==='ach'?'Add a US payee':'Add a SEPA payee'}</h2>
  <div class="field"><label>Name</label><input id="pn" placeholder="Full name"></div>
  ${pay.rail==='ach'?`<div class="grid2"><div class="field"><label>Routing (9 digits)</label><input id="pr" placeholder="021000021"></div><div class="field"><label>Account number</label><input id="pac" placeholder="Account number"></div></div>`:`<div class="field"><label>IBAN</label><input id="pib" placeholder="BE00 0000 0000 0000"></div><div class="field"><label>BIC / SWIFT</label><input id="pbc" placeholder="XXXXXXXX"></div>`}
  <button class="btn sm" onclick="addPayee()">Save payee</button>`;
 }
 const p=u.payees.find(x=>x.id===pay.pid);
 if(pay.step==='amount')return `<button class="lnk" style="margin-bottom:8px" onclick="pay.step='payee';render()">← Payees</button>${steps}
  <h1>Pay ${esc(p.name)}</h1><div class="cust mono" style="margin-bottom:10px">${pay.rail==='ach'?'Routing '+esc(p.routing)+' · '+esc(p.acct):esc(p.iban)+' · '+esc(p.bic)}</div>
  <div class="field"><label>Amount (${a.cur==='USD'?'US dollars':'euros'})</label><input id="pamt" type="number" step="0.01" placeholder="0.00" value="${pay.amt}"></div>
  <div class="field"><label>${pay.rail==='ach'?'Memo':'Reference'}</label><input id="pref" maxlength="18" placeholder="Up to 18 characters" value="${esc(pay.ref)}"></div>
  <button class="btn full" onclick="review()">Continue</button>`;
 const blocked=isBlocked(u.id,pay.acc);
 return `<button class="lnk" style="margin-bottom:8px" onclick="pay.step='amount';render()">← Edit</button>${steps}
 <h1>Check and confirm</h1><div class="cust" style="margin-bottom:10px">Nothing has moved yet.</div>
 ${blocked?'<div class="err on" style="margin-bottom:10px">Transfers are blocked on this account. This payment will go pending.</div>':''}
 <div class="box"><div class="cust">Amount</div><div class="big">${money(+pay.amt,a.cur)}</div>
 <div class="row"><span>To</span><b>${esc(p.name)}</b></div>
 <div class="row"><span>${pay.rail==='ach'?'Routing':'IBAN'}</span><b class="mono">${esc(pay.rail==='ach'?p.routing:p.iban)}</b></div>
 <div class="row"><span>${pay.rail==='ach'?'Account':'BIC'}</span><b class="mono">${esc(pay.rail==='ach'?p.acct:p.bic)}</b></div>
 <div class="row"><span>From</span><b>${esc(a.label)}</b></div>
 <div class="row"><span>${pay.rail==='ach'?'Memo':'Reference'}</span><b>${esc(pay.ref)||'—'}</b></div>
 <div class="row"><span>Arrives</span><b>${pay.rail==='ach'?'1–3 days':'Same day'}</b></div>
 <div class="row"><span>Balance after</span><b class="${(bal(u,a)-+pay.amt)<0?'neg':''}">${money(bal(u,a)-+pay.amt,a.cur)}</b></div></div>
 <button class="btn full" id="sendBtn" style="margin-top:10px" onclick="send()">Confirm and send</button>`;
}
function pendingView(){
 const u=me(),p=u.payees.find(x=>x.id===pay.pid),a=acct(u,pay.acc),bank=p.bic||'ACH transfer';
 return `<div class="pend"><div class="x"><svg width="40" height="40" viewBox="0 0 24 24" fill="none" stroke="#fff" stroke-width="2.4"><path d="M6 6l12 12M18 6L6 18"/></svg></div>
 <h1>Transaction pending!</h1>
 <p class="lede">Your transfer of <b>${money(+pay.amt,a.cur)}</b> to <b>${esc(p.name)}</b> cannot be completed at the moment..</p>
 <p class="lede" style="font-weight:600">Details of your transaction are shown below;</p>
 <div class="rows">
 <div class="r"><div class="chk">✓</div><span>Amount Debited</span><b>${money(+pay.amt,a.cur)}</b></div>
 <div class="r"><div class="chk">✓</div><span>Transaction reference:</span><b class="mono" style="font-size:10.5px">${esc(pay.pid_ref)}</b></div>
 <div class="r"><div class="chk">✓</div><span>Account holder:</span><b>${esc(p.name)}</b></div>
 <div class="r"><div class="chk">✓</div><span>Bank Name:</span><b class="mono" style="font-size:10.5px">${esc(bank)}</b></div>
 <div class="r"><div class="chk">✓</div><span>Date:</span><b>${esc(pay.date)}</b></div></div>
 <button class="btn full" style="margin-top:14px" onclick="go('accounts')">Back to accounts</button>
 <button class="btn sec full" style="margin-top:6px" onclick="go('pay')">Try another transfer</button></div>`;
}
function receiptView(){
 const u=me(),p=u.payees.find(x=>x.id===pay.pid),a=acct(u,pay.acc),ref=pay.rail==='ach'?p.routing:p.iban;
 return `<div class="rc"><div class="tick"><svg width="36" height="36" viewBox="0 0 24 24" fill="none" stroke="#0C0D0B" stroke-width="2.4"><path d="M4 12.5l5.5 5.5L20 6.5"/></svg></div>
 <h1>Thank you</h1><p class="sub">Payment completed</p>
 <div class="row"><span>From</span><b>${esc(a.label)}</b></div><div class="row"><span>To</span><b>${esc(p.name)}</b></div>
 <div class="row"><span>Amount</span><b>${money(+pay.amt,a.cur)}</b></div>
 <div class="row"><span>${pay.rail==='ach'?'Recipient routing':'Recipient IBAN'}</span><b class="mono" style="font-size:10.5px">${esc(ref)}</b></div>
 <div class="row"><span>${pay.rail==='ach'?'Memo':'Reference'}</span><b>${esc(pay.ref)||'—'}</b></div>
 <div class="row"><span>Other details</span><b>${railName(pay.rail)} · ${pay.rail==='ach'?'1–3 days':'same day'}</b></div>
 <div class="row"><span>Transaction reference</span><b class="mono" style="font-size:10px">${esc(pay.pid_ref)}</b></div>
 <button class="out" onclick="go('pay')">Make another transfer</button></div>`;
}
function pickAccount(id){const a=acct(me(),id);pay={step:'payee',acc:id,rail:a.cur==='USD'?'ach':'sepa',pid:null,amt:'',ref:'',date:'',pid_ref:''};detail=null;view='pay';boot();}
function pickPayee(id){pay.pid=id;pay.step='amount';render();}
function addPayee(){
 const u=me(),n=$('pn').value.trim();
 if(!n)return toast('A name is required.');
 if(pay.rail==='ach'){const r=$('pr').value.trim(),ac=$('pac').value.trim();
  if(!/^\d{9}$/.test(r))return toast('Routing number must be 9 digits.');
  if(!ac)return toast('Account number is required.');
  u.payees.push({id:'p'+Date.now(),rail:'ach',name:n,routing:r,acct:ac});
 }else{const ib=$('pib').value.replace(/\s/g,'').toUpperCase(),bc=$('pbc').value.trim().toUpperCase();
  if(ib.length<15)return toast('That IBAN looks too short.');
  if(!bc)return toast('BIC / SWIFT is required.');
  u.payees.push({id:'p'+Date.now(),rail:'sepa',name:n,iban:ib.match(/.{1,4}/g).join(' '),bic:bc});}
 save();render();toast('Payee saved.');
}
function review(){
 const amt=parseFloat($('pamt').value);pay.ref=$('pref').value.trim();
 if(isNaN(amt)||amt<=0)return toast('Enter an amount greater than zero.');
 if(amt>bal(me(),acct(me(),pay.acc)))return toast('More than the balance on that account.');
 pay.amt=amt.toFixed(2);pay.step='confirm';render();
}
function send(){
 const btn=$('sendBtn');if(btn.disabled)return;btn.disabled=true;
 reload();
 const id='x'+Date.now()+Math.floor(Math.random()*99);
 pay.pid_ref=(pay.rail==='ach'?'ACH':'SEPA')+Math.random().toString(36).slice(2,9).toUpperCase()+id.slice(-4);
 pay.date=new Date().toLocaleString('en-GB',{day:'2-digit',month:'short',year:'numeric',hour:'2-digit',minute:'2-digit'});
 askPin();
}
function askPin(){
 const u=me(),p=u.payees.find(x=>x.id===pay.pid),a=acct(u,pay.acc);
 $('modal').innerHTML=`<div class="modal"><div class="sheet"><div class="ring"><svg width="32" height="32" viewBox="0 0 24 24" fill="none" stroke="#0C0D0B" stroke-width="1.8"><path d="M4 8h16v10H4z"/><path d="M4 12h16"/></svg></div>
 <h2>Confirm transfer</h2>
 <p>Enter your 4-digit transaction PIN to send <b>${money(+pay.amt,a.cur)}</b> to <b>${esc(p.name)}</b>.</p>
 <div class="field"><label>Transaction PIN</label><input id="pinIn" type="password" inputmode="numeric" maxlength="4" placeholder="••••"></div>
 <button class="ok" onclick="commitSend()">Pay ${money(+pay.amt,a.cur)}</button>
 <button class="ok" style="background:#fff;color:#111;border-color:#c9c9c9" onclick="cancelPin()">Cancel</button></div></div>`;
 setTimeout(()=>{const i=$('pinIn');if(i)i.focus();},60);
}
function cancelPin(){closeModal();const b=$('sendBtn');if(b)b.disabled=false;}
function commitSend(){
 const u=me();
 if(($('pinIn').value||'').trim()!==(u.pin||'1234'))return toast('Wrong PIN. Try again.');
 closeModal();
 const p=u.payees.find(x=>x.id===pay.pid),a=acct(u,pay.acc);
 if(isBlocked(u.id,pay.acc)){pay.step='pending';render();return;}
 u.tx.push({id:'x'+Date.now(),m:'Payment — '+p.name,d:new Date().toISOString().slice(0,10),a:pay.acc,v:-+pay.amt,cat:'Transfer'});
 save();pay.step='receipt';render();toast('Payment sent to '+p.name+'.');
}
function txRow(u,t){const a=acct(u,t.a)||{label:'Account',cur:'EUR'};
 return `<div class="tx" onclick="openTx('${t.id}')"><div><b>${esc(t.m)}</b><small>${esc(t.d)} · ${esc(a.label)}</small></div><div class="amt ${t.v>0?'in':'out'}">${money(t.v,a.cur)}</div></div>`;}
function txView(u){
 const rows=[...u.tx].filter(t=>filter==='all'||(filter==='in'?t.v>0:t.v<0)).sort((x,y)=>y.d.localeCompare(x.d));
 return `<h1>Statements</h1><div class="cust" style="margin-bottom:10px">${rows.length} entries</div>
 <div class="chips">${['all','in','out'].map(f=>`<div class="chip ${filter===f?'on':''}" onclick="filter='${f}';render()">${f==='all'?'All':f==='in'?'In':'Out'}</div>`).join('')}</div>
 ${rows.map(t=>txRow(u,t)).join('')||'<div class="cust">Nothing here.</div>'}
 <button class="btn sec sm" style="margin-top:10px" onclick="toast('PDF statements not generated.')">Download PDF</button>`;
}
function openTx(id){detail={k:'tx',id};render();}
function openAcct(id){detail={k:'acct',id};render();}
function detailView(){
 const u=me();
 if(detail.k==='tx'){const t=u.tx.find(x=>x.id===detail.id);if(!t)return '';const a=acct(u,t.a)||{label:'—',cur:'EUR'};
  return `<button class="lnk" style="margin-bottom:8px" onclick="detail=null;render()">← Back</button>
  <div class="detail"><div class="cust">${esc(t.d)}</div><div class="big">${esc(t.m)}</div>
  <div class="kv"><span>Amount</span><b class="${t.v>0?'in':'out'}">${money(t.v,a.cur)}</b></div>
  <div class="kv"><span>Account</span><b>${esc(a.label)}</b></div><div class="kv"><span>Category</span><b>${esc(t.cat)}</b></div>
  <div class="kv"><span>Status</span><b>Completed</b></div></div>
  <button class="btn sec sm" onclick="delTx('${t.id}')">Delete entry</button>`;}
 const a=acct(u,detail.id);if(!a)return '';
 const mine=u.tx.filter(t=>t.a===a.id).sort((x,y)=>y.d.localeCompare(x.d));
 return `<button class="lnk" style="margin-bottom:8px" onclick="detail=null;render()">← Back</button>
 <h1>${esc(a.label)}${isBlocked(u.id,a.id)?'<span class="tag">blocked</span>':''}</h1><div class="cust rail" style="margin-bottom:8px">${railName(a.cur==='USD'?'ach':'sepa')}</div>
 <div class="detail"><div class="cust">Balance</div><div class="big ${bal(u,a)<0?'neg':''}">${money(bal(u,a),a.cur)}</div>
 <div class="kv"><span>${a.cur==='USD'?'Routing':'IBAN'}</span><b class="mono">${esc(a.cur==='USD'?a.routing:a.iban)}</b></div>
 <div class="kv"><span>${a.cur==='USD'?'Account':'BIC'}</span><b class="mono">${esc(a.cur==='USD'?a.acct:a.bic)}</b></div>
 <div class="kv"><span>Status</span><b>${u.frozen[a.id]?'Frozen':'Active'}</b></div></div>
 <button class="btn sm" style="margin-bottom:8px" onclick="pickAccount('${a.id}')">Pay from here</button>
 <div class="h5">On this account</div>${mine.map(t=>txRow(u,t)).join('')||'<div class="cust">No activity.</div>'}`;
}
function delTx(id){const u=me();u.tx=u.tx.filter(t=>t.id!==id);detail=null;save();render();toast('Entry deleted.');}
function cardsView(u){
 return `<h1>Manage cards</h1><div class="cust" style="margin-bottom:10px">Freeze takes effect immediately.</div>
 ${u.accounts.map(a=>`<div class="cardvis ${u.frozen[a.id]?'frozen':''}">
 <div class="fz" onclick="u.frozen['${a.id}']=!u.frozen['${a.id}'];save();render();toast('${esc(a.label)} '+(u.frozen['${a.id}']?'frozen':'unfrozen'))">${u.frozen[a.id]?'Unfreeze':'Freeze'}</div>
 <span class="mark sm">A</span>
 <div class="num">•••• •••• •••• ${esc(a.last4)}</div>
 <div class="meta"><span>${esc(u.name.toUpperCase())}</span><span>${a.cur}</span></div></div>
 <div class="cust" style="margin:0 0 12px">${esc(a.label)} · ${u.frozen[a.id]?'Frozen':'Active'}</div>`).join('')||'<div class="cust">No cards yet.</div>'}`;
}
function adminView(){
 const list=s.users.filter(u=>u.role==='user'),p=adminPick?user(adminPick):null,f=allFlags();
 return `<h1>Admin</h1><div class="cust" style="margin-bottom:6px">Build ${BUILD} · edits show on the customer side immediately.</div>
 <div class="dbg">users=${s.users.length} · ids=${esc(s.users.map(u=>u.id).join(','))}<br>flags: ${f.length?esc(f.join(' · ')):'none set'}</div>
 ${list.map(u=>`<div class="urow ${adminPick===u.id?'on':''}" onclick="adminPick='${u.id}';render()"><div><b>${esc(u.name)}${isSusp(u.id)?'<span class="tag">suspended</span>':''}</b><small>${esc(u.email)}</small></div><div class="amt">${u.accounts.map(a=>money(bal(u,a),a.cur)).join(' · ')}</div></div>`).join('')}
 <button class="btn sec sm" style="margin-top:4px" onclick="resetAll()">Reset all data</button>
 ${p?adminPanel(p):'<div class="cust" style="margin-top:12px">Pick a customer to edit.</div>'}`;
}
function adminPanel(u){
 return `<h2>${esc(u.name)}${isSusp(u.id)?'<span class="tag">suspended</span>':''}</h2>
 <div class="ctrl"><span>Account access</span><button class="btn ${isSusp(u.id)?'on':'sec'} sm" onclick="toggleSusp('${u.id}')">${isSusp(u.id)?'Reactivate':'Suspend account'}</button></div>
 <div class="grid2"><div class="field"><label>Name</label><input id="an" value="${esc(u.name)}"></div><div class="field"><label>Customer number</label><input id="ac" value="${esc(u.cust)}"></div></div>
 <div class="grid2"><div class="field"><label>Transaction PIN</label><input id="pin_${u.id}" maxlength="4" value="${esc(u.pin||'1234')}"></div><div class="field" style="align-self:end"><button class="btn sec sm" onclick="setPin('${u.id}')">Save PIN</button></div></div>
 <button class="btn sm" onclick="saveUser('${u.id}')">Save details</button>
 ${u.accounts.map(a=>`
 <h2>${esc(a.label)} <span class="cust" style="font-weight:400">— ${money(bal(u,a),a.cur)}</span></h2>
 <div class="ctrl"><span>Transfers on ${a.cur}</span><button class="btn ${isBlocked(u.id,a.id)?'on':'sec'} sm" onclick="toggleBlock('${u.id}','${a.id}')">${isBlocked(u.id,a.id)?'Blocked — allow':'Block transfers'}</button></div>
 <div class="field"><label>Opening balance (${a.cur})</label><input id="ob_${a.id}" type="number" step="0.01" value="${a.open}"></div>
 <button class="btn sec sm" onclick="setOpen('${u.id}','${a.id}')">Set opening</button>
 ${u.tx.filter(t=>t.a===a.id).sort((x,y)=>y.d.localeCompare(x.d)).map(t=>`
 <div class="edrow"><input id="m_${t.id}" value="${esc(t.m)}"><input id="v_${t.id}" type="number" step="0.01" value="${t.v}"><input id="d_${t.id}" type="date" value="${t.d}">
 <div class="btns"><button class="btn sm" onclick="saveTx('${u.id}','${t.id}')">Save</button><button class="btn sec sm" onclick="delTxAdmin('${u.id}','${t.id}')">Del</button></div></div>`).join('')}
 <div class="grid2" style="margin-top:8px"><input id="nm_${a.id}" placeholder="Description"><input id="nv_${a.id}" type="number" step="0.01" placeholder="0.00"></div>
 <div class="grid2" style="margin-top:5px"><input id="nd_${a.id}" type="date" value="${new Date().toISOString().slice(0,10)}"><button class="btn sm" onclick="addTx('${u.id}','${a.id}')">Add</button></div>`).join('')}`;
}
function toggleBlock(uid,aid){
 const u=user(uid),a=acct(u,aid),k='blk_'+uid+'_'+aid,now=!isBlocked(uid,aid);
 localStorage.setItem(k,now?'1':'0');if(a)a.blocked=now;save();render();toast(k+' = '+(now?'1':'0'));
}
function toggleSusp(uid){
 const u=user(uid),k='susp_'+uid,now=!isSusp(uid);
 localStorage.setItem(k,now?'1':'0');if(u)u.suspended=now;save();render();toast(k+' = '+(now?'1':'0'));
}
function setPin(uid){
 const v=($('pin_'+uid).value||'').trim();
 if(!/^\d{4}$/.test(v))return toast('PIN must be 4 digits.');
 user(uid).pin=v;save();render();toast('PIN updated.');
}
function saveUser(id){const u=user(id);u.name=$('an').value.trim()||u.name;u.cust=$('ac').value.trim()||u.cust;save();render();toast('Details saved.');}
function setOpen(uid,aid){const u=user(uid),a=acct(u,aid),v=parseFloat($('ob_'+aid).value);if(isNaN(v))return toast('Enter a number.');a.open=+v.toFixed(2);save();render();toast('Opening balance set to '+money(v,a.cur));}
function saveTx(uid,tid){const u=user(uid),t=u.tx.find(x=>x.id===tid),m=$('m_'+tid).value.trim(),v=parseFloat($('v_'+tid).value),d=$('d_'+tid).value;
 if(!m||isNaN(v)||!d)return toast('Description, amount and date required.');t.m=m;t.v=+v.toFixed(2);t.d=d;save();render();toast('Transaction updated.');}
function delTxAdmin(uid,tid){const u=user(uid);u.tx=u.tx.filter(t=>t.id!==tid);save();render();toast('Transaction deleted.');}
function addTx(uid,aid){const u=user(uid),a=acct(u,aid),m=$('nm_'+aid).value.trim(),v=parseFloat($('nv_'+aid).value),d=$('nd_'+aid).value;
 if(!m||isNaN(v)||v===0)return toast('Description and a non-zero amount.');
 u.tx.push({id:'x'+Date.now()+Math.floor(Math.random()*99),m,d,a:aid,v:+v.toFixed(2),cat:'Manual'});
 save();render();toast('Added '+m+' '+money(v,a.cur));}
function resetAll(){
 localStorage.removeItem(KEY);
 Object.keys(localStorage).filter(k=>k.startsWith('blk_')||k.startsWith('susp_')).forEach(k=>localStorage.removeItem(k));
 s=JSON.parse(JSON.stringify(seed));adminPick=null;detail=null;save();boot();toast('All data reset.');
}
cookies();boot();
document.addEventListener('keydown',e=>{if(e.key==='Enter'){if($('rn'))register();else if($('em'))logon();}});
