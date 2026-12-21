import {redirect} from "next/navigation";

// Keep bookmarks to the retired detail screen working in normal and preview modes.
export default function RetiredFinancingPage(){
  redirect('/v2/finance-conditions');
}
