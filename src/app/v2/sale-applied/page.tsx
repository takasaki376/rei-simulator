import {redirect} from "next/navigation";

// Keep bookmarks to the retired reference-price-applied screen working in normal and preview modes.
// The applied state is shown on screen 01 (/v2); no dedicated screen 51 remains.
export default function RetiredSaleAppliedPage(){
  redirect('/v2');
}
