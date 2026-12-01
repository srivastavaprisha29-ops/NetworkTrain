// Network byte order; Ethernet II without preamble or FCS.
const u16=(v,n)=>{if(!Number.isInteger(v)||v<0||v>65535)throw new RangeError(n);return v;};
const octets=(s,sep,n,radix)=>{const a=s.split(sep);if(a.length!==n||a.some(x=>!(radix===16?/^[0-9a-f]{2}$/i:/^\d{1,3}$/).test(x)||parseInt(x,radix)>255))throw new TypeError('invalid address');return Uint8Array.from(a,x=>parseInt(x,radix));};
export const ip4=s=>octets(s,'.',4,10);
export const mac=s=>octets(s,':',6,16);
export function concat(...a){const b=new Uint8Array(a.reduce((n,x)=>n+x.length,0));let i=0;for(const x of a){b.set(x,i);i+=x.length;}return b;}
export function checksum(b){let s=0;for(let i=0;i<b.length;i+=2){s+=(b[i]<<8)|(b[i+1]??0);s=(s&65535)+(s>>>16);}return (~s)&65535;}
export function ipv4({source,destination,protocol=17,ttl=64,id=0,payload=new Uint8Array()}){
 if(!Number.isInteger(ttl)||ttl<1||ttl>255||!Number.isInteger(protocol)||protocol<0||protocol>255)throw new RangeError('TTL/protocol');
 const h=new Uint8Array(20),v=new DataView(h.buffer);h[0]=0x45;v.setUint16(2,u16(20+payload.length,'length'));v.setUint16(4,u16(id,'id'));h[8]=ttl;h[9]=protocol;h.set(ip4(source),12);h.set(ip4(destination),16);v.setUint16(10,checksum(h));return concat(h,payload);
}
export function decodeIPv4(b){if(b.length<20||b[0]>>>4!==4)throw new Error('invalid IPv4');const n=(b[0]&15)*4,v=new DataView(b.buffer,b.byteOffset,b.byteLength),length=v.getUint16(2);if(n<20||n>length||length>b.length||checksum(b.subarray(0,n))!==0)throw new Error('invalid header');return {headerLength:n,length,ttl:b[8],protocol:b[9],source:[...b.subarray(12,16)].join('.'),destination:[...b.subarray(16,20)].join('.'),payload:b.slice(n,length)};}
export function forwardIPv4(b){const p=decodeIPv4(b);if(p.ttl<=1)throw new Error('TTL expired');const out=b.slice(0,p.length),v=new DataView(out.buffer);out[8]--;v.setUint16(10,0);v.setUint16(10,checksum(out.subarray(0,p.headerLength)));return out;}
export function udp({source,destination,sourcePort,destinationPort,payload=new Uint8Array()}){const h=new Uint8Array(8),v=new DataView(h.buffer);v.setUint16(0,u16(sourcePort,'port'));v.setUint16(2,u16(destinationPort,'port'));const len=u16(8+payload.length,'length');v.setUint16(4,len);const pseudo=concat(ip4(source),ip4(destination),Uint8Array.of(0,17,len>>>8,len&255));v.setUint16(6,checksum(concat(pseudo,h,payload))||65535);return concat(h,payload);}
export function ethernet({source,destination,etherType=0x0800,payload}){const h=new Uint8Array(14);h.set(mac(destination));h.set(mac(source),6);new DataView(h.buffer).setUint16(12,u16(etherType,'type'));return concat(h,payload,new Uint8Array(Math.max(0,46-payload.length)));}
export function decodeEthernet(b){if(b.length<14)throw new Error('short frame');const fmt=a=>[...a].map(x=>x.toString(16).padStart(2,'0')).join(':');return {destination:fmt(b.subarray(0,6)),source:fmt(b.subarray(6,12)),etherType:new DataView(b.buffer,b.byteOffset,b.byteLength).getUint16(12),payload:b.slice(14)};}
export const hex=b=>[...b].map(x=>x.toString(16).padStart(2,'0')).join(' ');
export const binary=b=>[...b].map(x=>x.toString(2).padStart(8,'0')).join(' ');
