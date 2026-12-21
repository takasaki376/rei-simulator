import type { Metadata, Viewport } from "next";
import type { ReactNode } from "react";
import "../style.css";

export const metadata: Metadata = {
  title: "REI — 不動産投資シミュレーター",
  description:
    "不動産投資の毎月の収支と税負担を、あなたの条件でシミュレーション。",
};
export const viewport: Viewport = { themeColor: "#182c31" };
export default function RootLayout({ children }: { children: ReactNode }) {
  return (
    <html lang="ja">
      <body>{children}</body>
    </html>
  );
}
