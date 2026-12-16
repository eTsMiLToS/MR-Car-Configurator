// Match the material from the supplied glTF, then restrict shared paint by mesh.
export const cars=[
 ['bmw','BMW M4 Competition','Material_692'],
 ['animated','Chevrolet Corvette C8','Body_Color'],
 ['ford','Ford Mustang Shelby GT500','carpaint',/^GT500(Body|Door|Trunk|Bumper|Hood|Fender)/],
 ['lamborghini','Lamborghini Centenario',null],
 ['nissan','Nissan Skyline R34',null],
 ['porsche','Porsche 911 GT3 RS','TwiXeR_992_carPaint.003']
]
export async function vehicle([folder,name,paint,filter]){
 const {scene:model}=await loadModel(folder)
 if(folder==='animated')model.getObjectByName('Object_4')?.removeFromParent()
 const shell=new THREE.Group()
 shell.add(model)
 const box=new THREE.Box3().setFromObject(shell,true)
 const size=box.getSize(new THREE.Vector3())
 const center=box.getCenter(new THREE.Vector3())
 model.position.sub(new THREE.Vector3(center.x,box.min.y,center.z))
 shell.scale.setScalar(4.5/Math.max(size.x,size.z))
 if(size.z>size.x)shell.rotation.y=Math.PI/2
 const paints=[],finishes=[]
 model.traverse(mesh=>{
  if(!mesh.isMesh || mesh.material.name!==paint || (filter&&!filter.test(mesh.name.replace(/[._]/g,''))))return
  const original=mesh.material
  const finish=original.clone()
  finishes.push(finish)
  paints.push(color=>{
   mesh.material=color?finish:original
   if(color){
    finish.color.set(color)
    finish.metalness=.42
    finish.roughness=.24
   }
  })
 })
 return {shell,paints,finishes}
}
export function dispose(shell){
 const resources=new Set()
 shell.traverse(m=>{
  if(!m.isMesh)return
  resources.add(m.geometry)
  resources.add(m.material)
  for(const v of Object.values(m.material))if(v?.isTexture)resources.add(v)
 })
 resources.forEach(r=>r.dispose())
}

// Reassemble large binaries in memory. Keep the artist's glTF and texture URLs intact.
async function loadModel(folder){
 const root='models/'+folder+'/'
 const manager=new THREE.LoadingManager()
 let url
 if(['ford','lamborghini','porsche'].includes(folder)){
  const parts=await Promise.all([0,1,2].map(async n=>{
   const response=await fetch(root+'scene.bin.part0'+n)
   if(!response.ok)throw Error('Missing model data: '+response.url)
   return response.arrayBuffer()
  }))
  url=URL.createObjectURL(new Blob(parts))
  manager.setURLModifier(path=>path.endsWith('/scene.bin')?url:path)
 }
 try{
  return await new THREE.GLTFLoader(manager).loadAsync(root+'scene.gltf')
 }finally{
  if(url)URL.revokeObjectURL(url)
 }
}
