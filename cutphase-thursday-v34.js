/* Cut Phase v34: Thursday's 8-minute shoulder EMOM uses the existing timer.
   No new modes, duplicate logging or changes to other weekdays. */
(function(){
"use strict";
const thursday=()=>D[S.day]?.[0]==="Thursday";
const priorInterval=interval;
interval=function(config){
 priorInterval(config);
 const card=document.getElementById("intervalCard");
 if(!card)return;
 if(!thursday()||config?.[0]!=="emom"){
  delete card.dataset.thursdayEmom;
  return;
 }
 card.dataset.thursdayEmom="true";
 const heading=card.querySelector("h3"),description=card.querySelector("#idesc");
 if(heading)heading.textContent="8-MINUTE SHOULDER EMOM";
 if(description)description.textContent="Minutes 1, 3, 5, 7: lateral raises × 12–15 (~14 kg/hand). Minutes 2, 4, 6, 8: close-grip push-ups × 10–15 + fast feet × 15 seconds.";
};
const priorRender=renderI;
renderI=function(){
 priorRender();
 if(!thursday()||icfg?.[0]!=="emom"||intervalStartAt===null||elapsed>=icfg[1]*60)return;
 const status=document.getElementById("istatus");
 if(!status)return;
 const minute=Math.floor(elapsed/60)+1;
 status.textContent="MIN "+minute+" / 8 · "+(minute%2?"LATERAL RAISES":"PUSH-UPS + FAST FEET");
};
const css=document.createElement("style");
css.textContent='#intervalCard[data-thursday-emom="true"]{border-top:3px solid #168c68}#intervalCard[data-thursday-emom="true"] #idesc{font-size:13px;line-height:1.5}';
document.head.appendChild(css);
init();
})();