import assert from "node:assert/strict";
import sharp from "sharp";
import {compressAvatar,MAX_AVATAR_BYTES} from "../src/lib/avatar-image";
import {parseSerpEvent,eventId,validDate} from "../src/lib/external-events";
async function main(){
 const input=await sharp({create:{width:500,height:500,channels:3,background:"#224466"}}).png().toBuffer();
 const output=await compressAvatar(input);
 assert(output.length<=MAX_AVATAR_BYTES);
 const m=await sharp(output).metadata();assert.equal(m.format,"webp");assert(m.width!<=256&&m.height!<=256);
 await assert.rejects(compressAvatar(Buffer.from("invalid")));
 await assert.rejects(compressAvatar(Buffer.alloc(257*1024)));
 const item={title:"Parser test event",link:"https://example.org/event",date:{start_date:"Jan 2",when:"January 2, 2027"},address:["Dhaka","Bangladesh"]};
 const event=parseSerpEvent(item)!;assert.equal(event.startDate,"2027-01-02");assert.equal(eventId(event),eventId(event));
 assert.equal(parseSerpEvent({...item,address:["New York, USA"]}),null);
 assert.equal(parseSerpEvent({...item,link:"javascript:alert(1)"}),null);
 assert.equal(parseSerpEvent({...item,date:{start_date:"Jan 2",when:"January 2"}})?.startDate,null);
 assert(!validDate("2027-02-30"));
 console.log("Avatar compression, security bounds, event date/geography parsing and deduplication checks passed.");
}
main().catch(e=>{console.error(e);process.exitCode=1;});
