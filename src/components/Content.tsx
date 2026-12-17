import React from "react";
function inline(s:string){return s.split(/(\x60[^\x60]+\x60|\*\*[^*]+\*\*)/g).map((part,i)=>part.startsWith("\x60")?<code key={i}>{part.slice(1,-1)}</code>:part.startsWith("**")?<strong key={i}>{part.slice(2,-2)}</strong>:<React.Fragment key={i}>{part}</React.Fragment>)}
export default function Content({value}:{value:string}){
 const items:React.ReactNode[]=[];const lines=value.split("\n");let i=0;
 while(i<lines.length){const line=lines[i].trim();if(!line){i++;continue;}
 if(line.startsWith("```")){const start=i++;const code=[];while(i<lines.length&&!lines[i].trim().startsWith("```"))code.push(lines[i++]);if(i<lines.length)i++;items.push(<pre className="content-fenced" key={start}><code>{code.join("\n")}</code></pre>);continue;}
 if(line.startsWith("## ")){items.push(<h2 key={i}>{inline(line.slice(3))}</h2>);i++;continue;}
 if(line.startsWith("- ")){const start=i;const rows=[];while(i<lines.length&&lines[i].trim().startsWith("- ")){rows.push(<li key={i}>{inline(lines[i].trim().slice(2))}</li>);i++}items.push(<ul key={start}>{rows}</ul>);continue;}
 items.push(<p key={i}>{inline(line)}</p>);i++;}
 return <div className="prose">{items}</div>;
}
