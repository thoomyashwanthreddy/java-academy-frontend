"use client";
import {useEffect,useState} from "react";
import {api} from "@/lib/api";
import Legacy from "./legacy";
import "../globals.css";
export default function Workspace(){
 const [ready,setReady]=useState(false),[allowed,setAllowed]=useState(false),[back,setBack]=useState("/#dashboard");
 useEffect(()=>{let active=true;const token=sessionStorage.getItem("academy-session");const portfolio=new URLSearchParams(location.search).has("portfolio");if(portfolio){setAllowed(true);setReady(true);return}
 if(!token){location.replace("/#dashboard");return}
 api<{id:string}>("/auth/me",token).then(user=>{if(active){setAllowed(true);try{const prior=JSON.parse(sessionStorage.getItem("academy-v6-classic-return")||"null");if(prior?.owner===user.id&&typeof prior.route==="string"&&/^[A-Za-z0-9_\/-]+$/.test(prior.route))setBack("/#"+prior.route)}catch{}}}).catch(()=>location.replace("/#dashboard")).finally(()=>{if(active)setReady(true)});return()=>{active=false}},[]);
 if(!ready||!allowed)return <main className="loading-screen dark">Opening engineering workspace… <a href="/">Return to Academy</a></main>;
 return <><div style={{position:"sticky",top:0,zIndex:99,padding:"8px 16px",background:"#151c2a",color:"#fff"}}><a href={back}>← Back to Java Academy</a></div><Legacy/></>;
}
