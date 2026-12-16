import Link from 'next/link';
export default function NotFound(){return <section className="container simple-page"><span className="eyebrow">404 — PAGE NOT FOUND</span><h1>We couldn't find that page.</h1><p>The article or page may have moved. Explore our latest student guides instead.</p><Link className="btn btn-primary" href="/">Back to homepage</Link></section>}
