import {useEffect,useMemo,useState} from 'react'
import {mtParts,cpParts,Diagram,baseColors} from './Cells'
import Viewer from './Viewer'

function useSteps(total:number){
 const [step,set]=useState(0),[auto,run]=useState(false)
 const jump=(i:number)=>{run(false);set(i)}
 useEffect(()=>{
   if(!auto)return
   if(step>=total-1){run(false);return}
   const timer=setTimeout(()=>set(step+1),2800)
   return ()=>clearTimeout(timer)
 },[step,auto,total])
 return {step,jump,buttons:<div className="lab-tabs my-3">
 <button onClick={()=>jump(0)}>Сначала</button><button disabled={!step} onClick={()=>jump(step-1)}>Назад</button>
 <button onClick={()=>{if(step===total-1)set(0);run(!auto)}}>{auto?'Пауза':'Запустить'}</button>
 <button disabled={step>=total-1} onClick={()=>jump(step+1)}>Следующий шаг</button>
 <span>{step+1} / {total}</span></div>}
}
const light=[
 ['outer','От листа к пластиде','В клетках мезофилла свет достигает хлоропластов. Внутри их двойной оболочки находится строма.'],
 ['grana','Фотолиз воды','На мембране тилакоида свет возбуждает фотосистему II. Вода отдаёт электроны. Выделяется молекулярный кислород.'],
 ['lam','Энергия света','Перенос электронов создаёт протонный градиент. АТФ-синтаза образует АТФ. После фотосистемы I электроны используются для восстановления НАДФ⁺.'],
 ['stroma','Цикл Кальвина','В строме фиксируется CO₂. Для синтеза триоз нужны АТФ и НАДФН световой стадии. Без их поступления фиксация замедляется.']
]
const resp=[
 ['outer','Гликолиз · вне митохондрии','В цитозоле из глюкозы образуются две молекулы пирувата. Чистый выход гликолиза — две АТФ.'],
 ['matrix','Окисление пирувата','В матриксе образуются ацетил-КоА, CO₂ и НАДН.'],
 ['matrix','Цикл Кребса','В матриксе окисляются ацетильные группы. Выделяется CO₂, восстановленные переносчики доставляют электроны к дыхательной цепи.'],
 ['fold','Перенос электронов','Комплексы внутренней мембраны переносят H⁺ из матрикса в межмембранное пространство. Кислород принимает электроны и вместе с протонами образует воду.'],
 ['fold','АТФ-синтаза','Протоны возвращаются в матрикс через АТФ-синтазу. Энергия градиента используется для синтеза АТФ из АДФ и фосфата. Суммарный выход зависит от условий.']
]
function Experiment(){
 const names=['Освещённость','Содержание CO₂','Температура']
 const [vars,set]=useState([40,70,55]),[axis,xset]=useState(0)
 const factors=(v:number[])=>[Math.min(1,v[0]/80),Math.min(1,v[1]/85),Math.max(0,1-((v[2]-55)/55)**2)]
 const rate=(v:number[])=>Math.min(...factors(v))
 const y=rate(vars)
 return <section className="rounded-xl border border-ink-700 p-4">
 <h3>Опыт с одним фактором</h3>
 <p>Выбери ось опыта. Остальные настройки при перемещении ползунка остаются постоянными.</p>
 {names.map((name,i)=><div key={name} className="lab-tabs my-2"><button onClick={()=>xset(i)} aria-pressed={i===axis}>{name}</button>
 <input type="range" aria-label={name} value={vars[i]} onChange={e=>{xset(i);set(vars.map((n,j)=>j===i?+e.target.value:n))}}/>{vars[i]}</div>)}
 <svg viewBox="0 0 380 190" className="mx-auto w-full max-w-2xl" aria-label="График условной скорости">
 <path d="M36 30V148H350 M36 89H350 M36 30H350" stroke="#42607c" fill="none"/>
 <g fill="#cbe7fa" fontSize="11"><text x="5" y="16">Скорость, усл. ед.</text><text x="6" y="35">100</text><text x="19" y="150">0</text><text x="338" y="164">100</text><text x="194" y="181" textAnchor="middle">{names[axis]}, усл. ед.</text></g>
 <polyline points={Array.from({length:101},(_,i)=>(36+i*3.14)+','+(148-118*rate(vars.map((n,j)=>j===axis?i:n)))).join(' ')} fill="none" stroke="#28e4c0" strokeWidth="3"/>
 <circle cx={36+3.14*vars[axis]} cy={148-118*y} r="5" fill="#ffb45a"/></svg>
 <p aria-live="polite">Скорость {Math.round(100*y)} из 100. Ограничение — {names.filter((_,i)=>factors(vars)[i]===y).join(', ').toLowerCase()}. На плато добавление света или CO₂ уже не ускоряет процесс.</p>
 <small>Условная модель минимума трёх факторов. Оси без физических единиц, температура задана относительной шкалой. Это не экспериментальные данные.</small>
 </section>
}

export default function Processes({id}:{id:string}){
 const photo=id==='photosynthesis',steps=photo?light:resp
 const {step,jump,buttons}=useSteps(steps.length)
 const [selected,choose]=useState('')
 const parts=useMemo(()=>photo?cpParts():mtParts(),[photo])
 useEffect(()=>choose(''),[step])
 const [part,title,text]=steps[step]
 if(id==='protein')return <Protein/>
 return <section>
 <div className="lab-tabs">{steps.map((s,i)=><button key={i} aria-pressed={step===i} onClick={()=>jump(i)}>{i+1} · {s[1]}</button>)}</div>
 {buttons}<p aria-live="polite"><strong className="text-aqua">{title}. </strong>{text}</p>
 <div className="my-3 rounded-xl bg-ink-800 p-4 text-center">
 {photo?['Лист → мезофилл → клетка → хлоропласт','Свет + H₂O → O₂ ↑ + H⁺ + электроны','Тилакоид → АТФ и НАДФН → строма','CO₂ → цикл Кальвина → триозы'][step]:
 ['Цитозоль · глюкоза → пируват → митохондрия','Пируват → ацетил-КоА → цикл Кребса','НАДН и ФАДН₂ → дыхательная цепь','Матрикс → H⁺ → межмембранное пространство','Межмембранное пространство → H⁺ через АТФ-синтазу → матрикс'][step]}</div>
 {!photo&&step>=3&&<svg viewBox="0 0 400 154" className="mx-auto w-full max-w-xl">
 <rect x="0" y="63" width="400" height="23" fill="#4a8299"/>
 <g fill="#f4f9ff" fontSize="12"><text x="12" y="15">Межмембранное пространство</text><text x="12" y="145">Матрикс</text>
 {Array.from({length:10},(_,i)=><text x={8+i*39} y="40" key={i} fill="#ffcf61">H⁺</text>)}
 <rect x="34" y="54" width="150" height="41" rx="10" fill="#16506a"/><text x="43" y="79">Дыхательная цепь</text>
 <path d="M276 54h29v42q30 34-14 34t-15-34Z" fill="#0f816d"/><text x="312" y="62">АТФ-синтаза</text>
 <path d={step===3?'M167 118V42l-7 10m7-10 7 10':'M290 42v69l-7-10m7 10 7-10'} stroke="#ffcf61" strokeWidth="4" fill="none"/>
 <text x="25" y="119">O₂ + e⁻ + H⁺ → H₂O</text><text x="263" y="145">АДФ + Фн → АТФ</text></g></svg>}
 <Viewer title={photo?'Хлоропласт':'Митохондрия'} parts={parts} active={selected||(!photo&&!step?'':part)} onSelect={choose} fallback={<Diagram parts={parts} active={selected||part}/>}/>
 {photo&&<Experiment/>}
 </section>
}
const codes:Record<string,string>={AUG:'Мет',GCU:'Ала',UUU:'Фен',GGA:'Гли',AAA:'Лиз',UGG:'Трп',UAA:'Стоп',UGA:'Стоп',UAG:'Стоп'}
const comp=(s:string)=>Array.from(s,c=>({A:'T',T:'A',C:'G',G:'C',U:'A'}[c])).join('')
function Protein(){
 const [mode,set]=useState(0),[sample,pick]=useState(0)
 const seq=['ATGGCTTTTTAA','ATGGGAAAATGA','ATGTGGGCTTAG'][sample]
 const rna=seq.replace(/T/g,'U'),codons=rna.match(/.../g)!
 const {step,jump,buttons}=useSteps(4)
 const [draft,write]=useState(''),[checked,check]=useState(false)
 const n=(step+1)*3
 const anticodon=comp(codons[step]).replace(/T/g,'U')
 const ans=mode===0?seq:mode===1?rna:step===3?'СТОП':anticodon
 function clear(){write('');check(false)}
 useEffect(clear,[step,sample,mode])
 const row=(label:string,s:string,reverse=false)=><div className="my-2">
 <small>{label}</small>
 <div style={{fontFamily:'monospace',fontSize:'clamp(13px,3vw,23px)'}}>{reverse?'3′ ':'5′ '}{Array.from(s,(c,i)=><b key={i} style={{color:baseColors[c],marginRight:i%3===2?6:0,background:Math.floor(i/3)===step?'#23435a':''}}>{c}</b>)}{reverse?' 5′':' 3′'}</div></div>
 const [opened,reveal]=useState(false)
 return <div>
 <div className="lab-tabs">{['Репликация','Транскрипция','Трансляция'].map((v,i)=><button key={v} aria-pressed={mode===i} onClick={()=>{set(i);jump(0);reveal(false)}}>{v}</button>)}</div>
 <label className="my-3 block">Пример <select value={sample} onChange={e=>{pick(+e.target.value);jump(0);reveal(false)}}>{[1,2,3].map(i=><option key={i} value={i-1}>№ {i}</option>)}</select></label>
 {mode===2?row('мРНК · считывание →',rna):row('Матричная цепь ДНК · чтение →',comp(seq),true)}
 <p>{['Запиши новую цепь ДНК от 5′ к 3′.','Запиши РНК от 5′ к 3′ по показанной матрице.',step===3?'Какой сигнал даёт последний кодон? Введи СТОП.':'Напиши антикодон в направлении 3′ → 5′.'][mode]}</p>
 <div className="lab-tabs my-3"><input aria-label="Ответ" placeholder="Латинские A, C, G, T или U" value={draft} onChange={e=>{write(e.target.value);check(false)}}/><button onClick={()=>{check(true);reveal(true)}}>Проверить</button><button onClick={()=>reveal(!opened)}>{opened?'Скрыть разбор':'Разобрать по шагам'}</button></div>
 {checked&&<p role="status">{draft.toUpperCase().replace(/\s/g,'')===ans?'Верно':('Ответ — '+ans+'. '+(draft.toUpperCase().split('').reverse().join('')===ans?'Проверь направление чтения.':mode===2?'Антикодон комплементарен кодону и антипараллелен ему.':'Строй по матрице, соблюдая комплементарность.'))}</p>}
 {opened&&<>
 {buttons}
 {mode!==2&&row(mode===0?'Новая ведущая цепь →':'Транскрипт →',(mode===0?seq:rna).slice(0,n))}
 {mode===1&&row('Кодирующая ДНК',seq)}
 {mode===0?<><svg viewBox="0 0 360 156" className="w-full max-w-xl">
 <g strokeWidth="4" fill="none"><path d={`M20 26H${n*20}L${n*20+50} 68H341M20 130H${n*20}L${n*20+50} 90H341`} stroke="#55bbfe"/>
 <path stroke="#40e6bb" d={`M20 40H${n*20}l-6 -5m6 5-6 5`}/>
 {Array.from({length:step+1},(_,i)=><path key={i} d={`M${60*(i+1)} 115h-38l6 -5m-6 5 6 5`} stroke="#ffba62"/>)}</g>
 <g fill="white" fontSize="11"><text x="9" y="15">3′ · матрица ведущей цепи</text><text x="9" y="62">5′ → 3′</text><text x="9" y="102">3′ ← 5′</text><text x="9" y="148">5′ · фрагменты Оказаки над матрицей</text></g></svg>
 <p>Вилка движется вправо. Верхняя дочерняя цепь растёт непрерывно, нижняя — фрагментами, каждый от 5′ к 3′. После соединения фрагментов обе копии содержат одну старую и одну новую цепь.</p></>:mode===1?<p>РНК-полимераза читает матрицу 3′ → 5′. Продукт совпадает с кодирующей цепью по порядку оснований с заменой T на U.</p>:<>
 <div className="rounded-xl border border-aqua/50 bg-ink-800 p-4">
 <svg viewBox="0 0 340 163" className="w-full max-w-lg" aria-label="Схема рибосомы и тРНК">
 <g transform={`translate(${52+step*76} 0)`}>
 <ellipse cy="95" rx="47" ry="42" fill="#1f797b"/><ellipse cy="139" rx="41" ry="16" fill="#28519b"/>
 {step<3?<><path d="M-17 94H17M0 94V45M-15 66H15" stroke="#f4c069" strokeWidth="7" strokeLinecap="round"/><text y="112" fill="white" fontSize="12" textAnchor="middle">{anticodon}</text></>:<text y="88" textAnchor="middle" fill="white" fontSize="13">Стоп</text>}</g>
 <path d="M14 121H326" stroke="#56d2ce" strokeWidth="3"/>
 {codons.map((c,i)=><text key={i} x={52+i*76} y="138" fontSize="13" fill="white" textAnchor="middle">{c}</text>)}
 {codons.slice(0,Math.min(3,step+1)).map((c,i)=><g key={i} transform={`translate(${52+Math.min(2,step)*76-i*37} ${35-i*5})`}><circle r="17" fill="#ffc270"/><text textAnchor="middle" y="4" fontSize="11" fill="#151629">{codes[codons[Math.min(step,2)-i]]}</text></g>)}
 </svg>
 Рибосома · {codons[step]} → {codes[codons[step]]}
 {step!==3?row('тРНК · антикодон',anticodon,true):<p>Для стоп-кодона нет тРНК. Фактор терминации освобождает цепь.</p>}
 Полипептид · {codons.slice(0,Math.min(3,step+1)).map(c=>codes[c]).join(' — ')}</div>
 <p>Первый AUG задаёт старт и кодирует метионин. Фрагмент таблицы генетического кода для примеров</p>
 <div className="lab-tabs">{Object.entries(codes).map(([k,v])=><span key={k}>{k} · {v}</span>)}</div></>}
 </>}
 </div>
}
