import type {ReactNode} from 'react';
import {V2Shell} from "../../v2/common/layout/V2Shell";
import "../../v2/common/styles/v2.css";
export const metadata={title:'rei. v2 — デザインプレビュー'};
export default function Layout({children}:{children:ReactNode}){return <V2Shell>{children}</V2Shell>;}
