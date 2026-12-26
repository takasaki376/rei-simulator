'use client';
import {useMemo} from 'react';
import {calculateV2PurchaseResults} from "../../../v2PurchaseResults";
import {useData} from "../data/DataContext";
export function usePlanResult(){const c=useData(),data=c.data,plans=data?.portfolio.purchasePlans??[],selected=plans.find(p=>p.id===data?.portfolio.selectedPurchasePlanId)??plans[0],plan=selected?.plan??data?.portfolio.purchasePlan;const calculated=useMemo(()=>data?calculateV2PurchaseResults(data,plan,Object.values(c.invalid).some(Boolean)):{result:null,error:'保存データを読み込んでください。'},[data,plan,c.invalid]);return {...calculated,name:selected?.name??'購入計画',plan};}
export {RepaymentComparison43DataPage as RepaymentComparisonDataPage} from "../../screens/43-repayment-comparison/RepaymentComparison43DataPage";
export {PlanStatements44DataPage as PlanStatementsDataPage} from "../../screens/44-plan-statements/PlanStatements44DataPage";
