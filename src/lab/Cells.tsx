import { useState } from 'react'

const stages: Record<string, [string,string][]> = {
  cell3d: [
    ['Животная','У животной клетки нет клеточной стенки. Мембрана отделяет цитоплазму от среды. Внутри видны ядро, митохондрии и мембранные цистерны.'],
    ['Растительная','В клетке листа крупная вакуоль оттесняет ядро и пластиды к стенке. За форму отвечают целлюлозная стенка и тургор.'],
    ['Бактериальная','Пример палочковидной бактерии. ДНК в нуклеоиде не окружена ядерной оболочкой. Белки синтезируются на рибосомах.'],
  ],
  organelle: [
    ['Митохондрия','Кристы образованы внутренней мембраной. На ней располагаются дыхательная цепь и АТФ-синтаза.'],
    ['Хлоропласт','Граны состоят из тилакоидов, соединённых ламеллами. В окружающей их строме идёт цикл Кальвина.'],
    ['Ядро','Поры в двойной оболочке обеспечивают обмен с цитоплазмой. В ядрышке собираются субъединицы рибосом.'],
    ['Аппарат Гольджи','Плоские мембранные цистерны модифицируют и сортируют вещества. От них отпочковываются пузырьки.'],
    ['Хромосома','После репликации каждая хромосома состоит из двух сестринских хроматид. Их удерживают вместе белки когезины.'],
  ],
  molecular: [
    ['ДНК','Две антипараллельные цепи образуют двойную спираль. А соединён с Т двумя водородными связями, Г с Ц тремя.'],
    ['РНК','В этом примере показан один фрагмент иРНК. В её состав входят рибоза и основания А, У, Г, Ц.'],
    ['Белок','Аминокислотные остатки образуют цепь. Водородные связи стабилизируют участки вторичной структуры, например α-спираль.'],
    ['Мембрана','Гидрофильные головки фосфолипидов обращены к воде, гидрофобные хвосты скрыты в толще бислоя.'],
  ],
  photosynthesis: [
    ['Поглощение света','Хлорофилл в фотосистемах поглощает свет. Энергия возбуждения передаётся к реакционному центру.'],
    ['Фотолиз воды','Фотосистема II получает электроны при окислении воды. Выделяется O₂, а протоны накапливаются в полости тилакоида.'],
    ['АТФ и НАДФ·Н','Перенос электронов поддерживает протонный градиент. Поток H⁺ через АТФ-синтазу обеспечивает синтез АТФ. После фотосистемы I восстанавливается НАДФ⁺.'],
    ['Цикл Кальвина','В строме CO₂ включается в органические молекулы. Энергия АТФ и восстановительная сила НАДФ·Н нужны для образования триозофосфатов.'],
  ],
  energy: [
    ['Гликолиз','В цитозоле из одной молекулы глюкозы образуются два пирувата. Чистый выход составляет 2 АТФ и 2 НАД·Н.'],
    ['Окисление пирувата','В матриксе два пирувата превращаются в два ацетил-КоА. Выделяются две молекулы CO₂, восстанавливаются две молекулы НАД⁺.'],
    ['Цикл Кребса','За два оборота на одну глюкозу образуются 4 CO₂, 6 НАД·Н, 2 ФАД·Н₂ и 2 ГТФ или АТФ.'],
    ['Дыхательная цепь','Электроны переносятся на кислород с образованием воды. Протоны накапливаются в межмембранном пространстве.'],
    ['Синтез АТФ','Возвращение протонов в матрикс через АТФ-синтазу приводит к образованию АТФ из АДФ и неорганического фосфата.'],
  ],
  protein: [
    ['Ген','Кодирующая цепь ДНК в нашем примере — 5′-АТГ ГЦТ ТЦА ТАА-3′. Вторая цепь служит матрицей для транскрипции.'],
    ['Транскрипция','РНК-полимераза читает матрицу в направлении 3′ → 5′ и синтезирует РНК 5′-АУГ ГЦУ УЦА УАА-3′.'],
    ['Инициация','Рибосома связывается с иРНК. Старт-кодону АУГ соответствует тРНК с метионином.'],
    ['Элонгация','Кодоны ГЦУ и УЦА задают присоединение аланина и серина. Рибосома движется к 3′-концу иРНК.'],
    ['Терминация','На стоп-кодоне УАА действует фактор терминации. Освобождается трипептид метионин — аланин — серин.'],
  ],
}
import type { ReactNode } from 'react'
import * as T from 'three'
import { useMemo, Children, isValidElement } from 'react'
import Viewer from './Viewer'

type P = [number,number,number]
const tau = Math.PI * 2
const {sin,cos,sqrt} = Math
const aqua='#32e2cc', blue='#45b4ff', pink='#fb779c', gold='#ffbd66', lilac='#b395ff', lime='#a2ed71'
const seq = <A,>(n:number,fn:(i:number)=>A) => Array.from({length:n},(_,i)=>fn(i))
function ball(center:P,size:P|number,color:string,alpha=1,key=0){
  return <mesh key={key} position={center} scale={size}>
    <sphereGeometry args={[1,24,16]}/>
    <meshStandardMaterial color={color} roughness={.36} transparent={alpha<1} opacity={alpha} depthWrite={alpha===1} />
  </mesh>
}
function Fiber({pts,r,c,loop=false}:{pts:P[],r:number,c:string,loop?:boolean}) {
  const curve=useMemo(()=>{
    const nodes=pts.map(p=>new T.Vector3(...p))
    if(pts.length===2)return new T.LineCurve3(nodes[0],nodes[1])
    return new T.CatmullRomCurve3(nodes,loop, 'catmullrom',pts.length===5&&pts[0][2]===pts[4][2]?0:.5)
  },[pts,loop])
  return <mesh><tubeGeometry args={[curve,Math.max(8,pts.length*3),r,8,loop]}/><meshStandardMaterial color={c} roughness={.42}/></mesh>
}
function rim(rx:number,ry:number,r:number,color:string,z=0) {
  return <Fiber pts={seq<P>(64,i=>[rx*cos(i*tau/64),ry*sin(i*tau/64),z])} r={r} c={color} loop/>
}
function shell(rx:number,ry:number,rz:number,c:string,alpha=.75) {
  return <mesh scale={[rx,ry,rz]} rotation={[0,Math.PI,0]}>
    <sphereGeometry args={[1,56,28,0,Math.PI]}/>
    <meshStandardMaterial color={c} transparent opacity={alpha} side={T.DoubleSide} depthWrite={false}/>
  </mesh>
}
function Matrix(){
  // Two long sides of one continuous inner membrane, bent into alternating folds.
  const points:P[]=[]
  for(const side of [1,-1]){
    for(let i=0;i<=200;i++){
      const x = side*(i/100-1), h=sqrt(Math.max(0,1-x*x))
      if(side===-1 && (i===0||i===200))continue
      const indent=Math.pow((1+cos(x*6*Math.PI+(side===1?0:Math.PI)))/2,3)
      points.push([x*2,side*h*(.80-1.08*indent),.02])
    }
  }
  const positions:number[]=[]
  const indices:number[]=[]
  points.forEach(([x,y],i)=>{
    const j=(2*i+2)%(points.length*2)
    positions.push(x,y,.03,x*.95,y*.82,-.29)
    indices.push(2*i,2*i+1,j,j,j+1,2*i+1)
  })
  return <group>
    <mesh><bufferGeometry onUpdate={g=>g.computeVertexNormals()}>
      <bufferAttribute attach="attributes-position" args={[new Float32Array(positions),3]}/>
      <bufferAttribute attach="index" args={[new Uint16Array(indices),1]}/>
    </bufferGeometry><meshStandardMaterial side={T.DoubleSide} color="#e66345"/></mesh>
    <Fiber pts={points} r={.032} c="#ffcc80" loop/>
  </group>
}
export function mtParts(){
  return [
    part('outer','Наружная мембрана','Через порины проходят небольшие молекулы. Между двумя мембранами накапливаются протоны.',<group>{shell(2.21,1,.9,'#bc4936')}{rim(2.21,1,.05,'#ff9d74')}</group>),
    part('fold','Внутренняя мембрана и кристы','Складки увеличивают рабочую поверхность дыхательной цепи. Перенос электронов создаёт градиент протонов.',<Matrix/>),
    part('matrix','Матрикс','Здесь ферменты окисляют пируват и проводят реакции цикла Кребса. Матрикс содержит собственные ДНК и рибосомы.',<group>{shell(2,.79,.64,'#de804c',.45)}<group position={[1.12,-.17,-.23]}>{rim(.19,.11,.018,aqua)}</group>{seq(16,i=>ball([1.53*cos(i*2.4),.4*sin(i*3.4),-.3],.029,lilac,1,i))}</group>),
  ]
}
export function cpParts(){
  return [
    part('outer','Двойная оболочка','Две мембраны разграничивают строму и цитоплазму. Внутренняя мембрана регулирует поступление веществ.',<group>{shell(2.32,1.18,1,'#27804b')}{rim(2.32,1.18,.046,lime)}{rim(2.19,1.07,.034,aqua)}</group>),
    part('grana','Граны и тилакоиды','Каждая грана состоит из стопки уплощённых тилакоидов. Их мембраны содержат фотосистемы и АТФ-синтазу.',<group rotation={[.25,0,0]}>{seq(5,i=><group key={i} position={[(i-2)*.76,0,.12*sin(i*3)]}>{seq(i===0||i===4?5:8,j=><mesh key={j} position={[0,(j-(i===0||i===4?2:3.5))*.143,0]}><cylinderGeometry args={[.327,.336,.115,36]}/><meshStandardMaterial color={j%2?'#64c549':'#96e868'}/></mesh>)}</group>)}</group>),
    part('lam','Ламеллы','Межгранные тилакоиды соединяют граны в общую мембранную систему.',<group rotation={[.25,0,0]}>{seq(3,i=>ball([0,(i-1)*.26,0],[1.63,.044,.17],'#35c997',1,i))}</group>),
    part('stroma','Строма','Здесь фиксируется CO₂ в цикле Кальвина. Продукты фотосинтеза могут откладываться в виде крахмала.',<group>{shell(2.17,1.02,.8,'#58bc5a',.43)}{ball([.8,.72,-.2],[.32,.13,.17],'#f5dc90')}<group position={[-.68,-.7,-.12]}>{rim(.3,.12,.018,aqua)}</group></group>),
  ]
}
function part(id:string,name:string,info:string,node:ReactNode){return {id,name,info,node}}
type Parts=ReturnType<typeof part>[]
function assembled(parts:Parts){return <group>{parts.map(p=><group key={p.id}>{p.node}</group>)}</group>}
export function Chloroplast(){return assembled(cpParts())}
export function Mitochondrion(){return assembled(mtParts())}

const bases='ATGCTTCGATCGACTAGCATG'
const complements:Record<string,string>={A:'T',T:'A',C:'G',G:'C'}
export const baseColors:Record<string,string>={A:gold,T:pink,G:lime,C:lilac,U:aqua}
function dnaParts(single=false){
  const n=single?13:bases.length
  const point=(i:number,dir:number):P=>[dir*.8*cos(i*tau/10.5),(i-(n-1)/2)*.228,-dir*.8*sin(i*tau/10.5)]
  const chains=(single?[1]:[1,-1]).map((dir,i)=>part('strand'+i,single?'Рибозофосфатная цепь':i?'Цепь 3′ → 5′':'Цепь 5′ → 3′',
    single?'Рибоза и остатки фосфорной кислоты образуют остов РНК.':'Золотой наконечник отмечает 3′-конец. Соседние нуклеотиды связаны фосфодиэфирными связями.',
    <group>
      <Fiber pts={seq(n,j=>point(j,dir))} r={.063} c={i?blue:aqua}/>
      {seq(n,j=>ball(point(j,dir),.094,i?'#83d8ff':'#a2ffee',1,j))}
      {ball(point(i?0:n-1,dir),.133,gold)}
    </group>))
  const rungs=part('bases',single?'Основания РНК':'Пары оснований',single?'В РНК вместо тимина встречается урацил.':'Аденин (жёлтый) соединяется с тимином (розовый), гуанин (зелёный) с цитозином (фиолетовый).',
    <group>{seq(n,i=><group key={i} rotation={[0,i*tau/10.5,0]} position={[0,point(i,1)[1],0]}>
      {ball([.45,0,0],[.32,.075,.1],baseColors[single?bases[i].replace('T','U'):bases[i]])}
      {!single&&ball([-.45,0,0],[.32,.075,.1],baseColors[complements[bases[i]]])}
    </group>)}</group>)
  if(single)return [...chains,rungs]
  return [...chains,rungs,part('bonds','Водородные связи','Пара А–Т удерживается двумя связями, Г–Ц тремя. При расхождении цепей разрываются водородные связи между основаниями.',
    <group>{seq(n,i=>{
      const k='AT'.includes(bases[i])?2:3
      return <group key={i} rotation={[0,i*tau/10.5,0]} position={[0,point(i,1)[1],0]}>
        {seq(k,j=>ball([0,0,(j-(k-1)/2)*.052],[.2,.013,.013],'#e7ffff',1,j))}
      </group>
    })}</group>)]
}
export function DnaModel(){return assembled(dnaParts())}
function nucleus(){
  return [
    part('shell','Ядерная оболочка','Две мембраны отделяют содержимое ядра от цитоплазмы. Наружная мембрана связана с ЭПС.',<group>{shell(1,1,1,blue)}{rim(1,1,.03,blue)}{rim(.93,.93,.023,aqua)}{ball([0,0,0],1,blue,.08)}</group>),
    part('pores','Ядерные поры','Белковые комплексы избирательно пропускают РНК и белки между ядром и цитоплазмой.',<group>{seq(22,i=><group key={i} rotation={[0,i*2.4,0]}><group rotation={[Math.asin((i-10.5)/11),0,0]}><mesh position={[0,0,.99]}><torusGeometry args={[.066,.021,8,18]}/><meshStandardMaterial color={aqua}/></mesh></group></group>)}</group>),
    part('chromatin','Хроматин','ДНК с белками образует хроматин. Перед делением он уплотняется в различимые хромосомы.',<Fiber c={lilac} r={.029} loop pts={seq(220,i=>{const a=tau*i/220;return [(.56+.2*sin(9*a))*cos(4*a),(.56+.2*sin(9*a))*sin(4*a),.4*sin(7*a)]})}/>),
    part('nucleolus','Ядрышко','Немембранная структура. Здесь синтезируется и обрабатывается большая часть рРНК, собираются субъединицы рибосом.',ball([-.09,.05,.19],.286,pink)),
  ]
}
function sacs(er=false){
  return [
    part('sacs',er?'Шероховатая ЭПС':'Цистерны Гольджи',er?'Рибосомы на цитоплазматической стороне синтезируют мембранные и секретируемые белки.':'Стопка изогнутых цистерн принимает, модифицирует и сортирует вещества из ЭПС.',
      <group>{seq(5,i=><group key={i} position={[i*.04-.1,i*.24-.5,0]} scale={[1,1,3.6]}><Fiber pts={seq(21,j=>{const u=(j-10)/10;return [u*(1.35-.045*i),.35*u*u,.04*sin(6*u+i)]})} r={.098} c={er?blue:helpColor(i)}/></group>)}</group>),
    part('exit',er?'Связанные рибосомы':'Секреторные пузырьки',er?'Полипептид поступает в полость ЭПС, где происходит его сворачивание.':'Везикулы доставляют груз к мембране, где он может выделиться путём экзоцитоза.',
      <group>{seq(er?35:9,i=>{
        const x=(i%7-3)*.32
        return er?ball([x,.24*Math.floor(i/7)-.39+.22*x*x,.21],.057,gold,1,i):
          ball([(i%2?1:-1)*(1.47+.19*sin(i)),.17*i-.55,.23*cos(i)],.075+.055*(1+sin(i*2)),gold,.85,i)
      })}</group>)
  ]
}
function helpColor(i:number){return ['#c869ae','#e778a1','#f38f80','#ffae78','#ffd28c'][i]}
function ribo(){
  return [
    part('large','Большая субъединица','Рибосомная РНК участвует в образовании пептидной связи.',<group>{ball([0,.34,0],[.82,.54,.54],lilac)}{ball([-.45,.53,.14],[.35,.42,.42],lilac)}</group>),
    part('small','Малая субъединица','Обеспечивает считывание кодонов иРНК.',ball([.03,-.42,0],[.75,.29,.49],blue)),
    part('rna','иРНК','Последовательность кодонов определяет порядок аминокислотных остатков.',<Fiber pts={[[-1.5,.02,.1],[0,-.16,.33],[1.45,-.28,0]]} c={gold} r={.05}/>),
  ]
}
function simple(kind:string){
  switch(kind){
    case 'Вакуоль':return [part('tonoplast','Тонопласт','Мембрана регулирует обмен веществ с цитоплазмой.',ball([0,0,0],[1.45,.86,.84],aqua,.31)),part('sap','Клеточный сок','Раствор солей, сахаров и других веществ участвует в поддержании тургора.',ball([0,0,0],[1.38,.8,.78],blue,.44))]
    case 'Лизосома':return [part('mem','Мембрана лизосомы','Изолирует гидролитические ферменты от цитоплазмы.',ball([0,0,0],.86,pink,.28)),part('enz','Ферменты','Гидролазы расщепляют молекулы в кислой среде.',<group>{seq(22,i=>ball([.47*cos(i*2.4),.41*sin(i),.35*sin(i*2.4)],.085,gold,1,i))}</group>)]
    default:return [part('cent','Девять триплетов','В стенке центриоли расположены девять триплетов микротрубочек. Центральной пары нет.',<group rotation={[.66,.25,0]}>{seq(9,i=><group key={i} rotation={[0,tau*i/9,0]}>{seq(3,j=><mesh key={j} position={[j*.143-.14,0,.77+j*.05]}><cylinderGeometry args={[.075,.075,2.1,16,1,true]}/><meshStandardMaterial side={T.DoubleSide} color={[gold,pink,lilac][j]}/></mesh>)}</group>)}</group>)]
  }
}
function placed(parts:Parts,at:P,k:number,a=0){
  return <group position={at} scale={k} rotation={[0,0,a]}>{assembled(parts)}</group>
}
function cells(i:number){
  const plant=i===1, bacterium=i===2
  const common=[
    part('mem','Плазматическая мембрана','Липидный бислой с белками контролирует поступление веществ и передачу сигналов.',<group>{plant?<mesh><boxGeometry args={[5.1,3.62,2.16]}/><meshStandardMaterial color={aqua} transparent opacity={.12} depthWrite={false}/></mesh>:ball([0,0,0],[2.58,bacterium?1:1.96,1.41],aqua,.14)}</group>),
  ]
  if(plant||bacterium)common.push(part('wall','Клеточная стенка',plant?'Целлюлозная стенка препятствует разрыву клетки при поступлении воды.':'У большинства бактерий в состав стенки входит муреин.',
    plant?<group><mesh><boxGeometry args={[5.22,3.8,2.32]}/><meshStandardMaterial color={lime} opacity={.09} transparent depthWrite={false}/></mesh>{[-1,1].map(z=><group key={z} position={[0,0,z*1.16]}><Fiber pts={[[-2.61,-1.9,0],[2.61,-1.9,0],[2.61,1.9,0],[-2.61,1.9,0],[-2.61,-1.9,0]]} c={lime} r={.059}/></group>)}{seq(4,j=><Fiber key={j} pts={[[j%2?2.61:-2.61,j>1?1.9:-1.9,-1.16],[j%2?2.61:-2.61,j>1?1.9:-1.9,1.16]]} c={lime} r={.06}/>)}</group>:ball([0,0,0],[2.66,1.09,1.5],lime,.12)))
  if(bacterium)return [...common,
    part('dna','Нуклеоид','Основная ДНК этой бактерии представлена кольцевой молекулой.',<Fiber loop pts={seq(160,j=>{const t=j*tau/160;return [1.39*cos(t)+.25*sin(14*t),.44*sin(5*t),.42*cos(9*t)]})} c={pink} r={.043}/>),
    part('rib','Рибосомы 70S','Синтезируют белок в цитоплазме.',<group>{seq(32,j=>ball([1.85*cos(j),.58*sin(j*2.4),.57*sin(j)],.069,gold,1,j))}</group>),
    part('tail','Жгутик','Поворот жгутика приводит бактерию в движение.',<Fiber pts={seq(40,j=>[2.51+.066*j,.27*sin(j*.32),.27*cos(j*.32)])} c={aqua} r={.042}/>)]
  return [...common,
    part('cyto','Цитоплазма','В цитозоле между органеллами идёт гликолиз. В зрелой клетке листа слой цитоплазмы оттеснён к стенке вакуолью.',plant?<group>{[-1,1].map(y=>ball([0,y*1.61,0],[2.38,.16,.88],blue,.18,y))}</group>:ball([0,0,0],[2.46,1.87,1.32],blue,.08)),
    part('free','Свободные рибосомы','В цитозоле рибосомы собирают полипептиды по матрице мРНК.',<group>{seq(13,j=>ball([plant?2.18*cos(j*.21):1.98*cos(j*.5),plant?1.52:1.44*sin(j*.5),.19*sin(j*31)],.038,gold,1,j))}</group>),
    part('ves','Транспортные везикулы','Пузырьки переносят белки между ЭПС и аппаратом Гольджи и к мембране для секреции.',<group>{seq(4,j=>ball([plant?2.19:1.31+j*.26,plant?-.9+j*.42:.08+j*.2,.26],.081,pink,.9,j))}</group>),
    part('n','Ядро','Хранит наследственную информацию. Здесь образуются молекулы РНК.',placed(nucleus(),plant?[-1.67,.12,.12]:[-.59,.15,0],plant?.56:.91)),
    part('m','Митохондрии','Преобразуют энергию органических соединений в энергию АТФ. Растения также осуществляют клеточное дыхание.',<group>{placed(mtParts(),plant?[1.88,1.36,0]:[1.38,.91,0],.26,.28)}{placed(mtParts(),[-1.7,-.87,0],.23,-.45)}</group>),
    part('er','ЭПС','Цистерны с рибосомами участвуют в синтезе и транспорте белков.',placed(sacs(true),plant?[-1.69,1.23,0]:[-.48,-1.16,.05],.45)),
    part('g','Аппарат Гольджи','Сортирует молекулы и отправляет их в пузырьках.',placed(sacs(),plant?[-.44,-1.37,0]:[1.22,-.33,.18],.46,.35)),
    ...(plant?[part('v','Центральная вакуоль','Клеточный сок создаёт осмотическое давление и поддерживает тургор.',placed(simple('Вакуоль'),[.42,.02,0],1.12)),
      part('cp','Хлоропласты','В клетках листа обеспечивают фотосинтез.',<group>{placed(cpParts(),[1.45,-1.36,0],.32)}{placed(cpParts(),[.1,1.39,0],.31)}{placed(cpParts(),[2.15,.1,0],.27,1.57)}</group>)]:
     [part('l','Лизосома','Внутриклеточное переваривание поступивших молекул и изношенных органелл.',placed(simple('Лизосома'),[-1.75,.78,0],.36)),
      part('c','Клеточный центр','Пара центриолей окружена материалом, организующим микротрубочки.',<group>{placed(simple('Центриоль'),[1.32,-1.17,0],.15)}{placed(simple('Центриоль'),[.86,-1.14,0],.15,1.57)}</group>)])]
}
function chromosomes(replicated:boolean,paired=false,cross=false):Parts{
  const out:Parts=[]
  for(let i=0;i<(paired?2:1);i++){
    const x=paired?(i===0?-.81:.81):0
    const color=i?pink:blue
    for(const d of replicated?[-1,1]:[1]){
      const a=replicated?d:0
      const swapped=cross&&(i===0?d===1:d===-1)
      out.push(part('chrom'+i+d,replicated?'Хроматида '+(i*2+(d===1?2:1)):'Одна хроматида',swapped?'Участок ниже точки обмена получен от несестринской хроматиды гомологичной хромосомы.':'Каждая хроматида содержит одну двухцепочечную молекулу ДНК в комплексе с белками.',
        <group position={[x,0,0]}>
          <Fiber pts={[[a*.44,1.31,.09],[a*.31,.92,-.07],[a*.147,.22,0],[a*.117,0,0],[a*.22,-.4,.03],[a*.4,-.93,0]]} c={color} r={.142}/>
          <Fiber pts={[[a*.4,-.93,0],[a*.47,-1.26,-.05],[a*.54,-1.72,0]]} c={swapped?i?blue:pink:color} r={.142}/>
          {ball([a*.44,1.31,.09],.142,color)}{ball([a*.54,-1.72,0],.142,swapped?i?blue:pink:color)}
        </group>))
    }
    out.push(part('cent'+i,'Центромера '+(i+1),'В этом участке собирается кинетохор, к которому прикрепляются микротрубочки веретена.',ball([x,0,0],[replicated?.244:.161,.136,.173],gold)))
  }
  return out
}
function molecules(k:number):Parts{
  if(k===6||k===7)return lipid(k===7)
  if(k===8)return aminoAcid()
  if(k===9)return [
    ...molecules(5).slice(0,2),
    part('adp','Два фосфатных остатка АДФ','После гидролиза АТФ в АДФ остаются два фосфатных остатка.',<group>{ball([.55,0,0],.31,gold)}{ball([1.23,0,0],.31,gold)}<Fiber pts={[[.55,0,0],[1.23,0,0]]} r={.085} c={pink}/></group>),
    part('free','Неорганический фосфат','Концевой фосфат отделяется в реакции с водой. Обратный процесс синтеза АТФ требует затрат энергии.',ball([2.33,.65,0],.31,gold))]
  if(k===10)return foldedProtein()
  if(k<2)return dnaParts(k===1)
  if(k===2)return [
    part('helix','α-спираль','Водородные связи возникают между группами пептидного остова.',<Fiber pts={seq(122,i=>[.58*cos(i*.27),.03*i-1.82,-.58*sin(i*.27)])} c={lilac} r={.098}/>),
    part('rad','Радикалы','Боковые группы аминокислотных остатков обращены наружу.',<group>{seq(19,i=>ball([.8*cos(i*1.745),i*.195-1.82,-.8*sin(i*1.745)],.17,[pink,gold,aqua][i%3],1,i))}</group>)]
  if(k===3)return [
    part('heads','Полярные головки','Обращены к водной среде с двух сторон мембраны.',<group>{seq(60,i=>ball([(i%10-4.5)*.39,i<30?1:-1,(Math.floor(i/10)%3-1)*.39],.18,aqua,1,i))}</group>),
    part('tails','Неполярные хвосты','Углеводородные цепи образуют гидрофобный слой.',<group>{seq(60,i=><group key={i} position={[(i%10-4.5)*.39,0,(Math.floor(i/10)%3-1)*.39]} scale={[1,i<30?1:-1,1]}>{[-1,1].map(d=><Fiber key={d} pts={[[d*.081,.9,0],[d*.081,.54,0],[d*.081,.11,.12]]} r={.055} c={gold}/>)}</group>)}</group>)]
  if(k===4)return [
    part('trna','тРНК','Учебная схема вторичной структуры. В пространстве тРНК имеет L-образную форму.',<Fiber pts={[[-.15,1.55,0],[-.15,.46,0],[-.77,.57,0],[-1.38,.72,0],[-1.53,.19,0],[-.85,.07,0],[-.19,.11,0],[-.17,-.79,0],[-.42,-1.27,0],[0,-1.59,0],[.42,-1.27,0],[.17,-.79,0],[.19,.11,0],[.85,.07,0],[1.53,.19,0],[1.38,.72,0],[.77,.57,0],[.15,.46,0],[.15,1.79,0]]} c={aqua} r={.074}/>),
    part('triplet','Антикодон','Три нуклеотида взаимодействуют с комплементарным кодоном иРНК.',<group>{seq(3,i=>ball([(i-1)*.27,-1.59+.089*Math.abs(i-1),0],.129,pink,1,i))}</group>),
    part('aa','Аминокислота','Фермент присоединяет соответствующую аминокислоту к 3′-концу тРНК.',ball([.15,1.94,0],.205,gold))]
  const ring=(n:number,x:number,r:number,c:string)=><group>{seq(n,i=><group key={i}>{ball([x+r*cos(i*tau/n),r*sin(i*tau/n),0],.09,c)}<Fiber pts={[[x+r*cos(i*tau/n),r*sin(i*tau/n),0],[x+r*cos((i+1)*tau/n),r*sin((i+1)*tau/n),0]]} c={c} r={.05}/></group>)}</group>
  return [
    part('aden','Аденин','Азотистое основание пуринового ряда. Два кольца показаны условно.',<group>{ring(6,-1.91,.45,lilac)}{ring(5,-1.26,.37,lilac)}</group>),
    part('sugar','Рибоза','Пятиуглеродный сахар вместе с аденином образует аденозин.',<group>{ring(5,-.45,.52,aqua)}<Fiber pts={[[.05,0,0],[.46,0,0]]} c={aqua} r={.075}/></group>),
    part('phos','Три остатка фосфорной кислоты','При гидролизе АТФ до АДФ и фосфата высвобождается энергия. Упрощённая схема показывает группы, а не все атомы.',<group>{seq(3,i=>ball([.55+.68*i,0,0],.31,gold,1,i))}<Fiber pts={[[.55,0,0],[1.91,0,0]]} r={.085} c={pink}/></group>)]
}
stages.molecular.push(['тРНК','Антикодон определяет, какому кодону иРНК соответствует тРНК. Аминокислота присоединяется на другом конце.'],['АТФ','Аденин, рибоза и три фосфатных остатка. Схема показывает группы молекулы.'])
stages.organelle.push(['Шероховатая ЭПС','Мембранные мешочки с рибосомами.'],['Рибосома','Две субъединицы соединяются на иРНК.'],['Лизосома','Одномембранный пузырёк с гидролитическими ферментами.'],['Вакуоль','В зрелой растительной клетке может занимать большую часть объёма.'],['Центриоль','Девять триплетов микротрубочек устроены по схеме 9 × 3 + 0.'])
stages.division=[['До репликации','Одна хромосома содержит одну молекулу ДНК. Для всей диплоидной клетки в G₁ характерно 2n2c.'],['После репликации','Теперь в хромосоме две хроматиды. Число хромосом прежнее, ДНК удвоилась до 2n4c.'],['Конъюгация','В профазе I мейоза гомологичные хромосомы сближаются и формируют бивалент из четырёх хроматид.'],['Кроссинговер','Результат одного обмена между несестринскими хроматидами. Две хроматиды рекомбинантны. Число хромосом и количество ДНК не изменились.']]
stages.division.push(
  ['Анафаза I','Каждый полюс получает одну двуххроматидную хромосому из пары. Центромеры не делятся. В клетке пока 2n4c, у каждого полюса n2c.'],
  ['Анафаза II','Показана одна из двух клеток после мейоза I. Сестринские хроматиды стали самостоятельными хромосомами. К каждому полюсу направляется набор nc.'],
  ['Анафаза митоза','Пример с исходным 2n = 2. Сестринские хроматиды обеих хромосом разделились. В одной клетке временно 4n4c, у каждого полюса 2n2c.']
)
function anaphase(k:number):Parts {
  const second=k===5, first=k===4
  const out:Parts=[part('envelope','Контур клетки','Модель показывает одну клетку перед цитокинезом.',ball([0,0,0],[3.48,1.82,1.24],aqua,.087))]
  for(const side of [-1,1]){
    const x=side*1.77
    const strands=first?[-1,1]:second?[0]:[-1,1]
    const name=first?'Двуххроматидная хромосома':second?'Дочерняя хромосома':'Две дочерние хромосомы'
    out.push(part('side'+side,name+(side===1?' справа':' слева'),
      first?'Гомологи разделились, а сестринские хроматиды всё ещё соединены.':'Центромеры разделились. Теперь в каждой дочерней хромосоме одна молекула ДНК.',
      <group position={[x,0,0]}>{strands.map((j,i)=>{
        const color=first?(side===1?pink:blue):second?blue:(j===1?pink:blue)
        const y=first?0:j*.69
        const yEnd=first?1.06:.52
        const armX=first?j*.39:-side*.52
        const exchange=first?j===-side:second&&side===1
        return <group key={i} position={[0,y,0]}>
          <Fiber pts={[[armX,yEnd,0],[first?j*.09:0,0,0],[armX*.57,-yEnd*.64,0]]} c={color} r={.105}/>
          <Fiber pts={[[armX*.57,-yEnd*.64,0],[armX,-yEnd,0]]} c={exchange?(color===blue?pink:blue):color} r={.105}/>
          {(!first||i===0)&&ball([0,0,0],.166,gold)}
        </group>
      })}</group>))
  }
  out.push(part('spindle','Веретено деления','Кинетохорные микротрубочки обеспечивают расхождение хромосом к полюсам.',
    <group>{[-1,1].map(side=><group key={side}>
      {ball([side*3.13,0,0],.12,aqua)}
      {(k===6?[-.69,.69]:[0]).map(y=><Fiber key={y} c={aqua} r={.026} pts={[[side*3.13,0,0],[side*2.5,y*.74,.06],[side*1.77,y,0]]}/>)}
    </group>)}</group>))
  return out
}
function model(id:string,k:number):Parts{
  switch(id){
    case 'division':return k>=4?anaphase(k):chromosomes(k>0,k>1,k===3)
    case 'cell3d':return cells(k)
    case 'molecular':return molecules(k)
    case 'organelle':return k===10?smoothER():[mtParts,cpParts,nucleus,()=>sacs(),()=>chromosomes(true),()=>sacs(true),ribo][k]?.()??simple(stages.organelle[k][0])
    default:return mtParts()
  }
}
// Orthographic drawing uses the same transforms, paths and dimensions as the 3D scene.
export function Diagram({parts,active}:{parts:Parts,active:string}){
  const scene=useMemo(()=>{
    const drawing:{depth:number,shape:ReactNode}[]=[]
    const box=new T.Box2()
    function visit(node:ReactNode,parent:T.Matrix4,id:string){
      Children.forEach(node,item=>{
        if(!isValidElement(item))return
        if(item.type===Matrix){visit(Matrix(),parent,id);return}
        const props=item.props
        const local=new T.Matrix4().compose(
          new T.Vector3(...(props.position||[0,0,0])),
          new T.Quaternion().setFromEuler(new T.Euler(...(props.rotation||[0,0,0]))),
          typeof props.scale==='number'?new T.Vector3().setScalar(props.scale):new T.Vector3(...(props.scale||[1,1,1])))
        const mat=parent.clone().multiply(local)
        if(item.type==='group'){ visit(props.children,mat,id); return }
        const point=(v:P)=>new T.Vector3(...v).applyMatrix4(mat)
        const pos=point([0,0,0])
        const key=drawing.length
        const weight=id===active?1:.73
        if(item.type===Fiber){
          const path=(props.pts as P[]).map(point)
          const width=2*props.r*mat.getMaxScaleOnAxis()
          path.forEach(p=>box.expandByPoint(new T.Vector2(p.x,-p.y)))
          drawing.push({depth:pos.z,shape:<path key={key} d={'M'+path.map(p=>p.x+','+(-p.y)).join(' L')+(props.loop?' Z':'')} fill="none" stroke={props.c} strokeWidth={width} strokeLinecap="round" strokeLinejoin="round" opacity={weight}/>})
        }else if(item.type==='mesh'){
          const [geom,material]=Children.toArray(props.children)
          if(!isValidElement(geom)||!isValidElement(material)||geom.type==='bufferGeometry')return
          const [r,h,l]=geom.props.args
          const scale=geom.type==='cylinderGeometry'?[r,l/2,r]:geom.type==='boxGeometry'?[r/2,h/2,l/2]:[r,r,r]
          const e=mat.elements
          const rx=Math.hypot(e[0]*scale[0],e[4]*scale[1],e[8]*scale[2])
          const ry=Math.hypot(e[1]*scale[0],e[5]*scale[1],e[9]*scale[2])
          box.expandByPoint(new T.Vector2(pos.x-rx,-pos.y-ry))
          box.expandByPoint(new T.Vector2(pos.x+rx,-pos.y+ry))
          const hollow=geom.type==='torusGeometry'
          const half=geom.type==='sphereGeometry'&&geom.props.args.length>3
          drawing.push({depth:pos.z-(half?10:0),shape:<ellipse key={key} cx={pos.x} cy={-pos.y} rx={rx} ry={ry} fill={hollow?'none':material.props.color} stroke={material.props.color} strokeWidth={hollow?.023:.009} opacity={(material.props.opacity??1)*weight}/>})
        }
      })
    }
    parts.forEach(p=>visit(p.node,new T.Matrix4().makeRotationX(.14),p.id))
    box.expandByScalar(.22)
    return {bounds:[box.min.x,box.min.y,box.max.x-box.min.x,box.max.y-box.min.y].join(' '),nodes:drawing.sort((a,b)=>a.depth-b.depth).map(row=>row.shape)}
  },[parts,active])
  return <svg viewBox={scene.bounds} aria-label="Проекция модели" width="100%" style={{maxHeight:370}}>{scene.nodes}</svg>
}
const secretion=[
  ['n','С ядра начинается передача информации. По матрице ДНК синтезируется РНК. Зрелая иРНК выходит через пору.'],
  ['er','Рибосома на шероховатой ЭПС синтезирует белок. Он поступает в цистерну ЭПС, затем транспортный пузырёк доставляет его к аппарату Гольджи.'],
  ['g','Белок модифицируется и сортируется. Секреторный пузырёк отпочковывается и перемещается к мембране.'],
  ['ves','Везикула доставляет секреторный белок к плазматической мембране.'],
  ['mem','Пузырёк сливается с плазматической мембраной. Белок высвобождается наружу при экзоцитозе.'],
]
export default function Cells({id,initial=0}:{id:string,initial?:number}){
  const [k,setK]=useState(initial)
  const [compare,toggle]=useState(false)
  const [pair,setPair]=useState('А–Т')
  const [active,setActive]=useState('')
  const [step,setStep]=useState(-1)
  const page=stages[id]
  const index=page[k]?k:0
  const parts=useMemo(()=>model(id,index),[id,index])
  const [name,caption]=page[index]
  return <section className="space-y-4">
    <div className="flex flex-wrap gap-2">{page.map(([label],i)=><button key={label} aria-pressed={i===index} className={'rounded-xl border px-3 py-2 text-sm '+(i===index?'border-aqua bg-aqua/10 text-aqua':'border-ink-700 text-ink-200')} onClick={()=>{setK(i);setActive('');setStep(-1)}}>{label}</button>)}</div>
    <p className="text-sm leading-relaxed text-ink-200">{caption}</p>
    {id==='cell3d'&&<><button className="rounded-xl border border-aqua px-3 py-2 text-sm text-aqua" aria-expanded={compare} onClick={()=>toggle(!compare)}>{compare?'Скрыть сравнение':'Сравнить клетки'}</button>{compare&&<CellComparison/>}</>}
    {id==='molecular'&&index===0&&<div className="rounded-xl border border-ink-700 p-3">
      <div className="flex flex-wrap items-center gap-3"><span>Пара оснований</span>
        {['А–Т','Г–Ц'].map(label=><button key={label} aria-pressed={label===pair} className={'rounded-lg px-4 py-2 '+(label===pair?'bg-aqua text-ink-950':'bg-ink-800')} onClick={()=>{setPair(label);setActive('bonds')}}>{label}</button>)}
      </div>
      {comparePair(pair)}
      <p role="status" className="text-sm text-ink-200">{pair==='А–Т'?'Аденин и тимин образуют 2 водородные связи.':'Гуанин и цитозин образуют 3 водородные связи.'}</p>
    </div>}
    {id==='cell3d'&&index===0&&<div className="rounded-xl border border-ink-700 p-3">
      <p className="mb-2 text-sm font-semibold">Путь секретируемого белка</p>
      <div className="flex flex-wrap gap-2">{secretion.map(([key],i)=><button key={key} className={'rounded-lg px-3 py-2 text-sm '+(step===i?'bg-aqua text-ink-950':'bg-ink-800')} onClick={()=>{setActive(key);setStep(i)}}>{i+1}. {parts.find(p=>p.id===key)?.name}</button>)}</div>
      {step>=0&&<p className="mt-3 text-sm text-ink-200" role="status">{secretion[step][1]}</p>}
    </div>}
    {id==='cell3d'&&index!==2&&<div className="lab-tabs"><a className="text-aqua" href={'#/labs?lab=organelle&object='+(({n:2,m:0,cp:1,g:3,v:8,er:5,l:7,free:6,c:9} as Record<string,number>)[active]??0)}>Открыть атлас органелл ↗</a></div>}
    {id==='division'&&<a className="text-aqua" href="#/labs?lab=molecular">Увеличение · от хромосомы к спирали ДНК ↗</a>}
    <Viewer key={id+index} title={name} parts={parts} fallback={<Diagram parts={parts} active={active||parts[0].id}/>} active={active||parts[0].id} onSelect={key=>{setActive(key);setStep(-1)}}/>
  </section>
}

stages.organelle.push(['Гладкая ЭПС','Сеть мембранных трубочек без прикреплённых рибосом. Среди её функций — синтез липидов и депонирование ионов кальция.'])
stages.molecular.push(
  ['Триацилглицерол','Три остатка жирных кислот соединены с глицерином сложноэфирными связями. Такие молекулы запасаются в жировых каплях.'],
  ['Фосфолипид','В этом глицерофосфолипиде две жирные кислоты и полярная головка. В воде такие молекулы способны образовывать бислой.'],
  ['Аминокислота','Групповая схема α-аминокислоты в цвиттер-ионной форме. Боковая группа R определяет свойства радикала.'],
  ['Гидролиз АТФ','АТФ + H₂O → АДФ + неорганический фосфат. Показаны продукты гидролиза. Уменьшение свободной энергии реакции позволяет клетке выполнять работу.'],
  ['Свёрнутый белок','Схема одной полипептидной цепи в составе компактной глобулы. Её пространственная укладка определяет функцию белка.']
)
function smoothER():Parts{
  const tube=(i:number,j:number):P=>[(j-6)*.26,(i-2)*.42+.13*sin(.8*j+i),.24*cos(j*.7-i)]
  return [
    part('tubules','Мембранные трубочки','В мембранах работают ферменты синтеза фосфолипидов. Гладкая ЭПС связана с шероховатой.',<group>
      {seq(5,i=><Fiber key={i} r={.097} c={blue} pts={seq(13,j=>tube(i,j))}/>)}
      {seq(16,i=>{
        const level=i%4, x=1+Math.floor(i/4)*3+level%2
        return <Fiber key={i} r={.084} c={blue} pts={[tube(level,x),tube(level+1,x+1)]}/>
      })}
    </group>),
    part('ca','Ионы Ca²⁺','В мышцах специализированная гладкая ЭПС накапливает кальций и высвобождает его при возбуждении. Условные метки показывают расположение ионов.',<group>{seq(13,i=>ball(tube(i%5,i),.107,gold,1,i))}</group>)
  ]
}
function lipid(phospho:boolean):Parts{
  const p:Parts=[
    part('glycerol','Остаток глицерина','Остов соединяет компоненты липида. В триацилглицероле все три гидроксильные группы глицерина вступили в реакцию с жирными кислотами.',
      <group><Fiber pts={[[-.55,.81,0],[.55,.81,0]]} r={.097} c={lilac}/>{seq(3,i=>ball([(i-1)*.55,.81,0],.156,lilac,1,i))}</group>)]
  for(let i=0;i<(phospho?2:3);i++){
    const x=(i-1)*.55
    const kink=i===(phospho?1:2)
    p.push(part('fat'+i,'Остаток жирной кислоты '+(i+1),kink?'Цис-двойная связь приводит к изгибу углеводородной цепи.':'Насыщенная углеводородная цепь не содержит двойных связей между атомами углерода.',
      <group>
        <Fiber pts={[[x,.78,0],[x,.43,0]]} r={.06} c={pink}/>
        {ball([x,.5,0],.115,pink)}
        <Fiber pts={seq(13,j=>[x+.07*(j%2)+(kink?.16*Math.max(0,j-6):0),.42-j*.155,.048*(j%2)])} r={.073} c={gold}/>
      </group>))
  }
  if(phospho)p.push(part('head','Полярная головка','Содержит остаток фосфорной кислоты и полярную группу, например холин. В мембране головка контактирует с водой.',<group>
    <Fiber pts={[[.55,.8,0],[.55,1.23,0],[.08,1.57,0]]} r={.098} c={aqua}/>
    {ball([.55,1.21,0],.24,aqua)}{ball([.08,1.57,0],.292,blue)}
  </group>))
  return p
}
function aminoAcid():Parts{
  const group=(pos:P,c:string,scale:number)=><group><Fiber pts={[[0,0,0],pos]} r={.055} c={c}/>{ball(pos,scale,c)}</group>
  return [
    part('center','α-Углерод','Центральный атом углерода образует четыре ковалентные связи.',ball([0,0,0],.236,'#93a3c6')),
    part('amino','Группа –NH₃⁺','Протонированная аминогруппа несёт положительный заряд.',group([-.91,-.27,.21],blue,.34)),
    part('carboxyl','Группа –COO⁻','Карбоксильная группа после отдачи протона несёт отрицательный заряд.',group([.87,-.34,.32],pink,.356)),
    part('radical','Радикал R','У аланина R равен –CH₃, у глицина — H.',group([.07,.94,.16],gold,.28)),
    part('h','Водород','К α-углероду присоединён атом водорода.',group([-.03,-.34,-.91],'#eeeefe',.15)),
  ]
}
function foldedProtein():Parts{
  const chain=seq<P>(92,i=>{
    const a=i*tau/92, b=a*5.23
    return [(1+.42*cos(b))*cos(a)+.08*sin(i*2),(1+.42*cos(b))*sin(a),.68*sin(b)+.12*cos(i*1.6)]
  })
  return [
    part('backbone','Полипептидный остов','Аминокислотные остатки связаны пептидными связями. При сворачивании порядок остатков сохраняется.',<Fiber pts={chain} r={.092} c={lilac}/>),
    part('core','Гидрофобное ядро','У многих растворимых белков неполярные боковые группы направлены внутрь глобулы.',<group>{chain.map(([x,y,z],i)=>i%2===0?ball([x*.73,y*.73,z*.72],.143,gold,1,i):null)}</group>),
    part('surface','Поверхность глобулы','Многие полярные боковые группы находятся на поверхности и взаимодействуют с водой.',<group>{chain.map(([x,y,z],i)=>i%3===1?ball([x*1.11,y*1.11,z*1.12],.126,aqua,1,i):null)}</group>),
  ]
}
function comparePair(pair:string){
  const at=pair==='А–Т'
  const count=at?2:3
  return <svg viewBox="0 0 340 88" width="100%" style={{maxWidth:460}} aria-label={pair+' — '+count+' водородные связи'}>
    {seq(count,i=><line key={i} x1="82" x2="258" y1={44+(i-(count-1)/2)*15} y2={44+(i-(count-1)/2)*15} stroke="#c2d8eb" strokeWidth="2" strokeDasharray="7 5"/>)}
    {[0,1].map(i=><g key={i} transform={'translate('+(i?276:64)+' 44)'}><circle r="28" fill={i?at?pink:lilac:at?gold:lime}/><text textAnchor="middle" y="8" fontWeight="bold" fontSize="24" fill="#071321">{pair[2*i]}</text></g>)}
  </svg>
}
function CellComparison(){
  const models=useMemo(()=>[cells(0),cells(1)],[])
  return <div className="space-y-3 rounded-xl border border-ink-700 p-3 text-sm">
    <p>У обеих клеток есть мембрана, цитоплазма, ядро, митохондрии, рибосомы, ЭПС и аппарат Гольджи.</p>
    <div className="grid grid-cols-2 gap-3">{models.map((parts,i)=><div key={i} className="min-w-0">
      <h3 className="font-semibold text-aqua">{i?'Растительная':'Животная'}</h3>
      <Diagram parts={parts} active={i?'cp':'c'}/>
      <p>{i?'Клетка листа имеет стенку из целлюлозы, хлоропласты и крупную центральную вакуоль.':'Нет клеточной стенки и пластид. На модели видны лизосома и клеточный центр с центриолями.'}</p>
    </div>)}</div>
  </div>
}
