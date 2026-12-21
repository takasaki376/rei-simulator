'use client';
import {PropertyTabs,Steps} from "../ui/components";
export function PropertyInputTabs({active='conditions',step=1}:{active?:'conditions'|'assessment';step?:number}){return <div className="v2-property-result-tabs v2-property-input-tabs"><PropertyTabs active={active}/><div className="v2-step-card"><Steps active={step}/></div></div>;}
