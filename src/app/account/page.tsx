"use client";
import Link from "next/link";
import { FormEvent, useState } from "react";
import { createUserWithEmailAndPassword, sendEmailVerification, signInWithEmailAndPassword, updateProfile } from "firebase/auth";
import { getFirebaseClientAuth } from "@/lib/firebase/client";

export default function AccountPage() {
  const [mode,setMode]=useState<"login"|"register">("login"),[error,setError]=useState(""),[busy,setBusy]=useState(false);
  async function submit(event:FormEvent<HTMLFormElement>){
    event.preventDefault();setError("");setBusy(true);
    const form=new FormData(event.currentTarget),email=String(form.get("email")||"").trim().toLowerCase(),password=String(form.get("password")||""),name=String(form.get("name")||"").trim();
    try {
      const auth=getFirebaseClientAuth();
      if(mode==="register"){
        const credential=await createUserWithEmailAndPassword(auth,email,password);
        await updateProfile(credential.user,{displayName:name});
        await sendEmailVerification(credential.user);
        await fetch("/api/auth/register",{method:"POST",headers:{"Content-Type":"application/json"},body:JSON.stringify({idToken:await credential.user.getIdToken(),name})});
        await auth.signOut();
        setError("Account created. Check your email and verify your address before signing in.");
        setMode("login");
      } else {
        const credential=await signInWithEmailAndPassword(auth,email,password);
        await credential.user.reload();
        if(!credential.user.emailVerified){await sendEmailVerification(credential.user);await auth.signOut();throw new Error("Verify your email first. We have sent another verification link.");}
        const response=await fetch("/api/auth/login",{method:"POST",headers:{"Content-Type":"application/json"},body:JSON.stringify({idToken:await credential.user.getIdToken(true)})});
        const result=await response.json();if(!response.ok)throw new Error(result.error||"Sign in failed.");
        location.href=result.user.role==="ADMIN"?"/admin":"/account/orders";
      }
    }catch(e){setError(e instanceof Error?e.message:"Unable to continue.");}finally{setBusy(false);}
  }
  return <main className="flex min-h-screen items-center justify-center bg-[#f8f5f0] px-5 py-12 text-[#25211f]"><section className="w-full max-w-md bg-white p-8 shadow-sm md:p-12"><Link href="/" className="font-serif text-3xl">zee<span className="text-[#b76e79]">city</span>.</Link><p className="mt-10 text-[10px] uppercase tracking-[.2em] text-[#b76e79]">Your Zeecity account</p><h1 className="mt-2 font-serif text-4xl">{mode==="login"?"Welcome back.":"Create an account."}</h1><p className="mt-3 text-sm leading-6 text-[#77716d]">{mode==="login"?"Sign in to view your orders and manage your details.":"A little more convenience for your next beauty ritual."}</p><form className="mt-8 space-y-4" onSubmit={submit}>{mode==="register"&&<label className="block text-xs uppercase tracking-widest">Full name<input required name="name" minLength={2} autoComplete="name" className="mt-2 w-full border border-[#e5ded7] px-4 py-3 text-base normal-case tracking-normal"/></label>}<label className="block text-xs uppercase tracking-widest">Email address<input required type="email" name="email" autoComplete="email" className="mt-2 w-full border border-[#e5ded7] px-4 py-3 text-base normal-case tracking-normal"/></label><label className="block text-xs uppercase tracking-widest">Password<input required type="password" name="password" minLength={mode==="register"?10:1} autoComplete={mode==="login"?"current-password":"new-password"} className="mt-2 w-full border border-[#e5ded7] px-4 py-3 text-base normal-case tracking-normal"/>{mode==="register"&&<small className="mt-1 block text-[#77716d]">Use at least 10 characters.</small>}</label>{error&&<p role="alert" className="text-sm text-red-700">{error}</p>}<button disabled={busy} className="w-full bg-[#292321] px-5 py-4 text-xs uppercase tracking-[.16em] text-white disabled:opacity-60">{busy?"Please wait…":mode==="login"?"Sign in":"Create account"}</button></form><p className="mt-6 text-sm text-[#77716d]">{mode==="login"?"New to Zeecity?":"Already have an account?"} <button className="text-[#9c5965] underline" onClick={()=>{setMode(mode==="login"?"register":"login");setError("");}}>{mode==="login"?"Create an account":"Sign in"}</button></p><Link href="/" className="mt-8 inline-block text-xs uppercase tracking-widest">← Back to store</Link></section></main>;
}
