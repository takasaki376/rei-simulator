import fs from 'node:fs';
const names={'02':'conditions','04':'purchase-plan','13':'financing','14':'assessment','15':'finance-conditions','16':'maintenance','17':'timeline','18':'annual','19':'monthly','20':'bs','21':'pl','22':'cf','23':'income-details','24':'scenario-settings','25':'nisa','26':'operating-basis','27':'tax-effects','28':'sale-basis','29':'depreciation','30':'renewal-costs','32':'edit','33':'settings','40':'plans','41':'property','42':'transfers','43':'repayment-comparison','44':'statements','45':'contributions','46':'history','47':'export'};
for(const [screen,name]of Object.entries(names)){
 const file=`tasks/v2-svg-align-${screen}-${name}.md`,marker=`<!-- svg-recheck-${screen}-2026-12-06 -->`,source=fs.readFileSync(file,'utf8');
 if(source.includes(marker)){console.log('Preserved existing appended review:',file);continue;}
 const lower=s=>s.replace(/^(#{1,5}) /gm,'#$1 ');
 const baseline=lower(fs.readFileSync(`tasks/v2-svg-recheck-${screen}-baseline.md`,'utf8')),states=lower(fs.readFileSync(`tasks/v2-svg-recheck-${screen}-states.md`,'utf8'));
 fs.appendFileSync(file,`\n\n${marker}\n## 2026-12-06 再照合：具体的な通常差分とSVG別の確認結果\n\n以下を新しい調査結果とする。先行のD/S節に未確認と書かれている部分を、撮影成功だけで解消したと扱わない。確認途中の項目は各R節の「現行」「確認段階」に明記する。既存の利用者チェック・維持指定を優先する。この追記によるアプリ変更はない。\n\n${baseline}\n\n${states}`);
 console.log('Appended without replacing prior checks:',file);
}
