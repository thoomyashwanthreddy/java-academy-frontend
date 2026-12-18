"use client";
import {useEffect,useRef} from "react";
const API=process.env.NEXT_PUBLIC_API_BASE_URL || "http://localhost:8080/api/v1";
export default function Academy(){
 const initialized=useRef(false);
 useEffect(()=>{
  if(initialized.current)return; initialized.current=true;
  if(new URLSearchParams(location.search).has("portfolio")){location.replace("/workspace"+location.search);return}
  const script=document.createElement("script");script.src="/academy-v6/runtime.mjs";script.type="module";
  script.onerror=()=>{const root=document.getElementById("app");if(root)root.textContent="Unable to load Java Academy. Please reload."};
  document.body.appendChild(script);
 },[]);
 return <div data-api-base={API} id="academy-host"><link rel="stylesheet" href="/academy-v6/academy.css"/><div id="app"><main className="main"><h1>Java Academy</h1><p>Loading your engineering learning workspace…</p></main></div><dialog id="auth-dialog" className="modal" aria-labelledby="auth-title"><div className="modal-body" id="auth-body"/></dialog><dialog id="review-dialog" className="modal" hidden/><div id="toast" className="toast" role="status" aria-live="polite"/></div>;
}
