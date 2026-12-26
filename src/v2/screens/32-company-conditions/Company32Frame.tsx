'use client';
import type {ReactNode} from 'react';
import {Card,Heading,Note,Footer} from "../../common/ui/components";
export function Company32Frame({name,status,conditions,targets,save,footer}:{name:string;status:ReactNode;conditions:ReactNode;targets:ReactNode;save:ReactNode;footer?:ReactNode}){
 return <div className="v2-company32"><Heading crumb="ワークスペース / 管理会社" title={`${name}の共通条件を編集`} description="この条件は、同じ管理委託先に所属する物件で共有されます。"/><Note warning>{status}</Note><Card><details open className="v2-company32-conditions"><summary>会社に共通の委託条件</summary><p className="v2-positive"><b>同じ管理委託先で共有</b></p><p className="v2-muted">この条件は、同じ管理委託先に所属する物件で共有されます。</p>{conditions}</details></Card><Card title="対象物件と変更の影響">{targets}</Card><Card title="保存前の確認">{save}</Card>{footer??<Footer/>}</div>;
}
