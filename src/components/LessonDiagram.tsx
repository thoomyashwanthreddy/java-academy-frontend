"use client";
import {useEffect,useState} from "react";
import {ArrowRight,ChevronLeft,ChevronRight,GitBranch,Play,Pause,RotateCcw} from "lucide-react";
type Diagram={title:string;stages:{label:string;note:string}[]};
export default function LessonDiagram({raw}:{raw:string}){
 let d:Diagram|null=null;
 try{const v=JSON.parse(raw);if(typeof v.title==="string"&&Array.isArray(v.stages)&&v.stages.length>0&&v.stages.every((x:{label:unknown;note:unknown})=>typeof x.label==="string"&&typeof x.note==="string"))d=v;}catch{}
 const [step,setStep]=useState(0),[playing,setPlaying]=useState(false);
 const count=d?.stages.length??0;
 useEffect(()=>{if(!playing||count===0)return;const t=window.setInterval(()=>setStep(s=>(s+1)%count),2200);return()=>clearInterval(t)},[playing,count]);
 if(!d)return null;
 const current=Math.min(step,count-1);
 return <section className="visual-map" aria-label="Interactive concept diagram">
  <div className="visual-map-head"><div><div className="eyebrow"><GitBranch size={15}/> CONCEPT MAP</div><h2>{d.title}</h2></div><div className="map-actions"><button title="Reset" aria-label="Reset diagram" onClick={()=>{setStep(0);setPlaying(false)}}><RotateCcw size={17}/></button><button onClick={()=>setPlaying(p=>!p)}>{playing?<Pause size={16}/>:<Play size={16}/>} {playing?"Pause":"Auto play"}</button></div></div>
  <div className="map-stage-grid">{d.stages.map((s,i)=><div className="map-stage-wrap" key={i}><button className={"map-stage "+(i===current?"map-active":"")} aria-pressed={i===current} onClick={()=>{setStep(i);setPlaying(false)}}><span className="map-num">{i+1}</span><strong>{s.label}</strong><span>{s.note}</span></button>{i<count-1&&<ArrowRight className="map-arrow" aria-hidden size={19}/>}</div>)}</div>
  <div className="map-description" aria-live={playing?"off":"polite"}><div><small>STEP {current+1} OF {count}</small><h3>{d.stages[current].label}</h3><p>{d.stages[current].note}</p></div><div className="inline-controls"><button aria-label="Previous diagram step" disabled={current===0} onClick={()=>{setPlaying(false);setStep(s=>s-1)}}><ChevronLeft size={18}/></button><button aria-label="Next diagram step" disabled={current===count-1} onClick={()=>{setPlaying(false);setStep(s=>s+1)}}><ChevronRight size={18}/></button></div></div>
  <div className="map-meter" aria-hidden>{d.stages.map((_,i)=><span key={i} className={i<=current?"filled":""}/>)}</div>
 </section>
}
