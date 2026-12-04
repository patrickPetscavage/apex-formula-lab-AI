import fs from 'node:fs';
import {simulate,sampleLap} from '../lib/sim/physics';
import {sampleMotion,angleDelta} from '../lib/sim/motion';
import {DEFAULT_SETUP} from '../lib/sim/setup';
const lap=simulate(DEFAULT_SETUP);let positionDirectionJump=0,steeringSlopeJump=0;
for(let i=1;i<lap.path.length-1;i++){const t=lap.time[i],e=1e-4,a=sampleMotion(lap,t-e),b=sampleMotion(lap,t),c=sampleMotion(lap,t+e);positionDirectionJump=Math.max(positionDirectionJump,Math.abs(angleDelta(Math.atan2(b.x-a.x,b.z-a.z),Math.atan2(c.x-b.x,c.z-b.z))));steeringSlopeJump=Math.max(steeringSlopeJump,Math.abs((c.steer-b.steer)/e-(b.steer-a.steer)/e));}
const start=performance.now();for(let i=0;i<100000;i++)sampleMotion(lap,i/100000*lap.lapTime);
const result={lapTime:lap.lapTime,positionDirectionJumpRadians:positionDirectionJump,steeringSlopeJumpRadiansPerSecond:steeringSlopeJump,samplingMicroseconds:(performance.now()-start)/100};console.log(result);fs.writeFileSync('docs/verification/final-motion/'+(process.env.MOTION_PHASE??'after')+'-numerical.json',JSON.stringify(result,null,2));