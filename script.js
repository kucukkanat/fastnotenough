// ========== GLOBAL UTILS ==========
const dark = window.matchMedia('(prefers-color-scheme:dark)').matches;
const C = { accent:'#C4420A', teal:'#0F6E56', blue:'#185FA5', gray:'#6B6B66', amber:'#854F0B', purple:'#534AB7' };
if(dark){ C.accent='#E8593C'; C.teal='#5DCAA5'; C.blue='#85B7EB'; C.gray='#A3A39D'; C.amber='#FAC775'; C.purple='#AFA9EC'; }
const gridColor = dark ? 'rgba(255,255,255,0.06)' : 'rgba(0,0,0,0.06)';
const chartDefaults = { responsive:true, maintainAspectRatio:false, plugins:{legend:{display:false},tooltip:{mode:'index',intersect:false}}, scales:{x:{grid:{display:false}},y:{grid:{color:gridColor}}} };
let charts = {};

function scrollToFn(n){ document.getElementById('fn-'+n)?.scrollIntoView({behavior:'smooth',block:'center'}); }
function toggleFormula(btn){ btn.classList.toggle('open'); btn.nextElementSibling.classList.toggle('open'); }

// Sticky header
let lastScroll = 0;
window.addEventListener('scroll', () => {
  const s = window.scrollY;
  document.getElementById('stickyHeader').classList.toggle('visible', s > 400);
  lastScroll = s;
});

// Share functions
function shareLinkedIn(){ window.open('https://www.linkedin.com/sharing/share-offsite/?url='+encodeURIComponent(location.href),'_blank'); }
function shareTwitter(){ window.open('https://twitter.com/intent/tweet?text='+encodeURIComponent('Fast Is Not Enough — Why AI makes teams faster but not better. Interactive simulations inside. ')+encodeURIComponent(location.href),'_blank'); }
function copyLink(){ navigator.clipboard.writeText(location.href); document.getElementById('copyText').textContent='Copied!'; setTimeout(()=>document.getElementById('copyText').textContent='Copy link',2000); }
function discussLinkedIn(){ window.open('https://www.linkedin.com/in/htolgasahin/','_blank'); }

function shareSim(id){
  const url = location.href.split('#')[0]+'#'+id;
  navigator.clipboard.writeText(url);
  alert('Simulation link copied to clipboard!');
}

function printSim(id){
  const el = document.getElementById(id);
  const clone = el.cloneNode(true);
  clone.style.position = 'fixed';
  clone.style.left = '-9999px';
  clone.style.top = '0';
  document.body.appendChild(clone);
  
  const originalCanvases = el.querySelectorAll('canvas');
  const clonedCanvases = clone.querySelectorAll('canvas');
  originalCanvases.forEach((orig, i) => {
    if (clonedCanvases[i]) {
      clonedCanvases[i].getContext('2d').drawImage(orig, 0, 0);
    }
  });
  
  clone.querySelectorAll('.sim-formula-toggle').forEach(el => el.remove());
  
  const footer = document.createElement('div');
  footer.style.padding = '18px';
  footer.style.textAlign = 'left';
  footer.style.fontSize = '12px';
  footer.style.color = dark ? '#999' : '#666';
  footer.style.borderTop = '1px solid ' + (dark ? 'rgba(255,255,255,0.1)' : 'rgba(0,0,0,0.1)');
  footer.style.marginTop = '16px';
  footer.innerHTML = `
    <div style="margin-bottom: 4px; font-weight: bold">Research: Hilmi Tolga SAHIN - linkedin.com/in/htolgasahin</div>
    <div>x.com/hackdonaldsx</div>
  `;
  clone.appendChild(footer);
  
  html2canvas(clone, {backgroundColor: dark?'#1A1A18':'#FFFFFF', scale:2}).then(canvas => {
    const link = document.createElement('a');
    link.download = 'fastnotenough-'+id+'.png';
    link.href = canvas.toDataURL();
    link.click();
    document.body.removeChild(clone);
  });
}

// ========== PRESETS ==========
const presets = {
  sim1: {
    default: { vel:2.0, rw:25 },
    conservative: { vel:1.3, rw:15 },
    aggressive: { vel:4.0, rw:40 },
    highRework: { vel:3.0, rw:55 }
  },
  sim2: {
    default: { n:4, vel:2.5, rw:25, hrs:4 },
    startup: { n:3, vel:3.0, rw:30, hrs:5 },
    enterprise: { n:6, vel:2.0, rw:18, hrs:3 },
    skeleton: { n:2, vel:3.5, rw:35, hrs:6 }
  },
  sim3: {
    default: { improve:25, comm:2 },
    optimistic: { improve:45, comm:1.5 },
    pessimistic: { improve:12, comm:4 }
  },
  sim4: {
    default: { vel:2.5, rw:22, comm:4, bus:2 },
    startup: { vel:3.5, rw:30, comm:2, bus:0.5 },
    enterprise: { vel:2.0, rw:18, comm:5, bus:4 },
    highrisk: { vel:2.5, rw:22, comm:4, bus:5 }
  },
  sim5: {
    default: { alpha:3, beta:1.5, gamma:0.25 },
    careful: { alpha:2, beta:1.0, gamma:0.4 },
    reckless: { alpha:6, beta:2.5, gamma:0.1 }
  },
  sim6: {
    default: { h0:20, eff:40, eps:0.6 },
    naive: { h0:20, eff:40, eps:0 },
    klarna: { h0:55, eff:40, eps:0.1 },
    google: { h0:30, eff:30, eps:1.2 }
  }
};

function loadPreset(sim, preset){
  const p = presets[sim][preset];
  document.querySelectorAll('#'+sim+'-presets .preset-btn').forEach(b=>b.classList.remove('active'));
  event.target.classList.add('active');
  const map = {
    sim1:{vel:'s1-vel',rw:'s1-rw'},
    sim2:{n:'s2-n',vel:'s2-vel',rw:'s2-rw',hrs:'s2-hrs'},
    sim3:{improve:'s3-improve',comm:'s3-comm'},
    sim4:{vel:'s4-vel',rw:'s4-rw',comm:'s4-comm',bus:'s4-bus'},
    sim5:{alpha:'s5-alpha',beta:'s5-beta',gamma:'s5-gamma'},
    sim6:{h0:'s6-h0',eff:'s6-eff',eps:'s6-eps'}
  };
  for(const [k,id] of Object.entries(map[sim])){ if(p[k]!==undefined) document.getElementById(id).value=p[k]; }
  const fns = {sim1:updateSim1,sim2:updateSim2,sim3:updateSim3,sim4:updateSim4,sim5:updateSim5,sim6:updateSim6};
  fns[sim]();
}

// ========== SIM 1: Effective Output ==========
function updateSim1(){
  const V = +document.getElementById('s1-vel').value;
  const R = +document.getElementById('s1-rw').value/100;
  document.getElementById('s1-vel-v').textContent = V.toFixed(1)+'×';
  document.getElementById('s1-rw-v').textContent = Math.round(R*100)+'%';
  const rates = Array.from({length:17},(_,i)=>i*5);
  const noAI = rates.map(r=>(1*(1-r/100)).toFixed(3)*1);
  const withAI = rates.map(r=>(V*(1-r/100)).toFixed(3)*1);
  const noAIat = 1*(1-R);
  const aiAt = V*(1-R);
  document.getElementById('s1-m-noai').textContent = noAIat.toFixed(2);
  const aiEl = document.getElementById('s1-m-ai');
  aiEl.textContent = aiAt.toFixed(2);
  aiEl.className = 'metric-value '+(aiAt>noAIat?'metric-positive':'metric-negative');
  const delta = aiAt - noAIat;
  const dEl = document.getElementById('s1-m-delta');
  dEl.textContent = (delta>0?'+':'')+delta.toFixed(2);
  dEl.className = 'metric-value '+(delta>0?'metric-positive':'metric-negative');
  if(charts.s1) charts.s1.destroy();
  charts.s1 = new Chart(document.getElementById('s1-chart'),{type:'line',data:{labels:rates.map(r=>r+'%'),datasets:[
    {label:'No AI',data:noAI,borderColor:C.gray,borderWidth:2,borderDash:[6,3],tension:0.3,pointRadius:0,fill:false},
    {label:'AI-assisted',data:withAI,borderColor:C.teal,borderWidth:2.5,tension:0.3,pointRadius:0,backgroundColor:dark?'rgba(93,202,165,0.08)':'rgba(15,110,86,0.08)',fill:true}
  ]},options:{...chartDefaults,scales:{x:{grid:{display:false},title:{display:true,text:'Rework rate (R)',font:{size:12}}},y:{min:0,grid:{color:gridColor},title:{display:true,text:'Effective output',font:{size:12}}}}}});
}

// ========== SIM 2: Verification Ceiling ==========
function updateSim2(){
  const n=+document.getElementById('s2-n').value, V=+document.getElementById('s2-vel').value, R=+document.getElementById('s2-rw').value/100, hrs=+document.getElementById('s2-hrs').value;
  document.getElementById('s2-n-v').textContent=n;
  document.getElementById('s2-vel-v').textContent=V.toFixed(1)+'×';
  document.getElementById('s2-rw-v').textContent=Math.round(R*100)+'%';
  document.getElementById('s2-hrs-v').textContent=hrs+'h';
  const sizes=Array.from({length:12},(_,i)=>i+1), gen=[],ver=[],eff=[];
  sizes.forEach(sz=>{
    const g=sz*200*V;
    const rv=Math.max(1,Math.floor(sz/2));
    const fm=1-(1-Math.exp(-hrs/4))*0.4;
    const v=rv*400*hrs*fm;
    gen.push(Math.round(g)); ver.push(Math.round(v)); eff.push(Math.round(Math.min(g,v)*(1-R)));
  });
  const idx=n-1;
  document.getElementById('s2-m-gen').textContent=gen[idx].toLocaleString();
  document.getElementById('s2-m-ver').textContent=ver[idx].toLocaleString();
  document.getElementById('s2-m-eff').textContent=eff[idx].toLocaleString();
  const constrained=gen[idx]>ver[idx];
  const cEl=document.getElementById('s2-m-constraint');
  cEl.textContent=constrained?'⚠ Verification-constrained':'✓ Generation-constrained';
  cEl.style.color=constrained?C.accent:C.teal;
  document.getElementById('s2-m-eff').className='metric-value '+(constrained?'metric-negative':'metric-positive');
  if(charts.s2) charts.s2.destroy();
  charts.s2 = new Chart(document.getElementById('s2-chart'),{type:'line',data:{labels:sizes.map(s=>s),datasets:[
    {label:'Generation',data:gen,borderColor:C.blue,borderWidth:2,tension:0.3,pointRadius:sizes.map((s,i)=>i===idx?6:0),pointBackgroundColor:C.blue},
    {label:'Verification',data:ver,borderColor:C.teal,borderWidth:2,tension:0.3,pointRadius:sizes.map((s,i)=>i===idx?6:0),pointBackgroundColor:C.teal},
    {label:'Effective',data:eff,borderColor:C.accent,borderWidth:2.5,tension:0.3,pointRadius:sizes.map((s,i)=>i===idx?6:0),pointBackgroundColor:C.accent,borderDash:[6,3]}
  ]},options:{...chartDefaults,scales:{x:{grid:{display:false},title:{display:true,text:'Team size',font:{size:12}}},y:{min:0,grid:{color:gridColor},title:{display:true,text:'LOC/day',font:{size:12}}}}}});
}

// ========== SIM 3: 24-Month ==========
function updateSim3(){
  const impRate=+document.getElementById('s3-improve').value/100, commCost=+document.getElementById('s3-comm').value/100;
  document.getElementById('s3-improve-v').textContent=Math.round(impRate*100)+'%';
  document.getElementById('s3-comm-v').textContent=Math.round(commCost*100)+'%';
  const months=Array.from({length:25},(_,i)=>i);
  function sim(n,hasAI,aiMult){
    return months.map(m=>{
      const comm=(n*(n-1)/2)*commCost;
      const q=hasAI?Math.min(0.1*Math.pow(1+impRate,m/6),0.85):0;
      const vel=hasAI?aiMult:1;
      const rw=hasAI?Math.max(0.15,1-q):0.12;
      const dailyAI=hasAI?n*vel*800:0;
      const rv=hasAI?Math.max(1,Math.floor(n*0.5)):0;
      const cap=rv*3200;
      const vp=hasAI&&dailyAI>cap?(dailyAI-cap)/dailyAI*0.4:0;
      return Math.round(n*vel*(1-rw)*(1-comm)*(1-vp)*100)/100;
    });
  }
  const legacy=sim(10,false,1), skel=sim(2,true,3), pod=sim(4,true,2.5);
  document.getElementById('s3-m-legacy').textContent=legacy[24].toFixed(1);
  document.getElementById('s3-m-skel').textContent=skel[24].toFixed(1);
  document.getElementById('s3-m-pod').textContent=pod[24].toFixed(1);
  document.getElementById('s3-m-skel').className='metric-value '+(skel[24]>pod[24]?'metric-positive':'metric-negative');
  document.getElementById('s3-m-pod').className='metric-value metric-positive';
  if(charts.s3) charts.s3.destroy();
  charts.s3 = new Chart(document.getElementById('s3-chart'),{type:'line',data:{labels:months.map(m=>'M'+m),datasets:[
    {label:'Legacy',data:legacy,borderColor:C.gray,borderWidth:2,borderDash:[6,3],tension:0.3,pointRadius:0},
    {label:'Skeleton',data:skel,borderColor:C.accent,borderWidth:2.5,tension:0.3,pointRadius:0},
    {label:'Pod',data:pod,borderColor:C.teal,borderWidth:2.5,tension:0.3,pointRadius:0}
  ]},options:{...chartDefaults,scales:{x:{grid:{display:false},title:{display:true,text:'Month',font:{size:12}},ticks:{autoSkip:true,maxTicksLimit:13}},y:{min:0,grid:{color:gridColor},title:{display:true,text:'Effective output',font:{size:12}}}}}});
}

// ========== SIM 4: Optimal Team Size ==========
function updateSim4(){
  const V=+document.getElementById('s4-vel').value, R=+document.getElementById('s4-rw').value/100, c=+document.getElementById('s4-comm').value/100, k=+document.getElementById('s4-bus').value;
  document.getElementById('s4-vel-v').textContent=V.toFixed(1)+'×';
  document.getElementById('s4-rw-v').textContent=Math.round(R*100)+'%';
  document.getElementById('s4-comm-v').textContent=Math.round(c*100)+'%';
  document.getElementById('s4-bus-v').textContent=k.toFixed(2);
  const sizes=Array.from({length:12},(_,i)=>i+1), output=[],comm=[],verPen=[],busCost=[],utility=[];
  sizes.forEach(n=>{
    const eff=n*V*(1-R);
    const brooks=(n*(n-1)/2)*c;
    const gen=n*V*200;
    const rv=Math.max(1,Math.floor(n/2));
    const ver=rv*400*4;
    const vp=Math.max(0,gen-ver)*0.15/1000;
    const bf=k/n;
    output.push(Math.round(eff*100)/100);
    comm.push(Math.round(brooks*100)/100);
    verPen.push(Math.round(vp*100)/100);
    busCost.push(Math.round(bf*100)/100);
    utility.push(Math.round((eff-brooks-vp-bf)*100)/100);
  });
  const bestIdx=utility.indexOf(Math.max(...utility));
  document.getElementById('s4-m-best').textContent=sizes[bestIdx]+' engineers';
  document.getElementById('s4-m-util').textContent=utility[bestIdx].toFixed(2);
  document.getElementById('s4-m-u2').textContent=utility[1].toFixed(2);
  if(charts.s4) charts.s4.destroy();
  charts.s4 = new Chart(document.getElementById('s4-chart'),{type:'bar',data:{labels:sizes,datasets:[
    {label:'Output',data:output,backgroundColor:C.teal+'33',borderColor:C.teal,borderWidth:1,borderRadius:3,order:2},
    {label:'Comm',data:comm.map(v=>-v),backgroundColor:C.gray+'33',borderColor:C.gray,borderWidth:1,borderRadius:3,order:2},
    {label:'VerPen',data:verPen.map(v=>-v),backgroundColor:C.accent+'33',borderColor:C.accent,borderWidth:1,borderRadius:3,order:2},
    {label:'Bus',data:busCost.map(v=>-v),backgroundColor:C.amber+'33',borderColor:C.amber,borderWidth:1,borderRadius:3,order:2},
    {label:'Utility',type:'line',data:utility,borderColor:C.blue,borderWidth:2.5,pointRadius:sizes.map((s,i)=>i===bestIdx?8:3),pointBackgroundColor:sizes.map((s,i)=>i===bestIdx?C.blue:C.blue+'66'),tension:0.3,order:1}
  ]},options:{...chartDefaults,scales:{x:{stacked:true,grid:{display:false},title:{display:true,text:'Team size',font:{size:12}}},y:{stacked:true,grid:{color:gridColor},title:{display:true,text:'Utility',font:{size:12}}}}}});
}

// ========== SIM 5: Code Quality Decay ==========
function updateSim5(){
  const alphaRate=+document.getElementById('s5-alpha').value/100, beta=+document.getElementById('s5-beta').value, gamma=+document.getElementById('s5-gamma').value;
  document.getElementById('s5-alpha-v').textContent=Math.round(alphaRate*100)+'%';
  document.getElementById('s5-beta-v').textContent=beta.toFixed(1);
  document.getElementById('s5-gamma-v').textContent=gamma.toFixed(2);
  const months=Array.from({length:25},(_,i)=>i);
  const crew2=months.map(t=>{
    const a=Math.min(alphaRate*t*1.3,0.9);
    const d=Math.exp(-beta*a);
    const r=gamma*0.5*Math.max(0,1-t*0.02);
    return Math.round(Math.min(1,Math.max(0,0.95*d+r))*1000)/1000;
  });
  function podCurve(rr){return months.map(t=>{
    const a=Math.min(alphaRate*t,0.85);
    return Math.round(Math.min(1,Math.max(0,0.95*Math.exp(-beta*a)+gamma*rr))*1000)/1000;
  });}
  const pod50=podCurve(0.5), pod75=podCurve(0.75);
  document.getElementById('s5-m-m12').textContent=pod75[12].toFixed(2);
  document.getElementById('s5-m-m12').style.color=pod75[12]>0.7?C.teal:pod75[12]>0.6?C.amber:C.accent;
  document.getElementById('s5-m-m24').textContent=pod75[24].toFixed(2);
  document.getElementById('s5-m-m24').style.color=pod75[24]>0.7?C.teal:pod75[24]>0.6?C.amber:C.accent;
  const dm=crew2.findIndex(q=>q<0.6);
  document.getElementById('s5-m-danger').textContent=dm>0?'Month '+dm:'Never';
  document.getElementById('s5-m-danger').style.color=dm>0?C.accent:C.teal;
  if(charts.s5) charts.s5.destroy();
  charts.s5 = new Chart(document.getElementById('s5-chart'),{type:'line',data:{labels:months.map(m=>'M'+m),datasets:[
    {label:'2-person',data:crew2,borderColor:C.accent,borderWidth:2,tension:0.3,pointRadius:0},
    {label:'4-person 50%',data:pod50,borderColor:C.teal,borderWidth:2,tension:0.3,pointRadius:0},
    {label:'4-person 75%',data:pod75,borderColor:C.blue,borderWidth:2,tension:0.3,pointRadius:0},
    {label:'Danger',data:months.map(()=>0.6),borderColor:C.gray,borderWidth:1,borderDash:[4,4],pointRadius:0}
  ]},options:{...chartDefaults,scales:{x:{grid:{display:false},title:{display:true,text:'Month',font:{size:12}},ticks:{autoSkip:true,maxTicksLimit:13}},y:{min:0,max:1,grid:{color:gridColor},title:{display:true,text:'Code quality (0–1)',font:{size:12}}}}}});
}

// ========== SIM 6: Jevons Paradox ==========
function updateSim6(){
  const h0=+document.getElementById('s6-h0').value, e=+document.getElementById('s6-eff').value/100, eps=+document.getElementById('s6-eps').value;
  document.getElementById('s6-h0-v').textContent=h0;
  document.getElementById('s6-eff-v').textContent=Math.round(e*100)+'%';
  document.getElementById('s6-eps-v').textContent=eps.toFixed(2);
  const naive=Math.round(h0*(1-e));
  const adj=Math.round(h0*(1-e/(1+eps*e)));
  const absorbed=e>0?Math.round((1-(h0-adj)/(h0-naive+0.001))*100):0;
  document.getElementById('s6-m-naive').textContent=naive+' (−'+(h0-naive)+')';
  document.getElementById('s6-m-adj').textContent=adj+' (−'+(h0-adj)+')';
  document.getElementById('s6-m-absorbed').textContent=absorbed+'%';
  const effLevels=Array.from({length:16},(_,i)=>(i+1)*5);
  const nd=effLevels.map(el=>Math.round(h0*(1-el/100)));
  const ad=effLevels.map(el=>{const ev=el/100;return Math.round(h0*(1-ev/(1+eps*ev)));});
  const dd=effLevels.map((el,i)=>ad[i]-nd[i]);
  if(charts.s6) charts.s6.destroy();
  charts.s6 = new Chart(document.getElementById('s6-chart'),{type:'line',data:{labels:effLevels.map(e=>e+'%'),datasets:[
    {label:'Naive',data:nd,borderColor:C.accent,borderWidth:2,borderDash:[6,3],tension:0.3,pointRadius:0},
    {label:'Jevons',data:ad,borderColor:C.teal,borderWidth:2.5,tension:0.3,pointRadius:0},
    {label:'Demand',data:dd,borderColor:C.blue,borderWidth:1.5,tension:0.3,pointRadius:0,backgroundColor:C.blue+'15',fill:true}
  ]},options:{...chartDefaults,scales:{x:{grid:{display:false},title:{display:true,text:'AI efficiency gain',font:{size:12}}},y:{min:0,max:h0+2,grid:{color:gridColor},title:{display:true,text:'Headcount',font:{size:12}}}}}});
}

// Init all sims
document.addEventListener('DOMContentLoaded', () => {
  updateSim1(); updateSim2(); updateSim3(); updateSim4(); updateSim5(); updateSim6();
});
