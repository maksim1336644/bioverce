import { useState, useEffect } from 'react'

type Stage = [string, string, string, string, number, number, number?]
type Lesson = { title: string; steps: Stage[]; question: string; answer: number }
const lessons: Record<string, Lesson> = {
  respiratory: {
    title: 'От вдоха до капилляра',
    question: 'Где воздух впервые проходит через структуры с хрящевыми полукольцами на этой схеме?', answer: 0,
    steps: [
      ['Трахея','Реснички эпителия перемещают слизь с частицами пыли к глотке. Хрящевые полукольца поддерживают просвет трахеи.','M76 20V95','#7bd4dc',76,52,22],
      ['Бронхи','Два главных бронха входят в лёгкие и многократно ветвятся. Воздух распределяется по долям лёгких.','M76 95L35 145M76 95L124 145','#55acd4',101,119,14],
      ['Бронхиолы','Мелкие ветви бронхиального дерева лишены хряща. Их гладкие мышцы регулируют поток воздуха. Справа показано увеличение конечного отдела.','M35 145L17 184M35 145L44 205M44 184L62 204M124 145L106 204M124 145L150 185M124 145L133 202M190 22L238 87','#80dbdf',207,46,6],
      ['Альвеола','Кислород диффундирует через тонкий влажный барьер в кровь по градиенту парциального давления. Углекислый газ движется в обратном направлении.','M232 77C159 51 149 166 190 179C189 226 275 235 295 191C353 189 355 70 284 74Q257 48 232 77Z','#945478',260,112],
      ['Капилляр','В капиллярах малого круга гемоглобин связывает кислород. По лёгочным венам насыщенная кислородом кровь поступает в левое предсердие.','M161 132C145 255 363 290 350 124','#d45371',281,230,14]
    ]
  },
  digestive: {
    title: 'Путь пищи и всасывание',
    question: 'Где продукты расщепления большинства питательных веществ всасываются через ворсинки?', answer: 4,
    steps: [
      ['Ротовая полость','Зубы измельчают пищу, слюна смачивает её. Амилаза начинает расщеплять крахмал до более коротких углеводов.','M151 20Q190 6 211 23Q191 43 150 27Z','#eb8e93',163,21],
      ['Пищевод','Сокращения мышечных стенок продвигают пищевой комок к желудку. Этот процесс называется перистальтикой.','M202 26Q187 56 208 93','#cf7d91',198,58,13],
      ['Желудок','Соляная кислота создаёт кислую среду, способствует активации пепсиногена и денатурации белков. Пепсин расщепляет белки до пептидов.','M201 85C236 97 224 58 263 80S265 156 207 134L171 126L174 115Q219 124 201 85Z','#d75970',241,109],
      ['Двенадцатиперстная кишка','Жёлчь эмульгирует жиры. Бикарбонаты панкреатического сока нейтрализуют кислое содержимое, ферменты расщепляют белки, углеводы и жиры.','M173 120C114 116 127 161 166 152L194 178','#edac68',144,137,14],
      ['Тощая и подвздошная кишки','Ворсинки увеличивают площадь всасывания. Моносахариды и аминокислоты поступают в кровеносные капилляры. Большая часть длинноцепочечных липидов в составе хиломикронов попадает в лимфу.','M194 178C255 168 251 201 201 193S111 180 134 203S258 198 238 220S147 212 133 224L93 213','#f69c85',185,206,12],
      ['Толстая кишка','Всасываются оставшиеся вода и соли, работают бактерии микробиоты. Каловые массы продвигаются в прямую кишку.','M92 229V174Q91 151 112 159Q182 176 259 155Q281 152 278 174V218Q280 240 224 240Q194 239 191 259','#be749c',278,197,20]
    ]
  },
  nephron: {
    title: 'Как образуется моча',
    question: 'В какой структуре из плазмы образуется первичная моча?', answer: 0,
    steps: [
      ['Почечное тельце','Давление крови обеспечивает фильтрацию в полость капсулы. Вода, соли, глюкоза и мочевина проходят через фильтр. Клетки крови и большинство белков остаются в сосудах.','M93 77A40 40 0 1 1 92 38L77 43A26 26 0 1 0 78 72Z','#efb56e',34,82],
      ['Проксимальный каналец','Большая часть воды и солей, а в норме практически вся глюкоза и аминокислоты возвращаются в кровь. Часть веществ секретируется в просвет канальца.','M83 71C132 106 86 11 133 22S127 88 160 79S185 37 197 59Q202 77 176 103','#d79567',134,45,13],
      ['Нисходящее колено','Вода выходит из канальца в более концентрированную среду мозгового вещества. Содержимое канальца концентрируется.','M176 103V214Q176 238 201 238','#42bddd',176,168,10],
      ['Восходящее колено','Здесь стенка практически непроницаема для воды. Перенос солей в тканевую жидкость способствует созданию осмотического градиента.','M201 238Q226 238 226 214V102','#61d6bc',226,168,10],
      ['Дистальный каналец','Регулируется ионный состав жидкости. Альдостерон усиливает обратное всасывание натрия и секрецию калия в конечных отделах нефрона.','M226 102C179 56 237 1 244 45S235 98 269 83S249 24 297 46L319 61','#d5a460',258,83,13],
      ['Собирательная трубочка','При действии АДГ проницаемость для воды повышается. Больше воды возвращается в кровь, объём конечной мочи уменьшается. Сюда открываются несколько нефронов.','M319 18V252M348 92L319 117','#ffd268',319,199,15]
    ]
  },
  synapse: {
    title: 'Химический синапс',
    question: 'Какой элемент связывает медиатор на принимающей стороне синапса?', answer: 3,
    steps: [
      ['Окончание аксона','Потенциал действия деполяризует мембрану пресинаптического окончания.','M132 8V44C38 66 58 126 85 130H275C316 91 275 58 228 44V8Z','#275d87',180,33],
      ['Кальциевый канал','Открываются потенциалзависимые каналы. Ионы Ca²⁺ входят в окончание и запускают слияние пузырьков с мембраной.','M86 115V143M103 115V143','#6be4df',94,130,10],
      ['Синаптический пузырёк','Пузырёк сливается с мембраной. Молекулы медиатора выходят в синаптическую щель и диффундируют к принимающей клетке.','M158 131A24 24 0 1 1 202 131','#c79a4f',181,107,5],
      ['Рецептор','Связывание медиатора с рецептором изменяет активность ионных каналов. В этом примере открывается канал возбуждающего синапса.','M156 171L166 184V210M201 171L191 184V210','#efb56e',201,188,10],
      ['Постсинаптическая мембрана','Вход положительных ионов вызывает локальную деполяризацию. При достижении порога в начальном сегменте аксона может возникнуть новый потенциал действия.','M49 217Q180 184 311 217L323 260H36Z','#286f72',264,229]
    ]
  },
  reflex: {
    title: 'Рефлекторная дуга сгибательного рефлекса',
    question: 'Какое звено передаёт сигнал от спинного мозга к мышце?', answer: 3,
    steps: [
      ['Рецептор','Чувствительное нервное окончание в коже реагирует на раздражение.','M20 40L43 61L11 77M43 61L48 25M43 61L68 46','#ffbc69',42,61,5],
      ['Чувствительный нейрон','Проводит возбуждение в спинной мозг через задний корешок. Тело нейрона находится в спинномозговом узле.','M43 61Q124 109 218 79L272 101M137 86V62','#4dbaf6',139,85,5],
      ['Вставочный нейрон','В сером веществе спинного мозга возбуждение передаётся с чувствительного на двигательный нейрон через вставочный.','M272 101Q309 131 266 171','#c08fee',285,130,6],
      ['Двигательный нейрон','Тело расположено в переднем роге спинного мозга. Аксон выходит через передний корешок и идёт к мышце.','M266 171Q227 216 173 200L105 193L70 204M105 193L78 181','#55dbc8',175,200,5],
      ['Мышца','В нервно-мышечном синапсе выделяется ацетилхолин. Возбуждение мышечных волокон приводит к сокращению сгибателя.','M18 144Q91 162 108 238Q33 226 18 144Z','#c95476',62,203]
    ]
  }
}

import Viewer from './Viewer'
import * as THREE from 'three'
import { useMemo, type ReactNode } from 'react'

const button = 'btn border border-white/15 text-ink-200 hover:bg-white/10'
function tab(active: boolean) { return active ? 'btn-aqua' : button }

function Context({id, index}: {id:string; index:number}) {
  if (id === 'reflex') return <g>
    <path d="M4 16H79V102H4Z" fill="#633d49" />
    <ellipse cx="278" cy="131" rx="78" ry="88" fill="#6b8a96"/>
    <path fill="#343856" d="M278 125Q226 35 254 126Q209 211 278 145Q347 211 302 126Q330 35 278 125"/>
    <circle cx="137" cy="62" r="13" fill="#4dbaf6"/>
    <circle cx="266" cy="171" r="10" fill="#55dbc8"/>
  </g>
  if (id === 'nephron') return <g>
    <path d="M2 106H358V258H2Z" fill="#453044" opacity=".5"/>
    <path d="M0 103H360" stroke="#a6bdc6" strokeDasharray="5 4"/>
    <path d="M5 41H38C91 8 77 92 45 61S81 30 69 68S22 33 38 53S62 84 49 38L10 10" fill="none" stroke="#fa607a" strokeWidth="5"/>
    <path d="M10 10L104 6Q170 -2 162 102V208C161 270 240 268 240 214V134L294 122V252" fill="none" stroke="#bf6280" strokeWidth="3"/>
    <path d="M47 132C36 108 7 124 6 166S41 214 49 188Q57 173 41 171Q23 157 49 147Z" fill="#b74a55" stroke="#ff9c87" strokeWidth="4"/>
    <path d="M38 160L58 160V213M34 148L38 160L28 171" fill="none" stroke="#efb56e" strokeWidth="4"/>
    <text x="67" y="146" fontSize="12" fill="#c9dae4">Мозговое</text><text x="67" y="162" fontSize="12" fill="#c9dae4">вещество</text>
    <path d="M50 120L66 98" stroke="#a8c5dc" strokeDasharray="3 3"/>
  </g>
  if (id === 'respiratory') return <g>
    <path fill="#935371" d="M68 87C25 77 0 145 8 221L67 207ZM86 87Q153 88 158 221L88 206Z"/>
    <path d="M118 183L181 53M118 183L182 219" stroke="#87abc1" strokeDasharray="3 4" fill="none"/>
  </g>
  if (id === 'digestive') return <g>
    <path d="M42 64Q97 31 182 74L156 93Q111 93 56 115Z" fill="#aa5254"/>
    <ellipse cx="122" cy="94" rx="8" ry="14" fill="#76b678"/>
    <path d="M155 138Q155 121 262 142Q219 157 155 148Z" fill="#f4c273"/>
    <path d="M154 82L141 107V135M122 94L141 107M244 143L141 135" stroke="#90efad" strokeWidth="3" fill="none"/>
  </g>
  return <g>
    {[116,186,238].map(cx => <g key={cx}>
      <circle cx={cx} cy="78" r="17" fill="#10223e" stroke="#f0ac69" strokeWidth="2"/>
      {[0,1,2,3,4].map(i => <circle key={i} cx={cx+8*Math.cos(i*1.3)} cy={78+8*Math.sin(i*1.3)} r="3" fill="#ffba55"/>)}
    </g>)}
    {index >= 2 && [0,1,2,3,4,5].map(i => <circle key={i} cx={161+i*8} cy={133+i%3*12} r="3" fill="#ffba55"/>)}
    {index >= 3 && <path d="M179 171V235L172 226M179 235L186 226" fill="none" stroke="#88e6ef" strokeWidth="3"/>}
  </g>
}

function usePlayer(last:number, delay:number){
  const [index, setIndex] = useState(0)
  const [playing, setPlaying] = useState(false)
  useEffect(() => {
    if(!playing) return
    if(index >= last){ setPlaying(false); return }
    const t = setTimeout(() => setIndex(index+1), delay)
    return () => clearTimeout(t)
  }, [playing, index, last, delay])
  function go(n:number){ setPlaying(false); setIndex(n) }
  const controls = <div className="flex flex-wrap gap-2">
    <button className={button} disabled={!index} onClick={()=>go(index-1)}>Назад</button>
    <button className="btn-aqua" onClick={()=>{if(index===last)setIndex(0);setPlaying(!playing)}}>{playing?'Пауза':index===last?'Повторить':'Запустить'}</button>
    <button className={button} disabled={index===last} onClick={()=>go(index+1)}>Дальше</button>
  </div>
  return {index, go, controls}
}

function Diagram({id}:{id:string}){
  const {steps,title,question,answer} = lessons[id]
  const {index,go,controls} = usePlayer(steps.length-1,4500)
  const [attempt,setAttempt] = useState(-1)
  const [inhale, setInhale] = useState(true)
  const [sequence,setSequence] = useState<number[]>([])
  const [error,setError] = useState(false)
  return <section className="glass space-y-4 p-4">
    <h3 className="text-lg font-bold">{title}</h3>
    <div className="grid gap-4 lg:grid-cols-2">
      <svg viewBox="0 0 360 265" className="w-full rounded-2xl bg-ink-950" aria-label={title} role="img">
        <Context id={id} index={index}/>
        {steps.map(([name,,path,color,,,width],i)=>
          <path key={name} d={path} onClick={()=>go(i)} className="cursor-pointer" strokeLinecap="round" strokeLinejoin="round"
            style={i===index?{filter:'drop-shadow(0px 0px 5px #1bf5c0)'}:{}}
            fill={width?'none':color} stroke={width?color:i===index?'#19efbc':color} strokeWidth={width||2}><title>{name}</title></path>)}
        {id==='respiratory' && <>
          {Array.from({length:7},(_,i)=><path key={i} d={'M66 '+(24+10*i)+'h20'} stroke="#4e8a96" strokeWidth="3"/>)}
          <path d="M209 155L220 225L212 217M220 225L225 215M310 211L295 151L305 160M295 151L291 162" stroke="white" strokeWidth="2" fill="none"/>
          <text x="191" y="152" fill="white">O₂</text><text x="263" y="153" fill="white">CO₂</text>
        </>}
        {steps.map(([name,,,,x,y],i)=><g key={name} transform={'translate('+x+','+y+')'} className="cursor-pointer" onClick={()=>go(i)}>
          <circle r="13" fill={i===index?'#14e3c0':'#0a1a29'} stroke="white"/>
          <text textAnchor="middle" y="5" fontSize="14" fill={i===index?'#071621':'#fff'}>{i+1}</text>
        </g>)}
      </svg>
      <div className="space-y-4">
        <div className="flex flex-wrap gap-2">{steps.map(([name],i)=><button key={name} className={tab(index===i)} onClick={()=>go(i)}>{i+1}. {name}</button>)}</div>
        <p aria-live="polite" className="text-sm leading-relaxed text-ink-200">{steps[index][1]}</p>
        {controls}
      </div>
    </div>
    {id==='respiratory' && <div className="grid gap-3 rounded-xl border border-white/10 p-3 sm:grid-cols-2">
      <svg className="mx-auto w-full max-w-[245px]" viewBox="0 0 240 190" role="img" aria-label="Изменения грудной полости">
        <path d="M108 24Q39 20 30 80L25 163M132 24Q201 20 210 80L215 163" stroke="#93b1cd" strokeWidth="4" fill="none"/>
        <g style={{transformOrigin:'120px 34px',transform:inhale?'scale(1)':'scale(.87,.74)',transition:'transform .6s'}}>
          <path d="M110 45Q44 28 39 155L109 135ZM130 45Q196 28 201 155L131 135Z" fill="#ac627d"/>
          <path d={inhale?'M120 8V56L113 45M120 56L127 45':'M120 55V7L113 17M120 7L127 17'} stroke="#ffe091" strokeWidth="4" fill="none"/>
          <path d="M120 3V62L73 101M120 62L167 101" stroke="#5eaabf" strokeOpacity=".55" strokeWidth="10" fill="none"/>
        </g>
        <path d="M27 167Q120 97 213 167" style={{transformOrigin:'120px 167px',transform:inhale?'scaleY(.36)':'scaleY(1.55)',transition:'transform .6s'}} stroke="#ffc080" strokeWidth="8" fill="none"/>
      </svg>
      <div className="space-y-3">
        <div className="flex flex-wrap gap-2"><button className={tab(inhale)} onClick={()=>setInhale(true)}>Вдох</button><button className={tab(!inhale)} onClick={()=>setInhale(false)}>Выдох</button></div>
        <p className="text-sm text-ink-200">{inhale?'Диафрагма сокращается и уплощается, рёбра поднимаются. Объём грудной полости увеличивается, давление в альвеолах становится ниже атмосферного, и воздух входит в лёгкие.':'При спокойном выдохе диафрагма расслабляется, её купол поднимается, рёбра опускаются. Объём лёгких уменьшается, давление в альвеолах становится выше атмосферного, и воздух выходит.'}</p>
      </div>
    </div>}
    {id==='nephron' && <RenalTransfer/>}
    {id==='nephron' && <p className="text-sm text-ink-300">Слева показана почка в разрезе. Почечное тельце находится в корковом веществе. Красный путь обозначает сосуды, цветные канальцы ведут фильтрат. В конечной моче остаются вода, мочевина, избыток солей и другие продукты обмена.</p>}
    {id==='digestive' && <details><summary className="cursor-pointer text-aqua">Протоки и ворсинка кишечника</summary><div className="mt-2 flex flex-wrap items-center gap-4">
      <svg viewBox="0 0 140 170" width="130" aria-label="Ворсинка кишечника">
        <path d="M12 160L31 32Q70 -16 109 32L128 160" fill="#815364" stroke="#f2b088" strokeWidth="10"/>
        <path d="M36 160C52 -14 89 -14 104 160" fill="none" stroke="#fc6082" strokeWidth="7"/>
        <path d="M70 66V165" stroke="#79e1af" strokeWidth="15" strokeLinecap="round"/>
      </svg>
      <p className="min-w-[150px] flex-1 text-sm">На общей схеме зелёным показаны протоки печени и поджелудочной железы. Жёлчь образуется в печени и накапливается в жёлчном пузыре. На увеличенной ворсинке розовая петля обозначает кровеносные капилляры, зелёная трубочка — лимфатический капилляр.</p>
    </div></details>}
    {id==='reflex'? <div className="space-y-2"><p>Собери дугу от рецептора до мышцы</p>
      <div className="flex flex-wrap gap-2">{[3,0,4,2,1].map(i=><button key={i} className={button} disabled={sequence.includes(i)} onClick={()=>{
        setError(i!==sequence.length)
        if(i===sequence.length){setSequence([...sequence,i]);go(i)}
      }}>{steps[i][0]}</button>)}</div>
      <p aria-live="polite" className="text-aqua">{sequence.map(i=>steps[i][0]).join(' → ')} {error?'Попробуй другое звено.':sequence.length===5?'Верно!':''}</p>
      <button className={button} onClick={()=>{setSequence([]);setError(false);go(0)}}>Начать заново</button>
    </div>:<div className="space-y-2">
      <p>{question}</p>
      <div className="flex flex-wrap gap-2">{steps.map(([name],i)=><button key={i} className={tab(attempt===i)} onClick={()=>{setAttempt(i);go(i)}}>{name}</button>)}</div>
      {attempt>=0 && <p aria-live="polite" className="text-sm text-aqua">{attempt===answer?'Верно. ':'Пока нет. '}{steps[attempt][1]}</p>}
    </div>}
  </section>
}

type Point = [number, number, number]
const red='#ff647c', blue='#439cee', gold='#ffbf62', mint='#56e7c7'
function bead(position:Point, scale:Point, color:string, opacity=1){
  return <mesh position={position} scale={scale}>
    <sphereGeometry args={[1,32,24]}/>
    <meshStandardMaterial color={color} transparent={opacity<1} opacity={opacity} roughness={0.42}/>
  </mesh>
}
function tube(points:Point[], r:number, color:string){
  const curve = new THREE.CatmullRomCurve3(points.map(p=>new THREE.Vector3(...p)))
  return <mesh><tubeGeometry args={[curve,Math.max(10,points.length*6),r,10,false]}/><meshStandardMaterial color={color} roughness={0.35}/></mesh>
}
function part(id:string,name:string,info:string,node:ReactNode){ return {id,name,info,node:<group>{node}</group>} }
function heartParts(phase:number, cut:boolean) {
  const filling = phase===0 || phase===1
  const eject = phase===3
  const atrium = phase===1 ? 0.8 : 1
  const ventricle = eject ? .76 : phase===4 ? .84 : 1
  // Each ring lies in the anatomical section plane. The outer contour and
  // the four windows also define the holes in the exposed myocardium.
  type XY = [number,number]
  function outline(points:XY[]){
    return new THREE.CatmullRomCurve3(points.map(([x,y])=>new THREE.Vector3(x,y,0)),true)
      .getSpacedPoints(72).slice(0,-1).map(p=>new THREE.Vector2(p.x,p.y))
  }
  function shell(rings:THREE.Vector3[][],color:string){
    const count=rings[0].length
    const indices:number[]=[]
    for(let j=1;j<rings.length;j++) for(let i=0;i<count;i++){
      const a=(j-1)*count+i,b=(j-1)*count+(i+1)%count
      indices.push(a,b,b+count,a,b+count,a+count)
    }
    const geometry=new THREE.BufferGeometry().setFromPoints(rings.flat())
    geometry.setIndex(indices)
    geometry.computeVertexNormals()
    return <mesh geometry={geometry}><meshStandardMaterial color={color} side={THREE.DoubleSide} roughness={.47}/></mesh>
  }
  function bowl(ring:THREE.Vector2[],depth:number,z:number,color:string){
    const center=ring.reduce((a,v)=>a.add(v),new THREE.Vector2()).multiplyScalar(1/ring.length)
    const rings=Array.from({length:17},(_,i)=>{
      const angle=i*Math.PI/32
      return ring.map(v=>new THREE.Vector3(
        center.x+(v.x-center.x)*Math.cos(angle),
        center.y+(v.y-center.y)*Math.cos(angle),
        z+depth*Math.sin(angle)))
    })
    return shell(rings,color)
  }
  const body=outline([[-1.27,.41],[-1.18,.85],[-.74,1.08],[-.14,.96],[.55,1.07],[1.06,.91],
    [1.22,.35],[1.29,-.22],[1.25,-.94],[1.05,-1.64],[.78,-1.88],[.26,-1.67],
    [-.47,-1.24],[-1.02,-.71],[-1.21,-.13]])
  const section=new THREE.Shape(body)
  function chamber(profile:XY[],color:string,wall:number,scale:number){
    const contour=outline(profile)
    section.holes.push(new THREE.Path(contour))
    const center=contour.reduce((a,v)=>a.add(v),new THREE.Vector2()).multiplyScalar(1/contour.length)
    const inset=contour.map(v=>{
      const direction=v.clone().sub(center)
      const thickness=wall*(1+(1-scale)*1.8)
      return v.clone().addScaledVector(direction.normalize(),-thickness)
    })
    const rim=[0,.35,.8,1].map((t,k)=>contour.map((point,i)=>{
      const q=point.clone().lerp(inset[i],t)
      return new THREE.Vector3(q.x,q.y,[0,.022,.027,.006][k])
    }))
    return <group>
      {shell(rim,'#ea8680')}
      {bowl(inset,-.41*scale,.006,color)}
    </group>
  }
  const ra=chamber([[-1.12,.47],[-.92,.87],[-.54,.91],[-.32,.67],[-.36,.26],[-.53,.08],[-.88,.1]],'#3a83b8',.047,atrium)
  const la=chamber([[.29,.56],[.39,.86],[.77,.91],[1.04,.67],[.97,.25],[.84,.09],[.52,.09]],'#ca465f',.052,atrium)
  const rv=chamber([[-1.02,-.17],[-.83,-.05],[-.18,-.05],[-.09,-.27],[.05,-.83],[.32,-1.37],[-.19,-1.2],[-.79,-.68]],'#386ca0',.09,ventricle)
  const lv=chamber([[.09,-.24],[.19,-.05],[.96,-.05],[1.13,-.27],[1.1,-.94],[.83,-1.65],[.49,-1.33],[.2,-.72]],'#b63752',.165,ventricle)
  const muscle=<group>
    {bowl(body,-.92,0,'#943a4e')}
    {cut ? <mesh><shapeGeometry args={[section]}/><meshStandardMaterial color="#a84153" side={THREE.DoubleSide}/></mesh>
      : bowl(body,.77,0,'#b84551')}
  </group>
  function valve(x:number,y:number,open:boolean,leaflets:number,outflow=false){
    return <group position={[x,y,outflow?.30:.09]} scale={outflow?.86:1} rotation={[.38,0,0]}>
      <mesh rotation={[Math.PI/2,0,0]}><torusGeometry args={[.205,.024,10,28]}/><meshStandardMaterial color="#fff5d9"/></mesh>
      {Array.from({length:leaflets},(_,i)=><group key={i} rotation={[0,i*Math.PI*2/leaflets,0]}>
        <group position={[0,0,.18]} rotation={[open?(outflow?1.32:-1.32):0,0,0]}>{bead([0,0,-.105],[.155,.026,.124],open?mint:gold)}</group>
      </group>)}
    </group>
  }
  return [
    part('muscle','Миокард','Мышечная оболочка обеспечивает сокращение сердца. На открытом срезе видны полости с разной толщиной стенок.',muscle),
    part('cava','Полые вены','Верхняя и нижняя полые вены возвращают венозную кровь из большого круга.',<>
      {tube([[-1.1,1.8,-.21],[-1.1,1,-.19],[-.76,.5,0]],.18,blue)}
      {tube([[-1.22,-1.44,-.47],[-1.13,-.37,-.36],[-.77,.45,0]],.19,blue)}
    </>),
    part('ra','Правое предсердие','Принимает венозную кровь из полых вен. При сокращении направляет её в правый желудочек.',ra),
    part('tricuspid','Трёхстворчатый клапан','Препятствует возврату крови в правое предсердие при сокращении правого желудочка.',valve(-.64,.025,filling,3)),
    part('rv','Правый желудочек','Перекачивает венозную кровь в малый круг. Стенка тоньше, чем у левого желудочка.',rv),
    part('pulmonaryValve','Клапан лёгочного ствола','Полулунные створки закрываются, когда давление в желудочке становится ниже, чем в лёгочном стволе.',valve(-.23,-.05,eject,3,true)),
    part('pulmonaryArtery','Лёгочный ствол','Разделяется на две лёгочные артерии. Они несут венозную кровь в лёгкие.',<>
      {tube([[-.23,.0,.30],[-.18,.55,.63],[.2,1.11,.60],[1.37,1.12,-.03]],.16,blue)}
      {tube([[.17,1.11,.60],[-.54,1.14,-.32],[-1.5,1.13,-.57]],.135,blue)}
    </>),
    part('pv','Лёгочные вены','Возвращают обогащённую кислородом кровь из лёгких в левое предсердие.',
      <>{[-1,1].flatMap(side=>[.48,.79].map(y=><group key={side+'-'+y}>{tube([[side*1.58,y,-.74],[side*.81,y,-.77],[.57,.55,-.2]],.105,red)}</group>))}</>),
    part('la','Левое предсердие','Из левого предсердия артериальная кровь проходит в левый желудочек.',la),
    part('mitral','Митральный клапан','Две створки препятствуют обратному току крови из левого желудочка в левое предсердие.',valve(.7,.025,filling,2)),
    part('lv','Левый желудочек','Толстая мышечная стенка создаёт давление, достаточное для движения крови по большому кругу.',lv),
    part('aorticValve','Клапан аорты','Три полулунные створки препятствуют обратному току крови из аорты в левый желудочек.',valve(.27,-.05,eject,3,true)),
    part('aorta','Аорта','Артерия большого круга. Её эластичная стенка растягивается при выбросе крови.',<>
      {tube([[.27,.0,.30],[.24,.78,.25],[.13,1.51,-.12],[.71,1.75,-.28],[1.05,1.39,-.53],[1,-1.34,-.81]],.19,red)}
      {[.29,.52,.75].map(x=><group key={x}>{tube([[x,1.65,-.25],[x,1.9,-.25],[x+.05,2.15,-.26]],.07,red)}</group>)}
    </>),
    part('septum','Межжелудочковая перегородка','Мышечная перегородка разделяет желудочки, препятствуя смешению крови.',tube([[0,0,-.02],[.055,-.5,-.02],[.21,-.97,-.02],[.48,-1.49,-.02]],.078,'#d77179'))
  ]
}
const cycle = [
  ['Общая пауза','Кровь пассивно заполняет желудочки. Створчатые клапаны открыты, полулунные закрыты.'],
  ['Систола предсердий','Предсердия сокращаются и завершают наполнение желудочков.'],
  ['Напряжение желудочков','Створчатые клапаны закрываются. Давление в желудочках растёт при постоянном объёме. Все клапаны закрыты.'],
  ['Изгнание крови','Давление в желудочках превышает давление в артериях. Полулунные клапаны открываются.'],
  ['Расслабление желудочков','Полулунные клапаны закрываются. Все клапаны временно закрыты. Затем давление в желудочках падает ниже давления в предсердиях.']
]
function Heart(){
  const {index,go,controls}=usePlayer(4,3200)
  const [cut,setCut]=useState(true)
  const [rate,setRate]=useState(75)
  const [volume,setVolume]=useState(70)
  const parts=useMemo(()=>heartParts(index,cut),[index,cut])
  const filling=index<2, eject=index===3
  const flow=<svg viewBox="0 0 360 220" className="mx-auto w-full max-w-md" role="img" aria-label="Камеры, клапаны и движение крови">
    {[blue,red].map((c,i)=><g key={c} transform={'translate('+(i?259:101)+' 0)'}>
      <rect x="-47" y="19" width="94" height={index===1?46:60} rx="23" fill={c} opacity=".55"/>
      <rect x="-47" y="103" width="94" height={eject?62:86} rx="26" fill={c} opacity=".6" stroke="#e58891" strokeWidth={i?10:4}/>
      <text y="48" x="0" fill="white" textAnchor="middle">{i?'ЛП':'ПП'}</text>
      <text y="153" x="0" fill="white" textAnchor="middle">{i?'ЛЖ':'ПЖ'}</text>
      <path d="M0 55V134" fill="none" stroke={filling?mint:'none'} strokeDasharray="4 5" strokeWidth="3"/>
      {!filling && <path d="M-16 90H16" stroke={gold} strokeWidth="5"/>}
      <path d="M31 140H62V16" fill="none" stroke={c} strokeWidth="8"/>
      <path d={eject?'M52 88V108M72 88V108':'M49 98H75'} stroke={eject?mint:gold} strokeWidth="5"/>
      <path d="M56 20L62 10L68 20" stroke={c} strokeWidth="3" fill="none"/>
      {(filling||eject)&&<circle r="5" fill="white"><animateMotion key={index} path={filling?'M0 55V134':'M31 140H62V16'} dur="1.5s" repeatCount="indefinite"/></circle>}
      <text y="212" fill={c} textAnchor="middle" fontSize="13">{i?'В аорту':'К лёгким'}</text>
    </g>)}
  </svg>
  return <div className="space-y-4">
    <Viewer title="Сердце · камеры и сосуды" parts={parts} fallback={flow}/>
    <section className="glass space-y-3 p-4">
      <button className={tab(cut)} aria-pressed={cut} onClick={()=>setCut(!cut)}>{cut?'Показать внешнюю стенку':'Открыть камеры'}</button>
      <p className="text-sm text-ink-200">Полые вены → правое предсердие → трёхстворчатый клапан → правый желудочек → клапан лёгочного ствола → лёгочные артерии → лёгкие → лёгочные вены → левое предсердие → митральный клапан → левый желудочек → клапан аорты → аорта → органы тела → полые вены.</p>
      <div className="grid gap-4 lg:grid-cols-2">
        <div>{flow}<p className="text-xs text-ink-300">ПП и ЛП — правое и левое предсердия, ПЖ и ЛЖ — желудочки. Голубой цвет обозначает венозную кровь, красный — артериальную. Зелёные клапаны открыты, жёлтые закрыты.</p></div>
        <div className="space-y-3">
          <div className="flex flex-wrap gap-2">{cycle.map(([name],i)=><button key={name} className={tab(index===i)} onClick={()=>go(i)}>{name}</button>)}</div>
          <p aria-live="polite">{cycle[index][1]}</p>
          {controls}
          <p className="text-xs text-ink-300">Учебный показ замедлен. При 75 уд/мин систола предсердий длится около 0,1 с, систола желудочков — 0,3 с, общая пауза — 0,4 с.</p>
        </div>
      </div>
      <div className="grid gap-3 sm:grid-cols-2">
        <label>ЧСС · {rate} уд/мин<input type="range" className="block w-full accent-aqua" min="50" max="160" value={rate} onChange={e=>setRate(+e.target.value)}/></label>
        <label>Ударный объём · {volume} мл<input type="range" className="block w-full accent-aqua" min="40" max="110" value={volume} onChange={e=>setVolume(+e.target.value)}/></label>
      </div>
      <p className="text-aqua">Цикл · {(60/rate).toFixed(2)} с. Минутный объём · {rate} × {volume} мл = {(rate*volume/1000).toFixed(2)} л/мин.</p>
    </section>
  </div>
}

function neuronParts(index:number){
  const dendrites: ReactNode[]=[]
  function branch(start:Point,angle:number,length:number,depth:number,seed:number){
    const finish:Point=[start[0]+Math.cos(angle)*length,start[1]+Math.sin(angle)*length,start[2]+.36*Math.sin(seed)*length]
    const vector=new THREE.Vector3(...finish).sub(new THREE.Vector3(...start))
    const q=new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0,1,0),vector.clone().normalize())
    const r=.012+depth*.026
    dendrites.push(<mesh key={dendrites.length} position={new THREE.Vector3(...start).addScaledVector(vector,.5)} quaternion={q}>
      <cylinderGeometry args={[r*.65,r,vector.length()+.04,8]}/><meshStandardMaterial color="#d39469"/>
    </mesh>)
    if(depth>0) for(const sign of [-1,1]) branch(finish,angle+sign*(.35+.23*Math.sin(seed+sign)),length*(.73+.09*Math.cos(seed)),depth-1,seed*1.5+sign)
  }
  for(let i=0;i<9;i++)branch([-2.35,0,0],.65+.62*i,.99,3,i+1)
  const pos=[-1.42,-.49,.44,1.37,2.3,3.23]
  const axon=(x:number):Point=>[x,Math.sin(x*1.7)*.11,.05*Math.cos(x)]
  const soma = new THREE.SphereGeometry(.57,32,24)
  const attr=soma.getAttribute('position')
  for(let i=0;i<attr.count;i++){
    const x=attr.getX(i),y=attr.getY(i),z=attr.getZ(i)
    const f=1+.12*Math.sin(x*9+y*5)*Math.cos(z*6)
    attr.setXYZ(i,x*f,y*f,z*f*.85)
  }
  soma.computeVertexNormals()
  return [
    part('dendrites','Дендриты','Ветвящиеся отростки принимают сигналы других нейронов. Локальные изменения потенциала распространяются к телу клетки.',<>{dendrites}</>),
    part('soma','Тело нейрона','Сома содержит органоиды и участвует в интеграции сигналов. Показан мультиполярный мотонейрон.',<mesh position={[-2.35,0,0]} geometry={soma}><meshStandardMaterial color="#df905e" transparent opacity={.69}/></mesh>),
    part('nucleus','Ядро','Хранит генетическую информацию. В ядрышке формируются компоненты рибосом.',<>
      {bead([-2.35,.03,.2],[.29,.29,.29],'#583581')}{bead([-2.29,.06,.42],[.09,.09,.09],'#e180ac')}</>),
    part('hill','Аксонный холмик','Конусовидный переход тела клетки в аксон. За ним расположен начальный сегмент.',<mesh position={[-1.87,0,0]} rotation={[0,0,-Math.PI/2]}><cylinderGeometry args={[.086,.29,.52,24]}/><meshStandardMaterial color="#ea9552"/></mesh>),
    part('initial','Начальный сегмент','Высокая плотность потенциалзависимых натриевых каналов позволяет сформировать потенциал действия при достижении порога.',tube([[-1.66,0,0],[-1.51,-.05,0],axon(-1.42)],.073,gold)),
    part('axon','Аксон','Проводит возбуждение от начального сегмента к окончаниям аксона.',tube(Array.from({length:32},(_,i)=>axon(-1.42+i*.15)),.045,'#e98458')),
    part('myelin','Миелиновая оболочка','В периферическом нерве оболочку формируют шванновские клетки. Миелин уменьшает утечку тока через мембрану аксона.',<>
      {pos.slice(0,-1).map(x=><group key={x}>{tube([axon(x+.075),axon(x+.46),axon(x+.855)],.147,'#7bc4c6')}{bead([x+.46,axon(x+.46)[1]+.12,.02],[.105,.045,.075],'#4a7a91')}</group>)}
    </>),
    part('nodes','Перехваты Ранвье','Короткие участки без миелина. Потенциал действия возобновляется в каждом следующем перехвате.',<>{pos.map((x,i)=><group key={x}>{bead(axon(x),[.065,.067,.067],index===i?gold:'#fe9f88')}</group>)}</>),
    part('terminal','Нервно-мышечный синапс','Ацетилхолин выделяется из окончаний аксона и связывается с рецепторами мышечного волокна.',<>
      {[-2,-1,0,1,2].map(i=><group key={i}>
        {tube([axon(3.23),[3.45,i*.17,i*.06],[3.84,i*.3,0]],.037,'#c87654')}
        {bead([3.84,i*.3,0],[.08,.095,.085],index===6?gold:'#f39b6e')}
      </group>)}
      {tube([[4.21,-1,0],[4.21,0,0],[4.21,1,0]],.25,'#b35261')}
      {Array.from({length:12},(_,i)=><mesh key={i} rotation={[Math.PI/2,0,0]} position={[4.21,i*.16-.88,0]}><torusGeometry args={[.25,.012,8,24]}/><meshStandardMaterial color="#ec8794"/></mesh>)}
    </>),
    part('signal','Участок возбуждения','Светлая метка показывает, на каком участке сейчас возникает потенциал действия. Это условное обозначение, а не частица.',bead(index===6?[3.83,0,.07]:axon(pos[index]),[.16,.16,.16],'#ffed71'))
  ]
}
function Nerve(){
  const {index,go,controls}=usePlayer(6,900)
  const parts=useMemo(()=>neuronParts(index),[index])
  const [mode,setMode]=useState('synapse')
  const fallback=<svg viewBox="0 0 365 170" role="img" aria-label="Аксон мотонейрона">
    {Array.from({length:8},(_,i)=><path key={i} transform={'rotate('+(40+40*i)+' 62 84)'} d="M62 84H103L117 64M103 84L119 96" fill="none" stroke="#cc9865" strokeWidth="3"/>)}
    <circle cx="62" cy="84" r="21" fill="#e29d64"/><circle cx="62" cy="84" r="11" fill="#633489"/>
    <path d="M77 84H301L336 48M301 84H336M301 84L336 119" fill="none" stroke="#eda372" strokeWidth="5"/>
    {[0,1,2,3,4].map(i=><rect key={i} x={109+i*38} y="74" width="29" height="20" rx="6" fill="#7bc4c6"/>)}
    <path d="M347 18V147" stroke="#b35261" strokeWidth="16"/>
    <circle cx={104+index*38} cy="84" r="7" fill="#ffe779"/>
  </svg>
  return <div className="space-y-4">
    <Viewer title="Мотонейрон · скачкообразное проведение" parts={parts} fallback={fallback}/>
    <div className="glass space-y-3 p-4">
      <p aria-live="polite">{index===0?'Начальный сегмент. При достижении порога возникает потенциал действия.':index===6?'Окончания аксона. Возбуждение вызывает выделение ацетилхолина.':'Перехват '+index+'. Локальный ток под миелином вызывает деполяризацию следующего участка мембраны.'}</p>
      {controls}
      <input className="w-full accent-aqua" type="range" aria-label="Положение импульса" value={index} min={0} max={6} onChange={e=>go(+e.target.value)}/>
    </div>
    <div className="flex flex-wrap gap-2">{['synapse','reflex'].map(k=><button className={tab(mode===k)} key={k} onClick={()=>setMode(k)}>{lessons[k].title}</button>)}</div>
    <Diagram key={mode} id={mode}/>
  </div>
}

const systems:[string,string,string,string,number,number,number?][]=[
  ['skeleton','Скелет','Позвоночник защищает спинной мозг. Рёбра и грудина образуют грудную клетку. Длинные кости конечностей служат рычагами.','M120 61V211M73 85L120 73L167 85M76 88L57 148L37 212M164 88L183 148L203 212M96 211L92 293L87 377M144 211L148 293L153 377M89 201Q120 237 151 201',90,289,7],
  ['muscle','Скелетные мышцы','Скелетные мышцы прикрепляются к костям сухожилиями. При сгибании предплечья сокращается двуглавая мышца плеча, а трёхглавая расслабляется.','M72 90Q48 107 55 145Q76 129 72 90M168 90Q192 107 185 145Q164 129 168 90M89 216Q74 245 91 284Q113 249 103 216ZM151 216Q166 245 149 284Q127 249 137 216Z',65,115],
  ['nervous','Нервная система','Головной и спинной мозг составляют центральную нервную систему. Нервы соединяют её с органами.','M120 34V204M120 83L72 85L38 214M120 83L168 85L202 214M120 204L94 223L88 373M120 204L146 223L152 373',120,32,3],
  ['respiratory','Дыхательная система','Парные лёгкие расположены в грудной полости по обе стороны от средостения. Диафрагма отделяет её от брюшной полости.','M113 82Q85 86 88 143L113 135ZM127 82Q155 86 152 143L127 135Z',98,112],
  ['cardiac','Сердце','Между лёгкими, за грудиной, лежит сердце. Верхушка направлена вниз и влево относительно тела.','M117 111C98 108 116 133 135 141Q149 103 117 111Z',126,128],
  ['digestive','Пищеварительная система','Печень располагается преимущественно справа, желудок — слева. Петли тонкой кишки окружены отделами толстой кишки.','M89 149Q111 137 131 149L93 166ZM128 149Q161 139 146 166L122 164ZM96 169H144V202H96Z',117,185],
  ['nephron','Мочевыделительная система','Почки находятся по обе стороны от позвоночника за брюшиной. Из почек моча через мочеточники поступает в мочевой пузырь.','M102 150Q84 151 95 177Q106 181 106 169Q98 161 102 150M138 148Q156 149 145 175Q134 179 134 167Q142 159 138 148',144,159]
]
const palette=['#ffe4bf','#db6372','#af94fa','#6dc2e0',red,'#e49b55','#ea7088']
function Atlas(){
  const [index,set]=useState(4)
  const [id,name,description]=systems[index]
  return <div className="glass grid items-center gap-4 p-5 md:grid-cols-2">
    <svg viewBox="0 0 240 406" className="mx-auto max-h-[460px] w-full" role="img" aria-label="Расположение органов, вид спереди">
      <path fill="#193747" stroke="#437494" strokeWidth="2" d="M109 56L109 66L68 77L47 145L26 227L42 229L66 150L83 108L89 156L79 213L75 292L77 382L64 396H97L106 295L120 232L134 295L143 396H176L163 382L165 292L161 213L151 156L157 108L174 150L198 229L214 227L193 145L172 77L131 66V56Z"/>
      <ellipse cx="120" cy="34" rx="23" ry="29" fill="#244251" stroke="#6399ab"/>
      {systems.map(([,label,,d,x,y,width],i)=><g key={label} opacity={index===i?1:.25} className="cursor-pointer" onClick={()=>set(i)}>
        {i===0 && Array.from({length:7},(_,j)=><path key={j} d={'M120 '+(88+j*8)+'q-50 -8 -21 10M120 '+(88+j*8)+'q50 -8 21 10'} stroke="#ffe4bf" strokeWidth="3" fill="none"/>)}
        {i===2 && <ellipse cx="120" cy="28" rx="19" ry="16" fill={palette[i]}/>}
        {i===3 && <path d="M120 57V88L104 105M120 88L136 105" stroke={palette[i]} strokeWidth="5" fill="none"/>}
        {i===6 && <path d="M104 165L120 210L136 165" stroke={palette[i]} strokeWidth="3" fill="none"/>}
        <path d={d} stroke={palette[i]} fill={width?'none':palette[i]} strokeWidth={width||1}/>
        <circle cx={x} cy={y} r="6" fill={palette[i]} stroke="white"/>
      </g>)}
    </svg>
    <div className="space-y-4"><h3 className="text-xl font-semibold">Атлас · вид спереди</h3>
      <div className="flex flex-wrap gap-2">{systems.map(([key,label],i)=><button key={key} className={tab(index===i)} onClick={()=>set(i)}>{label}</button>)}</div>
      <h4 className="font-bold text-aqua">{name}</h4><p className="text-sm text-ink-200">{description}</p>
      {index>=2 && <a className="btn-aqua" href={'#/labs?lab='+id}>Перейти к модели</a>}
    </div>
  </div>
}

export default function Anatomy({id}:{id:string}){
  if(id==='anatomy')return <Atlas/>
  if(id==='cardiac')return <Heart/>
  if(id==='nervous')return <Nerve/>
  return lessons[id]?<Diagram key={id} id={id}/>:null
}

function RenalTransfer(){
 const [mode,pick]=useState(0)
 const rows=[
 ['Фильтрация','Из клубочка в капсулу','Давление продвигает воду и небольшие растворённые вещества через фильтрационный барьер. Клетки крови и большая часть белков остаются в сосуде.'],
 ['Реабсорбция','Из канальца в кровь','Глюкоза всасывается в проксимальном канальце. За растворёнными веществами по осмотическому градиенту следует вода.'],
 ['Секреция','Из крови в просвет канальца','Клетки канальца выделяют ионы H⁺ в просвет. Это помогает регулировать кислотно-щелочное равновесие.'],
 ['Конечная моча','По собирательной трубочке','Несколько нефронов отводят жидкость в общую трубочку. АДГ усиливает возврат воды. Моча поступает через сосочковые протоки в почечные чашечки.']
 ]
 return <div className="space-y-3 rounded-xl bg-ink-900 p-4">
 <h3>Кровь и фильтрат · увеличение</h3>
 <div className="lab-tabs">{rows.map(([label],i)=><button key={i} aria-pressed={i===mode} onClick={()=>pick(i)}>{label}</button>)}</div>
 <svg className="mx-auto w-full max-w-xl" viewBox="0 0 370 204" aria-label={rows[mode][1]}>
 <rect x="8" y="8" width="354" height="188" rx="18" fill="#061321"/>
 {mode===0?<g>
 <path d="M144 43C42 26 31 175 143 166Q196 162 230 135H346M141 65C75 49 67 148 143 143Q193 141 223 111H346" fill="#3f6b75" stroke="#8bebe2" strokeWidth="3"/>
 <path d="M348 42H171C109 40 96 95 133 108S193 99 177 79S121 79 125 104S167 137 188 99Q209 68 247 73H346" stroke="#e86d77" strokeWidth="10" fill="none"/>
 <path d="M313 35l-12 7 12 7M302 66l12 7-12 7M287 117l12 7-12 7" fill="none" stroke="white" strokeWidth="2"/>
 <path d="M134 115l-9 31 -5 -10m5 10 10 -6M175 120l4 19 -7 -7m7 7 5 -10" fill="none" stroke="#ffcb6a" strokeWidth="3"/>
 <g fill="white" fontSize="11"><text x="147" y="27">Приносящая артериола</text><text x="210" y="94">Выносящая артериола</text><text x="217" y="154">В каналец →</text><text x="24" y="185">Полость капсулы</text></g></g>:<g>
 <rect x="42" y="45" width="70" height="125" rx="22" fill="#9b3e57"/>
 <path d="M244 44V170M320 44V170" stroke="#5bb8c2" strokeWidth="14"/>
 <path d="M76 65V150l-7 -9m7 9 7 -9M282 65V150l-7 -9m7 9 7 -9" fill="none" stroke="white" strokeWidth="2"/>
 <path d={mode===2?'M81 103H279l-10 -6m10 6-10 6':mode===1?'M278 103H85l10 -6m-10 6 10 6':'M282 52V171l-7 -9m7 9 7 -9'} fill="none" stroke="#ffcc64" strokeWidth="4"/>
 <g fill="white" fontSize="13" textAnchor="middle"><text x="77" y="30">Капилляр</text><text x="282" y="30">{mode===3?'Трубочка':'Каналец'}</text><text x="174" y="83">{['','Глюкоза','H⁺','Моча'][mode]}</text></g>
 </g>}</svg>
 <strong className="text-aqua">{rows[mode][1]}</strong><p>{rows[mode][2]}</p>
 <details><summary>Сравнить состав в норме</summary>
 <p>Плазма — вода, соли, глюкоза, мочевина и белки. Первичная моча — сходные малые молекулы и следы белка. Конечная моча — вода, мочевина, избыток ионов и другие продукты обмена. Глюкоза в норме практически полностью реабсорбируется.</p></details>
 </div>
}
