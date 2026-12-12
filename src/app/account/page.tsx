"use client";

import Link from "next/link";
import { FormEvent, useEffect, useState } from "react";
import { createUserWithEmailAndPassword, sendEmailVerification, signInWithEmailAndPassword, updateEmail, updateProfile } from "firebase/auth";
import { getFirebaseClientAuth } from "@/lib/firebase/client";

type Profile = { name: string; email: string; phone?: string; address?: string; role: "CUSTOMER" | "ADMIN" };

export default function AccountPage() {
  const [mode,setMode]=useState<"login"|"register">("login");
  const [error,setError]=useState("");
  const [notice,setNotice]=useState("");
  const [busy,setBusy]=useState(false);
  const [showPassword,setShowPassword]=useState(false);
  const [verificationUser,setVerificationUser]=useState<import("firebase/auth").User|null>(null);
  const [verificationEmail,setVerificationEmail]=useState("");
  const [profile,setProfile]=useState<Profile|null>(null);
  const [profileLoading,setProfileLoading]=useState(true);
  const [profileSaving,setProfileSaving]=useState(false);

  useEffect(()=>{const params=new URLSearchParams(window.location.search);if(params.get("mode")==="register")setMode("register");fetch("/api/account/profile",{cache:"no-store"}).then(async r=>{if(!r.ok)throw new Error("SIGNED_OUT");const d=await r.json();setProfile(d.user);}).catch(()=>setProfile(null)).finally(()=>setProfileLoading(false));},[]);

  async function submit(event:FormEvent<HTMLFormElement>){
    event.preventDefault();setError("");setNotice("");setBusy(true);
    const form=new FormData(event.currentTarget),email=String(form.get("email")||"").trim().toLowerCase(),password=String(form.get("password")||""),name=String(form.get("name")||"").trim(),phone=String(form.get("phone")||"").trim();
    try{
      const auth=getFirebaseClientAuth();
      if(mode==="register"){
        const credential=await createUserWithEmailAndPassword(auth,email,password);
        await updateProfile(credential.user,{displayName:name});
        setVerificationUser(credential.user);setVerificationEmail(email);
        await sendEmailVerification(credential.user);
        const response=await fetch("/api/auth/register",{method:"POST",headers:{"Content-Type":"application/json"},body:JSON.stringify({idToken:await credential.user.getIdToken(),name,phone})});
        const result=await response.json();
        if(!response.ok)throw new Error(result.error||"Account could not be created.");
              }else{
        const credential=await signInWithEmailAndPassword(auth,email,password);
        await credential.user.reload();
        if(!credential.user.emailVerified){setVerificationUser(credential.user);setVerificationEmail(credential.user.email||email);await sendEmailVerification(credential.user);return;}
        const response=await fetch("/api/auth/login",{method:"POST",headers:{"Content-Type":"application/json"},body:JSON.stringify({idToken:await credential.user.getIdToken(true)})});
        const result=await response.json();if(!response.ok)throw new Error(result.error||"Sign in failed.");
        const requestedNext=new URLSearchParams(window.location.search).get("next");const safeNext=requestedNext&&requestedNext.startsWith("/")&&!requestedNext.startsWith("//")?requestedNext:null;location.href=result.user.role==="ADMIN"?"/admin":(safeNext||"/account");
      }
    }catch(e){setError(e instanceof Error?e.message:"Unable to continue.");}
    finally{setBusy(false);}
  }

  async function resend(){if(!verificationUser)return;setBusy(true);setError("");setNotice("");try{await sendEmailVerification(verificationUser);setNotice("A new verification email has been sent.");}catch(e){setError(e instanceof Error?e.message:"Could not resend the verification email.");}finally{setBusy(false);}}
  async function changeVerificationEmail(event:FormEvent<HTMLFormElement>){event.preventDefault();if(!verificationUser)return;const form=new FormData(event.currentTarget),nextEmail=String(form.get("newEmail")||"").trim().toLowerCase();if(!nextEmail)return;setBusy(true);setError("");setNotice("");try{await updateEmail(verificationUser,nextEmail);await sendEmailVerification(verificationUser);setVerificationEmail(nextEmail);setNotice("Email updated. A new verification link has been sent to the new address.");}catch(e){setError(e instanceof Error?e.message:"Could not change the email address.");}finally{setBusy(false);}}
  async function checkVerified(){if(!verificationUser)return;setBusy(true);setError("");try{await verificationUser.reload();if(!verificationUser.emailVerified){setError("Your email is not verified yet. Open the latest verification email and try again.");return;}await getFirebaseClientAuth().signOut();setVerificationUser(null);setMode("login");setNotice("Email verified. You can now sign in.");}catch(e){setError(e instanceof Error?e.message:"Could not check verification status.");}finally{setBusy(false);}}
  async function cancelVerification(){try{await getFirebaseClientAuth().signOut();}catch{}setVerificationUser(null);setError("");setNotice("Verification paused. Sign in after verifying your email.");setMode("login");}
  async function saveProfile(event:FormEvent<HTMLFormElement>){event.preventDefault();setProfileSaving(true);setError("");setNotice("");const f=new FormData(event.currentTarget);try{const r=await fetch("/api/account/profile",{method:"PATCH",headers:{"Content-Type":"application/json"},body:JSON.stringify({name:f.get("name"),phone:f.get("phone"),address:f.get("address")})});const d=await r.json();if(!r.ok)throw new Error(d.error||"Could not update profile.");setProfile(d.user);setNotice("Your profile has been updated.");}catch(e){setError(e instanceof Error?e.message:"Could not update profile.");}finally{setProfileSaving(false);}}

  if(profileLoading)return <main className="min-h-[65vh] grid place-items-center"><p className="text-sm text-[#77716d]">Loading your account…</p></main>;
  if(profile)return <main className="min-h-[70vh] bg-[#fdeff6] px-5 py-12 text-[#1a1216]"><div className="mx-auto max-w-3xl"><div className="flex items-center justify-between"><div><p className="text-[10px] uppercase tracking-[.2em] text-[#cc246c]">Your Zeecity account</p><h1 className="mt-2 font-serif text-4xl">Your profile</h1></div><Link href="/account/orders" className="text-xs uppercase tracking-widest underline">Your orders ↗</Link></div><section className="mt-8 border border-[#f3c2d8] bg-white p-6 md:p-9"><div className="mb-7"><p className="text-xs uppercase tracking-widest text-[#7a0a3f]">Account email</p><p className="mt-2 text-lg">{profile.email}</p><p className="mt-1 text-xs text-[#77716d]">Email address is used for sign-in and order updates.</p></div><form onSubmit={saveProfile} className="space-y-5"><label className="block text-xs uppercase tracking-widest">Full name<input required name="name" minLength={2} defaultValue={profile.name} className="mt-2 w-full border border-[#f3c2d8] px-4 py-3 text-base normal-case tracking-normal"/></label><label className="block text-xs uppercase tracking-widest">Phone number<input name="phone" type="tel" defaultValue={profile.phone||""} className="mt-2 w-full border border-[#f3c2d8] px-4 py-3 text-base normal-case tracking-normal"/></label><label className="block text-xs uppercase tracking-widest">Delivery address<textarea name="address" rows={3} defaultValue={profile.address||""} className="mt-2 w-full border border-[#f3c2d8] px-4 py-3 text-base normal-case tracking-normal"/></label>{error&&<p role="alert" className="text-sm text-red-700">{error}</p>}{notice&&<p role="status" className="text-sm text-[#7a0a3f]">{notice}</p>}<button disabled={profileSaving} className="bg-[#cc246c] px-6 py-4 text-xs uppercase tracking-widest text-white disabled:opacity-60">{profileSaving?"Saving…":"Save profile"}</button></form><button onClick={async()=>{await fetch("/api/auth/logout",{method:"POST"});location.href="/account";}} className="mt-8 text-xs uppercase tracking-widest underline">Sign out</button></section></div></main>;

  return <main className="za-auth">
    <section className="za-mirror">
      <p className="za-kicker">YOUR ZEECITY ACCOUNT</p>
      <h1>{mode==="register"?"Come on in, gorgeous.":"Hello again, lovely."}</h1>
      <p className="za-sub">{mode==="register"?"Save your favourites and check out faster.":"Your orders and details are waiting."}</p>
      <div className={"za-switch"+(mode==="register"?" right":"")}>
        <button type="button" aria-pressed={mode==="login"} onClick={()=>{setMode("login");setError("");setNotice("");}}>Sign in</button>
        <button type="button" aria-pressed={mode==="register"} onClick={()=>{setMode("register");setError("");setNotice("");}}>Create account</button>
      </div>
      <form onSubmit={submit}>
        {mode==="register"&&<>
          <label>Full name<input required name="name" minLength={2} autoComplete="name"/></label>
          <label>Phone number<input required name="phone" type="tel" inputMode="tel" autoComplete="tel" minLength={7} maxLength={20} placeholder="+234 800 000 0000"/></label>
        </>}
        <label>Email address<input required type="email" name="email" autoComplete="email"/></label>
        <label>Password<span className="za-pass"><input required type={showPassword?"text":"password"} name="password" minLength={mode==="register"?10:1} autoComplete={mode==="login"?"current-password":"new-password"}/><button type="button" onClick={()=>setShowPassword(v=>!v)}>{showPassword?"Hide":"Show"}</button></span></label>
        {mode==="register"&&<p className="za-hint">Use at least 10 characters.</p>}
        {error&&<p className="za-error" role="alert">{error}</p>}
        {notice&&<p className="za-notice" role="status">{notice}</p>}
        <button className="za-go" disabled={busy}>{busy?"One moment…":mode==="register"?"Create account":"Sign in"}</button>
      </form>
      <Link href="/">Back to store</Link>
    </section>
      {verificationUser&&<div className="fixed inset-0 z-[100] grid place-items-center bg-[#1a1216]/70 p-4" role="dialog" aria-modal="true" aria-labelledby="verify-title"><section className="w-full max-w-lg bg-white p-7 shadow-2xl md:p-9"><p className="text-[10px] uppercase tracking-[.2em] text-[#cc246c]">One last step</p><h2 id="verify-title" className="mt-3 font-serif text-3xl">Verify your email</h2><p className="mt-3 text-sm leading-6 text-[#77716d]">We sent a verification link to <strong className="break-all text-[#1a1216]">{verificationEmail}</strong>. Keep this window open while you check your inbox. You can resend the link or change the email address below.</p><form onSubmit={changeVerificationEmail} className="mt-6"><label className="block text-xs uppercase tracking-widest">Change email address<input required type="email" name="newEmail" key={verificationEmail} defaultValue={verificationEmail} className="mt-2 w-full border border-[#f3c2d8] px-4 py-3 text-base normal-case tracking-normal"/></label><button disabled={busy} className="mt-3 w-full border border-[#cc246c] px-4 py-3 text-xs uppercase tracking-widest text-[#cc246c] disabled:opacity-50">Update email and resend</button></form>{error&&<p role="alert" className="mt-4 text-sm text-red-700">{error}</p>}{notice&&<p role="status" className="mt-4 text-sm text-[#7a0a3f]">{notice}</p>}<div className="mt-5 grid gap-3 sm:grid-cols-2"><button disabled={busy} onClick={resend} className="border border-[#2a1b22] px-4 py-3 text-xs uppercase tracking-widest">Resend verification</button><button disabled={busy} onClick={checkVerified} className="bg-[#cc246c] px-4 py-3 text-xs uppercase tracking-widest text-white">I have verified</button></div><button disabled={busy} onClick={cancelVerification} className="mt-5 text-xs text-[#77716d] underline">Cancel for now</button></section></div>}
  </main>;
}