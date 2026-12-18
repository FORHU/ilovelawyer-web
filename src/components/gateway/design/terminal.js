// Mini Legal Terminal: a working recreation of ilovelawyer's Legal Terminal for the gate's Legal Terminal card.
// Same panes, layouts (Free / Columns / Focus), multi-screen windows, Refresh analysis + What changed, and
// AI Legal Assistant as the product. Sample matter: Whitfield v Harding Developments Ltd, the fictional UK
// sample case that ships with the app (lib/sample-case/data.ts). Every name, number and document is invented.
/** @param {ReturnType<import("./runtime").createRuntime>} rt */
export function startTerminal(rt){
const RM=matchMedia('(prefers-reduced-motion:reduce)').matches;
const P={pin:'<path d="M12 17v5"/><path d="M9 10.76a2 2 0 0 1-1.11 1.79l-1.78.9A2 2 0 0 0 5 15.24V16a1 1 0 0 0 1 1h12a1 1 0 0 0 1-1v-.76a2 2 0 0 0-1.11-1.79l-1.78-.9A2 2 0 0 1 15 10.76V7a1 1 0 0 1 1-1 2 2 0 0 0 0-4H8a2 2 0 0 0 0 4 1 1 0 0 1 1 1z"/>',
 max:'<polyline points="15 3 21 3 21 9"/><polyline points="9 21 3 21 3 15"/><line x1="21" x2="14" y1="3" y2="10"/><line x1="3" x2="10" y1="21" y2="14"/>',
 x:'<path d="M18 6 6 18"/><path d="m6 6 12 12"/>',
 free:'<path d="M12 2v20"/><path d="m15 19-3 3-3-3"/><path d="m19 9 3 3-3 3"/><path d="M2 12h20"/><path d="m5 9-3 3 3 3"/><path d="m9 5 3-3 3 3"/>',
 columns:'<rect width="18" height="18" x="3" y="3" rx="2"/><path d="M9 3v18"/><path d="M15 3v18"/>',
 focus:'<rect width="7" height="18" x="3" y="3" rx="1"/><rect width="7" height="7" x="14" y="3" rx="1"/><rect width="7" height="7" x="14" y="14" rx="1"/>',
 ref:'<path d="M3 12a9 9 0 0 1 9-9 9.75 9.75 0 0 1 6.74 2.74L21 8"/><path d="M21 3v5h-5"/><path d="M21 12a9 9 0 0 1-9 9 9.75 9.75 0 0 1-6.74-2.74L3 16"/><path d="M8 16H3v5"/>',
 hist:'<path d="M3 12a9 9 0 1 0 9-9 9.75 9.75 0 0 0-6.74 2.74L3 8"/><path d="M3 3v5h5"/><path d="M12 7v5l4 2"/>'};
P.file='<path d="M15 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V7Z"/><path d="M14 2v4a2 2 0 0 0 2 2h4"/>';P.home='<path d="m3 9 9-7 9 7v11a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z"/>';P.users='<path d="M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2"/><circle cx="9" cy="7" r="4"/>';P.grid='<rect width="7" height="7" x="3" y="3" rx="1"/><rect width="7" height="7" x="14" y="3" rx="1"/><rect width="7" height="7" x="3" y="14" rx="1"/><rect width="7" height="7" x="14" y="14" rx="1"/>';P.scale='<path d="m16 16 3-8 3 8c-.87.65-1.92 1-3 1s-2.13-.35-3-1Z"/><path d="m2 16 3-8 3 8c-.87.65-1.92 1-3 1s-2.13-.35-3-1Z"/><path d="M7 21h10"/><path d="M12 3v18"/>';P.cog='<circle cx="12" cy="12" r="3"/><path d="M12 2v3M12 19v3M2 12h3M19 12h3"/>';
const ic=(k,s=11)=>`<svg viewBox="0 0 24 24" width="${s}" height="${s}" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${P[k]}</svg>`;
const esc=s=>String(s).replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));
const T={command:'Case Summary',evidence:'Evidence & Timeline',law:'Law & Precedent',chat:'AI Legal Assistant',redTeam:'Red Team',procedure:'Case Strategy',legalIssues:'Legal Issues',witnesses:'Witnesses',damages:'Damages & Remedies',decisions:'Decisions',mindMap:'Visual Strategy Map',trace:'AI Reasoning'};
const SEV={high:'r',med:'o',low:'g',neutral:'y'};
const bd=(l,s)=>`<span class="mt-b ${SEV[s]||s||''}">${l}</span>`;
const row=r=>`<div class="mt-row"${r.k?` data-k="${r.k}"`:''}>${r.g?bd(r.g,r.s):''}<div class="mt-rt"><b>${r.t}</b>${r.d?`<small>${r.d}</small>`:''}${r.m!=null?`<span class="mt-meter"><i style="--m:${r.m}%"></i></span>`:''}</div>${r.v?`<span class="mt-v">${r.v}</span>`:''}</div>`;
const rows=a=>a.map(row).join('');
const DST={READY:'g',INDEXING:'o',FAILED:'r'};
const DOCS=[['Pleadings',[['Particulars-of-Claim.pdf','READY'],['Witness-Statement-Whitfield.pdf','READY'],['Defence-Harding.pdf','READY'],['Draft-directions.txt','READY']]],
 ['Evidence',[['Bank-statements.xlsx','READY'],['WhatsApp-screenshots.png','INDEXING'],['Planning-portal-search.jpg','FAILED']]],
 ['Correspondence',[['Letter-before-claim-03Feb.pdf','READY']]],['Court Orders',[['Notice-of-CCMC.pdf','READY']]]];
const TL=[['28 Oct 2025','First meeting between Whitfield and Harding','Witness-Statement-Whitfield.pdf'],['2 Nov 2025','“Planning already granted” sent on WhatsApp','WhatsApp-screenshots.png'],['4 Nov 2025','£240,000 paid to Harding Developments','Bank-statements.xlsx'],['20 Jan 2026','Fit-out fails to start','Witness-Statement-Whitfield.pdf',1],['3 Feb 2026','Letter before claim sent','Letter-before-claim-03Feb.pdf'],['14 Mar 2026','Claim issued','Particulars-of-Claim.pdf'],['28 Apr 2026','Defence filed','Defence-Harding.pdf'],['28 Oct 2026','Costs and case management conference','Notice-of-CCMC.pdf']];
// what each document says, for the evidence drawer
const SNIP={'WhatsApp-screenshots.png':['p.3 · 2 Nov 2025','Mr Harding: “Planning permission has already been granted, so we can start as soon as the funds clear.”'],
 'Bank-statements.xlsx':['row 14','04/11/2025 · Faster payment to HARDING DEVELOPMENTS LTD · −£240,000.00'],
 'Witness-Statement-Whitfield.pdf':['para 18','“I searched the council’s planning portal in January 2026. There was no planning application for the site.”'],
 'Defence-Harding.pdf':['para 7','“The parties entered into a joint venture on the heads of terms signed on 30 October 2025.”'],
 'Notice-of-CCMC.pdf':['p.1','The costs and case management conference will be heard on 28 October 2026 at the County Court at Central London.'],
 'Planning-portal-search.jpg':['scan','This scan failed to index, so the Terminal can’t read it yet. Re-upload a clearer copy, or a certified search from the council.'],
 'Particulars-of-Claim.pdf':['para 4','The Claimant claims rescission and repayment of £240,000, or damages under s.2(1) of the Misrepresentation Act 1967, with interest.'],
 'Letter-before-claim-03Feb.pdf':['p.1','Letter before claim requesting repayment of £240,000 within 14 days. No reply received.'],
 'Draft-directions.txt':['line 1','Draft directions for the CCMC: disclosure by 9 December 2026; witness statements to follow.']};
const PANES={
 command:()=>`<div class="mt-gw"><svg class="mt-gauge" viewBox="0 0 100 56" aria-hidden="true"><path d="M8 50a42 42 0 0 1 84 0" fill="none" stroke="rgba(255,255,255,.1)" stroke-width="9"/><path d="M8 50a42 42 0 0 1 84 0" fill="none" stroke="url(#mtg)" stroke-width="9" stroke-dasharray="132" stroke-dashoffset="46" class="mt-garc"/><defs><linearGradient id="mtg"><stop offset="0" stop-color="#f87171"/><stop offset=".5" stop-color="#fb923c"/><stop offset="1" stop-color="#4ade80"/></linearGradient></defs><line x1="50" y1="50" x2="62" y2="14" stroke="#fff" stroke-width="2.5" stroke-linecap="round"/></svg><div><span class="mt-lab">Outlook · preliminary AI assessment</span><b class="mt-big">Moderately favourable</b><small>Misrepresentation is strong; deceit needs proof of dishonesty.</small></div></div><div class="mt-tiles"><div><span class="mt-lab">Strength</span><b>65<small>/100</small></b></div><div><span class="mt-lab">Open risks</span><b class="r">2</b></div><div><span class="mt-lab">Days to budget</span><b>14</b></div><div><span class="mt-lab">Documents</span><b>9</b><i></i></div></div><div class="mt-2c"><div><span class="mt-lab">Claimant</span><b>Claire Whitfield</b></div><div><span class="mt-lab">Defendant</span><b>Harding Developments Ltd</b></div></div>
  <div class="mt-blk"><span class="mt-lab">Claims</span><b>Misrepresentation Act 1967, s.2(1) · £240,000</b></div>
  <div class="mt-lab mt-lr"><span>Risk Register · 3</span><span class="mt-gold">+ Add</span></div>`+
  rows([{k:'risk',g:'Medium',s:'med',t:'Overall risk',d:'Preliminary AI assessment · misrepresentation is strong; proving dishonesty for deceit is harder'},{g:'Next',s:'high',t:'File the costs budget by 7 Oct',d:'Precedent H · 21 days before the CCMC'},{g:'Next',s:'med',t:'Re-upload the planning portal search',d:'The scan failed to index'}]),
 evidence:()=>`<div class="mt-lab mt-lr"><span>Documents · 9</span><span>Click a row</span></div>`+
  DOCS.map(([f,fs])=>`<div class="mt-lab" style="margin-top:2px">${f}</div>`+fs.map(([n,s])=>`<div class="mt-row mt-doc" data-f="${n}"><span class="mt-fi">${ic('file',12)}</span><div class="mt-rt"><b>${n}</b><small>${f}</small></div>${s==='INDEXING'?`<span class="mt-b o"><span class="mt-spin"></span>INDEXING</span>`:bd(s,DST[s])}</div>`).join('')).join('')+
  `<div class="mt-lab" style="margin-top:4px">Timeline · 8</div>`+TL.map(([d,e,s,r])=>`<div class="mt-ev" data-f="${s}"><span class="mt-dt">${d}</span><i class="${r?'r':''}"></i><div><b>${e}</b><small>${s}</small></div></div>`).join(''),
 legalIssues:()=>`<div class="mt-lab">Questions the court will decide · issue, burden, evidence</div>`+rows([{g:'High',s:'high',t:'A false statement of fact, made before payment',d:'Burden: Claimant · WhatsApp-screenshots.png, Bank-statements.xlsx',m:82},{g:'High',s:'high',t:'Reasonable grounds to believe the statement',d:'Burden: Defendant (s.2(1)) · no planning application found',m:74},{k:'jv',g:'Med',s:'med',t:'Joint venture or contract',d:'Burden: Defendant · heads of terms, 30 Oct',m:48},{g:'Low',s:'low',t:'Interest and quantum',d:'Burden: Claimant · s.69 CCA 1984',m:90},{g:'Med',s:'med',t:'Whether the statement was of fact, not intention',d:'Burden: Claimant · wording of the 2 Nov message',m:66},{g:'Low',s:'low',t:'Reliance on the statement',d:'Burden: Claimant · paid two days later',m:84}]),
 law:()=>rows([{g:'Statute',s:'neutral',t:'Misrepresentation Act 1967, s.2(1)',d:'Damages for a false statement unless the maker proves reasonable grounds to believe it'},{g:'For',s:'low',t:'Derry v Peek (1889) 14 App Cas 337',d:'Deceit: a false statement made knowingly, without belief in its truth, or recklessly'},{g:'Rules',s:'neutral',t:'CPR 3.13',d:'Costs budgets before the first case management conference'}]),
 redTeam:()=>`<div class="mt-lab">Strongest case for Harding, ranked by threat</div>`+rows([{g:'High',s:'high',t:'The joint-venture framing is plausible',d:'Ms Whitfield signed one-page heads of terms on 30 Oct. Expect the defence to lead with it.',m:72},{k:'shot',g:'Med',s:'med',t:'The planning evidence is only a screenshot',d:'Get a certified search from the council before the CCMC.',m:55},{g:'Med',s:'med',t:'“Already granted” was loose talk, not a fact',d:'Expect them to say it described an application in progress. None was ever made.',m:44},{g:'Low',s:'low',t:'Reliance: she would have paid anyway',d:'Weak. The payment followed the message within two days.',m:22}]),
 witnesses:()=>`<div class="mt-lab">Witness roster · 3 · credibility</div>`+rows([{t:'Claire Whitfield',d:'Claimant · the WhatsApp messages and the payment',v:'78',m:78},{k:'officer',t:'Council planning officer',d:'Witness summons to be sought',v:'85',m:85},{t:'Site manager',d:'Visited the site in January',v:'62',m:62}]),
 procedure:()=>`<div class="mt-lab">Key dates</div>`+rows([{k:'p1',g:'Soon',s:'high',t:'Costs budget (Precedent H) due',v:'7 Oct'},{k:'p2',g:'Upcoming',s:'med',t:'Budget discussion report (Precedent R) due',v:'21 Oct'},{g:'Upcoming',s:'med',t:'Costs and case management conference',v:'28 Oct'},{g:'Later',s:'low',t:'Disclosure, as directed at the CCMC',v:'9 Dec'}]),
 damages:()=>rows([{t:'Sum paid',v:'£240,000.00'},{k:'int',t:'Interest, 8% a year under s.69 CCA 1984',d:'4 Nov 2025 to 2 Oct 2026',v:'£17,464.11'},{t:'Total to date',v:'£257,464.11'}]),
 decisions:()=>rows([{g:'Active',s:'low',t:'The statement was made before payment',d:'The WhatsApp message of 2 Nov is two days before the 4 Nov payment.'},{g:'Disputed',s:'med',t:'No planning application was ever made',d:'Relies on a portal screenshot. The defence wants a certified search.'},{g:'Active',s:'low',t:'Interest runs from the date of payment',d:'Claimed under s.69 County Courts Act 1984 from 4 Nov 2025.'}]),
 mindMap:()=>`<div class="mt-mm"><div class="mt-mc">Whitfield v Harding</div><div class="mt-mbs">`+[['Facts',['Payment on 4 Nov 2025','WhatsApp statements','Letter before claim, 3 Feb']],['Law',['Misrepresentation Act 1967, s.2(1)','Deceit: Derry v Peek']],['Defence theory',['Failed joint venture','Statement of intention, not fact']],['Evidence gaps',['Certified planning search','Planning officer as witness']],['Next steps',['Costs budget (Precedent H)','Disclosure list']]].map(([n,ns])=>`<div class="mt-mb"><span class="mt-lab">${n}</span>${ns.map(x=>`<span class="mt-node">${x}</span>`).join('')}</div>`).join('')+`</div></div>`,
 trace:()=>`<div class="mt-lab mt-lr"><span>Last run · Refresh analysis · 14 steps</span><span class="mt-gold">Glass box</span></div>`+[['QUESTION','sky','Refresh the case analysis after 2 new documents','Bank-statements.xlsx · Draft-directions.txt'],['RESEARCH','g','Read Bank-statements.xlsx','Found the £240,000 transfer on 4 Nov 2025 · row 14'],['RESEARCH','g','Read Draft-directions.txt','Disclosure by 9 Dec; budget discussion report due 21 Oct'],['REASONING','o','Payment now verified against the bank record','Evidence & Timeline: Bank statements → verified'],['CHECK','r','Is the planning statement fact or intention?','2 Nov message says “already been granted”: a statement of present fact'],['RESEARCH','g','Search the law: Misrepresentation Act 1967, s.2(1)','Burden moves to the maker to prove reasonable grounds'],['REASONING','o','Re-rate overall risk','Low → Medium: joint-venture defence is plausible'],['CHECK','r','Planning evidence is a screenshot only','Red Team: new point added'],['REASONING','o','Recalculate interest to 2 Oct 2026','8% a year under s.69 CCA 1984 · £17,464.11'],['ACTION','v','Add key date: Precedent R due 21 Oct','Case Strategy updated'],['ACTION','v','Update witness credibility','Council planning officer 70 → 85']].map(([k,c,a,d])=>`<div class="mt-tr"><span class="mt-b ${c}">${k}</span><div class="mt-rt"><b>${a}</b><small>${d}</small></div></div>`).join(''),
 chat:()=>`<div class="mt-chat"><div class="mt-th"><b>Planning statement ▾</b><span class="mt-gold">● Case + 10 panes</span></div><div class="mt-msgs" aria-live="polite"></div><div class="mt-empty"><b>Ask anything about Whitfield v Harding</b><small>Answers cite the documents they come from</small></div><div class="mt-sug">${QA.map((q,i)=>`<button type="button" data-q="${i}">${q.s}</button>`).join('')}</div><form class="mt-inr"><input type="text" placeholder="Ask about this case…" aria-label="Ask about this case" autocomplete="off"><button class="mt-send" type="submit">Send ↗</button></form></div>`};
const QA=[
 {s:'Said before she paid?',q:'Was the planning statement made before Ms Whitfield paid?',src:'from Evidence & Timeline, Law & Precedent',
  a:['Yes, on the documents. On 2 November 2025, two days before the payment, Mr Harding told Ms Whitfield on WhatsApp that planning permission had “already been granted”',['WhatsApp-screenshots.png','p.3','SUPPORTS','g'],'. The £240,000 left her account on 4 November',['Bank-statements.xlsx','row 14','SUPPORTS','g'],'. The council’s planning portal shows no application for the site',['Witness-Statement-Whitfield.pdf','para 18','SUPPORTS','g'],'. That supports a false statement of fact made before payment, the basis of a claim under s.2(1) of the Misrepresentation Act 1967.']},
 {s:'Defence’s best point?',q:'What is the defence most likely to lead with?',src:'from Red Team, Evidence & Timeline',
  a:['The joint-venture framing. Ms Whitfield signed one-page heads of terms on 30 October',['Defence-Harding.pdf','para 7','ADVERSE','r'],', so expect Harding to say this was a failed joint venture, not a contract induced by the statement. The second weak point is that the planning evidence is only a screenshot',['Planning-portal-search.jpg','failed to index','UNVERIFIED','o'],'. A certified search from the council before the CCMC would close that gap.']},
 {s:'Due before the CCMC?',q:'What’s due before the CCMC on 28 October?',src:'from Case Strategy, Law & Precedent',
  a:['The costs budget (Precedent H) is due on 7 October, 21 days before the CCMC',['CPR 3.13','costs budgets','STATUTE','y'],'. The budget discussion report (Precedent R) follows on 21 October',['Notice-of-CCMC.pdf','p.1','CITED','y'],'. The planning portal scan also failed to index, so re-upload it before then.']}];
const FALLBACK={q:'',src:'demo',a:['In this demo I can answer the three suggested questions. In the full Terminal you can ask anything about the matter, and every answer points to its source.']};
const CHANGES=[['command','Overall risk Low → Medium'],['evidence','Bank statements now verified'],['witnesses','Council planning officer: credibility 70 → 85'],['procedure','New key date: budget discussion report due 21 Oct'],['redTeam','New: “The planning evidence is only a screenshot”'],['damages','Interest recalculated to 2 Oct 2026']];
const FREE=[[1,2,40,50],[37,7,34,47],[67,1,32,44],[3,49,31,49],[31,45,36,53],[64,41,35,57],[15,18,31,42],[47,25,30,44],[70,60,29,38],[9,62,26,36],[42,62,26,36]];
const sleep=ms=>new Promise(r=>setTimeout(r,ms));

function make(host,o){
 // o: {panes, arr, cols, focus, chrome:'full'|'screen', screen, live}
 const el=document.createElement('div');el.className='mt'+(o.live?' live':'');el.dataset.arr=o.arr||'columns';el.dataset.cols=o.cols||3;el.style.setProperty('--cols',o.cols||3);
 const sw=`<div class="mt-sw" role="group" aria-label="Arrangement">${[['free','Free'],['columns','Columns'],['focus','Focus']].map(([a,l])=>`<button type="button" data-arr="${a}" aria-label="${l}" title="${l}" aria-pressed="false">${ic(a)}</button>`).join('')}</div><div class="mt-sw mt-ncol" role="group" aria-label="Columns">${[2,3,4].map(n=>`<button type="button" data-cols="${n}" aria-pressed="false" title="${n} columns">${n}</button>`).join('')}</div>`;
 el.innerHTML=(o.chrome==='bare'?`<div class="mt-strip"><span class="mt-logo">ilovelawyer</span><span>${o.screen}</span><span class="mt-sp"></span><i></i><i></i><i></i></div>`:o.chrome==='screen'
  ?`<div class="mt-top"><span class="mt-logo">ilovelawyer</span><span class="mt-scrn">${o.screen}</span><span class="mt-case">Whitfield v Harding Developments Ltd</span><span class="mt-sp"></span>${sw}</div>`
  :`<div class="mt-top"><span class="mt-logo">ilovelawyer</span><span class="mt-tab">Legal Terminal</span><span class="mt-case">Whitfield v Harding Developments Ltd<small>Claim No. K40CL214</small></span><span class="mt-sp"></span>${sw}<button type="button" class="mt-act mt-reset">Show all panes</button><button type="button" class="mt-act rf">${ic('ref')}Refresh analysis</button><button type="button" class="mt-act wc">${ic('hist')}What changed <span class="n"></span></button></div>
   <div class="mt-meta"><span class="hm">County Court at Central London</span><span class="hm">Civil · Misrepresentation</span><span>Risk ${bd('Medium','med').replace('class="mt-b','data-k="risk2" class="mt-b')}</span><span>Next: <b>CCMC · 28 Oct</b></span><span class="mt-sp"></span><span class="hm">Screen 1 of ${o.screens||1}</span></div>`)+
  `<div class="mt-prog"></div>${o.rail?`<nav class="mt-rail" aria-hidden="true">${['home','grid','file','scale','users','cog'].map((k,i)=>`<i class="${i==1?'on':''}">${ic(k,12)}</i>`).join('')}</nav>`:''}<div class="mt-grid"></div><div class="mt-toast" role="status"></div>`+(o.live?`<aside class="mt-dr" aria-label="Details"><header><b></b><button type="button" aria-label="Close details">${ic('x',13)}</button></header><div class="bd"></div></aside>`:'');
 const grid=el.querySelector('.mt-grid');
 (o.panes||[]).forEach(id=>{grid.insertAdjacentHTML('beforeend',`<section class="mt-pane" data-id="${id}"><div class="mt-ph"><b>${T[id]}</b><span><button type="button" data-a="pin" aria-label="Pin ${T[id]}" title="Pin">${ic('pin',10)}</button><button type="button" data-a="max" aria-label="Focus ${T[id]}" title="Focus">${ic('max',10)}</button><button type="button" data-a="hide" aria-label="Hide ${T[id]}" title="Hide">${ic('x',10)}</button></span></div><div class="mt-pb">${PANES[id]()}</div>${o.ask&&id!=='chat'?`<div class="mt-pask"><span>Ask about ${T[id]}…</span><b>Send</b></div>`:''}<div class="mt-rz" aria-hidden="true"></div></section>`)});
 if(o.rail)el.classList.add('rl');if(o.dense)el.classList.add('dense');
 if(o.focus){const f=grid.querySelector(`[data-id="${o.focus}"]`);f&&f.classList.add('f')}
 host.appendChild(el);
 let run=0,crun=0,busy=false;
 const $=s=>el.querySelector(s),$$=s=>[...el.querySelectorAll(s)];
 const vis=()=>[...grid.children].filter(p=>!p.hidden);
 function syncSw(){$$('.mt-sw [data-arr]').forEach(b=>b.setAttribute('aria-pressed',b.dataset.arr===el.dataset.arr));$$('.mt-sw [data-cols]').forEach(b=>b.setAttribute('aria-pressed',b.dataset.cols==el.dataset.cols));el.classList.toggle('hid',vis().length<grid.children.length)}
 function layout(){const ps=vis(),a=el.dataset.arr,rl=el.querySelector('.mt-rail');if(rl)rl.style.top=grid.offsetTop+'px';
  if(a!=='free')ps.forEach(p=>{p.style.left=p.style.top=p.style.width=p.style.height=p.style.zIndex=''});
  if(a==='columns')grid.style.gridTemplateRows=`repeat(${Math.max(1,Math.ceil(ps.length/+el.dataset.cols))},minmax(0,1fr))`;
  else if(a==='focus'){const f=ps.find(p=>p.classList.contains('f'))||ps[0];ps.forEach(p=>p.classList.toggle('f',p===f));grid.style.gridTemplateRows=`repeat(${Math.max(1,ps.length-1)},minmax(0,1fr))`}
  else{grid.style.gridTemplateRows='';ps.forEach((p,i)=>{const r=p._fr||(p._fr=FREE[i%FREE.length].slice());Object.assign(p.style,{left:r[0]+'%',top:r[1]+'%',width:r[2]+'%',height:r[3]+'%'})})}
  syncSw()}
 function flip(change){const ps=vis(),k=(el.getBoundingClientRect().width/el.offsetWidth)||1,b4=ps.map(p=>p.getBoundingClientRect());change();layout();
  if(RM)return;ps.forEach((p,i)=>{const b=b4[i],r=p.getBoundingClientRect();if(!b.width||!r.width)return;const dx=(b.left-r.left)/k,dy=(b.top-r.top)/k;if(Math.abs(dx)<1&&Math.abs(dy)<1&&Math.abs(b.width-r.width)<1)return;
   p.animate([{transformOrigin:'0 0',transform:`translate(${dx}px,${dy}px) scale(${b.width/r.width},${b.height/r.height})`},{transformOrigin:'0 0',transform:'none'}],{duration:460,easing:'cubic-bezier(.2,.8,.2,1)'})})}
 function setArr(a,focusId,cols,extra){flip(()=>{if(extra)extra();el.dataset.arr=a;if(cols){el.dataset.cols=cols;el.style.setProperty('--cols',cols)}if(focusId){vis().forEach(p=>p.classList.toggle('f',p.dataset.id===focusId))}})}
 function toast(html,ms){const t=$('.mt-toast');t.innerHTML=html;t.classList.add('on');clearTimeout(t._h);t._h=setTimeout(()=>t.classList.remove('on'),ms||3200)}
 function flash(n){if(!n)return;n.classList.remove('fl');void n.offsetWidth;n.classList.add('fl')}
 function reveal(n){const b=n&&n.closest('.mt-pb');if(!b)return;b.scrollTo({top:Math.max(0,n.offsetTop-b.clientHeight/3),behavior:RM?'auto':'smooth'})}
 function hl(f){const n=grid.querySelector(`.mt-doc[data-f="${f}"]`);if(n){reveal(n);flash(n)}}
 // the state before an analysis run, so Refresh has something to change
 function before(){const r=grid.querySelector('[data-k=risk] .mt-b');if(r){r.textContent='Low';r.className='mt-b g'}const r2=$('[data-k=risk2]');if(r2){r2.textContent='Low';r2.className='mt-b g'}
  const w=grid.querySelector('[data-k=officer]');if(w){w.querySelector('.mt-v').textContent='70';w.querySelector('.mt-meter i').style.setProperty('--m','70%')}
  const c=$('.wc .n');if(c)c.textContent=''}
 async function refresh(){if(busy)return;busy=true;const me=++run;el.classList.add('ref');const ps=vis();
  for(const p of ps){if(me!==run)break;p.classList.add('busy');await sleep(RM?0:210)}
  await sleep(RM?0:700);ps.forEach(p=>p.classList.remove('busy'));el.classList.remove('ref');busy=false;if(me!==run)return;
  const r=grid.querySelector('[data-k=risk] .mt-b');if(r){r.textContent='Medium';r.className='mt-b o';flash(r.closest('.mt-row'))}
  const r2=$('[data-k=risk2]');if(r2){r2.textContent='Medium';r2.className='mt-b o'}
  const w=grid.querySelector('[data-k=officer]');if(w){w.querySelector('.mt-v').textContent='85';w.querySelector('.mt-meter i').style.setProperty('--m','85%');flash(w)}
  ['p2','shot','int'].forEach(k=>flash(grid.querySelector(`[data-k=${k}]`)));
  const c=$('.wc .n');if(c)c.textContent='6';
  toast(`Analysis refreshed · <b>6 changes</b>${o.live?' · <u>See what changed</u>':''}`,4200)}
 function meters(on){el.classList.toggle('m0',!on)}
 async function replay(sel){const ns=[...el.querySelectorAll(sel)],me=++run;ns.forEach(n=>n.classList.add('pre'));for(const n of ns){if(me!==run)return;await sleep(RM?0:420);n.classList.remove('pre');const b=n.closest('.mt-pb');if(b)b.scrollTop=b.scrollHeight}}
 // AI Legal Assistant
 const msgs=$('.mt-msgs'),inp=$('.mt-inr input');
 function clear(){crun++;el.querySelectorAll('.mt-empty').forEach(x=>x.hidden=false);if(msgs)msgs.innerHTML='';if(inp)inp.value=''}
 async function ask(i,typed){if(!msgs)return;const qa=i<0?FALLBACK:QA[i],me=++crun,q=i<0?(inp.value||'').trim():qa.q;if(!q)return;
  if(typed&&!RM){inp.value='';for(const ch of q){if(me!==crun)return;inp.value+=ch;await sleep(26)}await sleep(260)}
  inp.value='';el.querySelectorAll('.mt-empty').forEach(x=>x.hidden=true);msgs.insertAdjacentHTML('beforeend',`<div class="mt-q">${esc(q)}</div>`);
  const a=document.createElement('div');a.className='mt-a';a.innerHTML=`<span class="mt-dots"><i></i><i></i><i></i></span>`;msgs.appendChild(a);msgs.scrollTop=msgs.scrollHeight;
  await sleep(RM?0:900);if(me!==crun)return;
  const cites=qa.a.filter(x=>Array.isArray(x));
  a.innerHTML=`<div class="st"><span>ilovelawyer · AI assessment · ${qa.src}</span>${cites.length?`<em>Grounded · ${cites.length} sources</em>`:''}</div><p></p>`;const pEl=a.querySelector('p');let n=0;
  for(const seg of qa.a){if(me!==crun)return;
   if(Array.isArray(seg)){n++;pEl.insertAdjacentHTML('beforeend',`<button type="button" class="mt-c" data-f="${seg[0]}" aria-label="Source ${n}: ${seg[0]}">${n}</button>`);continue}
   const words=seg.split(/(\s+)/);for(let j=0;j<words.length;j+=RM?words.length:3){if(me!==crun)return;pEl.insertAdjacentText('beforeend',words.slice(j,j+3).join(''));msgs.scrollTop=msgs.scrollHeight;if(!RM)await sleep(32)}}
  if(cites.length){a.insertAdjacentHTML('beforeend',`<span class="mt-lab">Sources</span><div class="mt-src">${cites.map((c,k)=>`<div class="mt-row mt-doc" data-f="${c[0]}"><span class="n">${k+1}</span><div class="mt-rt"><b>${c[0]}</b><small>${c[1]}</small></div>${bd(c[2],c[3])}</div>`).join('')}</div>`)}
  msgs.scrollTop=msgs.scrollHeight}
 function stop(){run++;crun++;busy=false;el.classList.remove('ref');vis().forEach(p=>p.classList.remove('busy'))}
 layout();
 const api={el,grid,setArr,refresh,before,hl,meters,replay,ask,clear,stop,toast,layout};
 if(o.live)wire(api,o);
 return api;
}

// everything a visitor can click in the interactive window
function wire(api,o){const el=api.el,grid=api.grid,dr=el.querySelector('.mt-dr'),drB=dr.querySelector('.bd'),drT=dr.querySelector('header b');
 let opener=null;
 function openDr(title,html,from){drT.textContent=title;drB.innerHTML=html;opener=from||null;dr.classList.add('on');dr.querySelector('header button').focus({preventScroll:true})}
 function closeDr(){dr.classList.remove('on');if(opener&&opener.isConnected)opener.focus({preventScroll:true})}
 api.closeDr=closeDr;api.drOpen=()=>dr.classList.contains('on');
 dr.querySelector('header button').addEventListener('click',closeDr);
 function docDr(f,from){const s=SNIP[f]||['','No extract in this demo.'],st=DOCS.flatMap(d=>d[1]).find(x=>x[0]===f),used=TL.filter(t=>t[2]===f);
  openDr(f,`<div>${st?bd(st[1],DST[st[1]]):bd('Rule','y')} <span class="mt-lab" style="margin-left:6px">${s[0]}</span></div><div class="mt-quote">${s[1]}</div>`+(used.length?`<span class="mt-lab">On the timeline</span>${used.map(t=>`<div class="mt-row"><div class="mt-rt"><b>${t[1]}</b><small>${t[0]}</small></div></div>`).join('')}`:'')+`<span class="mt-lab">Sample matter · fictional case</span>`,from);api.hl(f)}
 function chgDr(from){openDr('What changed',`<span class="mt-lab">Analysis run · 9:42 AM · after 2 new documents</span><div class="mt-lab" style="text-transform:none;letter-spacing:0">Bank-statements.xlsx · Draft-directions.txt</div>`+CHANGES.map(([p,t])=>`<button type="button" class="mt-chg" data-p="${p}"><div><small>${T[p]}</small>${t}</div></button>`).join('')+`<span class="mt-lab">Click a change to open its pane</span>`,from)}
 el.addEventListener('click',e=>{const t=e.target;let b;
  if((b=t.closest('.mt-sw [data-arr]'))){api.setArr(b.dataset.arr);return}
  if((b=t.closest('.mt-sw [data-cols]'))){api.setArr('columns',null,+b.dataset.cols);return}
  if((b=t.closest('.rf'))){api.before();api.refresh();return}
  if((b=t.closest('.wc'))||t.closest('.mt-toast u')){chgDr(b||el.querySelector('.wc'));return}
  if((b=t.closest('.mt-reset'))){[...grid.children].forEach(p=>p.hidden=false);api.setArr(el.dataset.arr);return}
  if((b=t.closest('.mt-chg'))){const id=b.dataset.p,p=grid.querySelector(`[data-id="${id}"]`);if(p)p.hidden=false;closeDr();api.setArr('focus',id);return}
  if((b=t.closest('.mt-ph button'))){const p=b.closest('.mt-pane'),a=b.dataset.a;
   if(a==='pin'){p.classList.toggle('pin');b.setAttribute('aria-pressed',p.classList.contains('pin'));if(p.classList.contains('pin'))api.setArr(el.dataset.arr,null,null,()=>grid.prepend(p))}
   else if(a==='max')api.setArr('focus',p.dataset.id);
   else if(a==='hide'){if([...grid.children].filter(x=>!x.hidden).length>1){p.hidden=true;api.setArr(el.dataset.arr)}}
   return}
  if((b=t.closest('.mt-sug button'))){api.ask(+b.dataset.q,false);return}
  if((b=t.closest('.mt-c,.mt-doc,.mt-ev'))&&b.dataset.f){docDr(b.dataset.f,b);return}
  if(el.dataset.arr==='focus'&&(b=t.closest('.mt-pane:not(.f) .mt-ph'))){api.setArr('focus',b.closest('.mt-pane').dataset.id)}
 });
 const form=el.querySelector('.mt-inr');
 if(form)form.addEventListener('submit',e=>{e.preventDefault();const v=form.querySelector('input').value.toLowerCase();if(!v.trim())return;
  const i=/before|paid|pay|statement|whatsapp|planning/.test(v)?0:/defen|argu|joint|weak|harding say/.test(v)?1:/due|ccmc|deadline|budget|date|when/.test(v)?2:-1;
  if(i>=0)form.querySelector('input').value='';api.ask(i,false)});
 // Free layout: drag a pane by its header, resize from its corner
 grid.addEventListener('pointerdown',e=>{if(el.dataset.arr!=='free'||e.button!==0)return;const h=e.target.closest('.mt-ph'),rz=e.target.closest('.mt-rz');if((!h&&!rz)||e.target.closest('button'))return;
  const p=(h||rz).closest('.mt-pane'),G=grid.getBoundingClientRect(),r=p._fr,sx=e.clientX,sy=e.clientY,o0=r.slice();
  grid.querySelectorAll('.mt-pane').forEach(x=>x.style.zIndex=x===p?5:'');p.classList.add('drag');p.setPointerCapture(e.pointerId);e.preventDefault();
  const mv=ev=>{const dx=(ev.clientX-sx)/G.width*100,dy=(ev.clientY-sy)/G.height*100;
   if(rz){r[2]=Math.max(16,Math.min(100-r[0],o0[2]+dx));r[3]=Math.max(18,Math.min(100-r[1],o0[3]+dy))}
   else{r[0]=Math.max(0,Math.min(100-r[2],o0[0]+dx));r[1]=Math.max(0,Math.min(100-r[3],o0[1]+dy))}
   Object.assign(p.style,{left:r[0]+'%',top:r[1]+'%',width:r[2]+'%',height:r[3]+'%'})};
  const up=()=>{p.classList.remove('drag');p.removeEventListener('pointermove',mv);p.removeEventListener('pointerup',up);p.removeEventListener('pointercancel',up)};
  p.addEventListener('pointermove',mv);p.addEventListener('pointerup',up);p.addEventListener('pointercancel',up)});
}


// ── The Legal Terminal card: four monitors, each one screen of a multi-screen Terminal ──
const wall=rt.root.querySelector('.lt-wall');if(!wall)return;
const m=wall.closest('.pr-media'),card=wall.closest('.pr-card'),scr=[...wall.querySelectorAll('.lt-scr')];
wall.inert=true;
const SCR=[[361,118,995,479],[1010,119,1664,479],[362,501,995,848],[1009,502,1662,848]],DW=780;
const CFG=[{panes:['command','chat'],cols:2,chrome:'full',rail:true,screens:4,dense:1},
 {panes:['legalIssues','redTeam'],cols:2,chrome:'bare',screen:'Screen 2 · Issues and Red Team',ask:true,dense:1},
 {panes:['evidence','procedure'],cols:2,chrome:'bare',screen:'Screen 3 · Evidence and strategy',dense:1},
 {panes:['mindMap','trace'],cols:2,chrome:'bare',screen:'Screen 4 · Map and AI Reasoning',ask:true,dense:1}];
let T4=null;
function place(){const im=m.querySelector('.ph-img');if(!im||!m.clientWidth)return;const s=im.clientWidth/+m.dataset.iw,tr=new DOMMatrix(getComputedStyle(im).transform),ox=tr.m41,oy=tr.m42;
 scr.forEach((d,i)=>{const r=SCR[i],w=(r[2]-r[0])*s,h=(r[3]-r[1])*s;Object.assign(d.style,{left:ox+r[0]*s+'px',top:oy+r[1]*s+'px',width:w+'px',height:h+'px'});
  const t=d.querySelector('.mt');if(t&&w){t.style.width=DW+'px';t.style.height=DW*h/w+'px';t.style.transform=`scale(${w/DW})`}})}
rt.shared.ltPlace=place;
function mount(){if(T4)return;T4=scr.map((d,i)=>make(d,CFG[i]));T4[0].before();scr.forEach(d=>d.classList.add('on'));wall.classList.add('all');place();
 const [a,b,c,dd]=T4;
 T4.tours=[
  [[()=>{a.before();a.clear()},1200],[()=>a.refresh(),3600],[()=>a.ask(0,true),9600],[()=>a.ask(1,true),9600]],
  [[()=>b.meters(0),250],[()=>b.meters(1),4200],[()=>b.refresh(),5200]],
  [[()=>c.meters(0),250],[()=>c.meters(1),900],[()=>c.hl('WhatsApp-screenshots.png'),2300],[()=>c.hl('Bank-statements.xlsx'),2300],[()=>c.hl('Planning-portal-search.jpg'),2300],[()=>c.hl('Notice-of-CCMC.pdf'),2300]],
  [[()=>dd.replay('.mt-tr'),6400],[()=>dd.hl('x'),2600]]].map(steps=>{let i=0,h=null,on=false;
   const nx=()=>{if(!on)return;const [fn,w]=steps[i++%steps.length];fn();h=setTimeout(nx,w)};
   return{start(d){if(on)return;on=true;h=setTimeout(nx,d||0)},stop(){on=false;clearTimeout(h)}}})}
let vis=false;
function sync(){const go=vis&&(card.classList.contains('on')||matchMedia('(max-width:820px)').matches)&&!document.hidden;if(go){mount();if(!RM)T4.tours.forEach((t,i)=>t.start(i*700));else{T4[3].ask(0,false)}}else if(T4){T4.tours.forEach(t=>t.stop());T4.forEach(t=>t.stop())}
 place();rt.later(place,450);rt.later(place,1200)}
const watchers=[new IntersectionObserver(es=>{vis=es[0].isIntersecting;sync()},{threshold:.15}),new MutationObserver(sync),new ResizeObserver(place)];
watchers[0].observe(m);watchers[1].observe(card,{attributes:true,attributeFilter:['class']});watchers[2].observe(m);
rt.on(document,'visibilitychange',sync);
rt.onStop(()=>{watchers.forEach(w=>w.disconnect());if(T4){T4.tours.forEach(t=>t.stop());T4.forEach(t=>{t.stop();t.el.remove()})};rt.shared.ltPlace=null});


}
