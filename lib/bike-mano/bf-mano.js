/* Brito Factory · gesto de scroll de Bike Factory / p1212 */
(()=>{
'use strict';
const baseURL=new URL('.',document.currentScript.src);
const fotos = ["mao.webp","menu.webp","portada.webp","tipos.webp","tipos2.webp","seleccion.webp","pie.webp","comparador.webp"];
/* Proyección en perspectiva. Las unidades del modelo coinciden con la foto de referencia.
   Los ejes X/Y van a la derecha y hacia abajo. Z positivo apunta a la cámara. */
'use strict';
async function crearModelo(canvas) {
  const [mano,menu,...vistas]=await Promise.all(fotos.map(async nombre=>{
    const i=new Image();i.src=new URL(nombre,baseURL).href;await i.decode();return i;
  }));
  const {sin,cos,sqrt,PI,min,max,abs,pow}=Math;
  const mix=(a,b,t)=>a+(b-a)*t, clamp=t=>max(0,min(1,t));
  const ease=t=>t*t*(3-2*t);
  const smooth=(a,b,x)=>ease(clamp((x-a)/(b-a)));
  const makeCanvas=(w,h)=>{const a=document.createElement('canvas');a.width=w;a.height=h;return a};
  // Todo se prepara a trocitos: entre uno y otro el navegador puede seguir dibujando
  const respiro=()=>new Promise(ok=>requestAnimationFrame(()=>setTimeout(ok,0)));
  const W=596,H=1255, cx=405,cy=652,A=-.084,ca=cos(A),sa=sin(A), m=(W-44)/390;
  const docHeight=vistas.reduce((h,i)=>h+Math.round(i.height*390/i.width),0);
  const travel=docHeight-748;
  const gl=canvas.getContext('webgl',{alpha:true,antialias:true,premultipliedAlpha:true,preserveDrawingBuffer:false,powerPreference:'low-power'});
  const factor=gl?min(2,gl.getParameter(gl.MAX_TEXTURE_SIZE)/docHeight):1.6;
  const page=makeCanvas(Math.round(390*factor),Math.floor(docHeight*factor));
  const paper=page.getContext('2d',{alpha:false,willReadFrequently:!!gl});
  let accumulated=0;
  for(const pic of vistas){
    const y0=Math.round(accumulated*page.height/docHeight);
    accumulated+=Math.round(pic.height*390/pic.width);
    paper.drawImage(pic,0,y0,page.width,Math.round(accumulated*page.height/docHeight)-y0);
    await respiro();
  }
  // Cristal, biseles, barra del sistema y la cabecera que no se desplaza.
  const bezel=makeCanvas(W*2,H*2);
  const b=bezel.getContext('2d',{willReadFrequently:!!gl});b.scale(2,2);
  function rr(x,y,w,h,r,fill){b.beginPath();b.roundRect(x,y,w,h,r);b.fillStyle=fill;b.fill()}
  function grad(x0,y0,x1,y1,stops){const g=b.createLinearGradient(x0,y0,x1,y1);stops.forEach(([s,c])=>g.addColorStop(s,c));return g}
  const satin=grad(10,0,W-40,H,[[0,'#616162'],[.065,'#f1f0ec'],[.14,'#555459'],[.26,'#aaa9a5'],[.4,'#3b3b40'],[.56,'#9b9ba0'],[.65,'#efefed'],[.76,'#595957'],[.91,'#bdbbb9'],[1,'#353430']]);
  rr(0,0,W,H,88,'#252526');rr(1.3,1.3,W-2.6,H-2.6,87,satin);rr(6,6,W-12,H-12,82,'#1c1c1f');
  rr(8,8,W-16,H-16,81,grad(0,0,W,H,[[0,'#868686'],[.18,'#09090a'],[.78,'#151518'],[1,'#767678']]));
  rr(9.4,9.4,W-18.8,H-18.8,79,'#050506');rr(22,22,W-44,H-44,67,'#0c0c0f');
  rr(W/2-51,7.5,102,4.2,2,'#030304');
  b.save();b.translate(22,22);b.scale(m,m);
  b.drawImage(menu,0,33,390,60);b.fillStyle='#fff';b.font='bold 14px Arial';b.fillText('9:41',38,23.5);
  for(let i=0;i<4;i++){const h=4+i*2.15;rr(293+4.3*i,23.3-h,3.2,h,1,'#ecebed')}
  b.strokeStyle='#fff';b.lineCap='round';b.lineWidth=2;
  for(const r of [3,6.5,10]){b.beginPath();b.arc(322,24,r,-2.31,-.83);b.stroke()}
  rr(337,13,22,10.5,3,'#b7b7b7');rr(338,14,20,8.5,2,'#141416');rr(339,15,17,6.5,1.4,'#fff');rr(359.7,16,1.5,4,1,'#bbb');
  b.restore();
  function circle(x,y,r,color){b.beginPath();b.arc(x,y,r,0,PI*2);b.fillStyle=color;b.fill()}
  circle(W/2,47,14.3,'#222327');circle(W/2,47,12.7,'#010205');circle(W/2,47,7,'#101824');circle(W/2+2,45,2.1,'#344861');
  rr(W/2-83,H-35,166,5,3,'#dadadc');
  // Mallado de superficies de la mano y del canto del dispositivo.
  const meshes=[];
  const point=(x,y,z,u=x/1024,v=y/1536,l=1)=>({x,y,z,u,v,l});
  const fromPhone=(x,y,z)=>point(cx+(x-W/2)*ca-(y-H/2)*sa,cy+(x-W/2)*sa+(y-H/2)*ca,z,x/W,y/H);
  function mesh(kind,nx,ny,fn,articulated=false){
    const vertices=[],tri=[];
    for(let j=0;j<=ny;j++)for(let i=0;i<=nx;i++){
      vertices.push(fn(i/nx,j/ny,i,j));
      if(i&&j){const k=vertices.length-1;tri.push(k-nx-2,k-nx-1,k,k-nx-2,k,k-1)}
    }
    const obj={kind,vertices,tri:new Uint16Array(tri),articulated,data:new Float32Array(vertices.length*6)};
    meshes.push(obj);return obj;
  }
  const vol=(u,v)=>sqrt(max(0,1-pow(2*u-1,2)))*sqrt(max(0,1-pow(2*v-1,2)));
  // Falanges envueltas por detrás del canto izquierdo.
  for(const [x,y,yy] of [[26,530,688],[22,700,860],[36,850,1020]]){
    mesh(0,gl?12:4,gl?14:4,(u,v)=>{
      const yy0=mix(y,yy,v),xx=mix(x,65+.086*yy0,u);
      return point(xx,yy0,-34+55*vol(u,v));
    });
  }
  // Volumen del borde radial, por detrás del pulgar.
  mesh(0,gl?16:4,gl?28:6,(u,v)=>{
    const y=623+335*v, x=mix(692+.086*(y-623),min(886,730+(y-623)*.72),u);
    return point(x,y,-44+31*vol(u,v),min(1020,x)/1024,y/1536);
  });
  // Talón de la mano y meñique. La sección de la muñeca continúa bajo el encuadre.
  function wrist(x,y,z){
    const q=max(0,y-1236);
    let tx=min(1020,x-q*.64*smooth(680+q*.5,1015+q*.60,x));
    let ty=y>1450?1450+(y-1450)*.62:y;
    if(ty>1532)ty=3064-ty;
    if(y>1510)tx-=smooth(1510,1610,y)*(y-1510)*.62*(1-smooth(765,920,x));
    if(y>1230&&x>1010)ty=max(ty,1260);
    return point(x,y,z,tx/1024,ty/1536,1-.08*smooth(1024,1330,x));
  }
  mesh(0,gl?32:8,gl?24:7,(u,v)=>{
    const y=mix(1236,1800,v), x=mix(218+max(0,y-1440)*1.13,1020+(y-1236)*.61,u);
    return wrist(x,y,-32+44*vol(u,v));
  });
  // Carcasa extruida. Cada tramo del bisel tiene su propia normal.
  const rim=[];
  for(let corner=0;corner<4;corner++){
    const ox=corner===0||corner===3?W-88:88,oy=corner<2?H-88:88;
    for(let i=0;i<=16;i++){
      const angle=(corner+i/16)*PI/2;rim.push([ox,oy,cos(angle),sin(angle)]);
    }
  }
  rim.push(rim[0]);
  mesh(2,rim.length-1,5,(_,v,i,j)=>{
    const [x,y,nx,ny]=rim[i],r=[82,87,88,88,87,86][j];
    const p=fromPhone(x+nx*r,y+ny*r,[-58,-55,-49,-9,-3,0][j]);
    p.l=[.13,.53,.2,.29,.74,.38][j]*(.8+.4*abs(ny));return p;
  });
  for (const [edge,y,h] of [[-1,258,58],[-1,366,105],[-1,496,105],[1,426,151]]){
    mesh(2,4,4,(u,v,i,j)=>{
      const side=edge<0?0:W;
      const p=fromPhone(side+edge*(5*sin(u*PI)*pow(max(0,sin(v*PI)),.12)),y+h*v,-46+37*u);
      p.l=[.16,.33,.23,.55,.3][i];return p;
    });
  }
  mesh(1,1,1,(u,v)=>fromPhone(W*u,H*v,0));
  // Pares de contornos a cada lado del eje del pulgar, desde la uña a la eminencia tenar.
  // El relieve curvo produce paralaje y permite flexionar tres articulaciones en 3D.
  const rows=[
    [467,539,468,538,4],[457,552,482,530,25],[450,567,498,525,39],
    [448,584,513,526,51],[451,607,532,536,60],[459,633,555,557,69],
    [475,663,578,580,74],[492,692,602,603,79],[511,719,625,622,82],
    [531,741,648,641,84],[554,760,669,661,86],[571,780,690,691,84],
    [590,804,712,720,78],[605,823,743,749,78],[618,851,783,778,82],
    [629,882,839,811,91],[631,902,897,854,90],[628,927,926,903,91],
    [620,964,945,964,94],[617,1001,970,1020,93],[618,1038,982,1083,92],
    [625,1091,1000,1130,77],[634,1141,1020,1180,63],[646,1194,1020,1229,54],
    [655,1236,1024,1247,44],[654,1256,1033,1261,33],[654,1267,1044,1280,12]
  ];
  function profile(t){
    const f=t*(rows.length-1),i=Math.floor(f),p=f-i;
    const at=k=>rows[max(0,min(rows.length-1,i+k))];
    return at(0).map((b,j)=>{
      const a=at(-1)[j],c=at(1)[j],d=at(2)[j];
      return b+.5*p*((c-a)+p*((2*a-5*b+4*c-d)+p*(3*(b-c)+d-a)));
    })
  }
  const thumb=mesh(0,gl?24:7,(rows.length-1)*(gl?3:1),(u,v)=>{
    const [ax,ay,bx,by,h]=profile(v),x=mix(ax,bx,u),y=mix(ay,by,u);
    const dome=sqrt(max(0,1-pow(2*u-1,2)));
    const vert=wrist(x,y,5+dome*h);
    vert.flex=smooth(945,710,y)*(1-smooth(705,834,x));
    vert.mid=smooth(831,694,y)*(1-smooth(655,801,x));
    vert.end=smooth(704,588,y)*(1-smooth(585,711,x));
    vert.edge=2*u-1;return vert;
  },true);
  // Rotación local de la falange distal, la proximal y el metacarpiano.
  function pose(a,t,lift){
    let {x,y,z}=a;
    const rotate=(ox,oy,angle,flex,weight)=>{
      if(!weight)return;
      const dx=x-ox,dy=y-oy,dz=z-39,rz=angle*weight,rx=flex*weight;
      const ry=dy*cos(rx)-dz*sin(rx);
      x=ox+dx*cos(rz)-ry*sin(rz);y=oy+dx*sin(rz)+ry*cos(rz);
      z=39+dy*sin(rx)+dz*cos(rx);
    };
    rotate(577,656,t*.104,-.055*lift,a.end);
    rotate(683,774,t*.145,-.079*lift,a.mid);
    rotate(774,946,t*.245,-.145*lift,a.flex);
    return {x,y,z};
  }
  function contact(x,y){return {x,y,z:22,flex:1,mid:1,end:1}}
  const tip=contact(506,585);
  const joint={...contact(599,683),end:0};
  const switchPoint={...contact(705,797),end:0,mid:.42,flex:.7};
  const vertex=`
    attribute vec3 pos;
    attribute vec2 uv;
    attribute float light;
    varying vec2 vUV;
    varying float lum;
    void main() {
      gl_Position=vec4(pos.xy,0.,pos.z);
      vUV=uv; lum=light;
    }`;
  const fragment=`
    precision highp float;
    varying vec2 vUV;
    varying float lum;
    uniform sampler2D skin, bezel, page;
    uniform int kind;
    uniform vec3 a,b,c;
    uniform float lift,offset,shine;
    float lineDist(vec2 p,vec2 a,vec2 b){
      vec2 pa=p-a, ba=b-a;
      return length(pa-ba*clamp(dot(pa,ba)/max(dot(ba,ba),.01),0.,1.));
    }
    void main() {
      if(kind==0){
        vec4 color=texture2D(skin,vUV);
        float al=smoothstep(.085,.97,color.a);
        gl_FragColor=vec4(color.rgb*lum*al,al);return;
      }
      if(kind==2){gl_FragColor=vec4(lum*.99,lum,lum*1.035,1.);return;}
      vec2 q=vUV*vec2(596.,1255.);
      vec4 f=texture2D(bezel,vUV);
      if(f.a<.01)discard;
      vec2 st=(q-22.)/${m.toFixed(7)};
      vec2 corner=abs(q-vec2(298.,627.5))-vec2(209.,538.5);
      float rounded=length(max(corner,vec2(0.)))-67.;
      vec2 coord=vec2(st.x/390.,(clamp(st.y-93.,.65,747.35)+offset)/${docHeight}.);
      if(st.y>=93.&&st.y<841.&&rounded<=.0)f=texture2D(page,coord);
      vec2 o=vec2(-10.,14.)+vec2(-.18,.40)*a.z;
      float d=min(lineDist(q,a.xy+o,b.xy+o*.86)-53.,lineDist(q,b.xy+o*.86,c.xy+o*.68)-68.);
      float penumbra=mix(40.,95.,lift);
      float shade=(1.-smoothstep(-22.,penumbra,d))*(.36-.18*lift);
      float narrow=(1.-smoothstep(-20.,12.,d+6.))*.21*(1.-lift);
      vec3 rgb=f.rgb*(1.-shade-narrow);
      float glass=clamp(1.-abs(vUV.x+vUV.y*.5-shine)*1.8,0.,1.);
      rgb+=vec3(.048,.051,.056)*glass*glass*(1.-shade);
      gl_FragColor=vec4(rgb*f.a,f.a);
    }`;
  let program,uniform={},vb,ib;
  async function setup(){
    function shader(type,src){
      const sh=gl.createShader(type);gl.shaderSource(sh,src);gl.compileShader(sh);
      if(!gl.getShaderParameter(sh,gl.COMPILE_STATUS))throw new Error(gl.getShaderInfoLog(sh));
      return sh;
    }
    program=gl.createProgram();
    gl.attachShader(program,shader(gl.VERTEX_SHADER,vertex));gl.attachShader(program,shader(gl.FRAGMENT_SHADER,fragment));gl.linkProgram(program);
    if(!gl.getProgramParameter(program,gl.LINK_STATUS))throw new Error(gl.getProgramInfoLog(program));
    gl.useProgram(program);
    for(const name of ['kind','offset','shine','a','b','c','lift'])uniform[name]=gl.getUniformLocation(program,name);
    for(const [i,img] of [mano,bezel,page].entries()){
      await respiro();
      const tex=gl.createTexture();gl.activeTexture(gl.TEXTURE0+i);gl.bindTexture(gl.TEXTURE_2D,tex);
      gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA,gl.RGBA,gl.UNSIGNED_BYTE,img);
      for(const type of [gl.TEXTURE_WRAP_S,gl.TEXTURE_WRAP_T])gl.texParameteri(gl.TEXTURE_2D,type,gl.CLAMP_TO_EDGE);
      for(const flag of [gl.TEXTURE_MIN_FILTER,gl.TEXTURE_MAG_FILTER])gl.texParameteri(gl.TEXTURE_2D,flag,gl.LINEAR);
      gl.uniform1i(gl.getUniformLocation(program,['skin','bezel','page'][i]),i);
    }
    vb=gl.createBuffer();gl.bindBuffer(gl.ARRAY_BUFFER,vb);
    for(const [name,n,start] of [['pos',3,0],['uv',2,3],['light',1,5]]){
      const a=gl.getAttribLocation(program,name);
      gl.enableVertexAttribArray(a);gl.vertexAttribPointer(a,n,gl.FLOAT,false,24,start*4);
    }
    ib=gl.createBuffer();gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER,ib);
    gl.enable(gl.BLEND);gl.blendFunc(gl.ONE,gl.ONE_MINUS_SRC_ALPHA);
    gl.clearColor(0,0,0,0);
  }
  await respiro();
  if(gl)await setup();
  const cpu=gl?null:canvas.getContext('2d',{alpha:true});
  const phone=gl?null:makeCanvas(W,H);
  let width=0,height=0,ratio=1;
  function size(){
    const rect=canvas.getBoundingClientRect();
    width=rect.width;height=rect.height;
    ratio=min(max(gl?1.52:1,window.devicePixelRatio||1),sqrt(3300000/(height*width)),2.5);
    const cw=Math.max(1,Math.round(width*ratio)),ch=Math.max(1,Math.round(height*ratio));
    if(canvas.width===cw&&canvas.height===ch)return; // mismo tamaño: no se borra el dibujo
    canvas.width=cw;canvas.height=ch;
    if(gl)gl.viewport(0,0,canvas.width,canvas.height);
  }
  size();
  function toScreen(p){
    return [(p.x-cx)*ca+(p.y-cy)*sa+W/2,(p.y-cy)*ca-(p.x-cx)*sa+H/2,p.z];
  }
  // Rasterización alternativa para navegadores sin aceleración WebGL.
  function softwareScreen(y,contacts,lift){
    const c=phone.getContext('2d');c.clearRect(0,0,W,H);c.drawImage(bezel,0,0,W,H);
    c.save();c.beginPath();c.roundRect(22,22,W-44,H-44,67);c.clip();
    const scale=page.height/docHeight;
    c.drawImage(page,0,y*scale,page.width,748*scale,22,22+93*m,390*m,748*m);
    c.filter='blur('+(17+lift*21)+'px)';c.globalAlpha=.38-lift*.10;c.lineCap='round';c.lineJoin='round';c.lineWidth=139;
    c.beginPath();for(const [x,y] of contacts)c.lineTo(x-15,y+25+lift*24);c.stroke();c.restore();
  }
  function paintTriangles(obj){
    const {tri,kind,data:d}=obj,img=kind===1?phone:mano;
    for(let i=0;i<tri.length;i+=3){
      const a=tri[i]*6,b=tri[i+1]*6,c=tri[i+2]*6;
      const x0=d[a],y0=d[a+1],x1=d[b],y1=d[b+1],x2=d[c],y2=d[c+1];
      if((y0>height+5&&y1>height+5&&y2>height+5)||(x0>width+5&&x1>width+5&&x2>width+5))continue;
      cpu.beginPath();
      const xx=(x0+x1+x2)/3,yy=(y0+y1+y2)/3;
      for(const k of [a,b,c]){
        const dx=d[k]-xx,dy=d[k+1]-yy,s=1+1.00/(Math.hypot(dx,dy)+.01);
        cpu.lineTo(xx+dx*s,yy+dy*s);
      }
      cpu.closePath();
      if(kind===2){const g=d[b+5]*255;cpu.fillStyle='rgb('+g+','+g+','+g+')';cpu.fill();continue;}
      const u0=d[a+3]*img.width,v0=d[a+4]*img.height;
      const u1=d[b+3]*img.width-u0,u2=d[c+3]*img.width-u0;
      const v1=d[b+4]*img.height-v0,v2=d[c+4]*img.height-v0;
      const det=u1*v2-u2*v1;
      if(abs(det)<.01)continue;
      const aa=((x1-x0)*v2-(x2-x0)*v1)/det,bb=((y1-y0)*v2-(y2-y0)*v1)/det;
      const cc=((x2-x0)*u1-(x1-x0)*u2)/det,dd=((y2-y0)*u1-(y1-y0)*u2)/det;
      cpu.save();cpu.clip();cpu.transform(aa,bb,cc,dd,x0-aa*u0-cc*v0,y0-bb*u0-dd*v0);
      const ox=Math.floor(u0+min(0,u1,u2)-7),oy=Math.floor(v0+min(0,v1,v2)-7);
      const sw=Math.ceil(max(0,u1,u2)-min(0,u1,u2))+16,sh=Math.ceil(max(0,v1,v2)-min(0,v1,v2))+16;
      cpu.drawImage(img,ox,oy,sw,sh,ox,oy,sw,sh);cpu.restore();
    }
  }
  function draw(state){
    const {progress,stroke,lift,pitch,yaw,roll,x,y,scale}=state;
    const contacts=[tip,joint,switchPoint].map(p=>toScreen(pose(p,stroke,lift)));
    if(gl){
      gl.clear(gl.COLOR_BUFFER_BIT);
      gl.uniform1f(uniform.offset,travel*progress);gl.uniform1f(uniform.lift,lift);gl.uniform1f(uniform.shine,.37+yaw*2.7+pitch);
      contacts.forEach((v,i)=>gl.uniform3fv(uniform['abc'[i]],v));
    }else{
      cpu.setTransform(ratio,0,0,ratio,0,0);cpu.clearRect(0,0,width,height);
      softwareScreen(travel*progress,contacts,lift);
    }
    const sy=sin(yaw),cyaw=cos(yaw),sx=sin(pitch),cp=cos(pitch),sz=sin(roll),cz=cos(roll);
    const ox=x*2/width-1,oy=1-y*2/height;
    // Cámara a distancia de retrato. La profundidad separa el pulgar, el cristal y el reverso.
    for(const obj of meshes){
      const d=obj.data;
      for(let j=0;j<obj.vertices.length;j++){
        const a=obj.vertices[j],p=obj.articulated?pose(a,stroke,lift):a;
        const ix=p.x-cx,iy=p.y-cy,iz=p.z;
        const u=cyaw*ix+sy*iz,uz=cyaw*iz-sy*ix;
        const v=cp*iy-sx*uz,z=cp*uz+sx*iy;
        const tx=(cz*u-sz*v)*scale,ty=(sz*u+cz*v)*scale;
        const denom=1-z/3890;
        const k=j*6;
        d[k]=gl?ox*denom+2*tx/width:x+tx/denom;
        d[k+1]=gl?oy*denom-2*ty/height:y+ty/denom;
        d[k+2]=denom;d[k+3]=a.u;d[k+4]=a.v;
        d[k+5]=a.l*(obj.articulated?1+a.flex*(a.edge*stroke*.05+lift*.044)+yaw*.065:1);
      }
      if(gl){
        gl.uniform1i(uniform.kind,obj.kind);
        gl.bufferData(gl.ARRAY_BUFFER,d,gl.STREAM_DRAW);gl.bufferData(gl.ELEMENT_ARRAY_BUFFER,obj.tri,gl.STREAM_DRAW);
        gl.drawElements(gl.TRIANGLES,obj.tri.length,gl.UNSIGNED_SHORT,0);
      }else paintTriangles(obj);
    }
  }
  canvas.dataset.renderer=gl?'webgl':'canvas';
  canvas.addEventListener('webglcontextlost',event=>event.preventDefault());
  canvas.addEventListener('webglcontextrestored',()=>setup().then(()=>window.dispatchEvent(new Event('resize'))));
  return {draw,size,travel,dispose(){gl?.getExtension('WEBGL_lose_context')?.loseContext()}};
};

// En Brito Factory las fichas viven en un diálogo con desplazamiento propio.
// Se conserva la sección móvil original como alternativa y para lectores de pantalla.
function conectar() {
  const panel=document.querySelector('dialog[data-sheet]');
  const cuerpo=panel?.querySelector('[data-caso]');
  const portada=document.querySelector('[data-mano-portada]');
  if(!cuerpo&&!portada)return;
  // Dos sitios con el mismo gesto: la ficha (scroll del diálogo) y la portada (scroll de la página)
  const raiz=document.documentElement;
  const enFicha=panel&&{obs:panel,vivo:()=>panel.open,scroll:()=>panel.scrollTop,alto:()=>panel.clientHeight,arriba:()=>panel.getBoundingClientRect().top,
    cab:()=>panel.querySelector('.sheet-top')?.getBoundingClientRect().height||0,aire:10,vueltas:3.35,eventos:panel,medir:[panel,cuerpo]};
  // Altura fija en el móvil: la barra del navegador que aparece y desaparece al deslizar no cambia la sección
  // (si cambiara, todo lo de abajo saltaría y el scroll parecería ir al revés). Solo se recalcula al girar o si cambia mucho.
  let altoFijo=0,anchoFijo=0;
  const altoEstable=()=>{const w=raiz.clientWidth,h=raiz.clientHeight;
    if(!altoFijo||w!==anchoFijo||Math.abs(h-altoFijo)>h*.25){altoFijo=h;anchoFijo=w}return altoFijo};
  const enPortada={obs:null,vivo:()=>true,scroll:()=>window.scrollY,alto:altoEstable,arriba:()=>0,
    cab:()=>document.querySelector('body>header')?.offsetHeight||0,aire:0,vueltas:2.2,eventos:window,medir:[document.body]};
  const motion=window.matchMedia('not all');
  const css=document.createElement('style');
  css.textContent=`
    .bf-mano-pista{position:relative;display:block;width:100%;margin:0;padding:0;min-width:0}
    .bf-mano-pista>.cs-mobile.bf-mano-activa{box-sizing:border-box;position:sticky;top:var(--bf-cab);height:var(--bf-alto);width:100%;padding:0;overflow:hidden;isolation:isolate;display:grid;align-items:center;grid-template-columns:42% 58%;grid-template-rows:100%;gap:0}
    .bf-mano-activa .cs-text{box-sizing:border-box;position:relative;z-index:1;padding:clamp(20px,3.8vw,68px);padding-right:0}
    .bf-mano-activa>.cs-phones{position:absolute!important;width:1px!important;height:1px!important;clip-path:inset(50%);overflow:hidden}
    .bf-mano-activa>.bf-mano-dibujo{position:relative;height:100%;width:100%;min-width:0;min-height:0;pointer-events:none}
    .bf-mano-dibujo::before{content:"";position:absolute;left:50%;top:51%;transform:translate(-50%,-50%);background:linear-gradient(142deg,color-mix(in srgb,var(--acc,#ee3924) 86%,#fff),var(--acc,#ee3924) 55%,color-mix(in srgb,var(--acc,#ee3924) 84%,#000));width:min(87%,63vh);border-radius:50%;aspect-ratio:1}
    .bf-mano-dibujo canvas{position:absolute;width:100%;height:100%;display:block;filter:drop-shadow(3px 14px 14px #1505073b)}
    @media (max-width:760px) and (orientation:portrait),(max-aspect-ratio: 4/5){
      .bf-mano-pista>.cs-mobile.bf-mano-activa{grid-template-columns:100%;grid-template-rows:auto minmax(0,1fr)}
      .bf-mano-activa .cs-text{padding:clamp(18px,3.2svh,32px) 18px 4px;text-align:center}
      .bf-mano-activa .cs-text h4{font-size:clamp(1.48rem,6.6vw,2.4rem)}
      .bf-mano-activa .cs-text p{margin:8px auto 0;font-size:clamp(.95rem,3.7vw,1.1rem);line-height:1.35}
      .bf-mano-dibujo::before{width:min(91%,46svh)}
    }
    @media(max-height:500px) and (orientation:landscape){
      .bf-mano-activa .cs-text h4{font-size:clamp(1.35rem,3.8vw,2.4rem)}
      .bf-mano-activa .cs-text p{font-size:1rem;line-height:1.3}
    }`;
  document.head.append(css);
  let live=null;
  function refresh(){
    const area=cuerpo.querySelector('.cs-mobile');
    const bike=area?.querySelector('.cs-phones img[src*="bikefactory-m"]');
    const visible=!!(panel.open&&bike&&!motion.matches);
    if(live&&(live.area!==area||!visible)){live.release();live=null}
    if(!visible||live)return;
    const job=mount(area,enFicha);
    live=job;
  }
  function mount(area,sitio) {
    const ctrl=new AbortController(),signal=ctrl.signal;
    let animation=0,model=null,observer=null,near=true;
    const wrap=document.createElement('div'),photo=document.createElement('div'),canvas=document.createElement('canvas');
    const clamp=(v,l=0,h=1)=>Math.min(h,Math.max(l,v));
    let resize=true,rectW=0,rectH=0,last=0,travel=1,start=0,p=0,prev=0;
    let thumb=-.72,lift=0,drag=null,speed=0,rest=0,px=0,py=0,mx=0,my=0,first=true;
    const listen=(el,ev,fn)=>el.addEventListener(ev,fn,{passive:true,signal});
    const render=()=>{if(!animation&&!signal.aborted&&near&&model)animation=requestAnimationFrame(draw)};
    const requestResize=()=>{resize=true;render()};
    const release=()=>{
      if(signal.aborted)return;
      ctrl.abort();observer?.disconnect();cancelAnimationFrame(animation);
      if(area.parentElement===wrap&&wrap.parentElement)wrap.replaceWith(area);
      photo.remove();area.classList.remove('bf-mano-activa');
      if(model?.dispose)model.dispose();model=null;
      canvas.width=canvas.height=1;
    };
    function geometry(){
      const hb=sitio.cab();
      const available=sitio.alto()-hb;
      const height=Math.max(270,Math.floor(available-sitio.aire*2));
      const top=Math.ceil(hb+sitio.aire);
      wrap.style.setProperty('--bf-cab',top+'px');
      wrap.style.setProperty('--bf-alto',height+'px');
      travel=Math.round(height*sitio.vueltas);
      wrap.style.height=(travel+height)+'px';
      start=wrap.getBoundingClientRect().top-sitio.arriba()+sitio.scroll()-top;
      if(!model)return;
      model.size();
      rectW=photo.clientWidth;rectH=photo.clientHeight;
      resize=false;
    }
    function draw(now){
      animation=0;
      if(signal.aborted||!sitio.vivo()||!area.isConnected||!model||!near)return;
      if(resize)geometry();
      if(rectW<2||rectH<2)return;
      const dt=last?clamp(now-last,1,55):16;last=now;
      const target=clamp((sitio.scroll()-start)/travel);
      if(first){p=target;first=false}
      prev=p;
      p+=(target-p)*(1-Math.exp(-dt/66));
      if(Math.abs(p-target)<.00004)p=target;
      const delta=p-prev,mode=Math.sign(delta);
      speed+=(delta/dt-speed)*(1-Math.exp(-dt/96));
      if(Math.abs(speed)<.0000008)speed=0;
      const moving=Math.abs(delta)>.00004,restPose=-.72+.84*clamp(p*3);
      if(moving)rest=now;
      if(drag){
        const q=clamp((now-drag.t)/drag.d);
        thumb=drag.a+(drag.b-drag.a)*q*q*(3-2*q);lift=Math.sin(Math.PI*q);
        if(q>=1){drag=null;lift=0}
      }else if(moving){
        thumb=clamp(thumb+clamp(delta*13.9,-.27,.27),-1,1);
        if(thumb*mode>.985)drag={a:thumb,b:-mode*.85,t:now,d:Math.abs(speed)>.00045?142:215};
      }else if(now-rest>320){
        thumb+=(restPose-thumb)*(1-Math.exp(-dt/184));if(Math.abs(restPose-thumb)<.002)thumb=restPose;
      }
      px+=(mx-px)*(1-Math.exp(-dt/140));py+=(my-py)*(1-Math.exp(-dt/140));
      const t=p*2*Math.PI,vel=clamp(speed*1550,-1,1);
      const tall=rectW/rectH<.71;
      const scale=Math.min(rectH*.82,rectW*1.375)/1255;
      const top0=Math.max(rectH*.477,rectH-scale*765);
      model.draw({
        x:rectW*((tall?.45:.463)+.012*px+.011*Math.sin(t-.16)),
        y:top0+rectH*(-vel*.021-.011*Math.sin(t)+.005*py),
        progress:p,stroke:thumb,lift,
        pitch:.031-.056*Math.sin(t+.5)-.044*py+.035*vel,
        yaw:-.075+.159*Math.sin(t-.52)+.088*px,
        roll:-.031+.105*Math.sin(t-.36)+.019*px,
        scale:scale*(1+.008*Math.sin(t*2)+.012*Math.abs(vel))
      });
      if(p!==target||moving||drag||speed||Math.abs(thumb-restPose)>.002||Math.abs(px-mx)+Math.abs(py-my)>.002)render();else last=0;
    }
    function preparar(){
      wrap.className='bf-mano-pista';photo.className='bf-mano-dibujo';photo.setAttribute('aria-hidden','true');
      photo.append(canvas);area.before(wrap);wrap.append(area);
      area.classList.add('bf-mano-activa');area.append(photo);
    }
    async function init(){
      try{
        // En la portada el hueco se reserva desde el principio para que la página no salte
        if(sitio===enPortada){
          preparar();geometry();window.dispatchEvent(new Event('resize'));
          if(document.readyState!=='complete')await new Promise(ok=>window.addEventListener('load',ok,{once:true}));
          await new Promise(ok=>{const io=new IntersectionObserver(e=>{if(e[0].isIntersecting){io.disconnect();ok()}},{rootMargin:'900px 0px'});io.observe(wrap);
            signal.addEventListener('abort',()=>{io.disconnect();ok()},{once:true})});
          if(signal.aborted)return;
        }
        const result=await crearModelo(canvas);
        if(signal.aborted){result.dispose?.();return}
        model=result;
        if(sitio!==enPortada)preparar();
        listen(sitio.eventos,'scroll',render);
        listen(window,'resize',requestResize);
        listen(canvas,'webglcontextrestored',requestResize);
        listen(area,'pointermove',ev=>{
          if(ev.pointerType!=='mouse')return;
          const box=area.getBoundingClientRect();
          mx=clamp((ev.clientX-box.left)*2/box.width-1,-1,1);
          my=clamp((ev.clientY-box.top)*2/box.height-1,-1,1);render();
        });
        listen(area,'pointerleave',()=>{mx=my=0;render()});
        if(sitio!==enPortada)listen(cuerpo,'load',requestResize);
        if(window.ResizeObserver){
          const ro=new ResizeObserver(requestResize);sitio.medir.forEach(el=>ro.observe(el));ro.observe(photo);
          signal.addEventListener('abort',()=>ro.disconnect(),{once:true});
        }
        if(window.IntersectionObserver){
          observer=new IntersectionObserver(entries=>{
            near=entries[0].isIntersecting;if(near){first=true;requestResize()}
          },{root:sitio.obs,rootMargin:'320px 0px'});
          observer.observe(wrap);
        }
        geometry();render();
      }catch(e){release();if(sitio===enPortada)galeria();console.warn('Se conservan las capturas de Bike Factory.',e.message)}
    }
    init();return {area,release};
  }
  function galeria(){portada?.querySelectorAll('img[data-src]').forEach(i=>{i.src=i.dataset.src;i.removeAttribute('data-src')})}
  if(portada){
    let fija=null;
    const ver=()=>{if(motion.matches){fija?.release();fija=null;galeria()}else if(!fija)fija=mount(portada,enPortada)};
    motion.addEventListener('change',ver);
    // Con la entrada en marcha solo se van descargando las fotos; el montaje 3D empieza al terminar
    if(document.getElementById('bf-intro')){
      let pre=[];
      // …y un momento después, o en cuanto el visitante toca algo, para no estorbar a la portada
      addEventListener('bf-entrada-fin',async()=>{
        // Primero la fábrica de la portada (móvil); luego se bajan las fotos y se monta la mano
        await window.__bfFabrica;
        pre=fotos.map(n=>{const i=new Image();i.src=new URL(n,baseURL).href;return i});
        let hecho=false;const gestos=['scroll','wheel','touchstart','keydown'];
        const ya=()=>{if(hecho)return;hecho=true;gestos.forEach(g=>removeEventListener(g,ya));pre.length=0;ver()};
        gestos.forEach(g=>addEventListener(g,ya,{passive:true}));setTimeout(ya,1100);
      },{once:true});
    }else ver();
  }
  if(!cuerpo)return;
  const obs=new MutationObserver(refresh);
  obs.observe(cuerpo,{childList:true});
  obs.observe(panel,{attributes:true,attributeFilter:['open']});
  motion.addEventListener('change',refresh);refresh();
}
if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',conectar,{once:true});else conectar();
})();
