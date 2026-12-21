"use client";
import {useEffect,useRef} from "react";
const API=process.env.NEXT_PUBLIC_API_BASE_URL || "http://localhost:8080/api/v1";
export default function Academy(){
 const initialized=useRef(false);
 useEffect(()=>{
  if(initialized.current)return; initialized.current=true;
  if("serviceWorker" in navigator && process.env.NODE_ENV==="production") void navigator.serviceWorker.register("/sw.js").catch(()=>{});
  if(new URLSearchParams(location.search).has("portfolio")){location.replace("/workspace"+location.search);return}
  const script=document.createElement("script");script.src="/academy-v6/runtime.mjs?v=6.3.0";script.type="module";
  script.onerror=()=>{const root=document.getElementById("app");if(root){root.replaceChildren();const msg=document.createElement("main");msg.className="main";const h=document.createElement("h1");h.textContent="Java Brew could not load";const detail=document.createElement("p");detail.textContent="Check your connection, then try again. Your saved learning data is not affected.";const btn=document.createElement("button");btn.className="primary";btn.textContent="Retry";btn.onclick=()=>location.reload();msg.append(h,detail,btn);root.append(msg)}};
  document.body.appendChild(script);
 },[]);
 return <div data-api-base={API} id="academy-host"><link rel="stylesheet" href="/academy-v6/academy.css?v=6.3.0"/><div id="app"><main className="main" aria-busy="true"><h1>Java Brew</h1><p>Loading the learning catalog…</p></main></div><dialog id="auth-dialog" className="modal" aria-labelledby="auth-title"><div className="modal-body" id="auth-body"/></dialog><dialog id="review-dialog" className="modal" hidden/><div id="toast" className="toast" role="status" aria-live="polite"/></div>;
}
