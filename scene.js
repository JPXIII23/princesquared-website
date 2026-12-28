// The storm: loose pages settle into a stack, a red line reads it, and the two pages that disagree come forward.
export const T={gather:2.6,scan:4.0,out:4.75,lease:6.15,mark:7.05,stick:7.65};
export function stormScene(THREE,tex){
  const BG=0x0c0d12,N=300,scene=new THREE.Scene();scene.background=new THREE.Color(BG);scene.fog=new THREE.Fog(BG,10,24);
  const cam=new THREE.PerspectiveCamera(40,1,.1,100);
  scene.add(new THREE.HemisphereLight(0xe6ebff,0x1a1420,.7));
  const key=new THREE.SpotLight(0xffffff,520,44,.8,.7,2);key.position.set(-5,10,9);scene.add(key,key.target);
  const glow=new THREE.PointLight(0xff2338,0,9,2);scene.add(glow);
  const g=new THREE.PlaneGeometry(1,1.32,4,5),p=g.attributes.position;for(let i=0;i<p.count;i++)p.setZ(i,Math.sin(p.getY(i)*2.6)*.09+Math.cos(p.getX(i)*3)*.05);g.computeVertexNormals();
  const sets=['page0','page1','page2'].map(k=>{const m=new THREE.InstancedMesh(g,new THREE.MeshStandardMaterial({map:tex(k),roughness:.8,side:THREE.DoubleSide}),N/3);m.frustumCulled=false;scene.add(m);return m});
  let seed=7;const rnd=()=>(seed=(seed*16807)%2147483647)/2147483647;
  const P=[...Array(N)].map((_,i)=>({a:rnd()*6.283,h:rnd(),r:1.1+Math.pow(rnd(),.8)*4.2,v:.55+rnd()*.7,x:rnd()*6.28,y:rnd()*6.28,z:rnd()*6.28,s:.5+rnd()*.5,d:rnd()*.34,i}));
  // the two pages that matter
  const pg=new THREE.PlaneGeometry(1.9,2.5,10,12),pp=pg.attributes.position;for(let i=0;i<pp.count;i++)pp.setZ(i,Math.sin(pp.getY(i)*1.5)*.025);pg.computeVertexNormals();
  const flat=(w,h,m,left)=>{const q=new THREE.PlaneGeometry(w,h);if(left)q.translate(w/2,0,0);return new THREE.Mesh(q,m)};
  const basic=o=>new THREE.MeshBasicMaterial({transparent:true,fog:false,...o});
  const sheet=k=>{const o=new THREE.Group(),m=new THREE.Mesh(pg,new THREE.MeshBasicMaterial({map:tex(k),side:THREE.DoubleSide,fog:false}));o.add(m);const mark=flat(1.9,.27,basic({color:0xff2338,opacity:.34,depthWrite:false}),true);mark.position.set(-.95,-.1,.045);mark.renderOrder=2;o.add(mark);scene.add(o);return {o,m,mark}};
  const A=sheet('listing'),B=sheet('lease');
  const strike=flat(1.36,.085,basic({color:0xff2338}),true);strike.position.set(-.68,-.59,.06);strike.rotation.z=-.05;strike.renderOrder=3;A.o.add(strike);
  const stick=flat(1.14,1.14,basic({map:tex('stick'),depthWrite:false}));stick.renderOrder=4;B.o.add(stick);
  const line=new THREE.Mesh(new THREE.BoxGeometry(2.3,.035,2.9),basic({color:0xff3a4c,opacity:.95}));scene.add(line);
  const halo=flat(9,9,basic({map:tex('halo'),depthWrite:false,blending:THREE.AdditiveBlending}));scene.add(halo);
  const M=new THREE.Matrix4(),Q=new THREE.Quaternion(),Q2=new THREE.Quaternion(),E=new THREE.Euler(),V=new THREE.Vector3(),W=new THREE.Vector3(),S=new THREE.Vector3(),RED=new THREE.Color(0xff2338),WHITE=new THREE.Color(0xffffff);
  const cl=x=>Math.min(1,Math.max(0,x)),ez=x=>{x=cl(x);return x*x*x*(x*(x*6-15)+10)},mix=(a,b,u)=>a+(b-a)*u;
  let t0=0,last=0,swirl=0,vel=2.6,px=0,py=0,mx=0,my=0,sF=1.7,s1=2,t=0,off=0,ox=0;
  const lo=-1.45,hi=.35,slot=n=>lo+n*(hi-lo);
  // where a page that matters is at time t: storm, stack, pulled out, alone in the middle, in its final place
  function place(o,n,side,a0){
    const u=ez((t-T.gather)/1.5),a=a0+swirl*.9;
    V.set(Math.cos(a)*2.3,Math.sin(swirl*.7+a0)*1.5,Math.sin(a)*1.9+1.6);E.set(.4*Math.sin(swirl*1.3+a0),.7*Math.sin(swirl*.9),.5*Math.sin(swirl*1.1+a0));Q.setFromEuler(E);let s=.62;
    const hit=T.scan+.75*(1-n),pop=ez((t-hit)/.3);
    W.set(.1*side+side*.95*pop,slot(n),.12);E.set(-Math.PI/2,0,.04*side);Q2.setFromEuler(E);V.lerp(W,u);V.y+=Math.sin(u*Math.PI)*.6;Q.slerp(Q2,u);s=mix(s,.98,u);
    const w=ez((t-T.out)/.95);W.set(0,.02,side<0?2:1.7);E.set(0,0,side<0?-.02:.03);Q2.setFromEuler(E);V.lerp(W,w);V.y+=Math.sin(w*Math.PI)*(side<0?.9:-.1);Q.slerp(Q2,w);s=mix(s,side<0?s1:s1*.94,w);
    const f=ez((t-T.lease)/.85),fl=Math.sin(last*1.1+side)*.035*f;W.set(side*sF*.985,fl,side<0?2:2.05);E.set(my*.05,-side*.07+mx*.09,-side*.022);Q2.setFromEuler(E);V.lerp(W,f);Q.slerp(Q2,f);s=mix(s,sF,f);
    o.o.position.copy(V);o.o.quaternion.copy(Q);o.o.scale.setScalar(s);o.m.material.color.copy(RED).lerp(WHITE,ez((t-T.out-.1)/.55));
    return pop;
  }
  function update(time){
    const dt=Math.min(.05,Math.max(0,time-last));last=time;t=time-t0;mx+=(px-mx)*.06;my+=(py-my)*.06;
    vel+=(1-vel)*Math.min(1,dt*1.6);swirl+=dt*vel*(t<T.gather?1:.35);
    const sink=ez((t-T.out-.1)/1.3)*8;
    if(sink<7.99)for(const q of P){const u=ez(((t-T.gather)/1.45-q.d)/(1-.34)),a=q.a+swirl*q.v*(3.4/(q.r+1.1)),y=((q.h+swirl*.035*q.v)%1)*9.4-4.7,r=q.r*(1+.36*(y+4.7)/9.4);
      V.set(Math.cos(a)*r,y,Math.sin(a)*r*.8-1.2);E.set(q.x+swirl*q.v*1.5,q.y+swirl*q.v*1.1,q.z+swirl*.5);Q.setFromEuler(E);
      const n=q.i/N;W.set(Math.sin(q.i*7.3)*.05,slot(n)-sink,Math.cos(q.i*3.1)*.05);E.set(-Math.PI/2,0,Math.sin(q.i*12.9)*.05);Q2.setFromEuler(E);
      V.lerp(W,u);V.y+=Math.sin(u*Math.PI)*.7;Q.slerp(Q2,u);S.setScalar(q.s*(1-u)+1.75*u);S.z*=1-.97*u;M.compose(V,Q,S);sets[q.i%3].setMatrixAt((q.i/3)|0,M)}
    sets.forEach(m=>{m.visible=sink<7.99;m.instanceMatrix.needsUpdate=true});
    const pa=place(A,.94,-1,.4);place(B,.42,1,3.4);
    // the red line reads the stack from top to bottom
    const sc=(t-T.scan)/.8;line.visible=sc>-.15&&sc<1.05;line.position.y=slot(1-cl(sc))+.03;line.material.opacity=.95*cl((sc+.15)*8)*cl((1.05-sc)*8);
    // same row, two different rents
    const m1=ez((t-T.mark)/.3),m2=ez((t-T.mark-.24)/.3);A.mark.scale.x=Math.max(.001,m1);B.mark.scale.x=Math.max(.001,m2);A.mark.visible=m1>0;B.mark.visible=m2>0;
    const h=cl((t-T.stick)/.22),b=t-T.stick-.22,hit=b>0?Math.exp(-b*9)*Math.sin(b*34):0;
    stick.visible=h>0;stick.scale.setScalar(mix(2.4,1,h*h)*(1+hit*.05));stick.position.set(.22,-.84,mix(1.3,.07,h*h));stick.material.opacity=cl(h*3);stick.rotation.z=mix(.4,-.1,h);B.o.position.y-=hit*.09;B.o.rotation.z-=hit*.02;
    const st=ez((t-T.stick-.2)/.28);strike.visible=st>0;strike.scale.x=Math.max(.001,st);
    const f=ez((t-T.lease)/.85);
    halo.position.set(t<T.out?0:sF*.985*f,t<T.out?line.position.y:-.4,t<T.out?-1.6:1.2);halo.material.opacity=line.visible?.5*line.material.opacity:.62*ez((t-T.stick)/.4);
    glow.position.set(0,line.position.y,2.4);glow.intensity=line.visible?30*line.material.opacity:0;
    const up=ez((t-T.gather)/1.5)*(1-ez((t-T.out)/1.0));
    cam.position.set(mx*.35,mix(.4,4.1,up)*(1-ez((t-T.out)/1))+.0+my*.2,mix(12,7.4,up));cam.position.y+=off;cam.position.x+=ox;cam.lookAt(ox,-.6*up+off,0);key.target.position.set(0,-.5,0);
  }
  function size(w,h,pad=0,left=0){const a=(w-left)/h;const low=pad?34:0;off=(pad-low)/2/h*7.3;ox=-left/2/h*7.3;cam.aspect=w/h;cam.updateProjectionMatrix();sF=Math.min(1.72*a,2.42);s1=Math.min(2.3*a,2.42);const room=(h-pad-low)/h;sF=Math.min(sF,2.5*room);s1=Math.min(s1,2.5*room)}
  return {scene,cam,update,size,replay(){t0=last;vel=5},now(){if(t<T.gather)t0=last-T.gather},end(){t0=last-60},point(x,y){px=x;py=y},drag(d){if(t<T.gather)vel=Math.max(-7,Math.min(7,vel+d*5))},get beat(){return t<T.out+.45?0:t<T.stick+.1?1:2}};
}
export function draw(k,x,W,H,F){
  const r=(a,b,w,h,c)=>{x.fillStyle=c;x.fillRect(a*W,b*H,w*W,h*H)},ink='#0c0d12';
  const say=(s,a,b,px,al='left',c=ink,wt=750)=>{x.fillStyle=c;x.font=`${wt} ${px*W/760}px ${F}`;x.textAlign=al;x.textBaseline='middle';x.fillText(s,a*W,b*H)};
  if(k.startsWith('page')){const i=+k[4];r(0,0,1,1,['#fbfbfd','#eef0f6','#f7f3ea'][i]);r(.1,.08,.44,.05,'#23242c');for(let n=0;n<13;n++)r(.1,.2+n*.054,[.78,.7,.8,.55,.74,.8,.4,.77,.68,.8,.6,.73,.3][(n+i*4)%13],.017,'#a9acb9');if(i==1)for(let n=0;n<4;n++)r(.1+n*.2,.5,.17,.2,['#d5d8e4','#c3c8d9'][n%2]);if(i==2)r(.62,.08,.26,.08,'#c9ccd8')}
  if(k=='listing'){r(0,0,1,1,'#fff');r(.07,.045,.86,.23,'#d9deec');r(.07,.235,.86,.04,'#9aa1b5');r(.2,.115,.6,.13,'#fff');r(.17,.09,.66,.03,ink);for(let n=0;n<6;n++)r(.2+n*.1,.12,.1,.03,n%2?'#fff':'#ff2338');r(.25,.17,.2,.075,'#8f98b3');r(.5,.17,.09,.075,ink);r(.64,.17,.11,.075,'#8f98b3');
    say('Listing',.07,.335,100,'left',ink,850);say('Price',.07,.44,82);say('$3.2M',.93,.44,82,'right');say('Rent',.07,.541,82);say('$256,000',.93,.541,82,'right');say('8%',.5,.738,280,'center',ink,900);say('return',.5,.915,70,'center','#6d7183')}
  if(k=='lease'){r(0,0,1,1,'#fff');say('Lease',.07,.095,100,'left',ink,850);for(let n=0;n<7;n++)r(.07,.18+n*.04,[.86,.8,.86,.62,.84,.86,.78,.86,.44][n],.014,'#c3c6d2');say('Rent',.07,.541,82);say('$188,800',.93,.541,82,'right');for(let n=0;n<5;n++)r(.07,.65+n*.04,[.86,.82,.86,.78,.5][n],.014,'#c3c6d2');r(.07,.935,.5,.006,ink);x.strokeStyle='#3a4fa8';x.lineWidth=W*.009;x.beginPath();x.moveTo(W*.1,H*.92);x.bezierCurveTo(W*.18,H*.84,W*.2,H*.97,W*.27,H*.89);x.bezierCurveTo(W*.33,H*.85,W*.33,H*.96,W*.5,H*.9);x.stroke()}
  if(k=='stick'){x.clearRect(0,0,W,H);x.fillStyle='#ff2338';x.beginPath();x.arc(W/2,H/2,W*.485,0,7);x.fill();x.lineWidth=W*.012;x.strokeStyle='rgba(255,255,255,.55)';x.beginPath();x.arc(W/2,H/2,W*.45,0,7);x.stroke();say('5.9%',.5,.46,226,'center','#fff',900);say('real return',.5,.7,92,'center','#fff',750)}
  if(k=='halo'){const g=x.createRadialGradient(W/2,H/2,0,W/2,H/2,W/2);g.addColorStop(0,'rgba(255,35,56,.8)');g.addColorStop(.35,'rgba(255,35,56,.26)');g.addColorStop(1,'rgba(255,35,56,0)');x.clearRect(0,0,W,H);x.fillStyle=g;x.fillRect(0,0,W,H)}
}
export const sizes={page0:[256,338],page1:[256,338],page2:[256,338],listing:[912,1200],lease:[912,1200],stick:[640,640],halo:[256,256]};
