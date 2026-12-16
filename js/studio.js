// A procedural softbox panorama supplies reflections even during passthrough.
export function studio(scene){
 const room=new THREE.Group()
 scene.add(room)
 function surface(geometry,material,y){
  const mesh=new THREE.Mesh(geometry,material)
  mesh.position.y=y
  room.add(mesh)
  return mesh
 }
 const canvas=document.createElement('canvas')
 canvas.width=1024
 canvas.height=512
 const ctx=canvas.getContext('2d')
 const gradient=ctx.createLinearGradient(0,0,0,512)
 for(const [p,c] of [[0,'#111720'],[.38,'#131e2d'],[.5,'#394a60'],[.53,'#191e28'],[1,'#080b10']])gradient.addColorStop(p,c)
 ctx.fillStyle=gradient
 ctx.fillRect(0,0,1024,512)
 const sky=new THREE.CanvasTexture(canvas)
 sky.colorSpace=THREE.SRGBColorSpace
 sky.mapping=THREE.EquirectangularReflectionMapping
 scene.background=sky
 const lights=document.createElement('canvas')
 lights.width=1024
 lights.height=512
 const c=lights.getContext('2d')
 c.drawImage(canvas,0,0)
 c.fillStyle='white'
 for(let i=0;i<4;i++)c.fillRect(20+i*256,90+i%2*70,206,64)
 const map=new THREE.CanvasTexture(lights)
 map.mapping=sky.mapping
 scene.environment=map
 surface(new THREE.CylinderGeometry(11,11,.1,128),new THREE.MeshStandardMaterial({color:0x06080c}),-.18)
 surface(new THREE.CylinderGeometry(2.94,2.94,.13,160),new THREE.MeshStandardMaterial({color:0x232932,metalness:.55,roughness:.67}),-.068)
 for(const [radius,color] of [[2.88,0xc0fb58],[2.78,0x69717d],[3.3,0x434956]]){
  surface(new THREE.RingGeometry(radius,radius+.012,192),new THREE.MeshBasicMaterial({color}),radius>3?-.126:0).rotation.x=-Math.PI/2
 }
 // Soft contact shadow follows the car's dimensions and rotation.
 const shade=ctx.createRadialGradient(512,256,80,512,256,500)
 shade.addColorStop(0,'#000f')
 shade.addColorStop(.72,'#000c')
 shade.addColorStop(1,'#0000')
 const shadowCanvas=document.createElement('canvas')
 shadowCanvas.width=1024
 shadowCanvas.height=1024
 const s=shadowCanvas.getContext('2d')
 s.translate(0,256)
 s.fillStyle=shade
 s.fillRect(0,-256,1024,1024)
 const shadow=new THREE.Mesh(new THREE.PlaneGeometry(5.9,3.2),new THREE.MeshBasicMaterial({map:new THREE.CanvasTexture(shadowCanvas),transparent:true,depthWrite:false}))
 shadow.rotation.x=-Math.PI/2
 shadow.position.y=.006
 return {room,sky,shadow}
}
