/* Cut Phase v28 — fast logging, accurate time entry, and planned weekly conditioning.
   Additive only: existing localStorage workout/history schema and original controls remain. */
(function(){
"use strict";
const dayName=()=>D[S.day][0];
const active=()=>S.work[dayName()];
const calendarDay=()=>{
 const d=new Date(); return [d.getFullYear(),String(d.getMonth()+1).padStart(2,"0"),String(d.getDate()).padStart(2,"0")].join("-");
};
const cycleWeek=()=>{
 const d=new Date();d.setDate(d.getDate()-(d.getDay()+6)%7);
 const n=Math.round((Date.UTC(d.getFullYear(),d.getMonth(),d.getDate())-Date.UTC(2026,11,7))/604800000);
 return {key:[d.getFullYear(),String(d.getMonth()+1).padStart(2,"0"),String(d.getDate()).padStart(2,"0")].join("-"),index:((n%4)+4)%4};
};
const friday=[
 {id:"power-amrap",mode:"amrap",minutes:10,title:"POWER AMRAP",moves:[["Barbell push press","6 reps"],["Barbell row","8 reps"],["Bodyweight squats","10 reps"]],tip:"One barbell station; squat in place. Keep 2–3 reps in reserve and repeat clean rounds."},
 {id:"strength-emom",mode:"emom",minutes:10,title:"STRENGTH EMOM",moves:[["Odd minutes","Barbell push press × 5"],["Even minutes","Barbell row × 8, then reverse lunges × 8 total"]],tip:"Start each minute on the minute. Rest for the remainder. Reduce barbell load if movement speed falls."},
 {id:"athletic-tabata",mode:"tabata",minutes:8,title:"ATHLETIC TABATA",moves:[["Odd work intervals","Fast feet in place"],["Even work intervals","Controlled bodyweight squats"]],tip:"16 intervals: 20 seconds work, 10 seconds recovery. Stay springy without jumping from height; moderate leg effort before the weekend run."},
 {id:"carry-amrap",mode:"amrap",minutes:10,title:"ATHLETIC AMRAP",moves:[["Barbell push press","5 reps"],["Barbell row","8 reps"],["Reverse lunges","10 total, bodyweight"]],tip:"One barbell area, no burpees or machine-hopping. Chase repeatable quality rather than failure."}
,
 {id:"legacy-amrap",mode:"amrap",minutes:10,title:"ORIGINAL AMRAP",moves:[["Barbell push press","6 reps"],["Barbell row","8 reps"],["Burpees","6 reps"]],tip:"Original fixed circuit. Prior recorded rounds are not relabelled as a new variation."}
];
const monday=[
 "8 rounds of battle ropes, 40 seconds work / 20 seconds rest. Alternate waves; keep shoulders relaxed.",
 "8-minute battle-rope Tabata: 16 × 20 seconds work / 10 seconds rest, alternating waves and slams.",
 "8 rounds of battle ropes, 30 seconds strong waves / 30 seconds easy recovery.",
 "8-minute rope Tabata: 16 × 20 seconds fast waves / 10 seconds rest. Keep posture crisp."
];
const tuesday=[
 "3 rounds in one functional area: battle ropes 40 seconds → push-ups 12–15 → farmer carry 30–40 metres. Rest 60–75 seconds.",
 "3 rounds: dumbbell farmer carry 40 metres → fast feet in place 30 seconds → strict push-ups 12–15. Rest 60–75 seconds. No extra machines.",
 "3 rounds: battle-rope alternating waves 30 seconds → bodyweight reverse lunges 8 per leg → farmer carry 30 metres. Rest 60–75 seconds.",
 "3 rounds: farmer carry 30–40 metres → push-ups 12–15 → 30 seconds fast feet in place. Rest 60–75 seconds. Stop short of exhaustion before Wednesday deadlifts."
];
const oldIsStepDone=isStepDone;
isStepDone=function(i){
 const w=active();
 if(dayName()==="Friday"&&i===2&&w?.conditioning&&friday[w.conditioning.index]?.mode!=="amrap")return !!w.conditioningDone;
 return oldIsStepDone(i);
};
function ensureVariation(){
 const now=cycleWeek(),w=active();if(!w)return;
 if(dayName()==="Friday"){
  const isStarted=!!w.sessionId||Number(w.amrapRounds)>0||!!w.conditioningDone||!!String(w.amrapNotes||"").trim()||w.ex?.some(e=>(e.data||[]).some(x=>String(x.r??"").trim()));
  if(!w.conditioning){
   w.conditioning=isStarted?{week:"Earlier session",index:4}:{week:now.key,index:now.index};
   w.conditioningDone=false;save();
  }else if(!isStarted&&w.conditioning.week!==now.key){
   w.conditioning={week:now.key,index:now.index};w.conditioningDone=false;save();
  }
  const v=friday[w.conditioning.index]||friday[0];
  D[4][2][2][0]="Circuit · "+v.minutes+"-minute "+v.title;
  D[4][2][2][1]=v.moves.map(x=>x[0]+": "+x[1]).join(" → ")+". "+v.tip;
  D[4][2][2][2]="Week of "+w.conditioning.week+" · rotates through AMRAP, EMOM and Tabata. Choose a substitution before beginning; record it in notes.";
 }
 if(dayName()==="Monday")D[0][2][4][1]=monday[now.index];
 if(dayName()==="Tuesday"){
  D[1][2][1][1]=tuesday[now.index];D[1][3][0][4]=tuesday[now.index];
  const circuit=w.ex?.find(e=>e.name==="Functional circuit");if(circuit&&circuit.loadHint!==tuesday[now.index]){circuit.loadHint=tuesday[now.index];save()}
 }
}
const originalBlockGuidance=blockGuidance;
blockGuidance=function(day,week){
 const text=originalBlockGuidance(day,week);
 return day==="Friday"?text.replace("10-minute AMRAP","weekly conditioning").replace("no hard AMRAP","no hard conditioning"):text;
};
const originalRenderPlan=renderPlan;
renderPlan=function(){
 ensureVariation();originalRenderPlan();
 const node=document.getElementById("plan");
 if(node&&["Monday","Tuesday","Friday"].includes(dayName())){
  const w=cycleWeek(),v=dayName()==="Friday"?friday[active()?.conditioning?.index||0]:null;
  const notice=document.createElement("p");notice.className="rotationNotice";
  notice.textContent="↻ Weekly conditioning variation · "+(v?v.title+" · ":"")+"week of "+(dayName()==="Friday"?active().conditioning.week:w.key);
  node.prepend(notice);
 }
};
const originalRenderPlanCount=renderPlanCount;
renderPlanCount=function(){
 originalRenderPlanCount();
 if(dayName()!=="Friday"||!active()?.conditioning)return;
 const w=active(),v=friday[w.conditioning.index];
 if(v.mode==="amrap")return;
 const planned=D[4][3].filter(x=>!["Barbell push press","Barbell row","Burpee"].includes(x[0]));
 const done=planned.filter(x=>w.ex?.some(e=>e.name===x[0]&&e.quick?.done)).length;
 document.getElementById("count").textContent=done+" / "+planned.length+" lifts · "+(w.conditioningDone?"circuit done":v.title);
 document.getElementById("bar").style.width=((done+(w.conditioningDone?1:0))/(planned.length+1)*100)+"%";
};
function stepVariant(){
 const w=active();if(!w||dayName()!=="Friday")return;
 if(Number(w.amrapRounds)>0||w.conditioningDone){toast("Finish or start a new workout before changing the circuit");return}
 w.conditioning.index=(w.conditioning.index+1)%4;save();renderPlan();interval(D[4][4]);
}
window.cutphaseChangeCircuit=stepVariant;
function markConditioning(){
 const w=active();if(!w)return;
 w.conditioningDone=!w.conditioningDone;save();
 const btn=document.getElementById("circuitDoneBtn");
 if(btn){btn.textContent=w.conditioningDone?"✓ Circuit completed":"✓ Mark circuit completed";btn.classList.toggle("primary",w.conditioningDone)}
 renderPlanCount();
}
window.cutphaseMarkCircuit=markConditioning;
const originalInterval=interval;
interval=function(cfg){
 ensureVariation();
 const w=active(),v=dayName()==="Friday"?friday[w.conditioning.index]:null;
 originalInterval(v&&cfg?.[0]==="amrap"?["amrap",v.minutes]:cfg);
 if(dayName()==="Monday"&&cfg?.[0]==="rope"){
  const mode=cycleWeek().index,card=document.getElementById("intervalCard");
  const title=card?.querySelector("h3"),desc=card?.querySelector("#idesc");
  if(title)title.textContent=mode===1||mode===3?"BATTLE ROPES · TABATA 20/10":mode===2?"BATTLE ROPES · 30/30":"BATTLE ROPES · 40/20";
  if(desc)desc.textContent=monday[mode];
 }
 if(!v||!cfg||cfg[0]!=="amrap")return;
 const card=document.getElementById("intervalCard");
 card.querySelector("h3").textContent=v.minutes+"-MINUTE "+v.title;
 const recipe=card.querySelector(".circuitRecipe");
 if(recipe){
  recipe.setAttribute("aria-label",v.title+" circuit");
  recipe.innerHTML='<div class="recipeHeading">THIS WEEK’S SEQUENCE</div>'+
   v.moves.map((m,i)=>'<div class="recipeStep"><span class="recipeIndex">'+(i+1)+'</span><b>'+escapeHtml(m[0])+'</b><strong>'+escapeHtml(m[1])+'</strong></div>').join("")+
   '<div class="recipeFoot">'+escapeHtml(v.tip)+'</div>';
 }
 const after=card.querySelector(".circuitRecipe");
 const switcher=document.createElement("div");switcher.className="circuitSwitch";
 switcher.innerHTML='<span>Week of '+escapeHtml(w.conditioning.week)+' · variation '+(w.conditioning.index+1)+'/4</span><button type="button" onclick="cutphaseChangeCircuit()">↻ Change</button>';
 after?.after(switcher);
 if(v.mode!=="amrap"){
  card.querySelector(".roundPane")?.remove();
  const end=document.createElement("button");end.id="circuitDoneBtn";end.className="circuitDone "+(w.conditioningDone?"primary":"");
  end.textContent=w.conditioningDone?"✓ Circuit completed":"✓ Mark circuit completed";
  end.setAttribute("onclick","cutphaseMarkCircuit()");
  card.querySelector(".amrapTimerGrid")?.after(end);
  card.querySelector(".roundAux")?.remove();
  const desc=card.querySelector("#idesc");
  if(desc)desc.textContent=v.mode==="emom"?"10 one-minute starts. Follow odd/even minutes.":"16 intervals of 20s work / 10s rest. Alternate the two exercises.";
 }else{
  const prompt=card.querySelector(".roundTap small");if(prompt)prompt.textContent="Tap after each complete 3-part round";
 }
 const notes=card.querySelector('label[for="amrapNotes"] b');
 if(notes)notes.textContent="Substitutions or notes";
 renderPlanCount();
};
const originalRenderI=renderI;
renderI=function(){
 originalRenderI();
 if(dayName()==="Monday"&&icfg?.[0]==="rope"&&intervalStartAt!==null&&elapsed<icfg[1]*60){
  const mode=cycleWeek().index,status=document.getElementById("istatus");
  if(status&&(mode===1||mode===3)){
   const part=elapsed%30;status.textContent="TABATA "+(Math.floor(elapsed/30)+1)+"/16 · "+(part<20?"WORK "+(20-part)+"s":"REST "+(30-part)+"s");
  }else if(status&&mode===2){const part=elapsed%60;status.textContent="ROUND "+(Math.floor(elapsed/60)+1)+"/8 · "+(part<30?"WORK "+(30-part)+"s":"REST "+(60-part)+"s")}
 }
 if(dayName()!=="Friday"||!active()?.conditioning||!icfg)return;
 const v=friday[active().conditioning.index];
 const status=document.getElementById("istatus");
 if(!status||intervalStartAt===null||elapsed>=icfg[1]*60)return;
 if(v.mode==="tabata")status.textContent="INTERVAL "+(Math.floor(elapsed/30)+1)+"/16 · "+(Math.floor(elapsed/30)%2?"SQUATS":"FAST FEET")+" · "+(elapsed%30<20?"WORK "+(20-elapsed%30)+"s":"REST "+(30-elapsed%30)+"s");
 if(v.mode==="emom")status.textContent="MINUTE "+(Math.floor(elapsed/60)+1)+"/10 · "+(Math.floor(elapsed/60)%2?"ROW + LUNGES":"PUSH PRESS");
};
function previousSet(e){
 for(let i=e.data.length-1;i>=0;i--){const x=e.data[i];if(String(x.r??"").trim())return x}
 for(const h of S.history){
  const prior=(h.ex||[]).find(x=>actualExerciseName(x)===actualExerciseName(e)||x.name===e.name);
  if(prior){const rows=loggedSetRows(prior).filter(x=>String(x.r??"").trim());if(rows.length)return rows[rows.length-1]}
 }
 return null;
}
function installQuickLog(){
 for(const card of document.querySelectorAll("#sets .exerciseCard")){
  if(card.querySelector(".fastLog"))continue;
  const match=/^exercise-(\d+)$/.exec(card.id||"");if(!match)continue;
  const idx=Number(match[1]),e=active()?.ex?.[idx];
  if(!e||/Battle ropes \(40s work intervals\)/.test(e.name))continue;
  const old=previousSet(e),unit=e.unit==="rounds"?"rounds":e.unit==="minutes"?"minutes":"reps";
  const weight=old?.w??"",reps=old?.r??e.min;
  const el=document.createElement("div");el.className="fastLog";
  el.innerHTML='<div class="fastLogHead"><b>⚡ Quick log</b><small>Actual reps only — editable suggestion</small></div>'+
   '<div class="fastLogFields"><label>Load kg <input type="number" inputmode="decimal" step="any" data-fast="w" value="'+escapeHtml(weight)+'" placeholder="BW"></label>'+
   '<label>'+unit+' <input type="number" inputmode="numeric" data-fast="r" value="'+escapeHtml(reps)+'" min="1"></label>'+
   '<label>RIR <input type="number" inputmode="numeric" data-fast="rir" min="0" max="10" placeholder="—"></label></div>'+
   '<label class="fastWarm"><input type="checkbox" data-fast="warm"> Warm-up set (does not count towards working-set progression)</label>'+
   '<button type="button" class="quickSetButton" onclick="cutphaseLogSet('+idx+')">＋ Log completed set</button>'+
   '<div class="fastLogFoot">Auto-repeats last load and reps. RIR stays blank unless entered.</div>';
  const top=card.querySelector(".exerciseProgress");
  if(top)top.after(el);else card.prepend(el);
 }
}
let lastLogAt=0;
window.cutphaseLogSet=function(i){
 const e=active()?.ex?.[i],card=document.getElementById("exercise-"+i);if(!e||!card)return;
 if(Date.now()-lastLogAt<250)return;
 const get=k=>card.querySelector('[data-fast="'+k+'"]');
 const weight=String(get("w")?.value??"").trim(),reps=String(get("r")?.value??"").trim(),rir=String(get("rir")?.value??"").trim();
 if(!Number.isFinite(Number(reps))||Number(reps)<=0||!Number.isFinite(Number(weight))||Number(weight)<0||rir!==""&&(!Number.isFinite(Number(rir))||Number(rir)<0||Number(rir)>10)){
  toast("Check load, reps and RIR");return;
 }
 e.data ||= [];
 let slot=e.data.findIndex(s=>!s.done&&["w","r","rir"].every(k=>String(s[k]??"").trim()===""));
 if(slot===-1){if(e.data.length>=40){toast("40-set limit reached");return}slot=e.data.length;e.data.push({w:"",r:"",rir:"",done:false})}
 e.data[slot]={w:weight,r:reps,rir:rir,done:true,warmup:!!get("warm")?.checked};lastLogAt=Date.now();save();
 const summary=card.querySelector(".exerciseProgress");if(summary)summary.textContent=shortSetSummary(e);
 const details=card.querySelector(".setEntryDetails");
 if(details){
  details.querySelector("summary").textContent="Record actual sets · "+e.data.length+" rows";
  const grid=details.querySelector(".sets");if(grid)grid.innerHTML="<small>#</small><small>kg</small><small>"+(e.unit==="rounds"?"rounds":e.unit==="minutes"?"min":"reps")+"</small><small>RIR</small>"+
    e.data.map((x,j)=>setRowHtml(i,j,x,e.unit==="minutes",j>=e.n)).join("");
 }
 get("rir").value="";if(get("warm"))get("warm").checked=false;
 toast((e.data[slot].warmup?"Warm-up":"Working")+" set "+(slot+1)+" recorded ✓");
 renderPlanCount();
};
const originalRenderSets=renderSets;
renderSets=function(){
 originalRenderSets();
 if(dayName()==="Friday"&&active()?.conditioning?.index!==4){
  const details=document.querySelector("#sets .amrapLogDetails");
  if(details)details.style.display="none"; // Recipe and counters above are the single source of truth.
 }
 installQuickLog();
};
function formatMinutes(v){
 const n=Number(v);if(!(n>=0)||String(v??"").trim()==="")return "";
 const seconds=Math.round(n*60);
 return String(Math.floor(seconds/60))+":"+String(seconds%60).padStart(2,"0");
}
function inputMinutes(text){
 const v=String(text||"").trim();const m=/^(\d{1,3})[:.](\d{2})$/.exec(v);
 if(m&&Number(m[2])<60)return String(Number(m[1])+Number(m[2])/60);
 return v;
}
const originalRunMetric=runMetric;
runMetric=function(field,v){originalRunMetric(field,["duration","walkDuration"].includes(field)?inputMinutes(v):v);if(["duration","walkDuration"].includes(field)){active().run.timeFormat="mmss-v28";save()}};
const originalRenderRun=renderRun;
renderRun=function(){
 originalRenderRun();
 const r=active()?.run||{};
 const a=document.getElementById("runDuration"),b=document.getElementById("runWalkDuration");
 if(a)a.value=r.timeFormat==="mmss-v28"?formatMinutes(r.duration):r.duration||"";
 if(b)b.value=r.timeFormat==="mmss-v28"?formatMinutes(r.walkDuration):r.walkDuration||"";
};
const originalUseRunTime=useRunTime;
useRunTime=function(){originalUseRunTime();active().run.timeFormat="mmss-v28";save();const a=document.getElementById("runDuration");if(a)a.value=formatMinutes(active()?.run?.duration)};
function installDate(){
 const card=document.getElementById("finishWorkout");if(!card)return;
 let control=document.getElementById("workoutDate");
 if(!control){
  const label=document.createElement("label");label.className="workoutDateLabel";label.innerHTML="<b>Workout date (may differ from plan day)</b><input id='workoutDate' type='date'>";
  card.querySelector(".row")?.after(label);control=label.querySelector("input");
  control.addEventListener("change",function(){active().workoutDate=this.value;save()});
 }
 const saved=S.history.find(x=>active()?.sessionId&&x.sessionId===active().sessionId);
 const prior=saved?.date?new Date(saved.date):null;
 const priorLocal=prior?[prior.getFullYear(),String(prior.getMonth()+1).padStart(2,"0"),String(prior.getDate()).padStart(2,"0")].join("-"):"";
 control.value=active()?.workoutDate||priorLocal||calendarDay();
}
const originalInit=init;
init=function(){originalInit();installDate()};
const originalSaveSession=saveSession;
saveSession=function(){
 const w=active();if(!w)return;
 const input=document.getElementById("workoutDate");
 if(input?.value){w.workoutDate=input.value;save()}
 originalSaveSession();
 const rec=S.history.find(x=>w.sessionId&&x.sessionId===w.sessionId);
 if(rec){
  if(w.conditioning){rec.conditioning=JSON.parse(JSON.stringify(w.conditioning));rec.conditioningDone=!!w.conditioningDone}
  if(w.workoutDate&&/^\d{4}-\d{2}-\d{2}$/.test(w.workoutDate)){
   const old=new Date(rec.date),oldDay=[old.getFullYear(),String(old.getMonth()+1).padStart(2,"0"),String(old.getDate()).padStart(2,"0")].join("-");
   if(oldDay!==w.workoutDate)rec.date=new Date(w.workoutDate+"T12:00:00").toISOString();
  }
  save();
 }
};
const originalFormatReport=formatReport;
formatReport=function(record){
 const r={...record};
 if(r.day==="Weekend"){
  r.ex=(r.ex||[]).filter(e=>!["Long run distance (km)","Long run time (minutes)"].includes(e.name)||loggedSetRows(e).length>0||e.quick?.done);
 }
 const c=r.day==="Friday"?(r.conditioning||(r.date?null:active()?.conditioning)):null;
 if(c&&r.day==="Friday"){
  r.ex=(r.ex||[]).filter(e=>!["Barbell push press","Barbell row","Burpee"].includes(e.name)||loggedSetRows(e).length>0||e.quick?.done||e.quick?.comment);
 }
 let report=originalFormatReport(r);
 if(r.day==="Friday"&&c){
  report=report.replace(/^FRIDAY AMRAP\nOne full prescribed round:[^\n]*\nComplete circuit rounds counted:[^\n]*\nCircuit modifications:[^\n]*\n\n/m,"");
  const v=friday[c.index]||friday[0];
  const desc="CONDITIONING · "+v.title+"\nSequence: "+v.moves.map(m=>m[0]+" "+m[1]).join(" → ")+"\n"+(v.mode==="amrap"?"Complete rounds: "+(r.amrapRounds||0):"Circuit completed: "+(r.conditioningDone?"yes":"not marked"))+"\nCircuit modifications: "+(r.amrapNotes||"none recorded")+"\n\n";
  const at=report.indexOf("\n\n");
  if(at>=0)report=report.slice(0,at+2)+desc+report.slice(at+2);
 }
 if(["Tuesday","Thursday","Weekend"].includes(r.day)&&r.run?.timeFormat==="mmss-v28"){
  for(const field of ["duration","walkDuration"]){
   const raw=r.run[field];
   if(raw!==undefined&&String(raw).trim()){
    const label=field==="duration"?"Running time: ":"Walking time: ";
    report=report.replace(label+raw+" minutes",label+formatMinutes(raw)+" (mm:ss)");
   }
  }
 }
 return report;
};
D[5][3]=[]; // Weekend run comes exclusively from the run tracker; saved older entries remain.
const style=document.createElement("style");
style.textContent=".fastLog{background:#eef9f4;border:1px solid #9dd6b9;border-radius:12px;padding:11px;margin:9px 0}.fastLogHead{display:flex;align-items:center;justify-content:space-between;gap:8px;color:#13543e}.fastLogHead small{font-size:10px;font-weight:600;color:#497a6c}.fastLogFields{display:grid;grid-template-columns:1fr 1fr .75fr;gap:8px;margin:8px 0}.fastLogFields label{font-size:12px;color:#205848;font-weight:750}.fastLogFields input{width:100%;margin-top:4px;font-size:18px;font-weight:800;min-width:0;background:#fff;border:1px solid #aacbb9;padding:9px 5px}.quickSetButton{width:100%;min-height:51px;background:#137f62;color:white;border:0}.fastLogFoot{font-size:11px;color:#446e5d;margin-top:7px}.fastWarm{display:flex;align-items:center;gap:6px;font-size:11px;color:#446e5d;margin:6px 0 9px}.fastWarm input{width:17px;height:17px}.setEntryDetails .sets{grid-template-columns:26px minmax(0,1fr) minmax(0,1fr) 58px}.setEntryDetails .sets input{min-width:0}.rotationNotice{padding:9px;border:1px solid #a8d5bc;border-radius:9px;background:#e8f8ef;color:#13583d;font-size:12px;font-weight:800}.circuitSwitch{display:flex;align-items:center;justify-content:space-between;gap:8px;margin:10px 0;font-size:12px;color:#416984;font-weight:700}.circuitSwitch button{padding:8px 13px;min-height:42px;font-size:13px}.circuitDone{width:100%;margin:0 0 12px;background:#e7f8ed;border:2px solid #4bba83;color:#175b3e}.workoutDateLabel{display:block;margin:11px 0;font-size:13px;color:#385b77}.workoutDateLabel input{display:block;min-height:48px;margin-top:6px;font-size:16px}@media(max-width:380px){.fastLogHead{flex-direction:column;align-items:flex-start}.fastLogFields{gap:5px}.fastLogFields input{font-size:16px;padding:9px 3px}}";
document.head.appendChild(style);
init(); // Refresh existing UI without clearing any locally saved sets or history.
})();