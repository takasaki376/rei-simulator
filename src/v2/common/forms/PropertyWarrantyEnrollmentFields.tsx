'use client';
import {PropertyWarrantyEnrollment} from '../../../PropertyWarrantyEnrollment';
import {warrantyEnrollment} from '../../../repairWarranty';
import {selectedManagementCompany} from '../../../portfolio';
import {useProperty} from './PropertyDataPage';
export function PropertyWarrantyEnrollmentFields(){const c=useProperty();return <PropertyWarrantyEnrollment key={c.entry.id} value={warrantyEnrollment(c.f)} company={selectedManagementCompany(c.data!.portfolio,c.entry.id)} targets={c.data!.portfolio.repairTargets??[]} onChange={v=>c.set('repairEnrollment',v)}/>;}
