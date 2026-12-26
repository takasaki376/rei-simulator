import {redirect} from "next/navigation";

// Keep bookmarks to the retired renewal-costs screen working in normal and preview modes.
// Renewal-fee input lives on screen 02 (/v2/conditions).
export default function RetiredRenewalCostsPage(){
  redirect('/v2/conditions');
}
