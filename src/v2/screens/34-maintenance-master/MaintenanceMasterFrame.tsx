'use client';
import type {ReactNode,KeyboardEvent} from 'react';
import {Heading,Card,Note,TextLink,Button} from '../../common/ui/components';
export function navigateMaintenanceMaster(e:KeyboardEvent<HTMLTableElement>){
 if(e.nativeEvent.isComposing||!(e.target instanceof HTMLInputElement||e.target instanceof HTMLSelectElement))return;
 const items=[...e.currentTarget.querySelectorAll<HTMLInputElement|HTMLSelectElement>('tbody input,tbody select')],index=items.indexOf(e.target);
 const step=e.key==='Tab'?1:e.key==='Enter'&&e.target instanceof HTMLInputElement?5:0;if(!step)return;const next=items[index+(e.shiftKey?-step:step)];if(next){e.preventDefault();next.focus();}
}
export function MaintenanceMasterFrame({children,count,onAdd,actions,ready=true}:{children:ReactNode;count:number;onAdd:()=>void;actions:ReactNode;ready?:boolean}){
 return <div className="v2-maintenance-page v2-master34" data-maintenance-ready={ready}><Heading crumb="ワークスペース / 共通設定" title="全物件共通のメンテ対象・時期・単価"/><Note><b>全物件共通</b><p>変更すると、対象を利用する全物件の試算へ反映されます。台数・保証条件は物件ごとです。</p></Note><p className="v2-master34-back"><TextLink href="/v2/maintenance">← 物件のメンテ計画へ戻る</TextLink></p><Card title="メンテ対象一覧"><p className="v2-muted v2-master34-intro">最大100対象。単価・初回築年・周期はこの共通マスターで編集します。初回は建築からの年数です。</p><div className="v2-maintenance-master-scroll" role="region" aria-label="共通メンテ対象の入力一覧" tabIndex={0}><table className="v2-maintenance-master-table" onKeyDown={navigateMaintenanceMaster}><thead><tr>{['メンテ対象名','適用する物件種別','初回・築年数','以後の周期','単価（円／台・箇所）','操作'].map(h=><th key={h}>{h}</th>)}</tr></thead><tbody>{children}</tbody></table></div>{!count&&<Note>メンテ対象がありません。「メンテ対象を追加」から入力してください。</Note>}<p className="v2-muted">表内を縦横にスクロールできます。列見出しは固定。Tabで次のセル、Enterで次の行の同じ入力列へ移動します。</p><Button disabled={count>=100} onClick={onAdd}>＋ メンテ対象を追加</Button><p className="v2-muted">対象名は最大200文字。初回は1～200年、周期は0～200年、単価は0～10,000,000,000円（小数可）。0年周期は初回1回のみ、0円は有効な単価です。</p><p className="v2-muted">適用種別は「区分マンション・一棟アパート共通」「一棟アパートのみ」の2択です。</p></Card><div className="v2-actions">{actions}</div></div>;
}
