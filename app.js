const DB='LotteryIQ', VERSION=2;
const ALPHABET=['A','B','C','D','E','G','H','J','K','L'];
const GROUPS={G1:['A','B','C','D','E'],G2:['G','H','J','K','L'],G3:ALPHABET};
const schedule={NAG:{name:'Nagaland Dear Lottery',days:{1:{'13:00':'Rise Monday','20:00':'Clover Monday'},2:{'13:00':'Shine Tuesday','20:00':'Destiny Tuesday'},3:{'13:00':'Spark Wednesday','20:00':'Dream Wednesday'},4:{'13:00':'Star Thursday','20:00':'Fame Thursday'},5:{'13:00':'Victory Friday','20:00':'Horizon Friday'},6:{'13:00':'Vision Saturday','20:00':'Lucky Saturday'},0:{'13:00':'Wish Sunday','20:00':'Magic Sunday'}}},SIK:{name:'Sikkim State Dear Lottery',days:{1:{'18:00':'Legend Monday'},2:{'18:00':'Prestige Tuesday'},3:{'18:00':'Regal Wednesday'},4:{'18:00':'Supreme Thursday'},5:{'18:00':'Crown Friday'},6:{'18:00':'Elite Saturday'},0:{'18:00':'Empire Sunday'}}}};
let db;const $=id=>document.getElementById(id);const today=()=>{const d=new Date();return `${d.getFullYear()}-${String(d.getMonth()+1).padStart(2,'0')}-${String(d.getDate()).padStart(2,'0')}`};
function openDB(){return new Promise((ok,no)=>{let r=indexedDB.open(DB,VERSION);r.onupgradeneeded=()=>{let d=r.result;if(!d.objectStoreNames.contains('purchases')){let s=d.createObjectStore('purchases',{keyPath:'purchaseId'});s.createIndex('drawId','drawId')}if(!d.objectStoreNames.contains('drawRecords'))d.createObjectStore('drawRecords',{keyPath:'drawId'});if(!d.objectStoreNames.contains('settings'))d.createObjectStore('settings',{keyPath:'settingId'});if(!d.objectStoreNames.contains('tickets')){let t=d.createObjectStore('tickets',{keyPath:'ticketId'});t.createIndex('purchaseId','purchaseId');t.createIndex('drawId','drawId');t.createIndex('drawTicketKey','drawTicketKey',{unique:true})}};r.onsuccess=()=>ok(r.result);r.onerror=()=>no(r.error)})}
function all(n){return new Promise((ok,no)=>{let r=db.transaction(n).objectStore(n).getAll();r.onsuccess=()=>ok(r.result);r.onerror=()=>no(r.error)})}
function nameFor(sys,date,time){let day=new Date(date+'T12:00:00').getDay();return schedule[sys].days[day]?.[time]||null}
function times(){return $('system').value==='NAG'?['13:00','20:00']:['18:00']}
function refreshTimes(){ $('time').innerHTML=times().map(t=>`<option value="${t}">${t==='13:00'?'1:00 PM':t==='18:00'?'6:00 PM':'8:00 PM'}</option>`).join('');previewDraw() }
function previewDraw(){let n=nameFor($('system').value,$('date').value,$('time').value);$('preview').textContent=n?`${n} · ${$('date').value}`:'No draw scheduled for this selection.'}
function go(id){document.querySelectorAll('.page').forEach(x=>x.classList.toggle('active',x.id===id));document.querySelectorAll('nav button').forEach(x=>x.classList.toggle('selected',x.dataset.page===id));if(id==='history')history()}
async function draws(){let d=today(),day=new Date(d+'T12:00:00').getDay(),arr=[];for(let sys of ['NAG','SIK'])for(let [t,n] of Object.entries(schedule[sys].days[day]))arr.push({t,n,s:schedule[sys].name});arr.sort((a,b)=>a.t.localeCompare(b.t));$('draws').innerHTML=arr.map(x=>`<div class="draw"><div><b>${x.n}</b><small>${x.s}</small></div><em>${x.t==='13:00'?'1:00 PM':x.t==='18:00'?'6:00 PM':'8:00 PM'}</em></div>`).join('')}
function fmt(n){return '₹'+Number(n||0).toLocaleString('en-IN')}
async function history(){let p=await all('purchases'),t=await all('tickets');p.sort((a,b)=>b.createdAt.localeCompare(a.createdAt));$('historyList').innerHTML=p.length?p.map(x=>{let ts=t.filter(z=>z.purchaseId===x.purchaseId);return `<div class="record"><b>${x.drawName}</b><small>${x.systemName} · ${x.drawDate} · ${x.drawTime}</small><small>${x.quantity} tickets · ${fmt(x.totalInvestment)}</small><small>${ts.length?`${ts.length} individual tickets saved`:'Legacy Stage 2 draft — ticket numbers not yet entered'}</small>${ts.length?`<details><summary>View tickets</summary><div class="ticket-list">${ts.map(z=>`<code>${z.ticketNumber}</code>`).join(' · ')}</div></details>`:''}</div>`}).join(''):'No purchases recorded yet.';let verified=p.filter(x=>x.verificationStatus==='verified'&&Number(x.quantity)>0&&t.filter(z=>z.purchaseId===x.purchaseId).length===Number(x.quantity));let total=verified.reduce((a,x)=>a+x.totalInvestment,0);;$('investment').textContent=fmt(total);$('pl').textContent='−'+fmt(total)}
function csv(s){return String(s||'').split(/[\s,;]+/).map(x=>x.trim()).filter(Boolean)}
function selectedAlphabetGroup(){return $('alphabetGroup').value}
function requiredGroup(pattern){return ['20','30','50','100','200'].includes(pattern)?'G3':null}
function applyAlphabetRules(){
 const p=$('pattern').value,force=requiredGroup(p),sel=$('alphabetGroup');
 if(force){sel.value='G3';sel.disabled=true;}else if(p==='5'||p==='25'){sel.disabled=false;if(!['G1','G2'].includes(sel.value))sel.value='';}
 const letters=force?GROUPS.G3:(GROUPS[sel.value]||[]);
 $('alphabets').value=letters.join(',');
 $('alphabetHint').textContent=force?'Group 3 is required for this bundle and cannot be changed.':'Choose Group 1 or Group 2. The selected five alphabets will be used for every main number.';
}
function updatePattern(){
 let p=$('pattern').value,manual=p==='manual';
 $('bundleFields').hidden=manual;$('manualFields').hidden=!manual;
 $('alphabetGroupWrap').hidden=manual;
 $('qty').readOnly=true;
 if(!manual){$('qty').value=Number(p);applyAlphabetRules();}
 else {syncManualQuantity();}
 let hints={5:['One prefix','One 5-digit number','5 alphabets from Group 1 or 2'],20:['One prefix','Two 5-digit numbers','All 10 alphabets · Group 3'],25:['One prefix','Five consecutive 5-digit numbers','5 alphabets from Group 1 or 2'],30:['3 prefixes','One 5-digit number','All 10 alphabets · Group 3'],50:['5 prefixes','One 5-digit number','All 10 alphabets · Group 3'],100:['10 prefixes','One 5-digit number','All 10 alphabets · Group 3'],200:['20 prefixes','One 5-digit number','All 10 alphabets · Group 3']};
 if(!manual){let h=hints[p];$('prefixLabel').textContent=h[0];$('numbersLabel').textContent=h[1];$('alphabetsLabel').textContent=h[2];}
 estimate();
}
function syncManualQuantity(){const entries=String($('manualTickets').value||'').split(/[\n,;]+/).map(x=>x.trim()).filter(Boolean);$('qty').value=entries.length;}
function estimate(){let q=Number($('qty').value)||0,price=Number($('price').value)||0;$('estimate').textContent=`Expected total: ${q} tickets · ${fmt(q*price)}`}
function buildTickets(){
 let pattern=$('pattern').value,qty=Number($('qty').value),prefixes=csv($('prefixes').value),numbers=csv($('numbers').value),letters=[],out=[];
 if(pattern==='manual'){
  out=String($('manualTickets').value||'').split(/[\n,;]+/).map(x=>x.trim().toUpperCase()).filter(Boolean);
  if(!out.length)throw Error('Enter at least one full ticket number.');
  $('qty').value=out.length;qty=out.length;
 } else {
  const group=selectedAlphabetGroup();
  if(['5','25'].includes(pattern)&&!['G1','G2'].includes(group))throw Error('Please select Group 1 or Group 2 for this bundle.');
  const required=requiredGroup(pattern);
  if(required&&group!=='G3')throw Error('This bundle requires Group 3.');
  letters=GROUPS[group]||[];
  if(!prefixes.every(x=>/^\d{1,2}$/.test(x)))throw Error('Prefix must contain one or two digits.');
  if(!numbers.every(x=>/^\d{5}$/.test(x)))throw Error('Each main number must contain exactly five digits.');
  if(pattern==='5'){if(prefixes.length!==1||numbers.length!==1||letters.length!==5)throw Error('5-ticket pattern needs 1 prefix, 1 main number and one five-letter group.');for(let a of letters)out.push(prefixes[0]+a+' '+numbers[0]);}
  if(pattern==='20'){if(prefixes.length!==1||numbers.length!==2||letters.length!==10)throw Error('20-ticket pattern needs 1 prefix, 2 main numbers and Group 3.');for(let n of numbers)for(let a of letters)out.push(prefixes[0]+a+' '+n);}
  if(pattern==='25'){if(prefixes.length!==1||numbers.length!==5||letters.length!==5)throw Error('25-ticket pattern needs 1 prefix, 5 consecutive main numbers and one five-letter group.');let sorted=numbers.map(Number);if(sorted.some((n,i)=>i&&n!==sorted[i-1]+1))throw Error('The five main numbers must be consecutive and ascending.');for(let n of numbers)for(let a of letters)out.push(prefixes[0]+a+' '+n);}
  if(['30','50','100','200'].includes(pattern)){let expected=Number(pattern)/10;if(prefixes.length!==expected||numbers.length!==1||letters.length!==10)throw Error(`${pattern}-ticket pattern needs ${expected} prefixes, 1 main number and Group 3.`);if(new Set(prefixes).size!==prefixes.length)throw Error('Prefixes must be unique.');for(let p of prefixes)for(let a of letters)out.push(p+a+' '+numbers[0]);}
 }
 if(out.length!==qty)throw Error(`Ticket count mismatch: selected pattern/entry has ${out.length} tickets, but quantity is ${qty}. Nothing was saved.`);
 const re=/^\d{1,2}[ABCDEGHJKL] \d{5}$/;
 if(!out.every(x=>re.test(x)))throw Error('Ticket format invalid. Expected prefix + allowed alphabet + space + five-digit number.');
 if(new Set(out).size!==out.length)throw Error('Duplicate ticket numbers detected within this purchase.');
 return out;
}
function invalidatePreview(){if($('ticketPreview'))$('ticketPreview').hidden=true;if($('confirmBtn'))$('confirmBtn').hidden=true;}
function showPreview(){try{let arr=buildTickets();$('ticketPreview').hidden=false;$('ticketPreview').innerHTML=`<b>Ticket preview · ${arr.length} tickets</b><div class="ticket-list">${arr.map((x,i)=>`<label class="ticket-edit">Ticket ${i+1}<input data-ticket-index="${i}" value="${x.replace(/&/g,'&amp;').replace(/"/g,'&quot;')}"></label>`).join('')}</div><p class="muted">Check every ticket. You may correct a number before confirming.</p>`;$('message').textContent='Preview ready. Review or edit the ticket numbers, then tap Confirm & save.';$('confirmBtn').hidden=false;return arr}catch(e){$('ticketPreview').hidden=true;$('confirmBtn').hidden=true;$('message').textContent=e.message;return null}}
function getReviewedTickets(){const inputs=[...$('ticketPreview').querySelectorAll('[data-ticket-index]')];return inputs.map(i=>i.value.trim().toUpperCase())}
async function savePurchase(e){e.preventDefault();let tickets=showPreview();if(!tickets)return;$('saveBtn').textContent='Rebuild preview';$('confirmBtn').onclick=()=>commitPurchase(tickets);$('confirmBtn').hidden=false;}
async function commitPurchase(initialTickets){
 let tickets=getReviewedTickets();if(!tickets.length)tickets=initialTickets;
 let pattern=$('pattern').value,expected=pattern==='manual'?tickets.length:Number(pattern),qty=Number($('qty').value);
 if(tickets.length!==qty||tickets.length!==expected){$('message').textContent=`Cannot save: expected ${expected} ticket(s), reviewed ${tickets.length}.`;return}
 const re=/^\d{1,2}[ABCDEGHJKL] \d{5}$/;
 if(!tickets.every(x=>re.test(x))){$('message').textContent='One or more edited ticket numbers have an invalid format.';return}
 if(new Set(tickets).size!==tickets.length){$('message').textContent='Duplicate ticket numbers detected in this purchase.';return}
 let sys=$('system').value,date=$('date').value,time=$('time').value,drawName=nameFor(sys,date,time),price=Number($('price').value);
 if(!drawName||!Number.isInteger(qty)||qty<1||!Number.isFinite(price)||price<0){$('message').textContent='Please verify draw, quantity and ticket price.';return}
 let drawId=`${sys}-${date}-${time.replace(':','')}`,purchaseId=crypto.randomUUID(),stamp=new Date().toISOString();
 let ticketRows=tickets.map(ticket=>({ticketId:crypto.randomUUID(),purchaseId,drawId,systemId:sys,drawDate:date,drawTime:time,drawName,ticketNumber:ticket,createdAt:stamp,drawTicketKey:drawId+'|'+ticket}));
 let tx=db.transaction(['purchases','drawRecords','tickets'],'readwrite');
 tx.objectStore('drawRecords').put({drawId,systemId:sys,systemName:schedule[sys].name,drawDate:date,drawTime:time,drawName,createdAt:stamp});
 tx.objectStore('purchases').put({purchaseId,drawId,systemId:sys,systemName:schedule[sys].name,drawDate:date,drawTime:time,drawName,quantity:qty,unitPrice:price,totalInvestment:qty*price,entryMethod:pattern==='manual'?'manual':'bundle',bundlePattern:pattern,alphabetGroup:pattern==='manual'?null:selectedAlphabetGroup(),verificationStatus:'verified',createdAt:stamp});
 ticketRows.forEach(t=>tx.objectStore('tickets').add(t));
 tx.oncomplete=async()=>{$('message').textContent=`Saved successfully: ${qty} individual tickets · ${fmt(qty*price)}.`;$('ticketPreview').hidden=true;$('confirmBtn').hidden=true;$('saveBtn').textContent='Generate preview';$('saveBtn').onclick=null;await history()};
 tx.onerror=()=>{$('message').textContent=tx.error?.name==='ConstraintError'?'Duplicate ticket already exists for this exact draw. Nothing was saved.':`Save failed: ${tx.error?.message||'database error'}. Nothing was confirmed.`};
 tx.onabort=()=>{$('message').textContent='Save cancelled because a duplicate or database error was detected. No partial purchase was committed.'};
}
async function exportJSON(){let data={app:'Lottery IQ',schemaVersion:VERSION,exportedAt:new Date().toISOString(),schedule,purchases:await all('purchases'),tickets:await all('tickets'),drawRecords:await all('drawRecords'),settings:await all('settings')};let u=URL.createObjectURL(new Blob([JSON.stringify(data,null,2)],{type:'application/json'})),a=document.createElement('a');a.href=u;a.download=`lottery-iq-backup-${today()}.json`;a.click();setTimeout(()=>URL.revokeObjectURL(u),1000)}
$('system').addEventListener('change',()=>{invalidatePreview();refreshTimes()});$('date').addEventListener('change',()=>{invalidatePreview();previewDraw()});$('time').addEventListener('change',()=>{invalidatePreview();previewDraw()});$('pattern').addEventListener('change',()=>{invalidatePreview();updatePattern()});$('manualTickets').addEventListener('input',()=>{if($('pattern').value==='manual'){invalidatePreview();syncManualQuantity();estimate()}});$('alphabetGroup').addEventListener('change',()=>{applyAlphabetRules();$('ticketPreview').hidden=true;$('confirmBtn').hidden=true});$('prefixes').addEventListener('input',invalidatePreview);$('numbers').addEventListener('input',invalidatePreview);$('qty').addEventListener('input',estimate);$('price').addEventListener('input',()=>{invalidatePreview();estimate()});document.querySelectorAll('nav button').forEach(b=>b.onclick=()=>go(b.dataset.page));document.querySelectorAll('[data-go]').forEach(b=>b.onclick=()=>go(b.dataset.go));$('theme').onclick=()=>{document.body.classList.toggle('dark');localStorage.setItem('lqi-theme',document.body.classList.contains('dark')?'dark':'light')};$('form').addEventListener('submit',savePurchase);$('export').onclick=exportJSON;
(async()=>{try{db=await openDB();if(localStorage.getItem('lqi-theme')==='dark')document.body.classList.add('dark');$('date').value=today();refreshTimes();updatePattern();await draws();await history();if('serviceWorker'in navigator)navigator.serviceWorker.register('./sw.js').catch(()=>{})}catch(e){console.error(e);alert('Unable to initialise Lottery IQ local database.')}})();
