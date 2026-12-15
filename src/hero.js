const canvas=document.querySelector('canvas'), ctx=canvas.getContext('2d');
const compact=matchMedia('(max-width:760px),(max-aspect-ratio:1/1)');
const reduced=matchMedia('(prefers-reduced-motion:reduce)');
// Sample once into a staggered grid. Each record stores position, depth and ink radius.
function sample(img,n){
 const c=document.createElement('canvas'),g=c.getContext('2d',{willReadFrequently:true});
 c.width=n;c.height=Math.round(n*img.height/img.width);
 g.fillStyle='white';g.fillRect(0,0,n,c.height);g.drawImage(img,0,0,n,c.height);
 const pixels=g.getImageData(0,0,n,c.height).data, dots=[];
 for(let j=0;j<c.height;j++) for(let i=0;i<n;i++){
   const k=(j*n+i)*4;
   const ink=1-(.299*pixels[k]+.587*pixels[k+1]+.114*pixels[k+2])/255;
   const x=(i+.5*(j%2))/n-.5,y=(j-c.height/2)/n;

   if(ink<.026)continue;
   const relief=-.48*y+.085*ink;
   dots.push([x,y,relief,Math.min(.69,.65*Math.pow(ink,.44))/n]);
 }
 return dots;
}
let w,h,sets,frame=0,px=0,py=0,tx=0,ty=0,mx=-999,my=-999;
function room(cx,cy,r,s){
 const line=(a,b)=>{ctx.moveTo(...a);ctx.lineTo(...b)};
 const corner=(x,y,t)=>[cx+x*r*(1-.46*t)-px*r*.16*t,cy+y*s*(1-.46*t)-py*s*.16*t];
 ctx.lineWidth=.8;ctx.strokeStyle='#25262273';ctx.beginPath();
 for(const k of [-1,1]){
   for(const t of [0,1]){
     line(corner(-1,k,t),corner(1,k,t));line(corner(k,-1,t),corner(k,1,t));
   }
   for(const j of [-1,1])line(corner(k,j,0),corner(k,j,1));
 }
 ctx.stroke();ctx.strokeStyle='#25262230';ctx.beginPath();
 for(let i=-3;i<=3;i++){
   line(corner(i/4,1,0),corner(i/4,1,1));
   line(corner(i/4,-1,0),corner(i/4,-1,1));
 }
 for(const t of [.19,.37,.52,.65,.76,.85,.93]){
   for(const k of [-1,1])line(corner(-1,k,t),corner(1,k,t));
 }
 ctx.stroke();
 ctx.fillStyle='#262723';
 for(const k of [-1,1])for(const j of [-1,1]){
   const [x,y]=corner(k,j,0);ctx.fillRect(x-1.6,y-1.6,3.2,3.2);
 }
}
// Rasterize dots into one transparent layer. Cache coverage by radius and subpixel center.
const layer=document.createElement('canvas'),brush=layer.getContext('2d');
let pixels;
const stamps=new Map();
function stamp(radius,fx,fy){
 const key=radius*16+fx*4+fy;
 if(stamps.has(key))return stamps.get(key);
 const r=radius/8,m=Math.ceil(r+1),list=[];
 for(let y=-m;y<=m;y++)for(let x=-m;x<=m;x++){
   const alpha=Math.min(1,r+.5-Math.hypot(x-fx/4,y-fy/4));
   if(alpha>0)list.push(x+y*layer.width,Math.round(255*alpha));
 }
 stamps.set(key,list);
 return list;
}
let previous,started=0,active=false,hitBox;
function draw(){
 const age=performance.now()-started;
 const t=reduced.matches?1:Math.min(1,age/640);
 const blend=t*t*(3-2*t);
 if(t===1)previous=null;
 const pulse=current===1&&!reduced.matches&&age<2800;
 active=!!previous||pulse;
 const mobile=compact.matches;
 const cx=w*.5,cy=h*(mobile ? (h<450?.58:.56) : .5);
 const r=mobile?Math.min(w*.459,h*.39):Math.min(w*.184,h*.52);
 const s=mobile?Math.min(h*(h<450?.175:.21),r*.94):Math.min(h*.41,r*1.16);
 const size=Math.min(r,s*1.22);
 room(cx,cy,r,s);
 hitBox={cx,cy,r,s};
 ctx.save();ctx.translate(cx+px*r*.12,cy+s*.72+py*s*.04);ctx.scale(size*.78,s*.09);
 const shade=ctx.createRadialGradient(0,0,0,0,0,1);
 shade.addColorStop(0,'#14141332');shade.addColorStop(1,'#14141300');
 ctx.fillStyle=shade;ctx.fillRect(-1,-1,2,2);ctx.restore();
 // Keep the cats outside the monochrome canvas, including in dark mode.
 if(pet){
   pet.style.width=size*1.2+'px';
   pet.style.left=cx+px*size*.09+'px';
   pet.style.top=cy+size*(py*.06-.05)+'px';
   pet.style.transform='translate(-50%,-50%) perspective(900px) rotateY('+px*14+'deg) rotateX('+(-py*10)+'deg) rotate(-5deg)';
   pet.hidden=false;
   return;
 }
 const ink=new Uint32Array(pixels.data.buffer);
 ink.fill(0);
 const yaw=px*.48,pitch=py*.35,ca=Math.cos(yaw),sa=Math.sin(yaw),cb=Math.cos(pitch),sb=Math.sin(pitch);
 const range=Math.min(92,size*.44);
 const dx=0,dy=-.04,width=1,depth=.13,angle=-.075;
   const co=Math.cos(angle),si=Math.sin(angle),scale=width*size;
   const ox=cx+size*(dx+px*depth),oy=cy+size*(dy+py*depth);
   const pixel=canvas.width/w;
   const dots=sets[mobile?1:0],old=previous?.[mobile?1:0];
   const count=Math.max(dots.length,old?.length||0);
   for(let j=0;j<count;j++){
     const k=Math.floor(j*dots.length/count);
     let [x,y,z,rad]=dots[k];
     if(pulse)y*=1+.12*Math.sin(x*23+age*.009)*Math.sin(Math.PI*age/2800);
     if(old){
       const q=Math.floor(j*old.length/count),a=old[q];
       const spread=.1*4*blend*(1-blend);
       x=a[0]+(x-a[0])*blend+spread*Math.sin(57*j);
       y=a[1]+(y-a[1])*blend+spread*Math.cos(113*j);
       z=a[2]+(z-a[2])*blend;
       const initial=j&&q===Math.floor((j-1)*old.length/count)?0:a[3];
       if(j&&k===Math.floor((j-1)*dots.length/count))rad=0;
       rad=initial+(rad-initial)*blend;
       if(rad<.0002)continue;
     }
     const u=x*co-y*si,v=y*co+x*si;
     const d=z*ca-u*sa,zoom=scale/(1-(d*cb+v*sb)*.38);
     let a=ox+(u*ca+z*sa)*zoom,b=oy+(v*cb-d*sb)*zoom;
     const ax=a-mx,ay=b-my,dist=ax*ax+ay*ay;
     if(dist<range*range){
       const push=.63*(1-dist/(range*range))**2;
       a+=ax*push;b+=ay*push;
     }
     const X=Math.round(a*pixel*4),Y=Math.round(b*pixel*4);
     const base=(X>>2)+(Y>>2)*layer.width;
     const dot=stamp(Math.round(rad*zoom*pixel*8),X&3,Y&3);
     for(let k=0;k<dot.length;k+=2){
       const pos=base+dot[k],alpha=dot[k+1];
       if(alpha>(ink[pos]>>>24))ink[pos]=(alpha<<24)|0x0f1110;
     }
   }
 brush.putImageData(pixels,0,0);ctx.drawImage(layer,0,0,w,h);
}
function render(){
 frame=0;
 if(!canvas.clientWidth || !pixels)return;
 px+=(tx-px)*.16;py+=(ty-py)*.16;
 ctx.clearRect(0,0,w,h);draw();
 if(active||Math.abs(tx-px)+Math.abs(ty-py)>.001)request();
}
function request(){if((sets||pet)&&!frame)frame=requestAnimationFrame(render)}
function reset(){
 px=py=tx=ty=0;mx=my=-999;
 const ratio=Math.min(2,devicePixelRatio||1);
 if(!canvas.clientWidth||!canvas.clientHeight)return;
 w=canvas.clientWidth;h=canvas.clientHeight;
 canvas.width=Math.round(w*ratio);canvas.height=Math.round(h*ratio);
 layer.width=canvas.width;layer.height=canvas.height;stamps.clear();
 pixels=brush.createImageData(layer.width,layer.height);
 ctx.setTransform(ratio,0,0,ratio,0,0);request();
}
window.addEventListener('pointermove',e=>{
 if(!canvas.clientWidth||reduced.matches||compact.matches||e.pointerType==='touch')return;
 const rect=canvas.getBoundingClientRect();
 if(rect.bottom<0)return;
 mx=e.clientX-rect.left;my=e.clientY-rect.top;
 tx=Math.tanh(3*(mx/w-.5));ty=Math.tanh(3*(my/h-.5));request();
},{passive:true});
document.documentElement.addEventListener('pointerleave',()=>{tx=ty=0;mx=my=-999;request()});
new ResizeObserver(reset).observe(canvas);
reduced.addEventListener('change',reset);
compact.addEventListener('change',reset);

const choices = [...document.querySelectorAll('.switch button')];
const project = document.querySelector('#spotlight');
let pet=null;
let current = 0, requested = 0;
async function select(i) {
  requested = i;
  const button = choices[i];
  let source;
  if (button.dataset.img) {
    source = new Image();
    source.src = button.dataset.img;
    await source.decode();
  } else {
    source = document.createElement('canvas');
    source.width = 600; source.height = 320;
    const g = source.getContext('2d');
    for (let x=12;x<600;x+=12) {
      const y=10+Math.abs(Math.sin(x*.035)*Math.cos(x*.011))*136;
      g.fillRect(x,160-y,7,2*y);
    }
  }
  if(requested!==i)return;
  pet?.remove();
  pet=null;
  previous=sets;
  current=i;
  if(button.dataset.href==='/projects/pet-diary/'){
    previous=sets=null;
    pet=source;
    pet.hidden=true;
    pet.className='pet-original';
    pet.alt='闹闹和福福的宠物日记';
    canvas.after(pet);
  }else{
  const scale=1.72;
  sets=[150,110].map(n=>sample(source,n).map(dot=>dot.map(v=>v*scale)));
  }
  started=performance.now();
  project.href=button.dataset.href;
  project.textContent=button.dataset.title+' ↗';
  canvas.setAttribute('aria-label',pet?'展示背景':button.dataset.title+' 点阵图');
  choices.forEach((b,j)=>b.setAttribute('aria-pressed',String(i===j)));
  document.querySelector('.fallback').hidden=true;
  reset();
}
choices.forEach((b,i)=>b.onclick=()=>select(i));
document.querySelector('.switch').hidden=false;
select(0);

function hits(e){
 if(!hitBox)return false;
 const {cx,cy,r,s}=hitBox,rect=canvas.getBoundingClientRect();
 return Math.abs(e.clientX-rect.left-cx)<r&&Math.abs(e.clientY-rect.top-cy)<s;
}
let touch,swiped=false;
canvas.style.touchAction='pan-y pinch-zoom';
canvas.onpointermove=e=>canvas.style.cursor=hits(e)?'pointer':'';
canvas.onpointerdown=e=>{touch=[e.clientX,e.clientY];swiped=false};
canvas.onpointercancel=()=>touch=null;
canvas.onpointerup=e=>{
 if(!touch)return;
 const dx=e.clientX-touch[0],dy=e.clientY-touch[1];
 touch=null;
 if(Math.abs(dx)>42&&Math.abs(dx)>Math.abs(dy)*1.5){
 swiped=true;select((current+(dx<0?1:-1)+choices.length)%choices.length);
 }
};
canvas.onclick=e=>{if(!swiped&&hits(e))project.click()};
