const $ = (selector) => document.querySelector(selector);
const $$ = (selector) => [...document.querySelectorAll(selector)];

const roomSvg = `<svg xmlns="http://www.w3.org/2000/svg" width="1600" height="1000" viewBox="0 0 1600 1000"><defs><linearGradient id="w" y2="1"><stop stop-color="#d9d0bd"/><stop offset="1" stop-color="#b9ae99"/></linearGradient><linearGradient id="f" x2="0" y2="1"><stop stop-color="#92785f"/><stop offset="1" stop-color="#5e4938"/></linearGradient><filter id="s"><feGaussianBlur stdDeviation="12"/></filter></defs><rect width="1600" height="1000" fill="url(#w)"/><path d="M0 630L800 475 1600 630V1000H0Z" fill="url(#f)"/><path d="M0 630L800 475 1600 630" fill="none" stroke="#efe8d7" stroke-width="9"/><path d="M0 810L800 475 1600 810M260 1000L800 475 1340 1000" fill="none" stroke="#b59a7d" stroke-width="4" opacity=".55"/><rect x="154" y="128" width="315" height="395" rx="4" fill="#d2e5df" stroke="#f5f0e4" stroke-width="20"/><path d="M170 320Q280 150 450 255V508H170Z" fill="#a9c8c4"/><rect x="1060" y="151" width="270" height="266" fill="#b27b58"/><rect x="1080" y="171" width="230" height="226" fill="#e7c7a1"/><path d="M1040 510h310l55 210H985z" fill="#7f6a57"/><rect x="1015" y="485" width="360" height="45" rx="5" fill="#d6c5ad"/><path d="M310 650c0-84 65-153 150-153h448c93 0 167 77 167 170v170H310z" fill="#8e9b87"/><rect x="398" y="462" width="164" height="117" rx="23" fill="#9fa991"/><rect x="792" y="462" width="164" height="117" rx="23" fill="#9fa991"/><path d="M300 831h798v61H300z" fill="#6f5844"/><path d="M353 892h20v85h-20zm657 0h20v85h-20z" fill="#483b31"/><ellipse cx="736" cy="813" rx="191" ry="64" fill="#dfcfb3"/><ellipse cx="736" cy="805" rx="173" ry="50" fill="#eadcc7"/><path d="M690 788q48-110 97 0" fill="#77926c"/><path d="M739 790q-46-126-14-168m18 168q44-124 79-145m-81 140q-112-50-127-91" stroke="#4e7549" stroke-width="13" stroke-linecap="round"/><rect x="103" y="535" width="101" height="190" rx="3" fill="#c0a77e"/><path d="M88 536h132v24H88z" fill="#efdfbd"/><path d="M128 536q19-123 46 0" fill="#f0d59b"/><circle cx="1460" cy="218" r="58" fill="#f0db9b" opacity=".45" filter="url(#s)"/></svg>`;

const sampleSource = `data:image/svg+xml;charset=utf-8,${encodeURIComponent(roomSvg)}`;
const state = { guide:'thirds', variant:'full', visible:true, opacity:70, scale:100, guideRotation:0, guideX:0, guideY:0, color:'#e9ff95', width:2, imageAngle:0, quarterTurns:0, vertical:0, horizontal:0, crop:{x:7,y:6,w:86,h:88}, perspective:false, photo:sampleSource };
const history = []; let historyIndex = -1;
const photo = $('#roomPhoto'), stage = $('#photoStage'), svg = $('#guideSvg'); photo.src = sampleSource;
if(window.matchMedia('(max-width: 800px)').matches) $('#advancedControls').removeAttribute('open');

function snapshot(){ return JSON.stringify(state); }
function remember(){ const item=snapshot(); if(history[historyIndex]===item) return; history.splice(historyIndex+1); history.push(item); historyIndex=history.length-1; }
function restore(index){ Object.assign(state,JSON.parse(history[index])); historyIndex=index; render(); }
function escapeText(text){ return String(text).replace(/[&<>"']/g, c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c])); }

const PHI = (1 + Math.sqrt(5)) / 2;

function goldenSpiralPoints(width, height){
  // A true golden spiral: the radius grows by PHI every quarter turn.
  const centerX = width * .724;
  const centerY = height * .277;
  const outerRadius = width * .56;
  const phase = 2.5;
  const growth = 2 * Math.log(PHI) / Math.PI;
  const points = [];
  const steps = 240;
  for(let i=0;i<=steps;i++){
    const theta = -5 * Math.PI + 5 * Math.PI * i / steps;
    const radius = outerRadius * Math.exp(growth * theta);
    points.push({x:centerX + radius * Math.cos(theta + phase), y:centerY + radius * Math.sin(theta + phase)});
  }
  return points;
}

function goldenSpiralPath(width, height){
  return goldenSpiralPoints(width, height).map((point,index)=>`${index?'L':'M'}${point.x.toFixed(2)} ${point.y.toFixed(2)}`).join(' ');
}

function guideMarkup(){
  const c=state.color, w=state.width, common=`fill="none" stroke="${c}" stroke-width="${w}" stroke-linecap="round"`, dash=state.variant==='points'?'stroke-dasharray="0 32" stroke-linecap="round"':'';
  if(state.guide==='thirds'){const vert=state.variant!=='points'&&state.variant!=='horizontal', horiz=state.variant!=='vertical'; return `${vert?`<path d="M333 0V620M667 0V620" ${common}/>`:''}${horiz?`<path d="M0 207H1000M0 413H1000" ${common}/>`:''}${state.variant==='points'?`<path d="M333 207h1m333 0h1m-335 206h1m333 0h1" ${common} stroke-width="18"/>`:''}`;}
  if(state.guide==='golden') {
    if(state.variant==='sections'){
      return `<path d="M382 0V620M618 0V620M0 237H1000M0 383H1000" ${common}/><circle cx="382" cy="237" r="6" fill="${c}"/><circle cx="618" cy="237" r="6" fill="${c}"/><circle cx="382" cy="383" r="6" fill="${c}"/><circle cx="618" cy="383" r="6" fill="${c}"/>`;
    }
    if(state.variant==='rectangle'){
      return `<rect x="1" y="1" width="998" height="618" ${common}/><path d="M618 1V619M618 237H999M764 1V237M618 147H764M708 147V237M708 181H764M730 147V181M708 168H730M722 168V181" ${common} opacity=".8"/>`;
    }
    return `<path d="${goldenSpiralPath(1000,620)}" ${common} stroke-width="${w + .6}"/><circle cx="724" cy="172" r="6" fill="${c}"/>`;
  }
  if(state.guide==='triangle') return `<path d="M500 82L850 542H150Z" ${common}/><circle cx="500" cy="82" r="9" fill="${c}"/><circle cx="850" cy="542" r="9" fill="${c}"/><circle cx="150" cy="542" r="9" fill="${c}"/>`;
  if(state.guide==='symmetry') return `<path d="M500 0V620M0 310H1000" ${common}/><path d="M375 0V620M625 0V620" ${common} opacity=".55" stroke-dasharray="8 12"/>`;
  if(state.guide==='radial') {
    const rect=stage.getBoundingClientRect();
    const aspectCorrection=rect.width&&rect.height ? (rect.width/1000)/(rect.height/620) : 1;
    let lines='';
    if(state.variant!=='points'){
      for(let i=0;i<12;i++){
        const angle=i*Math.PI/6;
        lines+=`<path d="M500 310L${500+900*Math.cos(angle)} ${310+900*aspectCorrection*Math.sin(angle)}" ${common}/>`;
      }
    }
    const circles=state.variant==='vertical' ? `<ellipse cx="500" cy="310" rx="115" ry="${115*aspectCorrection}" ${common} opacity=".7"/><ellipse cx="500" cy="310" rx="230" ry="${230*aspectCorrection}" ${common} opacity=".45"/>` : '';
    return `${lines}${circles}<circle cx="500" cy="310" r="9" fill="${c}"/>`;
  }
  return `<g><rect x="225" y="220" width="330" height="76" rx="7" fill="${c}" opacity=".93"/><rect x="555" y="220" width="165" height="76" rx="7" fill="#c8df82" opacity=".93"/><rect x="720" y="220" width="55" height="76" rx="7" fill="#f19b71" opacity=".95"/><text x="246" y="249" fill="#1b261e" font-size="19" font-family="sans-serif" font-weight="700">60% <tspan font-size="13" font-weight="400">ベース</tspan></text><text x="575" y="249" fill="#1b261e" font-size="18" font-family="sans-serif" font-weight="700">30%</text><text x="731" y="249" fill="#1b261e" font-size="16" font-family="sans-serif" font-weight="700">10%</text><text x="225" y="330" fill="${c}" font-size="14" font-family="sans-serif">色の量を測定せず、配色バランスを目視で確認</text></g>`;
}
function render(){
  $('#photoTransform').style.transform=`rotate(${state.imageAngle+state.quarterTurns}deg) skew(${state.horizontal*.25}deg, ${state.vertical*.18}deg)`;
  svg.style.opacity=state.visible?state.opacity/100:0;
  svg.innerHTML=`<g transform="translate(${state.guideX} ${state.guideY}) translate(500 310) rotate(${state.guideRotation}) scale(${state.scale/100}) translate(-500 -310)">${guideMarkup()}</g>`;
  $('#opacityOut').value=`${state.opacity}%`; $('#scaleOut').value=`${state.scale}%`; $('#guideRotationOut').value=`${state.guideRotation}°`; $('#angleOut').value=`${state.imageAngle.toFixed(1)}°`; $('#verticalOut').value=state.vertical; $('#horizontalOut').value=state.horizontal;
  $('#opacityInput').value=state.opacity; $('#scaleInput').value=state.scale; $('#guideRotationInput').value=state.guideRotation; $('#angleInput').value=state.imageAngle; $('#verticalInput').value=state.vertical; $('#horizontalInput').value=state.horizontal; $('#lineColor').value=state.color;
  $('#visibilitySwitch').classList.toggle('on',state.visible); $('#guideSvg').classList.toggle('hidden-guide',!state.visible);
  $('#photoInfo').textContent=state.guide==='color'?'Color balance · Reference only':'Living room · Original';
  updateCropBox();
}
function updateCropBox(){ const b=$('#cropBox'); b.style.left=`${state.crop.x}%`; b.style.top=`${state.crop.y}%`; b.style.width=`${state.crop.w}%`; b.style.height=`${state.crop.h}%`; }
function chooseGuide(button){
  state.guide=button.dataset.guide;
  $$('.guide-card').forEach(x=>x.classList.toggle('selected',x===button));
  const variantsByGuide={
    thirds:[['グリッド','full'],['縦線のみ','vertical'],['交点のみ','points']],
    golden:[['黄金分割線','sections'],['黄金長方形','rectangle'],['黄金螺旋','spiral']],
    triangle:[['正三角形','full'],['逆三角形','vertical'],['頂点を表示','points']],
    symmetry:[['中心軸','full'],['平行線','vertical'],['交差軸','points']],
    radial:[['12本','full'],['同心円','vertical'],['中心点','points']],
    color:[['横方向','full'],['縦方向','vertical'],['凡例','points']]
  };
  const variants=variantsByGuide[state.guide];
  state.variant=variants[0][1];
  $('#guideVariant').innerHTML=variants.map(([label,value],index)=>`<button class="${index===0?'selected':''}" data-variant="${value}">${label}</button>`).join('');
  const hints={thirds:'線や交点に家具の中心・端を重ねて、余白のバランスを見比べます。',golden:'38.2%・61.8%の分割、黄金長方形、黄金螺旋を切り替えて構図を確認します。',triangle:'複数家具がつくる形と、高低差の安定感を確認します。',symmetry:'中心軸を基準に、左右・上下の釣り合いを確認します。',radial:'中心へ集まる視線と、家具の向きを確認します。',color:'色の面積を測定せず、60・30・10の役割を目視で確かめます。'};
  $('#guideHint').textContent=hints[state.guide]; render(); remember();
}

$$('.tool-tab').forEach(button=>button.addEventListener('click',()=>{const key=button.dataset.tab; $$('.tool-tab').forEach(b=>b.classList.toggle('active',b===button)); $$('.tab-content').forEach(c=>c.classList.toggle('active',c.id===`${key}Tab`)); const crop=key==='crop'; $('#cropBox').classList.toggle('hidden',!crop); $('#perspectivePoints').classList.add('hidden'); $('#modeLabel').textContent=crop?'トリミングを編集':key==='adjust'?'写真を補正':'ガイドを編集';}));
$$('.guide-card').forEach(button=>button.addEventListener('click',()=>chooseGuide(button)));
$('#guideVariant').addEventListener('click',e=>{if(e.target.matches('button')){$$('#guideVariant button').forEach(b=>b.classList.toggle('selected',b===e.target)); state.variant=e.target.dataset.variant; render();remember();}});
[['opacityInput','opacity'],['scaleInput','scale'],['guideRotationInput','guideRotation'],['angleInput','imageAngle'],['verticalInput','vertical'],['horizontalInput','horizontal']].forEach(([id,key])=>$("#"+id).addEventListener('input',e=>{state[key]=Number(e.target.value);render();}));
$$('input[type=range]').forEach(input=>input.addEventListener('change',remember)); $('#lineColor').addEventListener('input',e=>{state.color=e.target.value;render();}); $('#lineColor').addEventListener('change',remember);
$$('.line-width button').forEach(btn=>btn.addEventListener('click',()=>{state.width=Number(btn.dataset.width);$$('.line-width button').forEach(x=>x.classList.toggle('selected',x===btn));render();remember();}));
$('#visibilitySwitch').addEventListener('click',()=>{state.visible=!state.visible;render();remember();});
$('#guideReset').addEventListener('click',()=>{Object.assign(state,{scale:100,guideRotation:0,guideX:0,guideY:0});render();remember();});
$('#adjustReset').addEventListener('click',()=>{Object.assign(state,{imageAngle:0,quarterTurns:0,vertical:0,horizontal:0});render();remember();});
$('#rotateLeft').addEventListener('click',()=>{state.quarterTurns-=90;render();remember();});$('#rotateRight').addEventListener('click',()=>{state.quarterTurns+=90;render();remember();});$('#straighten').addEventListener('click',()=>{state.imageAngle=0;render();remember();});
$('#perspectiveButton').addEventListener('click',()=>{$('#perspectivePoints').classList.toggle('hidden'); $('#modeLabel').textContent='四隅を調整';});
$('#cropReset').addEventListener('click',()=>{state.crop={x:7,y:6,w:86,h:88};render();remember();});
$('#aspectList').addEventListener('click',e=>{if(!e.target.matches('button'))return; $$('#aspectList button').forEach(b=>b.classList.toggle('selected',b===e.target)); const a=e.target.dataset.aspect;if(a==='free'||a==='original')return; const stageRatio=stage.clientWidth/stage.clientHeight;let w=state.crop.w,h=w/(Number(a)*stageRatio)*100;if(h>88){h=88;w=h*Number(a)*stageRatio} state.crop={x:(100-w)/2,y:(100-h)/2,w,h};render();remember();});

let dragGuide=null; svg.addEventListener('pointerdown',e=>{if(!state.visible)return;const p=svg.createSVGPoint();p.x=e.clientX;p.y=e.clientY;const m=p.matrixTransform(svg.getScreenCTM().inverse());dragGuide={x:m.x,y:m.y,ox:state.guideX,oy:state.guideY};svg.setPointerCapture(e.pointerId);});svg.addEventListener('pointermove',e=>{if(!dragGuide)return;const p=svg.createSVGPoint();p.x=e.clientX;p.y=e.clientY;const m=p.matrixTransform(svg.getScreenCTM().inverse());state.guideX=dragGuide.ox+m.x-dragGuide.x;state.guideY=dragGuide.oy+m.y-dragGuide.y;render();});svg.addEventListener('pointerup',()=>{if(dragGuide){dragGuide=null;remember();}});
let cropDrag=null; $('#cropBox').addEventListener('pointerdown',e=>{const handle=e.target.dataset.handle;if(!handle)return;cropDrag={handle,startX:e.clientX,startY:e.clientY,crop:{...state.crop}};e.currentTarget.setPointerCapture(e.pointerId);});$('#cropBox').addEventListener('pointermove',e=>{if(!cropDrag)return;const dx=(e.clientX-cropDrag.startX)/stage.clientWidth*100,dy=(e.clientY-cropDrag.startY)/stage.clientHeight*100;let c={...cropDrag.crop}; const h=cropDrag.handle;if(h.includes('w')||h==='left'){c.x=Math.max(0,Math.min(c.x+dx,c.x+c.w-15));c.w=cropDrag.crop.w-(c.x-cropDrag.crop.x)}if(h.includes('e')||h==='right')c.w=Math.max(15,Math.min(100-c.x,cropDrag.crop.w+dx));if(h.includes('n')||h==='top'){c.y=Math.max(0,Math.min(c.y+dy,c.y+c.h-15));c.h=cropDrag.crop.h-(c.y-cropDrag.crop.y)}if(h.includes('s')||h==='bottom')c.h=Math.max(15,Math.min(100-c.y,cropDrag.crop.h+dy));state.crop=c;render();});$('#cropBox').addEventListener('pointerup',()=>{if(cropDrag){cropDrag=null;remember();}});
function loadPhotoFile(file){
  if(!file)return;
  const reader=new FileReader();
  reader.onload=()=>{state.photo=reader.result;photo.src=reader.result;$('#emptyState').classList.add('hidden');remember()};
  reader.readAsDataURL(file);
}
['photoInput','cameraInput'].forEach(id=>$('#'+id).addEventListener('change',event=>loadPhotoFile(event.target.files[0])));
$('#undoButton').addEventListener('click',()=>{if(historyIndex>0)restore(historyIndex-1)});$('#redoButton').addEventListener('click',()=>{if(historyIndex<history.length-1)restore(historyIndex+1)});
function drawGoldenGuideOnCanvas(ctx,width,height){
  const scaleX=width/1000, scaleY=height/620;
  ctx.save();
  ctx.scale(scaleX,scaleY);
  ctx.translate(500+state.guideX,310+state.guideY);
  ctx.rotate(state.guideRotation*Math.PI/180);
  ctx.scale(state.scale/100,state.scale/100);
  ctx.translate(-500,-310);
  ctx.lineWidth=state.width/Math.max(scaleX,scaleY)*2.5;
  if(state.variant==='sections'){
    ctx.beginPath();
    [382,618].forEach(x=>{ctx.moveTo(x,0);ctx.lineTo(x,620)});
    [237,383].forEach(y=>{ctx.moveTo(0,y);ctx.lineTo(1000,y)});
    ctx.stroke();
  }else if(state.variant==='rectangle'){
    ctx.strokeRect(1,1,998,618);
    ctx.beginPath();
    [[618,1,618,619],[618,237,999,237],[764,1,764,237],[618,147,764,147],[708,147,708,237],[708,181,764,181],[730,147,730,181],[708,168,730,168],[722,168,722,181]].forEach(([x1,y1,x2,y2])=>{ctx.moveTo(x1,y1);ctx.lineTo(x2,y2)});
    ctx.stroke();
  }else{
    const points=goldenSpiralPoints(1000,620);
    ctx.beginPath();
    points.forEach((point,index)=>index?ctx.lineTo(point.x,point.y):ctx.moveTo(point.x,point.y));
    ctx.stroke();
    ctx.beginPath();ctx.arc(724,172,6,0,Math.PI*2);ctx.fillStyle=state.color;ctx.fill();
  }
  ctx.restore();
}

function exportImage(){
  const canvas=document.createElement('canvas');canvas.width=1600;canvas.height=1000;
  const ctx=canvas.getContext('2d');ctx.drawImage(photo,0,0,canvas.width,canvas.height);
  if($('#withGuide').checked&&state.visible){
    ctx.save();ctx.globalAlpha=state.opacity/100;ctx.strokeStyle=state.color;ctx.lineWidth=5;
    if(state.guide==='thirds'){
      [1,2].forEach(i=>{ctx.beginPath();ctx.moveTo(canvas.width*i/3,0);ctx.lineTo(canvas.width*i/3,canvas.height);ctx.moveTo(0,canvas.height*i/3);ctx.lineTo(canvas.width,canvas.height*i/3);ctx.stroke()});
    }else if(state.guide==='golden') drawGoldenGuideOnCanvas(ctx,canvas.width,canvas.height);
    else if(state.guide==='triangle'){ctx.beginPath();ctx.moveTo(800,130);ctx.lineTo(1360,875);ctx.lineTo(240,875);ctx.closePath();ctx.stroke()}
    else if(state.guide==='symmetry'){ctx.beginPath();ctx.moveTo(800,0);ctx.lineTo(800,1000);ctx.moveTo(0,500);ctx.lineTo(1600,500);ctx.stroke()}
    else if(state.guide==='radial'){for(let i=0;i<12;i++){const a=i*Math.PI/6;ctx.beginPath();ctx.moveTo(800,500);ctx.lineTo(800+1000*Math.cos(a),500+1000*Math.sin(a));ctx.stroke()}}
    else if(state.guide==='color'){ctx.fillStyle=state.color;ctx.fillRect(330,350,560,75);ctx.fillStyle='#c8df82';ctx.fillRect(890,350,280,75);ctx.fillStyle='#f19b71';ctx.fillRect(1170,350,95,75)}
    ctx.restore();
  }
  if($('#withName').checked){ctx.fillStyle='rgba(18,28,21,.75)';ctx.fillRect(50,920,310,42);ctx.fillStyle='white';ctx.font='600 20px sans-serif';ctx.fillText({thirds:'三分割法',golden:'黄金比',triangle:'三角構図',symmetry:'対称構図',radial:'放射構図',color:'60 · 30 · 10'}[state.guide],70,947)}
  return canvas.toDataURL('image/jpeg',.92);
}
function openModal(){const url=exportImage();$('#previewImage').src=url;$('#saveModal').classList.remove('hidden');}$('#previewButton').addEventListener('click',openModal);$('#saveButton').addEventListener('click',openModal);$('#closeModal').addEventListener('click',()=>$('#saveModal').classList.add('hidden'));$('#downloadButton').addEventListener('click',()=>{const a=document.createElement('a');a.href=exportImage();a.download='roomline-layout.jpg';a.click();$('#saveModal').classList.add('hidden');$('#toast').classList.remove('hidden');setTimeout(()=>$('#toast').classList.add('hidden'),2600);});
let resizeFrame;
window.addEventListener('resize',()=>{cancelAnimationFrame(resizeFrame);resizeFrame=requestAnimationFrame(render)});
remember();render();
