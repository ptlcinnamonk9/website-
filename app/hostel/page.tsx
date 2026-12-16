import Link from "next/link";
import { Check, Clock3, ShieldCheck, BriefcaseBusiness } from "lucide-react";
import { prisma } from "@/lib/prisma";
export const dynamic = "force-dynamic";
const sections = [{key:"introduction",title:"A comfortable stay"},{key:"checkInInfo",title:"Opening hours & check-in"},{key:"vaccinationInfo",title:"Vaccinations"},{key:"whatToBring",title:"What to bring"},{key:"houseRules",title:"House rules"}] as const;
type HostelContent = Partial<Record<(typeof sections)[number]["key"], string>>;

export default async function HostelPage() {
 let info: HostelContent = {}; try { info = await prisma.hostelInfo.findUnique({where:{id:"primary"},select:{introduction:true,checkInInfo:true,vaccinationInfo:true,whatToBring:true,houseRules:true}}) || {}; } catch(e) { console.error("Hostel info load error",e); }
 const icons=[<BriefcaseBusiness key="bag"/>,<Clock3 key="clock"/>,<ShieldCheck key="shield"/>,<BriefcaseBusiness key="briefcase"/>,<Check key="check"/>];
 return <main><section className="page-hero"><div className="wrap page-hero-inner"><span className="eyebrow">A cosy home from home</span><h1>A good stay for <em>your best friend.</em></h1><p>{info.introduction || "We provide caring supervised stays for dogs. Contact us before booking so we can confirm availability and the arrangements that suit your dog."}</p><Link className="button" href="/book?service=Hostel%20Stay">Ask about a hostel stay</Link></div></section><section className="services-showcase"><div className="wrap hostel-info-grid">{sections.map((s,i)=><article className="hostel-info-card" key={s.key}>{icons[i]}<h2>{s.title}</h2><p>{info[s.key] || "Please contact us to confirm the current details before booking."}</p></article>)}</div><div className="wrap hostel-notice">A hostel booking request is not a confirmed stay. We’ll contact you to discuss dates, requirements and price.</div></section></main>;
}
