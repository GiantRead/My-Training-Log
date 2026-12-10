import {mkdir,rm,cp} from "node:fs/promises";
await rm("dist",{recursive:true,force:true});
await mkdir("dist",{recursive:true});
for(const path of ["index.html","manifest.webmanifest","sw.js","cutphase-ux-v28.js","cutphase-clean-v30.js","cutphase-clean-v30.css","cutphase-tuesday-v31.js","cutphase-thursday-v34.js","assets"]){
 await cp(path,"dist/"+path,{recursive:true});
}
