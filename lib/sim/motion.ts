import {renderCurve} from './renderMotion';
import {sampleLap,type Lap} from './physics';
export const WHEELBASE=3.05;
export const angleDelta=(a:number,b:number)=>Math.atan2(Math.sin(b-a),Math.cos(b-a));
// Render interpolation is separate from the solver and is sampled at absolute time.
export function sampleMotion(lap:Lap,time:number){
 const s=sampleLap(lap,time),pose=renderCurve(lap.path,s.i,s.u);
 return {...s,...pose,steer:Math.atan((lap.dimensions?.wheelbase??WHEELBASE)*pose.curvature)};
}
export type PlaybackClock={time:number;wall:number;rate:number;playing:boolean;duration:number};
export function clockTime(c:PlaybackClock,now:number){return Math.max(0,Math.min(c.duration,c.time+(c.playing?Math.max(0,now-c.wall)*c.rate/1000:0)));}
export function changeClock(c:PlaybackClock,now:number,change:Partial<PlaybackClock>){Object.assign(c,{time:clockTime(c,now),wall:now},change);return clockTime(c,now);}
