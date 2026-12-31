import { createCipheriv, createDecipheriv, randomBytes } from "node:crypto";
import sharp from "sharp";
export const MAX_IDENTITY_UPLOAD=4*1024*1024;
function key(){
 const value=process.env.IDENTITY_ENCRYPTION_KEY;
 if(!value || !/^[a-f0-9]{64}$/i.test(value))throw new Error("Identity verification is not configured. Contact the administrator.");
 return Buffer.from(value,"hex");
}
export async function encryptIdentity(file:Blob,requestId:string,userId:string) {
 if(!["image/jpeg","image/png","image/webp"].includes(file.type)||file.size>MAX_IDENTITY_UPLOAD||file.size===0)throw new Error("Choose a JPG, PNG or WebP image up to 4 MB.");
 const encryptionKey=key();
 let output:Buffer;
 try{
 const input=Buffer.from(await file.arrayBuffer());
 const metadata=await sharp(input,{limitInputPixels:16_000_000}).metadata();
 if(!["jpeg","png","webp"].includes(metadata.format??"")||(metadata.pages??1)>1)throw new Error("Invalid image");
 output=await sharp(input,{limitInputPixels:16_000_000}).rotate().resize({width:1600,height:1600,fit:"inside",withoutEnlargement:true}).webp({quality:84}).toBuffer();
 if(output.length>850*1024)output=await sharp(output).webp({quality:72}).toBuffer();
 if(output.length>850*1024)throw new Error("Image too large");
 }catch{throw new Error("Unable to read or compress the card. Use a clear JPG, PNG or WebP image.");}
 const iv=randomBytes(12),cipher=createCipheriv("aes-256-gcm",encryptionKey,iv);
 cipher.setAAD(Buffer.from(requestId+":"+userId));
 const ciphertext=Buffer.concat([cipher.update(output),cipher.final()]);
 return Buffer.concat([iv,cipher.getAuthTag(),ciphertext]);
}
export function decryptIdentity(proof:Buffer,requestId:string,userId:string) {
 const decipher=createDecipheriv("aes-256-gcm",key(),proof.subarray(0,12));
 decipher.setAAD(Buffer.from(requestId+":"+userId));decipher.setAuthTag(proof.subarray(12,28));
 return Buffer.concat([decipher.update(proof.subarray(28)),decipher.final()]);
}
