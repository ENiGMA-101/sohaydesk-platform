import { DashboardLayout } from "@/components/DashboardLayout";
import { UapFeature,UapUpdates,UapResources } from "@/components/UapCampus";
export default function UapCampusPage(){
 return <DashboardLayout><div className="space-y-7"><UapFeature hub/><UapUpdates/><UapResources/></div></DashboardLayout>;
}
