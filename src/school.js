// ===== Op school: leerlingen loggen in met de inlogcode van hun kaartje, leerkrachten met hun e-mailadres en een code =====
// Alles loopt via het EU-platform van Op Niveau (Supabase, functie `school`), hetzelfde als de ouderomgeving.
// Op de server staat van een leerling alleen een nummer in de klas (en een naam als de school dat zelf invult).
// Een voornaam die de leerling hier intypt, blijft op dit apparaat.
// SCHOOL_AAN: pas aanzetten als de functie `school` op Supabase staat (zie platform/README.md in RekenenopNiveau).
const SCHOOL_AAN = (typeof window!=='undefined'&&'SCHOOL_AAN' in window)?!!window.SCHOOL_AAN:false;
const SB_ANON = 'sb_publishable_YJh51gvIeYXdC2mkO5r-sA_Py5yhB4I';   // openbare sleutel van het platform (mag in de browser staan)
const schoolUrl = ()=>SCHOOL_AAN&&GEZIN.url?GEZIN.url.replace(/\/$/,'')+'/functions/v1/school?app='+GEZIN_APP:'';
const viaSchool = data=>!!(data&&data.docentcode!==undefined&&typeof DOC!=='undefined'&&DOC.token);

// ---------- leerling ----------
async function schoolInloggen(){
  const code=$('#sCode').value.trim();
  if(code.replace(/[^A-Za-z0-9]/g,'').length!==10){ melding('Een inlogcode heeft 10 tekens, bijvoorbeeld ABCDE-FGHJK.'); return }
  if(S&&S.id&&!S.school&&!S.demo&&!confirm('Op dit apparaat staat al een account van '+S.naam+'. Dat wordt vervangen door je schoolaccount. Doorgaan?')) return;
  const btn=$('#sStart'); btn.disabled=true; btn.textContent='Bezig…';
  try{ const url=schoolUrl(), j=await api('aanmelden',{code},url);
    const eigenNaam=S&&S.school&&S.id===j.id&&S.eigenNaam?S.eigenNaam:'';
    S=j.staat?Object.assign(nieuweStaat(),migreer(j.staat)):nieuweStaat();
    Object.assign(S,{id:j.id,code:j.code,naam:eigenNaam||j.naam,eigenNaam,klas:j.klas,srv:url,klasinst:j.klasinst,school:{naam:String(j.school||''),klas:String(j.klasnaam||''),nr:String(j.naam||'')}});
    try{ localStorage.removeItem(SYNC_KEY); localStorage.removeItem(OUTBOX) }catch(e){}
    bewaar(false); melding('Welkom, '+esc(S.naam)+'!'); go(S.niv?'home':'instapIntro'); planSync(1500,true);
  }catch(e){ btn.disabled=false; btn.textContent='Inloggen'; melding(esc(e.message),6000) }
}
function schoolKaartHtml(){
  return `<div class="kaart"><span class="eyebrow" style="color:var(--knop)">Op school</span><h3 style="margin:6px 0 0">Ik heb een inlogcode</h3>
   <p class="zacht" style="margin:6px 0 0;font-size:15px">Je leerkracht geeft je een kaartje met een inlogcode. Daarmee kom je op elk apparaat terug bij je eigen voortgang.</p>
   <label class="label" for="sCode">Inlogcode</label><input type="text" id="sCode" autocapitalize="characters" autocomplete="off" spellcheck="false" placeholder="ABCDE-FGHJK" maxlength="13" onkeydown="if(event.key==='Enter')schoolInloggen()">
   <div class="voet"><button class="knop vol" id="sStart" onclick="schoolInloggen()">Inloggen</button></div></div>`;
}
// de leerling mag een voornaam kiezen; die blijft op dit apparaat en gaat nooit naar de server
function schoolEigenNaam(){
  const n=($('#sNaam')?$('#sNaam').value:'').trim().replace(/[<>"&'`\\]/g,'').replace(/\s+/g,' ').slice(0,20);
  S.eigenNaam=n; S.naam=n||S.school.nr; bewaar(false); melding(n?'Opgeslagen op dit apparaat.':'Je naam staat weer op je nummer.'); go('account');
}
function schoolAccountHtml(){
  if(!S||!S.school) return '';
  return `<div class="kaart" style="margin-bottom:16px"><span class="eyebrow" style="color:var(--knop)">Schoolaccount</span>
   <p style="margin:6px 0">${esc(S.school.naam)} · ${esc(S.school.klas)} · ${esc(S.school.nr)}</p>
   <label class="label" for="sNaam">Hoe wil je heten in de app? (blijft op dit apparaat)</label><input type="text" id="sNaam" maxlength="20" value="${esc(S.eigenNaam||'')}" placeholder="${esc(S.school.nr)}">
   <div class="voet" style="justify-content:flex-start"><button class="knop zacht klein" onclick="schoolEigenNaam()">Opslaan</button></div>
   <p class="klein zacht">Inloggen op een ander apparaat? Gebruik de inlogcode van je kaartje. Kwijt? Vraag je leerkracht om een nieuwe.</p></div>`;
}

// ---------- leerkracht: inloggen met e-mail en een code (Supabase Auth) ----------
const DOC_SESSIE='eon-docent-sessie';
function docentSessie(){ try{ return JSON.parse(sessionStorage.getItem(DOC_SESSIE)||'null') }catch(e){ return null } }
function zetDocentSessie(s){ try{ s?sessionStorage.setItem(DOC_SESSIE,JSON.stringify(s)):sessionStorage.removeItem(DOC_SESSIE) }catch(e){} }
async function authApi(pad,body){
  let r; try{ r=await fetch(GEZIN.url.replace(/\/$/,'')+'/auth/v1/'+pad,{method:'POST',headers:{'Content-Type':'application/json',apikey:SB_ANON},body:JSON.stringify(body)}) }
  catch(e){ throw new Error('Geen verbinding met de server') }
  const j=await r.json().catch(()=>({}));
  if(!r.ok) throw new Error(r.status===429?'Te veel pogingen. Wacht even en probeer het opnieuw.':/expired|invalid/i.test(j.msg||j.error_description||'')?'Deze code klopt niet of is verlopen.':'Inloggen lukte niet ('+r.status+').');
  return j;
}
async function docentMail(){
  const mail=($('#dMail').value||'').trim().toLowerCase();
  if(!/^[^\s@]+@[^\s@]+\.[a-z]{2,}$/i.test(mail)){ melding('Vul je e-mailadres in.'); return }
  try{ await authApi('otp',{email:mail,create_user:true}); DOC.mail=mail; go('docentLogin'); melding('We hebben een code naar '+esc(mail)+' gestuurd.',6000) }
  catch(e){ melding(esc(e.message)) }
}
async function docentOtp(){
  const token=($('#dOtp').value||'').replace(/\D/g,'');
  if(token.length<6){ melding('Vul de code uit de e-mail in.'); return }
  try{ const j=await authApi('verify',{type:'email',email:DOC.mail,token});
    zetDocentSessie({t:j.access_token,r:j.refresh_token,tot:Date.now()+(j.expires_in||3600)*1000}); DOC.token=j.access_token; DOC.code='school';
    await docentSchoolStart() }
  catch(e){ melding(esc(e.message)) }
}
async function docentVernieuwToken(){
  const s=docentSessie(); if(!s||!s.r) return false;
  try{ const j=await authApi('token?grant_type=refresh_token',{refresh_token:s.r}); zetDocentSessie({t:j.access_token,r:j.refresh_token,tot:Date.now()+(j.expires_in||3600)*1000}); DOC.token=j.access_token; return true }
  catch(e){ zetDocentSessie(null); DOC.token=''; return false }
}
async function docentSchoolStart(){
  try{ const j=await api('overzicht',{docentcode:'school'}); DOC.data=j; DOC.mail=''; go('docent') }
  catch(e){ melding(esc(e.message),7000); go('docentLogin') }
}
function docentUitloggen(){ zetDocentSessie(null); DOC.token=''; DOC.data=null; DOC.code=''; go('docentLogin') }
function docentSchoolLoginHtml(){
  if(!SCHOOL_AAN) return '';
  return `<div class="kaart" style="margin-bottom:16px"><span class="eyebrow" style="color:var(--knop)">Leerkracht</span><h2 style="margin:6px 0 10px">Inloggen voor scholen</h2>
   ${DOC.mail?`<p class="zacht">We hebben een code gestuurd naar <b>${esc(DOC.mail)}</b>. Kijk ook in je map met ongewenste mail.</p>
    <label class="label" for="dOtp">Code uit de e-mail</label><input type="text" id="dOtp" inputmode="numeric" autocomplete="one-time-code" maxlength="10" onkeydown="if(event.key==='Enter')docentOtp()">
    <div class="voet"><button class="knop vol" onclick="docentOtp()">Inloggen</button></div><p class="klein"><a href="#" onclick="DOC.mail='';go('docentLogin');return false">Ander e-mailadres</a></p>`:
   `<p class="zacht">Log in met het e-mailadres waarop je school je heeft uitgenodigd. Je krijgt een code per e-mail; een wachtwoord is niet nodig.</p>
    <label class="label" for="dMail">E-mailadres</label><input type="email" id="dMail" autocomplete="email" onkeydown="if(event.key==='Enter')docentMail()">
    <div class="voet"><button class="knop vol" onclick="docentMail()">Stuur mij een code</button></div>`}</div>`;
}
