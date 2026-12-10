"use client";
import {useEffect,useState} from "react";
export default function ScrollToTop(){
 const[visible,setVisible]=useState(false);
 useEffect(()=>{
  const update=()=>setVisible(window.scrollY>320);
  update();window.addEventListener("scroll",update,{passive:true});
  return()=>window.removeEventListener("scroll",update);
 },[]);
 if(!visible)return null;
 return <button type="button" className="scroll-to-top" aria-label="Scroll back to top" title="Back to top" onClick={()=>window.scrollTo({top:0,behavior:"smooth"})}>↑</button>;
}