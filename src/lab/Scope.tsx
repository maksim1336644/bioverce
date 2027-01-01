import {useEffect, useRef, useState} from 'react'

type Point = [number,number,string]
type Slide = {file:number,name:string,box:[number,number,number,number],marks:[Point,Point],why:string}
const samples:Slide[]=[
  {file:414,name:'Скелетная мышечная',box:[7,7,620,284],marks:[[396,79,'Вытянутое ядро у края волокна'],[303,166,'Поперечная исчерченность длинного волокна']],why:'Параллельные волокна образованы слиянием клеток и содержат много ядер. На одном участке среза видна лишь их часть.'},
  {file:414,name:'Гладкая мышечная',box:[7,372,620,286],marks:[[366,477,'Узкое ядро в центре клетки'],[250,555,'Вытянутые клетки без поперечных полос']],why:'Миофиламенты не образуют саркомеров. Поэтому при продольном срезе нет регулярного чередования светлых и тёмных полос.'},
  {file:414,name:'Сердечная мышечная',box:[7,738,620,286],marks:[[266,809,'Овальное ядро внутри мышечной клетки'],[378,943,'Разветвлённые тяжи кардиомиоцитов']],why:'Кардиомиоциты содержат обычно одно или два центральных ядра. У сердечной ткани есть поперечная исчерченность, но на этом снимке она различима слабо. Вставочные диски уверенно определить трудно.'},
  {file:409,name:'Белая жировая',box:[1785,12,384,532],marks:[[1975,238,'Светлое место липидной капли'],[2060,417,'Тонкие перегородки между адипоцитами']],why:'При изготовлении препарата липиды часто удаляются. Крупные светлые участки соответствуют каплям жира. Ядро и цитоплазма оттеснены к краю.'},
  {file:416,name:'Нервная',box:[1096,415,560,421],marks:[[1315,596,'Крупное тело нейрона'],[1368,611,'Отросток, отходящий от тела клетки']],why:'Обрати внимание на тёмные тела нейронов и отходящие от них отростки. По этому полю нельзя надёжно различить аксон и дендриты. Чёрная линия в правой части — выноска оригинала.'},
  {file:403,name:'Однослойный плоский эпителий',box:[155,146,326,146],marks:[[283,217,'Уплощённая клетка с овальным ядром'],[363,234,'Один слой на базальной мембране']],why:'Все клетки прилежат к базальной мембране. Такой тонкий слой облегчает диффузию, например в альвеолах.'},
  {file:403,name:'Многослойный плоский эпителий',box:[511,80,326,200],marks:[[624,136,'Плоские поверхностные клетки'],[708,222,'Глубокий ряд клеток у мембраны']],why:'Название многослойного эпителия определяется формой клеток поверхности. Только базальный слой соприкасается с мембраной.'},
  {file:403,name:'Однослойный кубический эпителий',box:[155,438,326,162],marks:[[290,522,'Округлое ядро в центре'],[392,508,'Один ряд клеток кубической формы']],why:'Ширина и высота клеток близки. Такой эпителий встречается в почечных канальцах.'},
  {file:403,name:'Однослойный цилиндрический эпителий',box:[155,668,326,257],marks:[[283,777,'Высокая узкая клетка'],[390,825,'Ядра располагаются примерно на одном уровне']],why:'Сравни высоту клеток с их шириной. Все клетки достигают поверхности и базальной мембраны.'},
  {file:403,name:'Многорядный эпителий',box:[863,668,336,257],marks:[[950,774,'Ядра на разной высоте'],[994,871,'Короткая клетка у базальной мембраны']],why:'Все клетки касаются базальной мембраны, но только часть выходит на поверхность. Поэтому многорядный эпителий однослойный.'}
]
const base='https://open.oregonstate.education/anatomy2e/chapter/'
const chapters:Record<number,[string,string]>={
  414:['muscle-tissue','4.4.1'],409:['connective-tissue','4.3.2'],416:['nervous-tissue-organization','4.5.2'],403:['epithelial-tissue','4.2.2']
}
const photo='© 2012 Regents of University of Michigan Medical School'
const book='Anatomy & Physiology 2e · Lindsay M. Biga et al. & OpenStax · Oregon State University'
const initial={lens:4,coarse:0,fine:0,light:100,contrast:100}
type Controls=typeof initial
const limit=(v:number,edge:number)=>Math.max(edge,Math.min(1-edge,v))
const btn='rounded-xl border border-slate-600 px-3 py-2 text-sm text-slate-200 transition hover:border-aqua aria-pressed:border-aqua aria-pressed:bg-aqua/10 aria-pressed:text-aqua disabled:opacity-50'
function Source({slide}:{slide:Slide}){
  const [slug,figure]=chapters[slide.file]
  return <a className="text-sky underline" href={base+slug+'/'} target="_blank" rel="noreferrer">Рис. {figure} ↗</a>
}
function Field({index,settings,labels,hide,pane}:{index:number,settings:Controls,labels:boolean,hide:boolean,pane:string}){
  const s=samples[index]
  const canvas=useRef<HTMLCanvasElement>(null)
  const [img,loaded]=useState<HTMLImageElement>()
  const [error,fail]=useState(false)
  const [center,move]=useState([.5,.5])
  const [exportError,report]=useState(false)
  const drag=useRef<number[]>([])
  const {lens,coarse,fine,light,contrast}=settings
  const [sx,sy,sw,sh]=s.box
  const zoom=lens/4
  const edge=.5/zoom
  const x=limit(center[0],edge), y=limit(center[1],edge)
  const width=Math.round(1200*Math.min(1,sw/sh)),height=Math.round(1200*Math.min(1,sh/sw))
  useEffect(()=>{
    let cancelled=false
    const el=new Image()
    el.onload=()=>{if(!cancelled)loaded(el)}
    el.onerror=()=>{if(!cancelled)fail(true)}
    el.src=import.meta.env.BASE_URL+'slides/'+s.file+'.jpg'
    return ()=>{cancelled=true}
  },[s])
  useEffect(()=>{
    const ctx=canvas.current?.getContext('2d')
    if(!ctx||!img)return
    const left=sx+(x-edge)*sw, top=sy+(y-edge)*sh
    ctx.save()
    ctx.fillStyle='#0d1c2c'
    ctx.fillRect(0,0,width,height)
    ctx.filter='brightness('+light+'%) contrast('+contrast+'%) blur('+Math.abs(coarse+fine/10)*1.5+'px)'
    ctx.drawImage(img,left,top,sw/zoom,sh/zoom,0,0,width,height)
    ctx.restore()
    if(labels)s.marks.forEach(([ax,ay],j)=>{
      const px=(ax-left)*zoom*width/sw,py=(ay-top)*zoom*height/sh
      if(px<0||py<0||px>width||py>height)return
      const tx=Math.min(width-50,Math.max(50,px+(j?132:-132))),ty=Math.min(height-48,Math.max(48,py+(j?105:-105)))
      ctx.beginPath();ctx.moveTo(tx,ty);ctx.lineTo(px,py)
      ctx.strokeStyle='#0c1c2d';ctx.lineWidth=12;ctx.stroke()
      ctx.strokeStyle='#74ffe0';ctx.lineWidth=5;ctx.stroke()
      for(const [cx,cy,r] of [[px,py,12],[tx,ty,38]]){
        ctx.beginPath();ctx.arc(cx,cy,r,0,Math.PI*2);ctx.fillStyle='#102438';ctx.fill();ctx.stroke()
      }
      ctx.font='bold 44px sans-serif';ctx.textAlign='center';ctx.textBaseline='middle';ctx.fillStyle='#9bfde4';ctx.fillText(String(j+1),tx,ty)
    })
  },[img,x,y,s,lens,labels,light,contrast,coarse,fine])
  function save(){
    if(!canvas.current)return
    const output=document.createElement('canvas')
    output.width=1200;output.height=height+205
    const ctx=output.getContext('2d')
    if(!ctx)return
    ctx.fillStyle='#081321';ctx.fillRect(0,0,1200,output.height)
    ctx.drawImage(canvas.current,(1200-width)/2,0)
    ctx.fillStyle='#daf9f5';ctx.font='bold 26px sans-serif'
    ctx.fillText((hide?'Неизвестная ткань':s.name)+' · '+lens+'× / 10× · цифровая имитация',24,height+37,1150)
    ctx.font='21px sans-serif'
    const [slug,num]=chapters[s.file]
    ;[book+' · Fig. '+num,s.file===403?'Схема · CC BY-NC-SA 4.0':photo,base+slug+'/','Фрагмент · абсолютный масштаб неизвестен · '+(labels?s.marks.map((p,i)=>(i+1)+'. '+p[2]).join(' / '):'BIOVERSE')].forEach((t,i)=>ctx.fillText(t,24,height+76+36*i,1150))
    try{
      const a=document.createElement('a')
      a.href=output.toDataURL('image/png');a.download='BIOVERSE-'+pane+'-'+lens+'x.png';a.click()
    }catch{report(true)}
  }
  return <div className="min-w-0 space-y-3 rounded-2xl border border-sky/20 bg-ink-alt p-3">
    <div className="flex flex-wrap justify-between gap-2 text-sm"><strong className="text-aqua-light">{pane} · {hide?'Неизвестный препарат':s.name}</strong><span>{s.file===403?'Схема':'Микрофотография'}</span></div>
    <div className="grid min-h-32 place-items-center overflow-hidden rounded-xl bg-slate-950">
      {!img&&<p role="status">{error?'Не удалось открыть изображение. Проверь подключение и обнови страницу.':'Загрузка препарата…'}</p>}
      <canvas ref={canvas} tabIndex={0} width={width} height={height} aria-label={'Поле зрения '+pane+'. Стрелки перемещают препарат при увеличении.'} style={{width:'100%',maxWidth:480*width/height,touchAction:zoom>1?'none':'pan-y',cursor:zoom>1?'grab':'default',display:img?'block':'none'}}
        onPointerDown={e=>{if(zoom>1){e.currentTarget.setPointerCapture(e.pointerId);drag.current=[e.clientX,e.clientY,x,y]}}}
        onPointerMove={e=>{if(!e.currentTarget.hasPointerCapture(e.pointerId)||!drag.current.length)return
          const [a,b,u,v]=drag.current
          move([limit(u-(e.clientX-a)/e.currentTarget.clientWidth/zoom,edge),limit(v-(e.clientY-b)/e.currentTarget.clientHeight/zoom,edge)])
        }}
        onLostPointerCapture={()=>{drag.current=[]}}
        onKeyDown={e=>{if(!['ArrowLeft','ArrowRight','ArrowUp','ArrowDown'].includes(e.key))return
          e.preventDefault()
          move([limit(x+((e.key==='ArrowLeft'?-1:e.key==='ArrowRight'?1:0)/zoom*.12),edge),limit(y+((e.key==='ArrowUp'?-1:e.key==='ArrowDown'?1:0)/zoom*.12),edge)])
        }}/>
    </div>
    <div className="flex flex-wrap items-center gap-2 text-xs">
      <button className={btn} onClick={()=>move([.5,.5])}>В центр</button>
      <button className={btn} disabled={!img} onClick={save}>Снимок PNG</button>
      <span className="ml-auto text-slate-400">{Math.round(x*100)}% · {Math.round(y*100)}%</span>
    </div>
    {exportError&&<p role="alert">Браузер заблокировал сохранение изображения.</p>}
    {labels&&<div className="space-y-2 text-sm">
      {s.marks.map(([ax,ay,txt],i)=><button key={i} className="block text-left text-aqua-light hover:underline" onClick={()=>move([(ax-sx)/sw,(ay-sy)/sh])}>{i+1} · {txt}</button>)}
      <p className="text-slate-300">{s.why}</p>
    </div>}
    {!hide&&<div className="text-xs text-slate-400"><Source slide={s}/> · {s.file===403?'Учебная иллюстрация':photo}</div>}
  </div>
}
const controls:[keyof Controls,string,number,number][]=[
  ['coarse','Грубый фокус',-16,16],['fine','Точный фокус',-15,15],['light','Освещение, %',30,160],['contrast','Контраст, %',40,170]
]
function Selector({i,other,set,label}:{i:number,other:number,set:(i:number)=>void,label:string}){
  return <label className="block min-w-0 flex-1 text-sm text-slate-300">{label}
    <select className="mt-2 block w-full rounded-xl border border-slate-600 bg-ink-panel p-2" value={i} onChange={e=>set(+e.target.value)}>
    {samples.map((s,j)=><option key={j} value={j} disabled={j===other}>{s.name}{s.file===403?' · схема':''}</option>)}</select>
  </label>
}
export default function Scope(){
  const [a,left]=useState(0),[b,right]=useState(2),[mode,view]=useState(0),[q,quiz]=useState(0)
  const [settings,update]=useState(initial),[labels,show]=useState(true)
  const [version,reset]=useState(0)
  const [guess,pick]=useState(-1),[selected,mark]=useState<number[]>([]),[done,finish]=useState(false)
  const compare=mode===1,test=mode===2
  const id=test?q:a
  function restart(){
    update(initial);reset(v=>v+1);pick(-1);mark([]);finish(false)
  }
  function newQuiz(){
    quiz((q+1+Math.floor(Math.random()*(samples.length-1)))%samples.length)
    restart()
  }
  const other=[3,4,3,0,1,9,8,9,6,5][q]
  const clues=[...samples[q].marks,...samples[other].marks]
  const passed=guess===q&&selected.includes(0)&&selected.includes(1)
  return <section className="min-w-0 space-y-4 rounded-2xl border border-sky/20 bg-ink-surface/60 p-3 md:p-5">
    <div className="flex flex-wrap gap-2">{['Исследовать','Сравнить','Узнать ткань'].map((v,i)=><button key={i} className={btn} aria-pressed={mode===i} onClick={()=>{view(i);if(i===2)newQuiz();else restart();if(a===b)right((a+1)%samples.length)}}>{v}</button>)}</div>
    {!test&&<div className="grid gap-3 md:grid-cols-2"><Selector i={a} other={compare?b:-1} set={left} label="Препарат A"/>{compare&&<Selector i={b} other={a} set={right} label="Препарат B"/>}</div>}
    <div className="flex flex-wrap items-center gap-2"><span className="text-sm text-slate-300">Объектив</span>
      {[4,10,40,100].map(lens=><button key={lens} className={btn} aria-pressed={settings.lens===lens} onClick={()=>update({...settings,lens})}>{lens}×</button>)}
      <span className="text-sm text-aqua-light">Окуляр 10× · всего {settings.lens*10}×</span>
    </div>
    <p className="text-xs leading-relaxed text-slate-300">Увеличение имитируется цифровым кадрированием. Масштаб в мкм неизвестен. При 4× виден весь фрагмент. Увеличь и перетаскивай его пальцем или мышью. В сравнении настройки общие, позиции независимые.</p>
    <div className={'grid items-start gap-3 '+(compare?'xl:grid-cols-2':'lg:grid-cols-[minmax(0,1fr)_16rem]')}>
      <Field key={'a'+id+'-'+version} pane="A" index={id} settings={settings} labels={test?done:labels} hide={test&&!done}/>
      {compare&&<Field key={'b'+b+'-'+version} pane="B" index={b} settings={settings} labels={labels} hide={false}/>}
      <div className={'grid gap-3 rounded-2xl border border-slate-700 bg-ink-alt p-4 '+(compare?'md:grid-cols-2 xl:col-span-2':'sm:grid-cols-2 lg:grid-cols-1')}>
        {controls.map(([k,label,min,max])=><label key={k} className="min-w-0 text-sm text-slate-300">{label}<span className="float-right text-aqua">{k==='fine'?(settings[k]/10).toFixed(1):settings[k]}</span>
          <input className="block w-full accent-teal-400" type="range" min={min} max={max} value={settings[k]} onChange={e=>update({...settings,[k]:+e.target.value})}/></label>)}
        {!test&&<button className={btn} aria-pressed={labels} onClick={()=>show(!labels)}>{labels?'Скрыть разбор':'Показать разбор'}</button>}
        <button className={btn} onClick={restart}>Сбросить настройки</button>
      </div>
    </div>
    {test&&<div className="space-y-3 rounded-xl border border-slate-700 p-4">
      <label className="block text-sm">Определи ткань и отметь два видимых признака.
        <select disabled={done} className="mt-2 block w-full rounded-xl bg-ink-panel p-2" value={guess} onChange={e=>pick(+e.target.value)}><option value="-1">Выбери ткань</option>{samples.map((s,i)=><option key={i} value={i}>{s.name}</option>)}</select>
      </label>
      <div className="grid gap-2 sm:grid-cols-2">{[0,2,3,1].map(n=>{const i=(n+q)%4;return <button className={btn+' text-left'} key={i} aria-pressed={selected.includes(i)} disabled={done||selected.length===2&&!selected.includes(i)} onClick={()=>mark(selected.includes(i)?selected.filter(v=>v!==i):[...selected,i])}>{clues[i][2]}</button>})}</div>
      {done?<p role="status" className="text-sm text-aqua-light">{passed?'Верно!':'Сверь ответ с двумя выносками над заданием.'} Это {samples[q].name.toLowerCase()}. {samples[q].why}</p>:<button className={btn} disabled={guess===-1||selected.length!==2} onClick={()=>{finish(true);update(initial);reset(n=>n+1)}}>Проверить · {selected.length}/2</button>}
      <button className={btn+' ml-2'} onClick={newQuiz}>Другой образец →</button>
    </div>}
    <details className="space-y-2 text-xs leading-relaxed text-slate-400">
      <summary className="cursor-pointer text-sky">Источники и права на изображения</summary>
      <p>{book}, 2025. Главы 4.2–4.5. Лицензия книги <a className="underline" href="https://creativecommons.org/licenses/by-nc-sa/4.0/" target="_blank" rel="noreferrer">CC BY-NC-SA 4.0</a>, кроме материалов с отдельными условиями. Использованы фрагменты иллюстраций с добавленными выносками и цифровыми фильтрами.</p>
      <p>Схемы эпителия · <Source slide={samples[5]}/>. Микрофотографии жировой, мышечных и нервной тканей · <Source slide={samples[3]}/> · <Source slide={samples[0]}/> · <Source slide={samples[4]}/>. {photo}. Для этих микрофотографий отдельная открытая лицензия в подписях не указана.</p>
    </details>
  </section>
}
