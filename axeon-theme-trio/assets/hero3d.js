/* Axeon 3D hero. Plain WebGL2, no library and no model files: the bottle, box, leaves,
   berries and crystals are built from numbers here, and only two label pictures are downloaded.
   It loads at low priority behind the still picture. Without it the hero shows a still picture. */
{
const VS=`#version 300 es
precision highp float;layout(location=0)in vec3 p;layout(location=1)in vec3 n;layout(location=2)in vec2 t;
uniform mat4 uP,uM;out vec3 vN,vW,vL;out vec2 vT;
void main(){vL=p;vT=t;vN=mat3(uM)*n;vec4 w=uM*vec4(p,1.);vW=w.xyz;gl_Position=uP*w;}`;
const HEAD=`#version 300 es
precision highp float;in vec3 vN,vW,vL;in vec2 vT;out vec4 o;
uniform vec3 uCam,uA,uB,uC;uniform vec2 uRes;uniform float uTime,uAlpha;uniform sampler2D uBack,uTex;
/* a small photo studio: two tall softboxes, one overhead light, coloured walls */
float bx(vec2 p,vec2 c,vec2 s,float f){vec2 d=abs(p-c)-s;return smoothstep(f,-f,max(d.x,d.y));}
vec3 env(vec3 r){vec3 c=mix(uB*.55,uA*1.05,smoothstep(-.7,.8,r.y));
 float s=bx(r.xy,vec2(-.62,.12),vec2(.13,.62),.06)*1.1+bx(r.xy,vec2(.74,.05),vec2(.05,.55),.04)*.8+smoothstep(.8,.97,r.y)*.6;return c+vec3(1.,.99,.96)*s*step(-.35,r.z);}
float fr(float c){return pow(1.-clamp(c,0.,1.),4.);}
vec3 bend(vec2 d,float ca){vec2 u=gl_FragCoord.xy/uRes;return vec3(texture(uBack,u+d*(1.-ca)).r,texture(uBack,u+d).g,texture(uBack,u+d*(1.+ca)).b);}
`;
const FS={
/* backdrop: colour, wall of type, wipe between moods, ripple under the finger */
bg:`uniform sampler2D uW0,uW1;uniform vec4 uD0,uD1;uniform vec3 uA0,uB0,uC0;uniform vec3 uPtr;uniform vec2 uVel;uniform float uMix,uRow,uShift,uType,uDpr,uFade,uSide;uniform vec2 uMid;
vec4 wall(sampler2D w,vec4 d,vec2 p,vec3 a,vec3 b,vec3 c){
 vec2 q=(p-uMid)/uRes.y;vec3 col=mix(a,b,max(smoothstep(.05,1.,length(q*vec2(.95,1.05))),.82*smoothstep(uFade+.12*uRes.y,uFade-.16*uRes.y,p.y)));
 float pitch=d.y*1.2,y=(uRow-d.y*.5-p.y)/pitch,r=floor(y+.5),v=(y-r)*1.2+.5;
 float dir=mod(r,2.)<.5?1.:-1.;float x=p.x/d.x+d.z+(r==0.?0.:r*.37+dir*uShift/d.x*uDpr);
 float ink=v>0.&&v<1.?textureGrad(w,vec2(x,v),vec2(1./d.x,0.),vec2(0.,1./d.y)).a:0.;
 float quiet=smoothstep(uFade-.09*uRes.y,uFade+.06*uRes.y,p.y)*(r==0.?1.:mix(1.,smoothstep(uSide,uSide+.12*uRes.x,p.x),step(1.,uSide)));
 return vec4(mix(col,c,ink*(r==0.?1.:.13)*quiet*uType),1.);}
void main(){vec2 p=gl_FragCoord.xy;vec2 e=(p-uPtr.xy)/uRes.y;float f=exp(-dot(e,e)*26.);
 p-=uVel*f*uRes.y;p+=normalize(e+1e-4)*sin(length(e)*46.-uTime*7.)*f*uPtr.z*.012*uRes.y;
 float m=0.;if(uMix<1.){vec2 k=(p-uMid)/uRes.y;float an=atan(k.y,k.x),L=length(k)+.025*sin(an*5.+uTime*2.)+.012*sin(an*11.-uTime*3.);float R=uMix*(length(uRes)/uRes.y+.1);
  m=smoothstep(R,R-.012,L);float rim=smoothstep(.13,0.,abs(L-R));p+=normalize(k+1e-4)*rim*.05*uRes.y;}else m=1.;
 vec4 c=m<1.?wall(uW0,uD0,p,uA0,uB0,uC0):vec4(0.);if(m>0.)c=mix(c,wall(uW1,uD1,p,uA,uB,uC),m);
 float g=fract(sin(dot(gl_FragCoord.xy,vec2(12.9898,78.233)))*43758.5453);o=vec4(c.rgb+(g-.5)*.012,1.);}`,
copy:`void main(){o=texture(uBack,gl_FragCoord.xy/uRes);}`,
/* carton: printed front and back, plain green sides with the seal band carried round */
box:`uniform vec3 uHalf;void main(){vec3 n=normalize(vN),v=normalize(uCam-vW);vec3 a=abs(vL)/uHalf;vec3 c;
 bool front=a.z>.999;if(front)c=texture(uTex,vT).rgb;else if(a.y>.999)c=vec3(.06,.45,.2);
 else{vec2 u=vT;c=vec3(.07,.49,.22);float d=min(min(u.x,1.-u.x)*uHalf.z*2.,min(u.y,1.-u.y)*2.);c=mix(c,vec3(.03,.05,.42),smoothstep(.058,.064,d)*smoothstep(.1,.094,d));c=mix(c,vec3(.95,.97,.94),smoothstep(.1,.104,d));if(abs(u.y-.268)<.0165)c=vec3(.82,.05,.05);}
 float l=.62+.42*max(dot(n,normalize(vec3(-.45,.55,.8))),0.);vec3 r=reflect(-v,n);
 float e=smoothstep(.012,0.,min(min((1.-a.x)*uHalf.x+step(a.x,a.z*.0+.0)*0.,(1.-a.y)*uHalf.y)+(front?0.:1.),1.));
 o=vec4(c*l*mix(vec3(1.),uA*1.5+.35,.16)+env(r)*(.045+.35*fr(dot(n,v)))+e*.12,1.);}`,
/* glass: bends what is behind it, colours at the edges, oil with a level that sloshes */
glass:`uniform float uLevel,uSlosh,uInside,uPx;uniform vec3 uOil;void main(){vec3 v=normalize(uCam-vW),n=normalize(vN);if(!gl_FrontFacing)n=-n;
 n=normalize(n+.035*vec3(sin(vL.y*9.+vL.x*5.),cos(vL.x*11.+vL.y*6.),0.));
 float c=dot(n,v),lev=uLevel+uSlosh*vL.x*1.6+.006*sin(vL.x*22.+uTime*4.)*abs(uSlosh)*8.,oil=smoothstep(.006,-.006,vL.y-lev);
 if(uInside>.5){float s=pow(max(dot(reflect(-v,n),normalize(vec3(.5,.35,.8))),0.),24.);o=vec4(vec3(1.)*(s*.35+fr(c)*.25),(s*.35+fr(c)*.3));return;}
 float base=smoothstep(.17,.03,vL.y);vec2 d=-n.xy*(mix(.16,.34,oil)+base*.25)*(1.1-.5*c)*uPx/uRes;d.x+=oil*vL.x*.1*uPx/uRes.x;
 vec3 b=bend(d,.07);vec3 tint=mix(vec3(.93,.985,.96),uOil,oil);float edge=pow(1.-clamp(c,0.,1.),1.7);
 b*=mix(vec3(1.),tint,.75);b=mix(b,b*vec3(.38,.62,.54),edge*.85);b+=vec3(.1,.14,.12)*(oil*.2+.12);
 b+=smoothstep(.014,.0,abs(vL.y-lev))*.3*step(.02,vL.y);b+=base*.12*(.5+.5*sin(vL.x*60.+vL.y*90.));
 o=vec4(b+env(reflect(-v,n))*(.17+.8*fr(c))+pow(max(dot(reflect(-v,n),normalize(vec3(-.5,.5,.75))),0.),70.)*.9,1.);}`,
label:`void main(){vec3 n=normalize(vN),v=normalize(uCam-vW);vec3 c;if(gl_FrontFacing)c=texture(uTex,vT).rgb;else{n=-n;c=abs(vT.y-.5)>.405?vec3(.2,.5,.33):vec3(.72,.84,.78);}
 float l=.66+.42*max(dot(n,normalize(vec3(-.4,.45,.85))),0.);o=vec4(c*l+env(reflect(-v,n))*(.04+.45*fr(dot(n,v))),1.);}`,
cap:`void main(){vec3 n=normalize(vN),v=normalize(uCam-vW);float a=atan(vL.z,vL.x);if(abs(n.y)<.5&&vL.y>1.27)n=normalize(n+.22*sin(a*30.)*vec3(-sin(a),0.,cos(a)));
 vec3 r=reflect(-v,n);o=vec4(vec3(.022,.028,.03)+env(r)*(.075+.5*fr(dot(n,v)))+vec3(.03)*max(n.y,0.),1.);}`,
/* leaf: veins drawn from its own coordinates, light shining through */
leaf:`uniform vec3 uK,uK2;uniform float uVein;void main(){vec3 n=normalize(vN),v=normalize(uCam-vW);if(!gl_FrontFacing)n=-n;float x=abs(vT.x),y=vT.y;
 float k=(y*uVein-x*2.2),w=abs(fract(k)-.5);float side=smoothstep(.1,.0,w)*(1.-x)*.8,mid=smoothstep(.07,.0,x);float vein=max(side*.55,mid);
 n=normalize(n+vec3(0.,(fract(k)-.5)*.5*(1.-x),0.));vec3 c=mix(uK,uK2,smoothstep(.1,1.,x)*.55+.35*y)+vein*.16;
 vec3 L=normalize(vec3(-.45,.6,.75));float d=max(dot(n,L),0.),back=max(dot(-n,L),0.);o=vec4(c*(.42+.75*d)+c*back*.5+pow(max(dot(reflect(-L,n),v),0.),18.)*.22+env(reflect(-v,n))*.05,1.);}`,
berry:`uniform vec3 uK;void main(){vec3 n=normalize(vN),v=normalize(uCam-vW),L=normalize(vec3(-.45,.6,.75));vec3 p=normalize(vL);float a=atan(p.z,p.x),star=smoothstep(.02,-.02,acos(clamp(p.y,-1.,1.))-(.26+.13*cos(a*5.)));
 vec3 c=mix(uK,uK*.35,star);o=vec4(c*(.38+.8*max(dot(n,L),0.))+env(reflect(-v,n))*(.1+.6*fr(dot(n,v)))+pow(max(dot(reflect(-L,n),v),0.),60.)*.7+uK*.25*fr(dot(n,v)),1.);}`,
/* clear drops and camphor crystals */
clear:`uniform vec3 uK;uniform float uPx,uFlat;void main(){vec3 n=uFlat>.5?normalize(cross(dFdx(vW),dFdy(vW))):normalize(vN),v=normalize(uCam-vW);float c=dot(n,v);
 vec3 b=bend(-n.xy*(uFlat>.5?.22:.3)*uPx/uRes,.08);b=mix(b,uK,uFlat>.5?.34+.3*n.y:.1);b*=mix(1.,.62,pow(1.-clamp(c,0.,1.),2.)*(1.-uFlat));
 o=vec4(b+env(reflect(-v,n))*(.14+.8*fr(c))+pow(max(dot(reflect(-v,n),normalize(vec3(-.5,.6,.65))),0.),50.)+.05,1.);}`};

/* ---- shapes ---- */
const mesh=()=>({p:[],n:[],t:[],i:[]});
/* point k of a rounded rectangle, half size w by d, corner radius r */
const ring=(w,d,r,seg=9)=>{const o=[];r=Math.min(r,w,d);for(let c=0;c<4;c++){const cx=(c===0||c===3?1:-1)*(w-r),cz=(c<2?1:-1)*(d-r);for(let s=0;s<=seg;s++){const a=(c+s/seg)*Math.PI/2;o.push([cx+Math.cos(a)*r,cz+Math.sin(a)*r,Math.cos(a),Math.sin(a)])}}return o};
/* stack of rings [y,w,d,r]; keep=x limits it to the front face, for the label */
const loft=(rows,o={})=>{const m=mesh(),R=rows.map(q=>ring(q[1],q[2],q[3]));let N=R[0].length;
 const pick=o.front?[...Array(N/2).keys()]:[...Array(N).keys(),0];
 rows.forEach((q,j)=>{const a=rows[Math.max(0,j-1)],b=rows[Math.min(rows.length-1,j+1)],y0=a[0],y1=b[0],ra=R[Math.max(0,j-1)],rb=R[Math.min(rows.length-1,j+1)];
  for(const k of pick){const v=R[j][k],dx=rb[k][0]-ra[k][0],dz=rb[k][1]-ra[k][1],sl=dx*v[2]+dz*v[3],dy=y1-y0,l=Math.hypot(dy,sl)||1;m.p.push(v[0],q[0],v[1]);m.n.push(v[2]*dy/l,-sl/l,v[3]*dy/l);m.t.push(.5+v[0]/(2*q[1]),1-(q[0]-rows[0][0])/(rows.at(-1)[0]-rows[0][0]))}});
 const W=pick.length;for(let j=0;j<rows.length-1;j++)for(let k=0;k<W-1;k++){const a=j*W+k,b=a+1,c=a+W,d=c+1;m.i.push(a,c,b,b,c,d)}
 const lid=(j,up)=>{const s=m.p.length/3;m.p.push(0,rows[j][0],0);m.n.push(0,up,0);m.t.push(.5,.5);R[j].forEach(v=>{m.p.push(v[0],rows[j][0],v[1]);m.n.push(0,up,0);m.t.push(.5,.5)});for(let k=0;k<N;k++){const a=s+1+k,b=s+1+(k+1)%N;up>0?m.i.push(s,b,a):m.i.push(s,a,b)}};
 if(o.top)lid(rows.length-1,1);if(o.bottom)lid(0,-1);return m};
const S=2/1100,row=(y,w,d,r)=>[y*S,w*S,d*S,r*S];
/* measured from the product photo, in its pixels */
const glass=()=>loft([[0,138,80,24],[3,146,87,30],[10,153,93,34],[22,155,95,36],[300,155,95,36],[575,155,95,36],[600,153,94,38],[618,147,91,42],[634,136,86,50],[646,120,80,58],[656,100,74,62],[664,82,69,66],[672,70,65,65],[681,64,64,64],[690,62,62,62],[696,66,66,66],[699,73,73,73],[705,76,76,76],[711,73,73,73],[714,64,64,64],[722,60,60,60]].map(a=>row(...a)),{bottom:1});
const label=()=>loft([[141,157,97,37],[300,157,97,37],[459,157,97,37]].map(a=>row(...a)),{front:1});
const cap=()=>loft([[713,64,64,64],[714,68,68,68],[722,69,69,69],[726,65,65,65],[728,62,62,62],[780,58,58,56],[832,54,54,50],[840,52,52,48],[845,46,46,43]].map(a=>row(...a)),{top:1,bottom:1});
const HB=[.346,1,.225];
const carton=()=>{const m=mesh(),[x,y,z]=HB,f=(a,b,c,d,n)=>{const s=m.p.length/3;[a,b,c,d].forEach(q=>{m.p.push(...q);m.n.push(...n)});m.t.push(0,1,1,1,1,0,0,0);m.i.push(s,s+1,s+2,s,s+2,s+3)};
 f([-x,-y,z],[x,-y,z],[x,y,z],[-x,y,z],[0,0,1]);f([x,-y,-z],[-x,-y,-z],[-x,y,-z],[x,y,-z],[0,0,-1]);f([x,-y,z],[x,-y,-z],[x,y,-z],[x,y,z],[1,0,0]);f([-x,-y,-z],[-x,-y,z],[-x,y,z],[-x,y,-z],[-1,0,0]);f([-x,y,z],[x,y,z],[x,y,-z],[-x,y,-z],[0,1,0]);f([-x,-y,-z],[x,-y,-z],[x,-y,z],[-x,-y,z],[0,-1,0]);return m};
const ball=(fx=(p)=>p)=>{const m=mesh(),U=28,V=18;for(let j=0;j<=V;j++)for(let i=0;i<=U;i++){const a=i/U*Math.PI*2,b=j/V*Math.PI,n=[Math.sin(b)*Math.cos(a),Math.cos(b),Math.sin(b)*Math.sin(a)];m.p.push(...fx(n));m.n.push(...n);m.t.push(i/U,j/V)}for(let j=0;j<V;j++)for(let i=0;i<U;i++){const a=j*(U+1)+i,c=a+U+1;m.i.push(a,a+1,c,a+1,c+1,c)}return m};
const drop=()=>ball(([x,y,z])=>{const k=y>0?1-.62*y*y:1;return[x*k,y>0?y*1.55:y,z*k]});
const leaf=(w,teeth,curl,sick)=>{const m=mesh(),A=48,B=12;const P=(u,v)=>{const s=Math.pow(Math.sin(Math.PI*Math.pow(v,.8)),.85)*w*(1+(teeth?teeth*(((v*13)%1)-.5)*Math.abs(u)**6:0));const x=u*s;return[x+sick*Math.sin(v*3.1),v*2-1,curl*(v-.5)*(v-.5)*4-Math.abs(x)*.42+.05*Math.sin(v*9+u*2)]};
 for(let j=0;j<=A;j++)for(let i=0;i<=B;i++){const u=i/B*2-1,v=j/A,e=.01,q=P(u,v),a=P(u+e,v),b=P(u,Math.min(1,v+e)),b0=P(u,Math.max(0,v-e));const X=a.map((k,z)=>k-q[z]),Y=b.map((k,z)=>k-b0[z]);let n=[X[1]*Y[2]-X[2]*Y[1],X[2]*Y[0]-X[0]*Y[2],X[0]*Y[1]-X[1]*Y[0]],l=Math.hypot(...n);n=l<1e-7?[0,0,1]:n.map(k=>k/l);m.p.push(...q);m.n.push(...n);m.t.push(u,v)}
 for(let j=0;j<A;j++)for(let i=0;i<B;i++){const a=j*(B+1)+i,c=a+B+1;m.i.push(a,a+1,c,a+1,c+1,c)}return m};
const crystal=()=>loft([[-1,.16,.16,.1],[-.62,.5,.5,.3],[.5,.46,.5,.3],[1,.12,.2,.1]].map(r=>r),{top:1,bottom:1});
const hexa=()=>{const m=mesh(),R=[[-1,.12],[-.6,.5],[.55,.46],[1,.1]];R.forEach(([y,r])=>{for(let k=0;k<6;k++){const a=k*Math.PI/3;m.p.push(Math.cos(a)*r,y,Math.sin(a)*r);m.n.push(Math.cos(a),0,Math.sin(a));m.t.push(0,0)}});for(let j=0;j<3;j++)for(let k=0;k<6;k++){const a=j*6+k,b=j*6+(k+1)%6;m.i.push(a,a+6,b,b,a+6,b+6)}for(let k=1;k<5;k++){m.i.push(0,k,k+1);m.i.push(18,18+k+1,18+k)}return m};

/* ---- small matrix kit ---- */
const mul=(a,b)=>{const o=new Float32Array(16);for(let c=0;c<4;c++)for(let r=0;r<4;r++)o[c*4+r]=a[r]*b[c*4]+a[4+r]*b[c*4+1]+a[8+r]*b[c*4+2]+a[12+r]*b[c*4+3];return o};
const trs=(x,y,z,rx,ry,rz,s)=>{const a=Math.cos(rx),b=Math.sin(rx),c=Math.cos(ry),d=Math.sin(ry),e=Math.cos(rz),f=Math.sin(rz);/* Rz*Rx*Ry */
 return new Float32Array([s*(e*c-f*b*d),s*(f*c+e*b*d),-s*a*d,0,-s*f*a,s*e*a,s*b,0,s*(e*d+f*b*c),s*(f*d-e*b*c),s*a*c,0,x,y,z,1])};
const hex=h=>{h=h.trim();return[1,3,5].map(i=>parseInt(h.slice(i,i+2),16)/255)};
const ease=t=>1-Math.pow(1-t,4),clamp=(v,a,b)=>Math.min(b,Math.max(a,v)),back=t=>{const c=1.4;return 1+(c+1)*Math.pow(t-1,3)+c*Math.pow(t-1,2)};
let seed=7;const rnd=()=>(seed=(seed*16807)%2147483647)/2147483647;

const KIND={drop:{m:"drop",f:"clear",k:[.93,1,.95],n:9,s:.1},mint:{m:"mint",f:"leaf",k:[.16,.62,.27],k2:[.46,.9,.42],v:9,n:10,s:.27},euca:{m:"euca",f:"leaf",k:[.36,.62,.44],k2:[.78,.92,.66],v:13,n:11,s:.34},crystal:{m:"hexa",f:"clear",k:[.92,.96,1],flat:1,n:12,s:.19},berry:{m:"ball",f:"berry",k:[.84,.05,.09],n:10,s:.13,also:"mint",each:4}};

window.AxeonHero=async(el,o={})=>{
if(el.dataset.live)return;el.dataset.live=1;
const $=s=>el.querySelector(s),$$=s=>[...el.querySelectorAll(s)];
const cv=$("canvas"),still=matchMedia("(prefers-reduced-motion:reduce)").matches;
/* leave the processor to the opening animation until it is over */
const I=document.documentElement.classList;for(let i=0;i<120&&(I.contains("intro")||I.contains("landing"));i++)await new Promise(z=>setTimeout(z,50));if(!el.isConnected)return;
const gl=cv.getContext("webgl2",{antialias:true,alpha:!!o.poster,premultipliedAlpha:true,powerPreference:"high-performance",preserveDrawingBuffer:!!o.poster});if(!gl)return;
const pic=async u=>createImageBitmap(await(window.heroPics?.[u]||fetch(u).then(r=>r.blob())));
const face='condensed 800 340px "Anek Latin"';
let boxI,labI;try{[boxI,labI]=await Promise.all([pic(el.dataset.box),pic(el.dataset.label),document.fonts.load(face).catch(()=>{})])}catch{delete window.heroPics;delete el.dataset.live;return}
if(!el.isConnected)return;

/* programs, meshes, textures */
const sh=(t,s)=>{const x=gl.createShader(t);gl.shaderSource(x,s);gl.compileShader(x);return x},vs=sh(gl.VERTEX_SHADER,VS),pr={};
for(const k in FS){const p=gl.createProgram();gl.attachShader(p,vs);const f=sh(gl.FRAGMENT_SHADER,HEAD+FS[k]);gl.attachShader(p,f);gl.linkProgram(p);pr[k]={p,f,u:{}}}
for(const k in pr){const q=pr[k];if(!gl.getProgramParameter(q.p,gl.LINK_STATUS)){console.warn("hero3d",k,gl.getShaderInfoLog(q.f));return}for(let i=0,n=gl.getProgramParameter(q.p,gl.ACTIVE_UNIFORMS);i<n;i++){const a=gl.getActiveUniform(q.p,i);q.u[a.name]=[gl.getUniformLocation(q.p,a.name),a.type]}}
const up=m=>{const v=gl.createVertexArray();gl.bindVertexArray(v);[["p",3],["n",3],["t",2]].forEach(([k,n],i)=>{gl.bindBuffer(gl.ARRAY_BUFFER,gl.createBuffer());gl.bufferData(gl.ARRAY_BUFFER,new Float32Array(m[k]),gl.STATIC_DRAW);gl.enableVertexAttribArray(i);gl.vertexAttribPointer(i,n,gl.FLOAT,false,0,0)});gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER,gl.createBuffer());gl.bufferData(gl.ELEMENT_ARRAY_BUFFER,new Uint16Array(m.i),gl.STATIC_DRAW);return{v,n:m.i.length}};
const M={quad:up({p:[-1,-1,0,3,-1,0,-1,3,0],n:[0,0,1,0,0,1,0,0,1],t:[0,0,0,0,0,0],i:[0,1,2]}),glass:up(glass()),label:up(label()),cap:up(cap()),box:up(carton()),ball:up(ball()),drop:up(drop()),mint:up(leaf(.62,.22,.34,0)),euca:up(leaf(.3,0,.5,.16)),hexa:up(hexa())};
const tex=(img,rep)=>{const t=gl.createTexture();gl.bindTexture(gl.TEXTURE_2D,t);if(img){gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA,gl.RGBA,gl.UNSIGNED_BYTE,img);gl.generateMipmap(gl.TEXTURE_2D);const x=gl.getExtension("EXT_texture_filter_anisotropic");x&&gl.texParameterf(gl.TEXTURE_2D,x.TEXTURE_MAX_ANISOTROPY_EXT,4)}
 gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MIN_FILTER,img?gl.LINEAR_MIPMAP_LINEAR:gl.LINEAR);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_WRAP_S,rep?gl.REPEAT:gl.CLAMP_TO_EDGE);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_WRAP_T,gl.CLAMP_TO_EDGE);return t};
const T={box:tex(boxI),label:tex(labI),back:tex()};
const word=w=>{const c=document.createElement("canvas"),x=c.getContext("2d");x.font=face;const m=x.measureText(w),h=Math.ceil(m.actualBoundingBoxAscent),W=Math.ceil(m.width);c.width=W+58;c.height=h;x.font=face;x.fillStyle="#fff";x.fillText(w,29,h);return{t:tex(c,1),a:c.width/h}};
const moods=$$("[data-mood]").map(b=>({b,w:word(b.dataset.word.toUpperCase()),A:hex(b.dataset.light),B:hex(b.dataset.dark),C:hex(b.dataset.ink),oil:hex(b.dataset.oil||"#e2f5ea"),kind:KIND[b.dataset.kind]?b.dataset.kind:"drop"}));

/* sizes */
let W,H,dpr,q=1,ppu,ox,oy,D,P,fbo,rb,db,rs,rowY,fade,side,midX,midY,phone;
const FOV=.42,stage=$(".h3-stage");
const size=()=>{const r=cv.getBoundingClientRect(),s=stage.getBoundingClientRect();dpr=(o.poster||Math.min(devicePixelRatio||1,2))*q;W=Math.round(r.width*dpr);H=Math.round(r.height*dpr);if(!W||!H)return;cv.width=W;cv.height=H;
 ppu=s.height/2.42;const vh=r.height/ppu;D=vh/2/Math.tan(FOV/2);ox=(s.left+s.width/2-r.left-r.width/2)/ppu;oy=-(s.top+s.height/2-r.top-r.height/2)/ppu;
 phone=r.width<821;const f=1/Math.tan(FOV/2),n=D*.3,z=D*2;P=mul(new Float32Array([f*H/W,0,0,0,0,f,0,0,0,0,(z+n)/(n-z),-1,0,0,2*z*n/(n-z),0]),trs(0,0,-D,0,0,0,1));
 midX=(s.left+s.width/2-r.left)*dpr;midY=H-(s.top+s.height/2-r.top)*dpr;const k=$(".h3-row").getBoundingClientRect();rowY=H-(k.top-r.top)*dpr;const x=$(".h3-tx").getBoundingClientRect();fade=phone?H-(x.top-r.top)*dpr:-H;side=phone?0:(x.right-r.left)*dpr*.9;
 for(const[b,t]of[[gl.TEXTURE_2D,T.back]]){gl.bindTexture(b,t);gl.texImage2D(b,0,gl.RGBA8,W,H,0,gl.RGBA,gl.UNSIGNED_BYTE,null)}
 fbo&&(gl.deleteFramebuffer(fbo),gl.deleteFramebuffer(rs),gl.deleteRenderbuffer(rb),gl.deleteRenderbuffer(db));const sm=Math.min(4,gl.getParameter(gl.MAX_SAMPLES));
 fbo=gl.createFramebuffer();gl.bindFramebuffer(gl.FRAMEBUFFER,fbo);rb=gl.createRenderbuffer();gl.bindRenderbuffer(gl.RENDERBUFFER,rb);gl.renderbufferStorageMultisample(gl.RENDERBUFFER,sm,gl.RGBA8,W,H);gl.framebufferRenderbuffer(gl.FRAMEBUFFER,gl.COLOR_ATTACHMENT0,gl.RENDERBUFFER,rb);
 db=gl.createRenderbuffer();gl.bindRenderbuffer(gl.RENDERBUFFER,db);gl.renderbufferStorageMultisample(gl.RENDERBUFFER,sm,gl.DEPTH_COMPONENT24,W,H);gl.framebufferRenderbuffer(gl.FRAMEBUFFER,gl.DEPTH_ATTACHMENT,gl.RENDERBUFFER,db);
 rs=gl.createFramebuffer();gl.bindFramebuffer(gl.FRAMEBUFFER,rs);gl.framebufferTexture2D(gl.FRAMEBUFFER,gl.COLOR_ATTACHMENT0,gl.TEXTURE_2D,T.back,0)};
/* size of one line of type: the whole word fits the width */
const dims=w=>{const h=Math.min(W*(phone?1.0:.97)/w.a,H*(phone?.165:.29));const x=h*w.a;return[x,h,.5-(phone?W/2:Math.min(midX,W/2))/x,0]};

/* state */
let mood=0,prev=0,mix=1,A=moods[0].A,B=moods[0].B,t=0,yaw=0,yv=0,turn=0,bump=0,born=0,sl=0,slv=0,zoom=1,zoomTo=1,px=0,py=0,vx=0,vy=0,press=0,shift=0,scroll=0,lastS=scrollY,parts=[];
const lerp3=(a,b,k)=>a.map((x,i)=>x+(b[i]-x)*k);
const burst=(kind,at)=>{parts.forEach(p=>p.out??=at);const add=(id,k,n,s)=>{for(let i=0;i<n;i++){const a=i*2.39996+rnd()*.5,r=phone?.55+rnd()*.75:.8+rnd()*1.25;let x=Math.cos(a)*r*(phone?.95:Math.cos(a)<0?.72:1.2);/* nothing floats across the labels */if(i%3===0&&Math.abs(x)<.98)x=(x<0?-1:1)*(.98+rnd()*.3);parts.push({k,id,at:at+.12+rnd()*.45,x,y:Math.sin(a)*Math.min(r,1.15)*.95-.05,z:i%3?-.75-rnd()*.8:.75+rnd()*.5,rx:rnd()*6.3,ry:rnd()*6.3,rz:rnd()*6.3,w:.15+rnd()*.4,s:s*(.65+rnd()*.75)*(i%3?1:1.1),ph:rnd()*6.3})}};
 const K=KIND[kind];add(kind,K,K.n,K.s);if(K.also)add(K.also,KIND[K.also],K.each,.24);if(kind!=="drop")add("drop",KIND.drop,3,.065)};
const pick=(i,user)=>{if(i===mood||!moods[i])return;prev=mood;mood=i;mix=0;burst(moods[i].kind,t);yv+=user?5:3.4;moods.forEach((m,k)=>m.b.setAttribute("aria-pressed",k===i));$$("[data-say]").forEach((s,k)=>s.hidden=k!==i);el.style.setProperty("--a",moods[i].b.dataset.light);el.style.setProperty("--b",moods[i].b.dataset.dark)};

/* drawing */
let cur;const use=(k,set)=>{const Q=pr[k];gl.useProgram(Q.p);cur=Q;const all={uP:P,uCam:[0,0,D],uA:A,uB:B,uC:moods[mood].C,uRes:[W,H],uTime:t,uBack:[0,T.back],uPx:ppu*dpr,...set};for(const n in all)put(n,all[n])};
const put=(n,v)=>{const a=cur.u[n];if(!a)return;const[l,ty]=a;if(ty===gl.SAMPLER_2D){gl.activeTexture(gl.TEXTURE0+v[0]);gl.bindTexture(gl.TEXTURE_2D,v[1]);gl.uniform1i(l,v[0])}else if(ty===gl.FLOAT_MAT4)gl.uniformMatrix4fv(l,false,v);else if(ty===gl.FLOAT)gl.uniform1f(l,v);else if(ty===gl.FLOAT_VEC2)gl.uniform2f(l,...v);else if(ty===gl.FLOAT_VEC3)gl.uniform3f(l,...v);else gl.uniform4f(l,...v)};
const draw=(m,mat)=>{mat&&put("uM",mat);gl.bindVertexArray(M[m].v);gl.drawElements(gl.TRIANGLES,M[m].n,gl.UNSIGNED_SHORT,0)};
const floats=front=>{for(const p of parts){if(p.z>0!==front)continue;let g=clamp((t-p.at)/1.1,0,1);if(g<=0)continue;let k=back(g),e=ease(g);if(p.out!=null){const x=clamp((t-p.out)/.55,0,1);k*=1-x*x;e*=1+x*.5;if(x>=1){p.dead=1;continue}}
 const K=p.k,b=t*p.w,dx=vx*.25*(front?1.5:.6);use(K.f,{uK:K.k,uK2:K.k2||K.k,uVein:K.v||0,uFlat:K.flat||0});
 const drop=K.m==="drop";draw(K.m,trs(ox+p.x*e+Math.sin(b+p.ph)*.05+dx+yaw*0,oy+p.y*e+Math.cos(b*1.3+p.ph)*.07+scroll*(front?1.5:.7),p.z,drop?0:p.rx+b,drop?0:p.ry+b*.8+turn*.35,drop?vx*2:p.rz,p.s*Math.max(k,0)))}parts=parts.filter(p=>!p.dead)};
const frame=()=>{const m=moods[mood],pm=moods[prev],E=1;
 gl.viewport(0,0,W,H);gl.bindFramebuffer(gl.FRAMEBUFFER,fbo);gl.clearColor(0,0,0,0);gl.clear(gl.COLOR_BUFFER_BIT|gl.DEPTH_BUFFER_BIT);gl.disable(gl.BLEND);gl.disable(gl.CULL_FACE);gl.disable(gl.DEPTH_TEST);
 use("bg",{uM:trs(0,0,0,0,0,0,1),uP:new Float32Array([1,0,0,0,0,1,0,0,0,0,1,0,0,0,0,1]),uW0:[1,pm.w.t],uW1:[2,m.w.t],uD0:dims(pm.w),uD1:dims(m.w),uA:m.A,uB:m.B,uC:m.C,uA0:pm.A,uB0:pm.B,uC0:pm.C,uPtr:[px*dpr,H-py*dpr,press],uVel:[clamp(vx,-.12,.12),clamp(vy,-.12,.12)],uMix:mix>=1?1:Math.pow(mix,1.5),uRow:rowY,uShift:shift,uType:o.poster?0:1,uDpr:dpr,uFade:fade,uSide:side,uMid:[midX,midY]});draw("quad");
 gl.enable(gl.DEPTH_TEST);
 const sway=still?0:Math.sin(t*.7)*.16,bob=still?0:Math.sin(t*1.1)*.022,z=zoom;
 const up1=(1-E)*-1.6+scroll*.55,B1=trs(ox-.37-scroll*.3,oy-.96+bob+up1+Math.sin(bump*Math.PI)*.16,.6,.04+vy*.5,yaw+turn+sway-.12,.075-vx*.6+scroll*.25,z),
 bz=trs(ox+.36+scroll*.35,oy+.0-bob+(1-E)*-2.2+scroll*.3,-.35,.03,-.36+turn*.28+(yaw*.45)-sway*.6+scroll*1.1,-.07-vx*.3-scroll*.2,.98);
 if(!o.poster)floats(false);
 use("box",{uTex:[3,T.box],uHalf:HB});draw("box",bz);
 /* the far side of the bottle, seen through the near side */
 gl.enable(gl.CULL_FACE);gl.cullFace(gl.FRONT);use("label",{uTex:[3,T.label]});draw("label",B1);
 gl.enable(gl.BLEND);gl.blendFunc(gl.ONE,gl.ONE_MINUS_SRC_ALPHA);gl.depthMask(false);const G={uLevel:1.02,uSlosh:sl,uOil:m.oil};use("glass",{...G,uInside:1});draw("glass",B1);gl.depthMask(true);gl.disable(gl.BLEND);
 gl.bindFramebuffer(gl.READ_FRAMEBUFFER,fbo);gl.bindFramebuffer(gl.DRAW_FRAMEBUFFER,rs);gl.blitFramebuffer(0,0,W,H,0,0,W,H,gl.COLOR_BUFFER_BIT,gl.NEAREST);
 gl.bindFramebuffer(gl.FRAMEBUFFER,null);gl.clear(gl.COLOR_BUFFER_BIT|gl.DEPTH_BUFFER_BIT);
 if(!o.poster){gl.disable(gl.CULL_FACE);gl.disable(gl.DEPTH_TEST);use("copy",{uM:trs(0,0,0,0,0,0,1),uP:new Float32Array([1,0,0,0,0,1,0,0,0,0,1,0,0,0,0,1])});draw("quad");gl.enable(gl.DEPTH_TEST);gl.enable(gl.CULL_FACE)}else{gl.cullFace(gl.BACK);use("box",{uTex:[3,T.box],uHalf:HB});draw("box",bz)}
 gl.cullFace(gl.BACK);use("glass",{...G,uInside:0});draw("glass",B1);use("cap");draw("cap",B1);use("label",{uTex:[3,T.label]});draw("label",B1);
 gl.disable(gl.CULL_FACE);if(!o.poster)floats(true)};
const step=dt=>{t+=dt;mix=Math.min(1,mix+dt/1.15);const m=moods[mood],pm=moods[prev],k=clamp(mix*1.8,0,1);A=lerp3(pm.A,m.A,k);B=lerp3(pm.B,m.B,k);
 if(!held){turn+=yv*dt;yv*=Math.exp(-dt*2.1);if(Math.abs(yv)<.9){const home=Math.round(turn/6.2832)*6.2832;turn+=(home-turn)*(1-Math.exp(-dt*2.2))}}
 yaw*=Math.exp(-dt*2.6);zoom+=(zoomTo-zoom)*(1-Math.exp(-dt*7));bump=Math.max(0,bump-dt*1.6);
 const a=(-sl*70-slv*3.2+clamp(yv,-9,9)*.9);slv+=a*dt;sl=clamp(sl+slv*dt,-.22,.22);
 vx*=Math.exp(-dt*5);vy*=Math.exp(-dt*5);press+=((held?1:.0)-press)*(1-Math.exp(-dt*4));
 const s=scrollY,ds=s-lastS;lastS=s;scroll=clamp(s/(H/dpr),0,1);shift+=(still?0:dt*16)+ds*.35+vx*20};

/* run only while the hero is on screen; drop resolution if the phone struggles */
let held=false,raf=0,last=0,seen=true,slow=0,cnt=0,paused=still,left=still?0:moods.length,clock=0;
const loop=n=>{raf=0;if(!el.isConnected){gl.getExtension("WEBGL_lose_context")?.loseContext();ro.disconnect();io.disconnect();removeEventListener("pointerup",release);return}if(!seen||document.hidden)return;
 const raw=(n-last)/1000,dt=clamp(raw,.001,.04);last=n;if(!paused||held||mix<1||t<3||Math.abs(yv)>.05||bump>0||press>.02||parts.some(p=>t-p.at<1.2||p.out!=null)||Math.abs(turn%6.2832)>.01){step(dt);frame()}else{const z=clamp(scrollY/(H/dpr),0,1);if(z!==scroll){lastS=scrollY;scroll=z;frame()}}
 if(raw<.2&&t>2&&cnt<200){cnt++;slow+=raw;if(cnt%50===0){if(slow/50>.024&&q>.55){q*=.78;size();frame();frame()}slow=0}}
 if(!paused&&left>0&&t>2.4){clock+=dt;if(clock>4.6){clock=0;left--;pick((mood+1)%moods.length)}}
 raf=requestAnimationFrame(loop)};
const go=()=>{if(!raf&&!o.manual){last=performance.now();raf=requestAnimationFrame(loop)}};
const io=new IntersectionObserver(([e])=>{seen=e.isIntersecting;seen&&go()});
const ro=new ResizeObserver(()=>{size();if(W){frame();frame()}});
const stop=()=>{left=0};

/* hands */
let sx,moved=0,id;const area=el;
const at=e=>{const r=cv.getBoundingClientRect();return[e.clientX-r.left,e.clientY-r.top]};
area.addEventListener("pointermove",e=>{const[x,y]=at(e),h=H/dpr;if(px||py){vx=clamp(vx+(x-px)/h*.35,-.2,.2);vy=clamp(vy+(y-py)/h*.2,-.12,.12)}const dx=x-px;px=x;py=y;if(held&&e.pointerId===id){moved+=Math.abs(dx);turn+=dx*.0115;yv=yv*.6+dx*.0115/.016*.4;go()}else if(e.pointerType==="mouse"&&!still)press=Math.max(press,.35)});
area.addEventListener("pointerdown",e=>{const[x,y]=at(e);px=x;py=y;vx=vy=0;if(e.target.closest("button,a,input"))return;held=true;id=e.pointerId;sx=x;moved=0;yv=0;stop();press=1;el.classList.add("grab");go()});
const release=e=>{if(!held||e.pointerId!==id)return;held=false;el.classList.remove("grab");if(moved>12)el.classList.add("turned");else if(e.type==="pointerup"){const s=stage.getBoundingClientRect();if(e.clientX>s.left&&e.clientX<s.right&&e.clientY>s.top&&e.clientY<s.bottom){yv+=8;bump=1;burst(moods[mood].kind,t);el.classList.add("turned")}}};
addEventListener("pointerup",release);addEventListener("pointercancel",release);
stage.addEventListener("keydown",e=>{const d={ArrowLeft:-1,ArrowRight:1}[e.key];if(d){e.preventDefault();stop();yv+=d*3.4;go()}});
moods.forEach((m,i)=>m.b.addEventListener("click",()=>{stop();pick(i,true);go()}));
$$("[data-h3-size]").forEach(b=>b.addEventListener("click",()=>{const v=parseFloat(b.dataset.label);if(v)zoomTo=clamp(.66+.34*Math.log(v/3)/Math.log(56/3),.66,1);yv+=2.4;stop();go()}));
const pb=$("[data-h3-pause]"),showPause=()=>{if(!pb)return;pb.setAttribute("aria-label",paused?pb.dataset.on:pb.dataset.off);pb.querySelectorAll("[data-i]").forEach(x=>x.hidden=(x.dataset.i==="pause")===paused)};showPause();
pb?.addEventListener("click",()=>{paused=!paused;stop();showPause();go()});
cv.addEventListener("webglcontextlost",e=>{e.preventDefault();el.classList.remove("live");raf&&cancelAnimationFrame(raf);raf=1});

size();burst(moods[0].kind,.5);
if(o.poster||o.manual){t=o.t??3;yaw=0;const run=n=>{for(let i=0;i<n*60;i++)step(1/60);frame()};frame();el.classList.add("live");return{run,pick:i=>pick(i,1),frame,set:v=>{if("turn"in v)turn=v.turn;if("yv"in v)yv=v.yv;if("held"in v)held=v.held;if("zoom"in v)zoom=zoomTo=v.zoom}}}
const begin=()=>{/* starts exactly where the still picture is, then turns once the fade is over */if(!still)setTimeout(()=>{if(!held&&!mood)yv+=7},900);frame();frame();el.classList.add("live");io.observe(el);ro.observe(cv);go()};
const root=document.documentElement;if(root.classList.contains("intro")){const mo=new MutationObserver(()=>{if(!root.classList.contains("intro")){mo.disconnect();begin()}});mo.observe(root,{attributes:true})}else begin();
};
/* start by itself on a normal page load; theme.js starts it after a section is redrawn */
const first=document.querySelector("[data-h3]");if(first&&!navigator.connection?.saveData)AxeonHero(first);
}
