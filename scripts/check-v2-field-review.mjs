import fs from 'node:fs';
import assert from 'node:assert/strict';
import {buildDataReview,enrichRows} from './lib/v2-data-review.mjs';
const m=JSON.parse(fs.readFileSync('doc/v2-field-comparison.json','utf8'));
const routes=new Set(JSON.parse(fs.readFileSync('docs/v2-design-sources.json','utf8')).screens.map(s=>s.route));
routes.add('/v2/purchase-conditions');
const statuses=new Set(Object.keys(m.statusDefinitions));
function tracking(t){for(const v of Object.values(t)){assert.ok(statuses.has(v.status),'Unknown status '+v.status);assert.ok(Array.isArray(v.evidence));if(v.status==='done'){assert.ok(v.evidence.length,'Done without verification evidence');assert.match(v.verifiedAt??'',/^\d{4}-\d{2}-\d{2}$/);}}}
assert.equal(m.schemaVersion,2);
for(const entries of [m.rows,m.dataFields,m.newFields,m.conditionalIssues??[]]){assert.equal(new Set(entries.map(r=>r.key)).size,entries.length);entries.forEach(r=>tracking(r.tracking));}
assert.equal(new Set(m.rows.map(r=>r.id)).size,m.rows.length);
for(const d of m.dataFields){assert.match(d.source.file,/^src\//);assert.ok(fs.existsSync(d.source.file),d.key);assert.ok(d.source.line>0);assert.ok(d.type&&!/^(any|unknown)$/.test(d.type),d.key);if(d.ui.file)assert.ok(fs.existsSync(d.ui.file),d.ui.file);if(d.ui.route)for(const r of d.ui.route.split(' '))assert.ok(routes.has(r),r);}
for(const root of ['social','mutual','life','legacy'])for(const tax of ['income','resident'])assert.ok(m.dataFields.some(d=>d.key===`profile.deductionItems.${root}.${tax}`));
assert.equal(m.dataFields.find(d=>d.key.endsWith('facts.costs.*')).nullable,true);
assert.equal(m.dataFields.find(d=>d.key.endsWith('prepayments[].amount')).nullable,true);
assert.ok(m.dataFields.some(d=>d.key.endsWith('facts.costs.agency')&&d.ui.readiness==='connection_gap'&&d.ui.designPresence==='present'));
assert.ok(m.dataFields.some(d=>d.key.endsWith('facts.assessment.stationMinutes')&&d.ui.route==='/v2/conditions'));
// A reviewed implementation task survives regeneration; fixture is not written.
const fixture=structuredClone(m),key=m.dataFields[0].key;
fixture.dataFields[0].tracking.display={status:'done',evidence:['test-only fixture'],verifiedAt:m.date,note:'keep me'};
const rebuilt=buildDataReview(fixture);
assert.deepEqual(rebuilt.dataFields.find(d=>d.key===key).tracking.display,fixture.dataFields[0].tracking.display);
fixture.rows[0].tracking.update={status:'blocked',evidence:[],verifiedAt:null,note:'test-only pending decision'};
const reordered=enrichRows([...m.rows].reverse(),fixture);
assert.equal(reordered.find(d=>d.key===m.rows[0].key).id,m.rows[0].id);
assert.deepEqual(reordered.find(d=>d.key===m.rows[0].key).tracking.update,fixture.rows[0].tracking.update);
const removed=structuredClone(m.dataFields[0]);removed.key=removed.path='retired.test-only';
assert.ok(buildDataReview({...m,dataFields:[...m.dataFields,removed]}).retiredDataFields.some(d=>d.key===removed.key));
console.log(`PASS: ${m.rows.length} UI rows, ${m.dataFields.length} saved paths, ${m.newFields.length} new-input decisions; references, nullability, statuses, stable IDs, progress retention and retired fields.`);
