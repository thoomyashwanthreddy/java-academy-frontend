"use client";
import {useEffect,useState} from "react";
import {ArrowRight,ExternalLink,Film,GraduationCap,Radio,Sparkles,CalendarDays} from "lucide-react";
import {api} from "@/lib/api";
type Edition={version:number;title:string;status:"AVAILABLE"|"PLANNED";summary:string;lessonCount:number};
type Daily={slug:string;title:string;summary:string;module:string;estimatedMinutes:number};
type Update={source:string;title:string;url:string;publishedAt:string;fetchedAt:string};
type Feed={daily:Daily|null;updates:Update[];bot:{enabled:boolean;videosEnabled:boolean;status:string;lastAttempt:string|null;lastSuccess:string|null;detail:string}};
type Video={videoId:string;title:string;channel:string;views:number;checkedAt:string};
function date(s:string){return new Date(s).toLocaleDateString(undefined,{year:"numeric",month:"short",day:"numeric",timeZone:"UTC"})}
function useFeed(token:string){const [feed,setFeed]=useState<Feed|null>(null),[failed,setFailed]=useState(false);useEffect(()=>{let active=true;api<Feed>("/discovery",token).then(x=>{if(active)setFeed(x)}).catch(()=>{if(active)setFailed(true)});return()=>{active=false}},[token]);return {feed,failed}}
export function Editions({token}:{token:string}){
 const [editions,setEditions]=useState<Edition[]>([]),[selected,setSelected]=useState(21),[failed,setFailed]=useState(false);
 useEffect(()=>{let active=true;api<Edition[]>("/editions",token).then(x=>{if(active)setEditions(x)}).catch(()=>{if(active)setFailed(true)});return()=>{active=false}},[token]);
 const active=editions.find(e=>e.version===selected);
 return <section className="panel edition-panel"><div className="panel-top"><div><div className="eyebrow"><GraduationCap size={16}/> CURRICULUM EDITIONS</div><h2>Learn by Java version</h2></div><span className="edition-live"><span/> Five editions</span></div>
 {failed?<p className="error">Version catalog is unavailable.</p>:<div className="edition-picker" role="group" aria-label="Java version">{editions.map(e=><button key={e.version} className={e.version===selected?"chosen":""} aria-pressed={e.version===selected} onClick={()=>setSelected(e.version)}><strong>{e.title}</strong><small>{e.status==="AVAILABLE"?e.lessonCount+" lessons":"Planned"}</small></button>)}</div>}
 {active&&<p className="edition-context">{active.summary} {active.status==="PLANNED"?"This edition is not yet available; your active path remains Java 21.":"Shared foundational progress carries across editions; release-specific lessons are distinct."}</p>}
 </section>
}
export function DailyCard({token,open,discover}:{token:string;open:(s:string)=>void;discover:()=>void}){
 const {feed,failed}=useFeed(token);
 return <section className="daily-card panel"><div className="daily-icon"><Sparkles size={27}/></div><div className="daily-body"><div className="eyebrow">TODAY'S LEARNING SPOTLIGHT</div><h2>{feed?.daily?.title??(failed?"Daily spotlight unavailable":"Discover something new")}</h2><p>{feed?.daily?feed.daily.module+" · "+feed.daily.estimatedMinutes+" min — "+feed.daily.summary:"A rotating lesson plus verified release updates."}</p></div><div className="daily-actions">{feed?.daily&&<button className="primary" onClick={()=>open(feed.daily!.slug)}>Study today <ArrowRight size={16}/></button>}<button onClick={discover}>Discover <Radio size={16}/></button></div></section>
}
export function Discover({token,open}:{token:string;open:(s:string)=>void}){
 const {feed,failed}=useFeed(token);
 if(failed)return <div className="error" role="alert">Could not load discovery. Try navigating away and back.</div>;
 return <><div className="page-title"><div className="eyebrow"><Radio size={16}/> DAILY DISCOVERY</div><h1>Never stop learning.</h1><p>Explore a new learning spotlight and release updates from trusted engineering projects.</p></div>
 <Editions token={token}/>
 {!feed?<section className="panel">Loading discovery…</section>:<><section className="panel discovery-spotlight"><CalendarDays size={30}/><div><h2>Today's spotlight</h2>{feed.daily&&<><h3>{feed.daily.title}</h3><p>{feed.daily.summary}</p><button className="primary" onClick={()=>open(feed.daily!.slug)}>Open lesson <ArrowRight size={15}/></button></>}</div></section><div className="section-heading"><h2>From the engineering world</h2></div>
 <section className="panel bot-status"><div className="panel-top"><div><h3>Content refresh bot</h3><p>{feed.bot.enabled?("Status: "+feed.bot.status.replace("_"," ").toLowerCase()):"Automatic refresh is not configured."}</p></div><Radio size={24}/></div><p>{feed.bot.lastSuccess?"Last successful source refresh: "+date(feed.bot.lastSuccess):"No successful source refresh recorded."} {feed.bot.lastAttempt&&" Last attempt: "+date(feed.bot.lastAttempt)+"."}</p><p>{feed.bot.detail} {feed.bot.videosEnabled?"Video search enabled; results require editorial approval.":"YouTube API key is not configured."}</p></section>
 {feed.updates.length===0?<div className="panel"><h3>No release updates yet</h3><p>The feed will show release metadata after the configured bot completes a successful fetch. The daily lesson is available independently.</p></div>:<div className="release-grid">{feed.updates.map(u=><a className="panel release-row" href={u.url} target="_blank" rel="noopener noreferrer" key={u.source+u.url}><div><small>{u.source} · {date(u.publishedAt)}</small><h3>{u.title}</h3><span>Official release notes</span></div><ExternalLink size={18}/></a>)}</div>}</>}
 </>
}
export function LessonVideos({token,slug,title}:{token:string;slug:string;title:string}){
 const [items,setItems]=useState<Video[]>([]),[loaded,setLoaded]=useState(""),[error,setError]=useState(false);
 useEffect(()=>{let active=true;api<Video[]>("/discovery/videos/"+encodeURIComponent(slug),token).then(x=>{if(active)setItems(x)}).catch(()=>{if(active)setError(true)});return()=>{active=false}},[token,slug]);
 const query=encodeURIComponent("Java backend "+title+" tutorial");
 return <section className="video-panel"><div className="section-heading"><h2><Film size={20}/> Watch & learn</h2></div>
 {items.length?items.map(v=><div key={v.videoId} className="video-card"><div><h3>{v.title}</h3><p>{v.channel} · {new Intl.NumberFormat().format(v.views)} views (checked {date(v.checkedAt)})</p></div>{loaded===v.videoId?<iframe className="lesson-video-frame" title={v.title} src={"https://www.youtube-nocookie.com/embed/"+v.videoId} referrerPolicy="strict-origin-when-cross-origin" allow="encrypted-media; picture-in-picture; fullscreen" allowFullScreen/>:<button onClick={()=>setLoaded(v.videoId)}><Film size={16}/> Load YouTube player</button>}<a href={"https://www.youtube.com/watch?v="+v.videoId} target="_blank" rel="noopener noreferrer">Watch on YouTube <ExternalLink size={14}/></a></div>):<p>{error?"Video catalog unavailable.":"No reviewed video has been published for this lesson yet."} Search YouTube for relevant tutorials, then evaluate the source and version.</p>}
 <a className="resource-link" href={"https://www.youtube.com/results?search_query="+query} target="_blank" rel="noopener noreferrer">Search related YouTube tutorials <ExternalLink size={15}/></a><p className="muted small">YouTube is a third-party service. Loading a player or following a link contacts YouTube.</p>
 </section>
}
