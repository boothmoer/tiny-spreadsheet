import{mkdirSync,readdirSync,readFileSync,writeFileSync}from'node:fs';
const I=process.env.MAKEFUN_INPUT_DIR??'/input',O=process.env.MAKEFUN_OUTPUT_DIR??'/output';
const isErr=v=>v&&typeof v=='object',err=c=>({e:c});
const fin=x=>isFinite(x)?x:err('U');
const EC={D:'#DIV/0!',V:'#VALUE!',R:'#REF!',N:'#NAME?',A:'#N/A',U:'#NUM!',C:'#CIRC!'};
const TF={TRUE:true,FALSE:false};
const NT=/^\s*([+-]?(?:\d+(?:\.\d*)?|\.\d+)(?:[eE][+-]?\d+)?)\s*(%?)\s*$/;
const toNum=v=>{if(typeof v=='number')return v;if(v==null)return 0;if(isErr(v))throw v;if(typeof v=='boolean')return v?1:0;const m=NT.exec(v);if(m)return+m[1]/(m[2]?100:1);throw err('V')};
const toText=v=>{if(typeof v=='string')return v;if(v==null)return '';if(isErr(v))throw v;if(typeof v=='boolean')return v?'TRUE':'FALSE';return v===0?'0':String(Number(v.toPrecision(15)))};
const toBool=v=>{if(typeof v=='boolean')return v;if(isErr(v))throw v;if(v==null)return false;if(typeof v=='number')return v!==0;const u=v.toUpperCase();if(u in TF)return TF[u];throw err('V')};
const rank=v=>typeof v=='number'?0:typeof v=='string'?1:2;
const blank=t=>typeof t=='number'?0:typeof t=='string'?'':false;
const order=(a,b)=>{if(a==null)a=blank(b);if(b==null)b=blank(a);const x=rank(a),y=rank(b);if(x!=y)return x<y?-1:1;if(x==1){const p=a.toLowerCase(),q=b.toLowerCase();return p<q?-1:p>q?1:0}return a<b?-1:a>b?1:0};
const TOK=/\s*(?:(\d+(?:\.\d+)?)|("(?:[^"]|"")*")|(\$?[A-Z]\$?[1-9]\d{0,2}(?::\$?[A-Z]\$?[1-9]\d{0,2})?)(?![\w.(])|([A-Za-z_][\w.]*)|(<>|<=|>=|[-+*/^&=<>%(),]))/y;
const cell=s=>[s.charCodeAt(0)-64,+s.slice(1)];
let CMP,DEPS;
function parse(src){const T=[];let m;TOK.lastIndex=0;while(TOK.lastIndex<src.length&&(m=TOK.exec(src)))T.push(m);let i=0;const op=v=>T[i]&&T[i][5]==v;const bin=(n,o)=>()=>{let a=n(),t;while((t=T[i])&&o.includes(t[5])){i++;a=`X(${a},${n()},"${t[5]}")`}return a};const prim=()=>{const t=T[i++];if(t[1])return t[1];if(t[2])return t[2].replaceAll('""','\\"');if(t[3]){const s=t[3].replaceAll('$','').split(':'),[c,d]=cell(s[0]),[e,f]=cell(s[1]||s[0]);DEPS.push([c,d,e,f]);return s[1]?`[${c},${d},${e},${f}]`:`cellVal(${c},${d})`}if(t[4]){const w=t[4].toUpperCase();if(op('(')){i++;const a=[];while(!op(')')){a.push(CMP());if(op(','))i++}i++;if(w=='IF')return `F.IF([${a.map((x,k)=>k?`()=>${x}`:x).join(',')}])`;return F[w]?`F.${w}([${a.join(',')}])`:`err('N')`}if(w in TF)return TF[w]?'true':'false';return `err('N')`}const e=CMP();i++;return `(${e})`};const un=()=>op('-')?(i++,`X(0,${un()},'-')`):op('+')?(i++,un()):prim();const pct=()=>{let a=un();while(op('%')){i++;a=`X(${a},100,'/')`}return a};CMP=pct;for(const o of['^','*/','+-','&','=<> < > <= >='])CMP=bin(CMP,o);return CMP()}
let AT,CIRC;
const key=(c,r)=>r*32+c;
const cellVal=(c,r)=>{const x=AT.get(key(c,r));if(!x)return null;if(!x.formula)return x.value;if(CIRC.has(x))return err('C');if(x.value==null){try{x.value=eval(x.js)??0}catch(e){x.value=e}}return x.value};
const cellsOf=q=>{const o=[];for(let r=q[1];r<=q[3];r++)for(let c=q[0];c<=q[2];c++)o.push(cellVal(c,r));return o};
const lookup=(v,l,t)=>{let f=-1;for(let k=0;k<l.length;k++){const x=l[k];if(x==null||v==null||isErr(x)||isErr(v)||rank(x)!=rank(v))continue;const o=order(x,v);if(t==0){if(o==0)return k}else if(o*t<=0)f=k;else break}return f};
const NI=v=>Math.trunc(toNum(v)),BL=v=>toBool(v),TX=v=>toText(v),NM=v=>toNum(v);
const agg=(a,f)=>{const o=[];for(const n of a){if(Array.isArray(n)){for(const v of cellsOf(n)){if(isErr(v))return v;if(typeof v=='number')o.push(v)}}else o.push(toNum(n))}return f(o)};
const side=(a,left)=>{const t=TX(a[0]);const n=a.length==2?NI(a[1]):1;if(n<0)return err('V');return left?t.slice(0,n):n==0?'':t.slice(-n)};
const part=(a,k)=>{let n=Math.floor(NM(a[0]));if(n<61||n>2958465)return err('U');const d=new Date((n-25569)*864e5);return[d.getUTCFullYear(),d.getUTCMonth()+1,d.getUTCDate()][k]};
const X=(a,b,o)=>{if(o=='&')return toText(a)+toText(b);if(!'+-*/^'.includes(o)){if(isErr(a))return a;if(isErr(b))return b;const x=order(a,b);return eval('x'+(o=='<>'?'!=':o=='='?'==':o)+'0')}const x=toNum(a),y=toNum(b);if(o=='/')return y==0?err('D'):fin(x/y);if(o!='^')return fin({'+':x+y,'-':x-y,'*':x*y}[o]);if(x==0)return y==0?err('U'):y<0?err('D'):0;const p=x**y;return p!=p?err('U'):fin(p)};
const F={
SUM:a=>agg(a,x=>fin(x.reduce((s,v)=>s+v,0))),
AVERAGE:a=>agg(a,x=>x.length?fin(x.reduce((s,v)=>s+v,0)/x.length):err('D')),
MIN:a=>agg(a,x=>x.length?x.reduce((m,v)=>v<m?v:m):0),
MAX:a=>agg(a,x=>x.length?x.reduce((m,v)=>v>m?v:m):0),
COUNT:a=>{let n=0;for(const x of a){if(Array.isArray(x)){for(const v of cellsOf(x))if(typeof v=='number')n++;continue}if(typeof x=='number'||typeof x=='boolean'||(typeof x=='string'&&NT.test(x)))n++}return n},
IF:a=>{const c=BL(a[0]);return c?a[1]():a.length==3?a[2]():false},
VLOOKUP:a=>{const v=a[0];if(isErr(v))return v;if(v===null)return err('A');const q=a[1];if(!Array.isArray(q))return err('V');const col=NI(a[2]);const ap=a.length==4?BL(a[3]):true;if(col<1||col>q[2]-q[0]+1)return err(col<1?'V':'R');const k=lookup(v,cellsOf([q[0],q[1],q[0],q[3]]),ap?1:0);if(k<0)return err('A');return cellVal(q[0]+col-1,q[1]+k)},
INDEX:a=>{const q=a[0];if(!Array.isArray(q))return err('V');let row=NI(a[1]);let col=1;if(a.length==3)col=NI(a[2]);else if(q[1]==q[3]&&q[2]>q[0]){col=row;row=1}if(row<1||col<1||row>q[3]-q[1]+1||col>q[2]-q[0]+1)return err(row<1||col<1?'V':'R');return cellVal(q[0]+col-1,q[1]+row-1)},
MATCH:a=>{const v=a[0];if(isErr(v))return v;if(v===null)return err('A');const q=a[1];if(!Array.isArray(q))return err('V');let t=1;if(a.length==3)t=Math.sign(NI(a[2]));if(q[1]!=q[3]&&q[0]!=q[2])return err('A');const k=lookup(v,cellsOf(q),t);return k<0?err('A'):k+1},
CONCAT:a=>{let s='';for(const x of a)for(const v of Array.isArray(x)?cellsOf(x):[x])s+=toText(v);return s},
LEFT:a=>side(a,true),
RIGHT:a=>side(a,false),
LEN:a=>TX(a[0]).length,
DATE:a=>{const[y,m,d]=a.map(NI);if(y<1900||y>9999)return err('U');const s=Date.UTC(y,m-1,d)/864e5+25569;return s<61||s>2958465?err('U'):s},
YEAR:a=>part(a,0),
MONTH:a=>part(a,1),
DAY:a=>part(a,2)
};
const constantOf=c=>c[0]=="'"?c.slice(1):TF[c]??(/^-?\d+(\.\d+)?$/.test(c)?+c:c);
const fmt=v=>isErr(v)?EC[v.e]:typeof v=='boolean'?(v?'TRUE':'FALSE'):typeof v=='string'?JSON.stringify(v):''+(v||0);
function evaluate(text){
const cells=[];
for(const line of text.split('\n')){if(!line)continue;const[ref,content]=line.split('\t');cells.push({ref,c:ref.charCodeAt(0)-64,r:+ref.slice(1),content})}
AT=new Map();
for(const x of cells){x.formula=x.content[0]=='=';if(x.formula){DEPS=[];x.js=parse(x.content.slice(1));x.deps=DEPS}else x.value=constantOf(x.content);AT.set(key(x.c,x.r),x)}
const forms=cells.filter(x=>x.formula);
const deps=new Map();
for(const f of forms){const out=new Set();for(const q of f.deps)for(const g of forms)if(g.c>=q[0]&&g.c<=q[2]&&g.r>=q[1]&&g.r<=q[3])out.add(g);deps.set(f,[...out])}
CIRC=new Set();
for(const f of forms){const s=new Set();const d=g=>g===f||(!s.has(g)&&(s.add(g),deps.get(g).some(d)));if(deps.get(f).some(d))CIRC.add(f)}
return forms.map(x=>x.ref+'\t'+fmt(cellVal(x.c,x.r))+'\n').join('');
}
for(const id of readdirSync(I).sort()){mkdirSync(O+'/'+id,{recursive:true});writeFileSync(O+'/'+id+'/values.txt',evaluate(readFileSync(I+'/'+id+'/workbook.txt','utf8')))}
