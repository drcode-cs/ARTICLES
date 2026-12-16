import type { MetadataRoute } from 'next';
import {getArticles} from '@/lib/data';
export default async function sitemap():Promise<MetadataRoute.Sitemap>{const base=process.env.NEXT_PUBLIC_SITE_URL||'https://example.com';const fixed=['','/blog','/category/scholarships','/category/tech-awareness','/category/study-visas','/about','/contact','/privacy','/disclaimer','/affiliate-disclosure'];const articles=await getArticles();return [...fixed.map(path=>({url:`${base}${path}`,lastModified:new Date()})),...articles.map(a=>({url:`${base}/blog/${a.slug}`,lastModified:new Date(a.updated_at)}))];}
