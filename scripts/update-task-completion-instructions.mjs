import fs from 'node:fs';
import path from 'node:path';
import assert from 'node:assert/strict';

const heading = '## 1件ずつの依頼と完了後の移動（2026-12-20）';
const section = `${heading}

- 利用者はtasks配下のファイルを1件ずつCodexへ依頼する。今回指定された1件の対象範囲を実装・仕様更新・検証し、他の未依頼タスクへ続けて着手しない。参照資料を読むことや当該タスクに必要な共通処理・参照先の更新は含める。
- 対応完了後は、そのタスクでプログラム反映済みと確認した対象SVGをui直下からui/finishへ移動する。すでに移動済みなら再移動しない。同名ファイルを上書きせず、新旧を識別できる名前で保持し、移動先・対象状態・検証結果を記録する。未反映・未確認のSVGを完了済みとして移動しない。対応不要の除外指定と反映完了は区別する。
- 実装・仕様書・必要な検証が完了したら、今回依頼された対応中のタスクMarkdown自体をtasks/finishへ移動する。SVGがないタスクでもタスク文書は移動する。未完了・保留なら対応中の場所に残し、理由を記録する。他の未依頼タスクや共用の一覧・進捗・比較資料を、参照しただけでまとめて完了移動しない。
- SVGとタスク文書の移動に合わせて、移動した文書内の相対リンク、他文書からの参照、一覧・JSON台帳、検証・生成スクリプトのパスを更新する。既存主原本の選定や過去の未確認記録を、移動だけを理由に書き換えない。
- 完了報告には変更点・更新した仕様書・実行した検証・未確認事項と、移動したSVGおよびタスク文書の移動先を示す。指定された1件を完了して停止する。

`;
const files = [];
function walk(dir) {
  for (const entry of fs.readdirSync(dir, {withFileTypes: true})) {
    const file = path.join(dir, entry.name);
    if (entry.isDirectory()) { if (entry.name !== 'finish') walk(file); }
    else if (entry.name.endsWith('.md') && entry.name !== 'AGENTS.md') files.push(file);
  }
}
walk('tasks');
let revisedSteps = 0;
for (const file of files) {
  const before = fs.readFileSync(file, 'utf8');
  if (before.includes(heading)) continue;
  const newline = before.includes('\r\n') ? '\r\n' : '\n';
  let text = before.replace(/\r\n/g, '\n');
  const split = text.indexOf('\n');
  assert.ok(split > 0, file);
  text = text.slice(0, split + 1) + '\n' + section + text.slice(split + 1);
  const old = '7. **画面全体と該当状態にレイアウト差がないと確認したSVGだけ**ui/finishへ移動する。上書きせず履歴を保持し、リンク・台帳・検証スクリプトの参照も更新する。部分一致のまま移動しない。';
  if (text.includes(old)) {
    text = text.replace(old, '7. 冒頭の「1件ずつの依頼と完了後の移動」に従い、反映済みと確認した対象SVGをui/finishへ、完了した今回のタスク文書をtasks/finishへ移動する。上書きせず履歴を保持し、相対リンク・一覧・台帳・検証スクリプトの参照を更新する。未反映・未確認は完了扱いにしない。');
    revisedSteps++;
  }
  fs.writeFileSync(file, text.replace(/\n/g, newline));
}
for (const file of files) assert.equal(fs.readFileSync(file, 'utf8').split(heading).length - 1, 1, file);
console.log(`PASS ${files.length} active Markdown files: one completion section each; ${revisedSteps} existing completion steps synchronized. No task or SVG moved.`);
