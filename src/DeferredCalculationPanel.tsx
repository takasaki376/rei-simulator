import {Component,createContext,useContext,useEffect,useMemo,useRef,useState,type ReactNode} from 'react';

type Completion={complete:()=>void;uncomputed:()=>void};
const CalculationContext=createContext<Completion|null>(null);
// A mounted result explicitly acknowledges successful calculation of its inputs.
// Merely queuing or rendering a snapshot never clears the dirty flag.
export function useCalculationCompletion(valid:boolean){
 const completion=useContext(CalculationContext);
 useEffect(()=>{if(valid)completion?.complete();else completion?.uncomputed();},[valid,completion]);
}
class CalculationErrorBoundary extends Component<{children:ReactNode;onError:()=>void;ticketId:number},{failed:boolean;ticketId:number}>{
 state={failed:false,ticketId:0};
 static getDerivedStateFromProps(props:{ticketId:number},state:{ticketId:number}){return props.ticketId!==state.ticketId?{failed:false,ticketId:props.ticketId}:null;}
 static getDerivedStateFromError(){return {failed:true};}
 componentDidCatch(){this.props.onError();}
 render(){return this.state.failed?<p role="alert">計算を完了できませんでした。入力条件を確認して再計算してください。</p>:this.props.children;}
}
type Ticket={element:ReactNode;revision:unknown;attempt:number;id:number};
type Stamp={revision:unknown;attempt:number};
export function DeferredCalculationPanel({active,children,revision=children}:{active:boolean;children:ReactNode;revision?:unknown}){
 const [ticket,setTicket]=useState<Ticket|null>(null);
 const [completed,setCompleted]=useState<Stamp|null>(null);
 const [stalled,setStalled]=useState<Stamp|null>(null);
 const [attempt,setAttempt]=useState(0);
 const sequence=useRef(0),latest=useRef<Stamp>({revision,attempt});
 latest.current={revision,attempt};
 const dirty=completed?.revision!==revision||completed?.attempt!==attempt;
 const failed=stalled?.revision===revision&&stalled?.attempt===attempt;
 const pending=active&&dirty&&!failed;
 const completion=useMemo<Completion>(()=>({
  complete:()=>{if(ticket&&latest.current.revision===ticket.revision&&latest.current.attempt===ticket.attempt){setCompleted({revision:ticket.revision,attempt:ticket.attempt});setStalled(null);}},
  uncomputed:()=>{if(ticket&&latest.current.revision===ticket.revision&&latest.current.attempt===ticket.attempt)setStalled({revision:ticket.revision,attempt:ticket.attempt});},
 }),[ticket]);
 useEffect(()=>{
  if(!active||(ticket?.revision===revision&&ticket?.attempt===attempt))return;
  let second=0,timer=0;
  const first=requestAnimationFrame(()=>{second=requestAnimationFrame(()=>{timer=window.setTimeout(()=>{
   setStalled(null);setTicket({element:children,revision,attempt,id:++sequence.current});
  },0);});});
  return ()=>{cancelAnimationFrame(first);cancelAnimationFrame(second);clearTimeout(timer);};
 },[active,revision,attempt,ticket,children]);
 // A missing completion signal must never leave old data looking current.
 useEffect(()=>{
  if(!active||!dirty||failed)return;
  const timer=setTimeout(()=>setStalled({revision,attempt}),5000);
  return ()=>clearTimeout(timer);
 },[active,dirty,failed,revision,attempt]);
 return <div className="deferred-calculation" aria-busy={pending} data-calculation-state={dirty?'uncomputed':'computed'}>
  {pending&&<div className="calculation-loading" role="status" aria-live="polite"><span className="calculation-spinner" aria-hidden="true"/>シミュレーションを計算しています…</div>}
  {active&&dirty&&!pending&&<div className="calculation-stale" role="alert"><div><strong>未計算</strong><p>最新の入力に対する計算完了を確認できていません。表示中の数値は最新ではない可能性があります。</p></div><button type="button" className="primary-button" onClick={()=>{setStalled(null);setAttempt(n=>n+1);}}>再計算</button></div>}
  <div className={dirty?'calculation-pending':undefined}>
   <CalculationContext.Provider value={completion}>
    {ticket&&<CalculationErrorBoundary ticketId={ticket.id} onError={completion.uncomputed}>{ticket.element}</CalculationErrorBoundary>}
   </CalculationContext.Provider>
  </div>
 </div>;
}
