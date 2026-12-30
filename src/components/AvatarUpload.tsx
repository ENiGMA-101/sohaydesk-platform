"use client";
import {useState,useRef} from "react";
import {Camera} from "lucide-react";
async function prepareAvatar(file:File):Promise<Blob>{
 if(!["image/jpeg","image/png","image/webp"].includes(file.type)||file.size>10*1024*1024)throw new Error("Select a JPEG, PNG or WebP photo under 10 MB.");
 const bitmap=await createImageBitmap(file);
 try {
  const canvas=document.createElement("canvas");canvas.width=256;canvas.height=256;
  const ctx=canvas.getContext("2d");if(!ctx)throw new Error("Image processing is unavailable.");
  const side=Math.min(bitmap.width,bitmap.height);
  ctx.fillStyle="#f0f2f6";ctx.fillRect(0,0,256,256);
  ctx.drawImage(bitmap,(bitmap.width-side)/2,(bitmap.height-side)/2,side,side,0,0,256,256);
  for(const quality of [0.88,0.74,0.60,0.48]){
   const blob=await new Promise<Blob|null>(resolve=>canvas.toBlob(resolve,"image/webp",quality));
   if(blob&&blob.size<=240*1024)return blob;
  }
  throw new Error("Could not compress photo. Choose a smaller image.");
 }finally{bitmap.close();}
}
export function AvatarUpload({onSaved}:{onSaved:(url:string)=>void|Promise<void>}){
 const input=useRef<HTMLInputElement>(null);const [busy,setBusy]=useState(false),[message,setMessage]=useState("");
 async function upload(file?:File){
  if(!file)return;setBusy(true);setMessage("");
  try{
   const blob=await prepareAvatar(file);
   const r=await fetch("/api/users/avatar",{method:"POST",headers:{"Content-Type":blob.type},body:blob});
   const d=await r.json();if(!r.ok)throw new Error(d.error||"Upload failed.");
   await onSaved(d.avatarUrl);setMessage("Profile picture updated ("+Math.ceil(d.bytes/1024)+" KB).");
  }catch(e){setMessage(e instanceof Error?e.message:"Photo upload failed.");}finally{setBusy(false);if(input.current)input.current.value="";}
 }
 return <div className="space-y-1 mt-2 text-xs"><input className="sr-only" tabIndex={-1} type="file" accept="image/jpeg,image/png,image/webp" ref={input} onChange={e=>upload(e.target.files?.[0])}/><button type="button" onClick={()=>input.current?.click()} disabled={busy} className="inline-flex items-center gap-1 rounded-lg px-2 py-1.5 border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 text-indigo-700 dark:text-indigo-300 hover:bg-indigo-50 dark:hover:bg-indigo-950 disabled:opacity-50"><Camera className="w-3.5 h-3.5"/>{busy?"Uploading…":"Change photo"}</button><p className="text-slate-500 max-w-52">Public display picture · up to 60 KB</p>{message&&<p role="status" className="text-slate-700 dark:text-slate-300 max-w-64">{message}</p>}</div>
}
