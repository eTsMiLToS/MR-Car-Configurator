import {cars,vehicle,dispose} from './cars.js'
import {createPanel,colors} from './panel.js'
import {studio} from './studio.js'
const scene=document.querySelector('a-scene')
if(!scene.hasLoaded)await new Promise(resolve=>scene.addEventListener('loaded',resolve,{once:true}))
const world=scene.object3D, camera=scene.camera, xr=scene.renderer.xr
const {room,sky,shadow}=studio(world)
const pivot=new THREE.Group()
pivot.add(shadow)
world.add(pivot)
const state={index:0,scale:1,auto:false,color:0}
const {panel,draw,point}=createPanel(camera,act)
let current,ar=false,busy=false
function desktop(){
 const aspect=innerWidth/innerHeight
 const z=-Math.max(7.15,8/aspect)
 room.position.z=z
 pivot.position.set(0,0,z)
 camera.el.object3D.rotation.x=-Math.atan(-1/z)-.15
 panel.scale.setScalar(Math.min(1.02,.72*aspect))
 panel.position.set(0,-.353+panel.scale.x*80/900,-1)
}
function resize(){if(!xr.isPresenting)desktop()}
resize()
addEventListener('resize',resize)
function reset(){
 state.auto=false
 state.scale=1
 state.color=0
 pivot.rotation.y=-2.18
 current?.paints.forEach(set=>set(null))
}
async function select(index){
 if(busy)return
 busy=true
 state.message='Loading '+cars[index][1]+'…'
 draw(state)
 try{
  const next=await vehicle(cars[index])
  reset()
  if(current){
   pivot.remove(current.shell)
   dispose(current.shell)
   current.finishes.forEach(m=>m.dispose())
  }
  current=next
  pivot.add(current.shell)
  Object.assign(state,{index,name:cars[index][1],canPaint:current.paints.length>0,message:''})
  document.body.dataset.car=cars[index][0]
 }catch(error){
  console.error(error)
  state.message='Load failed • choose another car'
 }finally{busy=false;draw(state)}
}
function act(key){
 if(key==='next'||key==='prev')return select((state.index+(key==='next'?1:5))%6)
 if(/^v[0-5]$/.test(key))return select(+key[1])
 if(key==='reset')reset()
 if(key==='auto')state.auto=!state.auto
 if(key==='left'||key==='right'){
  state.auto=false
  pivot.rotation.y+=key==='left'?-.26:.26
 }
 if(key==='plus'||key==='minus')state.scale=THREE.MathUtils.clamp(state.scale+(key==='plus'?.1:-.1),.4,ar?4:1.16)
 if(key.startsWith('c')&&state.canPaint){
  state.color=+key[1]
  current.paints.forEach(set=>set(colors[state.color]))
 }
 draw(state)
}
const keys={ArrowLeft:'left',ArrowRight:'right',' ':'auto','+':'plus','=':'plus','-':'minus',r:'reset',c:'cycle'}
addEventListener('keydown',e=>{
 const k=keys[e.key]||(/^[1-6]$/.test(e.key)?'v'+(e.key-1):null)
 if(k&&!e.repeat)act(k==='cycle'?'c'+(state.color+1)%colors.length:k)
})
const ray=new THREE.Raycaster()
let dragging=false
function mouse(e,click){
 ray.setFromCamera({x:e.clientX/innerWidth*2-1,y:1-e.clientY/innerHeight*2},camera)
 return point(ray,click,state)
}
scene.canvas.addEventListener('pointerdown',e=>{dragging=!mouse(e,true)})
addEventListener('pointerup',()=>dragging=false)
addEventListener('pointermove',e=>{
 if(dragging){pivot.rotation.y+=e.movementX*.01;state.auto=false;draw(state)}
 else scene.canvas.style.cursor=mouse(e,false)?'pointer':'grab'
})
// WebXR target rays originate at the controller grip direction.
const reticle=new THREE.Mesh(new THREE.RingGeometry(.08,.095,48),new THREE.MeshBasicMaterial({color:0xc1fa58,side:THREE.DoubleSide}))
reticle.rotation.x=-Math.PI/2
reticle.visible=false
world.add(reticle)
let source,active
function aim(hand,click){
 ray.ray.origin.setFromMatrixPosition(hand.matrixWorld)
 ray.ray.direction.set(0,0,-1).transformDirection(hand.matrixWorld)
 if(!point(ray,click,state)&&click&&ar&&reticle.visible){
  pivot.position.copy(reticle.position)
  state.hint='Placed'
  draw(state)
 }
}
for(let i=0;i<2;i++){
 const hand=xr.getController(i)
 const line=new THREE.Line(new THREE.BufferGeometry().setFromPoints([new THREE.Vector3(),new THREE.Vector3(0,0,-1.6)]),new THREE.LineBasicMaterial({color:0xc1fa58}))
 hand.add(line)
 world.add(hand)
 hand.addEventListener('connected',()=>active=hand)
 hand.addEventListener('selectstart',()=>{active=hand;aim(hand,true)})
}
for(const mode of ['ar','vr']){
 const button=document.getElementById(mode)
 navigator.xr?.isSessionSupported('immersive-'+mode).then(ok=>button.hidden=!ok).catch(()=>{})
 button.onclick=async()=>{
  try{await (mode==='ar'?scene.enterAR():scene.enterVR())}
  catch{state.message='XR unavailable • check permissions';draw(state)}
 }
}
xr.addEventListener('sessionstart',async()=>{
 const session=xr.getSession()
 ar=scene.is('ar-mode')||session.environmentBlendMode!=='opaque'
 room.visible=!ar
 world.background=ar?null:sky
 pivot.position.set(0,ar?.75:0,ar?-1.8:-4.7)
 room.position.z=-4.7
 panel.position.set(0,-.47,-1.25)
 panel.scale.setScalar(1.32)
 if(ar){
  state.hint='Tabletop'
  draw(state)
  try{
   const space=await session.requestReferenceSpace('viewer')
   const hit=await session.requestHitTestSource({space})
   if(xr.getSession()===session)source=hit
  }catch{state.hint='Fixed view';draw(state)}
 }
})
xr.addEventListener('sessionend',()=>{
 source=null
 reticle.visible=ar=false
 room.visible=true
 world.background=sky
 state.hint=''
 state.scale=Math.min(1.16,state.scale)
 desktop()
 draw(state)
})
// A-Frame owns the render loop. Keep animation frame-rate independent.
world.onBeforeRender=()=>{
 const dt=scene.delta||0
 if(state.auto)pivot.rotation.y+=Math.min(dt,100)*.00055
 pivot.scale.setScalar(state.scale*(ar?.22:1))
 if(active?.visible&&xr.isPresenting)aim(active,false)
 if(source&&scene.frame){
  const hit=scene.frame.getHitTestResults(source)[0]?.getPose(xr.getReferenceSpace())
  reticle.visible=!!hit&&hit.transform.matrix[5]>.85
  if(reticle.visible)reticle.position.setFromMatrixPosition(new THREE.Matrix4().fromArray(hit.transform.matrix))
 }
}
select(0)
