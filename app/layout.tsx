import type { Metadata } from 'next';
import './globals.css';
import SiteChrome from '@/components/SiteChrome';
export const metadata:Metadata={metadataBase:new URL(process.env.NEXT_PUBLIC_SITE_URL||'https://example.com'),title:{default:'EduPath | Scholarships, Tech Awareness & Study Visas',template:'%s | EduPath'},description:'Explore scholarship opportunities, technology awareness and student visa information. Learn, prepare and find official application resources.'};
export default function RootLayout({children}:{children:React.ReactNode}){return <html lang="en"><body><SiteChrome>{children}</SiteChrome></body></html>}
