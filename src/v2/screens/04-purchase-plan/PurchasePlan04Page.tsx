'use client';
import {PurchasePlanScreen} from './PurchasePlanScreen';
import {useEffect,useState} from 'react';
import {defaultProfile,defaultProjection} from "../../../calculator";
import {normalizePortfolio} from "../../../portfolio";
import type {SavedData} from "../../../v2DataStore";
import type {PurchasePlan} from '../../../purchasePlan';
import {useData} from "../../common/data/DataContext";
import {useCostDesignState} from "../../common/preview/CostDesignPages";

function previewData(state:string):SavedData{
 const p=normalizePortfolio(undefined),base=p.properties[0];
 p.properties=['中野レジデンス','三軒茶屋ハイツ','大宮ガーデン'].map((name,i)=>({...structuredClone(base),id:`demo-${i}`,facts:{...structuredClone(base.facts),name,price:2400+i*700,rent:100000+i*12000,constructionYear:2017-i*3,constructionMonth:3,acquisitionYear:2027,acquisitionMonth:6},managementCompanyId:null}));
 const plan:PurchasePlan={forecast:'optimistic',items:p.properties.map((entry,i)=>({propertyId:entry.id,year:2027+i*4,month:6,initialCash:state.includes('初期自己負担0円')?0:null,buildingAtPurchase:state.includes('築年数を維持')?'sameAge':'registered',saleDate:{year:2035+i*9,month:9}})),prepayments:state.includes('繰上返済なし')?[]:[{id:'demo-payment',targetPropertyId:'demo-0',funding:'owner',year:2032,month:6,amount:1000000}]};
 if(state.includes('計算エラー'))plan.items[1].propertyId=plan.items[0].propertyId;
 if(state.includes('結果なし'))plan.items=[];
 if(state.includes('入力不足')){plan.items[0].year=0;plan.items[0].month=0;delete p.properties[0].facts.constructionYear;}
 if(state.includes('入力エラー'))plan.items[0].initialCash=-100;
 if(state.includes('充当額0円'))plan.prepayments![0].year=2040;
 if(state.includes('全額0円')){p.finance={...p.finance,down:0,rate:0};plan.prepayments=[];for(const row of plan.items)row.initialCash=0;for(const entry of p.properties)Object.assign(entry.facts,{price:0,rent:0,closing:0,acquisitionTax:0,propertyTaxAnnual:0,insuranceBilling:{amount:0,period:'month',years:1},costs:{management:0,reserve:0,agency:0,accountant:0,tax:0,insurance:0,other:0},repairUnits:{},repairEvents:[]});}
 p.purchasePlans=[{id:'demo-plan',name:'段階購入・３物件プラン',plan}];p.selectedPurchasePlanId='demo-plan';p.purchasePlan=plan;
 return {portfolio:p,profile:defaultProfile,projection:{...defaultProjection,startYear:2026,horizon:30}};
}
export function PurchasePlan04Page({preview=false}:{preview?:boolean}){
 const c=useData(),state=useCostDesignState(),[demo,setDemo]=useState(()=>previewData(''));
 useEffect(()=>{if(preview)setDemo(previewData(state));},[state,preview]);
 const data=preview?demo:c.data;if(!data)return null;
 const plans=data.portfolio.purchasePlans??[],selected=plans.find(p=>p.id===data.portfolio.selectedPurchasePlanId)??plans[0];
 const edit=(fn:(data:SavedData)=>void)=>{if(preview)setDemo(prev=>{const next=structuredClone(prev);fn(next);return next;});else c.edit('portfolio',p=>{const next={...data,portfolio:p};fn(next);});};
 return <PurchasePlanScreen key={`${selected?.id??'none'}:${preview?state:''}:${c.revision}`} data={data} selectedId={selected?.id} preview={preview} state={preview?state:''} invalid={Object.values(c.invalid).some(Boolean)} saveError={preview?(state.includes('別の画面')?'別画面で変更':state.includes('保存できません')?'保存できませんでした':''):c.error} saving={preview?state.includes('保存中'):c.dirty} reset={()=>{if(preview)setDemo(previewData(state));else c.reset();}} edit={edit} openProperty={(id,target='/v2')=>{if(!preview&&c.selectProperty(id))location.assign(target);else if(preview)location.assign(target+'?preview=design');}}/>;
}
