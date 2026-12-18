// Screen inputs share one horizontal camera basis before reaching world simulation.
export function cameraMotion(right,forward,fx,fz){
 const h=Math.hypot(fx,fz);
 if(h<1e-5){fx=0;fz=-1;}else{fx/=h;fz/=h;}
 const scale=Math.max(1,Math.hypot(right,forward));
 return {dx:(fx*forward-fz*right)/scale,dz:(fz*forward+fx*right)/scale};
}
