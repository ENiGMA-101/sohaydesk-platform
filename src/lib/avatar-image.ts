import sharp from "sharp";
export const MAX_AVATAR_BYTES=60*1024;
export async function compressAvatar(input:Buffer){
 if(input.length>256*1024||input.length===0)throw new Error("invalid_image");
 const pipeline=sharp(input,{limitInputPixels:4096*4096,failOn:"error"});
 const metadata=await pipeline.metadata();
 if(!metadata.format||!["jpeg","png","webp"].includes(metadata.format)||(metadata.pages??1)>1)throw new Error("invalid_image");
 for(const size of [256,224,192]){
  for(const quality of [82,70,55,40]){
   const bytes=await pipeline.clone().autoOrient().resize(size,size,{fit:"cover",position:"centre"}).webp({quality,effort:4}).toBuffer();
   if(bytes.length<=MAX_AVATAR_BYTES)return bytes;
  }
 }
 throw new Error("image_too_large");
}
