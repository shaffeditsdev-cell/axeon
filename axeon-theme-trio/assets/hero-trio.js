/* Axeon three-product 3D hero. Plain WebGL2, no library and no model files: packs, leaves, cloves and cinnamon
   are built from numbers here; only the pack faces are downloaded. Without it the hero shows a still picture. */
{
const VS=`#version 300 es
precision highp float;layout(location=0)in vec3 p;layout(location=1)in vec3 n;layout(location=2)in vec2 t;
uniform mat4 uP,uM;out vec3 vN,vW,vL;out vec2 vT;
void main(){vL=p;vT=t;vN=mat3(uM)*n;vec4 w=uM*vec4(p,1.);vW=w.xyz;gl_Position=uP*w;}`;
const HEAD=`#version 300 es
precision highp float;in vec3 vN,vW,vL;in vec2 vT;out vec4 o;
uniform vec3 uCam,uA,uB,uC;uniform vec2 uRes;uniform float uTime,uFog;uniform vec3 uFogC;uniform sampler2D uBack,uTex;
/* a small photo studio: two tall softboxes, one overhead light, coloured walls */
float bx(vec2 p,vec2 c,vec2 s,float f){vec2 d=abs(p-c)-s;return smoothstep(f,-f,max(d.x,d.y));}
vec3 env(vec3 r){vec3 c=mix(uB*.55,uA*1.05,smoothstep(-.7,.8,r.y));
 float s=bx(r.xy,vec2(-.62,.12),vec2(.13,.62),.06)*1.1+bx(r.xy,vec2(.74,.05),vec2(.05,.55),.04)*.8+smoothstep(.8,.97,r.y)*.6;return c+vec3(1.,.99,.96)*s*step(-.35,r.z);}
vec4 fin(vec3 c){return vec4(mix(c,uFogC*1.25,uFog),1.);}
float fr(float c){return pow(1.-clamp(c,0.,1.),4.);}
vec3 bend(vec2 d,float ca){vec2 u=gl_FragCoord.xy/uRes;return vec3(texture(uBack,u+d*(1.-ca)).r,texture(uBack,u+d).g,texture(uBack,u+d*(1.+ca)).b);}
`;
const FS={
/* backdrop: colour, wall of type, wipe between moods, ripple under the finger */
bg:`uniform sampler2D uW0,uW1;uniform vec4 uD0,uD1;uniform vec3 uA0,uB0,uC0,uTA,uTB,uUA,uUB;uniform vec3 uPtr;uniform vec2 uVel;uniform float uF,uLine,uSlant,uRow,uShift,uType,uDpr,uFade,uSide;uniform vec2 uMid,uE;
vec3 ground(vec2 p,vec3 a,vec3 b){vec2 q=(p-uMid)/uRes.y;return mix(a,b,max(smoothstep(.08,1.05,length(q*vec2(.95,1.05))),.86*smoothstep(uFade+.12*uRes.y,uFade-.16*uRes.y,p.y)));}
vec3 wall(sampler2D w,vec4 d,vec2 p,vec3 a,vec3 b,vec3 c,float push){
 vec3 col=ground(p,a,b);float pitch=d.y*1.2,y=(uRow-d.y*.5-p.y)/pitch,r=floor(y+.5),v=(y-r)*1.2+.5;
 float dir=mod(r,2.)<.5?1.:-1.;float x=(p.x-push)/d.x+d.z+(r==0.?0.:r*.37+dir*uShift/d.x*uDpr);
 float ink=v>0.&&v<1.?textureGrad(w,vec2(x,v),vec2(1./d.x,0.),vec2(0.,1./d.y)).a:0.;
 float quiet=smoothstep(uFade-.09*uRes.y,uFade+.06*uRes.y,p.y)*(r==0.?1.:mix(1.,smoothstep(uSide,uSide+.12*uRes.x,p.x),step(1.,uSide)));
 return mix(col,c,ink*(r==0.?1.:.13)*quiet*uType*(1.-smoothstep(0.,.5,uLine)));}
void main(){vec2 p=gl_FragCoord.xy;vec2 e=(p-uPtr.xy)/uRes.y;float f=exp(-dot(e,e)*26.);
 p-=uVel*f*uRes.y;p+=normalize(e+1e-4)*sin(length(e)*46.-uTime*7.)*f*uPtr.z*.012*uRes.y;
 float lean=p.x-uSlant*(p.y-.5*uRes.y),span=uRes.x+uSlant*uRes.y;
 /* the next colour slides in along a line that leans like the long leg of the logo's X */
 float ed=.5*(uRes.x+span)-uF*span,near=uF>0.&&uF<1.?smoothstep(.1*uRes.y,0.,abs(lean-ed)):0.;p.x+=near*.03*uRes.y*sign(lean-ed);
 float m=uF<=0.?0.:smoothstep(ed-1.,ed+1.,lean);
 vec3 c=vec3(0.);if(m<1.)c=wall(uW0,uD0,p,uA0,uB0,uC0,-uF*uRes.x*.45);if(m>0.)c=mix(c,wall(uW1,uD1,p,uA,uB,uC,(1.-uF)*uRes.x*.45),m);
 if(uLine>0.){float g=1.-uLine,e1=mix(uE.x,.5*(uRes.x+span)+2.,g),e2=mix(uE.y,.5*(uRes.x+span)+.35*uRes.x,g);
  vec3 t1=ground(p,uTA,uTB),t2=ground(p,uUA,uUB);c=mix(c,t1,smoothstep(e1-1.,e1+1.,lean));c=mix(c,t2,smoothstep(e2-1.,e2+1.,lean));}
 float g=fract(sin(dot(gl_FragCoord.xy,vec2(12.9898,78.233)))*43758.5453);o=vec4(c+(g-.5)*.012,1.);}`,
copy:`void main(){o=texture(uBack,gl_FragCoord.xy/uRes);}`,
/* carton: printed front and back, plain green sides with the seal band carried round */
box:`uniform vec3 uHalf,uEdge;uniform sampler2D uSide,uTop;uniform float uPlain;void main(){vec3 n=normalize(vN),v=normalize(uCam-vW);vec3 a=abs(vL)/uHalf;vec3 c;
 bool front=a.z>.999;if(front)c=texture(uTex,vT).rgb;else if(uPlain<.5)c=a.y>.999?texture(uTop,vec2(vT.x,vT.y)).rgb:texture(uSide,vT).rgb;else if(a.y>.999)c=vec3(.06,.45,.2);
 else{vec2 u=vT;c=vec3(.07,.49,.22);float d=min(min(u.x,1.-u.x)*uHalf.z*2.,min(u.y,1.-u.y)*2.);c=mix(c,vec3(.03,.05,.42),smoothstep(.058,.064,d)*smoothstep(.1,.094,d));c=mix(c,vec3(.95,.97,.94),smoothstep(.1,.104,d));if(abs(u.y-.268)<.0165)c=vec3(.82,.05,.05);}
 float l=.62+.42*max(dot(n,normalize(vec3(-.45,.55,.8))),0.);vec3 r=reflect(-v,n);
 o=fin(c*l*mix(vec3(1.),uA*1.5+.35,.12)+env(r)*(.045+.35*fr(dot(n,v))));}`,
/* glass: bends what is behind it, colours at the edges, oil with a level that sloshes */
glass:`uniform float uLevel,uSlosh,uPx,uThick;uniform vec3 uOil,uBody;void main(){vec3 v=normalize(uCam-vW),n=normalize(vN);if(!gl_FrontFacing)n=-n;
 n=normalize(n+.035*vec3(sin(vL.y*9.+vL.x*5.),cos(vL.x*11.+vL.y*6.),0.));
 float c=dot(n,v),lev=uLevel+uSlosh*vL.x*1.6+.006*sin(vL.x*22.+uTime*4.)*abs(uSlosh)*8.,oil=smoothstep(.006,-.006,vL.y-lev);
 float base=smoothstep(.17,.03,vL.y);vec2 d=-n.xy*(mix(.16,.34,oil)+base*.25)*(1.1-.5*c)*uPx/uRes;d.x+=oil*vL.x*.1*uPx/uRes.x;
 vec3 b=bend(d,.07);vec3 tint=mix(vec3(.93,.985,.96),uOil,oil);float edge=pow(1.-clamp(c,0.,1.),1.7);
 b*=mix(vec3(1.),tint,.75);b=mix(b,b*vec3(.38,.62,.54),edge*.85);b+=vec3(.1,.14,.12)*(oil*.2+.12);
 b+=smoothstep(.014,.0,abs(vL.y-lev))*.3*step(.02,vL.y);b+=base*.12*(.5+.5*sin(vL.x*60.+vL.y*90.));
 if(uThick>0.){float l=.5+.6*max(dot(n,normalize(vec3(-.45,.45,.8))),0.);b=mix(b,uBody*l*(1.+.25*sin(vL.x*3.+vL.y*5.)),.86*uThick);b=mix(b,b*vec3(.55,.42,.35),edge*.7);}
 o=fin(b+env(reflect(-v,n))*(.17+.8*fr(c))+pow(max(dot(reflect(-v,n),normalize(vec3(-.5,.5,.75))),0.),70.)*.9);}`,
label:`uniform vec3 uFlatC,uInC;void main(){vec3 n=normalize(vN),v=normalize(uCam-vW);vec3 c;if(gl_FrontFacing){c=texture(uTex,clamp(vT,0.,1.)).rgb;if(uFlatC.r>=0.)c=mix(c,uFlatC,smoothstep(.485,.515,abs(vT.x-.5)));}else{n=-n;c=uInC.r>=0.?uInC:uFlatC.r>=0.?uFlatC*.6:abs(vT.y-.5)>.405?vec3(.2,.5,.33):vec3(.72,.84,.78);}
 float l=.66+.42*max(dot(n,normalize(vec3(-.4,.45,.85))),0.);o=fin(c*l+env(reflect(-v,n))*(.04+.45*fr(dot(n,v))));}`,
cap:`uniform vec3 uCap;uniform float uRibs,uRibY;void main(){vec3 n=normalize(vN),v=normalize(uCam-vW);float a=atan(vL.z,vL.x);if(abs(n.y)<.5&&vL.y>uRibY)n=normalize(n+.22*sin(a*uRibs)*vec3(-sin(a),0.,cos(a)));
 vec3 r=reflect(-v,n);float l=.6+.55*max(dot(n,normalize(vec3(-.45,.6,.75))),0.);o=fin(uCap*l+env(r)*(.075+.5*fr(dot(n,v)))+vec3(.03)*max(n.y,0.));}`,
/* leaf: veins drawn from its own coordinates, light shining through */
leaf:`uniform vec3 uK,uK2;uniform float uVein;void main(){vec3 n=normalize(vN),v=normalize(uCam-vW);if(!gl_FrontFacing)n=-n;float x=abs(vT.x),y=vT.y;
 float k=(y*uVein-x*2.2),w=abs(fract(k)-.5);float side=smoothstep(.1,.0,w)*(1.-x)*.8,mid=smoothstep(.07,.0,x);float vein=max(side*.55,mid);
 n=normalize(n+vec3(0.,(fract(k)-.5)*.5*(1.-x),0.));vec3 c=mix(uK,uK2,smoothstep(.1,1.,x)*.55+.35*y)+vein*.16;
 vec3 L=normalize(vec3(-.45,.6,.75));float d=max(dot(n,L),0.),back=max(dot(-n,L),0.);o=vec4(c*(.42+.75*d)+c*back*.5+pow(max(dot(reflect(-L,n),v),0.),18.)*.22+env(reflect(-v,n))*.05,1.);}`,
wood:`uniform vec3 uK,uK2;void main(){vec3 n=normalize(vN),v=normalize(uCam-vW),L=normalize(vec3(-.45,.6,.75));if(!gl_FrontFacing)n=-n;float g=sin(vT.x*64.+sin(vL.y*7.)*2.)*.5+.5,h=fract(sin(dot(floor(vT*vec2(70.,24.)),vec2(12.99,78.2)))*43758.5);
 vec3 c=mix(uK,uK2,g*.55+h*.3)*(gl_FrontFacing?1.:.6);n=normalize(n+vec3((g-.5)*.35,0.,0.));float d=dot(n,L);o=vec4(c*(.42+.85*max(d,0.))+uK2*.25*pow(max(dot(reflect(-L,n),v),0.),14.)+env(reflect(-v,n))*.05,1.);}`,
/* clear drops and camphor crystals */
clear:`uniform vec3 uK;uniform float uPx,uFlat,uStain;void main(){vec3 n=uFlat>.5?normalize(cross(dFdx(vW),dFdy(vW))):normalize(vN),v=normalize(uCam-vW);float c=dot(n,v);
 vec3 b=bend(-n.xy*(uFlat>.5?.22:.3)*uPx/uRes,.08);b=mix(b,uK,uFlat>.5?.34+.3*n.y:mix(.1,.55,uStain));b*=mix(1.,.62,pow(1.-clamp(c,0.,1.),2.)*(1.-uFlat));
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
const carton=hb=>{const m=mesh(),[x,y,z]=hb,f=(a,b,c,d,n)=>{const s=m.p.length/3;[a,b,c,d].forEach(q=>{m.p.push(...q);m.n.push(...n)});m.t.push(0,1,1,1,1,0,0,0);m.i.push(s,s+1,s+2,s,s+2,s+3)};
 f([-x,-y,z],[x,-y,z],[x,y,z],[-x,y,z],[0,0,1]);f([x,-y,-z],[-x,-y,-z],[-x,y,-z],[x,y,-z],[0,0,-1]);f([x,-y,z],[x,-y,-z],[x,y,-z],[x,y,z],[1,0,0]);f([-x,-y,-z],[-x,-y,z],[-x,y,z],[-x,y,-z],[-1,0,0]);f([-x,y,z],[x,y,z],[x,y,-z],[-x,y,-z],[0,1,0]);f([-x,-y,-z],[x,-y,-z],[x,-y,z],[-x,-y,z],[0,-1,0]);return m};
const ball=(fx=(p)=>p)=>{const m=mesh(),U=28,V=18;for(let j=0;j<=V;j++)for(let i=0;i<=U;i++){const a=i/U*Math.PI*2,b=j/V*Math.PI,n=[Math.sin(b)*Math.cos(a),Math.cos(b),Math.sin(b)*Math.sin(a)];m.p.push(...fx(n));m.n.push(...n);m.t.push(i/U,j/V)}for(let j=0;j<V;j++)for(let i=0;i<U;i++){const a=j*(U+1)+i,c=a+U+1;m.i.push(a,a+1,c,a+1,c+1,c)}return m};
const drop=()=>ball(([x,y,z])=>{const k=y>0?1-.62*y*y:1;return[x*k,y>0?y*1.55:y,z*k]});
const leaf=(w,teeth,curl,sick)=>{const m=mesh(),A=48,B=12;const P=(u,v)=>{const s=Math.pow(Math.sin(Math.PI*Math.pow(v,.8)),.85)*w*(1+(teeth?teeth*(((v*13)%1)-.5)*Math.abs(u)**6:0));const x=u*s;return[x+sick*Math.sin(v*3.1),v*2-1,curl*(v-.5)*(v-.5)*4-Math.abs(x)*.42+.05*Math.sin(v*9+u*2)]};
 for(let j=0;j<=A;j++)for(let i=0;i<=B;i++){const u=i/B*2-1,v=j/A,e=.01,q=P(u,v),a=P(u+e,v),b=P(u,Math.min(1,v+e)),b0=P(u,Math.max(0,v-e));const X=a.map((k,z)=>k-q[z]),Y=b.map((k,z)=>k-b0[z]);let n=[X[1]*Y[2]-X[2]*Y[1],X[2]*Y[0]-X[0]*Y[2],X[0]*Y[1]-X[1]*Y[0]],l=Math.hypot(...n);n=l<1e-7?[0,0,1]:n.map(k=>k/l);m.p.push(...q);m.n.push(...n);m.t.push(u,v)}
 for(let j=0;j<A;j++)for(let i=0;i<B;i++){const a=j*(B+1)+i,c=a+B+1;m.i.push(a,a+1,c,a+1,c+1,c)}return m};
/* a label wrapped round a jar: the photographed part covers `cover` radians of the front */
const wrap=(rad,y0,y1,cover,turn=0)=>{const m=mesh(),A=72;for(let j=0;j<2;j++)for(let i=0;i<=A;i++){const a=i/A*Math.PI*2-Math.PI,x=Math.sin(a+turn),z=Math.cos(a+turn);m.p.push(x*rad,j?y1:y0,z*rad);m.n.push(x,0,z);m.t.push(.5+a/cover,1-j)}for(let i=0;i<A;i++)m.i.push(i,i+1,i+A+1,i+1,i+A+2,i+A+1);return m};
const round=rows=>rows.map(([y,r])=>[y,r,r,r]);
const jar=()=>loft(round([[0,.35],[.012,.385],[.035,.41],[.075,.425],[.12,.428],[.62,.428],[.67,.422],[.71,.405],[.74,.378],[.765,.352],[.79,.345],[.83,.345]]),{bottom:1});
const jarCap=()=>loft(round([[.775,.374],[.78,.383],[.79,.386],[.97,.38],[.995,.374],[1.012,.36],[1.02,.335],[1.021,.3]]),{top:1,bottom:1});
/* dried clove: stalk, four sepals, round bud */
const clove=()=>{const m=loft(round([[-1,.07],[-.96,.1],[-.5,.125],[0,.15],[.28,.19],[.42,.25]]),{bottom:1}),add=(g,f)=>{const s=m.p.length/3;for(let i=0;i<g.p.length;i+=3){const[p,n]=f([g.p[i],g.p[i+1],g.p[i+2]],[g.n[i],g.n[i+1],g.n[i+2]]);m.p.push(...p);m.n.push(...n)}m.t.push(...g.t);g.i.forEach(k=>m.i.push(k+s))};
 add(ball(),(p,n)=>[[p[0]*.24,.62+p[1]*.24,p[2]*.24],n]);for(let k=0;k<4;k++){const a=k*Math.PI/2+.4,c=Math.cos(a),d=Math.sin(a);add(ball(),(p,n)=>{const x=p[0]*.2+.25,y=p[1]*.07+.42+x*.35,z=p[2]*.1;return[[x*c-z*d,y,x*d+z*c],[n[0]*c-n[2]*d,n[1],n[0]*d+n[2]*c]]})}return m};
/* cinnamon quill: a sheet rolled in from both sides */
const bark=()=>{const m=mesh(),A=60,B=6;const P=u=>{const k=Math.abs(u),a=k*5.6,r=.26-.15*k,g=u<0?-1:1;return[g*(.2-Math.cos(a)*r+.02),Math.sin(a)*r-.02]};for(let j=0;j<=B;j++)for(let i=0;i<=A;i++){const u=i/A*2-1,p=P(u),a=P(u-.02),b=P(u+.02),dx=b[0]-a[0],dz=b[1]-a[1],l=Math.hypot(dx,dz)||1;m.p.push(p[0],(j/B*2-1)*1.05,p[1]);m.n.push(dz/l,0,-dx/l);m.t.push(i/A,j/B)}for(let j=0;j<B;j++)for(let i=0;i<A;i++){const a=j*(A+1)+i,c=a+A+1;m.i.push(a,a+1,c,a+1,c+1,c)}return m};
/* measured from the maker's pack photo, in its pixels */
const Q=.00136,rq=a=>a.map(k=>k*Q);
const siangGlass=()=>loft([[0,190,158,30],[6,200,167,36],[16,206,171,40],[40,208,172,40],[480,208,172,40],[930,208,172,40],[960,200,168,48],[985,180,158,62],[1008,150,140,90],[1025,130,130,130],[1045,123,123,123],[1072,123,123,123],[1080,132,132,132],[1090,140,140,140],[1108,140,140,140],[1116,130,130,130],[1122,125,125,125]].map(rq),{bottom:1});
const siangCap=()=>loft([[1118,132,132,132],[1120,139,139,139],[1142,139,139,139],[1146,133,133,120],[1150,131,131,90],[1370,128,128,86],[1384,122,122,84],[1391,112,112,80]].map(rq),{top:1,bottom:1});
const plate=(w,y0,y1,z)=>()=>({p:[-w,y0,z,w,y0,z,w,y1,z,-w,y1,z],n:[0,0,1,0,0,1,0,0,1,0,0,1],t:[0,1,1,1,1,0,0,0],i:[0,1,2,0,2,3]});

const SHAPE={axeGlass:glass,axeLabel:label,axeCap:cap,jar,jarCap,jarLabel:()=>wrap(.433,.1,.63,2.34,-.2),siangGlass,siangCap,siangLabel:plate(182*Q,72*Q,900*Q,174*Q)};

/* ---- small matrix kit ---- */
const mul=(a,b)=>{const o=new Float32Array(16);for(let c=0;c<4;c++)for(let r=0;r<4;r++)o[c*4+r]=a[r]*b[c*4]+a[4+r]*b[c*4+1]+a[8+r]*b[c*4+2]+a[12+r]*b[c*4+3];return o};
const trs=(x,y,z,rx,ry,rz,s)=>{const a=Math.cos(rx),b=Math.sin(rx),c=Math.cos(ry),d=Math.sin(ry),e=Math.cos(rz),f=Math.sin(rz);/* Rz*Rx*Ry */
 return new Float32Array([s*(e*c-f*b*d),s*(f*c+e*b*d),-s*a*d,0,-s*f*a,s*e*a,s*b,0,s*(e*d+f*b*c),s*(f*d-e*b*c),s*a*c,0,x,y,z,1])};
const hex=h=>{h=h.trim();return[1,3,5].map(i=>parseInt(h.slice(i,i+2),16)/255)};
const lerp3=(a,b,k)=>a.map((x,i)=>x+(b[i]-x)*k);
const ease=t=>1-Math.pow(1-t,4),clamp=(v,a,b)=>Math.min(b,Math.max(a,v)),back2=t=>{const c=1.4;return 1+(c+1)*Math.pow(t-1,3)+c*Math.pow(t-1,2)};
let seed=7;const rnd=()=>(seed=(seed*16807)%2147483647)/2147483647;

/* ---- floating ingredients ---- */
const KIND={drop:{m:"drop",f:"clear",k:[.93,1,.95]},gold:{m:"drop",f:"clear",k:[1,.8,.35],tint:1},mint:{m:"mint",f:"leaf",k:[.16,.62,.27],k2:[.46,.9,.42],v:9},euca:{m:"euca",f:"leaf",k:[.36,.62,.44],k2:[.78,.92,.66],v:13},clove:{m:"clove",f:"wood",k:[.36,.16,.08],k2:[.62,.32,.16]},bark:{m:"bark",f:"wood",k:[.55,.26,.1],k2:[.85,.5,.24]}};
const MIX={axe:[["drop",5,.1],["mint",6,.25],["euca",4,.3]],siang:[["gold",5,.1],["clove",7,.23],["mint",4,.23]],siddha:[["bark",5,.33],["euca",7,.31],["gold",2,.07]]};

/* ---- the three packs. Same overall size on screen, so none leads by scale ---- */
const PACK={
axe:{lx:.05,box:[.346,1,.225],bx:[.36,0,-.35],by:-.36,tilt:-.07,vessel:"axeGlass",lab:"axeLabel",cap:"axeCap",vx:[-.37,-.96,.6],vy:-.12,vt:.075,level:1.02,oil:[.88,.96,.91],capC:[.022,.028,.03],ribs:30,ribY:1.27,plain:1},
siang:{box:[.338,1,.31],bx:[.37,0,-.4],by:-.36,tilt:-.07,vessel:"siangGlass",lab:"siangLabel",cap:"siangCap",vx:[-.36,-.98,.6],vy:.12,vt:.06,level:1.36,oil:[1,.55,.12],body:[.8,.31,.03],thick:.52,capC:[.022,.022,.026],ribs:8,ribY:1.58,inC:[.86,.5,.3]},
siddha:{lx:-.09,box:[.5,.81,.46],bx:[.33,.03,-.42],by:-.42,tilt:-.05,vessel:"jar",lab:"jarLabel",cap:"jarCap",vx:[-.42,-.86,.62],vy:.1,vt:.05,level:.78,oil:[1,.72,.4],body:[.6,.39,.17],capC:[.93,.63,.02],ribs:34,ribY:.79,flat:[.95,.72,.13]}};

window.AxeonHero=async(el,o={})=>{
if(el.dataset.live)return;el.dataset.live=1;
const $=s=>el.querySelector(s),$$=s=>[...el.querySelectorAll(s)],on=(t,f)=>el.addEventListener(t,f);
const cv=$("canvas"),still=matchMedia("(prefers-reduced-motion:reduce)").matches,tabs=$$("[data-go]"),panels=$$("[data-panel3]"),N=tabs.length;
/* words, colours and buttons work even without 3D */
const mod=i=>((i%N)+N)%N;let shown=0;
const show=i=>{shown=i;tabs.forEach((b,k)=>b.setAttribute("aria-pressed",k===i));panels.forEach((p,k)=>{p.classList.toggle("on",k===i);p.inert=k!==i});el.dataset.at=i;el.style.setProperty("--a",tabs[i].dataset.light);el.style.setProperty("--b",tabs[i].dataset.dark)};
let goTo=i=>{show(i);const im=$(".h3-still"),t=tabs[i].querySelector("img");if(im&&t){im.previousElementSibling?.remove();im.src=t.src;el.classList.add("solo")}};tabs.forEach((b,i)=>b.addEventListener("click",()=>goTo(i,1)));
/* leave the processor to the opening animation until it is over */
const I=document.documentElement.classList;for(let i=0;i<120&&(I.contains("intro")||I.contains("landing"));i++)await new Promise(z=>setTimeout(z,50));if(!el.isConnected)return;
const gl=window.WebGL2RenderingContext&&!navigator.connection?.saveData&&cv.getContext("webgl2",{antialias:true,alpha:!!o.poster,premultipliedAlpha:true,powerPreference:"high-performance",preserveDrawingBuffer:!!o.poster});if(!gl)return;
const face='condensed 800 340px "Anek Latin"',pic=async u=>createImageBitmap(await(window.heroPics?.[u]||fetch(u).then(r=>r.blob())));
const urls=tabs.map(b=>JSON.parse(b.dataset.tex));let imgs;
try{[imgs]=await Promise.all([Promise.all(urls.map(async u=>Object.fromEntries(await Promise.all(Object.entries(u).map(async([k,v])=>[k,await pic(v)]))))),document.fonts.load(face).catch(()=>{})])}catch{delete window.heroPics;return}
if(!el.isConnected)return;

/* programs, meshes, textures */
const sh=(t,s)=>{const x=gl.createShader(t);gl.shaderSource(x,s);gl.compileShader(x);return x},vs=sh(gl.VERTEX_SHADER,VS),pr={};
for(const k in FS){const p=gl.createProgram();gl.attachShader(p,vs);const f=sh(gl.FRAGMENT_SHADER,HEAD+FS[k]);gl.attachShader(p,f);gl.linkProgram(p);pr[k]={p,f,u:{}}}
for(const k in pr){const q=pr[k];if(!gl.getProgramParameter(q.p,gl.LINK_STATUS)){console.warn("hero3d",k,gl.getShaderInfoLog(q.f));return}for(let i=0,n=gl.getProgramParameter(q.p,gl.ACTIVE_UNIFORMS);i<n;i++){const a=gl.getActiveUniform(q.p,i);q.u[a.name]=[gl.getUniformLocation(q.p,a.name),a.type]}}
const up=m=>{const v=gl.createVertexArray();gl.bindVertexArray(v);[["p",3],["n",3],["t",2]].forEach(([k,n],i)=>{gl.bindBuffer(gl.ARRAY_BUFFER,gl.createBuffer());gl.bufferData(gl.ARRAY_BUFFER,new Float32Array(m[k]),gl.STATIC_DRAW);gl.enableVertexAttribArray(i);gl.vertexAttribPointer(i,n,gl.FLOAT,false,0,0)});gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER,gl.createBuffer());gl.bufferData(gl.ELEMENT_ARRAY_BUFFER,new Uint16Array(m.i),gl.STATIC_DRAW);return{v,n:m.i.length}};
const M={quad:up({p:[-1,-1,0,3,-1,0,-1,3,0],n:[0,0,1,0,0,1,0,0,1],t:[0,0,0,0,0,0],i:[0,1,2]}),drop:up(drop()),mint:up(leaf(.62,.22,.34,0)),euca:up(leaf(.3,0,.5,.16)),clove:up(clove()),bark:up(bark())};
const keys=tabs.map(b=>PACK[b.dataset.go]?b.dataset.go:"axe");
new Set(keys).forEach(k=>{const p=PACK[k];M["box"+k]=up(carton(p.box));for(const x of["vessel","lab","cap"])M[p[x]]=up(SHAPE[p[x]]())});
const tex=(img,rep)=>{const t=gl.createTexture();gl.bindTexture(gl.TEXTURE_2D,t);if(img){gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA,gl.RGBA,gl.UNSIGNED_BYTE,img);gl.generateMipmap(gl.TEXTURE_2D);const x=gl.getExtension("EXT_texture_filter_anisotropic");x&&gl.texParameterf(gl.TEXTURE_2D,x.TEXTURE_MAX_ANISOTROPY_EXT,4)}
 gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MIN_FILTER,img?gl.LINEAR_MIPMAP_LINEAR:gl.LINEAR);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_WRAP_S,rep?gl.REPEAT:gl.CLAMP_TO_EDGE);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_WRAP_T,gl.CLAMP_TO_EDGE);return t};
const back=tex();
const word=w=>{const c=document.createElement("canvas"),x=c.getContext("2d");x.font=face;const m=x.measureText(w),h=Math.ceil(m.actualBoundingBoxAscent),W=Math.ceil(m.width);c.width=W+58;c.height=h;x.font=face;x.fillStyle="#fff";x.fillText(w,29,h);return{t:tex(c,1),a:c.width/h}};
const items=tabs.map((b,i)=>({id:keys[i],p:PACK[keys[i]],w:word(b.dataset.word.toUpperCase()),A:hex(b.dataset.light),B:hex(b.dataset.dark),C:hex(b.dataset.ink),T:Object.fromEntries(Object.entries(imgs[i]).map(([k,v])=>[k,tex(v)])),turn:0,tv:0,bump:0,zoom:1,zoomTo:1}));

/* sizes */
let W,H,dpr,q=1,ppu,ox,oy,D,P,gap,fbo,rb,db,rs,rowY,rowH=1e4,fade,side,midX,midY,phone,R;
const FOV=.42,SLANT=.18,stage=$(".h3-stage");
const size=()=>{const r=cv.getBoundingClientRect(),s=stage.getBoundingClientRect();dpr=(o.poster||Math.min(devicePixelRatio||1,2))*q;W=Math.round(r.width*dpr);H=Math.round(r.height*dpr);if(!W||!H)return;cv.width=W;cv.height=H;
 phone=r.width<821;ppu=Math.min(s.height/2.3,s.width/(phone?2.5:3.2));const vh=r.height/ppu;D=vh/2/Math.tan(FOV/2);ox=(s.left+s.width/2-r.left-r.width/2)/ppu;oy=-(s.top+s.height/2-r.top-r.height/2)/ppu;gap=s.width/ppu/N;R=phone?Math.max(1.75,s.width/ppu*.56):1.68;
 const f=1/Math.tan(FOV/2),n=D*.3,z=D*2.4;P=mul(new Float32Array([f*H/W,0,0,0,0,f,0,0,0,0,(z+n)/(n-z),-1,0,0,2*z*n/(n-z),0]),trs(0,0,-D,0,0,0,1));
 midX=(s.left+s.width/2-r.left)*dpr;midY=H-(s.top+s.height/2-r.top)*dpr;const k=$(".h3-row").getBoundingClientRect();rowY=H-(k.top-r.top)*dpr;const x=$(".h3-tx").getBoundingClientRect();fade=phone?H-(x.top-r.top)*dpr:-H;side=phone?0:(x.right-r.left)*dpr*.9;
 /* the big letters shrink to the space above the tallest text panel, so they never run behind a heading */
 rowH=phone?1e4:Math.max(56,x.bottom-Math.max(...panels.map(p=>p.offsetHeight))-k.top-18)*dpr;
 gl.bindTexture(gl.TEXTURE_2D,back);gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA8,W,H,0,gl.RGBA,gl.UNSIGNED_BYTE,null);
 fbo&&(gl.deleteFramebuffer(fbo),gl.deleteFramebuffer(rs),gl.deleteRenderbuffer(rb),gl.deleteRenderbuffer(db));const sm=Math.min(4,gl.getParameter(gl.MAX_SAMPLES));
 fbo=gl.createFramebuffer();gl.bindFramebuffer(gl.FRAMEBUFFER,fbo);rb=gl.createRenderbuffer();gl.bindRenderbuffer(gl.RENDERBUFFER,rb);gl.renderbufferStorageMultisample(gl.RENDERBUFFER,sm,gl.RGBA8,W,H);gl.framebufferRenderbuffer(gl.FRAMEBUFFER,gl.COLOR_ATTACHMENT0,gl.RENDERBUFFER,rb);
 db=gl.createRenderbuffer();gl.bindRenderbuffer(gl.RENDERBUFFER,db);gl.renderbufferStorageMultisample(gl.RENDERBUFFER,sm,gl.DEPTH_COMPONENT24,W,H);gl.framebufferRenderbuffer(gl.FRAMEBUFFER,gl.DEPTH_ATTACHMENT,gl.RENDERBUFFER,db);
 rs=gl.createFramebuffer();gl.bindFramebuffer(gl.FRAMEBUFFER,rs);gl.framebufferTexture2D(gl.FRAMEBUFFER,gl.COLOR_ATTACHMENT0,gl.TEXTURE_2D,back,0)};
const dims=w=>{const h=Math.min(W*(phone?1:.97)/w.a,H*(phone?.165:.2),rowH);const x=h*w.a;return[x,h,.5-(phone?W/2:Math.min(midX,W/2))/x,0]};

/* state. s is the position on the carousel: 0, 1, 2, then round again. line is 1 while the three stand side by side */
let s=o.s??0,to=s,line=o.line??1,lineTo=line,t=0,sl=0,slv=0,px=0,py=0,vx=0,vy=0,press=0,shift=0,scroll=0,lastY=scrollY,parts=[],now=mod(Math.round(s));
const burst=(i,at)=>{parts.forEach(p=>p.out??=at);let a0=0;MIX[items[i].id].forEach(([k,n,z])=>{for(let j=0;j<n;j++){const a=a0++*2.39996+rnd()*.5,front=a0%3===0,r=phone?.6+rnd()*.7:.8+rnd()*1.2;let x=Math.cos(a)*r*(phone?1:Math.cos(a)<0?.8:1.2);if(front&&Math.abs(x)<1.02)x=(x<0?-1:1)*(1.02+rnd()*.3);
 parts.push({k:KIND[k],at:at+.1+rnd()*.45,x,y:Math.sin(a)*Math.min(r,1.12)*.95-.03,z:front?.95+rnd()*.4:-.85-rnd()*.7,rx:rnd()*6.3,ry:rnd()*6.3,rz:rnd()*6.3,w:.15+rnd()*.4,s:z*(.7+rnd()*.7),ph:rnd()*6.3})}})};
goTo=(i,user)=>{if(user)stop();let d=mod(i-mod(Math.round(to)));if(d>N/2)d-=N;if(!d&&lineTo===0){items[i].tv+=6;return}lineTo=0;to=Math.round(to)+d;show(i);run()};

/* drawing */
let cur,only=null,ctx={};const use=(k,set)=>{const Q=pr[k];gl.useProgram(Q.p);cur=Q;const all={uP:P,uCam:[0,0,D],uRes:[W,H],uTime:t,uBack:[0,back],uPx:ppu*dpr,...ctx,...set};for(const n in all)put(n,all[n])};
const put=(n,v)=>{const a=cur.u[n];if(!a)return;const[l,ty]=a;if(ty===gl.SAMPLER_2D){gl.activeTexture(gl.TEXTURE0+v[0]);gl.bindTexture(gl.TEXTURE_2D,v[1]);gl.uniform1i(l,v[0])}else if(ty===gl.FLOAT_MAT4)gl.uniformMatrix4fv(l,false,v);else if(ty===gl.FLOAT)gl.uniform1f(l,v);else if(ty===gl.FLOAT_VEC2)gl.uniform2f(l,...v);else if(ty===gl.FLOAT_VEC3)gl.uniform3f(l,...v);else gl.uniform4f(l,...v)};
const draw=(m,mat)=>{mat&&put("uM",mat);gl.bindVertexArray(M[m].v);gl.drawElements(gl.TRIANGLES,M[m].n,gl.UNSIGNED_SHORT,0)};
const flat=new Float32Array([1,0,0,0,0,1,0,0,0,0,1,0,0,0,0,1]);
const floats=front=>{for(const p of parts){if(p.z>0!==front)continue;const g=clamp((t-p.at)/1.1,0,1);if(g<=0)continue;let k=back1(g),e=ease(g);if(p.out!=null){const x=clamp((t-p.out)/.5,0,1);k*=1-x*x;e*=1+x*.6;if(x>=1){p.dead=1;continue}}
 const K=p.k,b=t*p.w,lean=vx*.25*(front?1.5:.6)-(s-to)*(front?1.6:.9),d=K.m==="drop";use(K.f,{uK:K.k,uK2:K.k2||K.k,uVein:K.v||0,uFlat:0,uStain:K.tint||0});
 draw(K.m,trs(ox+p.x*e+Math.sin(b+p.ph)*.05+lean,oy+p.y*e+Math.cos(b*1.3+p.ph)*.07+scroll*(front?1.5:.7),p.z,d?0:p.rx+b,d?0:p.ry+b*.8,d?vx*2:p.rz,p.s*Math.max(k,0)))}parts=parts.filter(p=>!p.dead)};
const back1=back2;
/* where each pack stands: on the carousel, or in the opening line-up of three equals */
const place=()=>items.map((m,i)=>{const a=(i-s)*2*Math.PI/N,L=line*line*(3-2*line),z0=Math.min(.92,gap/1.72),c=Math.cos(a);const gx=Math.sin(a)*R,gz=(c-1)*R*1.05,lx=(i-(N-1)/2)*gap+(m.p.lx||0);
 return{m,i,x:ox*1+(gx*(1-L)+lx*L)+(phone?0:0),z:gz*(1-L),k:(1-L)+z0*L,yaw:Math.sin(a)*.55*(1-L),fog:(1-c)*.27*(1-L),tuck:phone?1:1-(1-c)*.24*(1-L),front:c}}).sort((a,b)=>a.z-b.z);
const mats=({m,i,x,z,k,yaw,tuck})=>{const p=m.p,sway=still?0:Math.sin(t*.7+i*2)*.12,bob=still?0:Math.sin(t*1.1+i*2)*.02,y=oy+bob+scroll*.5+Math.sin(m.bump*Math.PI)*.15,S=k,cs=Math.cos(yaw),sn=Math.sin(yaw);
 const at=(v,yy,rx,ry,rz,g)=>trs(x+(v[0]*tuck*cs+v[2]*sn)*S,y+v[1]*S,z+(v[2]*cs-v[0]*sn)*S,rx,ry,rz,S*g);
 return{v:at(p.vx,0,.05+vy*.5,yaw+m.turn+sway+p.vy,p.vt-vx*.5+scroll*.2,m.zoom),b:at(p.bx,0,.05,yaw+m.turn*.0+p.by-sway*.5+scroll*.9+Math.sin(m.turn)*.35,p.tilt-vx*.25-scroll*.15,1)}};
const boxOf=(m,mt)=>{use("box",{uTex:[3,m.T.front],uSide:[4,m.T.side||m.T.front],uTop:[5,m.T.top||m.T.front],uHalf:m.p.box,uPlain:m.p.plain||0,uEdge:m.p.edge||[.9,.7,.1]});draw("box"+m.id,mt)};
const frame=()=>{const k0=Math.floor(s),f=s-k0,a=items[mod(k0)],b=items[mod(k0+1)],L=line*line*(3-2*line),act=items[mod(Math.round(s))],fogC=lerp3(a.B,b.B,f);
 gl.viewport(0,0,W,H);gl.bindFramebuffer(gl.FRAMEBUFFER,fbo);gl.clearColor(0,0,0,0);gl.clear(gl.COLOR_BUFFER_BIT|gl.DEPTH_BUFFER_BIT);gl.disable(gl.BLEND);gl.disable(gl.CULL_FACE);gl.disable(gl.DEPTH_TEST);
 ctx={};const V=i=>items[mod(i)];
 use("bg",{uM:flat,uP:flat,uW0:[1,a.w.t],uW1:[2,b.w.t],uD0:dims(a.w),uD1:dims(b.w),uA0:a.A,uB0:a.B,uC0:a.C,uA:b.A,uB:b.B,uC:b.C,uTA:V(1).A,uTB:V(1).B,uUA:V(2).A,uUB:V(2).B,uPtr:[px*dpr,H-py*dpr,press],uVel:[clamp(vx,-.12,.12),clamp(vy,-.12,.12)],uF:f,uLine:L,uSlant:SLANT,uRow:rowY,uShift:shift,uType:o.poster?0:1,uDpr:dpr,uFade:fade,uSide:side,uMid:[midX,midY],uE:[-.5,.5].map(k=>midX+k*gap*ppu*dpr-SLANT*(midY-H/2))});draw("quad");
 gl.enable(gl.DEPTH_TEST);const ps=place().filter(p=>only==null||p.i===only).map(p=>({...p,mt:mats(p)})),env=p=>{ctx={uA:p.m.A,uB:p.m.B,uFogC:fogC,uFog:p.fog}},free=()=>{ctx={uA:act.A,uB:act.B,uFogC:fogC,uFog:0}};
 if(!o.poster){free();floats(false)}
 for(const p of ps){env(p);boxOf(p.m,p.mt.b);gl.enable(gl.CULL_FACE);gl.cullFace(gl.FRONT);if(p.m.T.label){use("label",{uTex:[3,p.m.T.label],uFlatC:p.m.p.flat||[-1,0,0],uInC:p.m.p.inC||[-1,0,0]});draw(p.m.p.lab,p.mt.v)}gl.disable(gl.CULL_FACE)}
 gl.bindFramebuffer(gl.READ_FRAMEBUFFER,fbo);gl.bindFramebuffer(gl.DRAW_FRAMEBUFFER,rs);gl.blitFramebuffer(0,0,W,H,0,0,W,H,gl.COLOR_BUFFER_BIT,gl.NEAREST);
 gl.bindFramebuffer(gl.FRAMEBUFFER,null);gl.clear(gl.COLOR_BUFFER_BIT|gl.DEPTH_BUFFER_BIT);
 if(!o.poster){gl.disable(gl.DEPTH_TEST);use("copy",{uM:flat,uP:flat});draw("quad");gl.enable(gl.DEPTH_TEST)}
 for(const p of ps){env(p);const x=p.m.p;gl.disable(gl.CULL_FACE);boxOf(p.m,p.mt.b);gl.enable(gl.CULL_FACE);gl.cullFace(gl.BACK);use("glass",{uLevel:x.level,uSlosh:p.m===act?sl:sl*.4,uOil:x.oil,uBody:x.body||[0,0,0],uThick:x.body?x.thick||1:0});draw(x.vessel,p.mt.v);use("cap",{uCap:x.capC,uRibs:x.ribs,uRibY:x.ribY});draw(x.cap,p.mt.v);if(p.m.T.label){use("label",{uTex:[3,p.m.T.label],uFlatC:x.flat||[-1,0,0],uInC:x.inC||[-1,0,0]});draw(x.lab,p.mt.v)}}
 gl.disable(gl.CULL_FACE);if(!o.poster){free();floats(true)}};
const step=dt=>{t+=dt;const ds0=s;if(!held)s+=(to-s)*(1-Math.exp(-dt*5.2));if(Math.abs(to-s)<.0005&&!held)s=to;const sv=(s-ds0)/dt;
 line+=(lineTo-line)*(1-Math.exp(-dt*4.2));if(line<.002)line=0;
 const n=mod(Math.round(s));if(n!==now||(lineTo===0&&!parts.length&&line<.6)){now=n;if(line<.7)burst(n,t);if(held)show(n)}
 for(const m of items){m.turn+=m.tv*dt;m.tv*=Math.exp(-dt*2.1);if(Math.abs(m.tv)<.9){const home=Math.round(m.turn/6.2832)*6.2832;m.turn+=(home-m.turn)*(1-Math.exp(-dt*2.4))}m.zoom+=(m.zoomTo-m.zoom)*(1-Math.exp(-dt*7));m.bump=Math.max(0,m.bump-dt*1.6)}
 const a=-sl*70-slv*3.2+clamp(sv*3+items[now].tv,-9,9)*.9;slv+=a*dt;sl=clamp(sl+slv*dt,-.2,.2);vx*=Math.exp(-dt*5);vy*=Math.exp(-dt*5);press+=((held?1:0)-press)*(1-Math.exp(-dt*4));
 const y=scrollY,ds=y-lastY;lastY=y;scroll=clamp(y/(H/dpr),0,1);shift+=(still?0:dt*16)+ds*.35+sv*dt*120};

/* run only while the hero is on screen; drop resolution if the phone struggles */
let held=false,raf=0,last=0,seen=true,slow=0,cnt=0,paused=still,left=still?0:N,clock=0;
const loop=n=>{raf=0;if(!el.isConnected){gl.getExtension("WEBGL_lose_context")?.loseContext();ro.disconnect();io.disconnect();removeEventListener("pointerup",release);removeEventListener("pointercancel",release);return}if(!seen||document.hidden)return;
 const raw=(n-last)/1000,dt=clamp(raw,.001,.04);last=n;const busy=held||s!==to||line!==lineTo||t<1||press>.02||items.some(m=>Math.abs(m.tv)>.05||m.bump>0||Math.abs(m.zoom-m.zoomTo)>.002||Math.abs(m.turn-Math.round(m.turn/6.2832)*6.2832)>.01)||parts.some(p=>t-p.at<1.2||p.out!=null);
 if(!paused||busy){step(dt);frame()}else{const z=clamp(scrollY/(H/dpr),0,1);if(z!==scroll){lastY=scrollY;scroll=z;frame()}}
 if(raw<.2&&t>2&&cnt<200){cnt++;slow+=raw;if(cnt%50===0){if(slow/50>.024&&q>.7){q*=.8;size();frame();frame()}slow=0}}
 if(!held&&lineTo===1&&t>1.5){lineTo=0}
 if(!paused&&left>0&&lineTo===0&&line===0){clock+=dt;if(clock>4.4){clock=0;left--;goTo(mod(Math.round(to)+1))}}
 raf=requestAnimationFrame(loop)};
const run=()=>{if(!raf&&!o.manual){last=performance.now();raf=requestAnimationFrame(loop)}};
const io=new IntersectionObserver(([e])=>{seen=e.isIntersecting;seen&&run()}),ro=new ResizeObserver(()=>{size();if(W){frame();frame()}}),stop=()=>{left=0};

/* hands: drag sideways to go round, tap a pack to spin it or to bring it forward */
let id,moved=0,sp=0,lastX=0;const at=e=>{const r=cv.getBoundingClientRect();return[e.clientX-r.left,e.clientY-r.top]};
on("pointermove",e=>{const[x,y]=at(e),h=H/dpr;if(px||py){vx=clamp(vx+(x-px)/h*.3,-.2,.2);vy=clamp(vy+(y-py)/h*.2,-.12,.12)}const dx=x-px;px=x;py=y;if(held&&e.pointerId===id){moved+=Math.abs(dx);const d=dx/(phone?W/dpr*.8:520);s-=d;to=s;sp=sp*.6-d*.4;run()}else if(e.pointerType==="mouse"&&!still)press=Math.max(press,.35)});
on("pointerdown",e=>{const[x,y]=at(e);px=x;py=y;vx=vy=0;if(e.target.closest("button,a,input"))return;held=true;id=e.pointerId;moved=0;sp=0;lineTo=0;stop();press=1;el.classList.add("grab");run()});
const settle=k=>{to=Math.round(k);show(mod(to));if(moved>12)el.classList.add("turned")};
const release=e=>{if(!held||e.pointerId!==id)return;held=false;el.classList.remove("grab");if(moved>12)return settle(clamp(s+sp*9,Math.round(s)-1,Math.round(s)+1));settle(s);if(e.type!=="pointerup")return;const r=stage.getBoundingClientRect(),u=(e.clientX-r.left-r.width/2)/ppu;if(e.clientY<r.top||e.clientY>r.bottom||e.clientX<r.left-40||e.clientX>r.right+40)return;if(Math.abs(u)>1.02)goTo(mod(to+Math.sign(u)),1);else{const m=items[mod(to)];m.tv+=8;m.bump=1;burst(mod(to),t);el.classList.add("turned")}};
addEventListener("pointerup",release);addEventListener("pointercancel",release);
stage.addEventListener("keydown",e=>{const d={ArrowLeft:-1,ArrowRight:1}[e.key];if(d){e.preventDefault();goTo(mod(Math.round(to)+d),1)}});
$$("[data-h3-size]").forEach(b=>b.addEventListener("click",()=>{const v=parseFloat(b.dataset.label),all=[...b.parentNode.children].map(x=>parseFloat(x.dataset.label)).filter(Boolean),hi=Math.max(...all),lo=Math.min(...all),m=items[shown];if(v&&hi>lo)m.zoomTo=.74+.26*Math.log(v/lo)/Math.log(hi/lo);m.tv+=2.4;stop();run()}));
const pb=$("[data-h3-pause]"),showPause=()=>{if(!pb)return;pb.setAttribute("aria-label",paused?pb.dataset.on:pb.dataset.off);pb.querySelectorAll("[data-i]").forEach(x=>x.hidden=(x.dataset.i==="pause")===paused)};showPause();
pb?.addEventListener("click",()=>{paused=!paused;stop();showPause();run()});
cv.addEventListener("webglcontextlost",e=>{e.preventDefault();el.classList.remove("live");raf&&cancelAnimationFrame(raf);raf=1});

size();
if(o.manual||o.poster){const go=n=>{for(let i=0;i<n*60;i++){step(1/60)}frame();frame()};frame();frame();el.classList.add("live");return{run:go,go:i=>goTo(i,1),frame,begin:()=>{lineTo=0},set:v=>{if("s"in v){s=v.s;to=v.to??v.s}if("line"in v)line=lineTo=v.line;if("only"in v)only=v.only;if("held"in v)held=v.held;if("turn"in v)items[now].turn=v.turn}}}
if(shown){s=to=shown;now=shown;line=lineTo=0}else if(still){line=lineTo=0;burst(0,0)}
frame();frame();el.classList.add("live");io.observe(el);ro.observe(cv);run();
};
/* start by itself on a normal page load; theme.js starts it after a section is redrawn */
const first=document.querySelector("[data-h3]");if(first)AxeonHero(first);
}
