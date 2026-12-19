/* Arpero Family · HQ: groceries, pantry & cash in the missions look.
   Reads/writes the SAME Firestore paths as the classic app (families/arpero/{shop,items,logs,spend,bills,wait} + meta/{settings,grocmem}).
   No migration, no deletes. Budget math below is copied verbatim from the classic app so totals match. */
const loadScript=src=>new Promise((r,j)=>{if(document.querySelector('script[data-hq="'+src+'"]'))return r();const s=document.createElement('script');s.src=src;s.dataset.hq=src;s.onload=r;s.onerror=j;document.head.append(s)});
const CSS=`
#hq{position:fixed;inset:0;z-index:18;background:#0b1730;color:#f3f5fb;display:flex;flex-direction:column;transform:translateY(100%);transition:transform .3s cubic-bezier(.2,.8,.2,1);visibility:hidden}
#hq.on{transform:none;visibility:visible}
#hq .hqh{padding:calc(var(--sat) + 12px) 16px 12px;background:linear-gradient(180deg,#14213f,#0f1a33);border-bottom:3px solid var(--o);display:flex;align-items:flex-end;justify-content:space-between;gap:10px}
#hq .hqh h1{font:700 30px/1 Oswald,sans-serif;letter-spacing:.04em;text-transform:uppercase;margin:0}
#hq .hqh h1 em{font-style:normal;color:var(--o2)}
#hq .hqh .k{font:500 12px/1.2 Oswald,sans-serif;letter-spacing:.16em;text-transform:uppercase;color:#a7b0c8;margin-top:5px}
#hq .hqh .cnt{font:700 26px/1 Oswald,sans-serif;color:#fff;text-align:right}
#hq .hqh .cnt small{display:block;font:500 11px Oswald;letter-spacing:.14em;color:var(--o2);text-transform:uppercase}
#hqb{flex:1;overflow-y:auto;-webkit-overflow-scrolling:touch;padding:14px 14px calc(var(--sab) + 96px);background:radial-gradient(ellipse at 50% -10%,#1b2d52,#0b1730 60%)}
#hqtabs{position:absolute;left:0;right:0;bottom:0;display:flex;background:rgba(11,23,48,.97);border-top:1px solid var(--line);padding:6px 6px calc(var(--sab) + 6px);gap:6px}
#hqtabs button{flex:1;height:54px;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:3px;font:600 12px/1 Oswald,sans-serif;letter-spacing:.12em;text-transform:uppercase;color:#a7b0c8;border-radius:4px;position:relative}
#hqtabs button svg{width:22px;height:22px;fill:none;stroke:currentColor;stroke-width:2;stroke-linecap:round;stroke-linejoin:round}
#hqtabs button.on{background:var(--o);color:#fff}
#hqtabs .n{position:absolute;top:2px;right:14px;background:#fff;color:var(--o);font:700 11px/1 Oswald;padding:3px 5px;border-radius:9px}
.hq-sec{font:600 13px/1 Oswald,sans-serif;letter-spacing:.16em;text-transform:uppercase;color:var(--o2);margin:22px 2px 9px;display:flex;justify-content:space-between;align-items:center}
.hq-sec:first-child{margin-top:4px}.hq-sec span{color:#a7b0c8;font-weight:500}
.panel{background:linear-gradient(180deg,#232d4b,#1b2440);border-top:3px solid var(--o);padding:13px 14px;margin:10px 0;box-shadow:0 8px 20px rgba(0,0,0,.25)}
.panel.blue{border-top-color:#7fa6ff}
.gr{display:flex;align-items:center;gap:12px;padding:9px 0;border-bottom:1px solid rgba(255,255,255,.07)}
.gr:last-child{border-bottom:0}
.gr .ck{flex:0 0 auto;width:34px;height:34px;border:2px solid #5a6a99;border-radius:4px;background:#0d1428;display:grid;place-items:center;color:transparent}
.gr .ck svg{width:20px;height:20px;fill:none;stroke:currentColor;stroke-width:3;stroke-linecap:round;stroke-linejoin:round}
.gr.done .ck{background:var(--ok);border-color:var(--ok);color:#06281a}
.gr.done .nm{text-decoration:line-through;color:#7d88a8}
.gr .bd{flex:1;min-width:0}
.gr .nm{font:600 18px/1.15 Oswald,sans-serif;letter-spacing:.03em;text-transform:uppercase;overflow-wrap:anywhere}
.gr .sb{font-size:12.5px;color:#a7b0c8;margin-top:2px}
.gr .stp{display:flex;align-items:center;gap:2px;flex:0 0 auto}
.gr .stp button{width:34px;height:34px;background:#0d1428;border:1px solid var(--line);border-radius:4px;font:600 20px/1 Oswald}
.gr .stp span{min-width:22px;text-align:center;font:600 17px Oswald}
.stag{flex:0 0 auto;font:600 11px/1 Oswald,sans-serif;letter-spacing:.1em;text-transform:uppercase;padding:7px 8px;border-radius:3px;background:#2c3858;color:#dfe5f5;min-width:56px;text-align:center}
.stag.aldi{background:#00a0e0;color:#fff}.stag.walmart{background:#ffc220;color:#0b1730}.stag.either{background:#44507a}
.ahead{font:600 12px/1 Oswald,sans-serif;letter-spacing:.14em;text-transform:uppercase;color:#a7b0c8;margin:14px 0 2px}
.hz{position:relative;background:#1c2540;border:2px solid var(--o);padding:0;margin:10px 0 4px;overflow:hidden}
.hz .strip{height:9px;background:repeating-linear-gradient(135deg,var(--o) 0 12px,#0b1730 12px 24px)}
.hz .in2{padding:10px 14px 4px}
.hz h3{margin:0;font:700 22px/1 Oswald,sans-serif;letter-spacing:.06em;text-transform:uppercase;color:#fff}
.hz h3 i{font-style:normal;color:var(--o2)}
.pr{display:flex;align-items:center;gap:8px;padding:10px 0;border-bottom:1px solid rgba(255,255,255,.07)}
.pr:last-child{border-bottom:0}
.pr .bd{flex:1;min-width:0}
.pr .sbtn{font:600 13px/1 Oswald,sans-serif;letter-spacing:.08em;text-transform:uppercase;padding:11px 10px;background:#2c3858;border-radius:4px;color:#fff;flex:0 0 auto}
.pr .sbtn.o{background:var(--o)}
.dl{font:600 12px/1 Oswald,sans-serif;letter-spacing:.1em;text-transform:uppercase;padding:4px 6px;border-radius:2px;background:#33406a;color:#dfe5f5;margin-right:6px}
.dl.red{background:#d1402b;color:#fff}.dl.amb{background:var(--gold);color:#3a2000}
.cash{text-align:center;padding:18px 10px 14px}
.cash .lb{font:600 13px/1 Oswald,sans-serif;letter-spacing:.2em;color:#a7b0c8;text-transform:uppercase}
.money{font:700 64px/1 Oswald,sans-serif;color:#8fe39b;letter-spacing:.02em;-webkit-text-stroke:2px #0f3a1a;text-shadow:0 4px 0 #0f3a1a,0 0 26px rgba(143,227,155,.35);margin:10px 0 4px}
.money.neg{color:#ff8a7a;-webkit-text-stroke-color:#4a1209;text-shadow:0 4px 0 #4a1209}
.eq{display:flex;align-items:stretch;justify-content:space-between;gap:4px;margin-top:12px}
.eq>div{flex:1;background:#0d1428;padding:9px 4px;text-align:center}
.eq>i{align-self:center;font:600 18px Oswald;color:#5a6a99;font-style:normal}
.eq span{display:block;font:500 10.5px/1 Oswald,sans-serif;letter-spacing:.12em;text-transform:uppercase;color:#a7b0c8}
.eq b{display:block;font:700 17px/1.2 Oswald,sans-serif;margin-top:5px;letter-spacing:.02em}
.tiles{display:grid;grid-template-columns:1fr 1fr 1fr;gap:8px;margin-top:10px}
.tiles>div{background:#232d4b;border-top:3px solid var(--o);padding:11px 6px;text-align:center}
.tiles b{display:block;font:700 22px/1 Oswald,sans-serif}.tiles span{font:500 10.5px/1.2 Oswald;letter-spacing:.12em;text-transform:uppercase;color:#a7b0c8}
.meter{margin:12px 0 0}
.meter .t{display:flex;justify-content:space-between;font:600 14px/1 Oswald,sans-serif;letter-spacing:.08em;text-transform:uppercase}
.meter .t span:last-child{color:#a7b0c8;font-weight:500}
.mb{height:12px;background:#0d1428;margin-top:6px;border-radius:2px;overflow:hidden;transform:skewX(-14deg)}
.mb i{display:block;height:100%;background:linear-gradient(90deg,#3ecf8e,#8fe39b)}
.mb i.w{background:linear-gradient(90deg,var(--o),var(--gold))}.mb i.r{background:linear-gradient(90deg,#d1402b,#ff7a66)}
.tx{display:flex;gap:10px;align-items:center;padding:9px 0;border-bottom:1px solid rgba(255,255,255,.07)}
.tx:last-child{border-bottom:0}.tx .av{width:26px;height:26px;font-size:14px}
.tx .bd{flex:1;min-width:0}.tx .nm2{font-size:14px;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}.tx .sb{font-size:12px;color:#a7b0c8}
.tx b{font:600 17px Oswald,sans-serif;letter-spacing:.03em}
.two{display:grid;grid-template-columns:1fr 1fr;gap:10px}.two .btn{margin:0}
.hqbtns{display:flex;gap:10px;margin:12px 0}.hqbtns .btn{margin:0;font-size:16px;height:50px}
.chipsel{display:flex;flex-wrap:wrap;gap:8px}
.chipsel button{font:500 14px/1 Oswald,sans-serif;letter-spacing:.05em;text-transform:uppercase;padding:10px 11px;background:var(--panel2);border:1px solid var(--line);border-radius:4px;color:#dfe5f5}
.chipsel button.on{background:var(--o);border-color:var(--o);color:#fff}
.alertcard{border-top-color:var(--gold)!important;background:linear-gradient(180deg,#3a2c14,#241b0e)!important}
.alertcard .av{background:var(--gold);color:#3a2000}
.alertcard .rw{color:#ffd9a0}
.ckrow{display:flex;align-items:center;gap:12px;width:100%;text-align:left;padding:11px 0;border-bottom:1px solid rgba(255,255,255,.08);min-height:56px}
.ckrow:last-child{border-bottom:0}
.ckrow .ck{flex:0 0 auto;width:34px;height:34px;border:2px solid #5a6a99;border-radius:4px;background:#0d1428;display:grid;place-items:center;color:transparent}
.ckrow .ck svg{width:20px;height:20px;fill:none;stroke:currentColor;stroke-width:3;stroke-linecap:round;stroke-linejoin:round}
.ckrow.done .ck{background:var(--ok);border-color:var(--ok);color:#06281a}
.ckrow.done .nm{text-decoration:line-through;color:#7d88a8}
.ckrow .nm{font:600 18px/1.15 Oswald,sans-serif;letter-spacing:.03em;text-transform:uppercase}
.ckrow .q{font:600 15px Oswald;color:var(--o2);margin-left:auto;flex:0 0 auto}
.ckrow .sb{font-size:12.5px;color:#a7b0c8}
.empty2{text-align:center;color:#a7b0c8;padding:26px 8px}

/* ---------- scoreboard + goals ---------- */
#hqtabs button{font-size:11px;letter-spacing:.06em;padding:0 1px;min-width:0}
#hqtabs button svg{width:21px;height:21px}
#hqtabs .n{right:6px}
.hq-sec .gl{color:var(--o2)}
.gbar{height:12px;background:#0d1428;border:1px solid #2c3858;margin-top:8px;overflow:hidden;transform:skewX(-12deg)}
.gbar i{display:block;height:100%;background:linear-gradient(90deg,var(--o),var(--gold));transition:width .35s}
.gbar.sm{height:8px;margin-top:6px}
.sbhero{position:relative;background:linear-gradient(160deg,#26335a,#161e38 70%);border-top:3px solid var(--gold);padding:18px 16px 16px;margin:4px 0 6px;box-shadow:0 10px 24px rgba(0,0,0,.3);overflow:hidden}
.sbstrip{position:absolute;top:0;right:0;width:120px;height:100%;opacity:.08;background:repeating-linear-gradient(135deg,#fff 0 10px,transparent 10px 22px);pointer-events:none}
.sbk{font:600 12px/1 Oswald,sans-serif;letter-spacing:.18em;text-transform:uppercase;color:var(--gold)}
.sbtot{font:700 68px/.95 Oswald,sans-serif;color:#fff;margin-top:6px;letter-spacing:.01em;text-shadow:0 3px 0 rgba(0,0,0,.35)}
.sbrank{display:flex;align-items:center;gap:10px;margin-top:8px}
.rkbadge{font:600 11px/1 Oswald,sans-serif;letter-spacing:.14em;text-transform:uppercase;background:var(--gold);color:#1a1205;padding:5px 7px}
.sbrank b{font:600 22px/1 Oswald,sans-serif;text-transform:uppercase;letter-spacing:.04em}
.sbnx{font-size:12.5px;color:#c3cbe0;margin-top:6px}
.sbrow{display:grid;grid-template-columns:repeat(3,1fr);gap:8px;margin-top:14px;border-top:1px solid rgba(255,255,255,.1);padding-top:12px}
.sbrow b{display:block;font:700 24px/1 Oswald,sans-serif}
.sbrow span{display:block;font:500 10.5px/1.2 Oswald,sans-serif;letter-spacing:.1em;text-transform:uppercase;color:#a7b0c8;margin-top:3px}
.split{display:flex;height:14px;background:#0d1428;transform:skewX(-12deg);overflow:hidden;margin:4px 2px 0}
.split i{display:block;height:100%}.split .so,.splitl .so{background:#7fa6ff}.split .sw,.splitl .sw{background:var(--o)}
.splitl{display:flex;justify-content:space-between;font:600 13px/1 Oswald,sans-serif;letter-spacing:.08em;text-transform:uppercase;margin-top:8px;color:#dfe5f5}
.splitl i{display:inline-block;width:10px;height:10px;margin:0 6px}
.crews{display:grid;grid-template-columns:1fr 1fr;gap:10px;margin-top:12px}
.crew{background:linear-gradient(180deg,#232d4b,#1b2440);border-top:3px solid #7fa6ff;padding:12px 11px;min-width:0}
.crew.wife{border-top-color:var(--o)}
.ch{display:flex;align-items:center;gap:9px}
.cav{flex:0 0 auto;width:36px;height:36px;border-radius:50%;display:grid;place-items:center;font:600 18px Oswald,sans-serif;background:#1d2c52;border:2px solid #7fa6ff;color:#fff}
.crew.wife .cav{border-color:var(--o);background:#3a2418}
.cav.sm{width:32px;height:32px;font-size:16px}
.cav.sm.wife{border-color:var(--o);background:#3a2418}
.cn{font:600 20px/1 Oswald,sans-serif;text-transform:uppercase;letter-spacing:.04em}
.cr{font:500 11px/1.2 Oswald,sans-serif;letter-spacing:.1em;text-transform:uppercase;color:var(--o2);margin-top:3px}
.cs{display:grid;grid-template-columns:repeat(3,1fr);gap:4px;margin-top:12px;text-align:center}
.cs b{display:block;font:700 22px/1 Oswald,sans-serif}.cs b i{font-style:normal;font-size:13px}
.cs span{display:block;font:500 9.5px/1.15 Oswald,sans-serif;letter-spacing:.06em;text-transform:uppercase;color:#a7b0c8;margin-top:3px}
.cx{font-size:11.5px;color:#a7b0c8;margin-top:6px;line-height:1.3}.cx+.cx{margin-top:2px}.cx.nx{color:#c3cbe0}
.gsnaps{display:grid;grid-template-columns:1fr 1fr;gap:10px}.gsnaps.one{grid-template-columns:1fr;margin-top:10px}
.gsnap{background:linear-gradient(180deg,#232d4b,#1b2440);border-top:3px solid var(--o);padding:12px;text-align:left;min-width:0}
.gst{display:flex;justify-content:space-between;align-items:baseline;gap:6px}
.gst span{font:600 14px/1 Oswald,sans-serif;letter-spacing:.1em;text-transform:uppercase;color:#dfe5f5}
.gst b{font:700 26px/1 Oswald,sans-serif}.gst small{font-size:15px;color:#a7b0c8;font-weight:500}
.gsb{font-size:11.5px;color:#a7b0c8;margin-top:6px}
.wins{padding:4px 14px}
.win{display:flex;align-items:center;gap:11px;padding:10px 0;border-bottom:1px solid rgba(255,255,255,.07)}
.win:last-child{border-bottom:0}
.wb{flex:1;min-width:0}.wt{font:600 17px/1.15 Oswald,sans-serif;text-transform:uppercase;letter-spacing:.03em;overflow-wrap:anywhere}
.ws{font-size:12px;color:#a7b0c8;margin-top:2px}
.win b{font:700 18px Oswald,sans-serif;color:var(--gold)}
.gseg{display:grid;background:#0d1428;border:1px solid var(--line);margin:2px 0 8px}
.gseg button{height:44px;font:600 15px/1 Oswald,sans-serif;letter-spacing:.08em;text-transform:uppercase;color:#a7b0c8}
.gseg button.on{background:var(--o);color:#fff}
.gown{display:flex;gap:6px;overflow-x:auto;padding-bottom:2px}
.gown button{flex:1;height:36px;font:500 13px/1 Oswald,sans-serif;letter-spacing:.08em;text-transform:uppercase;color:#c3cbe0;background:var(--panel2);border:1px solid var(--line);border-radius:3px;white-space:nowrap;padding:0 6px}
.gown button.on{border-color:var(--gold);color:var(--gold);background:#2a2a3a}
.gsum{display:flex;align-items:center;gap:10px;margin:0 2px 4px;font:500 12px Oswald,sans-serif;letter-spacing:.08em;text-transform:uppercase;color:#a7b0c8}
.gsum .gbar{flex:1;margin-top:0}
.gcard{position:relative;background:linear-gradient(180deg,#232d4b,#1b2440);border-top:3px solid var(--o);padding:12px 13px 12px;margin:10px 0;box-shadow:0 8px 20px rgba(0,0,0,.25)}
.gcard[data-term=long]{border-top-color:var(--gold)}.gcard[data-term=medium]{border-top-color:#7fa6ff}
.gcard.done{border-top-color:var(--ok)}
.gtop{display:flex;gap:6px;flex-wrap:wrap}
.gb{font:600 11px/1 Oswald,sans-serif;letter-spacing:.12em;text-transform:uppercase;padding:5px 7px;background:#2c3858;color:#dfe5f5}
.gb.hz-short{background:var(--o);color:#fff}.gb.hz-long{background:var(--gold);color:#1a1205}.gb.hz-medium{background:#7fa6ff;color:#0b1730}
.gb.own{background:transparent;border:1px solid #4a5886}.gb.ok{background:var(--ok);color:#06281a}
.gnm{font:600 22px/1.1 Oswald,sans-serif;text-transform:uppercase;letter-spacing:.03em;margin-top:9px;overflow-wrap:anywhere}
.gnums{display:flex;align-items:baseline;gap:7px;margin-top:8px}
.gnums b{font:700 26px/1 Oswald,sans-serif}.gnums span{font-size:13px;color:#c3cbe0;flex:1}
.gnums em{font:700 20px/1 Oswald,sans-serif;font-style:normal;color:var(--gold)}
.gsub{font-size:12.5px;color:#a7b0c8;margin-top:7px}
.gacts{display:flex;gap:6px;margin-top:11px}
.ga{flex:1;min-width:0;height:42px;background:#0d1428;border:1px solid var(--line);border-radius:3px;font:600 15px/1 Oswald,sans-serif;letter-spacing:.04em;text-transform:uppercase;color:#e6ebf7;padding:0 2px;white-space:nowrap}
.ga.plus{background:var(--o);border-color:var(--o);color:#fff}
.ga.ok{border-color:var(--ok);color:var(--ok)}
.gempty{text-align:center;color:#a7b0c8;font-size:14px}.gempty .btn{margin-top:12px;height:46px;font-size:16px}
.ghint{text-align:center;color:#8d97b3;font-size:12px;margin:12px 0 0}
.gterm button,.gown2 button{display:flex;flex-direction:column;align-items:center;gap:3px;padding:10px 12px;min-height:44px;justify-content:center}
.gterm button small{font:500 10px Montserrat,sans-serif;letter-spacing:0;text-transform:none;opacity:.85}
@media (min-width:760px){#hqtabs{justify-content:center}#hqtabs button{flex:0 0 124px}#hqb{padding-left:max(14px,calc(50% - 380px));padding-right:max(14px,calc(50% - 380px))}#hq .hqh{padding-left:max(16px,calc(50% - 380px));padding-right:max(16px,calc(50% - 380px))}}
`;
const CHK='<svg viewBox="0 0 24 24"><path d="M5 12.5l4.5 4.5L19 7.5"/></svg>';
const IC={map:'<svg viewBox="0 0 24 24"><path d="M9 4L3 6v14l6-2 6 2 6-2V4l-6 2-6-2zM9 4v14M15 6v14"/></svg>',cart:'<svg viewBox="0 0 24 24"><circle cx="9" cy="20" r="1.5"/><circle cx="18" cy="20" r="1.5"/><path d="M2 3h3l2.7 12.4a1 1 0 0 0 1 .8h8.8a1 1 0 0 0 1-.8L20 8H6"/></svg>',box:'<svg viewBox="0 0 24 24"><path d="M3 7l9-4 9 4-9 4-9-4zM3 7v10l9 4 9-4V7M12 11v10"/></svg>',score:'<svg viewBox="0 0 24 24"><path d="M8 21h8M12 17v4M6 4h12v5a6 6 0 0 1-12 0zM6 6H3v2a3 3 0 0 0 3 3M18 6h3v2a3 3 0 0 1-3 3"/></svg>',goals:'<svg viewBox="0 0 24 24"><circle cx="12" cy="12" r="9"/><circle cx="12" cy="12" r="5"/><circle cx="12" cy="12" r="1.2"/></svg>',cash:'<svg viewBox="0 0 24 24"><rect x="2" y="6" width="20" height="12" rx="1"/><circle cx="12" cy="12" r="3"/><path d="M6 9v.01M18 15v.01"/></svg>'};

export async function init(ctx){
 const {esc,nm,uid,DEMO,data}=ctx;
 try{await loadScript('classic/food-data.js')}catch(_){}
 if(!document.getElementById('hqcss')){const st=document.createElement('style');st.id='hqcss';st.textContent=CSS;document.head.append(st)}
 const S={me:ctx.me(),shop:[],items:[],spend:[],bills:[],logs:[],wait:[],meta:{},grocmem:{},ccmap:{}};
 const $=s=>document.querySelector(s),$$=s=>[...document.querySelectorAll(s)];
 const F=null,dref=null; // writes go through ctx.data
 const itemStock=i=>+(i.qty||0);
 const today=()=>new Date().toLocaleDateString('en-CA');
/* ---- copied verbatim from the classic app so numbers match ---- */
const CATS=['Produce','Meat & Fish','Dairy & Eggs','Bakery','Pantry','Frozen','Drinks','Snacks','Household','Other'];
const CK=[['Produce',/banana|apple|avocado|spinach|lettuce|tomato|onion|potato|berr|lime|lemon|pepper|carrot|fruit|veg|cilantro|garlic/i],['Meat & Fish',/chicken|beef|pork|steak|turkey|fish|salmon|shrimp|bacon|sausage|ground/i],['Dairy & Eggs',/milk|egg|cheese|yogurt|butter|cream/i],['Bakery',/bread|tortilla|bun|bagel|roll/i],['Frozen',/frozen|ice cream|pizza/i],['Drinks',/water|soda|juice|coffee|tea|beer|wine/i],['Snacks',/chip|cookie|cracker|candy|snack/i],['Household',/paper|towel|soap|detergent|trash|tissue|clean|foil/i]];
const guessCat=n=>(CK.find(([c,r])=>r.test(n))||['Pantry'])[0];
const addDays=(d,n)=>{const x=new Date(d+'T12:00');x.setDate(x.getDate()+n);return x.toLocaleDateString('en-CA')};
const daysTo=d=>Math.round((new Date(d+'T12:00')-new Date(today()+'T12:00'))/864e5);
const GCATS=['Produce','Dairy','Meat','Bakery','Pantry','Frozen','Snacks','Drinks','Household','Personal care'];
const GICON={Produce:'🥦',Dairy:'🥛',Meat:'🥩',Bakery:'🍞',Pantry:'🥫',Frozen:'🧊',Snacks:'🍿',Drinks:'🧃',Household:'🧻','Personal care':'🧴'};
const GCOMMON={"Produce": ["Bananas", "Apples", "Avocados", "Tomatoes", "Roma tomatoes", "Yellow onions", "White onions", "Red onions", "Potatoes", "Sweet potatoes", "Lettuce", "Romaine", "Spinach", "Spring mix", "Carrots", "Baby carrots", "Celery", "Broccoli", "Cauliflower", "Cucumbers", "Bell peppers", "Jalapeños", "Serrano peppers", "Poblano peppers", "Tomatillos", "Cilantro", "Limes", "Lemons", "Garlic", "Ginger", "Green onions", "Mushrooms", "Zucchini", "Corn on the cob", "Strawberries", "Blueberries", "Grapes", "Oranges", "Mandarins", "Watermelon", "Pineapple", "Mangos", "Peaches", "Cabbage", "Nopales", "Chayote", "Green beans", "Asparagus"], "Dairy": ["Milk", "2% milk", "Whole milk", "Almond milk", "Eggs", "Butter", "Shredded cheese", "Mexican blend cheese", "Cheddar cheese", "Sliced cheese", "American cheese", "Mozzarella", "Parmesan", "Queso fresco", "Cotija", "Oaxaca cheese", "Queso blanco dip", "Crema", "Mexican crema", "Sour cream", "Cream cheese", "Cottage cheese", "Yogurt", "Greek yogurt", "Yogurt cups", "Half & half", "Heavy cream", "Coffee creamer", "Whipped cream", "Biscuits (can)", "Crescent rolls", "String cheese", "Pudding cups", "Margarine"], "Meat": ["Chicken breast", "Chicken thighs", "Chicken drumsticks", "Whole chicken", "Rotisserie chicken", "Ground beef", "Ground turkey", "Fajita beef", "Fajita chicken", "Carne asada", "Chorizo", "Pork chops", "Pork shoulder", "Carnitas", "Brisket", "Steak", "Ribeye", "Stew meat", "Bacon", "Breakfast sausage", "Smoked sausage", "Hot dogs", "Deli turkey", "Deli ham", "Salami", "Pepperoni", "Lunch meat", "Salmon", "Tilapia", "Shrimp", "Catfish", "Fish sticks", "Ribs", "Meatballs", "Bologna"], "Bakery": ["Bread", "White bread", "Wheat bread", "Flour tortillas", "Corn tortillas", "Tortillas de harina", "Bolillos", "Pan dulce", "Conchas", "Bagels", "English muffins", "Hamburger buns", "Hot dog buns", "Sandwich rolls", "Hawaiian rolls", "Croissants", "Dinner rolls", "Muffins", "Donuts", "Kolaches", "Cinnamon rolls", "Pita bread", "Naan", "Tostadas", "Taco shells", "Pie crust", "Cake", "Cupcakes", "Cookies (bakery)", "French bread", "Texas toast", "Brioche buns"], "Pantry": ["Rice", "Mexican rice", "Long grain rice", "Pinto beans", "Black beans", "Refried beans", "Masa harina", "Pasta", "Spaghetti", "Mac & cheese", "Pasta sauce", "Ramen", "Canned tomatoes", "Rotel", "Tomato sauce", "Chicken broth", "Soup", "Canned corn", "Canned green beans", "Salsa", "Enchilada sauce", "Taco seasoning", "Fajita seasoning", "Chili powder", "Cumin", "Salt", "Black pepper", "Garlic powder", "Flour", "Sugar", "Brown sugar", "Baking soda", "Vegetable oil", "Olive oil", "Cooking spray", "Peanut butter", "Jelly", "Honey", "Cereal", "Oatmeal", "Pancake mix", "Syrup", "Coffee", "Ketchup", "Mustard", "Mayo", "Ranch", "Hot sauce", "Valentina", "Tuna"], "Frozen": ["Frozen pizza", "Frozen veggies", "Frozen broccoli", "Frozen corn", "Mixed vegetables", "Frozen fruit", "Frozen strawberries", "Ice cream", "Popsicles", "Paletas", "Chicken nuggets", "Chicken tenders", "Frozen burritos", "Taquitos", "Tamales", "Frozen enchiladas", "Waffles", "Pancakes (frozen)", "Breakfast sandwiches", "French fries", "Tater tots", "Hash browns", "Frozen meals", "Pizza rolls", "Fish fillets", "Frozen shrimp", "Garlic bread", "Pie", "Ice", "Frozen lasagna", "Egg rolls", "Pot pies", "Hamburger patties", "Cool Whip"], "Snacks": ["Chips", "Tortilla chips", "Potato chips", "Takis", "Hot Cheetos", "Doritos", "Salsa con queso", "Crackers", "Goldfish", "Ritz", "Pretzels", "Popcorn", "Granola bars", "Protein bars", "Nuts", "Peanuts", "Trail mix", "Sunflower seeds", "Fruit snacks", "Applesauce pouches", "Cookies", "Oreos", "Candy", "Chocolate", "Gum", "Beef jerky", "Pork rinds (chicharrones)", "Rice cakes", "Pudding", "Gelatin", "Cheese crackers", "Mexican candy", "Tajín", "Dried fruit"], "Drinks": ["Water", "Bottled water", "Sparkling water", "Gallon water", "Juice", "Orange juice", "Apple juice", "Lemonade", "Soda", "Coke", "Dr Pepper", "Sprite", "Diet soda", "Jarritos", "Mexican Coke", "Topo Chico", "Horchata", "Agua fresca mix", "Sweet tea", "Iced tea", "Tea bags", "Coffee", "K-cups", "Cold brew", "Sports drinks", "Gatorade", "Energy drinks", "Kool-Aid", "Drink mix packets", "Milk (chocolate)", "Coconut water", "Beer", "Wine", "Electrolyte packets"], "Household": ["Paper towels", "Toilet paper", "Napkins", "Paper plates", "Plastic cups", "Plastic utensils", "Trash bags", "Kitchen bags", "Dish soap", "Dishwasher pods", "Laundry detergent", "Fabric softener", "Dryer sheets", "Bleach", "Fabuloso", "Pine-Sol", "All-purpose cleaner", "Glass cleaner", "Disinfecting wipes", "Sponges", "Scrub brushes", "Aluminum foil", "Plastic wrap", "Zip bags", "Parchment paper", "Light bulbs", "Batteries", "Air freshener", "Candles", "Bug spray", "Ant bait", "Mop pads", "Swiffer refills", "Lint rollers", "Hand soap refill", "Charcoal"], "Personal care": ["Toothpaste", "Toothbrushes", "Mouthwash", "Floss", "Shampoo", "Conditioner", "Body wash", "Bar soap", "Hand soap", "Deodorant", "Razors", "Shaving cream", "Lotion", "Sunscreen", "Lip balm", "Face wash", "Moisturizer", "Makeup remover", "Cotton pads", "Cotton swabs", "Tissues", "Feminine products", "Hair ties", "Hair gel", "Hairspray", "Dry shampoo", "Contact solution", "Band-Aids", "Pain reliever", "Allergy medicine", "Vitamins", "Cold medicine", "Hand sanitizer", "Nail clippers", "Bug bite cream"]};
const GSTORES=['Aldi','Walmart','Either'];
const GAISLE={Aldi:['Produce','Bakery','Pantry','Snacks','Drinks','Dairy','Meat','Frozen','Household','Personal care'],Walmart:['Produce','Bakery','Meat','Dairy','Frozen','Pantry','Snacks','Drinks','Personal care','Household']};
const gkey=n=>String(n||'').trim().toLowerCase();
const gmem=n=>(S.grocmem||{})[gkey(n).replace(/[.\/~*\[\]]/g,'_')]||{};
const gguess=n=>{const k=gkey(n);if(gmem(n).cat)return gmem(n).cat;for(const c of GCATS)if(GCOMMON[c].some(x=>x.toLowerCase()===k))return c;const it=S.items.find(i=>gkey(i.name)===k);const m=c=>({'Meat & Fish':'Meat','Dairy & Eggs':'Dairy'})[c]||c;if(it?.cat&&GCATS.includes(m(it.cat)))return m(it.cat);const g=m(guessCat(n));return GCATS.includes(g)&&g!=='Pantry'?g:''};
const SL=window.SHELF||[],RX=window.RECIPES||[],BT=window.BABY_TYPES||[];
function shelfFor(name,cat,loc){const r=SL.find(x=>x[0].test(name||''));const a=r?r.slice(1):((window.CAT_SHELF||{})[cat||guessCat(name||'')]||[30,7,90,'pantry']);
 loc=loc||a[3];let d=loc==='freezer'?a[2]:loc==='fridge'?a[1]:a[0];if(!d){loc=a[3];d=loc==='freezer'?a[2]:loc==='fridge'?a[1]:a[0]}return{loc,days:d||30}}
function withExp(o){if(o&&o.name&&!o.loc&&o.exp)o={...o,loc:shelfFor(o.name,o.cat).loc};if(o&&!o.exp&&+o.qty>0&&o.name&&(o.cat||guessCat(o.name))!=='Household'){const b=o.btype&&BT.find(x=>x[0]===o.btype);const s=b?{days:b[1],loc:b[2]}:shelfFor(o.name,o.cat,o.loc);o={...o,exp:addDays(today(),s.days),loc:o.loc||s.loc}}return o}
function freshExp(i){const b=i.btype&&BT.find(x=>x[0]===i.btype);return addDays(today(),b?b[1]:shelfFor(i.name,i.cat,i.loc).days)}
const goalDay=d=>d<0?`${-d} day${d<-1?'s':''} past`:d===0?'Today':d===1?'Tomorrow':`${d} days`;
const LOCN={fridge:'Fridge',pantry:'Pantry',freezer:'Freezer'};
const SCATS=[['tools','Tools & shop','🪚'],['food','Food out & coffee','☕'],['gadgets','Gadgets','🎧'],['clothes','Clothes','👕'],['other','Other','🛍️']];
const chiDay=()=>new Date().toLocaleDateString('en-CA',{timeZone:'America/Chicago'}),chiYm=()=>chiDay().slice(0,7);
const usd=n=>'$'+(Math.round(n*100)/100).toLocaleString('en-US',{minimumFractionDigits:n%1?2:0,maximumFractionDigits:2});
const pbOf=k=>{const p=(S.meta.pb||{})[k]||{};return{on:p.on??true,amt:+p.amt||0,caps:p.caps||{},thr:+p.thr||100,priv:!!p.priv,n:{p75:true,p100:true,weekly:true,...(p.n||{})}}};
function spendOf(k){const b=pbOf(k),ym=chiYm(),L=S.spend.filter(x=>x.who===k&&x.ym===ym&&x.kind!=='hh'),own=L.filter(x=>!x.biz);
 const spent=own.reduce((a,x)=>a+(+x.amt||0),0),[y,m,d]=chiDay().split('-').map(Number),dim=new Date(y,m,0).getDate(),dl=dim-d+1;
 const left=b.amt-spent,pct=b.amt?spent/b.amt*100:0,byCat={};own.forEach(x=>byCat[x.cat]=(byCat[x.cat]||0)+(+x.amt||0));
 const saved=S.wait.filter(w=>w.who===k&&w.status==='skipped'&&(w.ym||'')===ym).reduce((a,w)=>a+(+w.price||0),0);
 return{b,L,spent,left,pct,dl,daily:Math.max(0,left)/dl,week:Math.max(0,left)*Math.min(7,dl)/dl,byCat,saved,col:pct>=100?'#c8352b':pct>=75?'#e8a019':'#0f2d52'}}
const HCATS=[['groceries','Groceries','🛒'],['baby','Baby','🍼'],['gas','Gas','⛽'],['eat','Eating out','🍔'],['house','Household','🏠'],['health','Health','💊'],['gifts','Gifts','🎁'],['other','Other','📦']];
const BCATS=[['rent','Rent / mortgage','🏡'],['electric','Electric','⚡'],['water','Water','🚰'],['internet','Internet','📶'],['phones','Phones','📱'],['car','Car payment','🚗'],['insurance','Insurance','🛡️'],['subs','Subscriptions','📺'],['childcare','Childcare','🧸'],['cards','Credit cards','💳'],['other','Other','📄']];
const hcL=k=>HCATS.find(c=>c[0]===k)||HCATS[7],bcL=k=>BCATS.find(c=>c[0]===k)||BCATS[10];
const HB=()=>S.meta.hb||{};const hbSet=v=>ctx.data.putMeta('settings',{hb:v});
const ymAdd=(ym,n)=>{const [y,m]=ym.split('-').map(Number),d=new Date(y,m-1+n,1);return d.getFullYear()+'-'+String(d.getMonth()+1).padStart(2,'0')};
const dimOf=ym=>{const [y,m]=ym.split('-').map(Number);return new Date(y,m,0).getDate()};
function payDays(p,ym){if(!p.next)return[];if(p.freq==='monthly'){const d=Math.min(+p.next.slice(8,10),dimOf(ym));return[ym+'-'+String(d).padStart(2,'0')]}
 const step=p.freq==='weekly'?7:14,t0=new Date(p.next+'T12:00'),[y,m]=ym.split('-').map(Number),a=new Date(y,m-1,1,12),b=new Date(y,m,0,12);
 let t=new Date(t0);while(t>a)t.setDate(t.getDate()-step);const out=[];while(t<=b){if(t>=a)out.push(t.toLocaleDateString('en-CA'));t.setDate(t.getDate()+step)}return out}
const PERMO={weekly:52/12,biweekly:26/12,semimonthly:2,monthly:1};
const moAmt=p=>Math.max(0,+p.amt||0)*(PERMO[p.freq]||1);
const incRows=()=>{const seen=new Set();return (HB().income||[]).filter(p=>{const k=[p.who,+p.amt,p.freq,p.next].join('|');if(seen.has(k))return false;seen.add(k);return true})};
const incomeOf=ym=>Math.round(incRows().reduce((s,p)=>s+moAmt(p),0)*100)/100;
const incEst=()=>incRows().some(p=>p.freq==='weekly'||p.freq==='biweekly');
const incDupes=()=>(HB().income||[]).length-incRows().length;
function billDue(b,ym){const m=+ym.slice(5,7);if(b.freq==='quarterly'&&((m-(+b.start||1))%3+3)%3)return null;if(b.freq==='yearly'&&m!==(+b.start||1))return null;return ym+'-'+String(Math.min(+b.due||1,dimOf(ym))).padStart(2,'0')}
const billAmt=(b,pk)=>{if(!b.varies)return +b.amt||0;const P=b.paidAmt||{};if(pk&&P[pk]!=null)return +P[pk]||0;const ks=Object.keys(P).sort();return ks.length?+P[ks.at(-1)]||0:+b.amt||0};
const billsOf=ym=>S.bills.flatMap(b=>{if(b.freq==='biweekly'){if(!b.next)return[{...b,amt:billAmt(b),date:'',pk:'',noDate:true,isPaid:false}];return payDays({freq:'biweekly',next:b.next},ym).map(d=>({...b,amt:billAmt(b,d),date:d,pk:d,isPaid:!!(b.paid||{})[d]}))}if(!+b.due){const m=+ym.slice(5,7);if((b.freq==='quarterly'&&((m-(+b.start||1))%3+3)%3)||(b.freq==='yearly'&&m!==(+b.start||1)))return[];return[{...b,amt:billAmt(b,ym),date:'',pk:ym,noDate:true,isPaid:!!(b.paid||{})[ym]}]}const d=billDue(b,ym);return d?[{...b,amt:billAmt(b,ym),date:d,pk:ym,isPaid:!!(b.paid||{})[ym]}]:[]}).sort((a,b)=>(a.date||'9')<(b.date||'9')?-1:1);
const billMo=b=>(b.varies?billAmt(b):+b.amt||0)*(b.freq==='biweekly'?26/12:1);
function grocSpent(ym){return S.logs.filter(l=>l.type==='bought'&&l.price&&!l.rcpt&&new Date(l.at).toLocaleDateString('en-CA',{timeZone:'America/Chicago'}).startsWith(ym)).reduce((a,l)=>a+(+l.price||0),0)}
function hhSpent(ym){const o={};HCATS.forEach(c=>o[c[0]]=0);S.spend.filter(x=>x.kind==='hh'&&x.ym===ym).forEach(x=>o[x.cat]=(o[x.cat]||0)+(+x.amt||0));o.groceries+=grocSpent(ym);return o}
function hbMonth(ym=chiYm()){const h=HB(),lim=h.limits||{},inc=incomeOf(ym),B=billsOf(ym),bills=Math.round((B.filter(b=>b.freq!=='biweekly').reduce((a,b)=>a+(+b.amt||0),0)+S.bills.filter(b=>b.freq==='biweekly').reduce((a,b)=>a+billMo(b),0))*100)/100,due=B.filter(b=>!b.isPaid).reduce((a,b)=>a+(b.noDate&&b.freq==='biweekly'?billMo(b):(+b.amt||0)),0);
 const sp=hhSpent(ym),cats=HCATS.reduce((a,c)=>a+(+lim[c[0]]||0),0),fun=['oscar','wife'].reduce((a,k)=>{const b=pbOf(k);return a+(b.on?b.amt:0)},0);
 const goalMoves=S.spend.filter(x=>x.goal&&x.ym===ym).reduce((a,x)=>a+(+x.amt||0),0),funSpent=['oscar','wife'].reduce((a,k)=>a+spendOf(k).spent,0)-(ym===chiYm()?goalMoves:0),spent=Object.values(sp).reduce((a,v)=>a+(+v||0),0)+funSpent,planned=cats+fun;
 const savings=Math.max(0,+h.goal?.monthly||0)+['oscar','wife'].reduce((a,k)=>{const gm=pgOf(k).gm||{};return a+(gm.on?Math.max(0,+gm.step||0):0)},0)+goalMoves;
 return{inc,B,bills,due,sp,lim,planned,spent,funSpent,savings,save:inc-bills-planned,safe:safeCalc(inc,bills,savings,spent),over:spent-planned}}
function safeCalc(inc,bills,savings,spent){const v=(+inc||0)-(+bills||0)-(+savings||0)-(+spent||0);return Math.max(0,Math.min(+inc||0,v))}
const pgOf=k=>{const v=(S.meta.pg||{})[k];if(!v&&k==='oscar')return{goals:[{id:'laptop',name:'Laptop for Arpero Woodworks',target:0,saved:0,date:''}],sweep:'',gm:{},seed:1};return{goals:[],sweep:'',gm:{},...(v||{}),goals:(v&&v.goals)||[]}};
async function shrink(file,max=1000,q=.6){const img=await createImageBitmap(file);const s=Math.min(1,max/Math.max(img.width,img.height));const c=document.createElement('canvas');c.width=img.width*s;c.height=img.height*s;c.getContext('2d').drawImage(img,0,0,c.width,c.height);let u=c.toDataURL('image/jpeg',q);if(u.length>700000)u=c.toDataURL('image/jpeg',.4);return u}
let tess;async function ocr(file,cb){if(!tess){await new Promise((r,j)=>{const s=document.createElement('script');s.src='https://cdn.jsdelivr.net/npm/tesseract.js@5/dist/tesseract.min.js';s.onload=r;s.onerror=j;document.head.append(s)})}
 const img=await shrink(file,1800,.9);const w=await Tesseract.createWorker('eng',1,{logger:m=>m.progress&&cb(Math.round(m.progress*100)+'% '+m.status)});const {data}=await w.recognize(img);await w.terminate();return data.text}
function totalOf(txt){const L=txt.split('\n'),num=s=>{const m=s.replace(/,/g,'').match(/(\d+\.\d{2})(?!.*\d+\.\d{2})/);return m?+m[1]:0};
 for(const l of [...L].reverse())if(/total/i.test(l)&&!/sub\s*-?total|tax/i.test(l)&&num(l))return num(l);
 for(const l of [...L].reverse())if(/(amount|balance|visa|debit|charge)/i.test(l)&&num(l))return num(l);
 return Math.max(0,...L.map(num))}
/* ---- end copied ---- */
 /* ---------- data plumbing ---------- */
 const put=(n,o)=>data.put(n,n==='items'?withExp(o):o);
 const unsubs=[];let tab=null,hqOn=false;
 const changed=()=>{ctx.onChange&&ctx.onChange();if(hqOn)draw();if(ckOpen)ckRefresh()};
 for(const n of ['shop','items','spend','bills','logs','wait'])unsubs.push(data.listen(n,docs=>{S[n]=docs.filter(Boolean);changed()}));
 unsubs.push(data.listenMeta('settings',d=>{S.meta=d||{};changed()}));
 unsubs.push(data.listenMeta('grocmem',d=>{S.grocmem=d||{};changed()}));
 unsubs.push(data.listenMeta('ccmap',d=>{S.ccmap=d||{}}));

 /* ---------- shared grocery logic ---------- */
 const lowItems=()=>S.items.filter(i=>i.min&&itemStock(i)<=i.min);
 const babyOn=()=>!!S.meta.babyLog;
 const soonItems=(n=3)=>S.items.filter(i=>(babyOn()||!i.baby)&&itemStock(i)>0&&i.exp&&daysTo(i.exp)<=n).sort((a,b)=>a.exp>b.exp?1:a.exp<b.exp?-1:0);
 function groceryRows(){const low=lowItems(),man=S.shop.filter(x=>!x.done);
  return[...low.filter(i=>!man.some(x=>gkey(x.name)===gkey(i.name))).map(i=>({low:true,id:i.id,name:i.name,cat:gguess(i.name)||'Pantry',store:gmem(i.name).store||'Either',qty:1,sub:`Have ${+itemStock(i).toFixed(2)} ${i.unit||''} · running low`})),
   ...man.map(x=>({id:x.id,name:x.name,cat:x.cat||gguess(x.name)||'Pantry',store:x.store||gmem(x.name).store||'Either',qty:x.qty||1,sub:x.note||'',doc:x}))]}
 const forStore=(rows,st)=>rows.filter(r=>!st||st==='all'||r.store===st||r.store==='Either');
 async function logQty(i,type,q,price=0){const nq=Math.max(0,+(itemStock(i)+(type==='bought'?q:-q)).toFixed(3));
  const before=type==='used'&&i.exp&&today()<=i.exp;
  await put('items',{...i,qty:nq,...(type==='bought'?{exp:freshExp(i)}:{})});
  await put('logs',{id:uid(),item:i.id,type,qty:q,price,by:S.me,at:Date.now(),beforeExp:!!before})}
 async function gotIt(r,qty=1,price=0,mission=''){
  let it=S.items.find(i=>i.name.toLowerCase()===r.name.toLowerCase());
  if(!it){it={id:uid(),name:r.name,qty:0,unit:'ea',min:1,exp:'',cat:guessCat(r.name)};await put('items',it)}
  await logQty(it,'bought',qty,price);
  if(!r.low&&r.doc)await put('shop',{...r.doc,done:true,doneAt:Date.now(),doneBy:S.me,...(mission?{doneMission:mission}:{})})}
 async function addGroc(name,cat,store,qty=1,note=''){name=String(name).trim();if(!name)return;cat=cat||gguess(name)||'Pantry';store=store||gmem(name).store||'Either';
  const ex=S.shop.find(x=>!x.done&&gkey(x.name)===gkey(name));
  if(ex)await put('shop',{...ex,qty:(ex.qty||1)+qty});else await put('shop',{id:uid(),name,cat,store,qty,note,by:S.me,at:Date.now(),done:false});
  data.putMeta('grocmem',{[gkey(name).replace(/[.\/~*\[\]]/g,'_')]:{name,cat,store,n:(gmem(name).n||0)+1,at:Date.now()}})}

 /* ---------- Scoreboard + Goals (same data as Classic: meta/settings.pg) ---------- */
 const OWN=['oscar','wife','both'],OWNL={oscar:'Oscar',wife:'Kerissa',both:'Both'};
 const TERMS=[['short','Short-term','Under 1 year'],['medium','Medium-term','1–3 years'],['long','Long-term','3+ years']];
 const termOf=g=>TERMS.some(t=>t[0]===g.term)?g.term:'short';
 const pgDone=g=>(+g.target>0&&(+g.saved||0)>=+g.target)||!!g.done;
 const allGoals=()=>OWN.flatMap(k=>pgOf(k).goals.filter(g=>g&&g.id).map(g=>({...g,o:k})));
 const findGoal=(k,id)=>pgOf(k).goals.find(g=>g.id===id);
 // Write only pg.<owner> (Firestore merges nested maps), keeping sweep/gm and every other goal field intact.
 // Demo backend merges meta docs shallowly, so always send the whole pg map (other owners copied as stored). Firestore merges nested maps either way.
 async function pgWriteMany(upd){const pg=JSON.parse(JSON.stringify(S.meta.pg||{}));
  for(const [k,goals] of Object.entries(upd)){const c={...pgOf(k)};delete c.seed;pg[k]={...JSON.parse(JSON.stringify(c)),goals:JSON.parse(JSON.stringify(goals))}}
  S.meta={...S.meta,pg};try{await data.putMeta('settings',{pg})}catch(e){ctx.toastMsg('Couldn’t save goal',e.code||e.message||'')}}
 const pgWrite=(k,goals)=>pgWriteMany({[k]:goals});
 const pgPct=g=>{const t=+g.target||0;if(g.done&&!t)return 100;return t?Math.max(0,Math.min(100,(+g.saved||0)/t*100)):0};
 const stepOf=g=>{const t=+g.target||0;return t>=5000?250:t>=1000?100:t>=200?50:t>=50?10:t>0?5:25};
 const fmtGoalDate=d=>new Date(d+'T12:00').toLocaleDateString('en',{month:'short',day:'numeric',year:'numeric'});
 let gView=localStorage.afmGoalView||'all',gOwn='all';
 function goalCard(g){const t=+g.target||0,sv=+g.saved||0,done=pgDone(g),p=pgPct(g),tl=TERMS.find(x=>x[0]===termOf(g))[1],st=stepOf(g);
  const left=t?Math.max(0,t-sv):0;
  let pace='';if(g.date&&t&&!done){const mo=Math.max(1,Math.ceil((new Date(g.date+'T12:00')-Date.now())/2.63e9));pace=' · '+usd(left/mo)+'/mo to make it'}
  return '<div class="gcard '+(done?'done':'')+'" data-term="'+termOf(g)+'">'+
   '<div class="gtop"><span class="gb hz-'+termOf(g)+'">'+tl+'</span><span class="gb own '+g.o+'">'+OWNL[g.o]+'</span>'+(done?'<span class="gb ok">✓ Complete</span>':'')+'</div>'+
   '<div class="gnm">'+esc(g.name)+'</div>'+
   '<div class="gnums"><b>'+usd(sv)+'</b><span>'+(t?'of '+usd(t)+' saved':'saved · no target set')+'</span><em>'+(t?Math.round(p)+'%':'')+'</em></div>'+
   '<div class="gbar"><i style="width:'+p+'%"></i></div>'+
   '<div class="gsub">'+(g.date?'Target date '+fmtGoalDate(g.date):'No target date')+(t&&!done?' · '+usd(left)+' to go':'')+pace+'</div>'+
   '<div class="gacts">'+(done?'<button class="ga" data-greopen="'+g.o+':'+g.id+'">Reopen</button>':'<button class="ga" data-gstep="'+g.o+':'+g.id+':-1" aria-label="Subtract '+usd(st)+'">−'+usd(st)+'</button><button class="ga plus" data-gstep="'+g.o+':'+g.id+':1" aria-label="Add '+usd(st)+'">+'+usd(st)+'</button><button class="ga" data-gadd="'+g.o+':'+g.id+'">Add $</button><button class="ga ok" data-gdone="'+g.o+':'+g.id+'">✓ Done</button>')+'<button class="ga" data-gedit="'+g.o+':'+g.id+'">Edit</button></div>'+
  '</div>'}
 function vGoals(){const G=allGoals().filter(g=>gOwn==='all'||g.o===gOwn);
  const views=[['all','All'],['short','Short-term'],['long','Long-term']];
  if(allGoals().some(g=>termOf(g)==='medium'))views.splice(2,0,['medium','Medium']);
  if(!views.some(v=>v[0]===gView))gView='all';
  const shown=TERMS.filter(([t])=>gView==='all'||gView===t);
  const act=allGoals().filter(g=>!pgDone(g)).length;
  head('Family','goals','Short-term · long-term',act,'active');
  let h='<div class="gseg" style="grid-template-columns:repeat('+views.length+',1fr)">'+views.map(([k,l])=>'<button data-gv="'+k+'" class="'+(gView===k?'on':'')+'">'+l+'</button>').join('')+'</div>'+
  '<div class="gown">'+[['all','Everyone'],['both','Shared'],['oscar','Oscar'],['wife','Kerissa']].map(([k,l])=>'<button data-go2="'+k+'" class="'+(gOwn===k?'on':'')+'">'+l+'</button>').join('')+'</div>';
  for(const [t,l,sub] of shown){const L=G.filter(g=>termOf(g)===t),op=L.filter(g=>!pgDone(g)),fin=L.filter(pgDone);
   const saved=L.reduce((a,g)=>a+(+g.saved||0),0),tgt=L.reduce((a,g)=>a+(+g.target||0),0);
   if(t==='medium'&&!L.length&&gView==='all'&&gOwn==='all')continue;
   h+='<div class="hq-sec gsec"><span class="gl">'+l+' goals</span><span>'+sub+' · '+fin.length+'/'+L.length+' done</span></div>';
   if(L.length&&tgt)h+='<div class="gsum"><span>'+usd(saved)+' saved of '+usd(tgt)+'</span><div class="gbar sm"><i style="width:'+Math.min(100,saved/tgt*100)+'%"></i></div></div>';
   h+=op.length||fin.length?[...op,...fin].map(goalCard).join(''):'<div class="panel gempty">No '+l.toLowerCase()+' goals'+(gOwn!=='all'?' for '+({both:'shared goals',oscar:'Oscar',wife:'Kerissa'})[gOwn]:'')+' yet.<br><button class="btn s" data-gnew="'+t+'">+ Add a '+l.toLowerCase()+' goal</button></div>'}
  h+='<button class="btn" id="gNew">+ New goal</button><p class="ghint">Same goals as the Classic app · Budget → Goals. Changes show on every phone.</p>';
  body(h);
  $$('[data-gv]').forEach(b=>b.onclick=()=>{gView=b.dataset.gv;localStorage.afmGoalView=gView;vGoals()});
  $$('[data-go2]').forEach(b=>b.onclick=()=>{gOwn=b.dataset.go2;vGoals()});
  $$('[data-gnew]').forEach(b=>b.onclick=()=>goalSheet(ctx.me(),null,b.dataset.gnew));
  $('#gNew').onclick=()=>goalSheet(ctx.me(),null,gView==='long'?'long':gView==='medium'?'medium':'short');
  $$('[data-gstep]').forEach(b=>b.onclick=async()=>{const [k,id,d]=b.dataset.gstep.split(':'),g=findGoal(k,id);if(!g)return;const nv=Math.max(0,+((+g.saved||0)+(+d)*stepOf(g)).toFixed(2)),was=pgDone(g);
   await pgWrite(k,pgOf(k).goals.map(x=>x.id===id?{...x,saved:nv}:x));ctx.buzz&&ctx.buzz(1);
   const ng=findGoal(k,id);if(ng&&pgDone(ng)&&!was)ctx.toastMsg('🏆 Goal reached',ng.name)});
  $$('[data-gadd]').forEach(b=>b.onclick=()=>{const [k,id]=b.dataset.gadd.split(':');goalAddSheet(k,id)});
  $$('[data-gedit]').forEach(b=>b.onclick=()=>{const [k,id]=b.dataset.gedit.split(':');goalSheet(k,findGoal(k,id))});
  $$('[data-gdone]').forEach(b=>b.onclick=async()=>{const [k,id]=b.dataset.gdone.split(':'),g=findGoal(k,id);if(!g)return;
   await pgWrite(k,pgOf(k).goals.map(x=>x.id===id?{...x,done:true,savedBeforeDone:+x.saved||0,...(+x.target>0?{saved:Math.max(+x.saved||0,+x.target)}:{})}:x));ctx.toastMsg('🏆 Goal complete',g.name);ctx.buzz&&ctx.buzz(2)});
  $$('[data-greopen]').forEach(b=>b.onclick=async()=>{const [k,id]=b.dataset.greopen.split(':');
   await pgWrite(k,pgOf(k).goals.map(x=>{if(x.id!==id)return x;const y={...x,done:false};if(+x.target>0&&(+x.saved||0)>=+x.target)y.saved=x.savedBeforeDone!=null&&+x.savedBeforeDone<+x.target?+x.savedBeforeDone:0;delete y.savedBeforeDone;return y}))});
 }
 function goalAddSheet(k,id){const g=findGoal(k,id);if(!g)return;const st=stepOf(g);
  ctx.sheet('goal-add','<h2>Add to <em>'+esc(g.name)+'</em></h2><div class="hint">'+usd(+g.saved||0)+' saved'+(+g.target?' of '+usd(+g.target):'')+'</div>'+
   '<div class="chips" style="margin-top:12px">'+[st,st*2,st*5,st*10].map(v=>'<button data-qa="'+v+'">+'+usd(v)+'</button>').join('')+'</div>'+
   '<label class="lbl" for="gaAmt">Amount ($)</label><input class="in" id="gaAmt" type="number" inputmode="decimal" placeholder="'+st+'">'+
   '<button class="btn" id="gaOk">Add to goal</button>');
  $$('#sbody [data-qa]').forEach(b=>b.onclick=()=>{$('#gaAmt').value=b.dataset.qa});
  $('#gaOk').onclick=async()=>{const a=+$('#gaAmt').value;if(!a){$('#gaAmt').focus();return}const was=pgDone(g);
   await pgWrite(k,pgOf(k).goals.map(x=>x.id===id?{...x,saved:Math.max(0,+((+x.saved||0)+a).toFixed(2))}:x));ctx.closeSheet();
   const ng=findGoal(k,id);ctx.toastMsg(ng&&pgDone(ng)&&!was?'🏆 Goal reached':(a>0?'+':'−')+usd(Math.abs(a)),g.name)}}
 function goalSheet(k,g,term){const ex=!!(g&&g.id);g=g||{};const tm=ex?termOf(g):term||'short',own=ex?k:'both';
  ctx.sheet('goal-edit','<h2>'+(ex?'Edit':'New')+' <em>goal</em></h2>'+
   '<label class="lbl" for="gnN">Goal</label><input class="in t" id="gnN" maxlength="60" autocomplete="off" placeholder="e.g. Family vacation" value="'+esc(g.name||'')+'">'+
   '<label class="lbl">Time frame</label><div class="chips gterm">'+TERMS.map(([t,l,h])=>'<button type="button" data-gt="'+t+'" class="'+(t===tm?'on':'')+'">'+l+'<small>'+h+'</small></button>').join('')+'</div>'+
   '<label class="lbl">Whose goal</label><div class="chips gown2">'+[['both','Shared (both)'],['oscar','Oscar'],['wife','Kerissa']].map(([o,l])=>'<button type="button" data-gw="'+o+'" class="'+(o===own?'on':'')+'">'+l+'</button>').join('')+'</div>'+
   '<div class="row"><div><label class="lbl" for="gnT">Target ($)</label><input class="in" id="gnT" type="number" inputmode="decimal" placeholder="How much?" value="'+(+g.target||'')+'"></div>'+
   '<div><label class="lbl" for="gnS">Saved so far ($)</label><input class="in" id="gnS" type="number" inputmode="decimal" placeholder="0" value="'+(ex?(+g.saved||0):'')+'"></div></div>'+
   '<label class="lbl" for="gnD">Target date (optional)</label><input class="in" id="gnD" type="date" value="'+esc(g.date||'')+'">'+
   '<button class="btn" id="gnOk">'+(ex?'Save goal':'Add goal')+'</button>'+(ex?'<button class="btn d" id="gnDel">Delete goal</button>':''));
  $$('#sbody [data-gt]').forEach(b=>b.onclick=()=>$$('#sbody [data-gt]').forEach(x=>x.classList.toggle('on',x===b)));
  $$('#sbody [data-gw]').forEach(b=>b.onclick=()=>$$('#sbody [data-gw]').forEach(x=>x.classList.toggle('on',x===b)));
  $('#gnOk').onclick=async()=>{const name=$('#gnN').value.trim();if(!name){$('#gnN').focus();return}
   const t=$('#sbody [data-gt].on')?.dataset.gt||'short',o=$('#sbody [data-gw].on')?.dataset.gw||own;
   const ng={...g,id:g.id||uid(),name,term:t,target:Math.max(0,+$('#gnT').value||0),saved:Math.max(0,+$('#gnS').value||0),date:$('#gnD').value||''};
   if(ng.done&&ng.target>0&&ng.saved<ng.target)ng.done=false;
   const upd={};if(ex&&o!==k)upd[k]=pgOf(k).goals.filter(x=>x.id!==g.id);
   const L=[...pgOf(o).goals],i=L.findIndex(x=>x.id===ng.id);i>=0?L[i]=ng:L.push(ng);upd[o]=L;await pgWriteMany(upd);
   if(gView!=='all'&&gView!==t){gView=t;localStorage.afmGoalView=gView}
   ctx.closeSheet();ctx.toastMsg(ex?'Goal saved':'Goal added',name)};
  if(ex)$('#gnDel').onclick=async()=>{if(!confirm('Delete “'+g.name+'”?'))return;await pgWrite(k,pgOf(k).goals.filter(x=>x.id!==g.id));ctx.closeSheet();ctx.toastMsg('Goal deleted',g.name)}}

 /* ---------- scoreboard ---------- */
 const RANKS=[[0,'Rookie'],[250,'Errand Runner'],[750,'Hustler'],[1500,'Fixer'],[3000,'Top Earner'],[6000,'Family Legend']];
 const rankOf=p=>{let r=RANKS[0],n=null;for(let i=0;i<RANKS.length;i++)if(p>=RANKS[i][0]){r=RANKS[i];n=RANKS[i+1]||null}return{name:r[1],at:r[0],next:n}};
 function mStats(k){const L=((ctx.missions&&ctx.missions())||[]),d=L.filter(m=>m.to===k&&m.status==='done'),pts=d.reduce((a,m)=>a+(+m.pts||0),0);
  const dk=t=>new Date(t).toLocaleDateString('en-CA'),days=new Set(d.filter(m=>m.doneAt).map(m=>dk(m.doneAt)));let st=0;const x=new Date();
  if(!days.has(dk(x)))x.setDate(x.getDate()-1);while(days.has(dk(x))){st++;x.setDate(x.getDate()-1)}
  const wk=Date.now()-7*864e5,week=d.filter(m=>(+m.doneAt||0)>=wk);
  return{n:d.length,pts,st,rank:rankOf(pts),wkN:week.length,wkPts:week.reduce((a,m)=>a+(+m.pts||0),0),open:L.filter(m=>m.to===k&&(m.status==='new'||m.status==='active')).length}}
 function crewCard(k){const s=mStats(k),r=s.rank,pct=r.next?Math.min(100,(s.pts-r.at)/(r.next[0]-r.at)*100):100;
  return '<div class="crew '+k+'"><div class="ch"><span class="cav">'+OWNL[k][0]+'</span><div><div class="cn">'+OWNL[k]+'</div><div class="cr">'+r.name+'</div></div></div>'+
   '<div class="cs"><div><b>'+s.n+'</b><span>Missions passed</span></div><div><b>'+s.pts.toLocaleString()+'</b><span>Respect</span></div><div><b>'+s.st+'<i>🔥</i></b><span>Day streak</span></div></div>'+
   '<div class="gbar sm"><i style="width:'+pct+'%"></i></div><div class="cx">'+(r.next?(r.next[0]-s.pts).toLocaleString()+' respect to go':'Max rank · Legend')+'</div><div class="cx nx">'+(r.next?'Next: '+r.next[1]:'Legend status')+'</div><div class="cx">'+s.open+' open mission'+(s.open===1?'':'s')+'</div></div>'}
 function goalSnap(t,l){const L=allGoals().filter(g=>termOf(g)===t),done=L.filter(pgDone).length,tg=L.reduce((a,g)=>a+(+g.target||0),0),sv=L.reduce((a,g)=>a+(+g.target>0?Math.min(+g.saved||0,+g.target):0),0);
  const pc=tg?Math.min(100,sv/tg*100):L.length?done/L.length*100:0;
  return '<button class="gsnap" data-gs="'+t+'"><div class="gst"><span>'+l+'</span><b>'+done+'<small>/'+L.length+'</small></b></div><div class="gbar sm"><i style="width:'+pc+'%"></i></div><div class="gsb">'+(L.length?(L.length-done)+' active · '+done+' done':'No goals yet')+' ›</div></button>'}
 function vScore(){const o=mStats('oscar'),w=mStats('wife'),tot=o.pts+w.pts,n=o.n+w.n,r=rankOf(tot),pct=r.next?Math.min(100,(tot-r.at)/(r.next[0]-r.at)*100):100;
  const share=tot?Math.round(o.pts/tot*100):50;
  head('Crew','scoreboard','Oscar + Kerissa · one team',tot.toLocaleString(),'respect');
  const L=((ctx.missions&&ctx.missions())||[]);
  const wins=L.filter(m=>m.status==='done'&&m.doneAt).sort((a,b)=>(+b.doneAt)-(+a.doneAt)).slice(0,5);
  const ago=t=>{const d=Math.round((new Date(new Date().toDateString())-new Date(new Date(t).toDateString()))/864e5);return d<=0?'Today':d===1?'Yesterday':d+' days ago'};
  body('<div class="sbhero"><div class="sbstrip"></div><div class="sbk">Arpero team respect</div><div class="sbtot">'+tot.toLocaleString()+'</div>'+
    '<div class="sbrank"><span class="rkbadge">Crew rank</span><b>'+r.name+'</b></div>'+
    '<div class="gbar"><i style="width:'+pct+'%"></i></div><div class="sbnx">'+(r.next?(r.next[0]-tot).toLocaleString()+' respect to '+r.next[1]:'Max crew rank reached')+'</div>'+
    '<div class="sbrow"><div><b>'+n+'</b><span>Missions passed</span></div><div><b>'+(o.wkN+w.wkN)+'</b><span>Passed this week</span></div><div><b>+'+(o.wkPts+w.wkPts).toLocaleString()+'</b><span>Respect this week</span></div></div></div>'+
   '<div class="hq-sec"><span class="gl">Crew contribution</span><span>one crew</span></div>'+
   '<div class="split"><i class="so" style="width:'+share+'%"></i><i class="sw" style="width:'+(100-share)+'%"></i></div>'+
   '<div class="splitl"><span><i class="so"></i>Oscar '+o.pts.toLocaleString()+'</span><span>Kerissa '+w.pts.toLocaleString()+'<i class="sw"></i></span></div>'+
   '<div class="crews">'+crewCard('oscar')+crewCard('wife')+'</div>'+
   '<div class="hq-sec"><span class="gl">Goals</span><span>tap to open</span></div>'+
   '<div class="gsnaps">'+goalSnap('short','Short-term')+goalSnap('long','Long-term')+'</div>'+
   (allGoals().some(g=>termOf(g)==='medium')?'<div class="gsnaps one">'+goalSnap('medium','Medium-term')+'</div>':'')+
   '<div class="hq-sec"><span class="gl">Recent wins</span></div>'+
   '<div class="panel wins">'+(wins.length?wins.map(m=>'<div class="win"><span class="cav sm '+(m.to==='wife'?'wife':'oscar')+'">'+((OWNL[m.to]||'?')[0])+'</span><div class="wb"><div class="wt">'+esc(m.title)+'</div><div class="ws">'+(OWNL[m.to]||'')+' · '+ago(m.doneAt)+'</div></div><b>+'+(+m.pts||0).toLocaleString()+'</b></div>').join(''):'<div class="empty2">No missions passed yet. Go get the first one!</div>')+'</div>');
  $$('[data-gs]').forEach(b=>b.onclick=()=>{gView=b.dataset.gs;localStorage.afmGoalView=gView;open('goals')});
 }

 /* ---------- overlay shell ---------- */
 const root=document.createElement('div');root.id='hq';
 root.innerHTML=`<div class="hqh" id="hqh"></div><div id="hqb"></div><div id="hqtabs"></div>`;document.body.append(root);
 const TABS=[['map','Map',IC.map],['score','Score',IC.score],['goals','Goals',IC.goals],['groc','Groceries',IC.cart],['pantry','Pantry',IC.box],['cash','Cash',IC.cash]];
 function tabsHTML(){const n=groceryRows().length,s=soonItems(2).length;
  return TABS.map(([k,l,ic])=>`<button data-t="${k}" class="${tab===k?'on':''}">${ic}${l}${k==='groc'&&n?`<span class="n">${n}</span>`:''}${k==='pantry'&&s?`<span class="n">${s}</span>`:''}</button>`).join('')}
 $('#hqtabs').onclick=e=>{const b=e.target.closest('button');if(!b)return;if(b.dataset.t==='map')return close();open(b.dataset.t)};
 function open(t='groc'){tab=t;hqOn=true;root.classList.add('on');$('#hqb').scrollTop=0;draw();ctx.onOpen&&ctx.onOpen()}
 function close(){hqOn=false;root.classList.remove('on');ctx.closeSheet()}
 const isOpen=()=>hqOn;
 function draw(){const sc=$('#hqb').scrollTop;({groc:vGroc,pantry:vPantry,cash:vCash,score:vScore,goals:vGoals})[tab]();$('#hqtabs').innerHTML=tabsHTML();$('#hqb').scrollTop=sc}
 const head=(t,em,k,cnt,cl)=>{$('#hqh').innerHTML=`<div><h1>${t} <em>${em}</em></h1><div class="k">${k}</div></div>${cnt!=null?`<div class="cnt">${cnt}<small>${cl}</small></div>`:''}`};
 const body=h=>{$('#hqb').innerHTML=h};

 /* ---------- GROCERIES ---------- */
 let gf=localStorage.afmGf||'all';
 function vGroc(){const rows=groceryRows(),vis=forStore(rows,gf),f=gf;
  head('Shopping','list','Aldi · Walmart · either store',vis.length,'items');
  const row=r=>`<div class="gr"><button class="ck" data-got="${r.low?'L':''}${r.id}" aria-label="Got it">${CHK}</button><div class="bd"><div class="nm">${esc(r.name)}</div>${r.sub?`<div class="sb">${esc(r.sub)}</div>`:''}</div>
   ${r.low?'':`<div class="stp"><button data-q="${r.id}" data-d="-1" aria-label="Less">−</button><span>${r.qty}</span><button data-q="${r.id}" data-d="1" aria-label="More">+</button></div>`}
   <button class="stag ${r.store.toLowerCase()}" data-st="${r.low?'L':''}${r.id}">${r.store}</button></div>`;
  const byCat=(list,order)=>order.filter(c=>list.some(r=>r.cat===c)).map(c=>`<div class="ahead">${GICON[c]} ${c}</div>${list.filter(r=>r.cat===c).map(row).join('')}`).join('');
  let b='';
  if(f==='all')for(const st of GSTORES){const L=vis.filter(r=>r.store===st);if(L.length)b+=`<div class="hq-sec">${st==='Either'?'Either store':st}<span>${L.length}</span></div><div class="panel">${byCat(L,GAISLE[st]||GCATS)}</div>`}
  else b=`<div class="panel">${byCat(vis,GAISLE[f])}</div>`;
  body(`<div class="chipsel" id="gfs">${[['all','All stores'],['Aldi','Aldi'],['Walmart','Walmart']].map(([k,l])=>`<button data-f="${k}" class="${f===k?'on':''}">${l}</button>`).join('')}</div>
   <div class="hqbtns"><button class="btn s" id="gAdd">+ Add items</button><button class="btn" id="gMis">Send as mission</button></div>
   ${f!=='all'?`<div class="hint">${f} aisle order · includes “Either” items</div>`:''}${b}
   ${!vis.length?`<div class="empty2">${rows.length?'Nothing for '+f+' 🎉':'List is empty 🎉'}</div>`:''}`);
  $$('#gfs button').forEach(x=>x.onclick=()=>{gf=x.dataset.f;localStorage.afmGf=gf;draw()});
  $('#gAdd').onclick=()=>addSheet();$('#gMis').onclick=()=>groceryMissionSheet({store:gf});
  $$('#hqb [data-got]').forEach(b=>b.onclick=()=>{const id=b.dataset.got,low=id[0]==='L'&&S.items.some(i=>i.id===id.slice(1)),r=rows.find(x=>x.id===(low?id.slice(1):id));if(r)gotSheet(r)});
  $$('#hqb [data-q]').forEach(b=>b.onclick=()=>{const x=S.shop.find(y=>y.id===b.dataset.q);if(!x)return;const q=Math.max(1,(x.qty||1)+(+b.dataset.d));if(q!==(x.qty||1))put('shop',{...x,qty:q})});
  $$('#hqb [data-st]').forEach(b=>b.onclick=()=>{const id=b.dataset.st,low=id[0]==='L'&&S.items.some(i=>i.id===id.slice(1)),r=rows.find(x=>x.id===(low?id.slice(1):id));if(!r)return;const nx=GSTORES[(GSTORES.indexOf(r.store)+1)%3];
   if(r.doc)put('shop',{...r.doc,store:nx});data.putMeta('grocmem',{[gkey(r.name).replace(/[.\/~*\[\]]/g,'_')]:{name:r.name,cat:r.cat,store:nx,n:(gmem(r.name).n||0)+1,at:Date.now()}})})}
 function gotSheet(r){ctx.sheet('hq-got',`<h2>Got it: <em>${esc(r.name)}</em></h2><div class="hint">Adds it to your pantry stock and takes it off the list.</div>
  <div class="row"><div><label class="lbl" for="gq">Amount</label><input class="in" id="gq" type="number" inputmode="decimal" value="${r.qty||1}"></div><div><label class="lbl" for="gp">Price $ (optional)</label><input class="in" id="gp" type="number" inputmode="decimal" placeholder="0.00"></div></div>
  <button class="btn g" id="gok">Got it</button>`);
  $('#gok').onclick=async()=>{const q=+$('#gq').value||1,p=+$('#gp').value||0;$('#gok').disabled=true;await gotIt(r,q,p);ctx.closeSheet();ctx.toastMsg('Got it',r.name+' added to the pantry');ctx.buzz(1)}}
 function addSheet(name='',cat='',store=''){let c=cat,st=store;
  ctx.sheet('hq-add',`<h2>Add <em>groceries</em></h2><label class="lbl" for="sn">Item</label><input class="in t" id="sn" maxlength="40" autocomplete="off" placeholder="Eggs" value="${esc(name)}">
  <div class="lbl">Store</div><div class="chipsel" id="sst">${GSTORES.map(s=>`<button data-s="${s}" class="${(st||'Either')===s?'on':''}">${s}</button>`).join('')}</div>
  <button class="btn" id="sgo">Add to list</button><div id="gPick"></div>`);
  const onList=()=>new Set(S.shop.filter(x=>!x.done).map(x=>gkey(x.name)));
  const draw2=()=>{const ol=onList(),q=gkey($('#sn').value||'');
   const again=[...new Map(Object.values(S.grocmem||{}).sort((a,b)=>(b.n||0)-(a.n||0)||(b.at||0)-(a.at||0)).map(m=>[gkey(m.name),{name:m.name,cat:m.cat,store:m.store}])).values()].filter(x=>x.name&&!ol.has(gkey(x.name)));
   const chip=(n,ct,s)=>`<button data-n="${esc(n)}" data-c="${esc(ct||'')}" data-s="${esc(s||'')}">${esc(n)}</button>`;
   if(q){const pool=[...again.map(a=>[a.name,a.cat,a.store]),...GCATS.flatMap(x=>GCOMMON[x].map(n=>[n,x,'']))],seen=new Set(),hits=[];
    for(const [n,ct,s] of pool){const k=gkey(n);if(seen.has(k)||ol.has(k)||!k.includes(q))continue;seen.add(k);hits.push([n,ct,s])}
    hits.sort((x,y)=>(gkey(x[0]).startsWith(q)?0:1)-(gkey(y[0]).startsWith(q)?0:1));
    $('#gPick').innerHTML=`<div class="lbl">Matches</div><div class="chipsel">${hits.slice(0,24).map(h=>chip(...h)).join('')||'<span class="hint">No match. Tap “Add to list”.</span>'}</div>`}
   else $('#gPick').innerHTML=`<div class="lbl">Category</div><div class="chipsel" id="gcs">${GCATS.map(x=>`<button data-gc="${x}" class="${c===x?'on':''}">${GICON[x]} ${x}</button>`).join('')}</div>
    ${again.length?`<div class="lbl">Buy again</div><div class="chipsel">${again.slice(0,12).map(a=>chip(a.name,a.cat,a.store)).join('')}</div>`:''}
    ${c?`<div class="lbl">Common ${esc(c.toLowerCase())}</div><div class="chipsel">${GCOMMON[c].filter(n=>!ol.has(gkey(n))).map(n=>chip(n,c,'')).join('')||'<span class="hint">All on your list already 👍</span>'}</div>`:'<div class="hint">Pick a category to see common items.</div>'}`;
   $$('#gPick [data-n]').forEach(b=>b.onclick=async()=>{b.disabled=true;await addGroc(b.dataset.n,b.dataset.c,st||b.dataset.s,1);ctx.buzz(1);$('#sn').value='';draw2()});
   $$('#gPick [data-gc]').forEach(b=>b.onclick=()=>{c=c===b.dataset.gc?'':b.dataset.gc;draw2()})};
  $$('#sst button').forEach(b=>b.onclick=()=>{st=b.dataset.s;$$('#sst button').forEach(x=>x.classList.toggle('on',x===b))});
  $('#sn').oninput=draw2;
  $('#sgo').onclick=async()=>{const n=$('#sn').value.trim();if(!n){$('#sn').focus();return}await addGroc(n,c,st,1);$('#sn').value='';ctx.toastMsg('Added',n);draw2();$('#sn').focus()};
  draw2()}

 /* ---------- grocery mission ---------- */
 function groceryMissionSheet(o={}){const to=ctx.other(S.me);let store=o.store||'all',pts=100;
  const n=()=>forStore(groceryRows(),store).length;
  ctx.sheet('hq-gm',`<h2>Grocery <em>run</em></h2><div class="hint">The mission carries the live shopping list. ${esc(nm(to))} can check items off while shopping.</div>
  <div class="lbl">Store</div><div class="chipsel" id="gmS">${[['all','Any store'],['Aldi','Aldi'],['Walmart','Walmart']].map(([k,l])=>`<button data-s="${k}" class="${store===k?'on':''}">${l}</button>`).join('')}</div>
  <div class="panel" style="margin-top:14px"><div class="gta" style="font-size:20px" id="gmN"></div><div class="hint" id="gmP"></div></div>
  <label class="lbl" for="gmNote">Note</label><textarea class="in" id="gmNote" maxlength="200" placeholder="Get the good tortillas. Text me if Aldi is out of eggs"></textarea>
  <label class="lbl" for="gmR">Reward line</label><input class="in" id="gmR" maxlength="60" placeholder="${esc(nm(S.me))} will appreciate this">
  <div class="lbl">Respect points</div><div class="chipsel" id="gmPts">${[50,100,150,250].map(p=>`<button data-p="${p}" class="${p===pts?'on':''}">+${p}</button>`).join('')}</div>
  <label class="lbl" for="gmD">Due <span style="text-transform:none;letter-spacing:0;font-family:Montserrat">(optional)</span></label><input class="in" id="gmD" type="datetime-local">
  <button class="btn" id="gmGo">Send to ${esc(nm(to))}</button>`);
  const upd=()=>{const L=forStore(groceryRows(),store);$('#gmN').textContent='🛒 '+L.length+' item'+(L.length===1?'':'s')+(store==='all'?'':' · '+store);$('#gmP').textContent=L.slice(0,6).map(r=>r.name).join(', ')+(L.length>6?' …':'')||'Nothing on the list yet. Add items first.'};upd();
  $$('#gmS button').forEach(b=>b.onclick=()=>{store=b.dataset.s;$$('#gmS button').forEach(x=>x.classList.toggle('on',x===b));upd()});
  $$('#gmPts button').forEach(b=>b.onclick=()=>{pts=+b.dataset.p;$$('#gmPts button').forEach(x=>x.classList.toggle('on',x===b))});
  $('#gmGo').onclick=async()=>{if(!n()&&!confirm('The list is empty right now. Send anyway?'))return;const d=$('#gmD').value;
   const m={id:uid(),kind:'grocery',store,from:S.me,to,status:'new',title:'Grocery run'+(store==='all'?'':' · '+store),note:$('#gmNote').value.trim(),reward:$('#gmR').value.trim(),pts,count:n(),lat:null,lng:null,addr:'',due:d?+new Date(d):null,created:Date.now()};
   await ctx.store.save(m);ctx.onCreated&&ctx.onCreated(m);ctx.closeSheet();ctx.toastMsg('Mission sent',nm(to)+' will see the grocery run as a new quest.');ctx.buzz(1)}}

 /* checklist inside a mission */
 let ckOpen=null;
 const ckRows=m=>{const open=forStore(groceryRows(),m.store),done=S.shop.filter(x=>x.done&&x.doneMission===m.id).map(x=>({id:x.id,name:x.name,cat:x.cat||gguess(x.name)||'Pantry',store:x.store||'Either',qty:x.qty||1,sub:x.note||'',doc:x,done:true}));return{open,done}};
 const ckOrder=m=>m.store&&m.store!=='all'?GAISLE[m.store]:GCATS;
 function checklistHTML(m){const {open,done}=ckRows(m),all=[...open,...done],mine=m.to===S.me&&(m.status==='new'||m.status==='active');
  const cats=[...new Set([...ckOrder(m),...all.map(r=>r.cat)])].filter(c=>all.some(r=>r.cat===c));
  const total=open.length+done.length;
  return `<div class="lbl" style="display:flex;justify-content:space-between"><span>Checklist${m.store&&m.store!=='all'?' · '+esc(m.store):''}</span><span style="color:var(--o2)">${done.length}/${total}</span></div>
  <div class="panel" style="margin:0">${all.length?cats.map(c=>`<div class="ahead" style="margin-top:6px">${GICON[c]||'🛒'} ${esc(c)}</div>${all.filter(r=>r.cat===c).map(r=>`<${mine&&!r.done?'button':'div'} class="ckrow${r.done?' done':''}" ${mine&&!r.done?`data-ck="${r.low?'L':''}${r.id}"`:''}><span class="ck">${CHK}</span><span style="min-width:0"><div class="nm">${esc(r.name)}</div>${r.sub?`<div class="sb">${esc(r.sub)}</div>`:''}</span>${r.qty>1?`<span class="q">×${r.qty}</span>`:''}${m.store==='all'||!m.store?`<span class="stag ${r.store.toLowerCase()}" style="margin-left:${r.qty>1?'0':'auto'}">${r.store}</span>`:''}</${mine&&!r.done?'button':'div'}>`).join('')}`).join(''):'<div class="empty2">The list is empty 🎉</div>'}</div>
  `}
 function tripHTML(m){return m.to===S.me&&(m.status==='new'||m.status==='active')?`<label class="lbl" for="gTrip">Trip total $ <span style="text-transform:none;letter-spacing:0;font-family:Montserrat">(optional · counts toward Groceries)</span></label><input class="in" id="gTrip" type="number" inputmode="decimal" placeholder="0.00" value="${ckTrip}">`:''}
 let ckTrip='';
 function bindChecklist(m){ckOpen=m.id;const el=$('#ckBox');if(!el)return;
  const go=()=>{$$('#ckBox [data-ck]').forEach(b=>b.onclick=async()=>{const id=b.dataset.ck,low=id[0]==='L'&&S.items.some(i=>i.id===id.slice(1)),r=ckRows(m).open.find(x=>x.id===(low?id.slice(1):id));if(!r)return;b.disabled=true;
    await gotIt(r,r.qty||1,0,m.id);ctx.buzz(1);if(m.status==='new')await ctx.store.save({id:m.id,status:'active',acceptedAt:Date.now()})});
   const t=$('#gTrip');if(t)t.oninput=()=>ckTrip=t.value};go()}
 function ckRefresh(){const m=ctx.getMission(ckOpen);const el=$('#ckBox');if(!m||!el){ckOpen=null;return}el.innerHTML=checklistHTML(m);bindChecklist(m)}
 const ckClosed=()=>{ckOpen=null;ckTrip=''};
 const leftFor=m=>m.kind==='grocery'?ckRows(m).open.length:0;
 async function afterComplete(m){if(m.kind!=='grocery')return;const amt=+ckTrip||0;ckTrip='';if(!amt)return;const st=m.store&&m.store!=='all'?m.store:'Other';
  await put('spend',{id:uid(),kind:'hh',who:S.me,amt,cat:'groceries',note:'🛒 '+st+' trip · mission',store:st,date:chiDay(),at:Date.now(),ym:chiYm(),mission:m.id})}
 const countFor=m=>m.status==='done'?ckRows(m).done.length||m.count||0:ckRows(m).open.length+ckRows(m).done.length;

 /* ---------- PANTRY ---------- */
 const LOCS=[['fridge','Fridge','🧊'],['pantry','Pantry','🥫'],['freezer','Freezer','❄️']];
 function vPantry(){const soon=soonItems(3),low=lowItems(),stock=S.items.filter(i=>(babyOn()||!i.baby)&&itemStock(i)>0&&!i.finished);
  head('Pantry','stash','Know what you have',stock.length,'in stock');
  const dtag=i=>{const d=daysTo(i.exp);return `<span class="dl ${d<=0?'red':d<=2?'amb':''}">${goalDay(d)}</span>`};
  const alerts=soon.length?`<div class="hz"><div class="strip"></div><div class="in2"><h3>⚠ Use soon <i>· ${soon.length}</i></h3></div><div style="padding:0 14px 6px">${soon.map(i=>`<div class="pr"><div class="bd"><div class="gta" style="font-size:18px;font-weight:600">${esc(i.name)}</div><div class="sb" style="font-size:12.5px;color:#a7b0c8;margin-top:3px">${dtag(i)}${LOCN[i.loc]||'—'} · ${+itemStock(i).toFixed(2)} ${esc(i.unit||'')}</div></div><button class="sbtn o" data-use="${i.id}">Used</button><button class="sbtn" data-toss="${i.id}">Tossed</button></div>`).join('')}</div></div>`:`<div class="panel blue"><div class="gta" style="font-size:18px">✓ Nothing expiring soon</div><div class="hint">Everything in the house is fresh for 3+ days.</div></div>`;
  const lowH=low.length?`<div class="hq-sec">Running low<span>${low.length}</span></div><div class="panel">${low.map(i=>{const on=S.shop.some(x=>!x.done&&gkey(x.name)===gkey(i.name));return `<div class="pr"><div class="bd"><div class="gta" style="font-size:17px;font-weight:600">${esc(i.name)}</div><div class="sb" style="font-size:12.5px;color:#a7b0c8">Have ${+itemStock(i).toFixed(2)} ${esc(i.unit||'')}</div></div>${on?'<span class="dl">On list</span>':`<button class="sbtn" data-addlow="${i.id}">+ List</button>`}</div>`}).join('')}</div>`:'';
  const by=LOCS.map(([k,l,ic])=>[k,l,ic,stock.filter(i=>(i.loc||shelfFor(i.name,i.cat).loc)===k).sort((a,b)=>(a.exp||'9')>(b.exp||'9')?1:-1)]).filter(x=>x[3].length);
  body(`${alerts}<div class="hqbtns"><button class="btn" id="pAdd">+ Add item</button><button class="btn s" id="pList">Shopping list</button></div>${lowH}
   ${by.map(([k,l,ic,L])=>`<div class="hq-sec">${ic} ${l}<span>${L.length}</span></div><div class="panel">${L.map(i=>`<div class="pr"><div class="bd"><div class="gta" style="font-size:17px;font-weight:600">${esc(i.name)}</div><div class="sb" style="font-size:12.5px;color:#a7b0c8;margin-top:3px">${i.exp?dtag(i):''}${+itemStock(i).toFixed(2)} ${esc(i.unit||'')}</div></div><button class="sbtn" data-use="${i.id}">Used</button><button class="sbtn" data-more="${i.id}">+1</button></div>`).join('')}</div>`).join('')||'<div class="empty2">The pantry is empty. Tap “Got it” on the shopping list to stock it.</div>'}`);
  $('#pAdd').onclick=itemSheet;$('#pList').onclick=()=>open('groc');
  const it=id=>S.items.find(i=>i.id===id);
  $$('#hqb [data-use]').forEach(b=>b.onclick=async()=>{const i=it(b.dataset.use);if(!i)return;b.disabled=true;await logQty(i,'used',Math.min(1,itemStock(i)));ctx.buzz(1)});
  $$('#hqb [data-toss]').forEach(b=>b.onclick=async()=>{const i=it(b.dataset.toss);if(!i)return;b.disabled=true;await logQty(i,'wasted',itemStock(i));ctx.toastMsg('Logged as waste',i.name)});
  $$('#hqb [data-more]').forEach(b=>b.onclick=async()=>{const i=it(b.dataset.more);if(!i)return;b.disabled=true;await logQty(i,'bought',1);ctx.buzz(1)});
  $$('#hqb [data-addlow]').forEach(b=>b.onclick=async()=>{const i=it(b.dataset.addlow);if(!i)return;await addGroc(i.name,gguess(i.name),'',1);ctx.toastMsg('On the list',i.name)})}
 function itemSheet(){let loc='';
  ctx.sheet('hq-item',`<h2>Add <em>item</em></h2><label class="lbl" for="in1">Name</label><input class="in t" id="in1" maxlength="40" placeholder="Whole milk">
  <div class="row"><div><label class="lbl" for="in2">Amount</label><input class="in" id="in2" type="number" inputmode="decimal" value="1"></div><div><label class="lbl" for="in3">Unit</label><select class="in" id="in3">${['ea','lb','oz','gal','pack','bag','can','box','bottle','dozen'].map(u=>`<option>${u}</option>`).join('')}</select></div></div>
  <div class="lbl">Where</div><div class="chipsel" id="inL">${[['','Auto'],...LOCS.map(l=>[l[0],l[1]])].map(([k,l])=>`<button data-l="${k}" class="${k===''?'on':''}">${l}</button>`).join('')}</div>
  <button class="btn" id="inGo">Add to pantry</button>`);
  $$('#inL button').forEach(b=>b.onclick=()=>{loc=b.dataset.l;$$('#inL button').forEach(x=>x.classList.toggle('on',x===b))});
  $('#inGo').onclick=async()=>{const n=$('#in1').value.trim();if(!n){$('#in1').focus();return}const q=+$('#in2').value||1;
   const ex=S.items.find(i=>i.name.toLowerCase()===n.toLowerCase());
   if(ex)await logQty(ex,'bought',q);else{const i={id:uid(),name:n,qty:0,unit:$('#in3').value,min:1,exp:'',cat:guessCat(n),...(loc?{loc}:{})};await put('items',i);await logQty(i,'bought',q)}
   ctx.closeSheet();ctx.toastMsg('Added',n+' is in the pantry')}}

 /* ---------- CASH ---------- */
 function vCash(){const h=HB(),ym=chiYm(),mon=new Date().toLocaleString('en',{month:'long',timeZone:'America/Chicago'}),[y,mm,d]=chiDay().split('-').map(Number),dl=dimOf(ym)-d+1;
  if(!h.setup){head('Family','cash',mon,null);body(`<div class="panel"><div class="gta" style="font-size:22px">Budget isn’t set up yet</div><div class="hint">Set up income, bills and limits once in the classic app. After that the numbers show up here.</div><a class="btn" style="display:block;text-align:center;line-height:54px;text-decoration:none;margin-top:12px" href="classic/?go=budget">Open classic budget</a></div>
   <div class="hqbtns"><button class="btn" id="cX">+ Log expense</button><button class="btn s" id="cT">Grocery trip</button></div>`);$('#cX').onclick=()=>expSheet();$('#cT').onclick=()=>expSheet({trip:1});return}
  const m=hbMonth(ym),g=h.goal||{},lim=m.lim||{};
  head('Family','cash',mon+' · '+dl+' days left',null);
  const meter=(label,spent,cap)=>{const p=cap?spent/cap*100:0,c=p>=100?'r':p>=75?'w':'';return `<div class="meter"><div class="t"><span>${label}</span><span>${usd(spent)}${cap?' / '+usd(cap):''}</span></div><div class="mb"><i class="${c}" style="width:${cap?Math.min(100,p):(spent?8:0)}%"></i></div></div>`};
  const pers=k=>{const s=spendOf(k),b=s.b;if(!b.on||!b.amt)return `<div class="panel blue"><div class="who" style="margin:0"><span class="av ${k==='wife'?'':'blue'}">${k==='wife'?'K':'O'}</span><div class="gta">${esc(nm(k))}</div></div><div class="hint">${b.on?'No monthly fun money set yet.':'Personal budget is off.'}</div></div>`;
   return `<div class="panel ${k==='wife'?'':'blue'}"><div class="who" style="margin:0"><span class="av ${k==='wife'?'':'blue'}">${k==='wife'?'K':'O'}</span><div style="flex:1"><div class="gta">${esc(nm(k))} · fun money</div></div><div class="gta" style="font-size:22px;color:${s.pct>=100?'#ff8a7a':'#8fe39b'}">${usd(Math.max(0,s.left))}<span style="font-size:12px;color:#a7b0c8;margin-left:5px">left</span></div></div>
   ${meter('Spent',s.spent,b.amt)}<div class="hint">${s.left<0?usd(-s.left)+' over':usd(s.daily)+' safe per day'} · ${s.dl} days left</div></div>`};
  const bills=m.B.filter(b=>!b.isPaid).slice(0,6);
  const tx=[...S.spend].filter(x=>!x.goal).sort((a,b)=>(+b.at||0)-(+a.at||0)).slice(0,8);
  body(`<div class="panel cash"><div class="lb">Safe to spend</div><div class="money ${m.safe<=0?'neg':''}">${usd(m.safe)}</div>
   <div class="eq"><div><span>Income</span><b>${usd(m.inc)}</b></div><i>−</i><div><span>Bills</span><b>${usd(m.bills)}</b></div><i>−</i><div><span>Planned</span><b>${usd(m.planned)}</b></div><i>=</i><div><span>To save</span><b style="color:${m.save<0?'#ff8a7a':'#8fe39b'}">${usd(m.save)}</b></div></div>
   <div class="tiles"><div><b>${usd(m.spent)}</b><span>Spent so far</span></div><div><b>${usd(m.due)}</b><span>Bills still due</span></div><div><b>${dl}</b><span>Days left</span></div></div></div>
   <div class="hqbtns"><button class="btn" id="cX">+ Log expense</button><button class="btn s" id="cT">🛒 Grocery trip</button></div>
   <div class="hq-sec">Spending by category<span>${mon}</span></div><div class="panel">${HCATS.map(([c,l,ic])=>meter(ic+' '+l,m.sp[c]||0,+lim[c]||0)).join('')}</div>
   ${g.target?`<div class="hq-sec">Savings goal</div><div class="panel">${meter('🎯 '+esc(g.name||'Savings'),+g.saved||0,+g.target)}</div>`:''}
   <div class="hq-sec">Personal spending</div>${pers('oscar')}${pers('wife')}
   <div class="hq-sec">Bills still due<span>${m.B.filter(b=>!b.isPaid).length} left</span></div><div class="panel">${bills.length?bills.map(b=>`<div class="tx"><div class="bd"><div class="nm2">${esc(b.name||'Bill')}</div><div class="sb">${b.date?'Due '+new Date(b.date+'T12:00').toLocaleDateString([], {month:'short',day:'numeric'}):'No date'}${b.auto?' · autopay':''}</div></div><b>${usd(+b.amt||0)}</b></div>`).join(''):'<div class="hint">All bills paid for this month 🎉</div>'}</div>
   <div class="hq-sec">Recent activity</div><div class="panel">${tx.length?tx.map(x=>{const who=x.who==='wife'?'wife':'oscar',t=x.note||(hcL(x.cat)||[])[1]||'Expense';return `<div class="tx"><span class="av ${who==='wife'?'':'blue'}">${who==='wife'?'K':'O'}</span><div class="bd"><div class="nm2">${esc(t)}</div><div class="sb">${esc(x.date||new Date(+x.at||0).toLocaleDateString('en-CA'))}${x.kind==='hh'?' · '+esc((hcL(x.cat)||[])[1]||''):' · fun money'}${x.biz?' · business':''}${x.photo?' · 🧾':''}</div></div><b style="color:${(+x.amt||0)<0?'#8fe39b':'#fff'}">${usd(+x.amt||0)}</b></div>`}).join(''):'<div class="hint">Nothing logged yet.</div>'}</div>
   <div class="hint" style="margin-top:14px">Bills, income and limits are edited in the <a href="classic/?go=budget" style="color:var(--o2)">classic app</a>.</div>`);
  $('#cX').onclick=()=>expSheet();$('#cT').onclick=()=>expSheet({trip:1})}
 function expSheet(pre={}){let photo='',cat=pre.trip?'groceries':'groceries',who=S.me;
  const CC=[...HCATS.map(([c,l,i])=>[c,i+' '+l]),['fun','🎉 Fun money'],['biz','💼 Business']];
  ctx.sheet('hq-exp',`<h2>${pre.trip?'Grocery <em>trip</em>':'Log <em>expense</em>'}</h2>${pre.trip?`<div class="hint">For groceries you didn’t scan item by item. Counts toward Groceries.</div><div class="lbl">Store</div><div class="chipsel" id="xS">${['Aldi','Walmart','Costco','Target','Other'].map((s,i)=>`<button data-s="${s}" class="${i===0?'on':''}">${s}</button>`).join('')}</div>`:''}
  <label class="lbl" for="xa">${pre.trip?'Total paid':'Amount'} $</label><input class="in t" id="xa" type="number" inputmode="decimal" placeholder="0.00">
  <label class="lbl" for="xd">Date</label><input class="in" id="xd" type="date" value="${chiDay()}" max="${chiDay()}">
  ${pre.trip?'':`<div class="lbl">Category</div><div class="chipsel" id="xC">${CC.map(([c,l])=>`<button data-c="${c}" class="${c===cat?'on':''}">${l}</button>`).join('')}</div><div id="xF" hidden><div class="lbl">Fun money type</div><div class="chipsel" id="xFc">${SCATS.map(([c,l,i],k)=>`<button data-c="${c}" class="${k===4?'on':''}">${i} ${l}</button>`).join('')}</div></div>`}
  <div class="lbl">Who</div><div class="chipsel" id="xW">${['oscar','wife'].map(k=>`<button data-w="${k}" class="${k===who?'on':''}">${esc(nm(k))}</button>`).join('')}</div>
  <label class="lbl" for="xn">Note <span style="text-transform:none;letter-spacing:0;font-family:Montserrat">(optional)</span></label><input class="in" id="xn" maxlength="60" placeholder="${pre.trip?'What you got':'Where / what'}">
  <label class="lbl" for="xp">Receipt photo <span style="text-transform:none;letter-spacing:0;font-family:Montserrat">(optional · reads the total)</span></label><input class="in" id="xp" type="file" accept="image/*"><div class="hint" id="xs"></div>
  <button class="btn" id="xGo">${pre.trip?'Save trip':'Save expense'}</button>`);
  const pick=(sel,fn)=>$$(sel+' button').forEach(b=>b.onclick=()=>{$$(sel+' button').forEach(x=>x.classList.toggle('on',x===b));fn(b)});
  pick('#xW',b=>who=b.dataset.w);if(pre.trip)pick('#xS',()=>{});else{pick('#xC',b=>{cat=b.dataset.c;$('#xF').hidden=cat!=='fun'});pick('#xFc',()=>{})}
  $('#xp').onchange=async e=>{const f=e.target.files[0];if(!f)return;photo=await shrink(f);$('#xs').textContent='Reading the total…';try{const t=totalOf(await ocr(f,m=>$('#xs').textContent='Reading… '+m));if(t){$('#xa').value=t;$('#xs').textContent='Found total '+usd(t)+'. Check it.'}else $('#xs').textContent='No total found. Type it in.'}catch(err){$('#xs').textContent='Could not read it. Type the amount.'}};
  $('#xGo').onclick=async()=>{const amt=+$('#xa').value;if(!amt){$('#xa').focus();return}const dd=$('#xd').value||chiDay(),note=$('#xn').value.trim(),at=dd===chiDay()?Date.now():Date.parse(dd+'T12:00'),ym=dd.slice(0,7);$('#xGo').disabled=true;
   if(pre.trip){const st=$('#xS .on').dataset.s;await put('spend',{id:uid(),kind:'hh',who,amt,cat:'groceries',note:'🛒 '+st+' trip'+(note?' · '+note:''),store:st,photo,date:dd,at,ym})}
   else if(cat==='fun')await put('spend',{id:uid(),who,amt,cat:$('#xFc .on').dataset.c,note,photo,biz:false,reimb:false,at,ym:chiYm()});
   else if(cat==='biz')await put('spend',{id:uid(),who,amt,cat:'other',note,photo,biz:true,reimb:false,at,ym:chiYm()});
   else await put('spend',{id:uid(),kind:'hh',who,amt,cat,note,photo,date:dd,at,ym});
   ctx.closeSheet();ctx.toastMsg('Logged',usd(amt)+(note?' · '+note:''));ctx.buzz(1)}}

 return{open,close,isOpen,soon:()=>soonItems(2),soonAll:()=>soonItems(3),groceryMissionSheet,checklistHTML,tripHTML,bindChecklist,ckClosed,leftFor,afterComplete,countFor,rows:groceryRows,
  stop:()=>{unsubs.forEach(u=>{try{u&&u()}catch(_){}});root.remove()}};
}

/* ---------- demo backend (nothing is saved to the cloud) ---------- */
export function demoBackend(){const K='afmDemoHQ',day=(n)=>{const x=new Date();x.setDate(x.getDate()+n);return x.toLocaleDateString('en-CA')},now=Date.now(),ym=day(0).slice(0,7),H=36e5;
 const seed=()=>({
  shop:[['Eggs','Dairy','Aldi',2],['Tortillas','Bakery','Walmart',1],['Bananas','Produce','Aldi',1],['Chicken thighs','Meat','Walmart',1],['Paper towels','Household','Walmart',1],['Greek yogurt','Dairy','Either',2],['Coffee creamer','Dairy','Aldi',1],['Cheddar cheese','Dairy','Aldi',1]].map(([name,cat,store,qty],i)=>({id:'s'+i,name,cat,store,qty,note:'',by:'wife',at:now-i*H,done:false})),
  items:[['Chicken breast','Meat & Fish',2,'lb','fridge',0],['Whole milk','Dairy & Eggs',1,'gal','fridge',1],['Spinach','Produce',1,'bag','fridge',2],['Leftover fajitas','Other',1,'ea','fridge',1],['Eggs','Dairy & Eggs',6,'ea','fridge',12],['Rice','Pantry',3,'lb','pantry',200],['Black beans','Pantry',4,'can','pantry',300],['Ground beef','Meat & Fish',2,'lb','freezer',60],['Frozen pizza','Frozen',2,'ea','freezer',90],['Butter','Dairy & Eggs',0.2,'lb','fridge',20]].map(([name,cat,qty,unit,loc,d],i)=>({id:'i'+i,name,cat,qty,unit,loc,exp:day(d),min:i===9||i===1?1:0})),
  spend:[{id:'p1',kind:'hh',who:'wife',amt:94.2,cat:'groceries',note:'🛒 Aldi trip',store:'Aldi',date:day(-3),at:now-3*864e5,ym},{id:'p2',kind:'hh',who:'oscar',amt:48.5,cat:'gas',note:'Shell',date:day(-2),at:now-2*864e5,ym},{id:'p3',kind:'hh',who:'wife',amt:36.8,cat:'eat',note:'Chick-fil-A',date:day(-1),at:now-864e5,ym},{id:'p4',who:'oscar',amt:42,cat:'tools',note:'Router bit set',at:now-5*864e5,ym},{id:'p5',who:'wife',amt:29,cat:'clothes',note:'Target run',at:now-4*864e5,ym},{id:'p6',kind:'hh',who:'oscar',amt:127.4,cat:'groceries',note:'🛒 Walmart trip',store:'Walmart',date:day(-6),at:now-6*864e5,ym}],
  bills:[{id:'b1',name:'Rent',amt:1650,due:1,freq:'monthly',paid:{[ym]:1}},{id:'b2',name:'Electric',amt:142,due:(+day(0).slice(8)+3)>28?28:+day(0).slice(8)+3,freq:'monthly',paid:{}},{id:'b3',name:'Internet',amt:70,due:(+day(0).slice(8)+7)>28?28:+day(0).slice(8)+7,freq:'monthly',paid:{},auto:true},{id:'b4',name:'Truck payment',amt:610,due:26,freq:'monthly',paid:{}}],
  logs:[],wait:[],
  meta:{settings:{babyLog:false,hb:{setup:1,income:[{id:'n1',who:'oscar',amt:2300,freq:'biweekly',next:day(4)},{id:'n2',who:'wife',amt:1700,freq:'biweekly',next:day(9)}],limits:{groceries:700,baby:0,gas:220,eat:200,house:150,health:80,gifts:60,other:100},goal:{name:'Family vacation',target:3000,saved:1150,monthly:150}},pb:{oscar:{on:true,amt:250},wife:{on:true,amt:200}},pg:{oscar:{goals:[{id:'laptop',name:'Laptop for Arpero Woodworks',target:1500,saved:650,date:'',term:'short'}],sweep:'',gm:{}},wife:{goals:[{id:'wk1',name:'New camera',target:800,saved:800,date:'',term:'short'}],sweep:'',gm:{}},both:{goals:[{id:'bv1',name:'Family vacation',target:3000,saved:1150,date:'2027-06-15',term:'short'},{id:'bl1',name:'House down payment',target:25000,saved:6400,date:'2029-12-01',term:'long'},{id:'bl2',name:'Dream workshop build',target:12000,saved:2100,date:'',term:'long'}],sweep:'',gm:{}}}},grocmem:{}}});
 let D=JSON.parse(localStorage[K]||'null')||seed();if(D.meta.settings.pb)D.meta.settings.pb=D.meta.settings.pb;
 const L={},LM={};const save=()=>{localStorage[K]=JSON.stringify(D)};
 const emit=n=>(L[n]||[]).forEach(f=>setTimeout(()=>f(D[n].map(x=>({...x})))));const emitM=n=>(LM[n]||[]).forEach(f=>setTimeout(()=>f({...D.meta[n]})));
 return{listen(n,cb){(L[n]=L[n]||[]).push(cb);setTimeout(()=>cb(D[n].map(x=>({...x}))));return()=>{}},listenMeta(n,cb){(LM[n]=LM[n]||[]).push(cb);setTimeout(()=>cb({...(D.meta[n]||{})}));return()=>{}},
  put(n,o){const i=D[n].findIndex(x=>x.id===o.id);if(i<0)D[n].push(o);else D[n][i]={...D[n][i],...o};save();emit(n);return Promise.resolve()},
  putMeta(n,o){D.meta[n]={...(D.meta[n]||{}),...o};save();emitM(n);return Promise.resolve()}}}
