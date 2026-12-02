import*as f from'node:fs';
const E=c=>({e:c}),VE=E('#VALUE!'),DE=E('#DIV/0!'),RE=E('#REF!'),NE=E('#N/A'),UE=E('#NUM!'),CE=E('#CIRC!'),ME=E('#NAME?'),isE=v=>v?.e,mn=Math.min,mx=Math.max;
const NT=/^\s*([+-]?(?:\d+\.?\d*|\.\d+)(?:[eE][+-]?\d+)?)\s*(%?)\s*$/;
const TR=/\s*(?:(\d+\.?\d*)|("(?:[^"]|"")*")|(\$?[A-Z]\$?[1-9]\d?\d?(?::\$?[A-Z]\$?[1-9]\d?\d?)?)(?![\w.(])|([A-Za-z_][\w.]*)|(<>|<=|>=|[-+*/^&=<>%(),]))/y;
const tok=s=>{let o=[],a=0,m;while(s.slice(a).trim()){TR.lastIndex=a;m=TR.exec(s);if(!m)throw 0;a=TR.lastIndex;o.push(m[1]?['n',+m[1]]:m[2]?['s',m[2].slice(1,-1).replaceAll('""','"')]:m[3]?['r',m[3].replaceAll('$','')]:m[4]?['w',m[4].toUpperCase()]:['o',m[5]])}return o}
const cc=s=>[s.charCodeAt(0)-64,+s.slice(1)];
const parse=s=>{let t=tok(s),i=0;
const is=v=>t[i]?.[0]=='o'&&t[i][1]==v;
const ex=v=>{if(!is(v))throw 0;i++};
const O='=<><><=>=&+-*/^',L='111111111233445',P=o=>+L[O.indexOf(o)];
const pr=p=>{let a=un();while(t[i]?.[0]=='o'&&P(t[i][1])>=p){let o=t[i++][1];a=['b',o,a,pr(P(o)+1)]}return a};
const prim=()=>{let k=t[i++];if(!k)throw 0;
if('ns'.includes(k[0]))return['l',k[1]];
if(k[0]=='r'){let p=k[1].split(':');let a=cc(p[0]);if(p.length<2)return['r',...a];let b=cc(p[1]);return['g',mn(a[0],b[0]),mn(a[1],b[1]),mx(a[0],b[0]),mx(a[1],b[1])]}
if(k[0]=='w'){let w=k[1];if(is('(')){i++;let A=[];while(!is(')')){A.push(pr(1));if(!is(','))break;i++}ex(')');return['f',w,A]}return w=='TRUE'||w=='FALSE'?['l',w[0]=='T']:['n',w]}
if(k[1]=='('){let e=pr(1);ex(')');return e}
throw 0};
const un=()=>{let a=is('-')||is('+')?['u',t[i++][1],un()]:prim();while(is('%')){i++;a=['p',a]}return a};
let r=pr(1);if(t[i])throw 0;return r}
const cv=s=>s[0]=="'"?s.slice(1):s=='TRUE'||s=='FALSE'?s[0]=='T':/^-?\d+(\.\d+)?$/.test(s)?+s:s;
const wb=t=>{let a=[];for(let l of t.split('\n')){if(!l)continue;let q=l.split('\t'),r=q[0];a.push({ref:r,c:r.charCodeAt(0)-64,r:+r.slice(1),content:q[1]})}return a}
const fin=x=>isFinite(x)?x:UE,ad=(a,b)=>a+b;
const toN=v=>{if(typeof v!='string')return v==null?0:isE(v)?v:typeof v=='number'?v:+v;let m=NT.exec(v);return m?+m[1]/(m[2]?100:1):VE}
const toT=v=>typeof v=='number'?''+ +v.toPrecision(15):typeof v=='string'?v:v==null?'':isE(v)?v:v?'TRUE':'FALSE';
const toB=v=>typeof v=='boolean'?v:isE(v)?v:v==null?0:typeof v=='number'?v!=0:(v=v.toUpperCase())=='TRUE'?1:v=='FALSE'?0:VE;
const rk=v=>typeof v=='number'?0:typeof v=='string'?1:2;
const ord=(a,b)=>{a??=[0,'',false][rk(b)];b??=[0,'',false][rk(a)];let x=rk(a),y=rk(b);if(x!=y)return x<y?-1:1;if(x==1){let A=a.toLowerCase(),B=b.toLowerCase();return(A>B)-(A<B)}let p=+a,q=+b;return(p>q)-(p<q)}
const same=(a,b)=>a!=null&&b!=null&&!isE(a)&&!isE(b)&&rk(a)==rk(b);
const ck=(A,a,b)=>A.length<a||A.length>b;
const sheet=cs=>{
let at={},fs=[];
for(let x of cs){if(x.f=x.content[0]=='='){x.a=null;try{x.a=parse(x.content.slice(1))}catch{}}else x.v=cv(x.content);at[x.r*32+x.c]=x;if(x.f)fs.push(x)}
function nm(n,S,R){if(!n)return;let k=n[0];if(k=='r'||k=='g')(k=='r'?S:R).push(n);else if(k=='f')for(let a of n[2])nm(a,S,R);else{nm(n[k=='p'?1:2],S,R);if(k=='b')nm(n[3],S,R)}}
for(let x of fs){let S=[],R=[];nm(x.a,S,R);let o=new Set();for(let s of S){let g=at[s[2]*32+s[1]];if(g?.f)o.add(g)}for(let q of R)for(let g of fs)if(g.c>=q[1]&&g.c<=q[3]&&g.r>=q[2]&&g.r<=q[4])o.add(g);x.o=o}
let circ=new Set();
for(let x of fs){let s=new Set([x]),q=[x];while(q[0]){let v=q.pop();for(let w of v.o)if(w==x)circ.add(x);else if(!s.has(w))q.push(w),s.add(w);}}
const val=(c,r)=>{let x=at[r*32+c];if(!x)return null;if(!x.f)return x.v;if(circ.has(x))return CE;if(x.a==null)return VE;return x.v??=ev(x.a)??0};
const rect=n=>n[0]=='g'?n.slice(1):n[0]=='r'?[n[1],n[2],n[1],n[2]]:null;
const cells=q=>{let o=[];for(let r=q[1];r<=q[3];r++)for(let c=q[0];c<=q[2];c++)o.push(val(c,r));return o};
const ag=(A,f)=>{let x=nums(A);return isE(x)?x:f(x)};
const nums=A=>{let o=[];for(let a of A){let q=rect(a),V=q?cells(q):[toN(ev(a))];for(let v of V){if(isE(v))return v;if(typeof v=='number')o.push(v)}}return o}
const lk=(v,L,t)=>{let f=-1;for(let k in L){let x=L[k];if(!same(x,v))continue;let o=ord(x,v);if(!t){if(!o)return+k}else if((t<0?o:-o)>=0)f=k;else break}return+f}
const gn=a=>{let v=toN(ev(a));return isE(v)?v:Math.trunc(v)};
const F={
SUM:A=>ag(A,x=>fin(x.reduce(ad,0))),
AVERAGE:A=>ag(A,x=>x.length?fin(x.reduce(ad,0)/x.length):DE),
MIN:A=>ag(A,x=>x.length?Math.min(...x):0),
MAX:A=>ag(A,x=>x.length?Math.max(...x):0),
COUNT:A=>{let n=0;for(let a of A){let q=rect(a),V=q?cells(q):[ev(a)];for(let v of V)if(typeof v=='number'||!q&&(typeof v=='boolean'||NT.test(v)))n++}return n},
IF:A=>{if(ck(A,2,3))return VE;let c=toB(ev(A[0]));if(isE(c))return c;return c?ev(A[1]):A[2]?ev(A[2]):false},
VLOOKUP:A=>{if(ck(A,3,4))return VE;let v=ev(A[0]);if(isE(v))return v;if(v==null)return NE;let q=rect(A[1]);if(!q)return VE;let c=gn(A[2]);if(isE(c))return c;let ap=A[3]?toB(ev(A[3])):1;if(isE(ap))return ap;if(c<1)return VE;if(c>q[2]-q[0]+1)return RE;let k=lk(v,cells([q[0],q[1],q[0],q[3]]),+ap);return k<0?NE:val(q[0]+c-1,q[1]+k)},
INDEX:A=>{if(ck(A,2,3))return VE;let q=rect(A[0]);if(!q)return VE;let r=gn(A[1]);if(isE(r))return r;let c=1;if(A[2])c=gn(A[2]);else if(q[1]==q[3]&&q[2]>q[0]){c=r;r=1}if(isE(c))return c;if(r<1||c<1)return VE;if(r>q[3]-q[1]+1||c>q[2]-q[0]+1)return RE;return val(q[0]+c-1,q[1]+r-1)},
MATCH:A=>{if(ck(A,2,3))return VE;let v=ev(A[0]);if(isE(v))return v;if(v==null)return NE;let q=rect(A[1]);if(!q)return VE;let t=A[2]?gn(A[2]):1;if(isE(t))return t;t=Math.sign(t);if(q[1]!=q[3]&&q[0]!=q[2])return NE;let k=lk(v,cells(q),t);return k<0?NE:k+1},
CONCAT:A=>{let s='';for(let a of A){let q=rect(a);for(let v of q?cells(q):[ev(a)]){let t=toT(v);if(isE(t))return t;s+=t}}return s},
LEFT:A=>side(A,1),
RIGHT:A=>side(A,0),
LEN:A=>{if(ck(A,1,1))return VE;let t=toT(ev(A[0]));return isE(t)?t:t.length},
DATE:A=>{if(ck(A,3,3))return VE;let p=A.map(gn),e=p.find(isE);if(e)return e;if(p[0]<1900||p[0]>9999)return UE;let s=Date.UTC(p[0],p[1]-1,p[2])/864e5+25569;return s<61||s>2958465?UE:s},
YEAR:A=>part(A,0),
MONTH:A=>part(A,1),
DAY:A=>part(A,2)};
const side=(A,l)=>{if(ck(A,1,2))return VE;let t=toT(ev(A[0]));if(isE(t))return t;let n=A[1]?gn(A[1]):1;if(isE(n))return n;if(n<0)return VE;return l?t.slice(0,n):n?t.slice(-n):''}
const part=(A,k)=>{if(ck(A,1,1))return VE;let n=toN(ev(A[0]));if(isE(n))return n;n=Math.floor(n);if(n<61||n>2958465)return UE;let d=new Date((n-25569)*864e5);return d['getUTC'+['FullYear','Month','Date'][k]]()+(k==1)}
const ev=n=>{let k=n[0];
if(k=='l')return n[1];
if(k=='r')return val(n[1],n[2]);
if(k=='g')return VE;
if(k=='n')return ME;
if(k=='u'){let v=ev(n[2]),x=toN(v);return n[1]=='+'?v:isE(x)?x:-x}
if(k=='p'){let x=toN(ev(n[1]));return isE(x)?x:x/100}
if(k=='f'){let f=F.hasOwnProperty(n[1])?F[n[1]]:null;return f?f(n[2]):ME}
let op=n[1],a=ev(n[2]),b=ev(n[3]);
if(op=='&'){let s=toT(a),t=toT(b);return isE(s)?s:isE(t)?t:s+t}
if('<>=<=>='.includes(op)){if(isE(a))return a;if(isE(b))return b;let o=ord(a,b);return op=='='?o==0:op=='<>'?o!=0:op=='<'?o<0:op=='>'?o>0:op=='<='?o<=0:o>=0}
let x=toN(a),y=toN(b);if(isE(x))return x;if(isE(y))return y;
if(op=='/')return y==0?DE:fin(x/y);
if(op!='^')return fin(op=='+'?x+y:op=='-'?x-y:x*y);
if(x==0)return y==0?UE:y<0?DE:y!=y?UE:0;let p=x**y;return p==p?fin(p):UE}
return[val,fs];
}
const fmt=v=>isE(v)?v.e:typeof v=='number'?''+v:typeof v=='boolean'?v?'TRUE':'FALSE':typeof v=='string'?JSON.stringify(v):'0';
const e=process.env,I=e.MAKEFUN_INPUT_DIR,O=e.MAKEFUN_OUTPUT_DIR;
for(let id of f.readdirSync(I)){let cs=wb(f.readFileSync(I+'/'+id+'/workbook.txt','utf8')),S=sheet(cs),o=S[1].map(x=>x.ref+'\t'+fmt(S[0](x.c,x.r)));f.mkdirSync(O+'/'+id,{recursive:true});f.writeFileSync(O+'/'+id+'/values.txt',o.join('\n')+'\n')}
