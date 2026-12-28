import * as T from 'three';
import { startArrival, flightMs, lessonStars } from './arrival.js';
import { exampleFor } from './examples.js';
import { paint, staves } from './glyphs.js';
const nodes = [
    {
      id: "pitch",
      title: "Pitch",
      x: 40,
      y: 7,
      topics: ["Frequency", "Hertz", "Higher and lower", "Hearing a pitch"],
      lesson: "template.html?lesson=lessons/pitch.json"
    },
    {
      id: "notes",
      title: "Notes",
      x: 40,
      y: 18,
      topics: ["A pitch placed in time", "Start and length", "Notes in a tuning"],
      lesson: "template.html?lesson=lessons/notes.json"
    },
    {
      id: "intervals",
      title: "Intervals",
      x: 40,
      y: 29,
      topics: ["Distance between pitches", "Frequency ratios", "Cents"],
      lesson: "template.html?lesson=lessons/intervals.json"
    },
    {
      id: "generated-collection",
      title: "Generator",
      x: 62,
      y: 23,
      topics: ["Generator", "Stacking", "Modulo period", "Generated collections"],
      lesson: "template.html?lesson=lessons/generated-collection.json"
    },
    {
      id: "moments-of-symmetry",
      title: "MOS",
      x: 85,
      y: 14,
      topics: ["MOS scales", "Large and small steps", "Well-formedness", "Generator chains"],
      lesson: "template.html?lesson=lessons/moments-of-symmetry.json"
    },
    {
      id: "chords",
      title: "Chords",
      x: 13,
      y: 40,
      topics: ["Notes at once", "Stacked intervals", "Chord ratios such as 4:5:6"],
      lesson: "template.html?lesson=lessons/chords.json"
    },
    {
      id: "scales",
      title: "Scales",
      x: 57,
      y: 40,
      topics: ["Ordered pitches", "Steps", "Repeating at a period"],
      lesson: "template.html?lesson=lessons/scales.json"
    },
    {
      id: "period",
      title: "Period",
      x: 85,
      y: 38,
      topics: ["Equivalence interval", "Octaves and non-octaves", "Repeat span", "Scale frame"],
      lesson: "template.html?lesson=lessons/period.json"
    },
    {
      id: "harmonies",
      title: "Harmonies",
      x: 13,
      y: 52,
      topics: ["Chords in succession", "Progressions", "Voice leading"],
      lesson: "template.html?lesson=lessons/harmonies.json"
    },
    {
      id: "just-intonation",
      title: "Just Intonation",
      x: 37,
      y: 52,
      topics: ["Simple ratios", "Consonant intervals", "JI limits", "JI triads"],
      lesson: "template.html?lesson=lessons/just-intonation.json"
    },
    {
      id: "melodies",
      title: "Melodies",
      x: 66,
      y: 52,
      topics: ["Notes in succession", "Contour", "Steps and leaps"],
      lesson: "template.html?lesson=lessons/melodies.json"
    },
    {
      id: "harmonic-series",
      title: "Harmonic Series",
      x: 24,
      y: 64,
      topics: ["Overtones", "Whole-number ratios", "3/2 and 5/4", "Timbre and tuning"],
      lesson: "harmonic-series.html"
    },
    {
      id: "commas",
      title: "Commas",
      x: 52,
      y: 64,
      topics: ["Small intervals", "81/80", "Where JI routes disagree", "Tempering out"],
      lesson: "template.html?lesson=lessons/commas.json"
    },
    {
      id: "neji",
      title: "NEJI",
      x: 87,
      y: 62,
      topics: ["Near-equal JI", "JI approximating an EDO", "Harmonics over a shared fundamental"],
      lesson: "template.html?lesson=lessons/neji.json"
    },
    {
      id: "temperaments",
      title: "Temperament",
      x: 63,
      y: 75,
      topics: ["Tempering", "Commas tempered out", "Mappings", "Consistent approximation"],
      lesson: "template.html?lesson=lessons/temperaments.json"
    },
    {
      id: "otonal-utonal",
      title: "Otonal and Utonal",
      x: 11,
      y: 78,
      topics: ["Harmonic-series chords", "Subharmonic chords", "Mirror images"],
      lesson: "template.html?lesson=lessons/otonal-utonal.json"
    },
    {
      id: "subharmonic-series",
      title: "Subharmonic Series",
      x: 35,
      y: 78,
      topics: ["Undertones", "8:n ratios", "Inversional color", "Octave reduction"],
      lesson: "template.html?lesson=lessons/subharmonic-series.json"
    },
    {
      id: "equal-tuning",
      title: "Equal Tunings",
      x: 87,
      y: 80,
      topics: ["Equal divisions", "Step size", "EDO and EDx", "Approximation"],
      lesson: "template.html?lesson=lessons/equal-tuning.json"
    },
    {
      id: "tonality-diamond",
      title: "Tonality Diamond",
      x: 11,
      y: 93,
      topics: ["Odd-limit harmony", "Ratio grids", "Otonal and utonal sets", "Chord families"],
      lesson: "template.html?lesson=lessons/tonality-diamond.json"
    },
    {
      id: "rtt",
      title: "Regular Temperament Theory",
      x: 42,
      y: 93,
      topics: ["Commas tempered out", "Mappings", "Generators", "Temperament families"],
      lesson: "template.html?lesson=lessons/rtt.json"
    },
    {
      id: "well-temperament",
      title: "Well-Temperament",
      x: 68,
      y: 93,
      topics: ["Unequal tempering", "Every key usable", "Key colour", "Historical tunings"],
      lesson: "template.html?lesson=lessons/well-temperament.json"
    }
  ];
  const links = [
    { from: "pitch", to: "notes", type: "required" },
    { from: "notes", to: "intervals", type: "required" },
    { from: "intervals", to: "chords", type: "required" },
    { from: "intervals", to: "scales", type: "required" },
    { from: "intervals", to: "just-intonation", type: "required" },
    { from: "intervals", to: "generated-collection", type: "required" },
    { from: "intervals", to: "period", type: "required" },
    { from: "generated-collection", to: "moments-of-symmetry", type: "required" },
    { from: "period", to: "moments-of-symmetry", type: "required" },
    { from: "scales", to: "moments-of-symmetry", type: "required" },
    { from: "chords", to: "harmonies", type: "required" },
    { from: "scales", to: "melodies", type: "required" },
    { from: "just-intonation", to: "harmonic-series", type: "required" },
    { from: "just-intonation", to: "commas", type: "required" },
    { from: "just-intonation", to: "neji", type: "required" },
    { from: "harmonic-series", to: "subharmonic-series", type: "required" },
    { from: "harmonic-series", to: "otonal-utonal", type: "required" },
    { from: "subharmonic-series", to: "otonal-utonal", type: "required" },
    { from: "otonal-utonal", to: "tonality-diamond", type: "required" },
    { from: "commas", to: "temperaments", type: "required" },
    { from: "temperaments", to: "rtt", type: "required" },
    { from: "temperaments", to: "well-temperament", type: "required" },
    { from: "equal-tuning", to: "rtt", type: "required" },
    { from: "equal-tuning", to: "well-temperament", type: "required" },
    { from: "equal-tuning", to: "neji", type: "required" },
    { from: "chords", to: "just-intonation", type: "related" },
    { from: "scales", to: "just-intonation", type: "related" },
    { from: "harmonies", to: "just-intonation", type: "related" },
    { from: "just-intonation", to: "melodies", type: "related" }
  ];
const $=s=>document.querySelector(s),V=T.Vector3,cam=new T.PerspectiveCamera(54,1,.01,400),scene=new T.Scene(),world=new T.Group(),ray=new T.Raycaster()
const cv = document.createElement('canvas')
const context = cv.getContext('webgl2', {antialias:true})
const R = context && new T.WebGLRenderer({canvas:cv, context})
scene.add(world)
let active=-1,yaw=0,pitch=0,z=1,vr=false,moving=false,reduce=matchMedia('(prefers-reduced-motion:reduce)').matches
function texture(w,h,draw){let c=document.createElement('canvas');c.width=w;c.height=h;draw(c.getContext('2d'),w,h);let t=new T.CanvasTexture(c);t.colorSpace=T.SRGBColorSpace;return t}
let glow=texture(128,128,c=>{let g=c.createRadialGradient(64,64,0,64,64,64);[1,.52,.14,.035,0].forEach((a,i)=>g.addColorStop(i/4,'rgba(255,255,255,'+a+')'));c.fillStyle=g;c.fillRect(0,0,128,128)})
// Broad, continuous phase curves drawn behind the entire map.
const wash=new T.ShaderMaterial({
 depthTest:false,depthWrite:false,
 uniforms:{time:{value:0},turn:{value:0},light:{value:1}},
 vertexShader:`varying vec2 p;
 void main(){p=position.xy;gl_Position=vec4(p,0.999,1.);}`,
 fragmentShader:`varying vec2 p;
 uniform float time,turn,light;
 float fold(float v){
   float w=mix(3.3,13.,smoothstep(-.08,.08,v));
   return exp(-abs(v)*w)*.72+.28*exp(-abs(v)*1.8);
 }
 void main(){
   float t=time*.135;
   float x=p.x+.055*sin(turn), y=p.y;
   float a=y-.76+.22*x+.34*sin(2.45*x+.83*t+.4)+.09*cos(3.*x-t);
   float b=y+.79-.22*x-.32*sin(2.8*x-.69*t+1.1)+.085*cos(x*4.+t);
   float edge=smoothstep(.12,1.28,length(p));
   vec3 col=vec3(.020,.031,.071)+vec3(.009,.021,.039)*(1.-edge);
   col+=mix(vec3(.025,.17,.19),vec3(.08,.105,.23),smoothstep(-1.,.8,x))*fold(a)*(.26+.74*edge);
   col+=mix(vec3(.04,.09,.17),vec3(.17,.10,.24),smoothstep(-1.,.8,x))*fold(-b)*(.26+.74*edge);
   col*=1.-.26*smoothstep(.92,1.4,length(p));
   gl_FragColor=vec4(mix(vec3(.012,.024,.071),col,light),1.);
 }`
})
const backdrop=new T.Mesh(new T.PlaneGeometry(2,2),wash)
backdrop.frustumCulled=false;backdrop.renderOrder=-100;scene.add(backdrop)
const audio = window.XenAudio;
const sound = $('#sound');
let muted = false;
try { muted = localStorage.getItem('xen.map.muted') === 'true'; } catch {}
function updateSound() {
  sound.setAttribute('aria-pressed', String(muted));
  sound.title = muted ? 'Unmute map sounds' : 'Mute map sounds';
  if (muted) audio?.stopNotes();
}
sound.onclick = () => {
  muted = !muted;
  updateSound();
  if (!muted) unlockSound();
  try { localStorage.setItem('xen.map.muted', String(muted)); } catch {}
};
updateSound();

function unlockSound() {
  if (!muted) audio?.resume().catch(() => {});
}
const initialVariant = id => id === 'moments-of-symmetry' ? 1 : 0;
let variant = 0;
let playedSelection = false;
let animation = null;
function repaint(i, elapsed = null) {
  const map = items[i].ball.material.map;
  const id = nodes[i].id;
  paint(map.image.getContext('2d'), id, colors[i], i === active ? variant : initialVariant(id), elapsed, false);
  map.needsUpdate = true;
}
function stopExample() {
  audio?.stopNotes();
  if (animation) repaint(active);
  animation = null;
}
function playExample(onGlyph) {
  stopExample();
  unlockSound();
  const id = nodes[active].id;
  // Play the visible ratio or scale first. Subsequent glyph taps cycle it.
  if (playedSelection && onGlyph && (id === 'moments-of-symmetry' || id === 'just-intonation')) {
    variant = (variant + 1) % 3;
    repaint(active);
  }
  playedSelection = true;
  const { events, voice, duration } = exampleFor(id, variant);
  if (!muted) audio?.scheduleEvents({ bpm: 60, events, voice });
  if (!reduce) animation = { start: performance.now(), duration };
}
function animateExample() {
  if (!animation) return;
  const elapsed = (performance.now() - animation.start) / 1000;
  if (reduce || elapsed >= animation.duration) {
    repaint(active);
    animation = null;
  } else {
    repaint(active, elapsed);
  }
}
document.addEventListener('visibilitychange', () => {
  if (document.hidden) stopExample();
});

const anchors=[0,4,9,11,14],colors=['#ffbc74','#ffbc74','#ffbc74','#a38cff','#a38cff','#ffbc74','#b69aff','#a38cff','#ffbc74','#42fce8','#a38cff','#ff8aba','#5be3ff','#5be3ff','#65b7ff','#ff8aba','#ff8aba','#65b7ff','#ff8aba','#65b7ff','#65b7ff']
scene.add(new T.AmbientLight(0xffffff,.14));let sun=new T.DirectionalLight(0xfffaff,3.6);sun.position.set(-5,6,2);scene.add(sun)
let sphere=new T.SphereGeometry(1,48,32)
function label(str){
 const lines=str.length>14&&/[ -]/.test(str)?str.replace('Well-','Well- ').split(' '):[str]
 if(lines.length===3)lines.splice(0,2,lines[0]+' '+lines[1])
 const pen=document.createElement('canvas').getContext('2d')
 pen.font='600 64px Arial'
 const w=Math.ceil(Math.max(...lines.map(s=>pen.measureText(s).width)))+28,h=lines.length*74+12
 const map=texture(w,h,c=>{
  c.font=pen.font;c.textAlign='center';c.textBaseline='middle';c.lineJoin='round'
  c.strokeStyle='#04091be6';c.lineWidth=10;c.fillStyle='white'
  lines.forEach((s,i)=>{const y=45+74*i;c.strokeText(s,w/2,y);c.fillText(s,w/2,y)})
 })
 const tag=new T.Sprite(new T.SpriteMaterial({map,depthTest:true,depthWrite:false}))
 tag.userData.aspect=w/h;tag.userData.height=h/64
 return tag
}
// Keep the staff behind the notes. Measure the pixel footprint on the
// projected sprite so zooming never reduces a line to a fraction of a pixel.
function staffSprite({ space, mid }, color) {
  const material = new T.ShaderMaterial({
    transparent: true, depthWrite: false,
    uniforms: {
      ink: { value: new T.Color(color) }, opacity: { value: 1 },
      mid: { value: mid }, spacing: { value: space }
    },
    vertexShader: `
      varying vec2 p;
      void main() {
        p = position.xy * vec2(640., -640.);
        vec4 center = modelViewMatrix[3];
        center.xy += position.xy * length(modelMatrix[0].xyz);
        gl_Position = projectionMatrix * center;
      }`,
    fragmentShader: `
      varying vec2 p;
      uniform vec3 ink;
      uniform float mid, spacing, opacity;
      void main() {
        float y = p.y - mid;
        float nearest = clamp(round(y / spacing), -2., 2.) * spacing;
        vec2 pixel = fwidth(p);
        float halfWidth = max(2.5, .6 * pixel.y);
        float line = clamp(.5 + (halfWidth - abs(y - nearest)) / pixel.y, 0., 1.);
        float ends = clamp(.5 + (278. - abs(p.x)) / pixel.x, 0., 1.);
        gl_FragColor = vec4(ink, .7 * opacity * line * ends);
        #include <colorspace_fragment>
      }`
  });
  return new T.Sprite(material);
}

let targets=[],items=nodes.map((n,i)=>{
let group=new T.Group(),color=colors[i],map=texture(640,640,c=>paint(c,n.id,color,initialVariant(n.id)))
let ball=new T.Sprite(new T.SpriteMaterial({map,depthWrite:false})),halo=new T.Sprite(new T.SpriteMaterial({color,map:glow,opacity:.28,depthWrite:false,blending:T.AdditiveBlending})),tag=label(i===19?'RTT':n.title)
if(n.id==='intervals'||n.id==='just-intonation')halo.visible=false
ball.scale.setScalar(2.45);ball.renderOrder=tag.renderOrder=1;halo.scale.setScalar(3.6);group.add(ball,halo,tag);world.add(group)
const staff=staves[n.id] && staffSprite(staves[n.id],color)
if(staff){
 staff.scale.copy(ball.scale)
 group.add(staff)
}
ball.userData.i=tag.userData.i=i;targets.push(ball,tag)
return {group,tag,ball,halo,staff,to:new V(),radius:0}
})
let edges=links.map(l=>{let a=nodes.findIndex(n=>n.id==l.from),b=nodes.findIndex(n=>n.id==l.to),line=new T.Line(new T.BufferGeometry().setFromPoints([new V(),new V()]),new T.LineBasicMaterial({color:l.type=='related'?0xd891ff:0x83deff,transparent:true,depthWrite:false,opacity:.17}));line.frustumCulled=false;world.add(line);return {a,b,line}})
const plan=$('#plan'),mode=$('#mode'),tiles=$('#topics'),summary=$('#summary'),paths=$('#paths')
const order=[0,1,2,5,6,3,7,8,10,4,9,17,11,12,13,16,14,15,19,20,18]

function nodesIcon(i){
 const c=document.createElement('canvas');c.width=c.height=150
 c.getContext('2d').drawImage(items[i].ball.material.map.image,0,0,150,150)
 // The flat icon keeps its baked staff. The 3D view draws it separately.
 if(items[i].staff)repaint(i)
 return c.toDataURL()
}
const buttons=[]
for(const i of order){
 const btn=document.createElement('button'),icon=document.createElement('img')
 icon.alt='';icon.src=nodesIcon(i)
 btn.append(icon,document.createTextNode(nodes[i].title))
 btn.onclick=()=>selectLesson(i===active?-1:i)
 tiles.append(btn);buttons[i]=btn
}
const routes=edges.map(({a,b},k)=>{
 const line=document.createElementNS('http://www.w3.org/2000/svg','path')
 paths.append(line);return {a,b,line,type:links[k].type}
})
function arrangePlan(){
 if(plan.hidden)return
 const {width:w,height:h}=$('#network').getBoundingClientRect()
 const compact=h<405&&w>h*1.45,wide=w>=770||compact
 // Positions are fixed for each viewport. The eighth and ninth levels follow the harmonic branch.
 const positions=[
 [50,0],[50,1],[50,2],[64,3],[76,4],[12,3],[36,3],[88,3],[12,4],[50,5],[36,4],
 [17,6],[48,6],[84,6],[48,7],[17,8],[17,7],[85,5],[17,9],[48,8.45],[82,8.45]
 ]
 if(compact){
 positions[0]=[11,0];positions[1]=[30.5,.32];positions[2]=[50,.65]
 for(let i=3;i<21;i++)positions[i][1]-=1.35
 }
 const n=compact?7.65:9
 const bh=Math.min(58,h/(n+1)*.73),pitch=(h-bh-4)/n
 const pts=positions.map(([u,v],i)=>{
  const x=w*u/100,y=2+bh/2+v*pitch
  const bw=compact&&i<3?w*.16:wide?Math.min(i===19?262:228,w*(i===19?.255:(i===11||i>=14)&&i!==17?.218:.186)):w*([3,5,6,7,8,10].includes(i)?.229:i===14||i===19?.322:.29)
  const btn=buttons[i]
  btn.style.cssText='left:'+x+'px;top:'+y+'px;--width:'+bw+'px;--height:'+bh+'px'
  btn.lastChild.data=((i===19)&&(w<1000||h<650))?'RTT':nodes[i].title
  return {x,y,bw}
 })
 for(const {a,b,line,type} of routes){
  const A=pts[a],B=pts[b]
  // Route connections through the spaces between rows and columns.
  const mid=(A.y+B.y)/2
  let d='M '+A.x+' '+A.y+' V '+mid+' H '+B.x+' V '+B.y
  if(compact&&a<2)d='M '+A.x+' '+A.y+' L '+B.x+' '+B.y
  if(a===2&&b===9)d='M '+A.x+' '+A.y+' V '+B.y
  if(type==='related'){
   const top=A.y<B.y?A:B,bot=A.y<B.y?B:A
   const x=(a===5?.24:.49)*w
   const y=bot.y-pitch*.52
   d='M '+top.x+' '+top.y+' V '+(top.y+pitch*.47)+' H '+x+' V '+y+' H '+(bot.x-w*.05)+' V '+bot.y
   if(top.y===pts[8].y)d='M '+top.x+' '+top.y+' V '+(top.y+pitch*.55)+' H '+(bot.x-w*.10)+' V '+bot.y
  }
  if(a===11&&b===15)d='M '+A.x+' '+A.y+' H '+w*.016+' V '+B.y+' H '+B.x
  if(a===17&&b!==13)d='M '+A.x+' '+A.y+' H '+w*.672+' V '+(B.y-pitch*.87)+' H '+(B.x+w*.032)+' V '+B.y
  if(a===14)d='M '+A.x+' '+A.y+' V '+(B.y-pitch*.60)+' H '+(B.x-w*.04)+' V '+B.y
  line.setAttribute('d',d)
 }
}
function lessonLink(n){
 return '<a class="begin" href="'+n.lesson+'" aria-label="Begin lesson — '+n.title+'">Begin lesson</a>'
}
// Zoom about the selected concept's actual screen position, even mid-flight.
let enteringLesson = false;
document.addEventListener('click', async event => {
  const link = event.target.closest('a.begin');
  if (!link || event.defaultPrevented || event.button !== 0 || event.metaKey || event.ctrlKey ||
      event.shiftKey || event.altKey || reduce || !cv.animate) return;
  event.preventDefault();
  if (enteringLesson) return;
  enteringLesson = true;
  stopExample();
  const view = plan.hidden ? cv : plan;
  const point = items[active].projected;
  const tile = buttons[active].getBoundingClientRect();
  const x = plan.hidden ? (1 + (point?.x ?? 0)) * innerWidth / 2 : tile.left + tile.width / 2;
  const y = plan.hidden ? (1 - (point?.y ?? 0)) * innerHeight / 2 : tile.top + tile.height / 2;
  const duration = flightMs;
  document.body.inert = true;
  view.style.transformOrigin = x + 'px ' + y + 'px';
  const zoom = view.animate([
    { transform: 'none' },
    { transform: 'translate(' + (innerWidth / 2 - x) + 'px,' + (innerHeight / 2 - y) + 'px) scale(5)' }
  ], { duration, easing: 'cubic-bezier(.32,.12,.36,1)', fill: 'forwards' });
  const clearStars = lessonStars(zoom, x, y);
  const fade = document.body.animate([
    { opacity: 1 }, { opacity: 1, offset: .32 }, { opacity: 0 }
  ], { duration, fill: 'forwards' });
  // A cached map must still be interactive when the reader goes Back.
  window.addEventListener('pageshow', function restoreMap(event) {
    if (!event.persisted) return;
    window.removeEventListener('pageshow', restoreMap);
    zoom.cancel();
    fade.cancel();
    view.style.transformOrigin = '';
    document.body.inert = false;
    enteringLesson = false;
  });
  await fade.finished;
  clearStars();
  location.assign(link.href);
});

function selectLesson(i){
 if(i!==active)go(i)
 buttons.forEach((btn,k)=>{
  btn.className=k===i?'current':routes.some(r=>r.a===k&&r.b===i||r.b===k&&r.a===i)?'linked':''
  btn.setAttribute('aria-label',nodes[k].title);btn.setAttribute('aria-pressed',k===i)
 })
 routes.forEach(({line,a,b,type})=>{line.setAttribute('class',type+(i<0?'':a===i||b===i?' lit':' dim'));if(a===i||b===i)paths.append(line)})
 summary.innerHTML=i<0?'<span>Suggested order</span><span>Related ideas</span>':lessonLink(nodes[i])

}
function showPlan(open){
 if(arrival){endArrival();distance=framing()}
 if(!R && !open)return selectLesson(-1)
 keys.clear();touches.clear();pair=start=null;cancel()
 mode.textContent=open?'3D map':'Lesson map'
 mode.setAttribute('aria-expanded',String(open))
 if(open)stopExample()
 else{
  // Finish the camera and node transition before uncovering the canvas.
  if(roaming||(!flight&&active>=0&&eye.distanceTo(pivot)<.001))go(active)
  if(flight)flight.time=flight.duration
  last=performance.now()
  drawMap(last,true)
 }
 plan.hidden=!open;document.body.classList.toggle('planning',open)
 if(open){selectLesson(active);arrangePlan()}
}
new ResizeObserver(arrangePlan).observe($('#network'))
mode.onclick=()=>showPlan(plan.hidden)
$('#home').onclick=()=>{keys.clear();go(-1);if(!plan.hidden)selectLesson(-1)}
const clamp=T.MathUtils.clamp, velocity=new V(),stick=new V(),keys=new Set(),eye=new V()
let start=null,vx=0,vy=0,az=0,el=0,clock=0,flight=null,wheel=0
const rig=new T.Group();scene.add(rig);rig.add(cam)
const pivot=new V(),origin=new V()
const pan=new V(),offset=new V(),basis=new T.Euler(0,0,0,"YXZ");let distance=0, zoomFactor=1
const direction=()=>new V(0,0,1).applyEuler(new T.Euler(el,az,0,'YXZ'))
function framing(){
 const aspect=vr?1.25:cam.aspect
 if(active>=0)return 6
 // Fit a bounding sphere, including enough room for labels, at any angle.
 const half=.5095*Math.min(.72,.91*aspect)
 return 4.75*Math.sqrt(1+1/(half*half))
}
function cancel(){vx=vy=wheel=0;velocity.setScalar(0);yaw=az;pitch=el}
// Keep continuous angles while dragging. Only wrap the delta for automatic flights.
const shortest=r=>Math.atan2(Math.sin(r),Math.cos(r))
function fly(i,a,b,zoom=1){
 const departure=roaming||flight?.departure?eye.clone():null
 roaming=false
 cancel()
 const turn=Math.atan2(Math.sin(a-az),Math.cos(a-az))
 const dest=i<0?origin:items[i].to
 flight={departure,travelStart:eye.clone(),positions:items.map(o=>o.group.position.clone()),from:pivot.clone(),radius:distance,a:az,b:el,turn,tilt:shortest(b-el),time:0,
 duration:clamp(.87+pivot.distanceTo(dest)*.063+Math.abs(turn)*.14,.82,1.65)}
 zoomFactor=zoom
}
function go(i){
 endArrival()
 if(!R){active=i;return}
 stopExample()
 if(i!==active){
  playedSelection=false
  const previous=active
  active=i
  if(previous>=0 && variant!==initialVariant(nodes[previous].id))repaint(previous)
  variant=i<0?0:initialVariant(nodes[i].id)
 }
 pan.setScalar(0)
 basis.set(el,az,0,'YXZ')
 layout()
 fly(i,i<0?0:az,i<0?0:el)
}
const xa=$('#xa'),community=$('#community')
xa.onclick=()=>{stopExample();keys.clear();xa.setAttribute('aria-expanded','true');community.showModal()}
$('#closeXA').onclick=()=>community.close()
community.addEventListener('click',e=>{
 const r=community.getBoundingClientRect()
 if(e.target===community&&(e.clientX<r.left||e.clientX>r.right||e.clientY<r.top||e.clientY>r.bottom))community.close()
})
community.onclose=()=>{xa.setAttribute('aria-expanded','false');last=performance.now()}
window.addEventListener('keydown',e=>{
 if(community.open)return
 if(e.ctrlKey||e.metaKey||e.altKey)return
 if(e.code==='Escape')return plan.hidden?$('#home').click():showPlan(false);if(!plan.hidden)return
 if(!/^(Key[WASDQE]|Arrow(Left|Right|Up|Down))$/.test(e.code))return
 e.preventDefault();endArrival();if(flight)cancel();if(!["KeyW","KeyS"].includes(e.code))resumeOrbit();keys.add(e.code)
})
window.addEventListener('keyup',e=>keys.delete(e.code))
window.addEventListener('blur',()=>{keys.clear();stick.setScalar(0);touches.clear();pair=start=null;cancel()})
// Work in the viewing plane so the web fills both portrait and landscape screens.
let idle=0,phase=0
const facing=new T.Quaternion(),inverse=new T.Quaternion()
let retreatLimit=6
function web(dt){
 const aspect=vr?1.25:cam.aspect
 idle+=((start||pair||vr||reduce||keys.size?0:1)-idle)*(1-Math.exp(-dt/.32))
 if(!reduce&&!vr)phase+=dt*idle
 facing.setFromEuler(new T.Euler(el,az,0,'YXZ'));inverse.copy(facing).invert()
 let fit=6
 const base=framing()
 for(let i=0;i<items.length;i++){
  const o=items[i],p=o.live.copy(o.to),t=phase
  if(i!==(active<0?0:active)&&!reduce&&!vr){
   if(active<0){
    p.applyAxisAngle(world.up,.135*Math.sin(t*.36))
    p.x+=.14*Math.sin(.76*t+i*2.4)
    p.y+=.16*Math.cos(.68*t+i*1.7)
    p.z+=.13*Math.sin(t*.57+i)
   }else{
    const wave=Math.min(1,aspect)*.093
    p.x+=wave*Math.sin(t*.77+2.4*i)
    p.y+=wave*1.25*Math.cos(t*.68+1.7*i)
    p.z+=wave*1.9*Math.sin(t*.51+i)
   }
  }
  p.applyQuaternion(inverse)
  if(active<0){
   const margin=innerHeight<520?.285:.378
   p.x*=base*aspect*1.019*.45/4.56
   p.y*=base*1.019*margin/4.56
   p.z*=base*.235/4.56
   const span=(base-p.z)*1.019
   const mx=span*aspect*.475-o.radius,my=span*(innerHeight<520?.31:.405)-o.radius
   p.x=clamp(p.x,-mx,mx);p.y=clamp(p.y,-my,my)
  }else{
   const lower=innerHeight<540?.25:.325
   // Include the title below the icon in the available viewport.
   const width=Math.max(o.radius*1.23,o.fontScale*o.tag.userData.height*o.tag.userData.aspect*.5)
   const below=o.radius*1.12+o.fontScale*o.tag.userData.height
   fit=Math.max(fit,p.z+(Math.abs(p.x)+width)/(.477*aspect*1.019),
     p.z+(below-p.y)/(lower*1.019),p.z+(p.y+1.23*o.radius)/(.388*1.019))
  }
  p.applyQuaternion(facing)
 }
 retreatLimit=active<0?base:fit
 return retreatLimit
}

// Travel is a world-space camera position. The selected node remains the orbit anchor.
let roaming=false
const destination=new V()
function takeControl(){
 endArrival()
 if(roaming)return
 roaming=true
 destination.copy(eye)
 if(flight){
  // Keep the current focus transition, but allow the gesture to change its endpoint.
  const f=flight
  f.travelStart.copy(eye)
  f.travelTime=f.time
  const finalView=new T.Euler(f.b+f.tilt,f.a+f.turn,0,'YXZ')
  destination.set(0,0,framing()*zoomFactor).applyEuler(finalView)
 }
 cancel()
}
function travel(from,x,y,z){
 takeControl()
 const span=framing()
 const view=flight?new T.Euler(flight.b+flight.tilt,flight.a+flight.turn,0,'YXZ'):new T.Euler(el,az,0,'YXZ')
 destination.set(-x/innerHeight,y/innerHeight,z).multiplyScalar(span)
 destination.applyEuler(view).add(from)
 // Keep forward flight unrestricted. Retreat far enough to see the reverse side.
 const axis=new V(0,0,1).applyEuler(view),back=destination.dot(axis)
 const limit=active<0?span:Math.max(span,retreatLimit)
 if(back>limit)destination.addScaledVector(axis,limit-back)
}
function resumeOrbit(){
 if(!roaming)return
 const radial=eye.clone().sub(pivot),radius=radial.length()
 if(radius<.001)radial.copy(direction())
 radial.normalize()
 // The same camera position has two angle representations. Keep the
 // closest one so resuming orbit upside down never forces an upright flip.
 let a=Math.atan2(radial.x,radial.z),b=-Math.asin(clamp(radial.y,-1,1))
 const score=(x,y)=>shortest(x-az)**2+shortest(y-el)**2
 if(score(a+Math.PI,Math.PI-b)<score(a,b)){a+=Math.PI;b=Math.PI-b}
 if(Math.hypot(radial.x,radial.z)<1e-6)a=az
 b=el+shortest(b-el)
 const min=active<0?.06:.24
 const factor=clamp(radius/framing(),min,active<0?1:Math.max(1,retreatLimit/framing()))
 const turn=Math.atan2(Math.sin(a-az),Math.cos(a-az))
 if(!flight&&Math.abs(turn)+Math.abs(b-el)<.015&&radius>=min*framing()){
  roaming=false;distance=radius;zoomFactor=factor;cancel()
  return
 }
 fly(active,a,b,factor)
 flight.duration=clamp(.24+Math.abs(flight.turn)*.23+Math.abs(flight.tilt)*.16,.3,1.12)
}

function step(dt,opening){
 let departure=null,blend=0,approach=null
 const target=active<0?origin:items[active].to
 const axis=(a,b)=>Number(keys.has(a))-Number(keys.has(b))
 let move=new V(stick.x+axis('KeyD','KeyA')+axis('ArrowRight','ArrowLeft'),stick.y+axis('KeyE','KeyQ')+axis('ArrowUp','ArrowDown'),stick.z+axis('KeyS','KeyW'))
 if(vr)for(const s of R.xr.getSession().inputSources){
 let a=s.gamepad?.axes;if(!a||a.length<4)continue
 if(Math.abs(a[2])>.16)move.x+=a[2]
 if(Math.abs(a[3])>.16)move.z+=a[3]
 }
 if(flight){
 const f=flight;f.time+=dt
 const t=reduce?1:Math.min(1,f.time/f.duration),u=t*t*t*(10+t*(-15+6*t))
 if(roaming){
  const v=reduce?1:clamp((f.time-f.travelTime)/Math.max(.001,f.duration-f.travelTime),0,1)
  approach=f.travelStart;blend=v*v*(3-2*v)
 }else{departure=f.departure;blend=u}
  pivot.lerpVectors(f.from,target,u)
 az=yaw=f.a+f.turn*u;el=pitch=f.b+f.tilt*u
 web(dt);distance=T.MathUtils.lerp(f.radius,framing()*zoomFactor,u)
 items.forEach((o,i)=>o.group.position.lerpVectors(f.positions[i],o.live,u))
 if(t>=1){
  flight=null
  if(start){start.a=az;start.b=el}
 }
 }else{
 pivot.copy(target)
 if(!start){
 const decay=reduce?0:Math.exp(-dt/.145)
 if(!reduce){yaw+=vx*.145*(1-decay);pitch+=vy*.145*(1-decay)}
 vx*=decay;vy*=decay
 }
 velocity.lerp(move,reduce?1:1-Math.exp(-dt/.115))
 yaw+=velocity.x*dt*1.24
 pitch-=velocity.y*dt*1.06
 const ease=reduce?1:1-Math.exp(-dt/.045)
 az+=(yaw-az)*ease;el+=(pitch-el)*ease
 if(!vr&&Math.abs(move.z)>.001){takeControl();travel(destination.clone(),0,0,move.z*dt*.65)}
 else if(vr)zoomFactor=clamp(zoomFactor*Math.exp(velocity.z*dt*.85),active<0?.15:.41,Math.max(1,retreatLimit/framing()))
 wheel=0
 web(dt);const frame=framing();items.forEach(o=>o.group.position.copy(o.live))
 if(opening)distance=opening.distance
 else distance+=(Math.min(frame*zoomFactor,retreatLimit)-distance)*(reduce?1:1-Math.exp(-dt/(pair?.035:.105)))
 }
 if(roaming){
 if(approach)eye.lerpVectors(approach,destination,blend)
 else eye.lerp(destination,reduce?1:1-Math.exp(-dt/(pair?.066:.10)))
 }else eye.copy(pivot).addScaledVector(direction(),distance)
 pan.clampScalar(-panLimit(),panLimit())
 offset.lerp(pan,reduce?1:1-Math.exp(-dt/(pair?.035:.11)))
 eye.add(new V(offset.x*cam.aspect,offset.y,0).multiplyScalar(distance*1.019).applyEuler(new T.Euler(el,az,0,'YXZ')))
 if(departure)eye.lerp(departure,1-blend)
 rig.position.copy(eye)
 if(vr)rig.rotation.set(el,az,0,'YXZ')
 else {rig.rotation.set(0,0,0);cam.rotation.set(el,az,0,'YXZ')}
 if(!reduce&&!vr){
 clock+=dt
 wash.uniforms.time.value=clock
 wash.uniforms.turn.value=az
 }
}
function layout(){
let w=vr?1100:innerWidth,h=vr?880:innerHeight,portrait=w<h,aspect=w/h
if(!vr){R.setPixelRatio(Math.min(devicePixelRatio,2));R.setSize(w,h);cam.aspect=aspect;cam.updateProjectionMatrix()}
let near=edges.filter(e=>[e.a,e.b].includes(active)).map(e=>e.a==active?e.b:e.a)
const outer=items.map((_,i)=>i).filter(i=>i!==active&&!near.includes(i))
const positions=[
 [0,0,0],[-3.85,.1,-1],[-1.55,.55,2.9],[-1.65,-1.5,-2.6],
 [-.9,-2.55,1.85],[-3.1,-1.28,-1.8],[.33,-1.45,3.45],[-2.42,-2.98,.1],
 [-1.76,-.45,-3.5],[-2.9,1.45,1.6],[.89,-3.7,-.85],[1.56,2.45,1.5],
 [1.62,.17,-2.85],[1.5,-1.53,-2.97],[2.89,-1.05,1.68],[2.95,1.5,-1.63],
 [.05,3.8,-.4],[3.94,.15,-.2],[-1.44,3.06,-1.88],[2.4,-2.83,-.83],[.32,1.92,-3.33]
]
items.forEach((o,i)=>{
 const k=anchors.indexOf(i),major=k>=0,linked=near.includes(i),focus=i===active
 const [x,y,z]=positions[i]
 o.live??=new V();o.to.set(x,y,z)
 o.radius=framing()*1.019*Math.min(1,aspect)*(major?.051:.033)
 if(active>=0){
 const short=Math.min(1,aspect),span=6*1.019
 if(focus){o.to.setScalar(0);o.radius=span*short*.122}
 else{
 let sx,sy,depth
 if(linked){
 const j=near.indexOf(i),side=j%2,row=Math.floor(j/2),rows=Math.ceil((near.length-side)/2)
 sx=(side?1:-1)*(portrait?.29:.265)
 sy=rows===1?0:(.5-row/(rows-1))*(portrait?.41:.42)
 depth=6+.55*Math.sin(j*2+.5)
 }else{
 const k=outer.indexOf(i),a=(k+.35)*Math.PI*2/outer.length
 sx=.436*Math.cos(a);sy=.333*Math.sin(a)-.026
 depth=7.9+1.2*Math.sin(3*a)
 }
 o.to.set(sx*aspect*depth*1.019,-sy*depth*1.019,6-depth).applyEuler(basis)
 o.radius=depth*1.019*short*(linked?.047:.021)
 }
 }
 if(!o.initialized){o.group.scale.setScalar(o.radius);o.group.position.copy(o.to);o.initialized=true}
 o.light=focus?.86:linked?.5:.3
 o.caption=1;o.linked=linked
 // Local units relative to the icon. Perspective scales the entire group.
 const nominal=clamp(Math.min(w,h)*.032,11.5,16)*(focus?1.3:linked?1.04:active>=0?.87:1)
 o.fontScale=nominal*framing()*1.019/h

})
document.body.classList.toggle('overview',active<0);let n=nodes[active]
$('footer').innerHTML=n?lessonLink(n):'<small>Drag to orbit · Pinch to fly · Tap to focus · Tap again to play</small>'
}
// Raycaster already returns intersections nearest first. Ignore transparent
// sprite margins so an empty part of a wave cannot block a label behind it.
function hit(){
 const hits=ray.intersectObjects(targets,false).filter(h=>h.object.visible&&(arrival||h.object.material.opacity>.23))
 const chosen=hits.find(({object,uv})=>{
  const image=object.material.map.image
  const x=Math.floor(uv.x*image.width),y=Math.floor((1-uv.y)*image.height)
  const alpha=image.getContext('2d').getImageData(x-2,y-2,5,5).data
  for(let p=3;p<alpha.length;p+=4)if(alpha[p]>30)return true
  return false
 })||hits[0]
 if(chosen){
  const i=chosen.object.userData.i
  if(i!==active||roaming)go(i)
  else if(!flight)playExample(chosen.object===items[i].ball)
 }
 else if(active>=0)go(-1)
}
// The canvas uses Pointer Events. Block the separate browser gesture
// defaults, including pinches that straddle the canvas and a control.
const captureGesture={capture:true,passive:false}
function preventPageScale(e){if(e.cancelable)e.preventDefault()}
for(const name of ['gesturestart','gesturechange','gestureend']){
 document.addEventListener(name,preventPageScale,captureGesture)
}
document.addEventListener('touchmove',e=>{
 if(e.touches.length>1)preventPageScale(e)
},captureGesture)
document.addEventListener('wheel',e=>{
 if(e.ctrlKey||e.metaKey)preventPageScale(e)
},captureGesture)
const touches=new Map()
let pair=null
function measure(){
 const [a,b]=touches.values()
 return {x:(a.x+b.x)/2,y:(a.y+b.y)/2,gap:Math.max(12,Math.hypot(a.x-b.x,a.y-b.y))}
}
function panLimit(){return Math.min(.36,Math.max(0,(1/zoomFactor-1)*.42))}
function panBy(x,y){
 const limit=panLimit()
 pan.x=clamp(pan.x-x/innerWidth,-limit,limit)
 pan.y=clamp(pan.y+y/innerHeight,-limit,limit)
}
cv.onpointerdown=e=>{
 if(e.button!==0||touches.size>=2)return
 cv.setPointerCapture(e.pointerId);cv.style.cursor='grabbing'
 touches.set(e.pointerId,{x:e.clientX,y:e.clientY})
 vx=vy=0;yaw=az;pitch=el
 if(touches.size===2){takeControl();pair={...measure(),from:destination.clone()};moving=true;return}
 moving=false
 start={id:e.pointerId,x:e.clientX,y:e.clientY,t:e.timeStamp}
}
cv.onpointermove=e=>{
 if(!touches.has(e.pointerId))return
 touches.set(e.pointerId,{x:e.clientX,y:e.clientY})
 if(pair){
 const next=measure()
 travel(pair.from,next.x-pair.x,next.y-pair.y,Math.log(pair.gap/next.gap)*.70)
 return
 }
 if(!start)return
 const dx=e.clientX-start.x,dy=e.clientY-start.y
 if((!moving||start.afterPinch)&&Math.hypot(dx,dy)<(start.afterPinch?15:6))return
 endArrival()
 moving=true
 const dt=Math.max(.004,(e.timeStamp-start.t)/1000),mix=1-Math.exp(-dt/.045)
 if(e.shiftKey){takeControl();travel(destination.clone(),dx,dy,0)}
 else{
 resumeOrbit()
 const da=-dx*.006,db=dy*.005
 if(flight){
  flight.turn+=da;flight.tilt+=db
  start={id:e.pointerId,x:e.clientX,y:e.clientY,t:e.timeStamp}
  vx=vy=0;return
 }
 else{yaw+=da;pitch+=db}
 vx+=mix*(clamp(da/dt,-1.6,1.6)-vx)
 vy+=mix*(clamp(db/dt,-1.7,1.7)-vy)
 }
 start={id:e.pointerId,x:e.clientX,y:e.clientY,t:e.timeStamp}
}
cv.onpointerup=cv.onpointercancel=cv.onlostpointercapture=e=>{
 if(!touches.delete(e.pointerId))return
 if(touches.size){
 const [id,p]=touches.entries().next().value
 pair=null;moving=true;start={id,...p,t:e.timeStamp,afterPinch:true};vx=vy=0;return
 }
 const tap=e.type==='pointerup'&&!moving
 const fade=e.type==='pointerup'?Math.exp(-Math.max(0,e.timeStamp-start.t-20)/40):0
 vx*=fade;vy*=fade;start=pair=null;cv.style.cursor='grab'
 if(tap){ray.setFromCamera({x:2*e.clientX/innerWidth-1,y:1-2*e.clientY/innerHeight},cam);hit()}
}
cv.onwheel=e=>{
 e.preventDefault()
 takeControl()
 if(e.shiftKey)travel(destination.clone(),-e.deltaX,-e.deltaY,0)
 else travel(destination.clone(),0,0,clamp(e.deltaY*(e.ctrlKey?.006:e.deltaMode?.04:.00095),-.45,.45))
}
const preference=matchMedia('(prefers-reduced-motion:reduce)')
preference.onchange=e=>{reduce=e.matches;vx=vy=0}
let last=0,arrival=null
function endArrival(){
  arrival?.dispose()
  arrival=null
}
if (!R) {
  // The lesson map only needs a 2D canvas. Keep it usable without WebGL.
  mode.remove()
  sound.remove()
  showPlan(true)
} else {
  document.body.append(cv)
  R.xr.enabled=true
  R.setClearColor(0x030612)
  onresize=layout
  if(navigator.xr)navigator.xr.isSessionSupported('immersive-vr').then(ok=>$('#vr').hidden=!ok).catch(()=>{})
  $('#vr').onclick=async()=>{let s=await navigator.xr.requestSession('immersive-vr');R.xr.setReferenceSpaceType('local');await R.xr.setSession(s);vr=true;cancel();cam.rotation.set(0,0,0);go(-1);s.addEventListener('end',()=>{vr=false;cam.position.setScalar(0);go(-1)})}
  for(let i=0;i<2;i++){let c=R.xr.getController(i);rig.add(c);c.add(new T.Line(new T.BufferGeometry().setFromPoints([new V(),new V(0,0,-6)]),new T.LineBasicMaterial({color:0x81fff4})));c.addEventListener('select',()=>{ray.setFromXRController(c);hit()});c.addEventListener('squeeze',()=>go(-1))}
  layout();distance=framing();eye.set(0,0,distance)
  if(!reduce && performance.getEntriesByType('navigation')[0]?.type!=='back_forward'){
    arrival=startArrival(scene)
  }
  R.setAnimationLoop(t=>drawMap(t,false))
}
function drawMap(t,instant){
if(enteringLesson||(!plan.hidden&&!instant)||community.open)return
const dt=last?clamp((t-last)*.001,0,.1):0
if(reduce||vr||instant)endArrival()
const opening=arrival?.update(dt,framing(),cam.aspect)
if(opening?.done)endArrival()
const reveal=opening?.reveal??1
wash.uniforms.light.value=reveal
step(dt,opening)
let f=instant||reduce||vr?1:1-Math.exp(-Math.min(150,t-last)/150);last=t

animateExample()
rig.updateMatrixWorld(true)

const forward=cam.getWorldDirection(new V()),up=new V(0,1,0).applyQuaternion(cam.quaternion)
let inView=0
items.forEach((o,i)=>{

 const rel=o.group.position.clone().sub(eye),depth=rel.dot(forward)
 let fade=T.MathUtils.smoothstep(depth,.65*o.radius/Math.min(1,cam.aspect),2.6*o.radius/Math.min(1,cam.aspect))
 const unit=Math.max(.01,depth)*1.019/(vr?880:innerHeight)
 o.ball.material.opacity=reveal*fade*(active>=0&&!o.linked&&i!==active?.83:1)
 if(o.staff)o.staff.material.uniforms.opacity.value=o.ball.material.opacity
 if(opening)o.halo.material.opacity=reveal*fade*o.light*.42
 else o.halo.material.opacity+=f*(fade*o.light*.42-o.halo.material.opacity)
 o.group.scale.setScalar(T.MathUtils.lerp(o.group.scale.x,o.radius,f))
 const tag=o.tag
 if(!o.localFont)o.localFont=o.fontScale
 o.localFont+=(o.fontScale-o.localFont)*f
 const height=tag.userData.height*o.localFont/o.group.scale.x
 tag.scale.set(height*tag.userData.aspect,height,1)
 tag.center.set(.5,1+1.12/height)
 tag.material.opacity=o.ball.material.opacity*(opening?.labels??1)
 const projected=o.group.position.clone().project(cam)
 o.projected=projected
 o.screenRadius=depth>0?o.group.scale.x/unit:0
 if(depth>0&&fade>.001){
  const r=o.group.scale.x/unit,halfW=Math.max(1.225,tag.scale.x/2)*r
  const halfH=(2.345+height)*r/2
  const cx=(1+projected.x)*innerWidth/2,cy=(1-projected.y)*innerHeight/2+halfH-1.225*r
  if(cx+halfW<0||cx-halfW>innerWidth||cy+halfH<0||cy-halfH>innerHeight)return
  inView++
 }
})

$('#lost').hidden=vr||inView>0||!!flight
if(!$('#lost').hidden){$('#lost').textContent=active<0?'Return to map':'Return to '+nodes[active].title;$('#lost').onclick=()=>go(active)}
edges.forEach(({a,b,line})=>{
 const linked=a===active||b===active
 const opacity=linked ? .66+.09*Math.sin(phase*1.4+a+b)
   : (active<0 ? .22 : .11)+.05*Math.sin(phase*1.1+a+b)
 if(opening)line.material.opacity=opacity*reveal
 else line.material.opacity+=f*(opacity-line.material.opacity)
 // Inset each end in screen space so links stop at the glyph instead of
 // running through the waves and noteheads as the camera moves.
 const A=items[a],B=items[b],positions=line.geometry.attributes.position
 const dx=Math.abs(A.projected.x-B.projected.x)*innerWidth/2
 const dy=Math.abs(A.projected.y-B.projected.y)*innerHeight/2
 const length=Math.hypot(dx,dy)
 function endpoint(index,from,to){
  if(vr||!from.screenRadius||!to.screenRadius)return from.group.position
  // Only the two wave rows block links. Leave the space around the ratio clear.
  const span=nodes[index].id==='just-intonation'
    ? Math.max(dx/1.1,dy/(to.projected.y > from.projected.y ? .89 : .35)) : length
  const inset=Math.min(.5,from.screenRadius/Math.max(1,span))
  return from.projected.clone().lerp(to.projected,inset).unproject(cam)
 }
 positions.setXYZ(0,...endpoint(a,A,B).toArray())
 positions.setXYZ(1,...endpoint(b,B,A).toArray())
 positions.needsUpdate=true
})
R.render(scene,cam)
}
