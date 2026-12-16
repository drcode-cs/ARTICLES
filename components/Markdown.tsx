import ReactMarkdown from 'react-markdown';
import remarkGfm from 'remark-gfm';
export default function Markdown({content}:{content:string}){return <div className="prose"><ReactMarkdown remarkPlugins={[remarkGfm]} components={{a:({href,children})=><a href={href} target="_blank" rel="noopener noreferrer">{children}</a>,h2:({children})=><h2>{children}</h2>,h3:({children})=><h3>{children}</h3>}}>{content}</ReactMarkdown></div>}
