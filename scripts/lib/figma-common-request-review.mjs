// Original designs own common save/navigation UI. Keep implementation restoration out of Figma requests.
export function removeObsoleteCommonRequests(text){
 return text.replace(/## 自動保存・適用範囲\r?\n[\s\S]*?(?=\r?\n## |$)/g,'')
 .replaceAll('通常入力を自動保存の状態表示へ揃えてください。','')
 .replaceAll('自動保存と、必要な候補・年月選択を整えてください。','必要な候補・年月選択を整えてください。')
 .replace(/^.*(?:保存ボタンと自動保存表示の差だけ|し「物件評価を保存」を自動保存状態へ合わせる|手動保存・「保存／破棄して予測切替」の旧ダイアログを自動保存|影響する物件名・件数を残し、保存前確認を必須にする旧ボタン).*\r?\n/gm,'')
 .replace(/^.*プラン名の編集は自動保存とし、新規・複製・削除の操作は残す。.*\r?\n/gm,'')
 .replace(/^.*通常のプラン名・条件変更は自動保存、新規作成・複製・削除は明示的な操作と分けてください。.*\r?\n/gm,'')
 .replace(/\n{4,}/g,'\n\n');
}
