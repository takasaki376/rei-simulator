import {selectedManagementCompany,type Portfolio} from './portfolio';

// Display only: never reorder saved properties or purchase-plan items.
export function propertyDisplayOrder(portfolio:Portfolio){
 const companies=new Map(portfolio.properties.map(entry=>[entry.id,selectedManagementCompany(portfolio,entry.id)]));
 const companyIndexes=new Map(portfolio.managementCompanies?.map((company,index)=>[company.id,index]));
 return portfolio.properties.map((entry,index)=>({entry,index})).sort((a,b)=>{
  const left=companies.get(a.entry.id),right=companies.get(b.entry.id);
  if(!left||!right)return left?-1:right?1:a.index-b.index;
  if(left.id===right.id)return a.index-b.index;
  return left.name.localeCompare(right.name,'ja',{numeric:true})||(companyIndexes.get(left.id)!-companyIndexes.get(right.id)!);
 }).map(({entry})=>entry);
}
