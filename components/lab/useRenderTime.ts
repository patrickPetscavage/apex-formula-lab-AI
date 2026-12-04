'use client';
import {useEffect,useState} from 'react';
/** Only the lightweight replay view ticks at display cadence; charts and tables
 * retain the throttled UI clock. Uses the same absolute time as 3D replay. */
export function useRenderTime(getTime:()=>number){
 const [time,setTime]=useState(getTime);
 useEffect(()=>{let id=0;const tick=()=>{setTime(getTime());id=requestAnimationFrame(tick);};tick();return()=>cancelAnimationFrame(id);},[getTime]);return time;
}
