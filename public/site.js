/* An uploaded picture: a full https address (Firebase Storage) or an artifact upload id. */
window.blobURL=id=>{id=id||'';if(/^https:\/\//.test(id))return id;
 if(id.startsWith('fbimg:'))return "data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 4 3'%3E%3C!--"+id+"--%3E%3C/svg%3E";
 return '/_blob/'+encodeURIComponent(id);};
/* On Firebase, uploaded pictures are kept in the free database (collection "img"). Swap each placeholder for its picture. */
if(window.FB){const cache={},fill=img=>{const m=/fbimg:([A-Za-z0-9]+)/.exec(img.getAttribute('src')||'');if(!m)return;const id=m[1];
 (cache[id]=cache[id]||FB.fs.doc('img/'+id).get().then(d=>d.exists?d.data().data:'')).then(u=>{if(u&&(img.getAttribute('src')||'').includes('fbimg:'+id))img.src=u;});};
 const scan=root=>{if(root.querySelectorAll)root.querySelectorAll('img[src*="fbimg"]').forEach(fill);if(root.tagName==='IMG')fill(root);};
 new MutationObserver(ms=>ms.forEach(m=>{m.addedNodes.forEach(scan);if(m.type==='attributes')fill(m.target);})).observe(document.documentElement,{childList:true,subtree:true,attributes:true,attributeFilter:['src']});
 document.addEventListener('DOMContentLoaded',()=>scan(document));}
{
const A=window.ANIMALS||{};
const svg=k=>k==='tort'?A.tort:`<svg viewBox="-30 -56 60 84" aria-hidden="true">${A[k]}</svg>`;
const ratio=k=>k==='tort'?0.7:1.4;
const reduce=matchMedia('(prefers-reduced-motion: reduce)').matches;
const names={bear:'bear',bunny:'bunny',cat:'kitten',chick:'chick',guinea:'guinea pig',tort:'tortoise',hamster:'hamster'};

/* light / dark button in the top bar, remembered in this browser */
{
 const root=document.documentElement;
 try{const t=localStorage.getItem('arg-theme');if(t)root.dataset.theme=t}catch(e){}
 const top=document.querySelector('.top')||document.querySelector('.bar');
 if(top){
  const b=document.createElement('button');b.type='button';b.className='themebtn';
  const dark=()=>root.dataset.theme?root.dataset.theme==='dark':matchMedia('(prefers-color-scheme: dark)').matches;
  const label=()=>b.setAttribute('aria-label',dark()?'Switch to light mode':'Switch to dark mode');
  b.innerHTML='<svg width="22" height="22" viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="12" r="9" fill="none" stroke="currentColor" stroke-width="2"/><path d="M12 3a9 9 0 0 1 0 18z" fill="currentColor"/></svg>';
  label();
  b.onclick=()=>{root.dataset.theme=dark()?'light':'dark';try{localStorage.setItem('arg-theme',root.dataset.theme)}catch(e){}label()};
  top.append(b);
 }
}
/* logos and small animal heads drawn from the shared drawings */
document.querySelectorAll('.logo').forEach(e=>e.innerHTML=`<svg viewBox="0 -6 200 200" aria-hidden="true">${A.logo}</svg>`);
document.querySelectorAll('[data-head]').forEach(e=>e.innerHTML=svg(e.dataset.head));

class Hopper{
 constructor(box,k,w,opt){
  Object.assign(this,{box,k,w,opt});
  this.el=document.createElement('div');this.el.className='ani';this.el.style.width=w+'px';
  this.el.innerHTML=`<div class="bod">${svg(k)}</div>`;
  this.el.setAttribute('role','button');this.el.setAttribute('aria-label',`${names[k]}, tap to make it jump`);this.el.tabIndex=0;
  this.sh=document.createElement('div');this.sh.className='sh';
  box.append(this.sh,this.el);
  this.h=w*ratio(k);this.face=k==='tort'?1:(Math.random()<.5?-1:1);
  this.x=0;this.y=0;this.jump=null;this.gold=false;this.next=performance.now()+400+Math.random()*2400;
  const go=e=>{e.preventDefault();this.hop(true);opt.onTap&&opt.onTap(this)};
  this.el.addEventListener('click',go);
  this.el.addEventListener('keydown',e=>{if(e.key==='Enter'||e.key===' ')go(e)});
 }
 bounds(){const W=this.box.clientWidth,H=this.box.clientHeight,o=this.opt;return{x0:4,x1:Math.max(5,W-this.w-4),y0:H*o.y0,y1:H*o.y1}}
 place(){const r=this.bounds();this.x=r.x0+Math.random()*(r.x1-r.x0);this.y=r.y0+Math.random()*(r.y1-r.y0);this.draw(0,1,1)}
 clamp(){const r=this.bounds();this.x=Math.min(r.x1,Math.max(r.x0,this.x));this.y=Math.min(r.y1,Math.max(r.y0,this.y));this.draw(0,1,1)}
 hop(big){
  if(this.jump&&!big)return;
  const r=this.bounds(),now=performance.now(),slow=this.k==='tort';
  const reach=(this.opt.reach||.3)*this.box.clientWidth*(slow?.35:1);
  let tx=this.x+(Math.random()*2-1)*reach,ty=this.y+(Math.random()*2-1)*(r.y1-r.y0)*.6;
  if(big){tx=this.x+(Math.random()*2-1)*20;ty=this.y;this.heart()}
  tx=Math.min(r.x1,Math.max(r.x0,tx));ty=Math.min(r.y1,Math.max(r.y0,ty));
  if(!slow&&Math.abs(tx-this.x)>4)this.face=tx<this.x?-1:1;
  const tall=slow?(big?36:12):(big?110:40+Math.random()*40);
  this.jump={t0:now,dur:big?820:(slow?520:600),x0:this.x,y0:this.y,tx,ty,tall};
  if(reduce){this.x=tx;this.y=ty;this.jump=null;this.draw(0,1,1)}
 }
 heart(){const s=document.createElement('div');s.className='heart'+(this.gold?' gold':'');s.textContent=this.gold?'★':'♥';s.style.left=(this.x+this.w/2-6)+'px';s.style.top=(this.y-this.h-10)+'px';this.box.append(s);setTimeout(()=>s.remove(),1000)}
 tick(now){
  const j=this.jump;
  if(j){
   const p=Math.min(1,(now-j.t0)/j.dur);
   this.x=j.x0+(j.tx-j.x0)*p;this.y=j.y0+(j.ty-j.y0)*p;
   const lift=4*j.tall*p*(1-p);
   const sq=p<.12?1-(.12-p)*1.6:(p>.9?1-(p-.9)*1.8:1+.08*Math.sin(p*Math.PI));
   this.draw(lift,2-sq,sq);
   if(p>=1){this.jump=null;this.land=now;this.next=now+(this.opt.idle||900)+Math.random()*(this.opt.idleR||2200)}
  }else{
   const q=this.land?Math.max(0,1-(now-this.land)/220):0;
   this.draw(0,1+.12*q,1-.12*q);
   if(now>this.next)this.hop(false);
  }
 }
 draw(lift,sx,sy){
  const r=this.bounds();
  const d=this.opt.depth?.78+.22*((this.y-r.y0)/Math.max(1,r.y1-r.y0)):1;
  const W=this.w*d;
  this.el.style.transform=`translate(${this.x}px,${this.y-this.h*d-lift}px) scale(${d})`;
  this.el.firstChild.style.transform=`scale(${sx*this.face},${sy})`;
  this.el.style.zIndex=Math.round(this.y);
  const s=Math.max(.35,1-lift/160);
  this.sh.style.width=W*.8*s+'px';this.sh.style.transform=`translate(${this.x+W*(.5-.4*s)}px,${this.y-6}px)`;this.sh.style.opacity=s;
 }
}

const groups=[];
window.hoppers=(box,list,opt)=>{
 const g=list.map(([k,w])=>new Hopper(box,k,w,opt));
 groups.push({box,g,on:true});
 requestAnimationFrame(()=>g.forEach(h=>h.place()));
 io.observe(box);ro.observe(box);
 return g;
};
const io=new IntersectionObserver(es=>es.forEach(e=>{const g=groups.find(g=>g.box===e.target);if(g)g.on=e.isIntersecting}));
const ro=new ResizeObserver(es=>es.forEach(e=>{const g=groups.find(g=>g.box===e.target);if(g)g.g.forEach(h=>h.clamp())}));
const loop=now=>{groups.forEach(g=>{if(g.on)g.g.forEach(h=>h.tick(now))});requestAnimationFrame(loop)};
if(!reduce)requestAnimationFrame(loop);

/* every page: a little strip of hopping friends above the footer */
document.querySelectorAll('.strip[data-friends]').forEach(box=>{
 const list=box.dataset.friends.split(',').map(s=>{const[k,w]=s.split(':');return[k,+w||54]});
 hoppers(box,list,{y0:.88,y1:.9,reach:.2,idle:700,idleR:2200});
});

/* copy buttons (pages that draw their content call bindCopy again) */
window.bindCopy=()=>document.querySelectorAll('[data-copy]:not([data-bound])').forEach(b=>{b.dataset.bound='1';b.addEventListener('click',async()=>{
 const src=document.getElementById(b.dataset.copy);
 try{await navigator.clipboard.writeText(src.textContent);b.textContent='Copied'}
 catch(e){b.textContent='Select and copy';const r=document.createRange();r.selectNodeContents(src);getSelection().removeAllRanges();getSelection().addRange(r)}
 setTimeout(()=>b.textContent='Copy',2000);
})});
bindCopy();
}
