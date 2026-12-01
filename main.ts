import fs from'node:fs';
const e=process.env,I=e.MAKEFUN_INPUT_DIR??'/input',O=e.MAKEFUN_OUTPUT_DIR??'/output';
const E=v=>v&&v.e;
const[VE,DE,RE,NE,AE,UE,CE]='#VALUE!,#DIV/0!,#REF!,#NAME?,#N/A,#NUM!,#CIRC!'.split(',').map(e=>({e}));
const A=s=>[s.charCodeAt(0)-64,+s.slice(1)];
const TOK=/\s*(?:(\d+(?:\.\d+)?)|("(?:[^"]|"")*")|(\$?[A-Z]\$?[1-9]\d{0,2}(?::\$?[A-Z]\$?[1-9]\d{0,2})?)(?![\w.(])|([A-Za-z_][\w.]*)|(<>|<=|>=|[-+*/^&=<>%(),]))/y;
let L,q;
function parse(src){
  L=[];
  const ts=[];let m,i=TOK.lastIndex=0,p=0;
  while(p<src.length&&(TOK.lastIndex=p,m=TOK.exec(src)))ts.push(m),p=TOK.lastIndex;
  if(src.slice(p).trim()||!ts.length)return['l',VE];
  const op=v=>ts[i]?.[5]===v;
  const bin=(n,o)=>()=>{let a=n();while(o.includes(ts[i]?.[5]))a=['b',ts[i++][5],a,n()];return a;};
  const prim=()=>{
    const t=ts[i++];
    if(t[1])return['l',+t[1]];
    if(t[2])return['l',t[2].slice(1,-1).replaceAll('""','"')];
    if(t[3]){
      const p=t[3].replaceAll('$','').split(':'),a=A(p[0]),b=A(p[1]||p[0]);
      return L[L.push(['g',Math.min(a[0],b[0]),Math.min(a[1],b[1]),Math.max(a[0],b[0]),Math.max(a[1],b[1]),!p[1]])-1];
    }
    if(t[4]){
      const w=t[4].toUpperCase();
      if(!op('('))return w==='TRUE'||w==='FALSE'?['l',w[0]==='T']:['m',w];
      const a=[];
      for(i++;!op(')');op(',')&&i++)a.push(cmp());
      i++;
      return['f',w,a];
    }
    const e=cmp();return i++,e;
  };
  const un=()=>op('-')?['u',(i++,un())]:op('+')?(i++,un()):prim();
  const pct=()=>{let a=un();while(op('%'))a=['p',a],i++;return a;};
  const cmp=bin(bin(bin(bin(bin(pct,'^'),'*/'),'+-'),'&'),'<=<>=');
  try{return(q=cmp(),i<ts.length?['l',VE]:q)}catch{return['l',VE]}
}
const NT=/^\s*([+-]?(\d+\.?\d*|\.\d+)(?:[eE][+-]?\d+)?)\s*(%?)\s*$/;
const N=v=>typeof v=='number'?v:v==null?0:E(v)?v:typeof v=='boolean'?+v:(q=NT.exec(v))?+q[1]/(q[3]?100:1):VE;
const T=v=>typeof v=='string'?v:v==null?'':E(v)?v:typeof v=='boolean'?v?'TRUE':'FALSE':`${+v.toPrecision(15)}`;
const B=v=>typeof v=='boolean'?v:E(v)?v:v==null?0:typeof v=='number'?v:({TRUE:1,FALSE:0})[v.toUpperCase()]??VE;
const R=v=>typeof v=='number'?0:typeof v=='string'?1:2;
const Z=(a,b)=>a==null?(b==null?0:[0,'',!1][R(b)]):a;
const Q=(a,b)=>{
  a=Z(a,b);b=Z(b,a);
  const x=R(a),y=R(b);
  if(x!==y)return x<y?-1:1;
  if(x===1)return(a=a.toLowerCase())<(b=b.toLowerCase())?-1:a>b?1:0;
  return Math.sign(+a-+b)||0;
};
const ST=(a,b)=>a!=null&&b!=null&&!E(a)&&!E(b)&&R(a)===R(b);
const fin=x=>isFinite(x)?x:UE;
const f=v=>E(v)?v.e:typeof v=='boolean'?v?'TRUE':'FALSE':typeof v=='string'?JSON.stringify(v):''+(v===0?0:v);
function w(text){
  const cells={};
  for(const line of text.split('\n')){
    if(!line)continue;
    const[ref,s]=line.split('\t'),[c,r]=A(ref),x={ref,c,r};
    if(s[0]==='='){x.f=1;x.a=parse(s.slice(1));x.ns=L;}
    else x.v=s[0]==="'"?s.slice(1):s==='TRUE'?true:s==='FALSE'?false:/^-?\d+(\.\d+)?$/.test(s)?+s:s;
    cells[r*32+c]=x;
  }
  const Fs=Object.values(cells).filter(x=>x.f);
  const S=x=>Fs.filter(h=>x.ns.some(([,a,b,c,d])=>h.c>=a&&h.c<=c&&h.r>=b&&h.r<=d));
  const J=(t,j,s=new Set())=>S(j).some(u=>u===t||!s.has(u)&&s.add(u)&&J(t,u,s));
  const G=new Set(Fs.filter(j=>J(j,j)));
  const g=(c,r)=>{
    const x=cells[r*32+c];
    return!x?null:!x.f?x.v:G.has(x)?CE:x.v??(x.v=V(x.a)??0);
  };
  const C=(a,b,c,d)=>{const o=[];for(let r=b;r<=d;r++)for(let k=a;k<=c;k++)o.push(g(k,r));return o;};
  const U=a=>{const o=[];for(const n of a)for(const v of n[0]==='g'?C(n[1],n[2],n[3],n[4]):[N(V(n))]){if(E(v))return v;typeof v=='number'&&o.push(v);}return o;};
  const K=(v,l,t)=>{let j=-1,k=0;for(const x of l){if(ST(x,v)){const o=Q(x,v);if(!t){if(!o)return k;}else if(t>0?o<=0:o>=0)j=k;else break;}k++}return j;};
  const W=a=>{const v=N(V(a));return E(v)?v:Math.trunc(v);};
  const M=x=>x.reduce((s,v)=>s+v,0);
  const Y=(a,j)=>{const x=U(a);return E(x)?x:j(x);};
  const D=(a,l)=>{
    if(!a.length||a.length>2)return VE;
    const t=T(V(a[0]));
    if(E(t))return t;
    const n=W(a[1]||['l',1]);
    if(E(n))return n;
    if(n<0)return VE;
    return l?t.slice(0,n):n?t.slice(-n):'';
  };
  const P=(a,k)=>{
    if(a.length!==1)return VE;
    let n=N(V(a[0]));
    if(E(n))return n;
    if((n=Math.floor(n))<61||n>2958465)return UE;
    const d=new Date((n-25569)*864e5);
    return d['getUTC'+['FullYear','Month','Date'][k]]()+(k===1);
  };
  const F={
    SUM:a=>Y(a,x=>fin(M(x))),
    AVERAGE:a=>Y(a,x=>x.length?fin(M(x)/x.length):DE),
    MIN:a=>Y(a,x=>x.length?Math.min(...x):0),
    MAX:a=>Y(a,x=>x.length?Math.max(...x):0),
    COUNT:a=>{let n=0;for(const x of a){if(x[0]==='g'){for(const v of C(x[1],x[2],x[3],x[4]))typeof v=='number'&&n++;}else{const v=V(x);(typeof v=='number'||typeof v=='boolean'||typeof v=='string'&&!E(N(v)))&&n++;}}return n;},
    IF:a=>{if(a.length<2||a.length>3)return VE;const c=B(V(a[0]));if(E(c))return c;return c?V(a[1]):a[2]?V(a[2]):false;},
    VLOOKUP:a=>{
      if(a.length<3||a.length>4)return VE;
      const v=V(a[0]);
      if(E(v))return v;
      if(v==null)return AE;
      const y=a[1];if(y[0]!=='g')return VE;
      const col=W(a[2]);
      if(E(col))return col;
      const ap=a.length===4?B(V(a[3])):1;
      if(E(ap))return ap;
      if(col<1)return VE;
      if(col>y[3]-y[1]+1)return RE;
      const k=K(v,C(y[1],y[2],y[1],y[4]),+!!ap);
      if(k<0)return AE;
      return g(y[1]+col-1,y[2]+k);
    },
    INDEX:a=>{
      if(a.length<2||a.length>3)return VE;
      const y=a[0];if(y[0]!=='g')return VE;
      let row=W(a[1]),col=1;
      if(E(row))return row;
      if(a.length===3){if(E(col=W(a[2])))return col;}
      else if(y[2]===y[4]&&y[3]>y[1]){col=row;row=1;}
      if(row<1||col<1)return VE;
      if(row>y[4]-y[2]+1||col>y[3]-y[1]+1)return RE;
      return g(y[1]+col-1,y[2]+row-1);
    },
    MATCH:a=>{
      if(a.length<2||a.length>3)return VE;
      const v=V(a[0]);
      if(E(v))return v;
      if(v==null)return AE;
      const y=a[1];if(y[0]!=='g')return VE;
      let t=a.length===3?W(a[2]):1;
      if(E(t))return t;t=Math.sign(t);
      if(y[2]!==y[4]&&y[1]!==y[3])return AE;
      const k=K(v,C(y[1],y[2],y[3],y[4]),t);
      return k<0?AE:k+1;
    },
    CONCAT:a=>{let s='';for(const x of a)for(const v of x[0]==='g'?C(x[1],x[2],x[3],x[4]):[V(x)]){const t=T(v);if(E(t))return t;s+=t;}return s;},
    LEFT:a=>D(a,1),
    RIGHT:a=>D(a,0),
    LEN:a=>{if(a.length!==1)return VE;const t=T(V(a[0]));return E(t)?t:t.length;},
    DATE:a=>{
      if(a.length!==3)return VE;
      const p=a.map(W);
      for(const v of p)if(E(v))return v;
      const[y,m,d]=p;
      if(y<1900||y>9999)return UE;
      const s=Date.UTC(y,m-1,d)/864e5+25569;
      return s!==s?s:s>=61&&s<=2958465?s:UE;
    },
    YEAR:a=>P(a,0),
    MONTH:a=>P(a,1),
    DAY:a=>P(a,2),
  };
  function V(n){
    const k=n[0];
    return k==='b'?b(n[1],V(n[2]),V(n[3])):k==='u'||k==='p'?(q=N(V(n[1])),E(q)?q:k==='u'?q&&-q:q/100):k==='l'?n[1]:k==='g'?n[5]?g(n[1],n[2]):VE:k==='m'?NE:(F[n[1]]||(_=>NE))(n[2]);
  }
  function b(o,a,b){
    if(o==='&'){const s=T(a);if(E(s))return s;const t=T(b);return E(t)?t:s+t;}
    if('<=>'.includes(o[0])){if(E(a))return a;if(E(b))return b;const r=Q(a,b);return o==='='?r===0:o==='<>'?r!==0:o==='<'?r<0:o==='>'?r>0:o==='<='?r<=0:r>=0;}
    const x=N(a);if(E(x))return x;
    const y=N(b);if(E(y))return y;
    return o==='+'?fin(x+y):o==='-'?fin(x-y):o==='*'?fin(x*y):o==='/'?y===0?DE:fin(x/y):x===0?y===0?UE:y<0?DE:0:(q=Math.pow(x,y))!==q?UE:fin(q);
  }
  return Fs.map(x=>x.ref+'\t'+f(g(x.c,x.r))+'\n').join('');
}
for(const id of fs.readdirSync(I)){
  const p=O+'/'+id;
  fs.mkdirSync(p,{recursive:true});
  fs.writeFileSync(p+'/values.txt',w(fs.readFileSync(I+'/'+id+'/workbook.txt','utf8')));
}
