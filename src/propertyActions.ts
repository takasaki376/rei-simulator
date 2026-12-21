import {addProperty,type Portfolio} from './portfolio';
export function propertyDeletionReason(p:Portfolio,id:string){
 if(!p.properties.some(x=>x.id===id))return '物件が見つかりません。';
 const plans=[...(p.purchasePlans??[]).map(x=>({name:x.name,plan:x.plan})),...(p.purchasePlan&&!p.purchasePlans?.some(x=>JSON.stringify(x.plan)===JSON.stringify(p.purchasePlan))?[{name:'保存済み購入計画',plan:p.purchasePlan}]:[])];
 const used=plans.filter(({plan})=>plan.items.some(x=>x.propertyId===id)||plan.prepayments?.some(x=>x.targetPropertyId===id||x.funding==='property'&&x.sourcePropertyId===id));
 if(used.length)return `購入計画で使用中のため削除できません（${[...new Set(used.map(x=>x.name))].join('、')}）。`;
 return p.properties.length===1?'物件は１件以上必要です。':'';
}
export function deleteRegisteredProperty(p:Portfolio,id:string):Portfolio{const reason=propertyDeletionReason(p,id);if(reason)throw Error(reason);const properties=p.properties.filter(x=>x.id!==id);return {...p,properties,selectedId:p.selectedId===id?properties[0].id:p.selectedId};}
export function registerNewProperty(p:Portfolio,id:string){return addProperty(p,id);}
export function duplicateRegisteredProperty(p:Portfolio,sourceId:string,id:string,name:string,copyNotes:boolean):Portfolio{
 const source=p.properties.find(x=>x.id===sourceId);
 if(!source)throw Error('物件が見つかりません。');
 if(!name.trim())throw Error('複製後の物件名を入力してください。');
 if(p.properties.some(x=>x.id===id))throw Error('同じIDの物件が存在します。');
 const next=addProperty({...p,selectedId:sourceId},id,true),copy=next.properties[next.properties.length-1];
 copy.facts.name=name.trim();
 if(!copyNotes&&copy.facts.assessment){delete copy.facts.assessment.documents;delete copy.facts.assessment.evidence;delete copy.facts.assessment.checkedOn;delete copy.facts.assessment.notes;}
 return next;
}
