import {useMemo,useEffect} from 'react';
import {useFrame,useThree} from '@react-three/fiber';
import * as T from 'three';
// Real-lens finish: contact shading in corners, focus blur, glow round bright light, gentle highlight roll-off.
const head=`varying vec2 st;uniform sampler2D depthMap;float raw(vec2 p){return texture2D(depthMap,p).r;}float depthAt(vec2 p){return 90./(900.-899.9*raw(p));}`
const vertexShader='varying vec2 st;void main(){st=uv;gl_Position=vec4(position.xy,0.,1.);}'
const crease=head+`uniform vec2 tang;uniform vec2 px;vec3 at(vec2 p){float z=depthAt(p);return vec3((p*2.-1.)*tang*z,-z);}
void main(){vec3 P=at(st);if(-P.z>330.){gl_FragColor=vec4(1.);return;}
 vec3 l=at(st-vec2(px.x,0.)),r=at(st+vec2(px.x,0.)),d=at(st-vec2(0.,px.y)),u=at(st+vec2(0.,px.y));
 vec3 dx=abs(l.z-P.z)<abs(r.z-P.z)?P-l:r-P,dy=abs(d.z-P.z)<abs(u.z-P.z)?P-d:u-P;vec3 n=normalize(cross(dx,dy));
 float spin=6.2832*fract(52.9829*fract(dot(gl_FragCoord.xy,vec2(.06711,.00584))));float big=max(1.,-P.z/7.);float R=.34*big/(-P.z*tang.y),a=0.;
 for(int i=0;i<18;i++){float t=(float(i)+.5)/18.,g=spin+float(i)*2.39996;vec2 o=vec2(cos(g),sin(g)*tang.y/tang.x*0.+sin(g))*R*t*.5;o.x*=tang.y/tang.x;vec3 v=at(st+o)-P;v/=big;float q=dot(v,v);a+=max(0.,dot(v,n)-.0036*min(-P.z,7.))/(q+.004)*smoothstep(.40,.05,sqrt(q));}
 gl_FragColor=vec4(vec3(clamp(1.-a*.030,0.,1.)),1.);}`
const bright=`varying vec2 st;uniform sampler2D picture;void main(){vec3 c=texture2D(picture,st).rgb;if(!(c.r+c.g+c.b<1e6)||!(c.r+c.g+c.b>=0.))c=vec3(0.);c=min(c,vec3(6.));float m=max(c.r,max(c.g,c.b));gl_FragColor=vec4(c*smoothstep(1.25,2.8,m),1.);}`
const blur=`varying vec2 st;uniform sampler2D picture;uniform vec2 go;void main(){vec3 s=vec3(0.);float w=0.;for(int i=-9;i<=9;i++){float k=exp(-float(i*i)/34.);s+=texture2D(picture,st+go*float(i)).rgb*k;w+=k;}gl_FragColor=vec4(s/w,1.);}`
const finish=head+`
uniform sampler2D picture,shadeMap,g1,g2;uniform vec2 px;uniform float focus,aperture,gloom,rich,lift;
float occl(vec2 p,float z){float s=0.,w=0.;for(int i=-2;i<2;i++)for(int j=-2;j<2;j++){vec2 t=p+(vec2(float(i),float(j))+.5)*px;float k=smoothstep(.06,.0,abs(depthAt(t)-z)/z)+.001;s+=texture2D(shadeMap,t).r*k;w+=k;}return s/w;}
void main(){
 float z=depthAt(st);vec3 color=texture2D(picture,st).rgb;if(!(color.r+color.g+color.b<1e6)||!(color.r+color.g+color.b>=0.))color=vec3(.8);color=min(color,vec3(8.));
 float radius=aperture*smoothstep(.08,.62,(z-focus)/z);radius=max(radius,2.5*smoothstep(.29,.58,(focus-z)/focus));
 if(radius>.4){vec2 d=vec2(1.,0.);vec3 sum=color;float weight=1.;int taps=radius<2.7?9:17;
  for(int j=0;j<17;j++){if(j>=taps)break;d=mat2(-.73737,.67549,-.67549,-.73737)*d;vec2 t=st+px*d*radius*sqrt((float(j)+.5)/float(taps));float a=smoothstep(-.22,-.035,(depthAt(t)-z)/z);sum+=min(texture2D(picture,t).rgb,vec3(4.))*a;weight+=a;}color=sum/weight;}
 color*=mix(vec3(.10,.08,.20),vec3(1.),occl(st,z));
 color+=texture2D(g1,st).rgb*.20+texture2D(g2,st).rgb*.22;
 // Drawn characters mark themselves in alpha and keep their own colours
 float drawn=smoothstep(.97,.60,texture2D(picture,st).a);color*=mix(lift,1.,drawn);color=max(mix(vec3(dot(color,vec3(.2126,.7152,.0722))),color,mix(rich,1.,drawn)),0.);
 vec3 over=max(color-.88,0.);color=min(color,.88)+.12*(1.-exp(-over/.12));
 vec2 q=st-.5;color*=1.-gloom*smoothstep(.18,.62,dot(q*vec2(1.,.82),q*vec2(1.,.82))*2.);
 gl_FragColor=vec4(color,1.);
 #include <colorspace_fragment>
}`
export function Lens({f,gloom=.40,rich=1.20,lift=1.0}:any){
 // Draw at the real output size. Blur stays in 1080-wide units, so every size looks alike.
 const gl=useThree(o=>o.gl),{x:W,y:H}=gl.getDrawingBufferSize(new T.Vector2())
 const lens=useMemo(()=>{
  const half={type:T.HalfFloatType},target=new T.WebGLRenderTarget(W,H,{samples:4,...half});target.depthTexture=new T.DepthTexture(W,H,T.UnsignedIntType)
  const rt=(k)=>new T.WebGLRenderTarget(Math.round(W/k),Math.round(H/k),{depthBuffer:false,...half}),ao=rt(1),a=rt(4),b=rt(4),c=rt(12),d=rt(12)
  const screen=new T.Scene(),cam=new T.OrthographicCamera(-1,1,1,-1,0,2),plane=new T.PlaneGeometry(2,2),mesh=new T.Mesh(plane);mesh.frustumCulled=false;screen.add(mesh)
  const mat=(fragmentShader,u)=>new T.ShaderMaterial({depthWrite:false,depthTest:false,toneMapped:false,vertexShader,fragmentShader,uniforms:Object.fromEntries(Object.entries(u).map(([k,value])=>[k,{value}]))})
  const px=new T.Vector2(1/1080,1/1920),m={ao:mat(crease,{depthMap:target.depthTexture,tang:new T.Vector2(),px}),br:mat(bright,{picture:target.texture}),bl:mat(blur,{picture:null,go:new T.Vector2()}),fin:mat(finish,{picture:target.texture,depthMap:target.depthTexture,shadeMap:ao.texture,g1:a.texture,g2:c.texture,px,focus:3,aperture:5,gloom:.45,rich:1.2,lift:1})}
  return {target,ao,a,b,c,d,screen,cam,mesh,m,plane}
 },[W,H]);
 useEffect(()=>()=>{const {target,ao,a,b,c,d,m,plane}=lens;[target,ao,a,b,c,d].forEach(t=>t.dispose());Object.values(m).forEach(q=>q.dispose());plane.dispose()},[lens]);
 useFrame(({gl,scene,camera})=>{
  const {target,ao,a,b,c,d,screen,cam,mesh,m}=lens,{focus,aperture}=camera.userData,p=camera as T.PerspectiveCamera,h=Math.tan(p.fov*Math.PI/360)
  const go=(mat,to)=>{mesh.material=mat;gl.setRenderTarget(to);gl.render(screen,cam)},smear=(from,to,x,y)=>{m.bl.uniforms.picture.value=from.texture;m.bl.uniforms.go.value.set(x,y);go(m.bl,to)}
  m.ao.uniforms.tang.value.set(h*W/H,h);m.fin.uniforms.focus.value=focus;m.fin.uniforms.aperture.value=aperture;m.fin.uniforms.gloom.value=gloom;m.fin.uniforms.rich.value=rich;m.fin.uniforms.lift.value=lift
  gl.setRenderTarget(target);gl.render(scene,camera);go(m.ao,ao);go(m.br,a);smear(a,b,1/270,0);smear(b,a,0,1/480);smear(a,d,1/90,0);smear(d,c,0,1/160);go(m.fin,null)
 },1);
 return null
}
