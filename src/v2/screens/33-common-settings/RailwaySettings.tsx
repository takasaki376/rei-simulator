'use client';
import {useRef,useState} from 'react';
import {useData} from '../../common/data/DataContext';
import {rememberRailway,type RailwayLine} from '../../../railwayCatalog';
import {Card} from '../../common/ui/components';

export function RailwaySettings(){
 const c=useData(),catalog=c.data!.portfolio.railwayCatalog??[];
 const [selected,setSelected]=useState(''),[lineName,setLineName]=useState(''),[stationName,setStationName]=useState(''),[error,setError]=useState('');
 const stationInput=useRef<HTMLInputElement>(null);
 const line=catalog.find(x=>x.id===selected)??catalog[0];
 function update(fn:(lines:RailwayLine[],p:any)=>void){c.edit('portfolio',p=>{p.railwayCatalog??=[];fn(p.railwayCatalog,p);});}
 function addLine(){
   const name=lineName.trim();if(!name)return;
   if(catalog.some(x=>x.name===name)){setError(`路線「${name}」は既に登録されています。`);return;}
   setError('');update((lines,p)=>{p.railwayCatalog=rememberRailway(lines,name,'',()=>crypto.randomUUID());});setLineName('');
 }
 function addStation(){
   const name=stationName.trim();if(!line||!name)return;
   if(line.stations.some(x=>x.name===name)){setError(`駅「${name}」は${line.name}に既に登録されています。`);return;}
   setError('');update((lines,p)=>{p.railwayCatalog=rememberRailway(lines,line.name,name,()=>crypto.randomUUID());});
   setStationName('');stationInput.current?.focus();
 }
 function rename(id:string,stationId:string|undefined,value:string){
   const name=value.trim();
   if(!name){setError('名前を入力してください。');return;}
   const l=catalog.find(x=>x.id===id)!;
   if(stationId?l.stations.some(x=>x.id!==stationId&&x.name===name):catalog.some(x=>x.id!==id&&x.name===name)){setError('同じ名前が登録されています。');return;}
   setError('');
   update((lines,p)=>{
     const target=lines.find(x=>x.id===id)!;
     const old=stationId?target.stations.find(x=>x.id===stationId)!.name:target.name;
     for(const entry of p.properties){
       if(entry.facts.railwayLine===target.name&&(!stationId||entry.facts.nearestStation===old))
         entry.facts[stationId?'nearestStation':'railwayLine']=name;
     }
     if(stationId)target.stations.find(x=>x.id===stationId)!.name=name;else target.name=name;
   });
 }
 function remove(id:string,stationId?:string){
   if(!confirm(stationId?'この駅を候補から削除しますか？ 物件の登録値は残ります。':'この路線と配下の駅を候補から削除しますか？ 物件の登録値は残ります。'))return;
   update(lines=>{
     const i=lines.findIndex(x=>x.id===id);
     if(stationId)lines[i].stations=lines[i].stations.filter(x=>x.id!==stationId);else lines.splice(i,1);
   });
 }
 return <section className="v2-railway-settings">
  <p>変更は自動保存されます。名称の更新は、その路線・駅を選択した物件にも反映します。候補の削除では物件の登録値は消しません。</p>
  {error&&<p role="alert" className="v2-tax-error">{error}</p>}
  <Card title="路線" className="v2-railway-card">
   <div className="v2-actions">
    <label className="v2-field"><span>追加する路線名</span>
     <input aria-label="追加する路線名" maxLength={150} value={lineName} onChange={e=>setLineName(e.target.value)}/></label>
    <button className="v2-button" disabled={!lineName.trim()} onClick={addLine}>路線を追加</button>
   </div>
   {catalog.length===0
    ?<p className="v2-muted">路線は未登録です。上の欄から路線を追加してください。</p>
    :<div className="v2-table-scroll"><table className="v2-table v2-railway-table">
      <thead><tr><th>路線名</th><th>操作</th></tr></thead>
      <tbody>{catalog.map(l=><tr key={l.id}>
       <td data-label="路線名"><input aria-label={`路線名 ${l.name}`} maxLength={150} key={l.name} defaultValue={l.name} onBlur={e=>rename(l.id,undefined,e.target.value)}/></td>
       <td data-label="操作"><button className="v2-button" onClick={()=>setSelected(l.id)}>駅を編集</button>
        <button className="v2-button" onClick={()=>remove(l.id)}>路線を削除</button></td>
      </tr>)}</tbody></table></div>}
  </Card>
  <Card title="駅" className="v2-railway-card">
   <label className="v2-field"><span>駅を編集する路線</span>
    <select aria-label="駅を編集する路線" value={line?.id??''} onChange={e=>setSelected(e.target.value)}>
     <option value="" disabled>先に路線を登録してください</option>
     {catalog.map(l=><option key={l.id} value={l.id}>{l.name}</option>)}
    </select></label>
   <div className="v2-actions">
    <label className="v2-field"><span>追加する駅名</span>
     <input ref={stationInput} aria-label="追加する駅名" value={stationName} maxLength={150} disabled={!line}
      onKeyDown={e=>{if(e.key==='Enter'&&!e.nativeEvent.isComposing&&e.keyCode!==229){e.preventDefault();addStation();}}}
      onChange={e=>setStationName(e.target.value)}/></label>
    <button className="v2-button" disabled={!line||!stationName.trim()} onClick={addStation}>駅を追加</button>
   </div>
   {!line
    ?<p className="v2-muted">路線が未登録のため、駅は追加できません。先に路線を登録してください。</p>
    :line.stations.length===0
     ?<p className="v2-muted">{line.name}の駅は未登録です。上の欄から駅を追加してください。</p>
     :<div className="v2-table-scroll"><table className="v2-table v2-railway-table">
       <thead><tr><th>順番</th><th>駅名</th><th>操作</th></tr></thead>
       <tbody>{line.stations.map((s,i)=><tr key={s.id}>
        <td data-label="順番">{i+1}</td>
        <td data-label="駅名"><input aria-label={`駅名 ${s.name}`} key={s.name} defaultValue={s.name} maxLength={150} onBlur={e=>rename(line.id,s.id,e.target.value)}/></td>
        <td data-label="操作">
         {([-1,1] as const).map(delta=><button className="v2-button" key={delta} aria-label={`${s.name}を${delta<0?'上':'下'}へ`}
           disabled={i+delta<0||i+delta>=line.stations.length}
           onClick={()=>update(lines=>{const a=lines.find(x=>x.id===line.id)!.stations;[a[i],a[i+delta]]=[a[i+delta],a[i]];})}>
           {delta<0?'上へ ↑':'下へ ↓'}</button>)}
         <button className="v2-button" onClick={()=>remove(line.id,s.id)}>駅を削除</button>
        </td>
       </tr>)}</tbody></table></div>}
  </Card>
 </section>;
}
