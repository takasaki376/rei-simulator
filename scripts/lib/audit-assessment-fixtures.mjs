export function fixture14(name,c,p,m,a){
 const settings={...c.defaultProjection,startYear:2026,horizon:10},facts={...c.defaultProperty,name:'中野レジデンス',price:2400,rent:100000,structure:'rc',constructionYear:2008,constructionMonth:3,propertyType:'condominium'},assessment={lifecycle:'existing',checkedOn:'2026-11-22',evidence:'長期修繕計画（2024年改訂）／管理会社提供\n2025年度の総会議事録、重要事項調査報告書',notes:'立地は良好。修繕履歴と管理組合の資金計画を確認してから最終判断。',checks:{},risks:{},documents:{},amenities:{},drivers:{},funding:{basis:'building',startYear:2026,years:30,balance:50000000,annualContribution:6000000,increase:1,costInflation:2,complete:true,works:[{id:'w1',name:'外壁・防水',year:2030,month:6,amount:20000000},{id:'w2',name:'給排水設備',year:2040,month:6,amount:15000000},{id:'w3',name:'大規模修繕',year:2050,month:6,amount:30000000}]}},actions=[];
 for(const x of [...a.assessmentChecks,...a.accountingChecks])assessment.checks[x.id]={status:'good',note:'資料で確認'};
 for(const [id]of a.documentItems)assessment.documents[id]='verified';for(const [id]of a.riskItems)assessment.risks[id]={status:'unknown',note:''};for(const [id]of a.amenityItems)assessment.amenities[id]='yes';for(const [id]of a.costDrivers)assessment.drivers[id]={presence:'yes',budgeted:true};
 if(name.includes('未確認中心')){for(const x of [...a.assessmentChecks,...a.accountingChecks])assessment.checks[x.id]={status:'unknown',note:''};delete assessment.checkedOn;delete assessment.evidence;delete assessment.funding;assessment.notes='';for(const [id]of a.documentItems)assessment.documents[id]='unknown';for(const [id]of a.amenityItems)assessment.amenities[id]='unknown';for(const [id]of a.costDrivers)assessment.drivers[id]={presence:'unknown',budgeted:false};}
 if(name.includes('新築'))assessment.lifecycle='new';
 if(name.includes('全設備なし'))for(const [id]of a.costDrivers)assessment.drivers[id]={presence:'no',budgeted:false};
 if(name.includes('工事予定なし'))Object.assign(assessment.funding,{works:[],balance:0,annualContribution:0,complete:false});
 if(name.includes('計画期間外')){assessment.funding.works=[assessment.funding.works[0],{id:'outside',name:'期間外工事',year:2060,month:1,amount:1000000}];assessment.funding.complete=false;}
 if(name.includes('残高と積立収入が未入力')){delete assessment.funding.balance;delete assessment.funding.annualContribution;assessment.funding.works=assessment.funding.works.slice(0,1);assessment.funding.complete=false;}
 if(name.includes('個人修繕計画から')){delete assessment.funding.balance;delete assessment.funding.annualContribution;assessment.funding.works=assessment.funding.works.slice(0,2);assessment.funding.complete=false;}
 if(name.includes('確認チェック未完了'))assessment.funding.complete=false;
 if(name.includes('所有者負担分')||name.includes('個人修繕計画'))assessment.funding.basis='property';
 const open=['評価の基本情報','購入判断のメモ'];
 if(/管理・会計|維持費9/.test(name))open.push('管理・会計・維持費の確認');
 if(/書類|災害/.test(name)&&!name.includes('通常'))open.push('書類・権利・災害リスク');
 if(/設備・入居/.test(name))open.push('賃貸検索の設備・入居条件');
 if(/資金|修繕|新築|工事|残高|所有者|個人|確認チェック/.test(name))open.push('修繕積立・長期修繕計画','長期資金計画の入力');
 if(name.includes('未確認中心'))open.push('修繕積立・長期修繕計画');
 actions.push({kind:'openSections',titles:open});
 if(name.endsWith('14-通常-480.svg'))actions[0].titles=['評価の基本情報','修繕積立・長期修繕計画','長期資金計画の入力'];
 if(name.includes('選択欄の展開'))actions.push({kind:'select',label:'評価する物件の状態'});
 if(name.includes('対象外理由')){
  assessment.checks.deficitExplanation={status:'na',note:''};assessment.funding.works=assessment.funding.works.slice(0,2);assessment.funding.complete=false;
  actions[0].titles=['修繕積立・長期修繕計画','長期資金計画の入力','管理・会計・維持費の確認'];
  for(const [label,value]of [['基準年','1899'],['計画期間','61'],['期首残高・初期基金','1000000000001'],['工事予定1 実施年','2301'],['工事予定1 実施月','13'],['工事予定1 基準年価格（円）','1000000000001']])actions.push({kind:'type',label,value});
 }
 facts.assessment=assessment;const portfolio=p.normalizePortfolio(null,facts,2026,settings),company=m.newManagementCompany('audit-company','青葉プロパティ');portfolio.managementCompanies=[company];portfolio.properties[0].managementCompanyId=company.id;
 return {portfolio,settings,actions};
}
