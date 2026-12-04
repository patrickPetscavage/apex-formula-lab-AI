import assert from 'node:assert/strict';
import fs from 'node:fs';
import {sampleMotion,angleDelta,clockTime} from '../lib/sim/motion';
import {replayCamera} from '../lib/sim/renderMotion';
import {selectCircuit} from '../lib/sim/trajectory';
import {optimizeLine} from '../lib/sim/optimizer';
import {simulate,sampleLap} from '../lib/sim/physics';
import {DEFAULT_SETUP} from '../lib/sim/setup';
import {CIRCUITS,referenceTrack} from '../lib/sim/track';
import {atlasTrack,validateAtlas} from '../lib/circuitAtlas';
import {segmentDistance} from '../lib/trackGeometry';
import {historicalPosition,type HistoricalTrace} from '../lib/fastf1';
const manifest=JSON.parse(fs.readFileSync('public/data/atlas-2026/index.json','utf8'));
const sources=[...CIRCUITS.map(c=>({id:c.id,path:referenceTrack(c.id)})),...manifest.circuits.map((c:any)=>({id:'atlas:'+c.id,path:atlasTrack(validateAtlas(JSON.parse(fs.readFileSync('public/data/atlas-2026/'+c.id+'.json','utf8'))))}))];
const report=[];
for(const c of CIRCUITS){selectCircuit(c.id);const lap=optimizeLine(DEFAULT_SETUP,'render-optimized');sources.push({id:c.id+' optimized',path:lap.path,lap,road:referenceTrack(c.id)} as any);}
for(const item of sources){const {id,path}=item,road=(item as any).road??path,lap=(item as any).lap??simulate(DEFAULT_SETUP,path,'render-check',undefined,3.05,path);lap.referencePath=road;const snapshot=JSON.stringify(lap);let minMargin=Infinity,maxDeviation=0,maxVerticalDeviation=0,maxHeadingJump=0,maxSteerJump=0;
for(let i=0;i<path.length;i++)for(const u of [0,.25,.5,.75]){const t=lap.time[i]+(lap.time[i+1]-lap.time[i])*u,p=sampleMotion(lap,t),raw=sampleLap(lap,t);assert.equal(p.s,raw.s);assert.equal(p.speed,raw.speed);maxVerticalDeviation=Math.max(maxVerticalDeviation,Math.abs(p.y-raw.y));maxDeviation=Math.max(maxDeviation,Math.hypot(p.x-raw.x,p.y-raw.y,p.z-raw.z));const f={x:Math.sin(p.heading),z:Math.cos(p.heading)};
for(const longitudinal of [-2.72,2.72])for(const lateral of [-.96,.96]){const corner={x:p.x+f.x*longitudinal-f.z*lateral,z:p.z+f.z*longitudinal+f.x*lateral};const near=[-4,-3,-2,-1,0,1,2,3,4].map(d=>{const a=road[(i+d+road.length)%road.length],b=road[(i+d+1+road.length)%road.length],dx=b.x-a.x,dz=b.z-a.z,side=(corner.x-a.x)*(-dz)+(corner.z-a.z)*dx;return {distance:segmentDistance(corner,a,b),width:side<0?Math.min(a.left,b.left):Math.min(a.right,b.right)};}).sort((a,b)=>a.distance-b.distance)[0];minMargin=Math.min(minMargin,near.width-near.distance);assert.ok(minMargin>0,id+' footprint '+i+' '+minMargin);}
if(!u){const a=sampleMotion(lap,t? t-1e-7:lap.lapTime-1e-7),b=sampleMotion(lap,t+1e-7);maxHeadingJump=Math.max(maxHeadingJump,Math.abs(angleDelta(a.heading,b.heading)));maxSteerJump=Math.max(maxSteerJump,Math.abs(a.steer-b.steer));}}
assert.ok(maxHeadingJump<1e-4&&maxSteerJump<1e-4,id+' seam/knot');assert.ok(maxDeviation<1,id+' render deviation '+maxDeviation);assert.equal(JSON.stringify(lap),snapshot);
for(const rate of [.5,1,4,16,64])for(const hz of [30,60,144]){const clock={time:0,wall:0,rate,playing:true,duration:lap.lapTime};for(let f=0;f<90;f++){const now=f/hz*1000+(f>40?120:0);sampleMotion(lap,clockTime(clock,now));}const p=sampleMotion(lap,clockTime(clock,2100)),q=sampleMotion(lap,Math.min(lap.lapTime,2.1*rate));assert.deepEqual(p,q);for(const mode of ['chase','onboard','trackside'])assert.deepEqual(replayCamera(p,mode),replayCamera(q,mode));}
report.push({id,minFootprintMarginMetres:minMargin,maxRenderDeviationMetres:maxDeviation,maxVerticalDeviationMetres:maxVerticalDeviation,maxHeadingJump,maxSteerJump});}
const trace={positions:[{t:0,x:0,y:0},{t:.5,x:1,y:1},{t:1,x:null,y:null},{t:1.5,x:3,y:3},{t:2,x:4,y:4},{t:5,x:6,y:6}]} as HistoricalTrace;
assert.equal(historicalPosition(trace,.75),null);assert.equal(historicalPosition(trace,1.25),null);assert.equal(historicalPosition(trace,3),null);assert.deepEqual(historicalPosition(trace,1.75),{x:3.5,y:3.5});
fs.writeFileSync('docs/verification/final-motion/continuity.json',JSON.stringify(report,null,2));console.log({circuits:report.length,minFootprintMargin:Math.min(...report.map(r=>r.minFootprintMarginMetres)),maxDeviation:Math.max(...report.map(r=>r.maxRenderDeviationMetres)),checks:'full footprint, all knots/seams, 30/60/144 Hz, drops, 0.5–64x, cameras, immutable results, explicit/long telemetry gaps'});
