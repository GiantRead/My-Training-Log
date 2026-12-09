/* Cut Phase v29 — freestyle-first logging.  Does not reset any stored workouts. */
(function(){
"use strict";
const $f=id=>document.getElementById(id);
const today=()=>D[S.day][0];
const work=()=>S.work[today()];
const safe=x=>escapeHtml(String(x??""));
const dayChallenges={
 Monday:"POWER: 2 × 4–5 explosive push-ups while fresh. Then heavy bench, focused supersets and an optional hard rope finisher.",
 Tuesday:"ENGINE: Complete your planned run. Finish with 3 × 15 seconds fast-feet bursts, with full easy recovery, only if your legs feel good.",
 Wednesday:"POWER: After mobility and 2 easy upper-back warm-up sets, perform 3 × 3 quality vertical jumps. Ramp the comfortable wide-stance deadlift, then attack back/arms supersets.",
 Thursday:"POWER: 3 × 3 fast, submaximal push presses or explosive push-ups, provided shoulders are recovered. Keep the aerobic run conversational.",
 Friday:"POWER: 3 × 3 controlled box jumps BEFORE leg pressing; use a stable way down. Follow heavy legs with the rotating circuit.",
 Weekend:"ENDURANCE CHALLENGE: Long run at conversational effort. No compulsory jumps or explosive intervals today."
};
const defaultExercises=["Sumo deadlift","Straight-bar deadlift","Chest-supported row (machine)","Lat pulldown","Rope face pull","Lat pullover","Cable rope bicep curls","DB biceps curl","Cable rear-delt fly","Cable crunch","Cable torso twist","Bench press","Incline DB press","DB overhead press","Bodyweight chin-up","Weighted pull-up","Angled leg press","Bulgarian split squat","Standing calf raise","Box jump"];
function usedSet(s){return s&&(["w","r","rir"].some(k=>String(s[k]??"").trim())||s.done)}
function validSet(s){return s&&Number(s.r)>0}
function exerciseKey(s){return String(s??"").trim().toLocaleLowerCase()}
function exerciseFor(name){
 const w=work(),key=exerciseKey(name);
 if(!w||!key)return null;
 return (w.ex||[]).find(e=>exerciseKey(actualExerciseName(e))===key||exerciseKey(e.name)===key)||null;
}
function historicalSet(name){
 const k=exerciseKey(name);
 const local=exerciseFor(name);
 if(local){
  const rows=(local.data||[]).filter(validSet);
  if(rows.length)return rows.at(-1);
 }
 for(const sess of S.history||[]){
  const e=(sess.ex||[]).find(x=>exerciseKey(actualExerciseName(x))===k||exerciseKey(x.name)===k);
  const rows=(e?.data||[]).filter(validSet);
  if(rows.length)return rows.at(-1);
 }
 return null;
}
function popularExercises(){
 const unique=new Map();
 for(const e of work()?.ex||[])if((e.data||[]).some(usedSet))unique.set(exerciseKey(actualExerciseName(e)),actualExerciseName(e));
 for(const sess of S.history||[])for(const e of sess.ex||[]){
  const name=actualExerciseName(e);
  if(!name||!(e.data||[]).some(validSet)||unique.has(exerciseKey(name)))continue;
  unique.set(exerciseKey(name),name);
 }
 for(const name of defaultExercises)if(!unique.has(exerciseKey(name)))unique.set(exerciseKey(name),name);
 return [...unique.values()].slice(0,70);
}
let lastMovement="";
function roster(){
 const value=$f("flowExercise")?.value||"";
 const hint=$f("flowExerciseHints");if(hint)hint.innerHTML=popularExercises().map(x=>'<option value="'+safe(x)+'"></option>').join("");
 const suggestions=$f("flowSuggestions");
 if(suggestions){
  const fromHistory=popularExercises().filter(x=>(work()?.ex||[]).some(e=>actualExerciseName(e)===x&&(e.data||[]).some(validSet))||S.history.slice(0,8).some(h=>h.ex?.some(e=>actualExerciseName(e)===x&&(e.data||[]).some(validSet))));
  suggestions.innerHTML=fromHistory.slice(0,6).map(x=>'<button type="button" class="flowChip" data-pick="'+safe(x)+'">'+safe(x)+'</button>').join("");
  suggestions.querySelectorAll("[data-pick]").forEach(btn=>btn.addEventListener("click",()=>selectMovement(btn.getAttribute("data-pick"))));
 }
 if($f("flowExercise"))$f("flowExercise").value=value;
}
function selectMovement(name){
 const input=$f("flowExercise");if(!input)return;
 input.value=name;
 const old=historicalSet(name);
 const weight=$f("flowWeight"),reps=$f("flowReps"),rir=$f("flowRir");
 if(weight)weight.value=old?.w??"";
 if(reps)reps.value=old?.r??"";
 if(rir)rir.value="";
 const note=$f("flowSelected");if(note)note.textContent=old?"Previous: "+(old.w||"BW")+" kg × "+old.r+" reps. Adjust for today.":"First recorded set: enter the actual load and reps.";
 if($f("flowPair"))$f("flowPair").checked=false;
}
window.cutphaseFlowSelect=function(){
 const name=$f("flowExercise")?.value.trim();if(name)selectMovement(name);
};
function logExercise(){
 const name=String($f("flowExercise")?.value||"").trim().slice(0,90);
 const rawW=String($f("flowWeight")?.value||"").trim(),rawR=String($f("flowReps")?.value||"").trim(),rawRIR=String($f("flowRir")?.value||"").trim();
 if(!name){toast("Choose or type the exercise name");$f("flowExercise")?.focus();return}
 if(!(Number(rawR)>0)||!Number.isFinite(Number(rawR))||rawW!==""&&(!(Number(rawW)>=0)||!Number.isFinite(Number(rawW)))||rawRIR!==""&&(!Number.isFinite(Number(rawRIR))||Number(rawRIR)<0||Number(rawRIR)>10)){
  toast("Enter actual reps, a valid load and optional RIR");return
 }
 const w=work();if(!w)return;
 w.ex ||= [];let e=exerciseFor(name);
 if(!e){e=freshExercise([name,3,1,30,"Freestyle movement · actual sets", "reps"]);e.optional=true;e.data=[];w.ex.push(e)}
 e.data ||= [];
 if(e.data.length>=40){toast("Maximum 40 sets per movement");return}
 const pair=$f("flowPair")?.checked&&lastMovement&&exerciseKey(lastMovement)!==exerciseKey(name);
 const entry={w:rawW,r:rawR,rir:rawRIR,done:true,warmup:!!$f("flowWarm")?.checked};
 const open=e.data.findIndex(x=>!usedSet(x));
 const ix=open<0?e.data.length:open;
 if(open<0)e.data.push(entry);else e.data[open]=entry;
 const q=quick(e);
 if((e.data||[]).filter(x=>validSet(x)&&!x.warmup).length>=e.n)q.done=true;
 if(pair){
  e.supersetWith=lastMovement;
  if(!String(q.comment||"").includes("Superset with "+lastMovement))q.comment=[q.comment,"Superset with "+lastMovement].filter(Boolean).join("\n");
 }
 w.freestyleUsed=true;
 lastMovement=name;
 save();
 if($f("flowRir"))$f("flowRir").value="";
 if($f("flowPair"))$f("flowPair").checked=false;
 if($f("flowWarm"))$f("flowWarm").checked=false;
 renderFlowLog();renderPlanCount();
 toast("✓ "+name+" · set "+(ix+1)+" logged");
}
window.cutphaseFlowLog=logExercise;
window.cutphaseFlowUsePrevious=function(){
 if(!lastMovement){toast("Log an exercise first");return}
 selectMovement(lastMovement);
};
window.cutphaseFlowUndo=function(exIndex,setIndex){
 const e=work()?.ex?.[exIndex];if(!e||!e.data?.[setIndex])return;
 const row=e.data[setIndex];
 if(!validSet(row))return;
 e.data.splice(setIndex,1);
 if(e.quick?.done&&e.data.filter(x=>validSet(x)&&!x.warmup).length<e.n)e.quick.done=false;
 save();renderFlowLog();renderPlanCount();toast("Latest set removed from draft");
};
function renderFlowLog(){
 const host=$f("flowLog");if(!host)return;
 const w=work(),sections=[];
 (w?.ex||[]).forEach((e,i)=>{
  const rows=(e.data||[]).map((x,j)=>({x,j})).filter(({x})=>validSet(x));
  if(!rows.length)return;
  sections.push('<div class="flowEntry"><div class="flowEntryHead"><b>'+safe(actualExerciseName(e))+'</b><small>'+rows.length+' sets</small></div>'+
   (e.supersetWith?'<div class="flowPairBadge">↔ Superset with '+safe(e.supersetWith)+'</div>':"")+
   rows.map(({x,j})=>'<div class="flowEntryRow"><span>'+safe(x.w||"BW")+(String(x.w??"").trim()?" kg":"")+' × '+safe(x.r)+' reps'+(String(x.rir??"").trim()?' · '+safe(x.rir)+' RIR':"")+(x.warmup?" · warm-up":"")+'</span><button type="button" data-remove="'+i+':'+j+'" aria-label="Undo set">↶</button></div>').join("")+
   '</div>');
 });
 host.innerHTML=sections.length?sections.join(""):'<p class="muted">Nothing logged yet. Pick any exercise, enter your first actual set, then tap Log set. Your workout saves locally as you go.</p>';
 host.querySelectorAll("[data-remove]").forEach(btn=>btn.addEventListener("click",()=>{
  const [i,j]=btn.getAttribute("data-remove").split(":").map(Number);
  cutphaseFlowUndo(i,j);
 }));
 const count=$f("flowSetCount");if(count)count.textContent=sections.length+" movements · "+(w?.ex||[]).reduce((n,e)=>n+(e.data||[]).filter(validSet).length,0)+" sets logged";
}
function constructPanel(){
 const gym=$f("gymLogCard");if(!gym||$f("flowPanel"))return;
 const row=gym.querySelector(":scope > .row");
 if(row){
  const btn=document.createElement("button");btn.id="flowToggle";btn.type="button";btn.className="flowToggle";
  btn.addEventListener("click",()=>setFreestyle(!gym.classList.contains("freestyleMode")));
  row.appendChild(btn);
 }
 const p=document.createElement("div");p.id="flowPanel";p.className="flowPanel";
 p.innerHTML='<div class="flowTop"><div><strong>⚡ FAST WORKOUT LOG</strong><p class="muted">Choose your own exercises. One tap records each set.</p></div><span class="flowTag">FREESTYLE</span></div>'+
  '<div class="flowChallenge" id="flowChallenge"></div>'+
  '<div class="flowInput"><label>Movement<input id="flowExercise" type="text" list="flowExerciseHints" autocomplete="off" placeholder="e.g. Lat pulldown" maxlength="90"></label><datalist id="flowExerciseHints"></datalist></div>'+
  '<div id="flowSuggestions" class="flowSuggestions"></div>'+
  '<div class="flowValues"><label>Load (kg)<input id="flowWeight" type="number" inputmode="decimal" step="any" placeholder="BW / 0"></label><label>Reps<input id="flowReps" type="number" inputmode="numeric" min="1" step="1" placeholder="15"></label><label>RIR <small>optional</small><input id="flowRir" type="number" inputmode="numeric" min="0" max="10" placeholder="—"></label></div>'+
  '<div class="flowAux"><label><input type="checkbox" id="flowPair"> Superset with previous movement</label><label><input type="checkbox" id="flowWarm"> Warm-up</label><span id="flowSelected" class="muted"></span></div>'+
  '<button class="flowLogButton" type="button" onclick="cutphaseFlowLog()">✓ Log completed set</button>'+
  '<div class="flowMiniActions"><button type="button" onclick="cutphaseFlowUsePrevious()">↻ Same movement again</button><button type="button" onclick="document.getElementById(&quot;flowExercise&quot;).value=&quot;&quot;;document.getElementById(&quot;flowWeight&quot;).value=&quot;&quot;;document.getElementById(&quot;flowReps&quot;).value=&quot;&quot;;document.getElementById(&quot;flowRir&quot;).value=&quot;&quot;;document.getElementById(&quot;flowExercise&quot;).focus()">＋ Different movement</button></div>'+
  '<div class="flowLogHead"><h3>Actual workout</h3><span id="flowSetCount" class="muted"></span></div><div id="flowLog"></div>'+
  '<p class="flowFoot">All sets remain editable in the original Plan view. Saved history is untouched. Use Save workout below when finished.</p>';
 gym.querySelector("#sets").before(p);
 $f("flowExercise").addEventListener("change",()=>{const name=$f("flowExercise").value.trim();if(name)selectMovement(name)});
 $f("flowExercise").addEventListener("keydown",e=>{if(e.key==="Enter"){e.preventDefault();$f("flowWeight").focus()}});
 $f("flowReps").addEventListener("keydown",e=>{if(e.key==="Enter"){e.preventDefault();logExercise()}});
}
function setFreestyle(on){
 const gym=$f("gymLogCard");if(!gym)return;
 gym.classList.toggle("freestyleMode",!!on);document.body.classList.toggle("cutphaseFreestyle",!!on);
 const btn=$f("flowToggle");if(btn){btn.textContent=on?"Show full programme":"⚡ Fast / freestyle log";btn.setAttribute("aria-pressed",String(!!on))}
 localStorage.setItem("cutphase-flow-v29",on?"yes":"no");
 if(on){const challenge=$f("flowChallenge");if(challenge)challenge.textContent=dayChallenges[today()]||"Build your workout.";roster();renderFlowLog()}else{renderSets();renderPlanCount()}
}
let rememberedDay="";
const oldInit=init;
init=function(){oldInit();if(rememberedDay!==today()){lastMovement="";rememberedDay=today()}constructPanel();setFreestyle(localStorage.getItem("cutphase-flow-v29")!=="no")};
const oldSaveSession=saveSession;
saveSession=function(){
 const active=work();oldSaveSession();
 if(!active?.freestyleUsed||!active.sessionId)return;
 const record=S.history.find(x=>x.sessionId===active.sessionId);if(record){record.freestyleUsed=true;save()}
};
const oldFormatReport=formatReport;
formatReport=function(record){
 const draft=!record?.date&&record?.day===today()&&work()?.freestyleUsed;
 const freestyle=!!record?.freestyleUsed||!!draft;
 if(!freestyle)return oldFormatReport(record);
 const cleaned={...record,ex:(record.ex||[]).filter(e=>(e.data||[]).some(validSet)||e.quick?.comment)};
 const report=oldFormatReport(cleaned);
 return report.split("\n").map(line=>line.includes("[optional extra]")&&line.includes(" | target ")?line.replace(/ \| target [^\n]*\[optional extra\]/," | freestyle movement"):line).join("\n");
};
const style=document.createElement("style");
style.textContent=".flowToggle{min-height:46px;padding:9px 13px;border:2px solid #248c69;border-radius:12px;color:#116144;background:#e7f8ef;font-size:13px}.flowPanel{display:none;padding:4px 0 10px}.freestyleMode #flowPanel{display:block}.freestyleMode #sets,.freestyleMode .gymTools,.freestyleMode #addExerciseBtn,.freestyleMode #addExercisePicker{display:none!important}body.cutphaseFreestyle .sceneBand,body.cutphaseFreestyle .missionPlanCard{display:none!important}.flowTop{display:flex;align-items:center;justify-content:space-between;gap:9px;margin:12px 0 9px}.flowTop strong{font-size:19px;color:#105c41}.flowTop .muted{margin:3px 0}.flowTag{font-size:10px;font-weight:950;color:#116342;background:#d9f6e5;border-radius:7px;padding:7px}.flowChallenge{padding:11px;background:#eaf5ff;color:#24537a;border-left:4px solid #4299b4;border-radius:9px;line-height:1.45;font-size:13px;margin:9px 0 14px}.flowInput label{font-size:13px;font-weight:800;color:#31546b}.flowInput input{display:block;width:100%;min-height:54px;font-size:18px;font-weight:750;margin-top:5px}.flowSuggestions{display:flex;gap:6px;flex-wrap:nowrap;overflow-x:auto;margin:9px 0 13px}.flowChip{flex:0 0 auto;min-height:39px;font-size:12px;padding:7px 10px;border:1px solid #bad6c6;background:#f2fcf6;color:#235b41}.flowValues{display:grid;grid-template-columns:1fr 1fr .85fr;gap:8px;margin-bottom:11px}.flowValues label{font-size:12px;font-weight:800;color:#325a4b}.flowValues small{font-weight:600}.flowValues input{display:block;width:100%;min-width:0;min-height:51px;font-size:20px;font-weight:800;margin-top:6px;padding:7px;background:#f8fffa}.flowAux{display:flex;align-items:center;justify-content:space-between;gap:9px;margin:7px 0 12px;font-size:12px}.flowAux label{display:flex;gap:5px;align-items:center;min-width:115px;color:#255543;font-weight:700}.flowAux input{width:19px;height:19px}.flowAux .muted{font-size:11px;flex:1;text-align:right}.flowLogButton{background:#117b59;color:white;border:0;width:100%;min-height:62px;font-size:19px;box-shadow:0 4px 0 #0b553c}.flowMiniActions{display:grid;grid-template-columns:1fr 1fr;gap:8px;margin:10px 0 15px}.flowMiniActions button{font-size:12px;min-height:46px;padding:6px;border-color:#c7dfd4}.flowLogHead{display:flex;align-items:center;justify-content:space-between;margin:16px 0 9px;border-top:1px solid #d5e6df;padding-top:13px}.flowLogHead h3{margin:0;font-size:16px}.flowEntry{border:1px solid #d5e8df;border-radius:10px;margin:9px 0;overflow:hidden}.flowEntryHead{display:flex;justify-content:space-between;align-items:center;background:#e8f7ef;padding:9px;color:#195c42}.flowEntryHead b{font-size:14px}.flowEntryHead small{font-size:11px}.flowEntryRow{display:flex;justify-content:space-between;align-items:center;gap:7px;padding:7px 10px;border-top:1px solid #e9f0ec;font-size:13px}.flowEntryRow button{min-height:32px;padding:4px 10px;font-size:16px;border:0;color:#9b342c}.flowPairBadge{padding:4px 9px;font-size:11px;color:#476b80}.flowFoot{font-size:12px;color:#687b7a;line-height:1.5}@media(max-width:390px){.flowTop strong{font-size:16px}.flowValues{gap:5px}.flowValues input{font-size:17px;padding:6px 4px}.flowAux{display:block}.flowAux .muted{display:block;text-align:left;margin-top:5px}}";
document.head.appendChild(style);
init();
})();