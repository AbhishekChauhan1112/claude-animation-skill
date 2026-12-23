import {useMemo,useEffect} from 'react';
import {useFrame} from '@react-three/fiber';
import * as T from 'three';

// Gather a disk behind the subject. Reject samples from nearer depth layers at silhouettes.
const fragmentShader=`
varying vec2 st;
uniform sampler2D picture,depthMap;
uniform vec2 px;
uniform float focus,aperture;
float depthAt(vec2 p){
 float z=texture2D(depthMap,p).r;
 return 2.6/(65.0-64.96*z);
}
void main(){
 float z=depthAt(st);
 vec3 color=texture2D(picture,st).rgb;
 float radius=aperture*smoothstep(.08,.62,(z-focus)/z);
 float nearBlur=2.5*smoothstep(.29,.58,(focus-z)/focus);
 radius=max(radius,nearBlur);
 if(radius>.4){
   vec2 d=vec2(1.,0.);
   vec3 sum=color;float weight=1.;
   int taps=radius<2.7?7:15;
   for(int j=0;j<15;j++){
    if(j>=taps)break;
    d=mat2(-.73737,.67549,-.67549,-.73737)*d;
    vec2 t=st+px*d*radius*sqrt((float(j)+.5)/float(taps));
    float a=smoothstep(-.22,-.035,(depthAt(t)-z)/z);
    sum+=texture2D(picture,t).rgb*a;weight+=a;
   }
   color=sum/weight;
 }
 // Draw the near side of geometric boundaries only. No image gradients or contrast kernels.
 vec2 h=px*1.55;
 float farthest=max(max(depthAt(st+vec2(h.x,0.)),depthAt(st-vec2(h.x,0.))),max(depthAt(st+vec2(0.,h.y)),depthAt(st-vec2(0.,h.y))));
 float ink=smoothstep(.013,.057,(farthest-z)/z)*(1.-smoothstep(.6,3.4,radius));
 color=mix(color,vec3(.007,.004,.012),.977*ink);
 gl_FragColor=vec4(color,1.);
 #include <colorspace_fragment>
}`;
export function Lens({f}:any){
 const lens=useMemo(()=>{
  const target=new T.WebGLRenderTarget(1080,1920,{samples:0,colorSpace:T.SRGBColorSpace});
  target.depthTexture=new T.DepthTexture(1080,1920,T.UnsignedIntType);
  const screen=new T.Scene(),cam=new T.OrthographicCamera(-1,1,1,-1,0,2);
  const m=new T.ShaderMaterial({depthWrite:false,depthTest:false,toneMapped:false,
   uniforms:{picture:{value:target.texture},depthMap:{value:target.depthTexture},px:{value:new T.Vector2(1/1080,1/1920)},focus:{value:3},aperture:{value:5}},
   vertexShader:'varying vec2 st;void main(){st=uv;gl_Position=vec4(position.xy,0.,1.);}',fragmentShader});
  const plane=new T.PlaneGeometry(2,2);
  const mesh=new T.Mesh(plane,m);mesh.frustumCulled=false;screen.add(mesh);
  return {target,screen,cam,m,plane}
 },[]);
 useEffect(()=>()=>{lens.target.dispose();lens.m.dispose();lens.plane.dispose()},[lens]);
 useFrame(({gl,scene,camera})=>{
  const {target,screen,cam,m}=lens;
  const {focus,aperture}=camera.userData;
  m.uniforms.focus.value=focus;m.uniforms.aperture.value=aperture;
  gl.setRenderTarget(target);gl.render(scene,camera);
  gl.setRenderTarget(null);gl.render(screen,cam);
 },1);
 return null
}
