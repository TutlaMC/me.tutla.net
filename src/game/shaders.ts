/** GLSL for the map itself and for the paper cutouts standing on it. */

const COMMON = /* glsl */ `
float h21(vec2 p){ p=fract(p*vec2(123.34,456.21)); p+=dot(p,p+45.32); return fract(p.x*p.y); }
float vn(vec2 p){ vec2 i=floor(p),f=fract(p); f=f*f*(3.-2.*f); return mix(mix(h21(i),h21(i+vec2(1,0)),f.x),mix(h21(i+vec2(0,1)),h21(i+vec2(1,1)),f.x),f.y); }
float fb(vec2 p){ return vn(p)*.55+vn(p*2.1+7.)*.28+vn(p*4.3+3.)*.17; }
`;

/** Whatever stands between the camera and the rider turns to loose stipple. uPeep: screen x, y, depth, radius. */
const PEEP = /* glsl */ `if(vD<uPeep.z-1.6){ float q=length(gl_FragCoord.xy-uPeep.xy)/uPeep.w; vec2 g=mod(floor(gl_FragCoord.xy/2.),2.); if(q<1.&&(g.x+g.y*2.+.5)/4.>.18+smoothstep(.55,1.,q)) discard; }`;

const LIGHT = /* glsl */ `
uniform float uShow; uniform vec3 uTint; uniform float uNight; uniform vec4 uLights[16]; uniform vec3 uHaze; uniform float uHazeFar; uniform float uFlat;
vec3 lit(vec3 c, vec3 wp, float dist){
  float w=0.; for(int i=0;i<16;i++){ vec3 d=wp-uLights[i].xyz; w+=uLights[i].w/(1.+dot(d,d)*.11); }
  c = c*uTint + c*vec3(1.0,.60,.27)*(1.-exp(-w*.95))*uNight;
  float hz = smoothstep(uHazeFar*.35,uHazeFar,dist)*(1.-uFlat);
  return mix(c,uHaze,hz);
}`;

export const terrainVert = /* glsl */ `
attribute float raw; varying float vRaw; varying vec3 vW; varying vec3 vN; varying float vD;
void main(){ vRaw=raw; vW=position; vN=normal; vec4 mv=modelViewMatrix*vec4(position,1.); vD=-mv.z; gl_Position=projectionMatrix*mv; }`;

export const terrainFrag = /* glsl */ `
precision highp float;
uniform sampler2D uMask, uFog, uCity; uniform float uTime, uSnow, uWet; uniform vec2 uWorld; uniform vec3 uCursor; uniform vec2 uWashAt[7]; uniform vec3 uWash[7];
varying float vRaw; varying vec3 vW; varying vec3 vN; varying float vD;
${COMMON}${LIGHT}
float line(float v,float w){ float f=fwidth(v)+1e-5; return 1.-smoothstep(w*f,(w+1.)*f,abs(v)); }
void main(){
  vec2 p=vW.xz, uv=p/uWorld+.5; uv.y=1.-uv.y;
  vec3 m=texture2D(uMask,uv).rgb, k=texture2D(uCity,uv).rgb;
  float grain=fb(p*.9), blot=fb(p*.07+3.);
  vec3 paper=mix(vec3(.90,.81,.60),vec3(.80,.68,.45),blot*.8+grain*.25);
  paper-=.05*h21(floor(p*26.));
  vec3 ink=vec3(.19,.12,.07);
  vec3 c;
  // Stand far enough back and the fine pen work would only shimmer, so fade it.
  float fine=1.-smoothstep(60.,150.,vD);
  if(vRaw>0.){
    float hi=smoothstep(3.6,9.,vRaw);
    c=mix(paper,vec3(.62,.67,.36),.62*(1.-hi)*(.45+.55*blot));
    c=mix(c,vec3(.34,.45,.24),m.g*.55*(.7+.5*grain));
    float furrow=sin(p.x*3.1+p.y*(1.2+floor(vn(p*.12)*3.)));
    c=mix(c,mix(vec3(.86,.70,.32),vec3(.66,.58,.28),step(0.,furrow)*fine+.5*(1.-fine)),m.b*.6);
    c=mix(c,vec3(.62,.52,.43),hi*.75);
    // Inside the walls: trodden earth, lawns, and cobbles wherever people walk.
    c=mix(c,vec3(.77,.66,.47)*(.88+.22*grain),smoothstep(.3,.7,k.r)*.9);
    c=mix(c,vec3(.50,.59,.31)*(.9+.2*step(0.,sin(p.x*2.1))*fine),smoothstep(.4,.6,k.b)*.85);
    if(k.r>.3){ float a=1e9,b=1e9; vec3 w=vec3(0.); vec2 pj=p+(vec2(fb(p*.12),fb(p*.12+9.))-.5)*7.;
      for(int i=0;i<7;i++){ float q=distance(pj,uWashAt[i]); if(q<a){ b=a; a=q; w=uWash[i]; } else if(q<b) b=q; }
      float on=smoothstep(.3,.7,k.r); c=mix(c,w*(.8+.35*grain),on*mix(.13,.52,uFlat)); c=mix(c,ink,on*uFlat*.55*(1.-smoothstep(.0,.9,b-a))); }
    float slope=1.-vN.y, shade=clamp(dot(vN,normalize(vec3(-.6,.7,-.35))),0.,1.);
    c*=mix(.66,1.1,shade);
    // Hatching on steep ground, the way an engraver would do it.
    float hatch=smoothstep(.55,.95,sin(dot(p,vec2(4.2,2.6))+fb(p*.5)*5.)*.5+.5);
    c=mix(c,ink,hatch*smoothstep(.09,.34,slope)*.42*fine);
    c=mix(c,vec3(.95,.96,.98),clamp(uSnow*(.72+.5*grain)*vN.y,0.,.93));
    c*=1.-uWet*.22;
    float road=smoothstep(.32,.62,m.r), edge=smoothstep(.16,.36,m.r)*(1.-road);
    c=mix(c,ink,edge*.5);
    c=mix(c,mix(vec3(.87,.75,.52),vec3(.78,.64,.42),grain)*(1.-uWet*.25),road*(1.-uSnow*.45));
    vec2 cb=p*vec2(1.5,2.1); cb.x+=.5*mod(floor(cb.y),2.); vec2 cf=fract(cb); float joint=1.-smoothstep(.0,.13,min(min(cf.x,1.-cf.x),min(cf.y,1.-cf.y)));
    vec3 cobble=mix(vec3(.72,.67,.58),vec3(.58,.53,.46),h21(floor(cb)))*(1.-.38*joint*fine)*(1.-uWet*.25);
    c=mix(c,cobble,max(road*smoothstep(.3,.7,k.r),smoothstep(.45,.6,k.g))*(1.-uSnow*.5)*.86);
    c=mix(c,vec3(.93,.86,.68),(1.-smoothstep(0.,.5,vRaw))*.7);
  } else {
    float d=-vRaw;
    vec3 sea=mix(vec3(.45,.62,.62),vec3(.20,.36,.44),smoothstep(0.,7.,d));
    sea=mix(sea,paper*vec3(.72,.86,.86),.32);
    float rings=sin((d*2.6-uTime*.35+fb(p*.25)*1.6)*3.1416);
    float ring=smoothstep(.86,.99,rings)*(1.-smoothstep(1.2,4.,d));
    sea=mix(sea,ink,ring*.35);
    float wave=smoothstep(.93,1.,sin(p.y*2.4+sin(p.x*.9+uTime*.5)*1.1+vn(p*.3)*6.)*.5+.5)*step(.55,vn(p*.22+uTime*.03));
    sea=mix(sea,vec3(.86,.92,.86),wave*.5*(.35+.65*fine));
    // Planks where a road meets water.
    float br=smoothstep(.42,.6,m.r);
    vec3 plank=vec3(.50,.33,.18)*(.8+.35*h21(floor(p*1.7)))*(.82+.18*step(.12,fract((p.x+p.y)*1.2)));
    c=mix(sea,plank,br);
  }
  c=mix(c,ink,line(vRaw-.02,1.2)*.85*(1.-smoothstep(.3,.6,m.r)));
  // The last mile of parchment is still unwritten.
  float f=max(texture2D(uFog,uv).r,uShow)+ (fb(p*.28)-.5)*.34;
  float seen=smoothstep(.40,.50,f);
  vec3 blank=mix(paper*vec3(.80,.76,.70),ink,.10+.16*smoothstep(.62,.9,sin((p.x-p.y)*1.7)*.5+.5)*fine);
  blank=mix(blank,ink,line(vRaw,1.)*.30);
  float burn=smoothstep(.36,.45,f)*(1.-smoothstep(.45,.56,f));
  c=mix(blank,c,seen); c=mix(c,vec3(.24,.11,.04),burn*.55);
  // Where the traveller is headed.
  float cd=length(p-uCursor.xy); c=mix(c,vec3(.62,.16,.10),uCursor.z*line(cd-1.1-.18*sin(uTime*4.),1.6));
  vec2 e=smoothstep(vec2(.5),vec2(.485),abs(p/uWorld));
  c=mix(mix(c,ink*.8,uFlat),c,e.x*e.y);
  gl_FragColor=vec4(lit(c,vW,vD),1.);
}`;

export const cutVert = /* glsl */ `
attribute vec3 iPos; attribute vec2 iSize; attribute vec4 iUv; attribute vec4 iFx; attribute vec2 iKind;
uniform float uShow; uniform vec3 uRight, uUp, uSunDir; uniform float uTime, uFlat, uWind, uShadow; uniform vec2 uWorld; uniform sampler2D uFog;
varying vec2 vUv; varying float vPage, vSeen, vD, vDim; varying vec3 vW;
// iFx: sway, facing, lean, phase.  iKind: atlas page, 1 = a place (always drawn), 2 = in the air
void main(){
  vec2 fuv=iPos.xz/uWorld+.5; fuv.y=1.-fuv.y;
  float seen=smoothstep(.40,.62,max(texture2D(uFog,fuv).r,uShow));
  vSeen=seen; float grow=iKind.y>.5?1.:seen;
  // Spring up like a page in a pop-up book.
  grow=grow<1.?grow*(1.+.5*sin(grow*3.1416)):1.;
  vec2 q=position.xy; vec2 s=iSize*vec2(min(1.,grow*1.6),grow);
  float x=q.x*s.x, y=q.y*s.y;
  float cl=cos(iFx.z), sl=sin(iFx.z); vec2 r=vec2(x*cl-y*sl, x*sl+y*cl);
  r.x+=iFx.x*q.y*q.y*sin(uTime*1.7+iFx.w+iPos.x*.2)*(.35+uWind)*s.y*.06;
  vec3 up=uUp; vec3 base=iPos; float bias=.012;
  if(uShadow>.5){
    float air=iKind.y>1.5?iPos.y:0.;
    up=mix(uSunDir*vec3(1.,0.,1.),uUp,uFlat); base.y=max(.03,iPos.y*(1.-step(1.5,iKind.y)))+.05;
    base+=vec3(.35,0.,.3)*uFlat*(1.+air*.12)+uSunDir*vec3(1.,0.,1.)*air*(1.-uFlat); bias=.006;
  }
  vec3 w=base+uRight*r.x+up*r.y; vW=w;
  vec4 mv=viewMatrix*vec4(w,1.); vD=-mv.z; gl_Position=projectionMatrix*mv; gl_Position.z-=bias*gl_Position.w*(uFlat*1.6+.12);
  float u=iFx.y<0.?1.-uv.x:uv.x;
  vUv=iUv.xy+vec2(u,1.-uv.y)*iUv.zw; vPage=iKind.x; vDim=1.;
}`;

export const cutFrag = /* glsl */ `
precision highp float;
uniform sampler2D uA0,uA1,uArms; uniform float uShadow, uSnow; uniform vec4 uPeep; varying vec2 vUv; varying float vPage, vSeen, vD, vDim; varying vec3 vW;
${LIGHT}
void main(){
  vec4 t=vPage<.5?texture2D(uA0,vUv):vPage<1.5?texture2D(uA1,vUv):texture2D(uArms,vUv);
  if(uShadow>.5){ if(t.a<.45) discard; gl_FragColor=vec4(.12,.07,.04,.30*(1.-uNight*.6)*vDim); return; }
  float a=smoothstep(.38,.62,t.a); if(a<.05) discard;
  ${PEEP}
  vec3 c=t.rgb; 
  float g=dot(c,vec3(.3,.59,.11));
  c=mix(mix(vec3(.24,.15,.09),vec3(.80,.70,.50),smoothstep(.1,.85,g)),c,.18+.82*vSeen);
  c=mix(c,vec3(.95),uSnow*.16);
  gl_FragColor=vec4(lit(c,vW,vD),a);
}`;

export const glowVert = /* glsl */ `
attribute float aSize; attribute float aPhase; uniform float uTime, uScale; varying float vF;
void main(){ vec4 mv=modelViewMatrix*vec4(position,1.); vF=.82+.18*sin(uTime*9.+aPhase)*sin(uTime*5.3+aPhase*2.); gl_Position=projectionMatrix*mv; gl_PointSize=aSize*uScale/-mv.z; }`;
export const glowFrag = /* glsl */ `
precision highp float; uniform float uNight; varying float vF;
void main(){ float d=length(gl_PointCoord-.5)*2.; float g=pow(max(0.,1.-d),2.4); gl_FragColor=vec4(vec3(1.,.58,.22)*g*vF*uNight,g*uNight); }`;

export const fallVert = /* glsl */ `
attribute vec3 aSeed; uniform vec3 uCentre; uniform float uTime, uFall, uSnowing, uScale, uBox; varying float vA;
void main(){
  float sp=mix(26.,3.2,uSnowing);
  vec3 q=aSeed*uBox; q.y=mod(q.y-uTime*sp*(.8+aSeed.x*.4),uBox*.6);
  q.x=mod(q.x+uTime*2.+sin(uTime+aSeed.z*30.)*uSnowing*1.6-uCentre.x,uBox)-uBox*.5; q.z=mod(q.z-uCentre.z,uBox)-uBox*.5;
  vec4 mv=viewMatrix*vec4(uCentre+q-vec3(0.,1.,0.),1.); gl_Position=projectionMatrix*mv;
  vA=uFall*step(aSeed.y,uFall+.1); gl_PointSize=clamp(mix(.62,.30,uSnowing)*uScale/-mv.z,1.,34.);
}`;
export const fallFrag = /* glsl */ `
precision highp float; uniform float uSnowing; varying float vA;
void main(){ vec2 p=gl_PointCoord-.5; float r=(1.-smoothstep(.015,.05,abs(p.x+p.y*.08)))*smoothstep(.5,.1,abs(p.y))*.42; float s=smoothstep(.5,.2,length(p))*.9;
  float a=mix(r,s,uSnowing)*vA; if(a<.01) discard; gl_FragColor=vec4(mix(vec3(.72,.80,.86),vec3(1.),uSnowing),a); }`;

/** The city wall: solid, with crenels, drawn as stone blocks in ink. */
export const wallVert = /* glsl */ `
attribute vec2 aAt; uniform sampler2D uFog; uniform vec2 uWorld; uniform float uShow; varying vec2 vAt; varying vec3 vW, vN; varying float vD, vSeen;
void main(){ vec2 fuv=position.xz/uWorld+.5; fuv.y=1.-fuv.y; vSeen=smoothstep(.40,.62,max(texture2D(uFog,fuv).r,uShow)); vAt=aAt; vN=normal; vW=position;
  vec4 mv=viewMatrix*vec4(position,1.); vD=-mv.z; gl_Position=projectionMatrix*mv; }`;
export const wallFrag = /* glsl */ `
precision highp float; uniform float uSnow; uniform vec4 uPeep; varying vec2 vAt; varying vec3 vW, vN; varying float vD, vSeen;
${COMMON}${LIGHT}
void main(){
  ${PEEP}
  float fine=1.-smoothstep(55.,130.,vD); vec2 b=vAt*vec2(.95,1.7); b.x+=.5*mod(floor(b.y),2.); vec2 f=fract(b); float joint=1.-smoothstep(.0,.1,min(min(f.x,1.-f.x),min(f.y,1.-f.y)));
  vec3 c=mix(vec3(.82,.75,.63),vec3(.68,.60,.49),h21(floor(b))*fine+.4*(1.-fine)); c*=.92+.16*vn(vW.xz*1.7+vW.y);
  float top=step(.5,vN.y); c=mix(c,vec3(.19,.12,.07),joint*.55*fine*(1.-top)); c*=mix(.70+.26*clamp(dot(vN,normalize(vec3(-.5,.3,.8))),0.,1.),1.06,top);
  c=mix(c,vec3(.95,.96,.98),uSnow*top*.85);
  c=mix(mix(vec3(.24,.15,.09),vec3(.80,.70,.50),.62),c,.2+.8*vSeen);
  gl_FragColor=vec4(lit(c,vW,vD),1.);
}`;
