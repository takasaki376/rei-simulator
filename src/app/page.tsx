"use client";

import dynamic from "next/dynamic";

const Simulator = dynamic(() => import("../Simulator"), {
  ssr: false,
  loading: () => (
    <main aria-busy="true">
      <h1>REI</h1>
      <p role="status">シミュレーターを読み込んでいます…</p>
    </main>
  ),
});

export default function Page() {
  return <Simulator />;
}
