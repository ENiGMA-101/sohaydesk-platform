export function passwordStrength(value:string): "Weak"|"Moderate"|"Strong" {
  if(value.length<8 || /(password|qwerty|123456|letmein|sohaydesk|admin123|abcdef)/i.test(value) || /^(.)\1+$/.test(value)) return "Weak";
  const groups=[/[a-z]/,/[A-Z]/,/\d/,/[^a-zA-Z0-9]/].filter(r=>r.test(value)).length;
  if(value.length>=12 && groups>=3 && new Set(value).size>=8 && new TextEncoder().encode(value).length<=72) return "Strong";
  return "Moderate";
}
export function strongPassword(value:unknown):value is string {
 return typeof value==="string" && passwordStrength(value)==="Strong";
}
export function suggestPassword():string {
 const chars="ABCDEFGHJKLMNPQRSTUVWXYZabcdefghijkmnopqrstuvwxyz23456789!@#$%&*-_";
 const random=new Uint32Array(32);
 let result="";
 do {
  crypto.getRandomValues(random); result="";
  for(const n of random){ if(n>=Math.floor(2**32/chars.length)*chars.length)continue; result+=chars[n%chars.length]; if(result.length===20)break; }
 }while(!strongPassword(result)||result.length!==20);
 return result;
}
