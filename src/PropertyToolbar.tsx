import {propertyDisplayOrder} from './propertyDisplayOrder';
import type { Portfolio } from "./portfolio";

export function PropertyToolbar({
  portfolio,
  onSelect,
  onAdd,
  onDuplicate,
  onList,
}: {
  portfolio: Portfolio;
  onSelect: (id: string) => void;
  onAdd: () => void;
  onDuplicate: () => void;
  onList: () => void;
}) {
  return (
    <div className="property-toolbar">
      <label className="field">
        <span>選択中の物件</span>
        <select
          value={portfolio.selectedId}
          onChange={(e) => onSelect(e.target.value)}
        >
          {propertyDisplayOrder(portfolio).map((p) => (
            <option key={p.id} value={p.id}>
              {p.facts.name || "名称未設定"}
            </option>
          ))}
        </select>
      </label>
      <div className="property-toolbar-actions">
        <button className="outline-button" onClick={onAdd}>
          ＋ 新規登録
        </button>
        <button className="outline-button" onClick={onDuplicate}>
          選択物件を複製
        </button>
        <button className="primary-button" onClick={onList}>
          登録物件一覧（{portfolio.properties.length}）
        </button>
      </div>
    </div>
  );
}
