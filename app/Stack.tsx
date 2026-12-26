"use client";
import { useEffect, useRef, useState } from "react";
import { Pause, Play, Rotate3D } from "lucide-react";

export function Stack() {
  const surface = useRef<HTMLDivElement>(null);
  const paused = useRef(false);
  const [still,setStill] = useState(false);
  const [ready,setReady] = useState(false);
  useEffect(()=>{
    const el=surface.current!;
    let gone=false, cleanup=()=>{};
    const motion=matchMedia("(prefers-reduced-motion: reduce)");
    const update=()=>setStill(paused.current=motion.matches);
    update();
    motion.addEventListener("change",update);
    import("three").then(T=>{
      if(gone) return;
      const renderer=new T.WebGLRenderer({alpha:true,antialias:true});
      renderer.setPixelRatio(Math.min(devicePixelRatio,1.8));
      const scene=new T.Scene(), camera=new T.PerspectiveCamera(33,1,.1,100);
      camera.position.z=10;
      const glyph=new T.Group();
      scene.add(glyph);
      const material=new T.ShaderMaterial({
        vertexShader:`
          varying vec3 n,p; varying vec2 coord;
          void main(){
            vec4 v=modelViewMatrix*vec4(position,1.);
            coord=uv; n=normalMatrix*normal;
            p=v.xyz;
            gl_Position=projectionMatrix*v;
          }`,
        fragmentShader:`
          varying vec3 n,p; varying vec2 coord;
          void main(){
            vec3 N=normalize(n);
            // A brushed surface with spiralling engraved lines and soft studio lights.
            float phase=6.2831853*(coord.y*36.+coord.x*18.);
            float detail=1.-smoothstep(.85,3.5,fwidth(phase));
            float groove=pow(.5+.5*cos(phase),4.);
            vec3 across=normalize(dFdx(p)*dFdy(coord.x)-dFdy(p)*dFdx(coord.x));
            N=normalize(N+.048*detail*across*sin(phase));
            vec3 r=reflect(normalize(p),N);
            float y=.86*r.y+.42*r.x+.18*sin(3.8*r.x+2.*r.z);
            float s=.082+.76*smoothstep(-.68,.12,y)-.75*smoothstep(.09,.18,y)
                    +.86*smoothstep(.21,.85,y)+.7*exp(-abs(y+.72)*8.);
            s+=.43*exp(-abs(y-.03)*15.)+.55*exp(-abs(r.x-.72)*22.);
            float rim=pow(1.-abs(dot(normalize(-p),N)),3.);
            vec3 pearl=.06*cos(vec3(.2,2.,4.)+y*5.+r.x*3.);
            float light=smoothstep(-11.5,-9.4,p.z)*.55+.51;
            vec3 color=(vec3(s)+pearl*min(s*2.,1.)+.41*rim)*light;
            gl_FragColor=vec4(color*(1.-.32*groove*detail),1.);
          }`
      });
      // A closed trefoil with a continuous frame. The fine fluting follows the tube.
      class Loop extends T.Curve<import("three").Vector3> {
        constructor(){ super(); this.arcLengthDivisions=1500; }
        getPoint(t:number, out=new T.Vector3()){
          const a=2*Math.PI*t;
          return out.set(.67*(Math.sin(a)+2*Math.sin(2*a)),
                         .67*(Math.cos(a)-2*Math.cos(2*a)),
                         -.77*Math.sin(3*a));
        }
      }
      const geometry=new T.TubeGeometry(new Loop(),360,.445,64,true);
      glyph.add(new T.Mesh(geometry,material));
      el.append(renderer.domElement);
      let resized=true;
      const resize=new ResizeObserver(()=>{renderer.setSize(el.clientWidth,el.clientWidth);resized=true;});
      resize.observe(el);
      let x=0,y=0,angle=0,drag=false,start=0,time=0,frame=0,last=0,visible=true;
      function move(e:PointerEvent){
        const rect=el.getBoundingClientRect();
        x=Math.max(-1,Math.min(1,(e.clientX-rect.left)/rect.width*2-1));
        y=Math.max(-1,Math.min(1,(e.clientY-rect.top)/rect.height*2-1));
        if(drag) angle=start+e.clientX/rect.width*5;
      }
      el.onpointerdown=e=>{
        el.setPointerCapture(e.pointerId);
        drag=true;start=angle-e.clientX/el.clientWidth*5;
      };
      el.onlostpointercapture=()=>{drag=false};
      el.onkeydown=e=>{
        if(e.key==="ArrowRight"||e.key==="ArrowLeft"){
          e.preventDefault();angle+=e.key==="ArrowRight"?.35:-.35;
        }
      };
      window.addEventListener("pointermove",move);
      function draw(now:number){
        frame=requestAnimationFrame(draw);
        if(!visible)return;
        const dt=Math.min(.05,(now-last)/1000);last=now;
        const auto=!paused.current;
        if(auto&&!drag)time+=dt;
        const k=1-Math.exp(-9*dt);
        const rot=glyph.rotation;
        const tx=.06+(auto?y*.22+.08*Math.sin(time*.75):0);
        const ty=-.14+angle+(auto?x*.36+.19*Math.sin(time*.6):0);
        const height=.1*Math.sin(time*1.1)+(auto?window.scrollY/innerHeight*.78:0);
        if(!auto&&Math.abs(rot.x-tx)+Math.abs(rot.y-ty)+Math.abs(glyph.position.y-height)<.0001&&now>0&&!resized)return;
        rot.set(rot.x+(tx-rot.x)*k,rot.y+(ty-rot.y)*k,.64+Math.sin(time*.42)*.19);
        glyph.position.y+=(height-glyph.position.y)*k;
        renderer.render(scene,camera);resized=false;
      }
      const observer=new IntersectionObserver(([entry])=>visible=entry.isIntersecting);
      observer.observe(el);
      draw(0);setReady(true);
      cleanup=()=>{
        cancelAnimationFrame(frame);observer.disconnect();resize.disconnect();
        window.removeEventListener("pointermove",move);
        el.onpointerdown=el.onlostpointercapture=el.onkeydown=null;
        glyph.children.forEach(m=>(m as import("three").Mesh).geometry.dispose());
        material.dispose();renderer.dispose();renderer.domElement.remove();
      };
    }).catch(()=>setReady(false));
    return ()=>{gone=true;cleanup();motion.removeEventListener("change",update)};
  },[]);
  return <div className="codeArt">
    <div className="symbol" ref={surface} tabIndex={ready?0:-1} role="img" aria-label="Woven silver trefoil. Drag or use the arrow keys to rotate.">
      {!ready&&<span>∞</span>}
    </div>
    {ready&&<div className="controls"><Rotate3D size={17}/> Drag to rotate
      <button aria-label={still?"Play motion":"Pause motion"} onClick={()=>setStill(paused.current=!paused.current)}>
      {still?<Play size={14}/>:<Pause size={14}/>}</button></div>}
  </div>;
}
