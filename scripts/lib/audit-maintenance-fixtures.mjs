export function fixture16(name,c,p,m){
 const settings={...c.defaultProjection,startYear:2026,horizon:35,saleAfterMonths:420},facts={...c.defaultProperty,name:'中野レジデンス',price:2400,rent:100000,structure:'rc',constructionYear:2019,constructionMonth:4,propertyType:'condominium',repairUnits:{aircon:2,water:1},repairEnrollment:{enabled:true,startDate:'2028-04-01'},repairEvents:[{id:'old1',name:'外壁・屋根の塗装',year:2036,month:6,amount:500000,second:{year:2051,month:6}},{id:'old2',name:'給排水設備の補修',year:2040,month:10,amount:300000}]},portfolio=p.normalizePortfolio(null,facts,2026,settings),company=m.newManagementCompany('audit-company','青葉プロパティ'),actions=[];
 portfolio.repairTargets=[{id:'aircon',name:'エアコン交換',scope:'all',firstAge:10,interval:10,unitCost:150000},{id:'water',name:'給湯器交換',scope:'all',firstAge:12,interval:12,unitCost:180000},{id:'exterior',name:'外壁塗装',scope:'apartmentBuilding',firstAge:15,interval:15,unitCost:1500000}];
 company.equipmentWarranty={provided:true,amount:500,period:'month',coverage:[{targetId:'aircon',mode:'full',limit:0},{targetId:'water',mode:'limited',limit:100000}]};portfolio.managementCompanies=[company];portfolio.properties[0].managementCompanyId=company.id;const f=portfolio.properties[0].facts;
 if(name.includes('未加入'))f.repairEnrollment.enabled=false;
 // These SVG filenames say uninsured/zero, but the drawings retain enrollment and 500 yen.
 if(name.includes('保証未加入・月額0円')||name.includes('未加入・保証条件を保持')){f.repairEnrollment.enabled=true;company.equipmentWarranty.amount=500;if(!name.endsWith('-480.svg'))f.repairEvents=[];}
 if(name.includes('全額保証')){company.equipmentWarranty.coverage=portfolio.repairTargets.map(t=>({targetId:t.id,mode:'full',limit:0}));f.repairEvents=[];}
 if(name.includes('一棟'))f.propertyType='apartmentBuilding',f.repairUnits.exterior=1;
 if(name.includes('会社の保証提供なし'))company.equipmentWarranty.provided=false;
 if(name.includes('委託先未設定'))portfolio.properties[0].managementCompanyId=null;
 if(name.includes('以前の物件別')||name.includes('保証条件を保持')){f.repairWarranty={enabled:false,amount:1200,period:'month',coverage:[{targetId:'aircon',mode:'limited',limit:50000}]};}
 if(name.includes('建築年月未登録'))delete f.constructionYear,delete f.constructionMonth;
 if(name.includes('台数すべて0'))f.repairUnits={aircon:0,water:0,exterior:0};
 if(name.includes('保有期間内の故障予定なし')){settings.horizon=2;settings.saleAfterMonths=24;portfolio.properties[0].projection={...settings};f.repairEvents=[];}
 if(name.includes('旧予定なし'))f.repairEvents=[];
 if(name.includes('初回のみ'))f.repairEvents=f.repairEvents.slice(0,1),delete f.repairEvents[0].second;
 if(name.includes('複数3件')){f.repairEvents[1].second={year:2055,month:10,amount:350000};f.repairEvents.push({id:'old3',name:'室内建具の調整',year:2045,month:1,amount:400000});}
 if(name.includes('旧予定・期間外')){settings.saleAfterMonths=291;portfolio.properties[0].projection={...settings};f.repairEvents=[{id:'old1',name:'外壁・屋根の塗装',year:2020,month:6,amount:500000,second:{year:2055,month:6}},{id:'old2',name:'給排水設備の補修',year:2050,month:3,amount:300000}];}
 if(name.includes('旧予定・入力エラー'))f.repairEvents=[{id:'old1',name:'外壁・屋根の塗装',year:2030,month:6,amount:150000,second:{year:2030,month:6}}];
 if(name.includes('日付カレンダー'))actions.push({kind:'calendarField',label:'設備保証の加入年月日'});
 if(name.includes('月カレンダー')){f.repairEvents=[{id:'old1',name:'外壁・屋根の塗装',year:2030,month:6,amount:150000}];actions.push({kind:'calendarField',label:'予定1 初回の実施年月'});}
 return {portfolio,settings,actions};
}
