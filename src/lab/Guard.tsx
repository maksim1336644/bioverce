import {Component,ReactNode} from 'react'
export default class Guard extends Component<{children:ReactNode;hint:string}>{
 state={failed:false}
 static getDerivedStateFromError(){return {failed:true}}
 render(){return this.state.failed?<div role="alert" className="rounded-xl border border-ink-700 p-4">
 <p>Не удалось открыть интерактивный вид. {this.props.hint}</p>
 <button onClick={()=>location.reload()}>Повторить загрузку</button>
 </div>:this.props.children}
}
