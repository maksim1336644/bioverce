import React,{useLayoutEffect,useState,useRef,useEffect} from 'react'
import {Canvas,useThree} from '@react-three/fiber'
import {OrbitControls} from 'three/examples/jsm/controls/OrbitControls.js'
import * as T from 'three'

type Part={id:string;name:string;info:React.ReactNode;node:React.ReactNode}
type Props={title:string;parts:Part[];fallback:React.ReactNode;active?:string;onSelect?:(id:string)=>void}
export class Rescue extends React.Component<React.PropsWithChildren<{fallback:React.ReactNode}>> {
 state={broken:false}
 static getDerivedStateFromError(){return {broken:true}}
 render(){return this.state.broken?this.props.fallback:this.props.children}
}
function Stage({parts,select,chosen,hidden,solo,cut,opacity,view,fail}:{
 parts:Part[],select:(s:string)=>void,chosen:string,hidden:string[],solo:boolean,cut:boolean,opacity:number,view:number,fail:()=>void
}){
 const root=useRef<T.Group>(null)
 const {camera,gl,size,invalidate}=useThree()
 const controls=useRef<OrbitControls>()
 useLayoutEffect(()=>{
  const orbit=new OrbitControls(camera,gl.domElement)
  orbit.enableDamping=false
  controls.current=orbit
  orbit.addEventListener('change',()=>invalidate())
  gl.domElement.addEventListener('webglcontextlost',fail)
  gl.localClippingEnabled=true
  return ()=>{orbit.dispose();gl.domElement.removeEventListener('webglcontextlost',fail)}
 },[camera,gl])
 useLayoutEffect(()=>{
  const box=new T.Box3().setFromObject(root.current!,true)
  if(box.isEmpty())return
  const c=box.getCenter(new T.Vector3()),d=box.getSize(new T.Vector3())
  const cam=camera as T.PerspectiveCamera
  const v=view%4
  const half=Math.max(d.y,(v===1?d.z:v===3?Math.hypot(d.x,d.z):d.x)*size.height/size.width)*.56
  const distance=half/Math.tan(cam.fov*Math.PI/360)+(v===1?d.x:v===3?Math.hypot(d.x,d.z):d.z)*.5
  cam.position.copy(c).addScaledVector(new T.Vector3(v===1?1:v===3?.66:0,0,v===1?0:v===2?-1:1).normalize(),distance)
  cam.near=distance/1000;cam.far=distance*40;cam.updateProjectionMatrix()
  const orbit=controls.current!
  orbit.target.copy(c);orbit.minDistance=distance*.09;orbit.maxDistance=distance*6
  orbit.update();invalidate()
 },[size.width,size.height,view,parts.map(p=>p.id).join('|')])
 useLayoutEffect(()=>{
  const z=new T.Box3().setFromObject(root.current!).getCenter(new T.Vector3()).z
  const restore:(()=>void)[]=[]
  root.current!.children.forEach((part,i)=>part.traverse(obj=>{
   if(!(obj instanceof T.Mesh))return
   const orig=obj.material
   const active=parts[i]?.id===chosen
   const copy=(m:T.Material)=>{
    const a=m.clone() as T.MeshStandardMaterial
    if(active && a.emissive){a.emissive.set('#14b79e');a.emissiveIntensity=.48}
    if(!active && opacity<1){a.transparent=true;a.opacity*=opacity;a.depthWrite=false}
    if(cut){a.side=T.DoubleSide;a.clippingPlanes=[new T.Plane(new T.Vector3(0,0,-1),z)]}
    restore.push(()=>a.dispose());return a
   }
   obj.material=Array.isArray(orig)?orig.map(copy):copy(orig)
   restore.push(()=>{obj.material=orig})
  }))
  invalidate()
  return ()=>restore.forEach(f=>f())
 },[parts,chosen,cut,opacity,hidden,solo])
 return <>
  <hemisphereLight intensity={1.6} color="#efffff" groundColor="#788fa5"/>
  <directionalLight position={[4,6,7]} intensity={2.1}/><directionalLight position={[-5,2,-6]} intensity={1.7} color="#92d8ff"/>
  <group ref={root}>{parts.map(p=><group key={p.id} visible={!hidden.includes(p.id)&&(!solo||chosen===p.id)}
   onClick={e=>{if(e.delta<6&& !hidden.includes(p.id)&&(!solo||chosen===p.id)){e.stopPropagation();select(p.id)}}}>{p.node}</group>)}</group>
 </>
}
export default function Viewer(props:Props){return <Panel key={props.title} {...props}/>}
let webgl:boolean|undefined
function has3D(){
 if(webgl!==undefined)return webgl
 try{
   const gl=document.createElement('canvas').getContext('webgl2')
   webgl=!!gl
   gl?.getExtension('WEBGL_lose_context')?.loseContext()
 }catch{webgl=false}
 return webgl
}
function Panel({title,parts,fallback,active,onSelect}:Props){
 const [choice,set]=useState(''),[hidden,hide]=useState<string[]>([]),[solo,isolate]=useState(false),[cut,slice]=useState(false),[opacity,fade]=useState(1),[view,rotate]=useState(0),[flat,flip]=useState(()=>!has3D()),[failed,fail]=useState(false),[full,expand]=useState(false)
 const chosen=parts.find(p=>p.id===(active??choice))
 const select=(id:string)=>{set(id);onSelect?.(id);hide(old=>old.filter(k=>k!==id))}
 const reset=()=>{rotate(v=>v+4-v%4);isolate(false);slice(false);fade(1);hide([]);set('')}
 useEffect(()=>{if(!full)return;const overflow=document.body.style.overflow;document.body.style.overflow='hidden';const exit=(e:KeyboardEvent)=>{if(e.key==='Escape')expand(false)}
 document.addEventListener('keydown',exit);return ()=>{document.removeEventListener('keydown',exit);document.body.style.overflow=overflow}},[full])
 const diagram=<div className="lv-diagram">{fallback}<p>Учебная схема · {chosen?.name||title}</p></div>
 return <section className={'lv '+(full?'lv-full':'')} data-model={title}>
 <header><strong>{title}</strong><button onClick={()=>expand(!full)}>{full?'Свернуть':'На весь экран'}</button></header>
 <div className="lv-layout"><div>
 {flat||failed?diagram:<Rescue fallback={diagram}><div className="lv-canvas">
 <Canvas camera={{fov:36}} dpr={[1,1.5]} frameloop="demand" fallback={diagram} gl={{antialias:true}}>
 <Stage parts={parts} select={select} chosen={chosen?.id||''} hidden={hidden} solo={solo&&!!chosen} cut={cut} opacity={opacity} view={view} fail={()=>fail(true)}/>
 </Canvas></div></Rescue>}
 {chosen&&<div className="mt-2 text-sm text-aqua" aria-live="polite">Выбрано · {chosen.name}</div>}
 <div className="lv-tools">
 {has3D()?<button onClick={()=>{flip(failed?false:!flat);fail(false)}}>{flat||failed?'Объём':'Схема'}</button>:<small>WebGL недоступен. Открыта учебная схема.</small>}
 {!flat&&!failed&&<>
 <button onClick={()=>rotate(v=>v+1)}>Ракурс</button>
 <button aria-pressed={cut} onClick={()=>slice(!cut)}>Срез</button>
 <button disabled={!chosen} aria-pressed={solo} onClick={()=>isolate(!solo)}>Изолировать</button>
 <button onClick={reset}>Сброс</button>
 <label>Плотность остальных слоёв <input aria-label="Плотность" type="range" min=".08" max="1" step=".02" value={opacity} onChange={e=>fade(+e.target.value)}/></label></>}
 </div>
 <small>Масштаб, пропорции и цвета условны. {!flat&&!failed&&'Поворот одним пальцем, масштаб и перенос двумя.'}</small>
 </div><aside>
 <div aria-live="polite" className="lv-info">{chosen?<><strong>{chosen.name}</strong><div>{chosen.info}</div></>:'Выбери часть на модели или в списке. Значок справа управляет видимостью.'}</div>
 {parts.map(p=><div key={p.id} className="lv-row">
 <button aria-pressed={p.id===chosen?.id} onClick={()=>select(p.id)}>{p.name}</button>
 {!flat&&!failed&&<button aria-label={'Видимость · '+p.name} aria-pressed={!hidden.includes(p.id)} onClick={()=>{isolate(false);hide(a=>a.includes(p.id)?a.filter(k=>k!==p.id):a.concat(p.id))}}>{hidden.includes(p.id)?'○':'◉'}</button>}
 </div>)}
 </aside></div></section>
}
