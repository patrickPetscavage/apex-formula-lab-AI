type Point={x:number;y:number;z:number;ds?:number};
const curveCache=new WeakMap<readonly Point[],{h:number[];second:Record<'x'|'y'|'z',number[]>}>();
function tridiagonal(a:number[],b:number[],c:number[],r:number[]){const n=b.length,v=Array(n),out=Array(n);let pivot=b[0];out[0]=r[0]/pivot;for(let i=1;i<n;i++){v[i]=c[i-1]/pivot;pivot=b[i]-a[i]*v[i];out[i]=(r[i]-a[i]*out[i-1])/pivot;}for(let i=n-2;i>=0;i--)out[i]-=v[i+1]*out[i+1];return out;}
/** Periodic, non-uniform C2 cubic interpolation of the render path. Cached
 * coefficients never modify the source path or numerical simulation results. */
export function renderCurve(path:readonly Point[],i:number,u:number){
 let curve=curveCache.get(path);const n=path.length;
 if(!curve){const h=path.map((p,j)=>p.ds??Math.hypot(path[(j+1)%n].x-p.x,path[(j+1)%n].y-p.y,path[(j+1)%n].z-p.z)),a=h.map((_,j)=>h[(j+n-1)%n]),b=h.map((v,j)=>2*(v+a[j])),c=h.slice(),gamma=-b[0],alpha=h[n-1],beta=alpha,diag=b.slice();diag[0]-=gamma;diag[n-1]-=alpha*beta/gamma;const correction=Array(n).fill(0);correction[0]=gamma;correction[n-1]=alpha;const z=tridiagonal(a,diag,c,correction),second={} as Record<'x'|'y'|'z',number[]>;
 for(const key of ['x','y','z'] as const){const rhs=path.map((p,j)=>6*((path[(j+1)%n][key]-p[key])/h[j]-(p[key]-path[(j+n-1)%n][key])/a[j])),x=tridiagonal(a,diag,c,rhs),factor=(x[0]+beta*x[n-1]/gamma)/(1+z[0]+beta*z[n-1]/gamma);second[key]=x.map((v,j)=>v-factor*z[j]);}curve={h,second};curveCache.set(path,curve);}
 const j=(i+1)%n,h=curve.h[i],A=1-u,B=u;
 const axis=(key:'x'|'y'|'z')=>{const a=path[i][key],b=path[j][key],m=curve.second[key][i],v=curve.second[key][j];return {value:A*a+B*b+((A**3-A)*m+(B**3-B)*v)*h*h/6,d:(b-a)/h+((-3*A*A+1)*m+(3*B*B-1)*v)*h/6,dd:A*m+B*v};};
 const x=axis('x'),y=axis('y'),z=axis('z'),horizontal=Math.hypot(x.d,z.d),heading=Math.atan2(x.d,z.d),pitch=Math.atan2(y.d,horizontal),curvature=horizontal>1e-9?(z.d*x.dd-x.d*z.dd)/horizontal**3:0;
 return {x:x.value,y:y.value,z:z.value,heading,pitch,curvature};
}
/** Automatic cameras are sampled from the current pose, without history-dependent
 * lerp state. Explicit seeks/car switches are immediate and reproducible.
 * Trackside is a continuous lateral tracking view, not a fixed broadcast camera. */
export function replayCamera(p:{x:number;y:number;z:number;heading:number;pitch:number},mode:string){
 const cp=Math.cos(p.pitch),dx=Math.sin(p.heading)*cp,dy=Math.sin(p.pitch),dz=Math.cos(p.heading)*cp;
 const onboard=mode==='onboard',side=mode==='trackside';
 const behind=onboard?-.15:-11,height=onboard?.76:3.4,look=onboard?35:3;
 return {position:side?[p.x+Math.cos(p.heading)*26,p.y+3.5,p.z-Math.sin(p.heading)*26]:[p.x+dx*behind,p.y+dy*behind+height,p.z+dz*behind],target:side?[p.x,p.y+.7,p.z]:[p.x+dx*look,p.y+dy*look+.7,p.z+dz*look]};
}
