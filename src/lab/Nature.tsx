import { useState, useEffect, type ReactNode } from 'react'

const mint = '#76F5DC', blue = '#55C9FF', gold = '#ffbd69', pink = '#ff8098', ink = '#102438'
const seq = (n:number) => Array.from({length:n}, (_,i)=>i)
const pct = (v:number) => (v*100).toLocaleString('ru-RU',{maximumFractionDigits:2})+'%'
function Tabs({items,i,on}:{items:string[],i:number,on:(i:number)=>void}) {
  return <div className="flex flex-wrap gap-2">{items.map((t,j)=><button key={j} aria-pressed={j===i} onClick={()=>on(j)} className={'rounded-xl border px-3 py-2 text-sm transition '+(j===i?'bg-aqua/15 text-aqua-light border-aqua/70':'border-slate-600/60 text-slate-300 hover:border-sky')}>{t}</button>)}</div>
}
function Slider({title,n,min=0,max=100,on,unit=''}:{title:string,n:number,min?:number,max?:number,on:(v:number)=>void,unit?:string}){
  return <label className="block text-sm text-slate-300">{title} <b className="float-right text-aqua-light">{n}{unit}</b><input className="block w-full accent-teal-400" type="range" value={n} min={min} max={max} onChange={e=>on(+e.target.value)}/></label>
}
function Panel({children}:{children:ReactNode}){
  return <div className="space-y-3 rounded-2xl border border-sky/20 bg-ink-alt/70 p-4 text-sm leading-relaxed text-slate-200">{children}</div>
}
function Quiz({q,opts,ok,why}:{q:string,opts:string[],ok:number,why:string}){
  const [a,set]=useState(-1)
  return <Panel><p className="text-xs font-medium uppercase tracking-widest text-sky">Самопроверка</p><b className="block">{q}</b><Tabs items={opts} i={a} on={set}/><div aria-live="polite">{a>=0&&<p><strong style={{color:a===ok?mint:gold}}>{a===ok?'Верно. ':'Попробуй ещё. '}</strong>{why}</p>}</div></Panel>
}
function Frame({name,h=260,children}:{name:string,h?:number,children:ReactNode}){
  return <svg viewBox={'0 0 460 '+h} aria-label={name} className="mx-auto w-full max-w-2xl rounded-2xl" style={{background:'radial-gradient(ellipse at 45% 40%,#153a48,#071524 82%)'}} fill="#dceefe" fontSize="14" textAnchor="middle">{children}</svg>
}
function Stepper({labels,i,on}:{labels:string[],i:number,on:(i:number)=>void}){
  const [play,set]=useState(false)
  useEffect(()=>{
    if(!play)return
    const timer=window.setTimeout(()=>on((i+1)%labels.length),3400)
    return ()=>clearTimeout(timer)
  },[i,play,on,labels.length])
  return <div className="space-y-3"><div className="flex items-center justify-between gap-2 text-sm text-sky">
    <button onClick={()=>{set(false); on((i+labels.length-1)%labels.length)}}>← Назад</button>
    <button className="rounded-lg bg-sky/10 px-3 py-2" onClick={()=>set(!play)}>{play?'Пауза':'▶ По шагам'}</button>
    <button onClick={()=>{set(false); on((i+1)%labels.length)}}>Далее →</button>
  </div><Tabs items={labels} i={i} on={j=>{set(false);on(j)}}/></div>
}
function Evolution(){
  const [mode,select]=useState(0),[s,pressure]=useState(45),[p,frequency]=useState(30),[n,gen]=useState(12)
  const [shift,move]=useState(15),[graph,show]=useState(0)
  const w=1-s/100
  const environment=(i:number)=>[[1,1,w],[w,1,1],[w,1,w],[1,w,1],[1,1,1],i<shift?[1,1,w]:[w,w,1]][mode]
  const fit=environment(n)
  const survivors:number[]=[]
  const values=[p/100]
  for(let i=0;i<=30;i++){
    const fit=environment(i)
    const x=values[i],y=1-x
    const [aa,ab,bb]=[x*x*fit[0],2*x*y*fit[1],y*y*fit[2]]
    survivors.push(aa+ab+bb)
    if(i<30) values.push((aa+ab/2)/(aa+ab+bb))
  }
  const a=values[n],b=1-a
  const line=[values,values.map(v=>1-(1-v)**2),survivors][graph]
  const neutral=[p/100,1-(1-p/100)**2,1][graph]
  return <>
    <h3 className="text-lg font-semibold">Как отбор меняет частоты аллелей</h3>
    <Tabs items={['Против aa','Против AA','Преимущество Aa','Против Aa','Без отбора','Смена среды']} i={mode} on={select}/>
    {mode===5&&<Panel><Slider title="Поколение смены среды" n={shift} min={1} max={29} on={move}/><p>Сначала преимущество у носителей доминантной окраски A–. После смены фона преимущество получают особи aa.</p></Panel>}
    <Tabs items={['Аллель A','Признак A–','Число выживших']} i={graph} on={show}/>
    <Frame name="Модель популяции, двадцать условных особей" h={86}>
      {seq(20).map(i=><g key={i} transform={'translate('+(24+(i%10)*45)+' '+(21+Math.floor(i/10)*42)+')'}>
        <ellipse rx="12" ry="15" fill={i<Math.round(20*(1-b*b))?gold:blue}/>
        <circle cy="-12" r="6" fill={ink}/><path d="M0 -6V14" stroke={ink} strokeWidth="2"/>
        {i>=Math.round(20*(1-b*b))&&<circle r="4" fill="white"/>}</g>)}
    </Frame>
    <small>Условные особи поколения {n}. Золотистые — A–, с пятном — aa. Показаны округлённые доли среди зигот, без случайной выборки.</small>
    <Frame name="Динамика показателя на протяжении тридцати поколений" h={246}>
      {seq(5).map(i=><g key={i}><path d={`M57 ${24+i*42}H433`} stroke="#456279" strokeDasharray="3 6"/><text x="30" y={29+i*42}>{graph===2?1000-i*250:(100-i*25)+'%'}</text></g>)}
      <path d={`M57 ${192-neutral*168}H433`} stroke={gold} strokeDasharray="6 4"/>
      {mode===5&&<path d={`M${57+shift*12.5} 24V192`} stroke={pink} strokeWidth="2" strokeDasharray="5 4"/>}
      <polyline points={line.map((v,i)=>(57+12.5*i)+','+(192-v*168)).join(' ')} stroke={mint} strokeWidth="3" fill="none"/>
      <path d={`M${57+n*12.5} 24V192`} stroke={blue}/><circle cx={57+n*12.5} cy={192-line[n]*168} r="5" fill={mint}/>
      {seq(7).map(i=><text key={i} x={57+62.5*i} y="213">{i*5}</text>)}<text x="245" y="237">Поколение</text>
      {seq(31).map(i=><rect key={i} x={51+i*12.5} y={18} width="12.5" height="180" fill="transparent" style={{cursor:'pointer'}} onClick={()=>gen(i)}/>)}
    </Frame>
    <div className="grid gap-4 md:grid-cols-3"><Slider title="Начальная доля A" n={p} on={frequency} unit="%"/><Slider title="Сила отбора" n={s} max={95} on={pressure} unit="%"/><Slider title="Поколение" n={n} max={30} on={gen}/></div>
    <Panel><p><span style={{color:gold}}>Без отбора {graph===2?1000:pct(neutral)}</span> · <span style={{color:mint}}>В модели {graph===2?Math.round(line[n]*1000):pct(line[n])}</span> · Аллель a {pct(b)}</p>
      <p>Признак A– проявляется у AA и Aa. Из 1000 зигот поколения {n} в среднем выживет {Math.round(survivors[n]*1000)}. Каждое поколение вновь стартует с 1000 зигот. Модель детерминирована, округление только для вывода.</p>
      <div className="flex overflow-hidden rounded-lg">{[a*a,2*a*b,b*b].map((v,i)=><div key={i} style={{background:[blue,mint,gold][i],width:pct(v),height:9}}/>)}</div>
      <div className="grid grid-cols-3 text-center">{['AA','Aa','aa'].map((g,i)=><div key={g}><b style={{color:[blue,mint,gold][i]}}>{g} {pct([a*a,2*a*b,b*b][i])}</b><p>ω = {+fit[i].toFixed(2)}</p></div>)}</div>
      <p>У зигот при случайном скрещивании доли генотипов равны p², 2pq и q². Умножаем их на относительную приспособленность ω, затем считаем долю A среди аллелей выживших. В большой популяции без миграций, мутаций и дрейфа она задаёт p следующего поколения.</p>
    </Panel>
    <Quiz q="Если отбор направлен против aa, где сохраняется редкий аллель a?" opts={['В AA','В Aa','Вне популяции']} ok={1} why="Гетерозиготы несут одну копию a. В этой модели их приспособленность равна единице."/>
  </>
}

const mono=['Aa','AA','aa']
const di=mono.flatMap(g=>['Bb','BB','bb'].map(h=>g+h))
const gametes=(g:string)=>Array.from(new Set(g.length===2?g.split(''):g.slice(0,2).split('').flatMap(a=>g.slice(2).split('').map(b=>a+b))))
const combine=(a:string,b:string)=>a.split('').map((v,i)=>b[i]==='Y'?v+'Y':[v,b[i]].sort().join('')).join('')
function Genetics(){
  const [m,mode]=useState(0),[x,mother]=useState(0),[y,father]=useState(0),[test,practice]=useState(0)
  const [fields,edit]=useState<Record<string,string>>({}),[check,mark]=useState(false)
  const reset=()=>{edit({});mark(false)}
  const choices=m===2?di:mono
  const female=m===3?['Aa','AA','aa']:choices, male=m===3?['AY','aY']:choices
  const rows=gametes(female[x]),cols=gametes(male[y])
  const format=(v:string)=>m!==3?v:v.replace(/A/g,'Xᴬ').replace(/a/g,'Xᵃ')
  const trait=(v:string)=>m===3?(v.includes('Y')?'Сын':'Дочь')+(v.includes('A')?' без признака':' с признаком'):m===1?({AA:'Красные',Aa:'Розовые',aa:'Белые'}[v]||''): (v.includes('A')?'Жёлтые':'Зелёные')+(m===2?(v.includes('B')?', гладкие':', морщинистые'):'')
  const genos=rows.flatMap(r=>cols.map(c=>combine(r,c)))
  const traits=genos.map(trait)
  const ratio=(arr:string[])=>Array.from(new Set(arr)).map(t=>({name:t,f:arr.filter(v=>v===t).length/arr.length}))
  const expected:Record<string,string>={}
  rows.forEach((r,i)=>{expected['r'+i]=r;cols.forEach((c,j)=>expected[i+'-'+j]=combine(r,c))})
  cols.forEach((c,i)=>expected['c'+i]=c)
  const correct=Object.keys(expected).filter(k=>expected[k]===fields[k]).length
  function cell(k:string){
    return test?<input className="w-full rounded-md border bg-slate-950/70 py-2 text-center font-mono text-sm" aria-label={k.startsWith('r')?'Материнская гамета '+(+k[1]+1):k.startsWith('c')?'Отцовская гамета '+(+k[1]+1):'Потомок '+k} autoCorrect="off" autoCapitalize="off" spellCheck={false} style={{borderColor:check?(fields[k]===expected[k]?mint:pink):'#3a5367'}} value={fields[k]||''} onChange={e=>{edit({...fields,[k]:e.target.value.trim()});mark(false)}}/>:format(expected[k])
  }
  const bars=ratio(traits)
  return <>
    <h3 className="text-lg font-semibold">Решётка Пеннета</h3>
    <Tabs items={['Один ген','Неполное доминирование','Два независимых гена','Х-сцепленный признак']} i={m} on={i=>{mode(i);mother(0);father(0);reset()}}/>
    <p className="text-sm text-slate-300">{['Семена гороха. A даёт жёлтую окраску, aa — зелёную.','Ночная красавица. У AA цветки красные, у Aa розовые, у aa белые.','Горох. A определяет жёлтую окраску, a зелёную. B даёт гладкую поверхность, b морщинистую. Гены наследуются независимо при полном доминировании.','Рецессивный признак проявляется при XᵃXᵃ или XᵃY. Вероятности рассчитаны среди всех потомков.'][m]}</p>
    <div className="grid grid-cols-2 gap-3">{[female,male].map((pool,i)=><label key={i} className="text-sm">{i?'Отец':'Мать'}<select className="ml-3 rounded-lg border border-slate-600 bg-ink-panel p-2" value={i?y:x} onChange={e=>{(i?father:mother)(+e.target.value);reset()}}>{pool.map((g,j)=><option key={g} value={j}>{format(g)}</option>)}</select></label>)}</div>
    <Frame name="Хромосомы родителей и положение локусов" h={120}>
      {[female[x],male[y]].map((g,j)=><g key={j} transform={'translate('+(j?345:115)+' 0)'}>
        <text x={0} y={17} fontSize={13} textAnchor="middle">{format(g)}</text>
        {g.split('').map((v,i)=>{
          const dx=(i-(g.length-1)/2)*32+(g.length===4?(i<2?-12:12):0)
          return <g key={i} transform={'translate('+dx+' 0)'}>
            <path d={'M0 32V'+(v==='Y'?51:75)} stroke={i<2?blue:mint} strokeWidth={13} strokeLinecap="round"/>
            {v!=='Y'&&<path d="M-8 50H8" stroke={gold} strokeWidth={4}/>}
            <text x={0} y={99} textAnchor="middle" fontSize="14">{v}</text></g>})}
      </g>)}
    </Frame>
    <p>Черта отмечает локус. {m===3?'У Y-хромосомы в этой задаче соответствующего аллеля нет.':m===2?'Гены A и B расположены в разных парах хромосом.':'Оба аллеля занимают один и тот же локус в гомологах.'}</p>
    <Tabs items={['Разобрать','Заполнить самостоятельно']} i={test} on={i=>{practice(i);reset()}}/>
    {test===1&&<p className="text-sm">Впиши гаметы латиницей, начиная с заглавных аллелей. В каждой паре пиши заглавный аллель первым. {m===3?'Обозначай Xᴬ как A, Xᵃ как a. Y ставь последним.':m===2?'Порядок гамет AB, Ab, aB, ab.':''}</p>}
    <table className="mx-auto w-full max-w-lg table-fixed border-separate border-spacing-1 text-center"><thead><tr className="text-sky"><th>♀ / ♂</th>{cols.map((_,i)=><th key={i} className="py-2">{cell('c'+i)}</th>)}</tr></thead><tbody>
      {rows.map((r,i)=><tr key={r}><th className="text-aqua-light">{cell('r'+i)}</th>{cols.map((c,j)=><td key={c} className="rounded-lg bg-sky/10 py-2">{cell(i+'-'+j)}</td>)}</tr>)}
    </tbody></table>
    {!!test&&<div className="flex items-center gap-3"><button className="rounded-lg bg-aqua/15 p-2 text-aqua" onClick={()=>mark(true)}>Проверить</button><button onClick={reset}>Очистить</button>{check&&<span>Верно {correct} из {Object.keys(expected).length}</span>}</div>}
    {(!test||check)&&<Panel><b>Ожидаемые фенотипы</b>
      <Frame name="Распределение фенотипов" h={bars.length*39+16}>{bars.map(({name,f},i)=><g key={name} transform={`translate(0 ${i*39+28})`}>
        <text x="10" textAnchor="start" fontSize="13">{name}</text><rect x={203} y="-12" rx="5" width="181" height="15" fill={ink}/><rect x={203} y="-12" rx="5" width={181*f} height="15" fill={[mint,blue,gold,pink][i]}/><text x="450" textAnchor="end">{pct(f)}</text>
      </g>)}</Frame>
      <p>Генотипы · {ratio(genos).map(({name,f})=>format(name)+' '+pct(f)).join(' · ')}</p><p>Каждая клетка имеет вероятность 1/{genos.length}. Для фенотипа сложи вероятности всех соответствующих клеток.</p></Panel>}
    <Quiz key={m} q={['Какова вероятность aa при Aa × Aa?','Сколько фенотипов даёт Aa × Aa?','Сколько типов гамет образует AaBb?','От кого сын получает X-хромосому?'][m]} opts={m===3?['От отца','От матери']:m===0?['50%','25%','75%']:['2','3','4']} ok={m===2?2:1} why={['Вероятность a у каждого родителя равна ½. Перемножь их.','Гетерозигота имеет промежуточную окраску.','Каждая из двух пар генов даёт два варианта.','В этой модели сын получает Y от отца.'][m]}/>
  </>
}

const plantParts=[
  ['Корень','Поглощение','Корневой волосок — вырост клетки ризодермы. Вода и ионы проходят через кору к центральному цилиндру. В зоне всасывания ксилема образует звезду, флоэма лежит между лучами.'],
  ['Стебель','Транспорт','В проводящем пучке двудольного растения ксилема обращена к сердцевине, флоэма — к коре. Между ними находится камбий, который обеспечивает рост в толщину.'],
  ['Лист','Газообмен','Столбчатая ткань богата хлоропластами, межклетники губчатой ткани проводят газы. Через устьичную щель CO₂ поступает в лист при фотосинтезе, водяной пар выходит.'],
  ['Цветок','Размножение','Пыльца попадает на рыльце. Пыльцевая трубка растёт через столбик к семязачатку. Два спермия участвуют в двойном оплодотворении.'],
  ['Плод','Защита семян','Плод фасоли — боб. Из стенки завязи развивается околоплодник, из семязачатков образуются семена. При созревании боб раскрывается по двум швам.'],
  ['Семя','Прорастание','В зрелом семени фасоли запас веществ сосредоточен в двух семядолях зародыша. Семенная кожура развивается из покровов семязачатка. Сначала наружу выходит корешок.']
]
function Bean({part,set}:{part:number,set:(i:number)=>void}){
  return <Frame name="Фасоль. Выберите орган на схеме" h={354}>
    <path d="M0 232Q120 214 226 231T460 225V354H0Z" fill="#3a302c" opacity=".8"/>
    {seq(43).map(i=><circle key={i} cx={i*83%455} cy={240+i*43%110} r={1+i%3} fill="#816953" opacity=".32"/>)}
    <g stroke="#e9cb92" fill="none" strokeLinecap="round"><path d="M220 225Q235 262 218 296T216 345" strokeWidth="6"/>{seq(9).map(i=><path key={i} d={`M${224-i*.5} ${233+i*9}q${i%2?-25:25} 0 ${(i%2?-1:1)*(78-i*7)} ${28+i%3*10}m${(i%2?1:-1)*14} -10l-6 14`} strokeWidth="2"/>)}</g>
    <path d="M220 229Q197 160 230 113T243 46M215 171L143 126M226 120L299 82M230 111Q282 120 283 141" stroke="#82bd68" strokeWidth="7" fill="none"/>
    {[[157,134,-142],[212,189,-31],[237,93,-146],[268,99,-23]].map(([x,y,r],i)=><g key={i} transform={`translate(${x} ${y}) rotate(${r})`}>
      <path d="M0 0Q27 -53 96 0Q42 46 0 0" fill={i%2?'#269a70':'#38a975'}/><path d="M0 0H92M22 0L40 -18M33 0L52 14M51 0L64 -13M61 0L72 9" stroke="#aced97" fill="none"/></g>)}
    {seq(5).map(i=><ellipse key={i} cx="243" cy="30" rx="13" ry="19" transform={`rotate(${i*72} 243 44)`} fill={i%2?'#c78edd':'#e8bbf1'} stroke="#9b77a1"/>)}<circle cx="243" cy="44" r="7" fill={gold}/>
    <path d="M283 137Q355 158 307 226Q308 177 283 137" fill="#9bc756" stroke="#c5df88" strokeWidth="3"/>
    {seq(3).map(i=><ellipse key={i} cx={302+i*5} cy={160+i*17} rx="7" ry="9" fill="#eff5af"/>)}
    {[[204,273,96,293],[214,198,97,197],[122,111,79,65],[260,39,377,34],[318,161,397,130],[312,195,398,202]].map(([x,y,tx,ty],i)=><g key={i} onClick={()=>set(i)} style={{cursor:'pointer'}}><path d={`M${x} ${y}L${tx} ${ty}`} stroke={i===part?mint:'#92acbf'}/><circle cx={x} cy={y} r="5" fill={i===part?mint:blue}/><circle cx={x} cy={y} r="20" fill="transparent"/><rect x={tx-49} y={ty-17} width="98" height="34" rx="11" fill={i===part?mint:ink} stroke={mint}/><text x={tx} y={ty+5} fill={i===part?ink:'white'}>{plantParts[i][0]}</text></g>)}
  </Frame>
}
function Section({i,open}:{i:number,open:number}){
  const labels=[
    ['Ризодерма','Кора','Ксилема','Флоэма'],['Кора','Флоэма','Камбий','Ксилема'],['Кожица','Столбчатая ткань','Губчатая ткань','Устьице'],['Рыльце','Пыльник','Завязь','Семязачаток'],['Околоплодник','Семена','Шов'],['Кожура','Семядоли','Почечка','Корешок']
  ][i]
  const marks=[[[109,32],[78,101],[145,133],[163,113]],[[145,39],[145,67],[145,82],[145,96]],[[193,45],[191,80],[182,143],[144,194]],[[145,41],[207,86],[184,182],[145,185]],[[202,58],[147,128],[193,194]],[[192,48],[91,109],[141,135],[155,201]]][i]
  return <Frame name={'Срез · '+plantParts[i][0]}>
    {i<2&&<g transform="translate(145 131)">
      <circle r="105" fill="#3c7456" stroke="#b4d886" strokeWidth="6"/><circle r={i?87:48} stroke="#b1d28a" fill="#76aa6b" strokeWidth="3"/>
      {seq(26).map(j=><ellipse key={j} cy="-95" rx="10" ry="7" stroke="#54955e" fill="#77a567" transform={`rotate(${j*360/26})`}/>)}
      {i===0?<>{seq(4).map(j=><g key={j} transform={`rotate(${90*j})`}><path d="M-13 0L0 -45L13 0Z" fill={blue}/><ellipse cx="19" cy="-19" rx="9" ry="10" fill={gold}/></g>)}<circle r="14" fill={blue}/></>:seq(12).map(j=><g key={j} transform={`rotate(${30*j})`}><ellipse cy="-65" rx="12" ry="11" fill={gold}/><path d="M-12 -50H12" stroke={pink} strokeWidth="5"/><circle cy="-35" r="11" fill={blue} stroke="#b5ecff" strokeWidth="2"/></g>)}
    </g>}
    {i===2&&<g>{seq(10).map(j=><g key={j}><rect x={18+24*j} y={36} width="23" height="20" rx="5" fill="#a0d788"/><rect x={20+24*j} y={58} width="20" height="55" rx="9" fill="#4d9a58"/>{seq(4).map(k=><circle key={k} cx={26+24*j+7*(k%2)} cy={65+k*13} r="3" fill="#a7dd5f"/>)}{(j<4||j>5)&&<rect x={18+24*j} y={184} width="23" height="20" rx="5" fill="#a0d788"/>}</g>)}
      {seq(15).map(j=><ellipse key={j} cx={35+j*57%220} cy={125+(j%3)*22} rx="15" ry="10" fill="#5cab72" transform={`rotate(${j%2?15:-20} ${35+j*57%220} ${125+(j%3)*22})`}/>)}
      {[0,1].map(j=><ellipse key={j} cx={138+(j?1:-1)*(11+open*.12)} cy={194} rx={11} ry="15" fill="#76df80"/>)}
      {!!open&&<path d="M138 244V175M132 181L138 175L144 181" stroke={blue} strokeWidth="3" fill="none"/>}
    </g>}
    {i===3&&<g>{[1,-1].map(k=><g key={k} transform={`translate(145 0) scale(${k} 1)`}><path d="M0 218Q130 130 112 51Q79 35 0 218" fill="#c694d6"/><path d="M18 207L62 84" stroke="#ebd088" strokeWidth="6"/><ellipse cx="62" cy="86" rx="10" ry="18" fill={gold}/></g>)}<path d="M145 40V235" stroke="#86ce7e" strokeWidth="14"/><ellipse cx="145" cy="41" rx="24" ry="8" fill="#bde189"/><ellipse cx="145" cy="183" rx="37" ry="35" stroke="#b6d87b" strokeWidth="8" fill="#427764"/><ellipse cx="145" cy="185" rx="15" ry="20" fill="#f7dbaf"/></g>}
    {i===4&&<g><path d="M40 199Q38 31 234 40Q223 215 40 199" fill="#528948" stroke="#b5d77e" strokeWidth="9"/>{seq(4).map(j=><ellipse key={j} cx={81+j*34} cy={166-j*25} rx="19" ry="23" fill="#e7db9a"/>)}<path d="M40 199Q174 248 234 40" fill="none" stroke="#b8d765" strokeWidth="5"/></g>}
    {i===5&&<g><ellipse cx="145" cy="130" rx="99" ry="107" fill="#9f633d"/>{[-1,1].map(j=><ellipse key={j} cx={145+43*j} cy={130} rx="47" ry="95" fill="#eed698" stroke="#b58b57" strokeWidth="3"/>)}<path d="M155 205Q136 173 145 134" stroke="#83b960" strokeWidth="12" fill="none"/><path d="M145 148Q108 142 122 106Q145 116 145 148Q179 136 165 111Q147 116 145 148" fill="#519956"/></g>}
    {labels.map((label,j)=><g key={label}><path d={`M${marks[j].join(' ')}L280 ${49+j*51}H298`} fill="none" stroke="#effcff"/><circle cx={marks[j][0]} cy={marks[j][1]} r="3" fill="#fff"/><text x="305" y={54+j*51} textAnchor="start">{label}</text></g>)}
  </Frame>
}
function Botany(){
  const [i,set]=useState(2),[open,change]=useState(80),[t,transport]=useState(0)
  return <><h3 className="text-lg font-semibold">Фасоль обыкновенная · органы и ткани</h3>
    <Tabs items={plantParts.map(a=>a[0])} i={i} on={set}/>
    <div className="grid items-center gap-3 xl:grid-cols-2"><Bean part={i} set={set}/><div className="space-y-3"><Section i={i} open={open}/>{i===2&&<Slider title="Раскрытие устьица" n={open} unit="%" on={change}/>}</div></div>
    <Panel><b className="text-aqua-light">{plantParts[i][1]}</b><p>{plantParts[i][2]}</p>{i===2&&<p>{open===0?'Замыкающие клетки потеряли тургор. Потери воды снижаются, поступление CO₂ ограничено.':'Вода поступает в замыкающие клетки. При росте тургора щель расширяется.'}</p>}
    <Tabs items={['Ксилема','Флоэма']} i={t} on={transport}/><p style={{color:t?gold:blue}}>{t?'Лист → плод или корень. Сахароза перемещается по живым ситовидным трубкам от источника к потребителю.':'Корень → стебель → лист. Вода и минеральные ионы поднимаются по мёртвым проводящим элементам. Испарение воды создаёт тягу.'}</p></Panel>
    <Quiz q="Какая часть цветка превращается в семя?" opts={['Завязь','Пыльник','Семязачаток']} ok={2} why="Из покровов семязачатка формируется кожура семени. Стенка завязи даёт околоплодник."/>
  </>
}
function Ecology(){
  const [mode,view]=useState(0),[loss,remove]=useState(0),[e,eff]=useState(10),[base,energy]=useState(10000)
  const [path,route]=useState<number[]>([])
  const [hint,tell]=useState('')
  const names=['Трава','Кузнечик','Полёвка','Лягушка','Уж','Ястреб']
  const xy=[[67,130],[166,54],[166,202],[283,54],[283,202],[401,130]]
  const edges=mode===1?[[0,1],[1,3],[3,4],[4,5]]:[[0,1],[0,2],[1,3],[3,4],[2,4],[2,5],[4,5]]
  useEffect(()=>{route([]);tell('')},[loss])
  const alive=[false,false,false,false,false,false]
  for(const i of [0,1,2,3,4,5])alive[i]=loss!==i+1&&(i===0||edges.some(([a,b])=>b===i&&alive[a]))
  const missing=names.filter((_,i)=>!alive[i]&&i+1!==loss&&(mode!==1||i!==2))
  return <><h3 className="text-lg font-semibold">Луговая экосистема</h3>
    <Tabs items={['Пищевая сеть','Цепь и энергия','Круговорот веществ']} i={mode} on={v=>{view(v);remove(0);route([]);tell('')}}/>
    {mode!==2&&<Panel><b>Составь цепь от продуцента до ястреба</b>
      <div className="lab-tabs">{names.map((name,i)=>mode===1&&i===2?null:<button key={i} disabled={!alive[i]} onClick={()=>{
        if(path.length===0?i!==0:!edges.some(([a,b])=>a===path[path.length-1]&&b===i)){
          tell(!path.length?'Начни с растения, которое образует органические вещества.':'В этой модели '+name.toLowerCase()+' не питается выбранным организмом. Стрелка направлена к потребителю.');return
        }
        route([...path,i]);tell(i===5?'Цепь собрана. Часть энергии на каждом уровне рассеивается в виде тепла.':'Кто питается этим организмом?')
      }}>{name}</button>)}</div>
      <p role="status">{path.map(i=>names[i]).join(' → ')} {hint}</p>
      <button onClick={()=>{route([]);tell('')}}>Очистить цепь</button>
    </Panel>}
    {mode!==2?<><Frame name="Стрелки от пищи к потребителю">
      <defs><marker id="foodArrow" viewBox="0 0 8 8" refX="7" refY="4" markerWidth="6" markerHeight="6" orient="auto"><path d="M0 0L8 4L0 8Z" fill={mint}/></marker></defs>
      {edges.map(([a,b])=>{const [x,y]=xy[a],[u,v]=xy[b];const k=1/Math.max(Math.abs(u-x)/48,Math.abs(v-y)/22)
        return <path key={a+'-'+b} d={`M${x} ${y}L${u-(u-x)*k} ${v-(v-y)*k}`} stroke={mint} opacity={alive[a]&&alive[b]?1:.13} strokeWidth="2" markerEnd="url(#foodArrow)"/>})}
      {names.map((name,i)=>mode===1&&i===2?null:<g key={i} transform={'translate('+xy[i]+')'} onClick={()=>remove(loss===i+1?0:i+1)} style={{cursor:'pointer'}}><rect x="-45" y="-19" width="90" height="38" rx="13" fill={alive[i]?ink:'#352336'} stroke={alive[i]?mint:pink}/><text y="5" fill={alive[i]?mint:pink}>{name}</text>{loss===i+1&&<path d="M-35 -15L35 15" stroke={pink} strokeWidth="2"/>}</g>)}
    </Frame>
    <Panel><p>Стрелка идёт от пищи к потребителю. Убери организм нажатием и проверь, останутся ли пути питания.</p>
      <select aria-label="Убрать звено" className="w-full rounded-lg bg-ink-panel p-2" value={loss} onChange={e=>remove(+e.target.value)}><option value="0">Все звенья на месте</option>{names.map((v,i)=>mode===1&&i===2?null:<option key={i} value={i+1}>Убрать · {v}</option>)}</select>
      <p>{missing.length?'Без источника пищи в этой схеме остаются — '+missing.join(', ')+'.':'Для всех оставшихся организмов есть пути питания.'} Модель учитывает только показанные связи и не прогнозирует вымирание вида.</p>
    </Panel>
    {mode===1&&<Panel><Slider title="Энергия продуцента" n={base} min={100} max={20000} unit=" кДж" on={energy}/><Slider title="Передача на следующий уровень" n={e} min={1} max={30} unit="%" on={eff}/>
      {[0,1,3,4,5].map((j,k)=><div key={j} className="grid grid-cols-[6rem_1fr_6rem] items-center gap-2"><span>{names[j]}</span><div className="rounded-full bg-slate-800"><div className="h-2 rounded-full bg-aqua" style={{width:pct(alive[j]?(e/100)**k:0)}}/></div><span className="text-right">{alive[j]?+(base*(e/100)**k).toPrecision(4):0} кДж</span></div>)}
      <p>Энергия уровня k равна E₀ × (η/100)ᵏ. В этой цепи коэффициент передачи постоянен, в природе он меняется.</p></Panel>}</>:<Panel>
      <Frame name="Углерод возвращается в среду, энергия рассеивается">
        <path d="M95 72V174H355V72H95" stroke={mint} strokeWidth="3" fill="none"/>
        {['CO₂ воздуха','Трава','Полёвка','Редуценты'].map((name,i)=><g key={i} transform={`translate(${i<2?95:355} ${i===0||i===3?72:174})`}><rect x="-58" y="-18" width="116" height="36" rx="9" fill={ink} stroke={mint}/><text y="5">{name}</text></g>)}
        <g fontSize="15" fill={mint}><text x="225" y="64">← Дыхание</text><text x="225" y="167">Питание →</text><text x="95" y="129" fill="#fff" stroke={ink} strokeWidth="6" paintOrder="stroke">↓ Фотосинтез</text><text x="355" y="129" fill="#fff" stroke={ink} strokeWidth="6" paintOrder="stroke">Остатки ↑</text></g>
        <g fill={gold}><text x="95" y="225">Свет ↑</text><text x="355" y="225">↓ Тепло</text></g>
      </Frame><p>Один из путей атома углерода. Редуценты расщепляют органику. Дыхание всех организмов возвращает CO₂ в среду. Для поддержания экосистемы нужен постоянный приток энергии.</p></Panel>}
    <Quiz q="Сколько энергии получит консумент II порядка от 5000 кДж у продуцента при передаче 10%?" opts={['500 кДж','50 кДж','5 кДж']} ok={1} why="От продуцента к консументу II порядка идут два перехода. На каждом остаётся десятая часть."/>
  </>
}
const animals=[
  ['Гидра пресноводная','Кишечнополостные','Стрекательные клетки','Лучевая симметрия','Щупальца','Подошва','Диффузия через тело','Нет системы'],
  ['Белая планария','Плоские черви','Сплющенное тело без полости','Разветвлённый слепой кишечник','Глазки','Глотка','Диффузия через тело','Нет системы'],
  ['Аскарида человеческая','Круглые черви','Первичная полость тела','Плотная кутикула, сквозной кишечник','Ротовой конец','Кутикула','В основном бескислородный обмен','Нет системы'],
  ['Дождевой червь','Кольчатые черви','Повторяющиеся сегменты со щетинками','Вторичная полость тела','Поясок','Сегменты','Влажная кожа','Замкнутая'],
  ['Прудовик большой','Моллюски','Мантия и мускулистая нога','Спиральная раковина, лёгкое','Раковина','Нога','Лёгкое','Незамкнутая'],
  ['Майский жук','Членистоногие · насекомые','Три пары ходильных ног','Передняя пара крыльев — надкрылья','Усики','Надкрылья','Трахеи','Незамкнутая'],
  ['Окунь речной','Хордовые · костные рыбы','Жаберные крышки','Парные плавники и боковая линия','Спинной плавник','Хвостовой плавник','Жабры','Один круг, 2 камеры'],
  ['Лягушка травяная','Хордовые · земноводные','Влажная голая кожа','Личинка с жабрами, метаморфоз','Глаз','Задняя нога','Лёгкие и кожа','Два круга, 3 камеры'],
  ['Ящерица прыткая','Хордовые · пресмыкающиеся','Сухая кожа с роговыми чешуями','Неполная перегородка в желудочке сердца','Голова','Хвост','Лёгкие','Два круга, 3 камеры'],
  ['Голубь сизый','Хордовые · птицы','Перьевой покров','Воздушные мешки и двойное дыхание','Клюв','Крыло','Лёгкие','Два круга, 4 камеры'],
  ['Кролик европейский','Хордовые · млекопитающие','Волосяной покров','Молочные железы и диафрагма','Уши','Задняя нога','Лёгкие','Два круга, 4 камеры']
]
function Animal({i}:{i:number}){
  const a=animals[i]
  const marks=[[147,72,218,186],[151,104,237,131],[125,150,299,91],[168,118,290,135],[218,72,236,167],[160,66,256,127],[217,70,322,123],[161,89,280,152],[132,115,313,116],[122,98,245,136],[170,66,281,161]][i]
  const [x,y,u,v]=marks
  const shape=[
    <g><path d="M205 89Q231 139 205 186H241Q223 128 241 89Z"/>{seq(7).map(j=><path key={j} d={`M223 96Q${110+j*40} ${90-j*8} ${140+j*27} ${76+12*Math.sin(j*4)}`} strokeWidth="5" fill="none"/>)}</g>,
    <g><path d="M122 82L165 97Q274 83 344 128Q243 171 162 141L121 154Q142 128 122 82"/><circle cx="151" cy="104" r="5" fill={ink}/><circle cx="151" cy="132" r="5" fill={ink}/><path d="M175 118H290M225 119l24 19" stroke="#eddf8b" strokeWidth="6"/></g>,
    <path d="M125 150Q91 62 187 103T298 91Q334 49 347 151" strokeWidth="14" fill="none" strokeLinecap="round"/>,
    <g><path d="M108 120Q200 113 275 133L355 145" strokeWidth="31" fill="none" strokeLinecap="round"/>{seq(24).map(j=><path key={j} d={`M${110+j*10} ${104+Math.round(j*j/22)}l-2 29`} stroke="#23625e"/>)}<path d="M151 119H185" stroke={gold} strokeWidth="36"/></g>,
    <g><path d="M102 136Q175 115 351 167Q282 186 120 173Z"/><path d="M123 141L99 93M143 139L146 89" strokeWidth="4"/><circle cx="230" cy="108" r="56" fill="#a97b43"/><path d="M250 157C140 94 253 31 265 108S172 114 234 94Q251 111 231 118" fill="none" stroke={gold} strokeWidth="6"/></g>,
    <g><path d="M195 110L163 66M195 131L163 172M215 116L194 65L154 47M225 116L246 70L266 54M256 116L286 81L326 83M215 121L194 168L154 186M225 121L246 171L266 184M256 121L286 159L326 158" strokeWidth="5" fill="none"/><circle cx="185" cy="119" r="27"/><ellipse cx="251" cy="119" rx="64" ry="42" fill="#a96539"/><path d="M190 119H315"/></g>,
    <g><path d="M181 87L216 55L259 87M273 117L339 80L330 151L273 126"/><path d="M104 119Q200 24 301 119Q200 197 104 119"/><path d="M168 90Q196 119 168 148M119 119H279" fill="none"/><circle cx="145" cy="111" r="6" fill={ink}/></g>,
    <g><ellipse cx="232" cy="130" rx="74" ry="37"/><ellipse cx="174" cy="115" rx="43" ry="28"/><circle cx="162" cy="92" r="10" fill={ink}/><path d="M193 138L170 171H129M290 129L247 168L332 161" strokeWidth="14" fill="none"/></g>,
    <g><path d="M107 119Q135 97 166 113Q218 87 269 113Q331 110 355 80Q324 124 268 128Q211 144 164 126Z"/><path d="M178 119L197 85L171 65M178 121L197 153L171 168M251 120L230 76L267 75M251 120L230 155L267 166" strokeWidth="8" fill="none"/><circle cx="132" cy="116" r="4" fill={ink}/></g>,
    <g><path d="M206 156L199 183H181M237 150L243 180H224M174 111L120 98L156 85M243 129L355 133L324 158Z"/><ellipse cx="225" cy="125" rx="69" ry="42"/><circle cx="169" cy="92" r="32"/><circle cx="164" cy="86" r="5" fill={ink}/><path d="M197 111Q252 84 300 146Q208 159 197 111" fill="#387c90"/></g>,
    <g><ellipse cx="232" cy="130" rx="77" ry="47"/><ellipse cx="157" cy="113" rx="40" ry="32"/><path d="M161 92Q109 12 155 49L176 88Q197 6 196 62L184 103"/><circle cx="142" cy="107" r="5" fill={ink}/><circle cx="310" cy="123" r="17"/><path d="M192 141L161 176H208M252 128Q316 125 285 172H232" strokeWidth="9"/></g>
  ][i]
  return <Frame name={a[0]} h={230}><g fill="#348c84" stroke={mint} strokeWidth="2" strokeLinejoin="round">{shape}</g><path d={`M${x} ${y}L83 30M${u} ${v}L353 200`} stroke={gold} fill="none"/><circle cx={x} cy={y} r="4" fill={gold}/><circle cx={u} cy={v} r="4" fill={gold}/><text x="90" y="22" fontSize="16">{a[4]}</text><text x="350" y="220" fontSize="16">{a[5]}</text></Frame>
}
function Zoology(){
  const [a,left]=useState(0),[b,right]=useState(10),[k,next]=useState(0)
  const goal=animals[k],opts=[k,(k+4)%animals.length,(k+7)%animals.length].sort((u,v)=>u-v)
  return <><h3 className="text-lg font-semibold">Сравнение животных · взрослые особи</h3>
    <div className="grid gap-3 lg:grid-cols-2">{[a,b].map((i,j)=><Panel key={j}><select aria-label={'Вид '+(j+1)} className="w-full rounded-xl bg-ink-panel p-2" value={i} onChange={e=>(j?right:left)(+e.target.value)}>{animals.map((r,n)=><option key={n} value={n} disabled={n===(j?a:b)}>{r[0]}</option>)}</select><Animal i={i}/><b className="block text-aqua">{animals[i][1]}</b>{[2,3,6,7].map(n=><p key={n}>{n===6?'Дыхание · ':n===7?'Кровообращение · ':''}{animals[i][n]}</p>)}</Panel>)}</div>
    <Quiz key={k} q={'Узнай животное по признакам. '+goal[2]+'. '+goal[3]+'.'} opts={opts.map(i=>animals[i][0])} ok={opts.indexOf(k)} why={'Обрати внимание на группу «'+goal[1]+'».'}/>
    <button className="text-sky" onClick={()=>next((k+7)%animals.length)}>Следующая пара признаков →</button>
  </>
}

const cycles=[
  ['Хламидомонада','Гаплоидная клетка','Мейоз зиготы','Да','Взрослая клетка|n|Митотическое деление при половом процессе даёт гаметы.','Гаметы|n|Две подвижные гаметы сливаются.','Зигота|2n|Образуется покоящаяся зигоспора с плотной оболочкой.','Зигоспора|2n|В благоприятных условиях происходит мейоз.','Молодые клетки|n|Четыре гаплоидные клетки выходят из оболочки.','Рост|n|Клетки растут и становятся взрослыми. Отдельного многоклеточного спорофита нет.'],
  ['Кукушкин лён','Гаметофит','В коробочке','Да','Спора|n|Митозами образует ветвящуюся протонему.','Протонема|n|Из почек развиваются мужские и женские листостебельные растения.','Гаметофит|n|В антеридиях и архегониях митозом образуются гаметы.','Гаметы|n|В капле воды сперматозоид плывёт к яйцеклетке. Оплодотворение происходит в архегонии.','Зигота|2n|Митозы дают зависимый от женского растения спорофит.','Спорофит|2n|В коробочке на ножке материнские клетки спор делятся мейозом.'],
  ['Щитовник мужской','Спорофит','В спорангиях','Да','Спора|n|Митозами развивается зелёный заросток.','Заросток|n|Самостоятельный гаметофит несёт антеридии и архегонии.','Гаметы|n|Образуются митозом. Для оплодотворения нужна вода.','Зигота|2n|В архегонии начинается развитие зародыша.','Спорофит|2n|Взрослый папоротник образует на вайях группы спорангиев — сорусы.','Спорангии|2n|Материнские клетки спор делятся мейозом.'],
  ['Сосна обыкновенная','Спорофит','В шишках','Нет','Спорофит|2n|В микро- и мегаспорангиях шишек мейозом формируются споры.','Споры|n|Митозы формируют мужской и женский гаметофиты.','Гаметофиты|n|Пыльца переносится ветром к семязачатку. Внутри него развивается женский гаметофит.','Гаметы|n|Пыльцевая трубка доставляет спермий к яйцеклетке. Происходит оплодотворение.','Зигота|2n|Зародыш развивается в семени на чешуе шишки. Питательная ткань — женский гаметофит n.','Зародыш|2n|Семя прорастает, молодой спорофит растёт митозами.'],
  ['Фасоль','Спорофит','В цветке','Нет','Спорофит|2n|Мейоз в пыльниках и семязачатках даёт микро- и мегаспоры.','Споры|n|Митозы приводят к развитию пыльцевых зёрен и зародышевого мешка.','Гаметофиты|n|Пыльца попадает на рыльце и прорастает. В типичном зародышевом мешке два полярных ядра n сливаются в ядро 2n.','Гаметы|n|Спермий с яйцеклеткой даёт зиготу 2n. Второй спермий с центральной клеткой даёт начало эндосперму 3n.','Зигота|2n|Зигота делится митозами. Из семязачатка развивается семя, из завязи — плод.','Зародыш|2n|Запас веществ в семядолях используется при прорастании. Развивается взрослое растение.']
]
function Cycles(){
  const [i,set]=useState(1),[step,go]=useState(0),[mode,view]=useState(0),[order,add]=useState<number[]>([])
  const stages=cycles[i].slice(4).map(s=>s.split('|'))
  const coords=[[230,38],[375,104],[375,217],[230,285],[85,217],[85,104]]
  const labels=stages.map(s=>s[0])
  const solved=order.length===6&&order.every((v,k)=>v===k)
  return <><h3 className="text-lg font-semibold">Жизненные циклы · половое размножение</h3>
    <Tabs items={cycles.map(c=>c[0])} i={i} on={j=>{set(j);go(0);add([])}}/>
    <Tabs items={['Проследить','Собрать','Сравнить']} i={mode} on={view}/>
    {mode===2?<div className="overflow-x-auto"><table className="w-full text-left text-sm"><thead><tr>{['Вид','Преобладает','Мейоз','Внешняя вода для оплодотворения'].map(v=><th className="p-2" key={v}>{v}</th>)}</tr></thead><tbody>{cycles.map((c,j)=><tr key={j} className={j===i?'bg-aqua/10 text-aqua-light':'text-slate-300'}>{c.slice(0,4).map((v,k)=><td className="border-t border-slate-700 p-2" key={k}>{v}</td>)}</tr>)}</tbody></table></div>:<>
      <Frame name="Последовательность стадий по часовой стрелке" h={324}>
        <ellipse cx="230" cy="161" rx="153" ry="124" fill="none" stroke="#396b78" strokeWidth="2"/>
        {[[310,52,25],[383,161,90],[310,267,155],[150,267,205],[77,161,270],[150,52,335]].map(([x,y,r],j)=><path d="M-6 -6L5 0L-6 6" fill="none" stroke={mint} strokeWidth="3" key={j} transform={`translate(${x} ${y}) rotate(${r})`}/>)}
        {coords.map(([x,y],j)=>{const item=stages[mode?order[j]:j];return <g key={j} transform={`translate(${x} ${y})`} onClick={()=>!mode&&go(j)} style={{cursor:mode?'default':'pointer'}}>
          <rect x="-76" y="-26" width="152" height="52" rx="16" fill={ink} stroke={!mode&&j===step?mint:mode&&item&&order.length===6&&order[j]!==j?pink:'#4e728c'} strokeWidth="2"/><text y="-3">{item?.[0]||j+1}</text><text y="16" fill={item?.[1]==='n'?mint:gold}>{item?.[1]}</text>
        </g>})}
        <text x="230" y="148" fill={mint}>n · гаплоидный</text><text x="230" y="174" fill={gold}>2n · диплоидный</text>
      </Frame>
      {!mode?<><Stepper labels={labels} i={step} on={go}/><Panel><b>{labels[step]} → {labels[(step+1)%6]}</b><p>{stages[step][2]}</p></Panel></>:<Panel>
        <p>Начни со стадии «{labels[0]}» и заполни шесть позиций по часовой стрелке.</p>
        <div className="flex flex-wrap gap-2">{[3,1,5,2,0,4].map(j=><button key={j} className="rounded-lg border border-sky/40 p-2 disabled:opacity-30" disabled={order.includes(j)} onClick={()=>add([...order,j])}>{labels[j]}</button>)}</div>
        <div className="flex gap-4 text-sky"><button onClick={()=>add(order.slice(0,-1))}>Отменить шаг</button><button onClick={()=>add([])}>Сначала</button></div>
        {order.length===6&&<p style={{color:solved?mint:pink}}>{solved?'Цикл собран верно.':'Исправь выделенные стадии. '+stages[Math.max(0,order.findIndex((v,k)=>v!==k)-1)][2]}</p>}
      </Panel>}
    </>}
    <Quiz q="Что получится после мейоза материнской клетки спор папоротника?" opts={['Гаметы n','Споры n','Споры 2n']} ok={1} why="Мейоз в спорангии уменьшает число наборов хромосом вдвое. Гаметы образуются позднее на заростке."/>
  </>
}
const scenes:Record<string,()=>JSX.Element>={evolution:Evolution,genetics:Genetics,botany:Botany,ecology:Ecology,zoology:Zoology,plantcycles:Cycles}
export default function Nature({id}:{id:string}){
  const Scene=scenes[id]
  const [version,reset]=useState(0)
  if(!Scene)return null
  return <section className="min-w-0 space-y-4 rounded-2xl border border-sky/20 bg-ink-surface/60 p-3 md:p-6">
    <div className="flex items-center justify-between gap-2 text-xs text-slate-400"><span>Учебная модель · схемы вне масштаба</span><button className="text-sky" onClick={()=>reset(version+1)}>Сбросить опыт</button></div>
    <Scene key={id+version}/>
  </section>
}
