/* Cut Phase v31 — Tuesday functional circuit uses the existing interval clock
   and the same +1 / undo round interaction as Friday. One workout log, no modes. */
(function(){
"use strict";
const IS_TUESDAY=()=>D[S.day]?.[0]==="Tuesday";
const $c=id=>document.getElementById(id);
const circuit=()=>S.work?.Tuesday?.ex?.find(e=>e.name==="Functional circuit");
const roundsFrom=e=>{
 const r=(e?.data||[]).find(s=>Number(s?.r)>0);
 return Math.max(0,Math.min(99,Math.floor(Number(r?.r)||0)));
};
const rounds=()=>roundsFrom(circuit());
let lastTuesdayTap=0;
function setTuesdayRounds(next){
 const exercise=circuit();
 if(!exercise)return;
 const count=Math.max(0,Math.min(99,Math.floor(next)));
 exercise.data||=[];
 const row=exercise.data[0]||{w:"",r:"",rir:"",done:false};
 row.w="";row.r=count?String(count):"";row.rir="";row.done=count>0;
 exercise.data[0]=row;
 const q=quick(exercise);
 if(count>=3){
  if(!q.done){q.done=true;q.tuesdayCounterAutoDone=true;}
 }else if(q.tuesdayCounterAutoDone){
  q.done=false;q.tuesdayCounterAutoDone=false;
 }
 save();
 renderRoundCounter();
 renderPlanCount();
 refreshTuesdayExercise();
}
function refreshTuesdayExercise(){
 if(!IS_TUESDAY())return;
 const e=circuit(),card=[...document.querySelectorAll("#sets .exerciseCard")].find(c=>c.querySelector(".exTitle")?.textContent==="Functional circuit");
 if(!card||!e)return;
 card.classList.add("tuesdayCircuitManaged");
 card.classList.toggle("isDone",!!quick(e).done);
 const mark=card.querySelector(".markDone");
 if(mark){mark.textContent=quick(e).done?"✓ Done":"Mark done";mark.classList.toggle("primary",!!quick(e).done);mark.setAttribute("aria-pressed",String(!!quick(e).done))}
 const progress=card.querySelector(".exerciseProgress");
 if(progress){progress.hidden=false;progress.textContent=rounds()+" / 3 complete rounds"+(rounds()>3?" · bonus rounds: "+(rounds()-3):"");}
 let note=card.querySelector(".tuesdayCounterHint");
 if(!note){note=document.createElement("p");note.className="tuesdayCounterHint";card.querySelector(".exerciseHeader")?.after(note);}
 if(note)note.textContent="Use the big +1 round counter above. Your sets are recorded automatically.";
}
const oldRenderSets=renderSets;
renderSets=function(){oldRenderSets();refreshTuesdayExercise()};
const oldAddRound=addAmrapRound;
addAmrapRound=function(){
 if(!IS_TUESDAY())return oldAddRound();
 if(Date.now()-lastTuesdayTap<250)return;
 lastTuesdayTap=Date.now();
 setTuesdayRounds(rounds()+1);
 const button=$c("roundTap");button?.classList.add("roundPop");setTimeout(()=>button?.classList.remove("roundPop"),200);
 navigator.vibrate?.(18);
};
const oldUndoRound=undoAmrapRound;
undoAmrapRound=function(){
 if(!IS_TUESDAY())return oldUndoRound();
 if(rounds()>0)setTuesdayRounds(rounds()-1);
};
const oldClearRound=clearAmrapRounds;
clearAmrapRounds=function(){
 if(!IS_TUESDAY())return oldClearRound();
 if(!rounds())return;
 if(!confirm("Clear Tuesday's round count? This does not delete saved History."))return;
 setTuesdayRounds(0);
};
const oldCounter=renderRoundCounter;
renderRoundCounter=function(){
 if(!IS_TUESDAY())return oldCounter();
 const n=rounds();
 if($c("roundCount"))$c("roundCount").textContent=n;
 const undo=$c("undoRoundBtn");if(undo)undo.disabled=n===0;
 const button=$c("roundTap");
 if(button){
  button.setAttribute("aria-label","Add one completed Tuesday functional circuit round");
  const small=button.querySelector("small");
  if(small)small.textContent=n>=3?n+" rounds · 3 targeted":"Target 3 rounds · tap once per full round";
 }
};
const oldInterval=interval;
interval=function(config){
 const card=$c("intervalCard"),run=$c("runCard");
 if(!IS_TUESDAY()){
  if(card)delete card.dataset.circuit;
  if(card&&run&&run.previousElementSibling!==card)run.before(card);
  return oldInterval(config);
 }
 oldInterval(["amrap",12]);
 if(!card)return;
 if(run)run.after(card); // Tuesday circuit follows the run, before the weights log.
 card.dataset.circuit="tuesday";
 const title=card.querySelector("h3");
 if(title)title.textContent="12-MINUTE FUNCTIONAL CIRCUIT";
 const recipe=card.querySelector(".circuitRecipe");
 if(recipe){
  recipe.setAttribute("aria-label","Tuesday functional circuit sequence");
  recipe.innerHTML='<div class="recipeHeading">ONE ROUND · FOLLOW TODAY’S PLAN</div>'+
   '<p class="tuesdayRecipeText">'+escapeHtml(D[1][2][1][1])+'</p>'+
   '<div class="recipeFoot">Tap +1 only after a full round. Three rounds complete the prescribed circuit; you can keep going if time and form permit.</div>';
 }
 const aux=card.querySelector(".roundAux");
 if(aux){
  const undo=aux.querySelector("#undoRoundBtn");if(undo)undo.textContent="↶ Undo round";
  const clear=[...aux.querySelectorAll("button")].find(b=>b.textContent.includes("Clear tally"));
  if(clear)clear.textContent="Clear rounds";
 }
 const notes=card.querySelector('label[for="amrapNotes"]');if(notes)notes.remove();
 const description=card.querySelector("#idesc");
 if(description)description.textContent="12-minute countdown · 3 rounds prescribed · only complete rounds count.";
 card.querySelectorAll(".amrapClockPane .timerEyebrow").forEach(x=>x.textContent="TIME REMAINING");
 renderRoundCounter();
 refreshTuesdayExercise();
};
const oldReport=formatReport;
formatReport=function(record){
 const report=oldReport(record);
 if(record?.day!=="Tuesday")return report;
 const exercise=(record.ex||[]).find(e=>e.name==="Functional circuit");
 const n=roundsFrom(exercise);
 if(!n)return report;
 const comment=String(exercise?.quick?.comment||exercise?.comment||"").trim();
 const replacement="Functional circuit | "+n+" complete round"+(n===1?"":"s")+" (3 prescribed)"+
  (comment?"\n  Circuit comments: "+comment:"");
 return report.replace(/^Functional circuit \| target[^\n]*(?:\n  [^\n]*)*/m,replacement);
};
const style=document.createElement("style");
style.textContent=`
 #intervalCard[data-circuit="tuesday"]{border-top:4px solid #178565}
 #intervalCard[data-circuit="tuesday"] .circuitRecipe{background:#effaf3;border-color:#9bcdb0}
 #intervalCard[data-circuit="tuesday"] .recipeHeading{color:#236c4f}
 #intervalCard[data-circuit="tuesday"] .recipeFoot{color:#346d52}
 #intervalCard[data-circuit="tuesday"] .tuesdayRecipeText{font-size:13px;line-height:1.45;color:#305648;margin:7px 0}
 #intervalCard[data-circuit="tuesday"] .roundTap{background:linear-gradient(140deg,#1a9872,#096747);border-color:#1b815b;box-shadow:0 6px 0 #0c5139}
 #intervalCard[data-circuit="tuesday"] .roundTap:active{box-shadow:0 3px 0 #0c5139}
 #gymLogCard .tuesdayCircuitManaged .fastLog,#gymLogCard .tuesdayCircuitManaged .markDone{display:none}
 #gymLogCard .tuesdayCircuitManaged .exerciseHeader{grid-template-columns:1fr}
 #gymLogCard .tuesdayCircuitManaged .tuesdayCounterHint{font-size:11px;color:#427b61;margin:6px 0}
 `;
document.head.appendChild(style);
init();
})();