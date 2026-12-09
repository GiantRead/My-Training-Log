/* Cut Phase v30: one workout log, no modes, existing data preserved. */
(function(){
"use strict";
const E=id=>document.getElementById(id);
const current=()=>S.work?.[D[S.day][0]];
const esc=x=>escapeHtml(String(x??""));
const valid=r=>r&&String(r.r??"").trim()!==""&&Number(r.r)>0;
const logged=e=>(e?.data||[]).filter(valid);
const working=e=>logged(e).filter(s=>!s.warmup);
const key=x=>String(x??"").trim().toLowerCase();
function historical(e){
 for(const h of S.history||[]){
  if(h.day!==D[S.day][0]||(current()?.sessionId&&h.sessionId===current().sessionId))continue;
  const old=(h.ex||[]).find(x=>key(actualExerciseName(x))===key(actualExerciseName(e))||key(x.name)===key(e.name));
  const a=logged(old);
  if(a.length){const s=a[a.length-1];return (String(s.w??"").trim()?s.w+" kg":"BW")+" × "+s.r}
 }return "";
}
function state(card,e){
 if(!card||!e)return;
 const count=working(e).length,all=logged(e).length,done=!!quick(e).done;
 const p=card.querySelector(".exerciseProgress");
 if(p){p.hidden=!all&&!done;p.textContent=all?count+" working sets"+(all>count?" · "+(all-count)+" warm-up":"")+(done?" · complete":""):done?"✓ Done":""}
 card.classList.toggle("isDone",done);
 const mark=card.querySelector(".markDone");
 if(mark){mark.textContent=done?"✓ Done":"Mark done";mark.classList.toggle("primary",done);mark.setAttribute("aria-pressed",String(done))}
 const undo=card.querySelector(".cleanUndo");if(undo)undo.hidden=!all;
 const log=card.querySelector(".quickSetButton");if(log)log.textContent="✓ Log set"+(count?" · "+count+"/"+e.n:"");
}
function undo(i){
 const e=current()?.ex?.[i];if(!e)return;
 let pos=-1;for(let j=e.data.length-1;j>=0;j--)if(valid(e.data[j])){pos=j;break}
 if(pos<0)return;
 e.data.splice(pos,1);
 if(e.quick?.autoCompleted&&working(e).length<e.n){e.quick.done=false;e.quick.autoCompleted=false}
 save();renderSets();
 E("exercise-"+i)?.scrollIntoView({behavior:"smooth",block:"nearest"});
 toast("Last set removed");
}
window.cutphaseUndoSet=undo;
function cardCleanup(card){
 const match=/^exercise-(\d+)$/.exec(card.id||"");if(!match)return;
 const i=Number(match[1]),e=current()?.ex?.[i];if(!e)return;
 const previous=card.querySelector(".exercisePrevious");
 if(previous){const value=historical(e);previous.textContent=value?"Last time: "+value:"";previous.hidden=!value}
 const rx=card.querySelector(".exercisePrescription");
 if(rx&&e.optional)rx.textContent="Added exercise · log the sets you do";
 const fast=card.querySelector(".fastLog");
 if(fast){
  const fields=fast.querySelectorAll(".fastLogFields label");
  const w=fast.querySelector('[data-fast="w"]'),r=fast.querySelector('[data-fast="r"]');
  if(w){w.placeholder="BW";w.setAttribute("aria-label","Weight in kg")}
  if(r){r.placeholder="Reps";r.setAttribute("aria-label",e.unit==="rounds"?"Rounds":e.unit==="minutes"?"Minutes":"Reps")}
  if(fields[1]){const label=fields[1].firstChild;if(label&&label.nodeType===3)label.textContent=e.unit==="rounds"?"Rounds":e.unit==="minutes"?"Minutes":"Reps";}
  if(e.unit==="rounds"){if(fields[0])fields[0].hidden=true;fast.classList.add("cleanRounds")}
  const button=fast.querySelector(".quickSetButton");
  if(button&&!card.querySelector(".cleanLogActions")){
   const row=document.createElement("div");row.className="cleanLogActions";
   button.before(row);row.appendChild(button);
   const undoButton=document.createElement("button");undoButton.type="button";undoButton.className="cleanUndo";
   undoButton.textContent="Undo";undoButton.addEventListener("click",()=>undo(i));row.appendChild(undoButton);
  }
 }
 if(!card.querySelector(".cleanAdvanced")){
  const more=document.createElement("details");more.className="cleanAdvanced";
  const summary=document.createElement("summary");summary.textContent="Notes / edit sets";
  more.appendChild(summary);
  const oldNotes=card.querySelector(":scope > .exerciseMore");
  const note=oldNotes?.querySelector("textarea");
  if(note){
   note.placeholder="Optional notes";
   note.setAttribute("aria-label","Exercise notes");
   note.rows=2;
   more.appendChild(note);
  }
  oldNotes?.remove();
  const oldEdit=card.querySelector(":scope > .setEntryDetails");
  if(oldEdit){
   const title=oldEdit.querySelector(":scope > summary");
   if(title)title.textContent="Edit sets";
   more.appendChild(oldEdit);
  }
  card.querySelector(":scope > .exerciseSwap")?.remove();
  card.querySelector(":scope > .plannedLoad")?.remove();
  card.appendChild(more);
 }
 state(card,e);
}
function tidyCards(){
 const gym=E("gymLogCard");if(!gym)return;
 focusModeEnabled=false;gym.classList.remove("focusMode");
 const title=gym.querySelector(":scope > .row h3");if(title)title.textContent="Workout";
 const description=gym.querySelector(":scope > .row .muted");if(description)description.hidden=true;
 for(const card of gym.querySelectorAll("#sets .exerciseCard"))cardCleanup(card);
}
const oldRenderSets=renderSets;
renderSets=function(){oldRenderSets();tidyCards()};
const oldLog=window.cutphaseLogSet;
window.cutphaseLogSet=function(i){
 const previous=logged(current()?.ex?.[i]).length;
 if(typeof oldLog!=="function")return;
 oldLog(i);
 const e=current()?.ex?.[i];if(!e||logged(e).length<=previous)return;
 if(e.n>0&&working(e).length>=e.n&&!quick(e).done){
  quick(e).done=true;quick(e).autoCompleted=true;save();renderPlanCount();
 }
 state(E("exercise-"+i),e);
};
const oldMark=markExercise;
markExercise=function(i,button){
 const e=current()?.ex?.[i];if(e?.quick)e.quick.autoCompleted=false;
 oldMark(i,button);state(E("exercise-"+i),e);
};
jumpToExercise=function(v){
 if(v==="")return;
 const card=E("exercise-"+v);if(!card)return;
 const parent=card.closest(".legacyGroup,.amrapLogDetails");if(parent&&parent.tagName==="DETAILS")parent.open=true;
 card.scrollIntoView({behavior:"smooth",block:"center"});
 if(E("exerciseJump"))E("exerciseJump").value="";
};
function suggestionList(){
 const m=new Map();
 for(const x of current()?.ex||[])if(x.name)m.set(key(actualExerciseName(x)),actualExerciseName(x));
 for(const h of (S.history||[]).slice(0,25))for(const x of h.ex||[]){
  const n=actualExerciseName(x);if(n&&(x.data||[]).some(valid)&&!m.has(key(n)))m.set(key(n),n);
 }
 for(const choices of Object.values(BONUS_OPTIONS||{}))for(const x of choices){
  if(x.name&&!m.has(key(x.name)))m.set(key(x.name),x.name);
 }
 return [...m.values()].slice(0,100);
}
function installSimpleAdd(){
 const trigger=E("addExerciseBtn");if(!trigger||E("cleanAdd"))return;
 trigger.textContent="+ Add exercise";trigger.removeAttribute("onclick");
 const panel=document.createElement("div");panel.id="cleanAdd";panel.hidden=true;
 panel.innerHTML='<label for="cleanAddName">Exercise name</label><div class="cleanAddRow"><input id="cleanAddName" type="text" maxlength="90" list="cleanAddSuggestions" autocomplete="off" placeholder="e.g. Lat pulldown"><button type="button" id="cleanAddConfirm">Add</button></div><datalist id="cleanAddSuggestions"></datalist>';
 const tools=E("gymLogCard")?.querySelector(".gymTools");
 if(tools){tools.appendChild(trigger);tools.after(panel)}else trigger.after(panel);
 const input=E("cleanAddName");
 trigger.addEventListener("click",()=>{
  panel.hidden=!panel.hidden;
  if(!panel.hidden){E("cleanAddSuggestions").innerHTML=suggestionList().map(n=>'<option value="'+esc(n)+'"></option>').join("");input.focus()}
 });
 function add(){
  const name=input.value.trim().replace(/\s+/g," ").slice(0,90);
  if(!name){toast("Enter an exercise");input.focus();return}
  const w=current();if(!w)return;
  const already=w.ex.findIndex(x=>key(actualExerciseName(x))===key(name)||key(x.name)===key(name));
  if(already>=0){panel.hidden=true;input.value="";jumpToExercise(String(already));toast("Already in this workout");return}
  const x=freshExercise([name,3,8,12,""]);
  x.optional=true;x.data=[];x.loadHint="";
  w.ex.push(x);save();
  panel.hidden=true;input.value="";
  renderSets();
  const card=E("exercise-"+w.ex.indexOf(x));
  card?.scrollIntoView({behavior:"smooth",block:"center"});
  card?.querySelector('[data-fast="w"]')?.focus();
  toast(name+" added");
 }
 E("cleanAddConfirm").addEventListener("click",add);
 input.addEventListener("keydown",event=>{if(event.key==="Enter"){event.preventDefault();add()}});
}
function tidyRun(){
 const card=E("runCard"),grid=card?.querySelector(".runGrid");if(!grid||E("cleanRunMore"))return;
 const details=document.createElement("details");details.id="cleanRunMore";details.className="cleanRunMore";
 const summary=document.createElement("summary");summary.textContent="Walking, terrain & recovery · optional";
 details.appendChild(summary);
 const wrap=document.createElement("div");wrap.className="runGrid";details.appendChild(wrap);
 for(const id of ["runWalkDistance","runWalkDuration","runTotalDistance","runTarget","runTerrain","runRecovery"]){
  const item=E(id)?.closest("label");if(item)wrap.appendChild(item);
 }
 const trends=document.createElement("details");trends.className="cleanRunMore";
 trends.innerHTML="<summary>Previous runs</summary>";
 const chart=E("runProgress");if(chart)trends.appendChild(chart);
 grid.after(details);details.after(trends);
}
function tidyLayout(){
 if(E("planDetails"))E("planDetails").hidden=false;
 const notes=E("notes");if(notes){notes.rows=3;notes.placeholder="How did it feel? Supersets, substitutions, interruptions…"}
 const toggle=E("focusToggle");if(toggle)toggle.hidden=true;
 const nav=E("focusNav");if(nav)nav.hidden=true;
 installSimpleAdd();tidyRun();
 const addPanel=E("cleanAdd");if(addPanel)addPanel.hidden=true;
 const addInput=E("cleanAddName");if(addInput)addInput.value="";
}
const oldInit=init;
init=function(){oldInit();tidyLayout();tidyCards()};
const oldReport=formatReport;
formatReport=function(rec){
 if(!rec)return oldReport(rec);
 const hasInfo=!!(String(rec.notes||"").trim()||String(rec.effort||"").trim()||Number(rec.amrapRounds)>0||
   Number(rec.run?.distance)>0||Number(rec.run?.walkDistance)>0||
   (rec.ex||[]).some(e=>logged(e).length||e.quick?.done||e.quick?.comment||e.comment));
 if(!hasInfo)return oldReport(rec);
 const adjusted={...rec,ex:(rec.ex||[]).filter(e=>logged(e).length||e.quick?.done||e.quick?.comment||e.comment)};
 return oldReport(adjusted);
};
init();
})();