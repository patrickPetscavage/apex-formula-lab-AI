import {createRoot,type Root} from 'react-dom/client';
import {lazy,Suspense,useEffect,useState} from 'react';
import '../app/globals.css';
import '../app/research.css';
import '../app/atlas.css';
import '../app/workflow.css';
import '../app/model-lab.css';
const Home=lazy(()=>import('../app/page'));
const RaceLab=lazy(()=>import('../components/lab/RaceLab'));
const CircuitAtlas=lazy(()=>import('../components/lab/CircuitAtlas'));
const ModelLab=lazy(()=>import('../components/lab/ModelLab'));
function PagesApp(){
 const [route,setRoute]=useState(location.hash);
 useEffect(()=>{const navigate=()=>{setRoute(location.hash);window.scrollTo(0,0);};window.addEventListener('hashchange',navigate);return()=>window.removeEventListener('hashchange',navigate);},[]);
 return <Suspense fallback={<p style={{padding:32}}>Loading workspace…</p>}>{route==='#model-lab'?<ModelLab/>:route==='#circuits'?<CircuitAtlas/>:route==='#history'?<RaceLab key="history" mode="history"/>:route==='#predictions'?<RaceLab key="predictions" mode="predictions"/>:<Home/>}</Suspense>;
}
// Vite may re-evaluate this entry after dependency optimization. Reuse its root.
const container=document.getElementById('root')! as HTMLElement&{__apexRoot?:Root};
const root=container.__apexRoot??(container.__apexRoot=createRoot(container));
root.render(<PagesApp/>);

