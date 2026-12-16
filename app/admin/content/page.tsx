import Link from "next/link";
import { redirect } from "next/navigation";
import { ArrowLeft, ShieldAlert } from "lucide-react";
import { auth } from "@/auth";
import { isAdminEmail } from "@/lib/admin";
import { prisma } from "@/lib/prisma";
import { AdminSiteContent } from "@/components/admin-site-content";
export const dynamic = "force-dynamic";
export default async function AdminContentPage() {
 const session = await auth(); if (!session?.user) redirect("/login?callbackUrl=/admin/content");
 if (!isAdminEmail(session.user.email)) return <main className="dashboard"><div className="wrap"><div className="panel"><ShieldAlert/> Admin access required.</div></div></main>;
 let packages: Awaited<ReturnType<typeof prisma.servicePackage.findMany>> = [], reviews: Awaited<ReturnType<typeof prisma.testimonial.findMany>> = [], photos: {id:string;title:string;service:string}[] = [], hostel: {introduction:string;checkInInfo:string;vaccinationInfo:string;whatToBring:string;houseRules:string} = {introduction:"",checkInInfo:"",vaccinationInfo:"",whatToBring:"",houseRules:""};
 try { [packages,reviews] = await Promise.all([prisma.servicePackage.findMany({orderBy:{sortOrder:"asc"}}),prisma.testimonial.findMany({orderBy:{createdAt:"desc"}})]); photos=await prisma.galleryImage.findMany({select:{id:true,title:true,service:true},orderBy:{createdAt:"desc"}}); hostel=await prisma.hostelInfo.findUnique({where:{id:"primary"}}) || hostel; } catch (e) { console.error("Admin content load error",e); }
 return <main className="dashboard"><div className="wrap"><div className="dashboard-top"><div><span className="eyebrow">PTL Cinnamon K9 · Studio Admin</span><h1>Website content</h1><p>Prices, customer stories, photos and hostel guidance.</p></div><Link className="button button-outline" href="/admin"><ArrowLeft size={15}/> Back to admin</Link></div><AdminSiteContent initialPackages={packages} initialReviews={reviews} initialPhotos={photos} initialHostel={hostel}/></div></main>;
}
