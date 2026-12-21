import fs from 'node:fs';
let code=fs.readFileSync('scripts/old/finance13/audit-13-live-states.mjs','utf8').replaceAll('audit13','audit15').replaceAll('[data-finance13]','[data-connected-page]').replaceAll('/v2/financing','/v2/finance-conditions').replaceAll('基準金利','金利').replaceAll('この物件の管理委託先を変更','選択中の管理会社');
code=code.replace("document.querySelector('[data-connected-page] details')","[...document.querySelectorAll('[data-connected-page] details')].find(e=>e.querySelector('summary').textContent.includes('共有対象'))");
code=code.replace("document.querySelector('[data-connected-page] [role=status]').innerText.includes('audit quota')","document.querySelector('[data-connected-page]').innerText.includes('audit quota')");
fs.writeFileSync('scripts/audit-15-live-states.mjs',code);
