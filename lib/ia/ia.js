/* Brito Factory · conversa simulada da secção #ia. Sem rede nem IA real: só anima o texto que já está no HTML. */
(() => {
  "use strict";
  const sec = document.getElementById("ia"), chat = sec && sec.querySelector("[data-ia-chat]");
  if (!chat || !chat.animate || !("IntersectionObserver" in window)) return;
  const calma = matchMedia("(prefers-reduced-motion: reduce)");
  if (calma.matches) return;
  const q = chat.querySelector("[data-ia-pergunta]"), pensa = chat.querySelector("[data-ia-pensa]");
  const linhas = [...chat.querySelectorAll("[data-ia-linha]")], botao = chat.querySelector("[data-ia-repetir]");
  let anims = [], aviso = 0;
  const entra = (el, delay) => anims.push(el.animate(
    [{ opacity: 0, transform: "translateY(8px)" }, { opacity: 1, transform: "none" }],
    { duration: 480, delay, easing: "cubic-bezier(.16,1,.3,1)", fill: "backwards" }));
  function toca() {
    anims.forEach(a => a.cancel()); anims = []; clearTimeout(aviso);
    chat.classList.remove("ia-espera");
    entra(q, 0);
    anims.push(pensa.animate([{ opacity: 0 }, { opacity: 1, offset: .15 }, { opacity: 1, offset: .85 }, { opacity: 0 }], { duration: 1100, delay: 600 }));
    [...pensa.children].forEach((p, i) => anims.push(p.animate([{ opacity: .3 }, { opacity: 1 }, { opacity: .3 }], { duration: 550, delay: 600 + i * 120, iterations: 2 })));
    linhas.forEach((l, i) => entra(l, 1700 + i * 600));
    aviso = setTimeout(() => sec.dispatchEvent(new Event("ia:responde")), 1700);
  }
  chat.classList.add("ia-espera");
  botao.hidden = false;
  botao.addEventListener("click", toca);
  const io = new IntersectionObserver(es => { if (es.some(e => e.isIntersecting)) { io.disconnect(); toca(); } }, { threshold: .3 });
  io.observe(chat);
})();

/* Esfera de Codex (new-chat-2). En móvil y equipos modestos se dibuja quieta, para no gastar batería ni dar tirones.
   La esfera se construye con anillos tridimensionales y luz en un único canvas 2D. */
(() => {
 const section=document.querySelector('#ia'), canvas=section?.querySelector('[data-ia-orbe]');
 const ctx=canvas?.getContext('2d',{alpha:true});
 if(!ctx)return;
 const media=matchMedia('(prefers-reduced-motion: reduce)');
 const lite=!!(matchMedia('(max-width: 959px), (pointer: coarse)').matches||navigator.connection?.saveData||(navigator.deviceMemory||8)<4||
 (navigator.hardwareConcurrency||8)<4||new URLSearchParams(location.search).get('3d')==='no');
 const pi=Math.PI,tau=pi*2,s=Math.sin,c=Math.cos;
 let seed=89312;
 const rand=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296);
 const dust=Array.from({length:1380},()=>[rand()*tau,rand(),rand(),rand()]);
 const rows=lite?65:104,cols=lite?92:152;
 const map=Array.from({length:cols+1},(_,i)=>{const a=tau*i/cols;return [a,c(a),s(a),c(3*a),s(3*a)]});
 const fibers=Array.from({length:rows},(_,i)=>[i/(rows-1),rand(),rand()]);
 let visible=false,raf=0,previous=0,base=0,time=.45,color='',skin='#c49a5a',hot='#ffeece',pulse=0;
 const shade=document.createElement('canvas').getContext('2d');
 function palette(){
   const value=getComputedStyle(section).getPropertyValue('--acc').trim()||'#c49a5a';
   if(color===value)return;
   color=value;shade.fillStyle=value;skin=shade.fillStyle;
   const mix=[1,3,5].map(i=>parseInt(skin.substring(i,i+2),16));
   hot='rgb('+mix.map(n=>Math.round(n*.51+125)).join(',')+')';
 }
 function halo(x,y,r,ink,alpha){
   const g=ctx.createRadialGradient(x,y,0,x,y,r);g.addColorStop(0,ink);g.addColorStop(.24,skin);g.addColorStop(1,'transparent');
   ctx.globalAlpha=alpha;ctx.fillStyle=g;ctx.fillRect(x-r,y-r,2*r,2*r);
 }
 function draw(t){
   palette();
   const k=canvas.width/900;
   ctx.setTransform(k,0,0,k,canvas.width*.5,canvas.height*.488);
   ctx.clearRect(-475,-310,950,620);
   ctx.globalCompositeOperation='lighter';
   const p=t*.49, rotate=.46+.23*s(p+.42),ct=c(rotate),st=s(rotate);
   halo(0,0,268,skin,.085);
   // Dos haces siguen la curva del orbe y se pierden en los extremos.
   for(let j=0;j<2;j++){
    const g=ctx.createLinearGradient(-445,0,445,0);
    g.addColorStop(0,'transparent');g.addColorStop(.25,skin);g.addColorStop(.5,hot);g.addColorStop(.75,skin);g.addColorStop(1,'transparent');
    ctx.strokeStyle=g;
    for(let i=0;i<30;i++){
      const n=i/29;
      ctx.globalAlpha=.039+.079*(1-n);ctx.lineWidth=i%8?.56:.95;ctx.beginPath();
      for(let x=-447;x<=447;x+=7){
       const y=31+49*s(x*.009+p*.8+j*2.7+n*1.6)+24*s(x*.016-j*2-p)+n*(60+26*c(.019*x+p))-14*j;
       ctx.lineTo(x,y);
      }
      ctx.stroke();
    }
   }
   for(const [a,d,h,o] of dust){
    const l=118+d*d*288, x=l*c(a+.024*t),y=l*s(a+.024*t)*.55-20-26*s(a*3+p+d);
    ctx.globalAlpha=(.15+.62*h)*(.58+.42*s(t*1.1+o*18))*(1-d*.81);
    ctx.fillStyle=o>.58?skin:hot;
    const z=o*o*1.48+.38;ctx.fillRect(x,y,z,z);
   }
   const ink=ctx.createLinearGradient(-145,37,115,-80);
   ink.addColorStop(0,skin);ink.addColorStop(.27,hot);ink.addColorStop(.485,skin);ink.addColorStop(.75,hot);ink.addColorStop(1,skin);
   const roll=1.09+.19*c(p),cr=c(roll),sr=s(roll);
   for(const [v,d,f] of fibers){
    const u=(v-.5)*pi*.99, vcos=c(u),vsin=s(u);
    const twist=p+u*3.94,ca=c(twist),sa=s(twist);
    const ph=.41*s(u*4+p)+.25*c(u*2-p*.2);
    ctx.beginPath();
    for(let i=0;i<=cols;i++){
      const [a,ax,ay,c3,s3]=map[i];
      const ripple=c3*ca+s3*sa;
      const r=145+(15+4*pulse)*ripple*vcos+7*ax*ay+4*vsin+1.6*(d-.5);
      const xx=vcos*r*ax;
      const yy=vsin*r*.98+(12*ripple+9*ph*ax)*vcos;
      const zz=vcos*r*ay;
      const y=yy*sr+zz*cr,z=zz*sr-yy*cr;
      const q=815/(830-z);
      const x1=(xx*ct+y*st)*q,y1=(y*ct-xx*st)*q;
      ctx.lineTo(x1,y1);
    }
    ctx.lineWidth=.43+f*.42;
    ctx.globalAlpha=.115+.32*d*d+.11*vsin*vsin;
    ctx.strokeStyle=ink;
    ctx.stroke();
    if(f>.51){
      ctx.globalAlpha=.67;ctx.lineWidth=.92;ctx.setLineDash([.68,3+d*6]);ctx.lineDashOffset=-t*(5+d);
      ctx.strokeStyle=hot;ctx.stroke();ctx.setLineDash([]);
    }
   }
   for(let i=0;i<5;i++){
    const a=pi*(1.025+i*.204)+.23*s(p+i*1.5),r=137+9*c(3*a+p);
    const x=r*c(a),y=r*s(a);
    const strength=.63+.29*s(p*2+i*4);
    halo(x,y,21+8*i,hot,strength*.16);
    halo(x,y,6,hot,strength*.68);
    ctx.fillStyle=hot;ctx.globalAlpha=strength;ctx.beginPath();ctx.arc(x,y,1.31,0,tau);ctx.fill();
   }
   pulse*=.87;ctx.globalAlpha=1;ctx.globalCompositeOperation='source-over';
 }
 function resize(){
  const w=Math.min(lite?760:1600,Math.ceil(canvas.clientWidth*Math.min(devicePixelRatio||1,2)));
  if(!w)return;if(w!==canvas.width){canvas.width=w;canvas.height=Math.round(w/1.58)}
  draw(time);
 }
 function tick(ts){
   if(!visible||document.hidden||media.matches||lite){raf=0;return;}
   if(ts-previous>=(innerWidth<800?54:39)){
    time+=Math.min(.08,(ts-previous)*.001)*(1+pulse*2);previous=ts;draw(time)
   }
   raf=requestAnimationFrame(tick);
 }
 function start(){
  cancelAnimationFrame(raf);raf=0;
  if(!visible||document.hidden)return;
  resize();if(!media.matches&&!lite)raf=requestAnimationFrame(tick);
 }
 if('IntersectionObserver' in window)new IntersectionObserver(items=>{visible=items[items.length-1].isIntersecting;start()}).observe(canvas);
 else {visible=true;start()}
 document.addEventListener('visibilitychange',start);media.addEventListener?.('change',start);
 if('ResizeObserver' in window)new ResizeObserver(()=>{if(visible)resize()}).observe(canvas);
 new MutationObserver(()=>{if(visible&&(media.matches||lite)){clearTimeout(base);base=setTimeout(()=>draw(time),60)}}).observe(section,{attributes:true,attributeFilter:['style']});
 section.addEventListener('ia:responde',()=>{pulse=1});
})();
