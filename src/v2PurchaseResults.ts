import type {SavedData} from './v2DataStore';
import {multiInvestment} from './multiInvestment';
import {investmentOutlay} from './investmentOutlay';
import type {PurchasePlan} from './purchasePlan';

export function calculateV2PurchaseResults(data:SavedData,plan:PurchasePlan|undefined,invalid=false){
 if(invalid)return {result:null,error:'入力内容を確認してください。入力エラー中は結果を表示しません。'};
 if(!plan||!plan.items.length)return {result:null,error:'購入する物件を追加してください。'};
 if(!['optimistic','pessimistic'].includes(plan.forecast))return {result:null,error:'標準予測の保存・計算接続は未対応です。別の予測への自動置換は行いません。'};
 try{const result=multiInvestment(data.portfolio,data.profile,data.projection,plan,{respectFirstPurchaseDate:true});return {result,outlay:investmentOutlay(result.rows),error:''};}
 catch(error){return {result:null,error:error instanceof Error?error.message:'計算できませんでした。'};}
}
