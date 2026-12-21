"use client";
import {PropertyInputTabs} from "../../common/navigation/PropertyInputTabs";
import {useState} from "react";
import {ConditionsSaveDesign,PropertyBasicsDesign} from "./PropertyConditionsDesign";

import {
  Button,
  Card,
  Field,
  Footer,
  Heading,
  Note,
  PropertyTabs,
  Rows,
  Select,
  Steps,
  TextLink,
} from "../../common/ui/components";
import {LandAllocationEditor} from "../../common/forms/LandAllocationEditor";
import {InsuranceCostsEditor,useCostDesignState} from "../../common/preview/CostDesignPages";
export function ConditionsPage() {

  const costState=useCostDesignState();

  const [landInvalid,setLandInvalid]=useState(false);

  return (
    <>
      <Heading
        crumb="登録物件 / 中野レジデンス"
        title="物件の条件を入力"
        description="必須項目を入力すれば試算できます。詳しい条件は、あとから調整できます。"
        actions={
          <Button primary href="/v2">
            結果を確認
          </Button>
        }
      />
      <PropertyInputTabs/>
      <ConditionsSaveDesign state={costState}/>
      <div className="v2-grid conditions-layout v2-conditions-page">
        <Card
          title="物件の基本情報"
          action={<span className="v2-badge">この物件だけ</span>}
        >
          <p className="v2-muted">
            必須：試算に必要 / 任意：精度を高める / 自動：入力不要
          </p>
          <PropertyBasicsDesign key={costState} state={costState}/>
          <hr />
          <details className="v2-disclosure v2-land-disclosure" open><summary>土地・建物評価と減価償却の詳細</summary><LandAllocationEditor detailsLink onValidityChange={setLandInvalid}/></details>
          <hr />
          <h2>購入時と毎月の費用</h2>
          <div className="v2-form">
            <div className="v2-grid two">
              <Field
                label="購入諸費用（取得税を除く）"
                value="140"
                unit="万円"
              />
              <Field label="不動産取得税" value="20" unit="万円" />
            </div>
            <p className="v2-muted">
              購入諸費用の合計160万円。借入への組込みは「委託先・融資」で設定。
            </p>
            <InsuranceCostsEditor/>
          </div>
          <details className="v2-disclosure">
            <summary>
              更新料・募集・退去費用
              <small>
                更新料：新家賃の月数 /
                固定金額。更新間隔・受取割合は管理会社設定へ
              </small>
            </summary>
            <p>
              更新料：新家賃の月数 /
              固定金額。更新間隔・受取割合は管理会社設定へ
            </p>
            <div className="v2-grid two">
              <Select
                label="更新料の指定方法"
                options={["新家賃の月数", "固定金額"]}
              />
              <Field label="更新料" value="1" unit="か月分" />
              <Field label="更新間隔" value="24" unit="か月" />
            </div>
          </details>
          <div className="v2-save-row">
            <Button primary href="/v2/finance-conditions">
              次へ：委託先・融資
            </Button>
          </div>
        </Card>
        <aside className="v2-form-preview">
          <div className="v2-preview-green">
            <b>入力した条件の試算</b>
            <p>毎月使えるお金</p>
            <strong>— 円</strong>
            <p>積立前・積立後の収支は計算結果を接続後に表示</p>
            <Rows
              items={[
                ["表面利回り", "—"],
                ["実質利回り", "—"],
                ["初期自己負担", "—"],
              ]}
            />
            <small>デザイン確認用のサンプル</small>
          </div>
          <Card title="次に設定すること">
            <TextLink href="/v2/finance-conditions">02 委託先・融資 →</TextLink>
            <p className="v2-muted">
              管理会社・頭金・金利・返済期間・空室率・諸費用の借入組込
            </p>
            <hr />
            <TextLink href="/v2/maintenance">03 メンテ計画 →</TextLink>
            <p className="v2-muted">
              設備の台数・修繕費・保証・計画から算出される内部積立
            </p>
          </Card>
          <Note>
            <b>変更の影響範囲に注意</b>
            <p>
              物件情報はこの物件だけ。管理会社の条件を編集すると、同じ管理会社を利用する他物件へも反映されます。
            </p>
          </Note>
          <Card>
            <small>現在の管理会社</small>
            <h3>青葉プロパティ</h3>
            <b className="v2-warning">共通設定・利用中2物件</b>
            <p className="v2-muted">委託費：満室時の月額賃料に対する割合／固定額を会社共通設定で編集</p>
            <TextLink href="/v2/finance-conditions">
              変更範囲を確認して編集 →
            </TextLink>
          </Card>
        </aside>
      </div>
      <div className="v2-actions v2-detail-gap">
        <Button href="/v2/depreciation">土地・建物評価と減価償却</Button>
        
      </div>
      <Footer />
    </>
  );
}
