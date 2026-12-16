// Draw the interface on one plane. All pointer types use the same UV hit boxes.
export const colors=[null,'#2776ff','#ed3646','#ffab23','#44cdb0','#efefee','#202630']
export function createPanel(camera,action){
 const canvas=document.createElement('canvas')
 canvas.width=1800
 canvas.height=320
 const c=canvas.getContext('2d')
 c.scale(2,2)
 const texture=new THREE.CanvasTexture(canvas)
 texture.colorSpace=THREE.SRGBColorSpace
 const panel=new THREE.Mesh(new THREE.PlaneGeometry(1,160/900),new THREE.MeshBasicMaterial({map:texture,transparent:true,depthTest:false,depthWrite:false,toneMapped:false}))
 panel.renderOrder=999
 panel.frustumCulled=false
 camera.add(panel)
 let targets=[],hover=''
 const lime='#c1fa58'
 function rect(x,y,w,h,color,r=10){
  c.fillStyle=color
  c.beginPath()
  c.roundRect(x,y,w,h,r)
  c.fill()
 }
 function label(value,x,y,size,color='#f4f6fb',align='center'){
  c.font='600 '+size+'px Arial'
  c.fillStyle=color
  c.textAlign=align
  c.textBaseline='middle'
  c.fillText(value,x,y)
 }
 function button(key,x,y,w,text,active=false){
  targets.push({key,x,y,w})
  rect(x,y,w,50,active?lime:hover===key?'#475468':'#262e39')
  label(text,x+w/2,y+26,text.length>3?16:24,active?'#151921':'white')
 }
 function draw(state){
  targets=[]
  c.clearRect(0,0,900,160)
  rect(0,0,900,160,'#505967',22)
  rect(1,1,898,158,'#11161efc',21)
  button('prev',16,16,56,'‹')
  button('next',828,16,56,'›')
  label('0'+(state.index+1)+'   /   06',128,42,15,lime)
  label(state.message||state.name,450,42,23)
  label(state.hint||Math.round(state.scale*100)+'%',748,42,15,lime)
  if(state.canPaint){
   colors.forEach((color,i)=>{
    const x=18+52*i,key='c'+i
    targets.push({x,y:91,w:50,key})
    rect(x+2,93,46,46,state.color===i?lime:hover===key?'white':'#11161e',24)
    rect(x+5,96,40,40,'#11161e',22)
    rect(x+8,99,34,34,color||'#343e4c',18)
    if(!i)label('F',x+25,117,15)
   })
  }else label('Factory finish',188,116,18)
  button('left',399,91,56,'↶')
  button('auto',462,91,99,'360° Auto',state.auto)
  button('right',568,91,56,'↷')
  button('minus',647,91,56,'−')
  button('plus',710,91,56,'+')
  button('reset',786,91,98,'Reset')
  texture.needsUpdate=true
 }
 function point(ray,click,state){
  const uv=ray.intersectObject(panel,false)[0]?.uv
  const key=uv&&targets.find(t=>Math.abs(uv.x*900-t.x-t.w/2)<t.w/2&&Math.abs((1-uv.y)*160-t.y-25)<25)?.key
  if(hover!==key){hover=key;draw(state)}
  if(key&&click)action(key)
  return !!uv
 }
 return {panel,draw,point}
}
