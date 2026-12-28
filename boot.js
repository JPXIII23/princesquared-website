// Runs the scene in its box. Shows the still picture until the first frame is ready, and stops drawing off screen.
export async function boot(o){
  const {canvas:cv,box,tick,pad}=o;
  let THREE,sc;try{[THREE,sc]=await Promise.all([import('./three.min.js'),import('./scene.js'),document.fonts.load('900 90px Archivo').catch(()=>0),document.fonts.load('750 90px Archivo').catch(()=>0)])}catch{return null}
  let R;try{R=new THREE.WebGLRenderer({canvas:cv,antialias:true,powerPreference:'high-performance'})}catch{return null}
  const tex=k=>{const [a,b]=sc.sizes[k],c=document.createElement('canvas');c.width=a;c.height=b;sc.draw(k,c.getContext('2d'),a,b,'Archivo');const t=new THREE.CanvasTexture(c);t.colorSpace=THREE.SRGBColorSpace;t.anisotropy=8;return t};
  const s=sc.stormScene(THREE,tex);let on=true,run=0,clock=0,prev=0,dpr=Math.min(window.devicePixelRatio||1,2.5),slow=0;
  const fit=()=>{const w=cv.clientWidth,h=cv.clientHeight;if(!w||!h)return;R.setPixelRatio(dpr);R.setSize(w,h,false);s.size(w,h,...pad(w))};
  const frame=now=>{run=0;if(!on||document.hidden)return;const d=Math.min(.05,(now-prev)/1000||.016);prev=now;clock+=d;
    if(d>.028){if(++slow>24&&dpr>1.25){dpr=Math.max(1.25,dpr-.5);slow=0;fit()}}else slow=Math.max(0,slow-1);
    s.update(clock);R.render(s.scene,s.cam);tick(s.beat);box.classList.add('live');run=requestAnimationFrame(frame)};
  const go=()=>{if(!run&&on&&!document.hidden){prev=performance.now();run=requestAnimationFrame(frame)}};
  fit();new ResizeObserver(fit).observe(cv);new IntersectionObserver(e=>{on=e[0].isIntersecting;go()}).observe(box);document.addEventListener('visibilitychange',go);
  let x0=null;box.addEventListener('pointermove',e=>{const b=box.getBoundingClientRect();s.point((e.clientX-b.left)/b.width*2-1,-((e.clientY-b.top)/b.height*2-1));if(x0!==null){s.drag((e.clientX-x0)/b.width*3);x0=e.clientX}});
  box.addEventListener('pointerdown',e=>x0=e.clientX);for(const n of ['pointerup','pointercancel','pointerleave'])box.addEventListener(n,()=>x0=null);
  go();return s;
}
