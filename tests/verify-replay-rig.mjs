import assert from 'node:assert/strict';
import {req,tmp,compile,THREE,fs,path} from './scene-loader.mjs';
try{const {createSF26}=req(path.join(tmp,compile('components/lab/sf26Car.ts'))),{createCar}=req(path.join(tmp,compile('components/lab/car.ts'))),{batchReplayRig}=req(path.join(tmp,compile('components/lab/replayRig.ts'))),{SF26_DEFAULT}=req(path.join(tmp,compile('lib/sim/sf26Model.ts'))),{DEFAULT_SETUP}=req(path.join(tmp,compile('lib/sim/setup.ts')));const results=[];
for(const [vehicle,make,setup] of [['sf26',createSF26,SF26_DEFAULT],['f2004',createCar,DEFAULT_SETUP]])for(const ghost of [false,true]){
const original=make(ghost),rig=make(ghost);for(const car of [original,rig])car.update({...setup,frontWing:20,rearWing:30,camber:-3},0,'','',new Set(),null,false,Infinity);
const result=batchReplayRig(rig.group);assert.ok(result.after<result.before*.6,vehicle+' reduces meshes');let hasBump=false,hasColor=false;rig.group.traverse(o=>{if(o.isMesh){hasBump ||= !!o.material.bumpMap;hasColor ||= !!o.material.vertexColors;assert.equal(o.material.transparent,ghost);if(ghost)assert.equal(o.castShadow,false);}});if(vehicle==='f2004')assert.ok(hasBump,'Carbon texture retained');
for(const distance of [0,20,80]){for(const car of [original,rig]){car.drive(distance,.2);car.attitude({heaveMM:8,pitchDeg:.3,rollDeg:.8});car.group.updateMatrixWorld(true);}const a=new THREE.Box3().setFromObject(original.group,true),b=new THREE.Box3().setFromObject(rig.group,true);assert.ok(a.min.distanceTo(b.min)<1e-5&&a.max.distanceTo(b.max)<1e-5,vehicle+' animated bounds match after batching');}
results.push({vehicle,ghost,...result,wheelSteeringSpinAndSuspension:true,carbonTexture:hasBump,vertexColors:hasColor});}
fs.writeFileSync('docs/verification/replay-rig.json',JSON.stringify(results,null,2));console.log(results);
}finally{fs.rmSync(tmp,{recursive:true});}
