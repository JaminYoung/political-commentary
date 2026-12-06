// local_native.js —— 港台本地自媒体的画面词汇（封面 + 正片场景）
// 载入顺序：… → politics.js → regional.js → local_native.js → film.js
//
// 和上游模板的区别：上游是"干净的财经图表"，这里是"人臉是主角、字是貼紙、動作是砸上去的"。
// 但技术要求和上游一样严格：同一个 t 永远画出同一帧，不依赖 CSS 动画和播放时钟。
//
// 三样东西：
//   1. K.cover({...})   → 封面（1280×720 / 1920×1080），人物透明抠像 + 粗描边巨字 + 爆裂背景
//   2. 三个场景          → local-hero（大头+巨字slabs）、local-clash（人物对撞）、local-quote-card（原话大字卡）
//   3. 动效工具          → slam / shake / burst / sticker，都是 t 的函数
(()=>{
const KIT=window.KIT;
if(!KIT)throw Error('local_native.js 要在 kit.js 之后加载');
const K=KIT;

const {C,IO,E,lerp,f1,f2,f3,col,mixc,alpha,fitPx,FAM,SAFE,brow,appear,fx}=KIT;
const {L}=S25;
const A=v=>v==null?[]:Array.isArray(v)?v:[v];

// =====================================================================================
// 动效工具：全部是 t 的纯函数，可重复 seek
// =====================================================================================

// slam：砸进来。0.78 → 1.12 → 1.00，6–10 帧。
// t0 是落地那一刻；返回 {sc, o, dy} 给 fx() 用
function slam(t,t0,o={}){
 const d=o.dur??.28,from=o.from??.78,over=o.over??1.12;
 const k=(t-t0)/d;
 if(k<=0)return {sc:from,o:0,dy:0};
 if(k>=1)return {sc:1,o:1,dy:0};
 // 0→0.55：冲到 over；0.55→1：回落到 1
 const a=C(k/.55),b=C((k-.55)/.45);
 const sc=a<1?lerp(from,over,E(a)):lerp(over,1,E(b));
 return {sc,o:C(k/.18),dy:0};
}

// shake：震动。只震构图，字幕不跟着晃。
function shake(t,t0,o={}){
 const d=o.dur??.16,amp=o.amp??12;
 if(t<t0||t>t0+d)return [0,0];
 const k=(t-t0)/d,f=o.freq??34;
 // 衰减 + 交替位移
 const decay=1-E(k),ang=k*f*Math.PI*2;
 return [Math.sin(ang)*amp*decay,Math.cos(ang*1.37)*amp*.7*decay];
}

// burst：漫画爆裂/放射线。返回一段 SVG。
function burst(t,t0,o={}){
 const k=C((t-t0)/(o.dur??.22));
 if(k<=0)return '';
 const sc=lerp(o.from??.4,1,E(k)),op=C((t-t0)/.1);
 const cx=o.x??960,cy=o.y??470,r=(o.r??520)*sc,spikes=o.spikes??16,col1=o.color??'#ff3b30',col2=o.color2??'#ffd60a';
 let d='';
 for(let i=0;i<spikes*2;i++){
  const ang=(i/(spikes*2))*Math.PI*2-Math.PI/2;
  const rr=i%2===0?r:r*.56;
  d+=(i?'L':'M')+f1(cx+Math.cos(ang)*rr)+' '+f1(cy+Math.sin(ang)*rr)+' ';
 }
 d+='Z';
 return `<svg class="k-full" width="1920" height="1080" style="overflow:visible;opacity:${f3(op*(o.o??.9))}"><path d="${d}" fill="${col1}" stroke="${col2}" stroke-width="6" style="filter:drop-shadow(0 0 28px ${alpha(col1,.6)})"/></svg>`;
}

// sticker：贴纸（惊叹号/问号/怒气符），弹进来后停住
function sticker(t,t0,o={}){
 const a=slam(t,t0,{dur:.22,from:.4,over:1.18});
 if(a.o<=0)return '';
 const rot=o.rot??-8;
 return `<div style="position:absolute;left:${f1(o.x??1600)}px;top:${f1(o.y??180)}px;font:${o.size??190}px ${FAM.num};color:${o.color??'#ffd60a'};-webkit-text-stroke:${o.stroke??10}px #000;text-shadow:0 6px 0 #000,0 0 30px ${alpha(o.color??'#ffd60a',.55)};transform:translate(-50%,-50%) rotate(${rot}deg) scale(${f3(a.sc)});opacity:${f3(a.o)}">${o.text??'!'}</div>`;
}

// 描边巨字：白/黄/红填色 + 黑描边 + 硬偏移阴影（本地自媒体的标志性做法）
// 关键技术点：
//   -webkit-text-stroke 是**居中描边**，会吃掉一半字身。字重本来就 900 时，粗描边会把字压成"细骨架裹黑边"。
//   paint-order:stroke fill 让描边画在填色**后面**，填色完整保留。
//   Chrome 对 -webkit-text-stroke 支持 paint-order:stroke fill，这里同时用它 + 合理描边宽度。
function heavyText(text,o={}){
 const size=o.size??150,fill=o.fill??'#fff',stroke=o.stroke??8,shadow=o.shadow??10;
 const lh=o.lh??1.08;
 return `<div style="font:900 ${size}px ${o.family??FAM.han};line-height:${lh};letter-spacing:${o.ls??'-0.01em'};`+
  `color:${fill};-webkit-text-stroke:${stroke}px ${o.strokeColor??'#000'};paint-order:stroke fill;`+
  `text-shadow:${shadow}px ${shadow}px 0 ${o.shadowColor??'#000'},0 0 ${o.glow??0}px ${alpha(fill,.6)};`+
  `white-space:pre;${o.style??''}">${text}</div>`;
}

// =====================================================================================
// 封面：K.cover({...})
//   人物透明抠像（PNG）+ 粗描边巨字 + 相关背景 + 一两个漫画符号
//   输出是一个 HTML 字符串，用 render.mjs 的 --cover 模式截成 cover_1280.jpg
// =====================================================================================
K.cover=function(p){
 const W=p.w??1920,H=p.h??1080;
 const people=A(p.people);        // [{img, x, y, h, rim, flip}]  透明 PNG，h=人的高度
 const lines=A(p.lines);          // [{text, size, fill, stroke, y, rot}]  2–3 行巨字
 const bg=p.bg;                   // 背景图（实拍/议场/大楼），没有就用色调
 return function renderCover(){
  let h='';
  // ---------- 背景 ----------
  if(bg){
   // 背景：铺满 + 轻微放大 + 压暗/加饱和，避免和人物抢
   h+=`<div style="position:absolute;inset:0;background:url(${bg}) center/cover;`+
    `filter:brightness(${p.bgBr??.72}) saturate(${p.bgSat??1.15}) blur(${p.bgBlur??0}px);transform:scale(${p.bgZoom??1.04})"></div>`;
   // 底部渐变，保证字压得住
   h+=`<div style="position:absolute;inset:0;background:linear-gradient(180deg,transparent 28%,${alpha(p.baseColor??'#0a0d14',p.baseO??.86)} 68%)"></div>`;
  }else{
   h+=`<div style="position:absolute;inset:0;background:radial-gradient(circle at 50% 38%,${p.c1??'#8a1c12'},${p.c2??'#12060a'} 72%)"></div>`;
  }
  // ---------- 爆裂/放射线：在人物**后面**一层，不能盖住脸 ----------
  if(p.burst)h+=p.burst;
  // ---------- 人物（在爆裂之上、字之下） ----------
  // q.x 是**人物中心**的 x：需要知道图的宽高比才能算左边界。
  // q.imgW/q.imgH 可以从 p.imageSizes 传（推荐），没有就按 3:4 估——宁可略窄，不要头脸出屏。
  for(const q of people){
   const ph=q.h??900;
   const ar=q.ar??(q.imgW&&q.imgH?q.imgW/q.imgH:(p.imageSizes?.[q.img]??.75));
   const pw=ph*ar;
   const left=(q.x??960)-pw/2;
   // 描边用多层 drop-shadow 做外扩；没有 rim 时只加投影
   const filt=q.rim
    ? `drop-shadow(0 0 2px ${q.rim}) drop-shadow(2px 0 0 ${q.rim}) drop-shadow(-2px 0 0 ${q.rim}) drop-shadow(0 2px 0 ${q.rim}) drop-shadow(0 -2px 0 ${q.rim}) drop-shadow(0 16px 36px rgba(0,0,0,.72))`
    : `drop-shadow(0 16px 36px rgba(0,0,0,.72))`;
   const style=`position:absolute;left:${f1(left)}px;top:${f1(q.y??180)}px;width:${f1(pw)}px;height:${f1(ph)}px;`+
    (q.flip?'transform:scaleX(-1);':'')+`filter:${filt};`;
   h+=`<img src="${q.img}" style="${style}">`;
  }
  // ---------- 巨字 ----------
  for(const ln of lines){
   const size=ln.size??140;
   h+=`<div style="position:absolute;left:${f1(ln.x??960)}px;top:${f1(ln.y??700)}px;transform:translate(-50%,-50%) rotate(${ln.rot??0}deg);">`+
    heavyText(ln.text,{size,fill:ln.fill??'#fff',stroke:ln.stroke??12,shadow:ln.shadow??10,
     family:ln.family,glow:ln.glow??0,ls:ln.ls})+`</div>`;
  }
  // ---------- 贴纸/符号 ----------
  for(const s of A(p.stickers))h+=s.startsWith('<')?s:sticker(1,0,{...s});
  // ---------- 角标/台标：**一律不画**（private-study，overlays:none） ----------
  return h;
 };
};

// 封面渲染入口（render.mjs --cover 调）
K.coverHTML=(p)=>{
 const r=K.cover(p);
 return `<div style="position:absolute;inset:0;overflow:hidden">${r()}</div>`;
};


// ---------- 综艺/政论特效：乌云下雨（storm/rain）+ 流汗（sweat），完全按 (t - fxT) 确定性演算 ----------
function renderFx(fx, t, fxT, cx, topY){
 if(!fx || fxT==null || t < fxT) return '';
 const dt = t - fxT;
 const pop = slam(t, fxT, {dur:.32, from:.4, over:1.15});
 let out = '';
 const hasStorm = /storm|rain|cloud/.test(fx);
 const hasSweat = /sweat/.test(fx);
 if(hasStorm){
  const bob = Math.sin(dt * 4.5) * 8;
  const drops = [0,1,2,3,4,5,6].map(i=>{
   const phase = (dt * 2.4 + i * 0.19) % 1;
   const rx = 56 + i * 32 - phase * 22;
   const ry = 108 + phase * 145;
   const op = (1 - Math.abs(phase - 0.5) * 1.8) * 0.92;
   return `<line x1="${f1(rx)}" y1="${f1(ry)}" x2="${f1(rx-10)}" y2="${f1(ry+28)}" stroke="#7dd3fc" stroke-width="5" stroke-linecap="round" opacity="${f2(Math.max(0,op))}"/>`;
  }).join('');
  out += `<div style="position:absolute;left:${f1(cx)}px;top:${f1(topY-36+bob)}px;transform:translate(-50%,-50%) scale(${f3(pop.sc)});opacity:${f3(pop.o)};pointer-events:none;z-index:45">
   <svg width="310" height="260" viewBox="0 0 310 260" style="overflow:visible;filter:drop-shadow(0 12px 24px rgba(0,0,0,.65))">
    ${drops}
    <g>
     <ellipse cx="105" cy="78" rx="60" ry="40" fill="#334155" stroke="#0f172a" stroke-width="5"/>
     <ellipse cx="165" cy="64" rx="70" ry="48" fill="#475569" stroke="#0f172a" stroke-width="5"/>
     <ellipse cx="222" cy="84" rx="54" ry="36" fill="#334155" stroke="#0f172a" stroke-width="5"/>
     <rect x="65" y="72" width="190" height="44" rx="22" fill="#334155"/>
     <path d="M148 96 L136 126 L154 126 L142 154" fill="none" stroke="#facc15" stroke-width="5" stroke-linecap="round" stroke-linejoin="round" opacity="${f2(Math.sin(dt*14)>0.65?0.95:0)}"/>
    </g>
   </svg>
  </div>`;
 }
 if(hasSweat){
  const slide = (dt * 0.55) % 1;
  const sy = topY + 65 + slide * 58;
  const so = pop.o * (slide < 0.85 ? 1 : (1 - slide) / 0.15);
  out += `<div style="position:absolute;left:${f1(cx+118)}px;top:${f1(sy)}px;transform:translate(-50%,-50%) scale(${f3(pop.sc)});opacity:${f3(so)};pointer-events:none;z-index:46">
   <svg width="74" height="104" viewBox="0 0 74 104" style="filter:drop-shadow(0 6px 14px rgba(0,0,0,.6))">
    <path d="M37 6 C37 6 66 48 66 69 C66 86 53 98 37 98 C21 98 8 86 8 69 C8 48 37 6 37 6 Z" fill="#38bdf8" stroke="#0c4a6e" stroke-width="5"/>
    <ellipse cx="27" cy="64" rx="6" ry="13" fill="rgba(255,255,255,.78)" transform="rotate(-14 27 64)"/>
   </svg>
  </div>`;
 }
 return out;
}

// =====================================================================================
// 场景 1：local-hero —— 人物大头 + 爆字（支持实景图/视频底、持续推镜、平滑衔接退至左侧1/3、特效）
// =====================================================================================
K.scene('local-hero',{
 says:'把这个人放到画面正中，一行粗字压在他身上：这一镜要让观众先看到人，再看到那句话',
 use:'开场钩子、观点落点、人物第一次出现；需要"人 + 一句狠话"的镜头',
 avoid:'没有人物素材（用 statement）；要并列两方（用 local-clash）',
 need:['headline'],
 help:{headline:"'這他媽叫交代嗎'：巨字（8–12 字最好）",sub:"'第二行'：副字（可省，4–10 字）",
  img:'人物透明抠像 PNG（assets/img/xxx.png）',clip:'实拍帧序列名（和 img 二选一）',
  imgW:'抠像图的实际像素宽（和 imgH 一起，用来算居中）',imgH:'抠像图的实际像素高',
  personH:'人在画面里多高（默认 980）',personX:'人的**中心** x（默认 1120，偏右留字位）',personY:'人的顶（默认 120）',
  rim:"描边色（'#fff' / '#ffd60a'）",fill:"字的填色",accent:"副字的颜色（默认 '#ffd60a'）",
  burst:"true = 背景放射线",sticker:"'?': 加一个问号贴纸",
  headlineX:'巨字的中心 x（默认 560）',headlineY:'巨字的中心 y（默认 560）',
  headlineSize:'巨字号（默认 168）',subSize:'副字号（默认 108）',
  headlineRot:'巨字倾斜角度',subRot:'副字倾斜角度',textRight:'文字区右边界',
  drawAt:'字什么时候砸进来（cue，默认这一镜开头 +0.02 秒）',at:'drawAt 的别名',
  stroke:'描边宽度（默认 9）',shadow:'硬阴影偏移（默认 12）',glow:'外发光（默认 24）',
  stickerX:'贴纸 x',stickerY:'贴纸 y',stickerSize:'贴纸字号',stickerColor:'贴纸颜色',
  exitToLeft:'true = 末尾 0.55s 人物平滑缩小并左移至左侧 1/3，无缝衔接下一镜 local-clash',
  fx:"'storm' / 'sweat' / 'storm+sweat'：人物头顶特效",fxAt:'特效触发时刻',
  bgC1:'仅封面兼容；正片严禁替代 bgClip/bgImg/bgWall（仅无 richBg 时渐变）',bgC2:'仅封面兼容渐变边缘色',
  shakeAt:'画面震动时刻',shakeAmp:'震动幅度',tone:'底色'},
 defaults:{tone:'charcoal'},minDur:1.5,
 beats:p=>(p.sub?1:0)+(p.sticker?1:0)+(p.shakeAt?1:0)+(p.fxAt?1:0)+(p.exitToLeft?1:0),
 make(p,c){
  const tSlam=c.at(p.drawAt??p.at)??c.t0+.02;
  const tShake=p.shakeAt?c.at(p.shakeAt):null;
  const tFx=p.fxAt?c.at(p.fxAt):null;
  const basePx=p.personX??1220, basePy=p.personY??110, basePh=p.personH??960;
  const ar=(p.imgW&&p.imgH)?p.imgW/p.imgH:.78;
  const exitDur=p.exitDur??0.55;
  return t=>{
   const u=C((t-c.t0)/Math.max(.001,c.d));
   const ex=p.exitToLeft?IO(C((t-(c.t1-exitDur))/exitDur)):0;
   let sh=[0,0];
   if(tShake!=null&&t>=tShake)sh=shake(t,tShake,{amp:p.shakeAmp??16,freq:26});
   const camS=lerp(1.0,1.06,u);
   const camX=lerp(960,944,u)+sh[0], camY=540+sh[1];
   const cam={x:camX,y:camY,s:camS}, cp={x:camX,y:camY,s:camS};
   let h='';
   if(p.burst)h+=burst(t,tSlam,{r:640,spikes:18,color:'#e01f1f',color2:'#ff9f0a',o:.55*(1-ex)});
   // 人物持续微推 + 可选末尾平滑缩移至左侧 1/3（与下一镜 local-clash 的 handoff:'from-left' 无缝衔接）
   const px=lerp(basePx, 390, ex);
   const py=lerp(basePy, 245, ex);
   const ph=lerp(basePh, 576, ex);
   const enterPop=slam(t,c.t0+.04,{dur:.35,from:.92,over:1.03});
   if(p.img){
    const pw=ph*ar;
    h+=`<img data-role="person" src="${p.img}" style="position:absolute;left:${f1(px-pw/2)}px;top:${f1(py)}px;width:${f1(pw)}px;height:${f1(ph)}px;transform:scale(${f3(enterPop.sc)});transform-origin:50% 60%;`+
     (p.rim?`filter:drop-shadow(3px 0 0 ${p.rim}) drop-shadow(-3px 0 0 ${p.rim}) drop-shadow(0 3px 0 ${p.rim}) drop-shadow(0 -3px 0 ${p.rim}) drop-shadow(0 20px 44px rgba(0,0,0,.72));`:'filter:drop-shadow(0 20px 44px rgba(0,0,0,.72));')+`">`;
   }
   if(p.clip){
    const cw=p.clipW??1080,ch2=p.clipH??1080;
    const fno=1+Math.floor(Math.max(0,t-c.t0+(p.clipFrom??0))*30*(p.clipRate??1));
    h+=`<img data-role="footage" src="${FB.fr(p.clip,fno)}" style="position:absolute;left:${f1(p.clipX??840)}px;top:${f1(p.clipY??0)}px;width:${cw}px;height:${ch2}px;object-fit:cover;filter:contrast(1.04) saturate(1.06) drop-shadow(0 20px 44px rgba(0,0,0,.6))">`;
   }
   if(p.fx)h+=renderFx(p.fx, t, tFx??tSlam+.25, px, py+40);
   const textRight=p.textRight??980;
   const textW=Math.max(240,textRight-64);
   const lx=p.headlineX??Math.min(560,64+textW/2);
   const maxHalf=Math.max(120,Math.min(lx-64,textRight-lx));
   const fitW=Math.min(textW,maxHalf*2);
   const hSize=Math.min(p.headlineSize??168,fitPx(String(p.headline),'han',p.headlineSize??168,fitW,.02));
   const sSize=p.sub?Math.min(p.subSize??96,fitPx(String(p.sub),'han',p.subSize??96,fitW,.02)):null;
   const s1=slam(t,tSlam,{dur:.3,from:.72,over:1.14});
   const txtO=Math.max(0,1-ex*1.8)*s1.o;
   const txtSc=1-ex*.12;
   if(txtO>.01)h+=`<div style="position:absolute;left:${f1(lx)}px;top:${f1(p.headlineY??520)}px;transform:translate(-50%,-50%) rotate(${p.headlineRot??-2.5}deg) scale(${f3(s1.sc*txtSc)});opacity:${f3(txtO)};max-width:${f1(textW)}px;overflow:visible">`+
    heavyText(String(p.headline),{size:hSize,fill:p.fill??'#fff',stroke:p.stroke??9,shadow:p.shadow??12,glow:p.glow??24})+'</div>';
   if(p.sub&&txtO>.01){const s2=slam(t,tSlam+.18,{dur:.28,from:.8,over:1.12});
    const subW=Math.min(textW,Math.max(200,sSize*String(p.sub).length*.98));
    const sx=Math.max(40+subW/2,Math.min(textRight-subW/2,lx));
    h+=`<div style="position:absolute;left:${f1(sx)}px;top:${f1((p.headlineY??520)-hSize*.86)}px;transform:translate(-50%,-50%) rotate(${p.subRot??1.5}deg) scale(${f3(s2.sc*txtSc)});opacity:${f3(Math.max(0,1-ex*1.8)*s2.o)};width:${f1(subW)}px;text-align:center">`+
     heavyText(String(p.sub),{size:sSize,fill:p.accent??'#ffd60a',stroke:p.stroke??8,shadow:p.shadow??10,glow:p.glow??18})+'</div>';}
   if(p.sticker&&ex<.5)h+=sticker(t,tSlam+.3,{text:p.sticker,x:p.stickerX??1700,y:p.stickerY??250,size:p.stickerSize??230,color:p.stickerColor??'#ffd60a'});
   const hasRichBg=!!(p.bgImg||p.bgClip||(Array.isArray(p.bgWall)&&p.bgWall.length)||p.bgMode||c.enter==='blur'||c.enter==='flat');
   const bgOut=(!hasRichBg&&(p.bgC1||p.bgC2))
    ? `<div class="k-full" style="background:radial-gradient(ellipse at 50% 42%,${p.bgC1??'#c8231a'},${p.bgC2??'#2a0b02'} 78%)"></div>`
    : c.bg(t,cam,cp,{tone:p.tone});
   return bgOut+L(cam,cp,1,h);
  };
 }
});

// =====================================================================================
// 场景 2：local-clash —— 人物对撞（支持运镜衔接 handoff:'from-left'：左1/3缩移 + 右2/3放大聚焦 + 乌云下雨/流汗特效 + 实景/视频背景）
// =====================================================================================
K.scene('local-clash',{
 says:'这两个人（这两方）撞在一起：各自一句短话，中间的词说明他们争的是什么',
 use:'两方对立、争论、对照；封面式的对撞镜头',
 avoid:'三方以上（用 stance-matrix）；只有一方（用 local-hero）',
 need:['left','right'],
 help:{left:"{img|clip, name:'蔣萬安', line:'一句短话', rim, fx, fxAt}",
  right:"{img|clip, name:'沈伯洋', line:'一句短话', rim, fx, fxAt}",
  clash:"中间的冲突词：'誰講清？' / '差 11.6 萬票'", clashColor:"中间字的颜色（默认 '#ffd60a'）",
  handoff:"'from-left'：左方从上一镜位置平滑缩小退至左 1/3，右方放大聚焦占据右 2/3",
  focusAt:"右方放大聚焦的时刻（handoff 模式下有效）",
  at:"左边先出、右边后出的时刻数组 ['@b02','@b04']（可省）",tone:'底色'},
 defaults:{tone:'charcoal'},minDur:2,
 beats:p=>A(p.at).length+1+(p.left?.fxAt?1:0)+(p.right?.fxAt?1:0)+(p.focusAt?1:0),
 make(p,c){
  const ats=A(p.at).map(a=>c.at(a));
  const asym=p.handoff==='from-left';
  const tFocus=p.focusAt?c.at(p.focusAt):(ats[1]??c.t0+.75);
  const tLeftFx=p.left?.fxAt?c.at(p.left.fxAt):null;
  const tRightFx=p.right?.fxAt?c.at(p.right.fxAt):null;

  const side=(q,dir,t,enterT,pose)=>{
   const a=pose.noSlam?{sc:1,o:1}:slam(t,enterT,{dur:.32,from:.72,over:1.10});
   const cx=pose.cx, cy=pose.cy??520, sc=a.sc*(pose.sc??1), op=a.o*(pose.op??1);
   const lineY=pose.lineY??(p.lineY??760), nameY=pose.nameY??(p.nameY??828);
   const imgH=q.h??(pose.h??600);
   const fxT=dir<0?tLeftFx:tRightFx;
   const cool=q.fx&&fxT!=null&&t>=fxT?`saturate(${f2(lerp(1,.68,C((t-fxT)/.5)))}) brightness(${f2(lerp(1,.88,C((t-fxT)/.5)))}) `:'';
   let h=`<div data-role="${dir<0?'person-left':'person-right'}" style="position:absolute;left:${f1(cx)}px;top:${f1(cy)}px;transform:translate(-50%,-50%) scale(${f3(sc)});opacity:${f3(op)};z-index:${pose.zi??20}">`;
   if(q.img)h+=`<img data-role="person" src="${q.img}" style="height:${f1(imgH)}px;${cool}`+
    (q.rim?`filter:${cool}drop-shadow(3px 0 0 ${q.rim}) drop-shadow(-3px 0 0 ${q.rim}) drop-shadow(0 3px 0 ${q.rim}) drop-shadow(0 -3px 0 ${q.rim}) drop-shadow(0 18px 40px rgba(0,0,0,.72));`:`filter:${cool}drop-shadow(0 18px 40px rgba(0,0,0,.72));`)+`">`;
   else if(q.clip)h+=`<img src="${FB.fr(q.clip,1+Math.floor(Math.max(0,t-c.t0)*30))}" style="width:${f1(q.w??500)}px;height:${f1(imgH)}px;object-fit:cover;object-position:50% 20%;border-radius:12px;box-shadow:0 20px 50px rgba(0,0,0,.7)">`;
   h+='</div>';
   if(q.fx)h+=renderFx(q.fx, t, fxT??enterT+.5, cx, Math.max(155, cy - imgH*sc*0.43));
   h+=`<div style="position:absolute;left:${f1(cx)}px;top:${f1(lineY)}px;transform:translate(-50%,-50%) scale(${f3(Math.min(1.08,a.sc))});opacity:${f3(op)};z-index:35">`+
    heavyText(String(q.line??''),{size:pose.lineSize??q.lineSize??64,fill:q.lineFill??'#fff',stroke:10})+'</div>';
   if(q.name)h+=`<div style="position:absolute;left:${f1(cx)}px;top:${f1(nameY)}px;transform:translate(-50%,-50%);font:900 38px ${FAM.han};color:#e2e8f0;text-shadow:0 3px 12px rgba(0,0,0,.9);opacity:${f3(op)};z-index:35">${q.name}</div>`;
   return h;
  };
  return t=>{
   const u=C((t-c.t0)/Math.max(.001,c.d));
   let sh=[0,0];
   const hitT=ats[1]??c.t0+.6;
   if(t>=hitT)sh=shake(t,hitT,{amp:12,freq:26});
   const kF=asym?IO(C((t-tFocus)/0.85)):0;
   const camX=lerp(940, asym?995:975, asym?kF:u)+sh[0];
   const camY=525+sh[1];
   const camS=lerp(1.00, 1.05, u);
   const cam={x:camX,y:camY,s:camS}, cp={...cam};
   let h='';
   if(asym){
    // 左方：无缝承接上一镜左移后的 1/3 区域，随右方登场略微收稳、让出主视觉
    const lPose={cx:lerp(390,340,kF), cy:535, h:600, sc:lerp(0.96,0.82,kF), op:lerp(1,0.88,kF), lineY:775, nameY:836, lineSize:54, noSlam:true, zi:18};
    // 右方：从右侧推入并持续放大，占据右侧约 2/3 主视觉焦点
    const rGrow=IO(C((t-hitT)/0.9));
    const rPose={cx:lerp(1520,1260,rGrow), cy:555, h:740, sc:lerp(0.76,1.06,rGrow), op:1, lineY:790, nameY:852, lineSize:68, zi:26};
    h+=side(p.left,-1,t,c.t0,lPose);
    h+=side(p.right,1,t,hitT,rPose);
   }else{
    h+=side(p.left,-1,t,ats[0]??c.t0+.1,{cx:430,cy:520,h:600});
    h+=side(p.right,1,t,hitT,{cx:1490,cy:520,h:600});
   }
   if(p.clash){const a=slam(t,hitT+.15,{dur:.3,from:.5,over:1.18});
    const clashX=asym?770:960, clashY=asym?320:520;
    h+=`<div style="position:absolute;left:${clashX}px;top:${clashY}px;transform:translate(-50%,-50%) rotate(-5deg) scale(${f3(a.sc)});opacity:${f3(a.o)};z-index:40">`+
     heavyText(String(p.clash),{size:p.clashSize??(asym?104:128),fill:p.clashColor??'#ffd60a',stroke:12,glow:28})+'</div>';}
   if(p.sticker)h+=sticker(t,hitT+.1,{text:p.sticker,x:1560,y:640,size:210,color:'#ff3b30'});
   return c.bg(t,cam,cp,{tone:p.tone})+L(cam,cp,1,h);
  };
 }
});

// =====================================================================================
// 场景 3：local-quote-card —— 原话大字卡
//   把一句原话（或文件里的一句）做成"贴纸大字"，背后是原文截图/实拍，重点词刷色。
// =====================================================================================
K.scene('local-quote-card',{
 says:'这句话是原话/原文，不是我的转述：把这句话放大到看不清背景的程度，重点词变色',
 use:'引用官方答问、记者会、文件原文；需要观众记住"原话就是这么说的"',
 avoid:'只是想强调一个词（用 local-hero）；话很长（拆成两三张卡）',
 need:['text'],
 help:{text:"'社會準備未夠，回收配套仲要加'：原话（16–24 字最好）",hl:"['配套']：要变色的词",
  img:"背景（原文截图/实拍）",source:"出处（不上屏，只写进 brief）",who:'谁说的（可省，会显示在下面小字）',
  hlColor:"变色颜色（默认 '#ffd60a'）",tone:'底色'},
 defaults:{tone:'charcoal'},minDur:1.6,
 beats:p=>(p.hl?1:0),
 make(p,c){
  const tIn=c.t0+.12,tHl=c.at(p.hlAt)??c.t0+c.d*.45;
  return t=>{
   const a=slam(t,tIn,{dur:.28,from:.84,over:1.1});
   const k=lerp(0,1,C((t-tHl)/.3));
   const hlColor=p.hlColor??'#ffd60a';
   let h='';
   const qU=C((t-c.t0)/Math.max(.001,c.d)); if(p.img)h+=`<div style="position:absolute;inset:-6%;background:url(${p.img}) center/cover;transform:scale(${f3(lerp(1.04,1.15,qU))}) translateX(${f1(lerp(-14,14,qU))}px);filter:brightness(.38) saturate(1.08) blur(2.5px)"></div>`;
   // 引号
   h+=`<div style="position:absolute;left:150px;top:180px;font:900 300px ${FAM.han};color:${alpha('#ffffff',.12)};line-height:1">“</div>`;
   // 原话：按 16 字左右断行
   const txt=String(p.text),chars=[...txt];
   const perLine=p.perLine??12,lines=[];
   for(let i=0;i<chars.length;i+=perLine)lines.push(chars.slice(i,i+perLine).join(''));
   const size=Math.min(...lines.map(l=>fitPx(l,'han',p.size??132,1500,.04)));
   const lh=size*1.34,y0=520-(lines.length-1)*lh/2;
   let bodyHtml='';
   lines.forEach((ln,i)=>{
    let html;
    if(k>0&&p.hl){html=ln.split(String(p.hl)).join(`<span style="color:${hlColor};-webkit-text-stroke:${p.stroke??12}px #000">${p.hl}</span>`);}
    else html=ln;
    bodyHtml+=`<div style="position:absolute;left:960px;top:${f1(y0+i*lh)}px;transform:translate(-50%,-50%) scale(${f3(a.sc)});opacity:${f3(a.o)}">`+
     heavyText(html,{size,fill:'#fff',stroke:p.stroke??12,shadow:10,glow:0})+'</div>';
   });
   h+=bodyHtml;
   if(p.who)h+=`<div style="position:absolute;left:960px;top:${f1(y0+lines.length*lh+70)}px;transform:translate(-50%,-50%);font:900 46px ${FAM.han};color:#cfd6e2;-webkit-text-stroke:4px #000;opacity:${f3(a.o)}">—— ${p.who}</div>`;
   const cam={x:lerp(952,968,qU),y:520,s:lerp(1.01,1.07,qU)},cp={x:lerp(952,968,qU),y:520,s:lerp(1.01,1.07,qU)};
   return c.bg(t,cam,cp,{tone:p.tone})+L(cam,cp,1,h);
  };
 }
});

// =====================================================================================
// 场景 4：panel —— 图解/对照清单
//   两三到四行「标签 → 值」，按各自的 cue 逐行亮起。
//   layout:'rows'（默认，清单）/ 'steps'（带层级箭头的关系图）
//   用于"四个会两个数字"、"统计口径三栏"、"市长→会报→监督"这类需要摊开对照的镜头。
// =====================================================================================
K.scene('panel',{
 says:'把几样东西摊开对照：左边是名目，右边是数值或状态，一行一行亮起来',
 use:'出席率清单、统计口径三栏、责任归属；需要"逐项摊开"的镜头',
 avoid:'只有一个数（用 number）；要表达流向（用 flow）',
 need:['rows'],
 help:{title:'顶上标题',en:'英文小字（可省）',
  rows:"[{label:'毒防會議', value:'7%', tone:'bad'|'ok'|'warn', at:'@b05:七'}]：2–4 行，at 不写就按顺序自动出",
  layout:"'rows'（清单，默认）/ 'steps'（左边层级 + 右边值，行间有箭头）",
  note:'底下小字说明（可省，写清这是原话还是本片判断）',tone:'底色'},
 defaults:{tone:'charcoal',layout:'rows'},minDur:2.2,
 beats:p=>A(p.rows).length,
 check(p,c){const r=A(p.rows);if(r.length>4)c.warn(`${c.tag}有 ${r.length} 行：一屏最多四行`);},
 make(p,c){
  const rows=A(p.rows).map((r,i)=>({...r,t:c.at(r.at)??c.t0+.35+i*.55}));
  const n=rows.length,steps=p.layout==='steps';
  const rowH=Math.min(steps?150:132,700/n),W=1320,x0=960-W/2;
  const y0=steps?300:320, col={'bad':'#ff5a4d','ok':'#5fd08a','warn':'#ffb84d'};
  return t=>{
   let h='';
   if(p.title)h+=brow({x:960,y:150,zh:p.title,en:p.en},{o:C((t-c.t0)/.35)});
   rows.forEach((r,i)=>{
    const a=appear(t,r.t,.28,16);if(a.o<=0)return;
    const y=y0+i*rowH, cl=col[r.tone]??'#cfd6e2';
    // steps：行前加层级点 + 连接箭头
    if(steps){
     if(i>0){const k=E(C((t-r.t)/.35));
      h+=`<div style="position:absolute;left:${f1(x0+26)}px;top:${f1(y-30)}px;width:3px;height:${f1(30*k)}px;background:${alpha(cl,.55)}"></div>`;}
     h+=`<div style="position:absolute;left:${f1(x0+14)}px;top:${f1(y+rowH/2-12)}px;width:26px;height:26px;border-radius:50%;background:${cl};opacity:${f3(a.o)}"></div>`;
    }
    h+=`<div class="pn-row" style="left:${f1(x0)}px;top:${f1(y)}px;width:${W}px;height:${f1(rowH-14)}px;--pc:${cl};${steps?`padding-left:64px;`:''}${fx({o:a.o,dy:a.dy},'translate(0,0)')}">`+
     `<div class="pn-l" style="font-size:${f1(Math.min(44,rowH*.34))}px">${r.label}</div>`+
     `<div class="pn-v" style="font-size:${f1(Math.min(62,rowH*.46))}px">${r.value}</div>`+
     `</div>`;
   });
   if(p.note){const a=appear(t,c.t0+.5,.3,8);
    if(a.o>0)h+=`<div class="pn-note" style="left:960px;top:${f1(y0+n*rowH+40)}px;opacity:${f3(a.o)}">${p.note}</div>`;}
   const u=C((t-c.t0)/Math.max(.001,c.d));
   const cam={x:960,y:500,s:lerp(1.0,1.045,u)},cp={...cam};
   return c.bg(t,cam,cp,{tone:p.tone})+L(cam,cp,1,h);
  };
 }
});

const moreCss=`
.pn-row{position:absolute;display:flex;align-items:center;justify-content:space-between;gap:28px;
 padding:0 34px;border-radius:10px;background:rgba(10,14,24,.82);backdrop-filter:blur(10px);
 box-shadow:0 0 0 1.5px rgba(255,255,255,.14),0 14px 32px rgba(0,0,0,.45);border-left:6px solid var(--pc)}
.pn-l{font-family:${FAM.han};color:#e8ecf3;letter-spacing:.02em;font-weight:900}
.pn-v{font-family:${FAM.han};color:var(--pc);font-weight:900;white-space:nowrap}
.pn-note{position:absolute;transform:translateX(-50%);font:26px ${FAM.ui};color:#8f97a6;letter-spacing:.04em;
 white-space:nowrap;width:max-content;max-width:1600px;text-align:center}
`;
const st2=document.createElement('style');st2.textContent=moreCss;document.head.appendChild(st2);

// 导出给 film.js 直接用（封面、动效）
Object.assign(K,{slam,shake,burst,sticker,heavyText});

// =====================================================================================
// 港台政论特化动效与场景（动态推进 + 质检印章 + 打脸对比）
// =====================================================================================

// 恒动相机推进函数：彻底消灭静止死帧
function autoPushCam(t, c, o = {}) {
  const dur = Math.max(0.1, c.t1 - c.t0);
  const progress = C((t - c.t0) / dur);
  const startS = o.from ?? 1.0;
  const endS = o.to ?? 1.07;
  const s = lerp(startS, endS, progress);
  const cx = o.cx ?? 960;
  const cy = o.cy ?? 540;
  return { x: cx, y: cy, s };
}

// 政治讽刺/翻车必备红印章
function stamp(t, t0, o = {}) {
  const d = o.dur ?? 0.22;
  const k = (t - t0) / d;
  if (k <= 0) return "";
  const progress = C(k);
  const sc = progress < 1 ? lerp(2.4, 1.0, E(progress)) : 1.0;
  const rot = (o.rot ?? -12) + (1 - progress) * 15;
  const op = C((t - t0) / 0.08);
  const text = o.text ?? "自打臉";
  const color = o.color ?? "#e01f1f";
  const x = o.x ?? 960;
  const y = o.y ?? 520;

  return `<div style="position:absolute;left:${f1(x)}px;top:${f1(y)}px;` +
    `border:10px solid ${color};border-radius:18px;padding:12px 36px;` +
    `font:900 ${o.size ?? 128}px ${FAM.han};color:${color};` +
    `letter-spacing:12px;text-align:center;text-shadow:0 0 20px rgba(224,31,31,0.5);` +
    `box-shadow:0 0 30px rgba(224,31,31,0.4), inset 0 0 20px rgba(224,31,31,0.3);` +
    `transform:translate(-50%,-50%) rotate(${rot}deg) scale(${f3(sc)});opacity:${f3(op)};` +
    `z-index:90;pointer-events:none;filter:drop-shadow(0 15px 30px rgba(0,0,0,0.8));">${text}</div>`;
}

// 场景：pol-hero（加入恒动镜头推进的大头说唱）
K.scene("pol-hero", {
  beats: p => (p.shakeAt ? 1 : 0) + (p.drawAt ? 1 : 0),
  says: "焦点人物大头破框而出，大字压身，镜头步步逼近观众",
  need: ["headline"],
  help: {
    headline: "主大字", sub: "副标字", img: "人物透明抠像",
    imgW: "抠像宽", imgH: "抠像高", personH: "人高", personX: "人中心X", personY: "人顶Y",
    headlineX: "主大字中心 X", headlineY: "主大字中心 Y", textRight: "文字区右边界",
    fill: "填色", accent: "副标字颜色", headlineSize: "字号", subSize: "副字号",
    headlineRot: "倾斜角", subRot: "副字角",
    shakeAt: "震动时刻", shakeAmp: "震动幅度", bgC1: "仅封面兼容渐变内圈色（正片严禁替代 bgClip/bgImg/bgWall）", bgC2: "仅封面兼容渐变外圈色",
    drawAt: "大字砸入时刻", stroke: "描边宽", shadow: "阴影", tone: "底色"
  },
  defaults: { tone: "charcoal" },
  make(p, c) {
    const tSlam = c.at(p.drawAt) ?? (c.t0 + 0.02);
    const tShake = p.shakeAt ? c.at(p.shakeAt) : null;
    const px = p.personX ?? 1280;
    const py = p.personY ?? 100;
    const ph = p.personH ?? 980;
    const ar = (p.imgW && p.imgH) ? p.imgW / p.imgH : 0.8;

    return t => {
      let baseCam = autoPushCam(t, c, { from: 1.0, to: 1.08, cx: 960, cy: 540 });
      if (tShake != null && t >= tShake) {
        const sh = shake(t, tShake, { amp: p.shakeAmp ?? 18 });
        baseCam.x += sh[0];
        baseCam.y += sh[1];
      }
      const cp = { ...baseCam };

      let h = "";
      if (p.img) {
        const pw = ph * ar;
        h += `<img data-role="person" src="${p.img}" style="position:absolute;left:${f1(px - pw / 2)}px;top:${f1(py)}px;width:${f1(pw)}px;height:${f1(ph)}px;` +
          `filter:drop-shadow(0 20px 40px rgba(0,0,0,0.85));">`;
      }

      const textRight = p.textRight ?? 980;
      const textW = Math.max(240, textRight - 72);
      const lx = p.headlineX ?? Math.min(540, 72 + textW / 2);
      const maxHalf = Math.max(120, Math.min(lx - 72, textRight - lx));
      const fitW = Math.min(textW, maxHalf * 2);
      const hSize = Math.min(p.headlineSize ?? 156, fitPx(String(p.headline), "han", p.headlineSize ?? 156, fitW, 0.02));
      const sSize = p.sub ? Math.min(p.subSize ?? 86, fitPx(String(p.sub), "han", p.subSize ?? 86, fitW, 0.02)) : null;

      const s1 = slam(t, tSlam, { dur: 0.28, from: 0.72, over: 1.15 });
      h += `<div style="position:absolute;left:${f1(lx)}px;top:${f1(p.headlineY ?? 500)}px;` +
        `transform:translate(-50%,-50%) rotate(${p.headlineRot ?? -3}deg) scale(${f3(s1.sc)});opacity:${f3(s1.o)};max-width:${f1(fitW)}px;">` +
        heavyText(String(p.headline), { size: hSize, fill: p.fill ?? "#ffd60a", stroke: p.stroke ?? 10, shadow: p.shadow ?? 12 }) + `</div>`;

      if (p.sub) {
        h += `<div style="position:absolute;left:${f1(lx)}px;top:${f1((p.headlineY ?? 500) - Math.max(110, hSize * 0.85))}px;` +
          `transform:translate(-50%,-50%) rotate(${p.subRot ?? 1}deg);max-width:${f1(fitW)}px;">` +
          heavyText(String(p.sub), { size: sSize, fill: p.accent ?? "#ffffff", stroke: 8, shadow: 8 }) + `</div>`;
      }

      const hasRichBg = !!(p.bgImg || p.bgClip || (Array.isArray(p.bgWall) && p.bgWall.length) || p.bgMode || c.enter === "blur" || c.enter === "flat");
      const bgOut = (!hasRichBg && (p.bgC1 || p.bgC2))
        ? `<div class="k-full" style="background:radial-gradient(ellipse at 50% 50%,${p.bgC1 ?? "#9e1414"},${p.bgC2 ?? "#1c0404"} 85%)"></div>`
        : c.bg(t, baseCam, cp, { tone: p.tone });
      return bgOut + L(baseCam, cp, 1, h);
    };
  }
});

// 场景：pol-slap（翻车打脸 / 昨非今是对比镜）
K.scene("pol-slap", {
  beats: p => (p.stampAt || p.stampText ? 1 : 0),
  says: "左右并列：左边是当年承诺，右边是今日打脸事实；中间重重砸下印章",
  need: ["past", "now"],
  help: {
    past: "当年说法", pastTitle: "左侧标题",
    now: "如今现实", nowTitle: "右侧标题",
    stampText: "印章文字", stampAt: "盖章时刻", tone: "底色"
  },
  defaults: { tone: "charcoal" },
  make(p, c) {
    const tStamp = c.at(p.stampAt) ?? (c.t0 + 0.8);
    return t => {
      const cam = autoPushCam(t, c, { from: 1.0, to: 1.05, cx: 980, cy: 540 });
      const cp = { ...cam };

      let h = `<div class="k-full" style="display:flex;">`;

      h += `<div style="position:absolute;left:80px;top:180px;width:800px;background:rgba(16,22,36,0.88);backdrop-filter:blur(10px);border-left:8px solid #388bfd;padding:40px;border-radius:12px;box-shadow:0 20px 44px rgba(0,0,0,0.6);">` +
        `<div style="font:700 42px ${FAM.han};color:#8b949e;margin-bottom:20px;">${p.pastTitle ?? "當年承諾 / 說法"}</div>` +
        `<div style="font:900 68px ${FAM.han};color:#f0f6fc;line-height:1.25;">${p.past}</div></div>`;

      h += `<div style="position:absolute;right:80px;top:180px;width:800px;background:rgba(42,16,18,0.88);backdrop-filter:blur(10px);border-left:8px solid #f85149;padding:40px;border-radius:12px;box-shadow:0 20px 44px rgba(0,0,0,0.6);">` +
        `<div style="font:700 42px ${FAM.han};color:#ffa198;margin-bottom:20px;">${p.nowTitle ?? "如今現實 / 翻車"}</div>` +
        `<div style="font:900 68px ${FAM.han};color:#ffd60a;line-height:1.25;">${p.now}</div></div>`;

      h += stamp(t, tStamp, { text: p.stampText ?? "自打臉", x: 960, y: 540, size: 140 });

      h += `</div>`;
      return c.bg(t, cam, cp, { tone: p.tone }) + L(cam, cp, 1, h);
    };
  }
});

// 场景：pol-evidence（公文、账目、原报道抓包推镜）
K.scene("pol-evidence", {
  beats: p => (p.hlBox ? 1 : 0) + (p.badge ? 1 : 0),
  says: "拿出公文/审计报告/新闻原文，镜头大比例推进，黄色荧光笔动态划线标出猫腻",
  need: ["img"],
  help: {
    img: "公文/报道截图", imgW: "图片宽度（默认 1600）",
    focusX: "推镜焦点 X", focusY: "推镜焦点 Y",
    hlAt: "荧光笔划线时刻", hlBox: "高亮矩形 [x,y,w,h]",
    badge: "右下角红字印签", tone: "底色"
  },
  defaults: { tone: "charcoal" },
  make(p, c) {
    const tHl = c.at(p.hlAt) ?? (c.t0 + 0.3);
    return t => {
      const cam = autoPushCam(t, c, { from: 1.02, to: 1.15, cx: p.focusX ?? 960, cy: p.focusY ?? 540 });
      const cp = { ...cam };

      let h = `<div class="k-full">`;
      h += `<img src="${p.img}" style="position:absolute;left:50%;top:50%;transform:translate(-50%,-50%);width:${p.imgW ?? 1600}px;box-shadow:0 30px 60px rgba(0,0,0,0.9);border-radius:8px;">`;

      const hlProg = C((t - tHl) / 0.4);
      if (hlProg > 0 && p.hlBox) {
        const [bx, by, bw, bh] = p.hlBox;
        h += `<div style="position:absolute;left:${bx}px;top:${by}px;width:${f1(bw * hlProg)}px;height:${bh}px;background:rgba(255,230,0,0.45);border-bottom:4px solid #ffd60a;mix-blend-mode:multiply;"></div>`;
      }

      if (p.badge) {
        const bSize = Math.min(96, fitPx(String(p.badge), "han", 96, 680, 0.02));
        h += `<div style="position:absolute;right:150px;bottom:165px;transform:rotate(-4deg);">` +
          heavyText(String(p.badge), { size: bSize, fill: "#ff3b30", stroke: 8 }) + `</div>`;
      }

      h += `</div>`;
      return c.bg(t, cam, cp, { tone: p.tone }) + L(cam, cp, 1, h);
    };
  }
});

})();
