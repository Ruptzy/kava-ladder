/* Builds the public leaderboard as ONE self-contained HTML file.
   Everything is baked in: no server, no fetch, no keys. Upload it and
   the link works. The only companion file is logo.png next to it.

   The page carries the raw games and the nightly ratings; every stat,
   chart, title and fact is worked out in the browser from those. That
   keeps the phone build and the desktop build identical.              */

function ladderData(P,HISTORY,R,divisions,ARCHIVE,seeds,built){
  const lastDate=HISTORY.length?HISTORY[HISTORY.length-1].date:null;
  const dates=HISTORY.map(h=>h.date);
  const names=[], ni={};
  const id=n=>{ if(ni[n]==null){ ni[n]=names.length; names.push(n) } return ni[n] };
  R.forEach(p=>id(p.n));
  const games=[], byes=[];
  HISTORY.forEach((h,i)=>{
    h.games.forEach(([w,b,r])=>games.push([i,id(w),id(b),r]));
    if(h.byes&&h.byes.length) byes.push([i].concat(h.byes.map(id)));
  });
  const di={}; dates.forEach((d,i)=>di[d]=i);
  const divOf={}, awayOf={}, activeOf={}; R.forEach(p=>{ divOf[p.n]=p.d; awayOf[p.n]=!!(p.away||p.dormant); activeOf[p.n]=!!p.active });
  const players=Object.keys(P).filter(n=>P[n].n>0).map(n=>{
    const p=P[n];
    const rec={n, d:divOf[n]||"", r:Math.round(p.r), rd:Math.round(p.rd), seed:Math.round((seeds&&seeds[n])||1000),
      hist:p.hist.map(x=>[di[x.d],Math.round(x.r),Math.round(x.rd)])};
    if(awayOf[n]) rec.aw=1;
    if(activeOf[n]) rec.ac=1;
    return rec;
  }).sort((a,b)=>b.r-a.r);
  let next=null;
  if(dates.length>=3){
    const g=[]; for(let i=1;i<dates.length;i++) g.push(Math.round((new Date(dates[i])-new Date(dates[i-1]))/864e5));
    g.sort((a,b)=>a-b); const med=g[Math.floor(g.length/2)];
    const d=new Date(lastDate+"T12:00"); d.setDate(d.getDate()+med); next=d.toISOString().slice(0,10);
    let guard=0; while(built&&next<built&&guard++<12){ d.setDate(d.getDate()+med); next=d.toISOString().slice(0,10) }
  }
  return {club:"KAVA Social Chess Club", pics:[], built:built||lastDate, date:lastDate, next, divisions, dates, names, games, byes, players, archive:ARCHIVE||null};
}

function buildLadder(){
  const seeds=(typeof SEEDS!=="undefined"&&SEEDS)?Object.assign({},SEEDS):{};
  R.forEach(p=>{ if(seeds[p.n]==null&&p.r!=null) seeds[p.n]=p.r });
  const P=runRatings(HISTORY,seeds);
  if(!Object.keys(P).some(n=>P[n].n>0)) throw new Error("No games on record yet — play a night first.");
  const built=new Date().toISOString().slice(0,10);
  const D=ladderData(P,HISTORY,R,DATA.divisions,(typeof ARCHIVE!=="undefined"?ARCHIVE:null),seeds,built);
  return ladderTemplate(D);
}

/* The head is static: the club serves at one address, given by the CNAME in
   the repo root, and says one thing about itself. Nothing here is derived, so
   nothing here can differ between the two builders. */
function ladderTemplate(D){
  return `<!doctype html><html lang="en"><head><meta charset="utf-8">
<meta name="viewport" content="width=device-width,initial-scale=1">
<title>Kava Social Chess Club Ladder &mdash; Bradenton, FL</title>
<meta name="description" content="Live ratings, player profiles and full game history for the Kava Social Chess Club in Bradenton, Florida. Meets Sundays and Tuesdays, 8PM to midnight.">
<meta name="theme-color" content="#0C0D0E">
<link rel="preload" as="image" href="bg.jpg">
<meta property="og:type" content="website"><meta property="og:site_name" content="KAVA Social Chess Club">
<meta property="og:title" content="Kava Social Chess Club Ladder &mdash; Bradenton, FL"><meta property="og:description" content="Live ratings, player profiles and full game history for the Kava Social Chess Club in Bradenton, Florida. Meets Sundays and Tuesdays, 8PM to midnight.">
<meta property="og:url" content="https://ladder.kavasocialchessclub.com/"><meta property="og:image" content="https://ladder.kavasocialchessclub.com/logo.png">
<meta name="twitter:card" content="summary">
<link rel="canonical" href="https://ladder.kavasocialchessclub.com/">
<link rel="icon" href="logo.png" type="image/png"><link rel="apple-touch-icon" href="logo.png">
<link rel="preconnect" href="https://fonts.googleapis.com"><link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
<link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Archivo:wdth,wght@62..125,400..900&family=JetBrains+Mono:wght@400;700&display=swap">
<style>
:root{--void:#0C0D0E;--panel:#161719;--panel-2:#1E2023;--panel-3:#262A2E;--rule:#24282C;--rule-2:#343A40;
--cream:#FFF6E8;--ink-2:#B3ABA0;--ink-3:#8A8276;--scarlet:#FE273A;--scarlet-dim:#B01523;--scarlet-wash:#1F0F12;--btn-red:#D4152A;
--gain:#3BC79A;--gain-wash:#0F211D;--loss:#F0883E;--loss-wash:#231810;
--fd:"Archivo",system-ui,sans-serif;--fb:system-ui,-apple-system,"Segoe UI",Roboto,sans-serif;--fm:"JetBrains Mono",ui-monospace,Menlo,monospace}
*{box-sizing:border-box}
/* the hall sits behind everything, dimmed so text keeps its contrast */
html{background:var(--void) url(bg.jpg) center top/cover no-repeat fixed;scroll-behavior:smooth}
@media(max-width:900px){html{background-attachment:scroll;background-position:center top;background-size:180% auto}}
@media(prefers-reduced-motion:reduce){html{scroll-behavior:auto}*{transition:none!important;animation:none!important}}
body{margin:0;color:var(--cream);font-family:var(--fb);font-size:15px;line-height:1.5;-webkit-font-smoothing:antialiased;
background:linear-gradient(rgba(12,13,14,.8),rgba(12,13,14,.89) 32%,rgba(12,13,14,.94) 62%,rgba(12,13,14,.97))}
.w{max-width:1080px;margin:0 auto;padding:0 clamp(.95rem,3vw,2rem) 4rem}
h1,h2,h3{margin:0}button{font:inherit;color:inherit}
a{color:var(--scarlet)}
:focus-visible{outline:2px solid var(--scarlet);outline-offset:2px}
.sr{position:absolute;width:1px;height:1px;overflow:hidden;clip:rect(0 0 0 0);white-space:nowrap}
.skip{position:absolute;left:-999px;top:.5rem;background:var(--btn-red);color:#fff;padding:.7rem .9rem;border-radius:4px;z-index:50;font-weight:700}
.skip:focus{left:.5rem}
.top .w{padding-bottom:0}
.top{border-bottom:1px solid var(--rule);background:radial-gradient(130% 200% at 6% 0%,rgba(36,19,24,.8) 0%,rgba(12,13,14,.7) 60%)}
.tb{display:flex;align-items:center;gap:1rem;padding:1.4rem 0 1rem}
.tb img{width:clamp(78px,9vw,112px);height:clamp(78px,9vw,112px);border-radius:50%;flex:none;
box-shadow:0 0 46px -8px rgba(254,39,58,.75),0 0 0 1px rgba(255,246,232,.14)}
.wm{margin-right:auto;min-width:0}
.wm>b{display:block;font-family:var(--fd);font-variation-settings:"wdth" 116,"wght" 900;
font-size:clamp(1.15rem,4.2vw,2.5rem);letter-spacing:-.015em;line-height:.94;text-transform:uppercase}
.wm>b span{color:var(--scarlet)}
.wm small{display:flex;align-items:center;gap:.6rem;margin-top:.55rem;white-space:nowrap;
font-family:var(--fd);font-variation-settings:"wdth" 108,"wght" 700;font-size:.9rem;letter-spacing:.2em;
text-transform:uppercase;color:var(--ink-2);text-shadow:0 1px 8px rgba(0,0,0,.9)}
.wm small b{display:inline;font:inherit;font-variation-settings:"wdth" 108,"wght" 800;color:var(--cream);letter-spacing:.14em}
.wm small::after{content:"";flex:1;height:1px;max-width:180px;
background:linear-gradient(90deg,var(--scarlet-dim),transparent)}
.season{flex:none;text-align:right;border-left:2px solid var(--rule-2);padding-left:1rem}
.season b{display:block;font-family:var(--fd);font-variation-settings:"wdth" 112,"wght" 800;
font-size:1.15rem;line-height:1;color:var(--cream)}
.season small{display:block;font-family:var(--fm);font-size:.7rem;letter-spacing:.16em;
text-transform:uppercase;color:var(--ink-3);margin-top:.3rem}
.tools{display:flex;align-items:center;gap:.8rem;flex-wrap:wrap;padding-bottom:.9rem}
.upd{margin-left:auto;font-family:var(--fm);font-size:.75rem;letter-spacing:.08em;color:var(--ink-3);
text-transform:uppercase;line-height:1.7;text-align:right}
.upd b{color:var(--cream);font-weight:700}
.upd a{color:var(--cream);text-decoration:underline dotted}
.upd.fresh b.d{color:var(--gain)}
.howbtn{background:none;border:1px solid var(--rule-2);border-radius:20px;padding:.35rem .7rem;font-family:var(--fm);font-size:.72rem;letter-spacing:.1em;text-transform:uppercase;color:var(--cream);cursor:pointer;white-space:nowrap}
.howbtn:hover{border-color:var(--scarlet);color:var(--scarlet)}
a.howbtn{text-decoration:none;display:inline-flex;align-items:center}
.seasel{appearance:none;background:none;border:1px solid var(--rule-2);border-radius:20px;padding:.35rem 1.7rem .35rem .7rem;
font-family:var(--fm);font-size:.72rem;letter-spacing:.1em;text-transform:uppercase;color:var(--cream);cursor:pointer;white-space:nowrap;
background-image:linear-gradient(45deg,transparent 50%,var(--ink-3) 50%),linear-gradient(135deg,var(--ink-3) 50%,transparent 50%);
background-position:calc(100% - 15px) 52%,calc(100% - 10px) 52%;background-size:5px 5px;background-repeat:no-repeat}
.seasel:hover{border-color:var(--scarlet)}.seasel option{background:var(--panel);color:var(--cream);text-transform:none;letter-spacing:0}
.howbtn .sm{display:none}
@media(max-width:560px){.howbtn .lg{display:none}.howbtn .sm{display:inline}}
/* one red button per screen - the thing to tap - and the same quiet outline
   pill for everything else, in the same order on every page */
.howbtn.red{background:var(--btn-red);border-color:var(--btn-red);color:#fff;font-weight:700}
.howbtn.red:hover{background:var(--scarlet);border-color:var(--scarlet);color:#fff}
#seasonNote{margin:0 0 .9rem;padding:.6rem .8rem;border-left:3px solid var(--scarlet);background:rgba(31,15,18,.85);border-radius:4px;font-size:.84rem;line-height:1.45;color:var(--cream)}
#seasonNote:empty{display:none}
/* who won last season: one line, tap for the whole thing */
#firstNote:empty,#you:empty,#race:empty{display:none}
/* movement since last night, gap to the one above, last five results */
.mv{font-family:var(--fm);font-size:.7rem;margin-left:.3rem;font-weight:700;white-space:nowrap}
.mv.up{color:var(--gain)}.mv.dn{color:var(--loss)}.mv.nw{color:var(--ink-3);font-weight:400}
.gap{display:block;font-family:var(--fm);font-size:.7rem;color:var(--ink-3);white-space:nowrap;line-height:1.2}
.fs5{display:flex;gap:2px;justify-content:flex-end;margin:.25rem 0 0}   /* under the night, where there is room */
.fs5 i{width:7px;height:10px;border-radius:1px;background:var(--panel-3)}
.fs5 i.W{background:var(--gain)}.fs5 i.L{background:var(--loss)}.fs5 i.D{background:var(--ink-3)}
/* the row this phone calls you */
tbody tr.me{background:var(--scarlet-wash)}tbody tr.me td.nmc2{box-shadow:inset 3px 0 0 var(--scarlet)}
#you button{display:flex;align-items:center;gap:.5rem;width:100%;min-height:44px;margin:0 0 .8rem;padding:.6rem .9rem;
background:var(--scarlet-wash);border:1px solid var(--scarlet-dim);border-radius:10px;color:var(--cream);font:inherit;font-size:.9rem;text-align:left;cursor:pointer}
#you button b{font-family:var(--fm);font-size:.7rem;letter-spacing:.14em;text-transform:uppercase;color:var(--scarlet)}
#you button .chev{margin-left:auto;color:var(--ink-3);font-size:1.2rem}
/* the season prize race */
.rcs{display:grid;grid-template-columns:repeat(auto-fit,minmax(300px,1fr));gap:.9rem}
.rc h4.rch{display:flex;align-items:center;gap:.55rem;margin:0 0 .55rem;flex-wrap:nowrap}
.rch b{font-family:var(--fm);font-size:.7rem;letter-spacing:.14em;text-transform:uppercase;color:var(--ink-3);font-weight:500}
.rc h4 .rcp{margin-left:auto;display:inline-flex;align-items:center;gap:.35rem;
text-transform:none;letter-spacing:0;white-space:nowrap;
font-family:var(--fd);font-variation-settings:"wdth" 112,"wght" 800;font-size:1.3rem;line-height:1.2;
color:#EAC078;background:linear-gradient(180deg,rgba(234,192,120,.13),rgba(234,192,120,.05));
border:1px solid rgba(234,192,120,.42);border-radius:8px;padding:.1rem .55rem;
box-shadow:0 2px 14px -6px rgba(234,192,120,.5)}
.rc h4 .rcp em{font-style:normal;font-size:.9rem;line-height:1}
.rcr{list-style:none;margin:0;padding:0}
.rcr li{display:grid;grid-template-columns:1rem minmax(4rem,1fr) auto 4.2rem;align-items:center;gap:.45rem;
min-height:38px;padding:.2rem .3rem;border-radius:4px;font-size:.9rem}
.rcr li.lead{background:var(--panel-2);box-shadow:inset 2px 0 0 #EAC078}
.rcr li.lead .rt{color:#EAC078}
.rcr .pos.cup{font-size:.95rem;line-height:1}
.rcr .pos{font-family:var(--fm);font-size:.72rem;color:var(--ink-3)}
.rcr li.lead .pos{color:var(--scarlet)}
.rcr .who{display:flex;align-items:center;gap:.4rem;min-width:0}
.rcr .who .av{flex:0 0 auto}
.rcr .who b{overflow:hidden;text-overflow:ellipsis;white-space:nowrap;font-weight:400}
.rcr li.lead .who b{font-weight:700;color:var(--cream)}
.rcr .nq{font-family:var(--fm);font-size:.66rem;color:var(--ink-3);border:1px solid var(--rule-2);
border-radius:20px;padding:.05rem .4rem;white-space:nowrap}
.rcr .nq.ok{color:var(--gain);border-color:var(--gain)}
.rcr .rt{font-family:var(--fm);font-size:.82rem;font-weight:700;text-align:right;font-variant-numeric:tabular-nums;min-width:0}
.rcr .rt em{display:block;font-style:normal;font-weight:400;font-size:.64rem;color:var(--ink-3);white-space:nowrap}
.rcn{margin:0;color:var(--ink-3);font-size:.88rem}
.rc{background:var(--panel);border:1px solid var(--rule-2);border-radius:3px;padding:.8rem .9rem}
.rc h4{margin:0 0 .4rem;font-family:var(--fm);font-size:.7rem;letter-spacing:.14em;text-transform:uppercase;color:var(--ink-3);display:flex;gap:.5rem;align-items:baseline;flex-wrap:wrap}
.rc h4 i{font-style:normal;color:var(--scarlet)}
.rc p{margin:0 0 .3rem;font-size:.92rem}.rc small{display:block;color:var(--ink-3);font-size:.78rem;line-height:1.5}
@media(max-width:700px){.rcs{grid-template-columns:1fr}}
border:1px solid var(--rule-2);border-radius:8px;background:var(--panel);color:var(--cream);text-decoration:none;
font-family:var(--fm);font-size:.72rem;letter-spacing:.08em;text-transform:uppercase}
#firstNote{display:flex;align-items:center;gap:.6rem;margin:0 0 .9rem;padding:.35rem .35rem .35rem .8rem;
border-left:3px solid var(--cream);border-radius:4px;background:rgba(22,23,25,.9);font-size:.9rem;color:var(--cream)}
#firstNote span{flex:1}
#firstNote button{background:none;border:none;color:var(--ink-2);font-size:1.3rem;min-width:40px;min-height:40px;cursor:pointer}
#seasonNote a{color:var(--scarlet);font-weight:700;white-space:nowrap}
.srch{position:relative;flex:1 1 220px;max-width:340px}
.srch input{width:100%;background:var(--panel);border:1px solid var(--rule-2);border-radius:8px;color:var(--cream);font:inherit;font-size:.95rem;padding:.55rem .8rem .55rem 2.1rem}
.srch input::placeholder{color:var(--ink-3)}
.srch input:focus{border-color:var(--scarlet);outline:none}
.srch svg{position:absolute;left:.7rem;top:50%;transform:translateY(-50%);width:15px;height:15px;stroke:var(--ink-3);fill:none;stroke-width:2}
.sres{position:absolute;left:0;right:0;top:calc(100% + .3rem);background:var(--panel-2);border:1px solid var(--rule-2);border-radius:8px;z-index:40;overflow:hidden;box-shadow:0 14px 30px -10px rgba(0,0,0,.8)}
.sres button{display:flex;width:100%;gap:.6rem;align-items:baseline;background:none;border:none;border-bottom:1px solid var(--rule);padding:.55rem .8rem;text-align:left;cursor:pointer}
.sres button:last-child{border-bottom:none}
.sres button:hover,.sres button.on{background:var(--panel-3)}
.sres b{font-weight:600}.sres span{font-family:var(--fm);font-size:.7rem;color:var(--ink-3);margin-left:auto;white-space:nowrap}
.sres .no{padding:.6rem .8rem;color:var(--ink-3);font-size:.88rem}
.tabs{display:flex;flex-wrap:wrap}
/* art tabs: the wording is part of the picture */
.tabs.art{display:grid;grid-template-columns:repeat(4,minmax(0,1fr));gap:.7rem;padding:.2rem 0 1rem;
width:min(1360px,calc(100vw - 1.6rem));margin-left:50%;transform:translateX(-50%)}
.tabs.art button{display:block;position:relative;border:none;padding:0;background:none;
opacity:.62;filter:saturate(.8);transition:opacity .15s,filter .15s,transform .15s}
.tabs.art button:hover{opacity:.9;filter:none;transform:translateY(-1px)}
.tabs.art button[aria-selected=true]{opacity:1;filter:none}
.tabs.art .ta{display:block;width:100%;aspect-ratio:1000/300;border-radius:8px;
background:transparent no-repeat center/100% auto}
.tabs.art button[aria-selected=true] .ta{box-shadow:0 0 0 1px var(--scarlet-dim),0 10px 30px -14px var(--scarlet)}
.tabs.art button .lg,.tabs.art button .sm{position:absolute;width:1px;height:1px;overflow:hidden;clip:rect(0 0 0 0)}
.tabs.art button .n{display:block;margin:.4rem 0 0;font-family:var(--fm);font-size:.72rem;letter-spacing:.14em;
text-transform:uppercase;color:var(--ink-3);text-align:center}
.tabs.art button[aria-selected=true] .n{color:var(--cream)}
.tabs button{background:none;border:none;border-bottom:2px solid transparent;color:var(--ink-3);font-family:var(--fm);
font-size:.72rem;letter-spacing:.14em;text-transform:uppercase;padding:.7rem .85rem;cursor:pointer;white-space:nowrap}
.tabs button[aria-selected=true]{color:var(--cream);border-bottom-color:var(--scarlet)}
.tabs .n{color:var(--ink-3);margin-left:.4rem}
.tabs .sm{display:none}
/* last night */
.ln{margin:1.2rem 0 0;border:1px solid var(--rule-2);border-radius:6px;background:linear-gradient(160deg,rgba(27,20,23,.94),rgba(22,23,25,.94) 60%);overflow:hidden}
.ln .lh{display:flex;align-items:baseline;gap:.8rem;padding:.7rem 1rem;border-bottom:1px solid var(--rule);flex-wrap:wrap}
.ln .lh b{font-family:var(--fd);font-variation-settings:"wdth" 116,"wght" 900;font-size:1.05rem;text-transform:uppercase;letter-spacing:.02em}
.ln .lh b span{color:var(--scarlet)}
.ln .lh small{font-family:var(--fm);font-size:.7rem;letter-spacing:.1em;color:var(--ink-3);text-transform:uppercase}
.ln .lh button{margin-left:auto}
.lg{display:grid;grid-template-columns:repeat(auto-fit,minmax(150px,1fr));gap:1px;background:var(--rule);margin:0}
.lg>div{background:var(--panel);padding:.7rem .9rem;cursor:default}
.lg>div[data-n]{cursor:pointer}.lg>div[data-n]:hover{background:var(--panel-2)}
.lg dt{font-family:var(--fm);font-size:.7rem;letter-spacing:.1em;white-space:normal;text-transform:uppercase;color:var(--ink-3);margin-bottom:.25rem}
.lg dd{margin:0;font-family:var(--fd);font-variation-settings:"wdth" 110,"wght" 800;font-size:1.15rem;line-height:1.1;overflow-wrap:anywhere}
.lg dd small{display:block;font-family:var(--fm);font-weight:400;font-size:.75rem;color:var(--ink-2);margin-top:.2rem;white-space:normal}
.lg dd .u{color:var(--gain)}
.recap{display:none;border-top:1px solid var(--rule)}
.ln.open .recap{display:grid;grid-template-columns:1fr 1fr}
.recap>div{padding:.8rem 1rem;min-width:0}
.recap>div+div{border-left:1px solid var(--rule)}
.recap h4{margin:0 0 .5rem;font-family:var(--fm);font-size:.7rem;letter-spacing:.16em;text-transform:uppercase;color:var(--ink-3);font-weight:500}
.recap table{font-size:.86rem}.recap td{padding:.3rem .3rem;border-bottom:1px solid var(--rule)}
.recap tr[data-n]{cursor:pointer}.recap tr[data-n]:hover td{color:var(--scarlet)}
.recap td.n{font-family:var(--fm);font-size:.76rem;color:var(--ink-3);text-align:right}
.recap td.res{font-family:var(--fm);font-weight:700;text-align:center;color:var(--ink-3);width:2.4rem}
.recap td.win{color:var(--cream);font-weight:600}
/* podium */
.pod{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:.6rem;margin:1rem 0}
.pc{position:relative;display:block;width:100%;aspect-ratio:2000/650;border:none;padding:0;cursor:pointer;
background:transparent no-repeat center/100% 100%;container-type:inline-size;text-align:left;
border-radius:10px;overflow:hidden}
.pc.p1{background-image:url(podium/1.png)}
.pc .rt .pcb{font-style:normal;font-size:.72em;font-weight:700;letter-spacing:.12em;color:var(--scarlet);margin-right:.7em;vertical-align:.08em}
.pc.p2{background-image:url(podium/2.png)}
.pc.p3{background-image:url(podium/3.png)}
/* until the art loads, the card still stands up on its own */
.pc::before{content:"";position:absolute;inset:0;z-index:-1;border-radius:10px;
background:linear-gradient(100deg,#1A1013,var(--panel) 55%);border:1px solid var(--rule-2)}
.pc.p1::before{border-color:#B8912F}.pc.p2::before{border-color:#8C929B}.pc.p3::before{border-color:#8A5A32}
.pc .pcav{position:absolute;left:var(--cx);top:var(--cy);width:var(--cw);aspect-ratio:1;
transform:translate(-50%,-50%);border-radius:50%;overflow:hidden;background:#0C0D0E}
.pc.p1{--cx:14.64%;--cy:48.8%;--cw:17.4%}
.pc.p2{--cx:14.00%;--cy:45.6%;--cw:17.2%}
.pc.p3{--cx:14.89%;--cy:46.2%;--cw:19.4%}
.pc .pcav .av{width:100%;height:100%;border-radius:50%;font-size:7cqw}
.pc .pcw{position:absolute;left:26.5%;right:31%;top:50%;transform:translateY(-50%);min-width:0;text-align:center}
.pc .nm{font-family:var(--fd);font-variation-settings:"wdth" 112,"wght" 900;
font-size:7cqw;line-height:1;letter-spacing:-.02em;color:var(--cream);
white-space:nowrap;overflow:hidden;text-overflow:clip;text-shadow:0 2px 12px rgba(0,0,0,.85)}
.pc .rt{display:block;margin-top:1.8cqw;font-family:var(--fm);font-size:3.9cqw;font-weight:700;color:var(--cream);opacity:.95}
.pc .rt sub{font-size:.55em;font-weight:400;color:var(--ink-2);vertical-align:.15em;margin-left:.4em}
.pc:hover .nm{color:#fff}
.pc:focus-visible{outline:2px solid var(--scarlet);outline-offset:2px}
/* section heads */
.sh{display:flex;align-items:baseline;gap:.8rem;margin:2rem 0 .7rem;padding-bottom:.5rem;border-bottom:2px solid var(--rule-2);flex-wrap:wrap}
.sh h2{font-family:var(--fd);font-variation-settings:"wdth" 118,"wght" 900;font-size:clamp(1.15rem,3vw,1.6rem);text-transform:uppercase;white-space:nowrap}
.sh h2 span{color:var(--scarlet)}
.sh p{margin:0 0 0 auto;font-family:var(--fm);font-size:.6rem;letter-spacing:.11em;color:var(--ink-3);text-transform:uppercase}
p.l{max-width:66ch;color:var(--ink-2);margin:0 0 .9rem;font-size:.92rem}
.story{max-width:64ch;margin:0 0 1.5rem}
.story p{color:var(--ink-2);font-size:.95rem;line-height:1.62;margin:0 0 .75rem}
.story p.pull{margin:1.1rem 0 0;padding-left:.9rem;border-left:3px solid var(--scarlet);
color:var(--cream);font-size:1rem;line-height:1.5;
font-family:var(--fd);font-variation-settings:"wdth" 106,"wght" 600}
.box{border:1px solid var(--rule-2);border-radius:3px;overflow:hidden;background:rgba(22,23,25,.94)}
.sc{overflow-x:auto}
table{border-collapse:collapse;width:100%}
th{font-family:var(--fm);font-size:.7rem;letter-spacing:.13em;text-transform:uppercase;color:var(--ink-3);
text-align:left;padding:.55rem .6rem;background:#101113;border-bottom:1px solid var(--rule-2);white-space:nowrap;font-weight:500}
td{padding:.42rem .6rem;border-bottom:1px solid var(--rule)}
tbody tr[data-n]{cursor:pointer}tbody tr[data-n]:hover,tbody tr[data-n]:focus-visible{background:var(--panel-2);outline:none}
tbody tr[data-n]:focus-visible td.nmc2{box-shadow:inset 3px 0 0 var(--scarlet)}
th.r,td.r{text-align:right}
td.k{font-family:var(--fm);font-size:1rem;font-weight:700;color:var(--ink-2);width:1px;padding-left:1rem;position:relative}
td.k::before{content:"";position:absolute;left:0;top:0;bottom:0;width:3px;background:transparent}
tr.one td.k{color:var(--scarlet)}tr.one td.k::before{background:var(--scarlet)}
tr.one td{background:linear-gradient(90deg,var(--scarlet-wash),transparent 55%)}
.nmc{font-weight:600;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;max-width:14rem;display:inline-block;vertical-align:middle}
.sml{display:none;font-family:var(--fm);font-size:.7rem;letter-spacing:.06em}
tr[data-n]:hover .nmc{color:var(--scarlet)}
td .chev{display:none;color:var(--ink-3);margin-left:.3rem}
.rat{font-family:var(--fm);font-size:1.05rem;font-weight:700}
.rdv{font-family:var(--fm);font-size:.72rem;color:var(--ink-3);display:inline;margin-left:.3rem}
.dl{font-family:var(--fm);font-weight:700;white-space:nowrap;font-size:1rem}
.dl.u{color:var(--gain)}.dl.d{color:var(--loss)}.dl.f{color:var(--ink-3);font-weight:400;font-size:.8rem}
.wdl{font-family:var(--fm);font-size:.76rem;color:var(--ink-2);white-space:nowrap}
.wdl i{color:var(--ink-3);font-style:normal}
.spk{display:block;width:60px;height:18px}
tr.pv td{background:#131416}
tr.pv td.k{color:var(--rule-2)}
.sortbar{display:flex;align-items:center;gap:.5rem;margin:0 0 .55rem;flex-wrap:wrap}
.sorts{display:flex;gap:.4rem;flex-wrap:wrap}
/* on phones the bar scrolls sideways; the fade says there is more */
.sortbar.more{-webkit-mask-image:linear-gradient(90deg,#000 calc(100% - 36px),transparent);mask-image:linear-gradient(90deg,#000 calc(100% - 36px),transparent)}
.sortbar.more.end{-webkit-mask-image:none;mask-image:none}
.sorts button{background:var(--panel);border:1px solid var(--rule-2);border-radius:20px;padding:.45rem .85rem;
font-family:var(--fm);font-size:.72rem;letter-spacing:.07em;text-transform:uppercase;color:var(--ink-2);
cursor:pointer;white-space:nowrap;scroll-snap-align:start}
.sorts button:hover{border-color:var(--ink-3);color:var(--cream)}
.sorts button[aria-pressed=true]{background:var(--scarlet-wash);border-color:var(--scarlet);color:var(--scarlet);font-weight:700}
.funwrap{position:relative}
.sortbtn{display:inline-flex;align-items:center;gap:.5rem;background:var(--panel);border:1px dashed var(--rule-2);
border-radius:20px;padding:.45rem .85rem;cursor:pointer;white-space:nowrap;
font-family:var(--fm);font-size:.7rem;letter-spacing:.07em;text-transform:uppercase;color:var(--ink-2)}
.sortbtn[aria-pressed=true]{background:var(--scarlet-wash);border-style:solid;border-color:var(--scarlet);color:var(--scarlet);font-weight:700}
.sortbtn:hover,.sortbtn[aria-expanded=true]{border-color:var(--scarlet)}
.sortbtn b{font-weight:inherit}
.sortbtn .caret{font-size:.7rem;opacity:.7}
.sortmenu{position:absolute;top:calc(100% + .45rem);right:0;z-index:45;width:min(430px,94vw);
background:var(--panel-2);border:1px solid var(--rule-2);border-radius:12px;padding:.35rem;
box-shadow:0 20px 44px -16px rgba(0,0,0,.9);max-height:min(70vh,520px);overflow:auto}
.sortmenu h4{margin:.55rem .6rem .25rem;font-family:var(--fm);font-size:.7rem;letter-spacing:.18em;
text-transform:uppercase;color:var(--ink-3);font-weight:500}
.sortmenu h4+button{margin-top:0}
.sortmenu button{display:grid;grid-template-columns:1.4rem minmax(0,1fr);gap:.6rem;align-items:start;width:100%;
text-align:left;background:none;border:none;border-radius:9px;padding:.5rem .6rem;cursor:pointer}
.sortmenu button:hover,.sortmenu button:focus-visible{background:var(--panel-3);outline:none}
.sortmenu button[aria-checked=true]{background:var(--scarlet-wash);box-shadow:inset 0 0 0 1px var(--scarlet-dim)}
.sortmenu button[aria-checked=true] b{color:var(--scarlet)}
.sortmenu .ic{font-size:.95rem;line-height:1.3}
.sortmenu b{display:block;font-weight:600;font-size:.92rem}
.sortmenu small{display:block;color:var(--ink-2);font-size:.78rem;line-height:1.4;margin-top:.1rem}
.rule-note{flex:1 1 16rem;min-width:0;font-family:var(--fm);font-size:.75rem;color:var(--ink-3);letter-spacing:.04em;margin:0;line-height:1.5}
.showaway{width:100%;margin-top:.7rem;background:none;border:1px dashed var(--rule-2);border-radius:8px;
padding:.7rem;color:var(--ink-3);font-family:var(--fm);font-size:.7rem;letter-spacing:.1em;
text-transform:uppercase;cursor:pointer}
.showaway:hover{border-color:var(--scarlet);color:var(--scarlet)}
#awayBox{margin-top:.5rem}
.gh{padding:.5rem .7rem .5rem 1rem;background:#101113;border-top:1px solid var(--rule-2);border-bottom:1px solid var(--rule);
font-family:var(--fm);font-size:.72rem;letter-spacing:.13em;text-transform:uppercase;color:var(--ink-3)}
.gh small{text-transform:none;letter-spacing:0;font-size:.7rem;color:var(--ink-3);margin-left:.6rem}
/* crosstable */
.xt{overflow:auto;border:1px solid var(--rule-2);border-radius:4px;background:var(--panel);max-height:80vh}
.xt table{width:auto;border-collapse:separate;border-spacing:0}
.xt th,.xt td{border-right:1px solid var(--rule);border-bottom:1px solid var(--rule)}
.xt thead th{position:sticky;top:0;z-index:3;background:#0F1012;height:132px;vertical-align:bottom;padding:0 0 .5rem}
.xt thead th.c{left:0;z-index:5;min-width:216px;text-align:left;vertical-align:bottom;padding:0 .8rem .6rem;
font-family:var(--fm);font-size:.7rem;letter-spacing:.13em;text-transform:uppercase;color:var(--ink-3);line-height:1.5}
.xt .vt{writing-mode:vertical-rl;transform:rotate(180deg);font-family:var(--fb);font-size:.8rem;font-weight:600;
color:var(--ink-2);white-space:nowrap;padding:.4rem .1rem;max-height:116px;overflow:hidden}
.xt .vt b{color:var(--ink-3);font-family:var(--fm);font-size:.7rem;font-weight:400;margin-bottom:.35rem}
.xt tbody th{position:sticky;left:0;z-index:2;background:var(--panel);text-align:left;padding:.35rem .8rem;
white-space:nowrap;min-width:216px;border-right:2px solid var(--rule-2);cursor:pointer}
.xt tbody th .rn{font-family:var(--fm);font-size:.72rem;color:var(--ink-3);display:inline-block;width:1.6rem}
.xt tbody th .nm2{font-weight:600;font-size:.9rem}
.xt tbody th .r2{font-family:var(--fm);font-size:.68rem;color:var(--ink-3);float:right;margin-left:.9rem}
.xt tbody tr:hover th{background:var(--panel-2)}
.xt tbody tr:hover th .nm2{color:var(--scarlet)}
.xt td{width:54px;min-width:54px;height:42px;text-align:center;font-family:var(--fm);
font-size:.86rem;font-weight:700;color:var(--ink-3);cursor:pointer}
.xt td.self{background:repeating-linear-gradient(45deg,#191B1E,#191B1E 5px,#141619 5px,#141619 10px);cursor:default}
.xt td.none{color:#3A4046}
.w1{background:#132520;color:#4FBE96}
.w2{background:#153328;color:#5CD0A4}
.w3{background:#18452F;color:#72E2B6}
.w4{background:#1B5A3A;color:#93F3CC}
.l1{background:#281B12;color:#D0803F}
.l2{background:#33200F;color:#E0904A}
.l3{background:#43290F;color:#F0A25C}
.l4{background:#573510;color:#FFBA78}
.lev{background:var(--panel-2);color:var(--ink-2)}
.xt tbody tr:hover td{box-shadow:inset 0 0 0 1px rgba(255,246,232,.12)}
.key{display:flex;gap:1rem;flex-wrap:wrap;margin-top:.6rem;font-family:var(--fm);font-size:.7rem;color:var(--ink-3)}
.key i{display:inline-block;width:18px;height:10px;vertical-align:-.05em;margin-right:.3rem;border-radius:2px}
.xlist{display:none}
.xsel{display:flex;gap:.6rem;align-items:center;margin-bottom:.8rem}
.xrow{display:grid;grid-template-columns:1fr auto auto;gap:.8rem;align-items:center;padding:.5rem .8rem;border-bottom:1px solid var(--rule);cursor:pointer}
.xrow:hover{background:var(--panel-2)}
.xrow b{font-weight:600}
.xrow .net{font-family:var(--fm);font-weight:700;padding:.2rem .5rem;border-radius:4px;min-width:3rem;text-align:center}
.xrow .rc{font-family:var(--fm);font-size:.72rem;color:var(--ink-3);min-width:3.6rem;text-align:right}
.xbtn{width:100%;background:none;border:1px solid var(--rule-2);border-radius:8px;padding:.85rem;color:var(--cream);font-weight:700;font-family:var(--fm);font-size:.75rem;letter-spacing:.1em;text-transform:uppercase;cursor:pointer;margin-bottom:.8rem}
.xbtn:hover{border-color:var(--scarlet);color:var(--scarlet)}
/* avatars: photos/<slug>.jpg if it exists, else the initial */
.av{display:inline-grid;place-items:center;border-radius:50%;background:var(--panel-3);color:var(--ink-2);font-family:var(--fd);font-variation-settings:"wdth" 110,"wght" 800;overflow:hidden;position:relative;flex:none;vertical-align:middle;line-height:1}
.av img{position:absolute;inset:0;width:100%;height:100%;object-fit:cover;opacity:0}
.av.has img{opacity:1}
.av.s{width:28px;height:28px;font-size:.72rem;margin-right:.55rem}
.av.m{width:46px;height:46px;font-size:1.05rem;margin:0 auto .35rem}
.av.l{width:104px;height:104px;font-size:2.4rem;border:2px solid var(--rule-2);box-shadow:0 0 30px -10px rgba(254,39,58,.5)}
.ph2row{display:flex;gap:1.1rem 1.4rem;align-items:center;flex-wrap:wrap}
.pcol{flex:1 1 16rem;min-width:0}
.pc{display:flex;gap:.8rem;align-items:center}.pc .av.m{margin:0}.pc>div{min-width:0}
/* profile */
.back{background:none;border:1px solid var(--rule-2);border-radius:20px;cursor:pointer;min-height:40px;padding:.5rem 1rem;font-family:var(--fm);font-size:.7rem;letter-spacing:.14em;text-transform:uppercase;color:var(--cream);margin:.9rem 0 1.5rem}
.back:hover{border-color:var(--scarlet);color:var(--scarlet)}
.back:hover{color:var(--scarlet)}
.card{background:rgba(22,23,25,.94);border:1px solid var(--rule-2);border-radius:3px;padding:1rem;min-width:0}
.card h3{font-family:var(--fm);font-size:.72rem;letter-spacing:.16em;text-transform:uppercase;color:var(--ink-3);font-weight:500;margin-bottom:.55rem}
.bh{display:inline-block;margin:.6rem 0 0;background:none;border:none;padding:.35rem 0;cursor:pointer;
font-family:var(--fm);font-size:.7rem;letter-spacing:.1em;color:var(--scarlet);text-decoration:underline dotted}
.bh:hover{color:#ff4455}
.bhx{margin:.55rem 0 0;padding:.6rem .7rem;border-left:2px solid var(--scarlet-dim);background:rgba(254,39,58,.06);
border-radius:0 6px 6px 0;font-size:.84rem;line-height:1.5;color:var(--ink-2)}
.cap{margin:.6rem 0 0;font-family:var(--fm);font-size:.75rem;color:var(--ink-3);line-height:1.6}
.hid{display:none!important}
body.sub .tools,body.sub #seasonNote,body.sub #firstNote,body.sub #tabs{display:none}
body.sub .top{padding-bottom:0}
.pnick{display:inline-flex;align-items:center;gap:.5rem;min-height:40px;background:var(--scarlet-wash);
border:1px solid var(--scarlet-dim);border-radius:100px;padding:.45rem .7rem .45rem .8rem;
font-family:var(--fm);font-size:.72rem;letter-spacing:.18em;text-transform:uppercase;
color:var(--scarlet);margin:.7rem 0 0;position:relative;cursor:pointer;outline:none}
.pnick .ni{font-size:1rem;line-height:1}
.pnick .q{display:inline-grid;place-items:center;width:22px;height:22px;border-radius:50%;
border:1px solid var(--scarlet-dim);font-size:.7rem;margin-left:.2rem;opacity:.85;letter-spacing:0}
.pnick .tip{position:absolute;top:calc(100% + .5rem);left:0;z-index:20;width:max-content;max-width:min(300px,86vw);
background:var(--panel-2);border:1px solid var(--scarlet-dim);border-radius:8px;padding:.6rem .75rem;
font-family:var(--fb);font-size:.86rem;letter-spacing:0;text-transform:none;color:var(--cream);
line-height:1.45;box-shadow:0 10px 30px -10px rgba(0,0,0,.8);opacity:0;visibility:hidden;transition:opacity .12s}
.pnick:hover .tip,.pnick:focus-visible .tip,.pnick.open .tip{opacity:1;visibility:visible}
.pnick .tip b{color:var(--scarlet);display:block;font-family:var(--fm);font-size:.7rem;
letter-spacing:.14em;text-transform:uppercase;margin-bottom:.25rem}
.phead2{padding-bottom:.8rem;border-bottom:2px solid var(--rule-2);margin-bottom:.8rem}
.phead2 h1{font-family:var(--fd);font-variation-settings:"wdth" 118,"wght" 900;
font-size:clamp(2rem,6.5vw,3.4rem);letter-spacing:-.035em;line-height:.95;margin-bottom:.45rem;overflow-wrap:normal;word-break:keep-all}
.psub{font-family:var(--fm);font-size:.72rem;letter-spacing:.14em;text-transform:uppercase;color:var(--ink-3);display:flex;gap:.7rem;flex-wrap:wrap;align-items:center}
.pill{display:inline-block;border:1px solid var(--rule-2);border-radius:20px;padding:.15rem .55rem;font-size:.7rem;color:var(--ink-2);letter-spacing:.1em}
.pill.set{border-color:var(--loss);color:var(--loss)}
.pact{display:flex;gap:.45rem;flex-wrap:wrap;margin-top:.6rem;align-items:center}
.cmpbtn{background:var(--btn-red);border:none;border-radius:20px;min-height:40px;padding:.5rem .95rem;color:#fff;font-weight:700;font-size:.85rem;cursor:pointer}
.cmpbtn:hover{background:var(--scarlet)}
.chip{background:var(--panel);border:1px solid var(--rule-2);border-radius:20px;padding:.4rem .75rem;font-size:.8rem;color:var(--ink-2);cursor:pointer}
.chip:hover{border-color:var(--scarlet);color:var(--scarlet)}
.chip small{font-family:var(--fm);font-size:.7rem;color:var(--ink-3);letter-spacing:.08em;text-transform:uppercase;margin-right:.35rem}
.kpis{display:grid;grid-template-columns:repeat(5,minmax(0,1fr));gap:1px;background:var(--rule);
border:1px solid var(--rule-2);border-radius:4px;overflow:hidden;margin:0 0 1.1rem}
.kpis>div{background:rgba(22,23,25,.94);padding:.65rem .8rem;min-width:0}
.kpis dt{font-family:var(--fm);font-size:.7rem;letter-spacing:.16em;text-transform:uppercase;color:var(--ink-3);margin-bottom:.3rem}
.kpis dd{margin:0;font-family:var(--fm);font-size:1.45rem;font-weight:700;line-height:1}
.kpis dd small{display:block;font-size:.52em;font-weight:400;color:var(--ink-3);margin-top:.35rem;letter-spacing:.04em}
.facts{display:grid;grid-template-columns:repeat(5,minmax(0,1fr));gap:.5rem;margin-bottom:.7rem}
.factsH{margin:.2rem 0 .5rem;font-family:var(--fm);font-size:.72rem;letter-spacing:.16em;text-transform:uppercase;color:var(--ink-3);font-weight:500}
.fact{background:linear-gradient(160deg,var(--panel-2),var(--panel) 70%);border:1px solid var(--rule-2);
border-radius:4px;padding:.8rem .85rem;position:relative;overflow:hidden;min-width:0}
.fact{display:flex;align-items:center;gap:.7rem}
.fact .ic{font-size:1.3rem;line-height:1;flex:none}
.fact .ft{min-width:0}
.wb2{display:grid;grid-template-columns:1fr 1fr;gap:.9rem}
.wb2>div{margin-bottom:.3rem!important}
.fact b{display:block;font-family:var(--fd);font-variation-settings:"wdth" 110,"wght" 800;
font-size:1.3rem;line-height:1.05;margin-bottom:.2rem;overflow-wrap:anywhere}
.fact span{font-size:.8rem;color:var(--ink-2);line-height:1.4;display:block}
.gwrap{display:grid;grid-template-columns:repeat(auto-fit,minmax(280px,1fr));gap:.6rem;margin-bottom:.6rem;align-items:stretch}
.gwide{grid-column:1/-1}
.strip{display:flex;gap:3px;flex-wrap:wrap}
.strip i{width:20px;height:26px;border-radius:2px;display:grid;place-items:center;font-family:var(--fm);
font-size:.7rem;font-weight:700;color:#0C0D0E}
.strip i.W{background:var(--gain)}.strip i.L{background:var(--loss)}
.strip i.D{background:var(--rule-2);color:var(--ink-2)}
.att{display:flex;gap:3px;flex-wrap:wrap}
.att i{width:13px;height:22px;border-radius:2px;background:var(--rule)}
.att i.on{background:var(--scarlet)}
.bandrow{display:grid;grid-template-columns:6.6rem 1fr 3.4rem;gap:.6rem;align-items:center;margin-bottom:.45rem}
.bandrow .lb{font-family:var(--fm);font-size:.7rem;color:var(--ink-3);text-transform:uppercase;letter-spacing:.06em}
.bar{height:20px;background:var(--panel-3);border-radius:2px;overflow:hidden;display:flex}
.bar i{display:block;height:100%}
.bar i.bw{background:var(--gain)}.bar i.bd{background:var(--rule-2)}.bar i.bl{background:var(--loss)}
.bandrow .vv{font-family:var(--fm);font-size:.74rem;text-align:right;color:var(--ink-2)}
.opp{display:grid;grid-template-columns:minmax(0,1fr) 4.3rem 3.2rem 2.3rem;gap:.55rem;align-items:center;
min-height:40px;padding:.3rem .15rem;border-bottom:1px solid var(--rule);font-size:.86rem;cursor:pointer}
.opp:last-child{border-bottom:none}
.opp:hover .on,.opp:focus-visible .on{color:var(--scarlet)}
.opp .on{overflow:hidden;text-overflow:ellipsis;white-space:nowrap}
.opp .on em{font-style:normal;font-family:var(--fm);font-size:.64rem;letter-spacing:.1em;
text-transform:uppercase;color:var(--ink-3);margin-left:.35rem}
.opp .ow{font-family:var(--fm);font-size:.76rem;color:var(--ink-2);text-align:right;font-variant-numeric:tabular-nums}
.opp .ow i{font-style:normal;color:var(--ink-3)}
.opp .ob{height:14px;position:relative;background:var(--panel-3);border-radius:2px}
.opp .ob i{position:absolute;top:0;bottom:0;display:block}
.opp .ob i.p{background:var(--gain);left:50%}
.opp .ob i.m{background:var(--loss);right:50%}
.opp .ob .mid{position:absolute;left:50%;top:0;bottom:0;width:1px;background:var(--rule-2)}
.opp .ov{font-family:var(--fm);font-size:.76rem;text-align:right;font-weight:700;font-variant-numeric:tabular-nums}
.riv{display:grid;grid-template-columns:7rem 1fr 2.6rem;gap:.6rem;align-items:center;min-height:40px;margin-bottom:.2rem;font-size:.84rem}
.riv:hover span:first-child{color:var(--scarlet)}
.riv .rb{height:18px;position:relative;background:var(--panel-3);border-radius:2px}
.riv .rb i{position:absolute;top:0;bottom:0;display:block}
.riv .rb i.p{background:var(--gain);left:50%}
.riv .rb i.m{background:var(--loss);right:50%}
.riv .rb .mid{position:absolute;left:50%;top:0;bottom:0;width:1px;background:var(--rule-2)}
.riv .rv{font-family:var(--fm);font-size:.76rem;text-align:right;font-weight:700}
.rg{width:100%;font-size:.86rem}.rg td{padding:.6rem .3rem;border-bottom:1px solid var(--rule);white-space:nowrap}
.rg td.d{font-family:var(--fm);font-size:.75rem;color:var(--ink-3)}
.rg td.o{font-weight:600;cursor:pointer;max-width:10rem;overflow:hidden;text-overflow:ellipsis}.rg td.o:hover{color:var(--scarlet)}
.card .rg-wrap{overflow-x:auto}
.rg .cc{display:inline-block;width:10px;height:14px;border-radius:2px;vertical-align:-2px;margin-right:.35rem}
.rg .cc.cw{background:var(--cream)}.rg .cc.cb{background:#0C0D0E;border:1px solid var(--rule-2)}
.rg td.rs{font-family:var(--fm);font-weight:700;text-align:center;width:2rem}
.rg td.rs.W{color:var(--gain)}.rg td.rs.L{color:var(--loss)}.rg td.rs.D{color:var(--ink-2)}
.rg td.dl2{font-family:var(--fm);font-size:.74rem;text-align:right}
.ptro{margin-left:auto;padding-left:1.4rem;border-left:1px solid var(--rule-2);flex:0 0 auto}
.ptro .tset{display:flex;gap:.9rem;justify-content:flex-end}
.ptro .cap2{margin:.55rem 0 0;font-family:var(--fm);font-size:.66rem;letter-spacing:.08em;text-transform:uppercase;color:var(--ink-3);text-align:right}
.tprev{display:flex;flex-direction:column;gap:.12rem;margin:.4rem 0 0 auto;width:max-content}
.tprev .tp{display:flex;align-items:baseline;justify-content:space-between;gap:1.1rem;white-space:nowrap;
font-family:var(--fm);font-size:.68rem;letter-spacing:.06em;text-transform:uppercase;color:var(--ink-3)}
.tprev .tp b{font-weight:400;color:var(--ink-2)}
.tprev .tp i{font-style:normal;font-variant-numeric:tabular-nums;text-align:right}
.ptro .it{text-align:center;min-width:72px;position:relative}
.ptro .it.z{opacity:.22;filter:saturate(.25)}
.ptro .it:not(.z)::before{content:"";position:absolute;left:50%;top:6%;width:118%;height:78%;
transform:translateX(-50%);border-radius:50%;pointer-events:none;
background:radial-gradient(closest-side,rgba(254,39,58,.22),transparent 72%)}
.ptro .pic{position:relative;display:block;width:72px;height:72px;margin:0 auto .2rem;
background-size:contain;background-repeat:no-repeat;background-position:center;
animation:tpop .5s cubic-bezier(.2,1.5,.4,1) both}
.ptro .pic.t1{animation-delay:.07s}
.ptro .pic.t2{animation-delay:.14s}
.ptro .pic.t3{animation-delay:.21s}
@keyframes tpop{from{opacity:0;transform:scale(.82) translateY(8px)}to{opacity:1;transform:none}}
.ptro .it:not(.z) .pic.t1{filter:drop-shadow(0 8px 16px rgba(240,180,80,.5))}
.ptro .it:not(.z) .pic.t2{filter:drop-shadow(0 8px 16px rgba(215,222,235,.4))}
.ptro .it:not(.z) .pic.t3{filter:drop-shadow(0 8px 16px rgba(205,120,55,.45))}
.ptro .it:not(.z) .pic.ts{filter:drop-shadow(0 8px 16px rgba(72,118,232,.55))}
/* the season title is a different honour, so it carries a different light */
.ptro .it.crown:not(.z)::before{background:radial-gradient(closest-side,rgba(72,118,232,.26),transparent 72%)}
.ptro .it.crown .lb{color:#8FB0F5}
.tsep{flex:0 0 1px;align-self:stretch;background:var(--rule-2);margin:.5rem .25rem 1.5rem}
.ptro .n{display:block;font-family:var(--fd);font-variation-settings:"wdth" 116,"wght" 900;
font-size:1.5rem;line-height:1;color:var(--cream);text-shadow:0 2px 10px rgba(0,0,0,.6)}
.ptro .it:not(.z) .n{color:#FFF}
.ptro .lb{display:block;font-family:var(--fm);font-size:.7rem;letter-spacing:.18em;
text-transform:uppercase;color:var(--ink-3);margin-top:.2rem}
.achhead{display:flex;align-items:baseline;gap:.7rem;flex-wrap:wrap;margin-bottom:.7rem}
.achhead b{font-family:var(--fd);font-variation-settings:"wdth" 110,"wght" 800;font-size:1.1rem}
.achhead .bar{flex:1 1 120px;height:6px;border-radius:3px;background:var(--panel-3);overflow:hidden;min-width:90px}
.achhead .bar i{display:block;height:100%;background:linear-gradient(90deg,var(--scarlet-dim),var(--scarlet))}
.achhead small{font-family:var(--fm);font-size:.72rem;letter-spacing:.12em;text-transform:uppercase;color:var(--ink-3)}
.achs{display:grid;grid-template-columns:repeat(auto-fill,minmax(148px,1fr));gap:.5rem}
.ach{position:relative;display:flex;gap:.55rem;align-items:flex-start;padding:.55rem .6rem;border-radius:8px;
border:1px solid var(--rule);background:rgba(30,32,35,.6)}
.feed{margin:0 0 .9rem;padding:.7rem .8rem;border:1px solid var(--rule-2);border-radius:10px;
background:linear-gradient(150deg,rgba(254,39,58,.07),rgba(30,32,35,.6) 70%)}
.feed>b{display:block;font-family:var(--fm);font-size:.7rem;letter-spacing:.16em;
text-transform:uppercase;color:var(--scarlet);margin-bottom:.45rem}
.fd{display:flex;flex-wrap:wrap;gap:.35rem;align-items:center;margin-top:.35rem}
.fd small{font-family:var(--fm);font-size:.7rem;color:var(--ink-3);min-width:3.6rem}
.fa{font-size:.78rem;color:var(--ink-2);background:var(--panel-2);border:1px solid var(--rule);
border-radius:999px;padding:.18rem .5rem}
.ach.hunt{border-style:dashed;background:linear-gradient(150deg,rgba(59,199,154,.1),rgba(30,32,35,.7) 65%)}
.ach.hunt.got{border-color:var(--gain)}
.ach.hunt .pgb{margin-top:.35rem}
.ach.hunt .pgb i{background:var(--gain)}
.ach.got{border-color:var(--scarlet-dim);background:linear-gradient(150deg,rgba(254,39,58,.12),rgba(30,32,35,.7) 65%)}
.ach .ic{flex:none;width:30px;height:30px;display:grid;place-items:center;font-size:1.05rem;line-height:1;
border-radius:50%;background:rgba(12,13,14,.6);background-size:contain;background-repeat:no-repeat;background-position:center}
.ach.img .ic{font-size:0;background-color:transparent}
.ach:not(.got){opacity:.55}
.ach:not(.got) .ic{filter:grayscale(1)}
.ach .tx{min-width:0}
.ach{cursor:pointer}.ach.open{outline:2px solid var(--scarlet);outline-offset:1px}
.achinfo{margin:.5rem 0 .2rem;padding:.7rem .85rem;background:var(--panel-2);border-left:3px solid var(--scarlet);border-radius:6px}
.achinfo b{display:block;font-size:.95rem;margin-bottom:.2rem}
.achinfo span{display:block;color:var(--ink-2);font-size:.88rem;line-height:1.45}
.achinfo em{display:block;font-style:normal;font-family:var(--fm);font-size:.72rem;letter-spacing:.1em;text-transform:uppercase;color:var(--ink-3);margin-top:.4rem}
.achinfo em.got{color:var(--gain)}
.ach .nm2{display:block;font-weight:600;font-size:.82rem;line-height:1.2}
.ach.got .nm2{color:var(--cream)}
.ach .hw{display:block;font-size:.72rem;color:var(--ink-2);line-height:1.35;margin-top:.15rem}
.ach .pg{display:block;margin-top:.3rem;font-family:var(--fm);font-size:.6rem;color:var(--ink-3)}
.ach .pgb{display:block;height:3px;border-radius:2px;background:var(--panel-3);margin-top:.25rem;overflow:hidden}
.ach .pgb i{display:block;height:100%;background:var(--ink-3)}
.pmore{display:none}
.achmore{margin-top:.6rem;width:100%;min-height:42px;background:none;border:1px dashed var(--rule-2);border-radius:8px;padding:.6rem;
color:var(--ink-3);font-family:var(--fm);font-size:.72rem;letter-spacing:.1em;text-transform:uppercase;cursor:pointer}
.achmore:hover{border-color:var(--scarlet);color:var(--scarlet)}
.cab{display:grid;grid-template-columns:repeat(3,1fr);gap:.6rem;text-align:center}
.cab .it{padding:.4rem .2rem .5rem;border-radius:8px;background:radial-gradient(120% 90% at 50% 10%,rgba(254,39,58,.08),transparent 70%)}
.cab .it.z{opacity:.3}
.cab .pic{display:block;width:100%;max-width:96px;aspect-ratio:1;margin:0 auto .35rem;
background-size:contain;background-repeat:no-repeat;background-position:center}
.cab .n{display:block;font-family:var(--fd);font-variation-settings:"wdth" 112,"wght" 900;
font-size:1.5rem;line-height:1;color:var(--cream)}
.cab .lb{display:block;font-family:var(--fm);font-size:.7rem;letter-spacing:.22em;text-transform:uppercase;
color:var(--ink-3);margin-top:.35rem}
.cab .lb i{font-style:normal;color:var(--scarlet-dim);margin:0 .25rem}
.ts{background-image:url(trophies/season.png)}
.t1{background-image:url(trophies/1.png)}
.t2{background-image:url(trophies/2.png)}
.t3{background-image:url(trophies/3.png)}
.trow{display:inline-flex;align-items:center;gap:.1rem;font-family:var(--fm);font-weight:700;font-size:.82rem}
.trow i{width:16px;height:16px;display:inline-block;background-size:contain;background-repeat:no-repeat;
background-position:center;margin-left:.5rem;vertical-align:-3px}
.trow i:first-child{margin-left:0}
.trow s{text-decoration:none;color:var(--ink-3);font-weight:400}
.tl{list-style:none;margin:0;padding:0 0 0 .2rem;border-left:2px solid var(--rule-2)}
.tl li{position:relative;padding:0 0 .7rem 1rem;font-size:.86rem}
.tl li::before{content:"";position:absolute;left:-7px;top:.35rem;width:10px;height:10px;border-radius:50%;background:var(--scarlet);border:2px solid var(--void)}
.tl li small{display:block;font-family:var(--fm);font-size:.6rem;color:var(--ink-3);letter-spacing:.06em}
.tl li b{font-weight:600}
/* compare */
.cmpsel{display:flex;align-items:center;gap:.7rem;flex-wrap:wrap;margin-bottom:1rem}
.cmpsel label{font-family:var(--fm);font-size:.7rem;letter-spacing:.14em;text-transform:uppercase;color:var(--ink-3)}
.scope{margin:.9rem 0 .7rem;gap:.6rem .8rem}
.scope .sn{font-family:var(--fm);font-size:.7rem;color:var(--ink-3)}
.cmpsel select,.xsel select{appearance:none;background:var(--panel-2);color:var(--cream);border:1px solid var(--rule-2);
border-radius:8px;padding:.55rem 2.2rem .55rem .8rem;font-family:var(--fb);font-size:.92rem;cursor:pointer;flex:1;min-width:180px;
background-image:linear-gradient(45deg,transparent 50%,var(--ink-3) 50%),linear-gradient(135deg,var(--ink-3) 50%,transparent 50%);
background-position:calc(100% - 17px) 52%,calc(100% - 12px) 52%;background-size:5px 5px;background-repeat:no-repeat}
.cmpsel select:hover,.xsel select:hover{border-color:var(--scarlet)}
.vsbar{display:grid;grid-template-columns:1fr auto 1fr;gap:1rem;align-items:center;
background:linear-gradient(160deg,var(--panel-2),var(--panel) 70%);border:1px solid var(--rule-2);
border-radius:8px;padding:1rem;margin-bottom:1.1rem}
.vsbar .side{min-width:0;text-align:center}
.vsbar .side b{display:block;font-family:var(--fd);font-variation-settings:"wdth" 112,"wght" 800;
font-size:1.15rem;line-height:1.1;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}
.vsbar .side span{font-family:var(--fm);font-size:.68rem;color:var(--ink-3)}
.vsbar .side em{display:block;font-style:normal;font-family:var(--fm);font-size:.7rem;letter-spacing:.16em;
text-transform:uppercase;color:var(--scarlet);margin-top:.25rem}
.vsbar .mid{text-align:center}
.vsbar .mid .sc2{font-family:var(--fm);font-size:2rem;font-weight:700;line-height:1;white-space:nowrap}
.vsbar .mid em{display:block;font-style:normal;font-family:var(--fm);font-size:.5rem;letter-spacing:.2em;
text-transform:uppercase;color:var(--ink-3);margin-bottom:.35rem}
.cgrp{font-family:var(--fm);font-size:.7rem;letter-spacing:.18em;text-transform:uppercase;color:var(--scarlet);margin:.9rem 0 .5rem;padding-bottom:.25rem;border-bottom:1px solid var(--rule)}
.cmprow{margin-bottom:.75rem}
.cmprow .lab{text-align:center;font-family:var(--fm);font-size:.7rem;letter-spacing:.16em;
text-transform:uppercase;color:var(--ink-3);margin-bottom:.3rem}
.cmprow .line{display:grid;grid-template-columns:3.4rem 1fr 3.4rem;gap:.6rem;align-items:center}
.cmprow .va,.cmprow .vb{font-family:var(--fm);font-size:.88rem;font-weight:700;color:var(--ink-2)}
.cmprow .va{text-align:right}
.cmprow .va.win,.cmprow .vb.win{color:var(--gain)}
.cmpbar{display:flex;height:9px;border-radius:5px;overflow:hidden;background:var(--panel-3)}
.cmpbar i{display:block;height:100%}
.cmpbar i.a{background:var(--rule-2)}.cmpbar i.b{background:var(--rule-2)}
.cmpbar i.a.win{background:var(--gain)}.cmpbar i.b.win{background:var(--gain)}
/* modal */
.modal{position:fixed;inset:0;background:rgba(0,0,0,.72);display:none;align-items:flex-start;justify-content:center;z-index:60;padding:4vh 1rem;overflow:auto}
.modal.open{display:flex}
.mbox{background:var(--panel);border:1px solid var(--rule-2);border-radius:10px;max-width:560px;width:100%;padding:1.2rem 1.3rem 1.4rem;position:relative}
.mbox h2{font-family:var(--fd);font-variation-settings:"wdth" 116,"wght" 900;font-size:1.3rem;text-transform:uppercase;margin-bottom:.8rem}
.mbox h2 span{color:var(--scarlet)}
.mbox .x{position:absolute;right:.7rem;top:.7rem;background:none;border:1px solid var(--rule-2);border-radius:50%;width:32px;height:32px;cursor:pointer;color:var(--ink-2)}
.faq{margin:0;padding:0 0 0 1.1rem}.faq li{margin:.55rem 0;color:var(--cream);font-size:.95rem;line-height:1.45}.faq li b{color:var(--scarlet)}
/* easter eggs */
#eggToast{position:fixed;left:50%;bottom:1.1rem;transform:translate(-50%,120%);z-index:80;
max-width:min(420px,92vw);padding:.7rem 1rem;border-radius:24px;background:rgba(22,23,25,.97);
border:1px solid var(--scarlet-dim);color:var(--cream);font-size:.9rem;line-height:1.4;text-align:center;
box-shadow:0 16px 40px -14px rgba(0,0,0,.9);opacity:0;transition:transform .25s,opacity .25s;pointer-events:none}
#eggToast.on{transform:translate(-50%,0);opacity:1}
#eggToast .eggn{display:block;margin-top:.35rem;font-family:var(--fm);font-style:normal;
font-size:.7rem;letter-spacing:.16em;text-transform:uppercase;color:var(--scarlet)}
/* round two of the eggs: everything here is a fixed overlay that removes itself */
.fx{position:fixed;z-index:85;pointer-events:none;font-family:var(--fd);color:var(--cream)}
.fx.gallop{left:-80px;top:38%;font-size:64px;animation:gallop 1.8s linear forwards}
@keyframes gallop{0%{transform:translateX(0) scaleX(-1)}25%{transform:translate(25vw,-40px) scaleX(-1)}50%{transform:translate(50vw,0) scaleX(-1)}75%{transform:translate(75vw,-40px) scaleX(-1)}100%{transform:translate(110vw,0) scaleX(-1)}}
.fx.kboard{left:50%;top:50%;transform:translate(-50%,-50%);display:grid;grid-template-columns:repeat(8,1fr);width:min(80vw,320px);aspect-ratio:1;border:2px solid var(--scarlet);background:var(--void);animation:kfade 4s forwards}
.fx.kboard i{display:block}.fx.kboard i.d{background:#3A3F45}.fx.kboard i.l{background:#B3ABA0}
.fx.kboard b{position:absolute;font-size:calc(min(80vw,320px)/8);line-height:1;animation:kwalk 3.2s ease-in-out forwards}
@keyframes kfade{0%{opacity:0}10%{opacity:1}85%{opacity:1}100%{opacity:0}}
@keyframes kwalk{0%{transform:translate(0,0)}50%{transform:translate(var(--dx),var(--dy))}100%{transform:translate(var(--dx2),var(--dy2))}}
.glitch{animation:glitch .35s steps(2) 5}
@keyframes glitch{0%{transform:translate(0)}25%{transform:translate(-3px,1px);color:var(--scarlet)}50%{transform:translate(2px,-1px)}75%{transform:translate(-1px,2px);color:var(--gain)}100%{transform:translate(0)}}
.crownfall{display:inline-block;animation:crownfall 1.6s cubic-bezier(.3,1.4,.5,1) forwards}
@keyframes crownfall{0%{transform:translate(0,0) rotate(0)}40%{transform:translate(6px,40px) rotate(60deg)}60%{transform:translate(9px,28px) rotate(80deg)}80%{transform:translate(12px,44px) rotate(95deg)}100%{transform:translate(14px,42px) rotate(100deg);opacity:.6}}
.fx.banner{left:50%;top:40%;transform:translate(-50%,-50%);font-size:clamp(2.4rem,12vw,6rem);font-variation-settings:"wdth" 118,"wght" 900;color:var(--scarlet);text-shadow:0 8px 40px rgba(0,0,0,.9);animation:bannerpop 1.4s ease-out forwards;white-space:nowrap}
@keyframes bannerpop{0%{opacity:0;transform:translate(-50%,-50%) scale(.6)}20%{opacity:1;transform:translate(-50%,-50%) scale(1.1)}80%{opacity:1;transform:translate(-50%,-50%) scale(1)}100%{opacity:0;transform:translate(-50%,-60%) scale(1)}}
.fx.holyhell{right:.6rem;bottom:.5rem;font-family:var(--fm);font-size:9px;letter-spacing:.2em;color:var(--ink-3);text-transform:uppercase;animation:kfade 10s forwards}
.moon{margin-left:.5rem;font-style:normal}
.fx.voidpawn{left:50%;bottom:1rem;transform:translateX(-50%);font-size:2.2rem;opacity:0;animation:voidin 6s ease-in-out forwards;text-align:center}
.fx.voidpawn small{display:block;font-family:var(--fm);font-size:.6rem;letter-spacing:.2em;color:var(--ink-3);text-transform:uppercase}
@keyframes voidin{0%{opacity:0}20%{opacity:1}80%{opacity:1}100%{opacity:0}}
.fx.swords{left:50%;top:30%;transform:translateX(-50%);font-size:4rem;animation:swords 1.6s ease-out forwards}
@keyframes swords{0%{opacity:0;transform:translateX(-50%) scale(.4) rotate(-20deg)}30%{opacity:1;transform:translateX(-50%) scale(1.2) rotate(8deg)}100%{opacity:0;transform:translateX(-50%) scale(1) rotate(0)}}
.zap{font-style:normal;font-size:.7rem;margin-left:.3rem;color:#E8C047;animation:zap 1.2s ease-out 2}
@keyframes zap{0%{opacity:.2}50%{opacity:1;text-shadow:0 0 8px #E8C047}100%{opacity:.6}}
.fx.wilhelm{left:50%;top:-2rem;transform:translateX(-50%);font-size:1.2rem;font-family:var(--fm);letter-spacing:.3em;animation:wilhelm 1.6s ease-in forwards}
@keyframes wilhelm{0%{top:-2rem;opacity:1}100%{top:110vh;opacity:.8;transform:translateX(-50%) rotate(180deg)}}
.promoted{animation:promote .6s ease-out}
@keyframes promote{0%{transform:scale(1)}50%{transform:scale(1.8) rotate(10deg);color:#E8C047}100%{transform:scale(1)}}
.fx.racer{left:-60px;bottom:18%;font-size:44px;animation:racer 1.4s cubic-bezier(.2,.8,.4,1) forwards}
@keyframes racer{0%{transform:translateX(0) scaleX(-1)}100%{transform:translateX(120vw) scaleX(-1)}}
.sparkle{position:relative}.sparkle::after{content:"✨";position:absolute;right:-.2rem;top:-.4rem;animation:sparkle 1.2s ease-out 3}
@keyframes sparkle{0%{transform:scale(.4);opacity:0}50%{transform:scale(1.3);opacity:1}100%{transform:scale(.6);opacity:0}}
.flipped{animation:flip 1.2s ease-in-out}
@keyframes flip{0%{transform:rotate(0)}100%{transform:rotate(360deg)}}
.fx.tourhop{font-size:28px;transition:left .5s ease-in-out,top .5s ease-in-out;opacity:.95}
.fx.cup{left:.8rem;bottom:.8rem;font-size:2rem;pointer-events:auto;cursor:pointer;animation:kfade 3s forwards paused;animation:none}
.fx.cup small{display:block;font-family:var(--fm);font-size:.6rem;letter-spacing:.14em;color:var(--ink-3);text-transform:uppercase}
.fx.cup i{position:absolute;left:.9rem;top:-.6rem;font-style:normal;font-size:.9rem;color:var(--ink-3);animation:steam 2s ease-in-out infinite}
@keyframes steam{0%{opacity:0;transform:translateY(4px)}50%{opacity:.8}100%{opacity:0;transform:translateY(-10px)}}
.fx.gg{left:50%;top:40%;transform:translateX(-50%);font-size:3rem;white-space:nowrap;animation:kfade 3s forwards}
.fx.gg b{display:inline-block;animation:shake .6s ease-in-out 3}
@keyframes shake{0%,100%{transform:translateY(0)}50%{transform:translateY(-6px)}}
#spectator{margin-left:.4rem;font-style:normal}
#eggToast.hint{border-color:var(--cream);text-align:left}
#eggToast.hint::before{content:"Hint";display:block;font-family:var(--fm);font-size:.62rem;letter-spacing:.2em;text-transform:uppercase;color:var(--scarlet);margin-bottom:.2rem}
#eggToast.goblin{font-family:var(--fd);font-variation-settings:"wdth" 112,"wght" 900;font-size:1.15rem;
letter-spacing:.02em;color:var(--scarlet);border-color:var(--scarlet);background:rgba(26,14,16,.98);
box-shadow:0 0 40px -8px var(--scarlet),0 16px 40px -14px rgba(0,0,0,.9)}
@keyframes knightHop{0%{transform:translate(0,0)}25%{transform:translate(0,-26px)}
50%{transform:translate(34px,-26px) rotate(8deg)}75%{transform:translate(34px,0)}100%{transform:translate(0,0)}}
.hop{animation:knightHop .9s ease-in-out}
@keyframes wig{0%,100%{transform:rotate(0)}25%{transform:rotate(-14deg)}75%{transform:rotate(14deg)}}
.wig{display:inline-block;animation:wig .45s ease-in-out 2}
@keyframes spinCup{to{transform:rotateY(360deg)}}
.spun{animation:spinCup .7s ease-in-out}
@keyframes ripple{0%,100%{transform:scaleY(1)}50%{transform:scaleY(1.8)}}
.att i.rip{animation:ripple .45s ease}
.gold-mode{filter:sepia(.35) saturate(1.5) hue-rotate(-14deg) brightness(1.1)}
.dim-mode{filter:brightness(.62) contrast(1.1) saturate(1.25)}
html.gold-mode,html.dim-mode{transition:filter .4s}
.tonight{color:var(--scarlet)!important;animation:tonightPulse 1.6s ease-in-out infinite}
@keyframes tonightPulse{0%,100%{opacity:1}50%{opacity:.45}}
.eggl{background:none;border:none;color:var(--ink-3);font:inherit;cursor:pointer;text-decoration:underline dotted;padding:0}
#hintDot{background:none;border:none;min-width:40px;min-height:40px;padding:.5rem .7rem;margin-left:.2rem;cursor:pointer;line-height:1;
color:var(--rule-2);font-size:1.15rem;transition:color .2s;min-height:40px;vertical-align:middle}
#hintDot:hover,#hintDot:focus-visible{color:var(--scarlet)}
.eggl:hover{color:var(--scarlet)}
/* a season a card: champions, then its size */
footer a{color:var(--ink-2)}
footer{margin-top:3rem;padding:1.2rem 0 3rem;border-top:1px solid var(--rule);font-family:var(--fm);font-size:.75rem;color:var(--ink-3);line-height:1.9}
/* phones */
@media(max-width:640px){
  .tb{gap:.7rem;padding:.9rem 0 .7rem;flex-wrap:wrap}
  .tb img{width:56px;height:56px}
  .wm{flex:1 1 0;min-width:0}
  .wm>b{font-size:1.2rem;font-variation-settings:"wdth" 98,"wght" 900;letter-spacing:-.005em}
  .wm small{font-size:.75rem;letter-spacing:.16em;margin-top:.35rem;gap:.45rem}
  .wm small::after{max-width:60px}
  .season{order:3;flex:1 1 100%;border-left:none;border-top:1px solid var(--rule);
  padding:.45rem 0 0;text-align:left;display:flex;align-items:baseline;gap:.5rem}
  .season b{font-size:.95rem}
  .season small{margin:0}
  .tools{gap:.5rem;padding-bottom:.8rem}
  /* everything tappable gets a thumb-sized box */
  .howbtn{padding:.62rem .9rem;font-size:.72rem;min-height:40px;display:inline-flex;align-items:center}
  .seasel{padding:.62rem 1.9rem .62rem .9rem;min-height:40px}
  .sorts button,.sortbtn{min-height:40px;display:inline-flex;align-items:center}
  .srch input{padding:.7rem .9rem .7rem 2.2rem;font-size:1rem}
  .sorts button,.sortbtn{padding:.62rem .95rem}
  .sortmenu button{padding:.7rem .65rem}
  .showaway{padding:.85rem}
  .xbtn{padding:.95rem}
  .back{padding:.7rem 1rem;font-size:.7rem}
  .chip,.cmpbtn{padding:.6rem .95rem}
  .cmpsel select,.xsel select{padding:.7rem 2.2rem .7rem .8rem}
  .card{padding:.7rem .75rem}
  .achs{gap:.55rem}
  .ach{padding:.6rem .65rem}
  .kpis>div{padding:.6rem .7rem}
  .fact{padding:.85rem .9rem}
  .lg>div{padding:.8rem .95rem}
  .sh{margin:1.7rem 0 .7rem}
  p.l{margin-bottom:1rem}
  .upd{margin-left:0;text-align:left;flex:1 1 100%;order:5;line-height:1.5}
  .srch{flex:1 1 100%;max-width:none;order:4}
  .howbtn,.seasel{order:3}
  /* the buttons are one row you can swipe, not three stacked */
  .tbar{display:flex;gap:.45rem;order:3;flex:1 1 100%;overflow-x:auto;scrollbar-width:none;margin:0;padding:0}
  .tbar::-webkit-scrollbar{display:none}
  .tbar,.pact{-webkit-mask-image:linear-gradient(90deg,#000 88%,transparent);mask-image:linear-gradient(90deg,#000 88%,transparent)}
  .tbar>*{flex:none}
  .pact{flex-wrap:nowrap;overflow-x:auto;scrollbar-width:none;padding:0}
  .pact::-webkit-scrollbar{display:none}
  .pact>*{flex:none}
  .tabs .lg{display:none}.tabs .sm{display:inline}
  .tabs button{padding:.6rem .6rem;font-size:.7rem}
  .tabs.art{grid-template-columns:repeat(2,minmax(0,1fr));gap:.45rem;width:100%;margin-left:0;transform:none}
  .tabs.art button .n{font-size:.7rem;margin-top:.3rem}
  .pod{grid-template-columns:1fr;gap:.3rem;margin:.9rem 0}
  .pc .pcw{right:29%}
  .av.l{width:72px;height:72px;font-size:1.7rem}.ph2row{gap:.8rem;flex-wrap:wrap}
  .ptro{margin:.4rem 0 0;padding:.4rem 0 0;border-left:none;border-top:1px solid var(--rule-2);flex:1 1 100%}
  .ptro .tset{justify-content:space-around;gap:.3rem}
  .ptro .cap2{text-align:center}.tprev{margin-right:auto}.ptro .tset{justify-content:center}
  .ptro .it{min-width:0}
  .ptro .pic{width:46px;height:46px}
  .ptro .n{font-size:1.05rem}
  .pc .rk{font-size:2.6rem;top:-.3rem;right:.2rem}
  .pc .nm{font-size:.86rem;padding-right:1.3rem;margin-bottom:.2rem}
  .pc .rt{font-size:1.2rem}.pc .rt sub{display:none}
  .sh{margin:1.5rem 0 .6rem}.sh p{margin-left:0;flex:1 1 100%}
  .sortbar{gap:.4rem;flex-wrap:nowrap;overflow-x:auto;scrollbar-width:none;padding-right:.5rem}
  .sortbar::-webkit-scrollbar{display:none}
  .sorts{flex-wrap:nowrap}
  .funwrap{position:static}
  .sortmenu{width:calc(100vw - 1.6rem);right:auto;left:.8rem}
  .hm{display:none!important}
  td .chev{display:inline}
  .sml{display:block;margin-top:.15rem}
  .trow{font-size:.72rem}
  .trow i{width:13px;height:13px;margin-left:.28rem;vertical-align:-2px}
  #alltime .nmc{max-width:8rem}
  .nmc{max-width:9.5rem}
  td,th{padding:.5rem .45rem}
  td.k{padding-left:.7rem}
  .ln{position:relative}
  .ln::after{content:"";position:absolute;right:0;top:2.9rem;bottom:0;width:34px;pointer-events:none;
  background:linear-gradient(90deg,transparent,rgba(12,13,14,.9))}
  .ln.open::after{display:none}
  .lg{display:flex;overflow-x:auto;scrollbar-width:none;gap:1px;scroll-snap-type:x proximity}
  .lg::-webkit-scrollbar{display:none}
  .lg>div{flex:0 0 62%;min-width:158px;scroll-snap-align:start}
  .ln .lh{padding:.55rem .8rem}.ln .lh b{font-size:.95rem}
  .sh p{display:none}
  .ln.open .recap{grid-template-columns:1fr}
  .recap>div+div{border-left:none;border-top:1px solid var(--rule)}
  .xt{display:none}.xlist{display:block}.key{display:none}
  .kpis{grid-template-columns:1fr 1fr}
  .facts{grid-template-columns:1fr}
  .gwrap{grid-template-columns:1fr 1fr;gap:.5rem}
  .gwrap>.card{grid-column:span 2}.gwrap>.card.half{grid-column:span 1}
  .facts{gap:.4rem}.fact{padding:.5rem .65rem}
  .achs{grid-template-columns:repeat(3,1fr);gap:.4rem}
  .ach{flex-direction:column;align-items:center;text-align:center;padding:.5rem .3rem;gap:.3rem}
  .ach .hw{display:none}.ach .nm2{font-size:.72rem;line-height:1.2}.ach .tx{min-width:0}
  .ptro .pic{width:46px;height:46px}.ptro .n{font-size:1.05rem}
  .ptro{margin:.4rem 0 0;padding:.4rem 0 0}
  .chip{padding:.35rem .6rem;font-size:.78rem;min-height:40px}
  .strip i{width:16px;height:22px}
  .fact b{font-size:1rem}.fact span{font-size:.75rem;line-height:1.3}.fact{padding:.4rem .6rem}
  .ach .ic{width:26px;height:26px;font-size:.95rem}
  .riv{grid-template-columns:5.5rem 1fr 2.4rem}
  .bandrow{grid-template-columns:5.6rem 1fr 3.2rem}
}
@media(min-width:901px){
  /* the head is two columns: the name, then the cups, centred on each other.
     A wrapped cup block landed on its own row far to the right and left a hole. */
  .ph2row{display:grid;grid-template-columns:auto minmax(0,1fr) auto;align-items:center;gap:1.2rem 1.8rem}
  .ptro{max-width:380px;margin-left:0;justify-self:end}
}
@media(min-width:641px) and (max-width:900px){
  .ph2row{flex-wrap:wrap}.ptro{flex:1 1 100%;border-left:none;border-top:1px solid var(--rule-2);padding:.6rem 0 0;margin:.2rem 0 0}
  .ptro .tset{justify-content:center}.ptro .cap2{text-align:center}.tprev{margin-right:auto}
  .gwrap{grid-template-columns:1fr 1fr}
  .facts{grid-template-columns:repeat(3,1fr)}
  .kpis{grid-template-columns:repeat(3,1fr)}
}
@media print{.top,.sorts,.showaway,.xbtn,.back,footer{display:none}body{background:#fff;color:#000}}
/* ---- showing up: the clubs, the regular, settling in, what is next ---- */
.mc{display:inline-flex;align-items:center;justify-content:center;vertical-align:middle;margin-left:.35rem;height:18px;min-width:22px;padding:0 .3rem;
border-radius:9px;border:1px solid currentColor;font-family:var(--fm);font-size:.7rem;font-weight:700;line-height:1;flex:none}
.mc b{font-weight:700}
.mc5{color:#9FA89B}.mc10{color:#5CC8B8}.mc25{color:#8FB0F5}.mc50{color:#C9A2F2}.mc100{color:#FF7B86}
.mc.art{border:none;padding:0;width:22px;height:22px;min-width:0}
.mc.art i{display:block;width:100%;height:100%;background-size:contain;background-repeat:no-repeat;background-position:center}
.mcp{display:none!important}
.avw{position:relative;display:inline-block;vertical-align:middle}
/* on a phone the name has no room beside it, so the badge sits on the photo's corner */
@media(max-width:640px){td.nmc2 .mc{display:none}td.nmc2 .av.s{margin-right:.35rem}
  td.nmc2 .mc.mcp{display:inline-flex!important;position:absolute;left:-3px;top:17px;margin:0;height:15px;min-width:18px;padding:0 .18rem;
  background:var(--void);border-radius:8px}
  td.nmc2 .mc.mcp.art{background:none;width:18px;height:18px;padding:0}}
.pclub{display:inline-flex;align-items:center;gap:.3rem}.pclub .mc{margin-left:0}
/* narrow on purpose: a wide cell here widens the whole rating column and squeezes every name */
.setl{display:inline-flex;flex-direction:column;align-items:flex-end;gap:.18rem;max-width:4.7rem;vertical-align:middle}
.setl b{font-family:var(--fm);font-size:.78rem;font-weight:700;color:var(--ink-2);letter-spacing:.04em}
.sbar{display:block;width:100%;min-width:3.4rem;height:4px;border-radius:2px;background:var(--panel-3);overflow:hidden}
.sbar i{display:block;height:100%;background:linear-gradient(90deg,#3E6B5E,var(--gain))}
.setl em{font-style:normal;font-family:var(--fm);font-size:.7rem;color:var(--ink-3);text-align:right;line-height:1.25}
.kpis dd.kset{font-size:1.1rem}.kpis dd.kset .sbar{width:100%;margin-top:.45rem}
#soon:empty,#ago:empty,#upnext:empty,#stand:empty{display:none}
.soon{list-style:none;margin:0;padding:0;display:grid;grid-template-columns:repeat(auto-fit,minmax(270px,1fr));gap:.45rem}
.soon+.soon{margin-top:.45rem}
.soon li{display:flex;align-items:center;background:var(--panel);border:1px solid var(--rule-2);border-radius:6px;padding:.5rem .7rem;cursor:pointer;min-width:0}
.soon li:hover{border-color:var(--scarlet)}
.soon .si{font-size:1rem;margin-right:.5rem;flex:none}
.soon b{font-weight:600;margin-right:.55rem;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;max-width:8rem;flex:none}
.soon li>span:last-child{font-size:.84rem;color:var(--ink-2);min-width:0}
#ago{display:flex;flex-direction:column;gap:1px;margin:.5rem 0 0;border:1px solid var(--rule-2);border-radius:6px;overflow:hidden;background:var(--rule)}
.agol{display:flex;align-items:baseline;gap:.7rem;padding:.55rem 1rem;background:rgba(22,23,25,.94);color:var(--cream);text-decoration:none;font-size:.86rem}
.agol b{font-family:var(--fm);font-size:.7rem;letter-spacing:.12em;text-transform:uppercase;color:var(--scarlet);white-space:nowrap}
.agol span{color:var(--ink-2);min-width:0}
.agol i{margin-left:auto;font-style:normal;color:var(--ink-3)}
.agol:hover span{color:var(--cream)}
.upnext{margin:0 0 1rem}
.upt,.ssh h3{font-family:var(--fm);font-size:.7rem;letter-spacing:.16em;text-transform:uppercase;color:var(--ink-3);font-weight:500;margin:0 0 .5rem}
.upg{display:grid;grid-template-columns:repeat(auto-fit,minmax(150px,1fr));gap:.5rem}
.upc{display:flex;flex-direction:column;gap:.2rem;padding:.65rem .8rem .75rem;border:1px solid var(--rule-2);border-radius:6px;background:rgba(22,23,25,.94);min-width:0}
.upk{font-family:var(--fm);font-size:.7rem;letter-spacing:.08em;text-transform:uppercase;color:var(--ink-2);white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
.upc b{font-family:var(--fd);font-variation-settings:"wdth" 110,"wght" 800;font-size:1.2rem;line-height:1.15;color:var(--cream)}
.upb{display:block;height:4px;border-radius:2px;background:var(--panel-3);overflow:hidden;margin-top:.3rem}
.upb i{display:block;height:100%;background:linear-gradient(90deg,var(--scarlet-dim),var(--scarlet))}
.upc.win b{color:var(--gain)}
.upc small{font-family:var(--fm);font-size:.7rem;color:var(--ink-3)}
.stand{margin:0 0 1rem;padding:.8rem 1rem 2.4rem;border:1px solid var(--rule-2);border-radius:6px;background:rgba(22,23,25,.94)}
.ssh{display:flex;flex-wrap:wrap;align-items:baseline;justify-content:space-between;gap:.2rem 1rem;margin-bottom:2.3rem}
.ssh h3{margin:0}
.ssh p{margin:0;font-size:.9rem;color:var(--ink-2)}
.ssh p b{font-family:var(--fd);font-variation-settings:"wdth" 110,"wght" 800;font-size:1.05rem;color:var(--cream)}
.ssh .sep{margin:0 .5rem;color:var(--ink-3)}
.sst{position:relative;height:26px;margin:0 .4rem}
.ssz{position:absolute;top:0;bottom:0;border-radius:4px}
.ssz+.ssz{border-left:2px solid var(--void)}
.ssz.z0{background:rgba(254,39,58,.13)}.ssz.z1{background:rgba(143,176,245,.11)}.ssz.z2,.ssz.z3{background:rgba(179,171,160,.09)}
.ssz.mine{box-shadow:inset 0 0 0 1px rgba(255,246,232,.22)}
.ssz span{position:absolute;left:0;right:0;top:calc(100% + .45rem);text-align:center;white-space:nowrap;
font-family:var(--fm);font-size:.7rem;color:var(--ink-3)}
.ssz span b{font-weight:700;color:var(--ink-2);letter-spacing:.06em}
.ssz.mine span b{color:var(--cream)}
.ssline{position:absolute;left:0;right:0;top:50%;height:1px;background:rgba(255,246,232,.08)}
.ssd{position:absolute;top:50%;width:7px;height:7px;margin:-3.5px 0 0 -3.5px;border-radius:50%;background:rgba(255,246,232,.42)}
.ssd.up{margin-top:-9px}
.ssme{position:absolute;top:50%;width:14px;height:14px;margin:-7px 0 0 -7px;border-radius:50%;background:var(--scarlet);
box-shadow:0 0 0 3px #161719,0 0 0 4.5px var(--cream);z-index:2}
.ssme.unset{background:none;box-shadow:none;border:2px dashed var(--cream)}
.ssme b{font-style:normal;position:absolute;bottom:calc(100% + 9px);left:50%;transform:translateX(-50%);white-space:nowrap;
font-family:var(--fm);font-size:.72rem;font-weight:700;color:var(--cream);background:var(--btn-red);padding:.15rem .45rem;border-radius:4px}
.ssme b::after{content:"";position:absolute;left:50%;top:100%;margin-left:-4px;border:4px solid transparent;border-top-color:var(--btn-red)}
.ssme.r b{left:auto;right:-6px;transform:none}.ssme.r b::after{left:auto;right:8px}
.ssme.l b{left:-6px;transform:none}.ssme.l b::after{left:10px}
#you .stand{margin:-.4rem 0 .8rem}
/* a night of its own, and a season's awards */
.nhead{display:flex;flex-wrap:wrap;align-items:flex-end;gap:1rem;margin:0 0 1rem}
.nt{min-width:0;margin-right:auto}
.nt small{font-family:var(--fm);font-size:.72rem;letter-spacing:.14em;text-transform:uppercase;color:var(--scarlet)}
.nt h1{font-family:var(--fd);font-variation-settings:"wdth" 116,"wght" 900;font-size:clamp(1.4rem,4.5vw,2.3rem);line-height:1.05;text-transform:uppercase;margin:.2rem 0 .35rem}
.nt h1 span{color:var(--scarlet)}
.nsum{margin:0;font-family:var(--fm);font-size:.78rem;color:var(--ink-2);letter-spacing:.04em}
.nnav{display:flex;gap:.45rem;align-items:center;flex-wrap:wrap}
.nnav a.howbtn{min-width:40px;min-height:34px;justify-content:center;font-size:1rem;padding:.2rem .7rem}
.welcome{display:flex;flex-wrap:wrap;gap:.3rem .8rem;align-items:baseline;margin:0 0 1rem;padding:.8rem 1rem;border-radius:6px;
border:1px solid rgba(59,199,154,.45);background:linear-gradient(150deg,rgba(59,199,154,.14),rgba(22,23,25,.94) 70%)}
.welcome b{font-family:var(--fd);font-variation-settings:"wdth" 110,"wght" 800;font-size:1.05rem}
.welcome>span{color:var(--cream);font-size:.92rem}
.nlg{border:1px solid var(--rule-2);border-radius:6px;overflow:hidden;margin:0 0 1rem}
.nchips{display:flex;flex-wrap:wrap;gap:.4rem;margin:0 0 1rem}
.nchips>span{font-size:.84rem;color:var(--ink-2);border:1px solid var(--rule-2);border-radius:999px;padding:.25rem .7rem;background:var(--panel)}
.nchips b{color:var(--cream)}
.nlk{cursor:pointer;color:inherit;text-decoration:underline;text-decoration-color:var(--rule-2);text-underline-offset:3px}
.nlk:hover{color:var(--scarlet);text-decoration-color:var(--scarlet)}
.recap .nlk,.ntab .nlk,.xrow .nlk,.tafter .nlk,.side .nlk,.awr .nlk{text-decoration:none}
.ntab{width:100%;border-collapse:collapse;font-size:.86rem}
.ntab td{padding:.32rem .3rem;border-bottom:1px solid var(--rule)}
.ntab td.n{font-family:var(--fm);font-size:.76rem;color:var(--ink-3);text-align:right;white-space:nowrap}
.ntab td.res{font-family:var(--fm);font-weight:700;text-align:center;color:var(--ink-3);width:2.4rem}
.ntab td.win{color:var(--cream);font-weight:600}
.ncups{display:grid;grid-template-columns:repeat(auto-fit,minmax(170px,1fr));gap:.9rem 1.4rem}
.ncups>div{display:flex;flex-direction:column;gap:.3rem}
.ncups b{font-family:var(--fm);font-size:.7rem;letter-spacing:.12em;text-transform:uppercase;color:var(--ink-3);font-weight:500}
.ncups>div>span{display:flex;align-items:center;gap:.45rem;font-size:.9rem}
.cupi{display:inline-block;width:20px;height:20px;background-size:contain;background-repeat:no-repeat;background-position:center;flex:none}
.tafter{display:grid;grid-template-columns:repeat(auto-fit,minmax(260px,1fr));gap:.8rem}
.tafter table{width:100%;border-collapse:collapse;font-size:.86rem}
.tafter th.tb{text-align:left;font-family:var(--fm);font-size:.7rem;letter-spacing:.12em;text-transform:uppercase;color:var(--ink-3);font-weight:500;padding:.55rem .7rem}
.tafter td{padding:.35rem .6rem;border-top:1px solid var(--rule)}
.tafter td.n{font-family:var(--fm);font-size:.78rem;text-align:right;white-space:nowrap;color:var(--ink-2)}
.tafter td.n:first-child{text-align:left;width:3.8rem;color:var(--ink-3)}
.dim{color:var(--ink-3)}
.bnote{margin:0 0 1rem;padding:.6rem .8rem;border-left:3px solid var(--loss);background:var(--panel);font-size:.86rem;color:var(--ink-2)}
.nfoot{margin:1.4rem 0 0;display:flex;gap:.5rem;flex-wrap:wrap}
#nightsLink{margin:.9rem 0 0}
.ncard{margin:0 0 .8rem}
tr.hid{display:none}
.nqn,.nqs{cursor:pointer;text-decoration:underline;text-decoration-color:rgba(240,136,62,.4);text-underline-offset:2px}
.nqbar a{color:var(--loss);font-weight:700;margin-left:.3rem}
.rgrid{display:grid;grid-template-columns:repeat(auto-fit,minmax(300px,1fr));gap:.8rem}
.rsec{border:1px solid var(--rule-2);border-radius:8px;background:rgba(22,23,25,.94);padding:1rem 1.1rem}
.rsec h3{display:flex;align-items:center;gap:.55rem;margin:0 0 .6rem;font-family:var(--fd);font-variation-settings:"wdth" 110,"wght" 800;font-size:1.05rem;text-transform:uppercase;letter-spacing:.02em}
.rsec h3 i{font-style:normal}
.rsec>ul{margin:0;padding:0 0 0 1.1rem;display:flex;flex-direction:column;gap:.45rem;font-size:.92rem;line-height:1.45;color:var(--ink-2)}
.rsec>ul>li::marker{color:var(--scarlet)}
.rsec b{color:var(--cream)}
.rsec#placing{border-color:rgba(254,39,58,.45)}
.rsec#fairplay{border-color:rgba(240,136,62,.4)}
.rprize{list-style:none;margin:.45rem 0 0;padding:0;display:flex;flex-direction:column;gap:.25rem}
.rprize li{display:flex;justify-content:space-between;gap:1rem;padding:.35rem .6rem;border-radius:4px;background:var(--panel-2);font-size:.86rem}
.rprize span{color:#EAC078;font-family:var(--fm);font-size:.78rem}
.nqn{display:block;font-family:var(--fm);font-size:.7rem;font-weight:400;color:var(--loss);line-height:1.25;white-space:normal;margin-top:.15rem}
td.nmc2 .nqn{max-width:12rem}

.seas small.nqs{color:var(--loss)}
.nqbar{margin:-.4rem 0 1rem;padding:.5rem .75rem;border-left:3px solid var(--loss);background:var(--loss-wash);color:var(--cream);font-size:.84rem;border-radius:4px}
.nqbar[hidden]{display:none}
@media(min-width:641px){.tbar{display:contents}}
.awg{display:grid;grid-template-columns:repeat(auto-fit,minmax(290px,1fr));gap:.8rem}
.awc{display:flex;gap:.9rem;align-items:center;padding:.9rem 1rem;border:1px solid var(--rule-2);border-radius:8px;
background:linear-gradient(160deg,var(--panel-2),rgba(22,23,25,.94) 70%);min-width:0}
.awi{flex:none;width:72px;height:72px;display:grid;place-items:center;font-size:2.3rem;line-height:1;border-radius:50%;
background-color:rgba(12,13,14,.6);background-size:contain;background-repeat:no-repeat;background-position:center}
.awi.art{background-color:transparent;border-radius:0}
.awt{min-width:0}
.awt h4{margin:0 0 .25rem;font-family:var(--fm);font-size:.7rem;letter-spacing:.14em;text-transform:uppercase;color:var(--ink-3);font-weight:500}
.awt p{margin:0;font-family:var(--fd);font-variation-settings:"wdth" 110,"wght" 800;font-size:1.15rem;line-height:1.25;overflow-wrap:anywhere}
.awt small{display:block;margin-top:.3rem;font-family:var(--fm);font-size:.72rem;color:var(--ink-2);line-height:1.45}
.awt small a{color:inherit}
.awr{display:flex;gap:.5rem;align-items:baseline;font-size:1rem}
.awr em{font-style:normal;font-family:var(--fm);font-size:.7rem;color:var(--ink-3);min-width:6.2rem;font-weight:400}
.aw-champion{border-color:rgba(72,118,232,.55)}
.aw-regular{border-color:rgba(92,200,184,.5)}
/* a career, one season a line */
table.seas{width:100%;border-collapse:collapse;font-size:.86rem}
.seas th{text-align:left;font-family:var(--fm);font-size:.66rem;letter-spacing:.1em;text-transform:uppercase;color:var(--ink-3);font-weight:500;padding:.3rem .45rem;border-bottom:1px solid var(--rule-2)}
.seas th.n{text-align:right}
.seas td{padding:.45rem .45rem;border-bottom:1px solid var(--rule);white-space:nowrap}
.seas .n{text-align:right;font-family:var(--fm);font-size:.8rem}
.seas td small{color:var(--ink-3);font-size:.7rem}
.seas td.sn{font-family:var(--fd);font-variation-settings:"wdth" 110,"wght" 900;font-size:1.05rem;width:2.6rem}
.seas tr[data-sc]{cursor:pointer}.seas tr[data-sc]:hover td{background:var(--panel-2)}
.seas tr.on td{background:var(--scarlet-wash)}.seas tr.on td.sn{box-shadow:inset 3px 0 0 var(--scarlet)}
.seas td.mk i{font-style:normal;margin-left:.15rem}
.rg td.d a{color:inherit;text-decoration:none;border-bottom:1px dotted var(--rule-2)}
.rg td.d a:hover{color:var(--scarlet)}
/* the regular's tile, beside the section title */
.ptro .pic.emo{display:grid;place-items:center;font-size:2.7rem;line-height:1;background:none}
.ptro .it.reg:not(.z)::before{background:radial-gradient(closest-side,rgba(92,200,184,.24),transparent 72%)}
.ptro .it.reg .lb{color:#5CC8B8}
.ptro .it:not(.z) .pic.tr{filter:drop-shadow(0 8px 16px rgba(92,200,184,.45))}
.rc.reg{border-color:rgba(92,200,184,.45)}
.rc h4 .rcp.rg{color:#5CC8B8;border-color:rgba(92,200,184,.5);background:rgba(92,200,184,.08)}
.rc h4 .rcp.rg .rgi{display:inline-block;width:16px;height:16px;background-size:contain;background-repeat:no-repeat;background-position:center}
.rc.reg .rcr li.lead{box-shadow:inset 2px 0 0 #5CC8B8}.rc.reg .rcr li.lead .rt{color:#5CC8B8}
.rc .rcn.rgn{margin-top:.45rem;font-size:.8rem}
.sh .shl{margin-left:auto}
.near{margin:0 0 .9rem}
.near>b{display:block;font-family:var(--fm);font-size:.7rem;letter-spacing:.16em;text-transform:uppercase;color:var(--gain);margin-bottom:.45rem}
.near .ach{opacity:1;border-color:rgba(59,199,154,.35)}
.near .ach .pgb i{background:var(--gain)}
.odds{text-align:center;font-size:.86rem;color:var(--ink-2);margin:-.4rem 0 1rem}
.odds b{color:var(--cream)}
.odds small{display:block;font-family:var(--fm);font-size:.7rem;color:var(--ink-3);margin-top:.2rem}
.rbox{max-width:460px;padding:1rem}
.rbox canvas{display:block;width:100%;height:auto;border-radius:6px;margin-top:1.8rem}
.ract{display:flex;gap:.6rem;justify-content:center;margin-top:.9rem}
.recapbtn{margin-left:auto}
@media(max-width:640px){
  .ptro .pic.emo{font-size:1.7rem}
  .soon{grid-template-columns:1fr}
  .nnav{width:100%}.nnav .seasel{flex:1 1 auto;min-width:0}
  .seas td,.seas th{padding:.4rem .3rem}
  .awc{padding:.75rem .8rem}.awi{width:56px;height:56px;font-size:1.8rem}
  .recapbtn{margin-left:0}
}
@media(min-width:901px){.ptro{max-width:470px}}
/* ===================== design pass, Nov 2026 =====================
   One layer over everything above, so it reads (and rolls back) as one change.
   The aims, from the review: the table in the first screen on a phone, red for
   the one thing to tap, labels you can read, quieter rows, one look for players
   with and without a photo. Numbers keep the mono face; words do not. */
:root{--ink-3:#9A9286;--label:var(--fb)}
/* labels: sentence case in the body face, a size you can read, no tracking */
.howbtn,.seasel,.upd,.season small,.tabs.art button .n,.tabs button,th,.rch b,.rc h4,.lg dt,.ln .lh small,
.recap h4,.sorts button,.sortbtn,.sortmenu h4,#you button b,.sh p,.back{
  font-family:var(--label);text-transform:none;letter-spacing:0;font-weight:600}
/* and the same on the profile, night, history and awards pages */
.showaway,.gh,.xbtn,.card h3,.pnick,.pnick .tip b,.psub,.chip small,.kpis dt,.factsH,.bandrow .lb,.opp .on em,.ptro .cap2,.tprev .tp,.ptro .lb,.achhead small,.feed>b,.achinfo em,.achmore,.cab .lb,.cmpsel label,.vsbar .side em,.vsbar .mid em,.cgrp,.cmprow .lab,.agol b,.upt,.ssh h3,.upk,.nt small,.ncups b,.tafter th.tb,.awt h4,.seas th,.near>b{font-family:var(--label);text-transform:none;letter-spacing:0;font-weight:600}
.card h3,.kpis dt,.factsH,.nt small,.awt h4,.ssh h3,.upt,.psub,.achhead small,.cgrp,.feed>b,.near>b{font-size:.8rem;color:var(--ink-2)}
.pnick{font-size:.8rem}
/* sentences read in the body face; the mono face is for numbers */
#scopeNote,.cap,.nsum,#foot,.lg dd small,.awt small,.setl em,.vsbar div,.vsbar span{font-family:var(--label);letter-spacing:0}
.cap,.nsum,#scopeNote{font-size:.84rem;color:var(--ink-2)}
.howbtn,.seasel,.sorts button,.sortbtn{font-size:.82rem}
.upd{font-size:.8rem;line-height:1.6;color:var(--ink-2)}
th{font-size:.76rem;color:var(--ink-2);font-weight:600}
.rch b,.rc h4,.lg dt,.recap h4,.sortmenu h4{font-size:.8rem;color:var(--ink-2)}
.season small{font-size:.78rem;color:var(--ink-2)}
.ln .lh small{font-size:.8rem}
.tabs.art button .n{font-size:.78rem;font-weight:500}
.wm small{letter-spacing:.12em}
/* red is for the one thing to tap. Everything else that glowed or shouted red goes quiet. */
.tb img{box-shadow:0 0 0 1px rgba(255,246,232,.16)}
.wm small::after{background:linear-gradient(90deg,var(--rule-2),transparent)}
.sh h2 span,.ln .lh b span{color:var(--ink-2)}
.sorts button[aria-pressed=true],.sortbtn[aria-pressed=true]{background:var(--cream);border-color:var(--cream);color:var(--void)}
.sorts button:hover,.sortbtn:hover,.sortbtn[aria-expanded=true]{border-color:var(--ink-2);color:var(--cream)}
.howbtn:hover,.seasel:hover{border-color:var(--ink-2);color:var(--cream)}
.howbtn.red:hover{color:#fff}
.tabs.art button[aria-selected=true] .ta{box-shadow:0 0 0 1px rgba(255,246,232,.35)}
tr.one td{background:none}
tr.one td.k{color:var(--cream)}tr.one td.k::before{background:transparent}
tbody tr:first-child.one td.k::before{background:var(--scarlet)}
.rcr li.lead .pos{color:var(--cream)}
.rc h4 .rcp{box-shadow:none}
.av.l{box-shadow:none}
.srch input:focus{border-color:var(--ink-2)}
/* the form strip and the dots: the same facts, a notch quieter */
.fs5 i.W{background:rgba(59,199,154,.7)}.fs5 i.L{background:rgba(240,136,62,.6)}.fs5 i.D{background:var(--rule-2)}
.fs5 i{border-radius:2px}
/* a player without a photo looks like one with: the same ring, a calm initial */
.av{box-shadow:inset 0 0 0 1px rgba(255,246,232,.14);background:linear-gradient(160deg,#2A2E33,#1D2023);color:var(--cream)}
.av.has{box-shadow:none}
/* the line players drop under */
.rule-note{font-family:var(--label);letter-spacing:0;font-size:.8rem;color:var(--ink-2)}
td.gh{font-family:var(--label);font-weight:600;color:var(--ink-2)}
td.gh small{font-weight:400;color:var(--ink-3)}
/* data viz: segments split by a 2px surface gap, rounded data ends, red left to the brand */
.bar{border-radius:4px;background:var(--panel-2)}
.bar i+i{box-shadow:inset 2px 0 0 var(--panel)}
.bar i.cw{background:#E9E1D3}.bar i.cb{background:#7A8088}.bar i.bd{background:#3A3F45}
.att i{border-radius:3px;background:var(--panel-3)}.att i.on{background:#D9D0C3}
.opp .ob{background:var(--panel-2);border-radius:3px}
.opp .ob i.p{border-radius:0 3px 3px 0}.opp .ob i.m{border-radius:3px 0 0 3px}
.opp .ov{font-family:var(--fm);font-weight:700;color:var(--cream);text-align:right}
.achhead .bar i{background:linear-gradient(90deg,#B9A98F,var(--cream))}
.strip i{border-radius:3px}
.lgd{display:flex;gap:1rem;flex-wrap:wrap;margin-top:.5rem;font-family:var(--label);font-size:.8rem;color:var(--ink-2)}
/* part three: one text face on every phone, the last coloured words, readable charts */
:root{--fb:"Archivo",system-ui,-apple-system,"Segoe UI",Roboto,sans-serif}
a{color:var(--cream);text-decoration-color:rgba(255,246,232,.45);text-underline-offset:2px}
#seasonNote a{color:var(--cream)}
.upd.fresh b.d,.upd b.d{color:var(--cream)}
#vtip{position:fixed;z-index:60;padding:.45rem .65rem;border-radius:8px;background:var(--panel-3);border:1px solid var(--rule-2);
  color:var(--cream);font-family:var(--label);font-size:.82rem;line-height:1.35;pointer-events:none;opacity:0;transition:opacity .12s;max-width:260px}
#vtip.on{opacity:1}
.nums{margin-top:.4rem}
#graphs2.folded{display:none}
#pvMore{display:block;width:100%;margin:.2rem 0 .8rem}#pvMore[hidden]{display:none}
.nums summary{cursor:pointer;color:var(--ink-2);font-family:var(--label);font-size:.82rem;font-weight:600;min-height:44px;display:flex;align-items:center;gap:.4rem;list-style:none}
.nums summary::-webkit-details-marker{display:none}
.nums summary::before{content:"▸";color:var(--ink-3)}
.nums[open] summary::before{content:"▾"}
.nums table{font-size:.84rem;max-width:460px}
.nums[open]{max-height:none}
.nums .nwrap{max-height:22rem;overflow:auto}
.nums th,.nums td{padding:.35rem .55rem}
.nums td.n{font-family:var(--fm);text-align:right}
/* span.lg is a label, not the Last night grid that shares its class */
.howbtn .lg{background:none;margin:0}
@media(min-width:561px){.howbtn .lg{display:inline}}
@media(max-width:640px){
  /* the head shrinks to one band: badge, name, night */
  .tb{padding:.7rem 0 .5rem;gap:.6rem}
  .tb img{width:44px;height:44px}
  .wm>b{font-size:1.05rem}
  .wm small{font-size:.68rem;margin-top:.2rem}
  .season{padding:.35rem 0 0}
  .season b{font-size:.88rem}.season small{font-size:.74rem}
  .tools{gap:.45rem;padding-bottom:.55rem}
  /* the buttons wrap instead of running off the edge */
  .tbar{flex-wrap:wrap;overflow:visible;-webkit-mask-image:none;mask-image:none;gap:.4rem}
  .howbtn,.seasel{min-height:40px;font-size:.78rem;padding:.45rem .62rem}
  .seasel{padding-right:1.55rem;background-position:calc(100% - 13px) 52%,calc(100% - 8px) 52%}
  .upd{font-size:.76rem}
  #firstNote{margin:0 0 .5rem;font-size:.84rem;padding:.2rem .2rem .2rem .7rem}
  #firstNote button{min-width:36px;min-height:36px}
  /* the art stays, in one row each: the bracket tiles and the podium swipe sideways,
     the next one peeking in so it is plain there is more */
  .tabs.art{display:flex;flex-wrap:nowrap;gap:.45rem;overflow-x:auto;scroll-snap-type:x mandatory;scrollbar-width:none;padding-bottom:.7rem}
  .tabs.art::-webkit-scrollbar{display:none}
  .tabs.art button{flex:0 0 46%;scroll-snap-align:start}
  .pod{display:flex;gap:.5rem;overflow-x:auto;scroll-snap-type:x mandatory;scrollbar-width:none;margin:.5rem 0 .7rem}
  .pod::-webkit-scrollbar{display:none}
  .pod .pc{flex:0 0 88%;scroll-snap-align:center}
  /* part three on phones: the name on one line, one info line, 44px targets, the table higher */
  .wm>b{white-space:nowrap;font-variation-settings:"wdth" 94,"wght" 900;font-size:1rem}
  .wm>b span{display:none}
  #wmSeason::before{content:"League · ";color:var(--scarlet);letter-spacing:.12em}
  .upd .u1,.upd br{display:none}
  .howbtn,.seasel,.sorts button,.sortbtn,.chip,.achmore,.back,.showaway,.xbtn{min-height:44px}
  #firstNote button{min-width:44px;min-height:44px}
  .srch input{min-height:44px;padding-top:.55rem;padding-bottom:.55rem}
  .tabs.art button .n{display:none}
  .tabs.art{padding-bottom:.5rem}
  .pod .pc{flex-basis:80%}
  .pod{margin:.35rem 0 .5rem}
  .sh{margin:1rem 0 .5rem}
  .rule-note{font-size:.78rem}
  /* the floor: nothing on a phone is set under 12px, and a form control under 16px makes
     an iPhone zoom in when it is tapped. Found by an audit of every page at 320 to 430px. */
  .wm small,.season small,.sortbtn .caret,.gap,.mv,td.gh,td.gh small,td.gh a,.setl em,.rcr .nq,.rcr .pos,.rcr .rt em,
  .achmore,.agol b,.back,.mc,.mc b,.pnick .q,.pnick .tip b,.ptro .lb,.ptro .cap2,.chip small,.cmpsel label,.ssz span,.ssme b,
  .upk,.upc small,.strip i,.rg .o span,td.dl2,th,.seas .n small,.trow,.trow s,.nqs,.bandrow .lb,.bandrow .vv,.fd small,
  .ach .nm2,.ach .pg,.vsbar .side span,.vsbar .side em,.vsbar .mid em,.odds small,.cmprow .lab,.cmprow div,th.tb,.awt small,
  .lgd,.lgd span,.cmpCard .card p,.av.s,.bh,.pill,.kset small,.ncups b,.card>p,#tb .gap,#eggToast .eggn{font-size:12px!important}
  select,input,textarea,.seasel{font-size:16px!important}
  .seasel{padding-top:.4rem;padding-bottom:.4rem}
  #hintDot{min-width:44px;min-height:44px}
  .nnav a.howbtn{min-width:44px;min-height:44px}
  /* the title's tip opens under the whole head, so it never runs off the right edge */
  .ph2row{position:relative}.pnick{position:static}
  .pnick .tip{left:0;max-width:calc(100vw - 2.2rem)}
  /* rows: name, rating, tonight. The ± and the attendance badge live on the profile. */
  .rdv,td.nmc2 .mc.mcp{display:none!important}
  /* and the last-five strip: it lives on the profile (Recent form), and here it pushed the row past the screen */
  td .fs5{display:none}
  td.gh{white-space:normal}td.gh small{display:block;margin:.15rem 0 0}
  /* the four columns fit the screen: headings may wrap, long names truncate a little sooner */
  #board thead th{white-space:normal;line-height:1.2}
  #tb .nmc{max-width:7.6rem}
  #tb .dl.f{white-space:normal;line-height:1.15;display:inline-block;max-width:3.6rem;text-align:right}
  #tb .dl{font-size:.92rem}
}
/* any touch screen, at any width - a phone on its side gets the desktop layout: form controls
   at 16px so an iPhone does not zoom in on a tap, and every small control 44px */
@media(pointer:coarse){
  select,input,textarea,.seasel{font-size:16px!important}
  #hintDot,.nnav a.howbtn{min-width:44px;min-height:44px}
  .howbtn,.seasel,.sorts button,.sortbtn,.achmore,.back,.chip{min-height:44px}
}
/* the smallest phones (320 to 360px): the same four columns, a little tighter */
@media(max-width:360px){
  #board th,#board td{padding-left:.3rem;padding-right:.3rem}
  #board th:first-child,#board td.k{padding-left:.5rem!important}
  #tb .nmc{max-width:5.4rem}
  #tb .av.s{margin-right:.25rem}
  td .chev{display:none}
}
</style></head><body>
<a class="skip" href="#ladder">Skip to the ladder</a>
<header class="top"><div class="w">
<div class="tb"><img src="logo.png" alt="KAVA Social Chess Club" width="112" height="112">
<div class="wm"><b>KAVA Social Chess Club <span>League</span></b><small id="wmSeason"></small></div>
<div class="season" id="seasonTag"></div></div>
<div class="tools">
<div class="srch"><svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="11" cy="11" r="7"/><path d="m20 20-3.5-3.5"/></svg>
<input id="q" type="search" placeholder="Find a player" autocomplete="off" aria-label="Find a player" role="combobox" aria-autocomplete="list" aria-expanded="false" aria-controls="sres"><div class="sres hid" id="sres" role="listbox" aria-label="Players"></div></div>
<div class="tbar"><button class="howbtn red" id="jumpBtn">Standings &darr;</button>
<button class="howbtn" id="histBtn"><span class="lg">Club history</span><span class="sm">History</span></button>
<select class="seasel hid" id="seaSel" aria-label="Pick a season"></select>
<button class="howbtn" id="howBtn"><span class="lg">How ratings work</span><span class="sm">Ratings</span></button></div>
<div class="upd" id="upd"></div></div>
<div id="seasonNote"></div>
<div id="firstNote"></div>
<nav class="tabs" id="tabs" role="tablist" aria-label="Brackets"></nav></div></header>
<div class="sr" id="live" aria-live="polite"></div>
<div class="w">
<main id="board">
<div class="pod" id="pod"></div>
<div id="you"></div>
<div class="sh" id="ladder"><h2 id="bt">Ladder</h2><p id="ladSub">&nbsp;</p></div>
<div class="sortbar" id="sortbar" tabindex="0" aria-label="Sort the table">
<div class="sorts" id="sorts"></div>
<div class="funwrap">
<button class="sortbtn" id="sortBtn" aria-haspopup="true" aria-expanded="false" aria-pressed="false"><b id="sortNow">Just for fun</b><span class="caret">&#9660;</span></button>
<div class="sortmenu hid" id="sortMenu" role="menu" aria-label="Fun ways to sort the ladder"></div>
</div>
</div>
<p class="rule-note" id="sortNote"></p>
<div class="box"><div class="sc"><table><thead><tr>
<th style="padding-left:1rem">#</th><th>Player</th><th class="r">Rating</th><th class="r" id="thMetric">Last night</th><th class="hm">Trend</th><th class="hm">W&ndash;D&ndash;L</th>
</tr></thead><tbody id="tb"></tbody></table></div></div>
<button class="showaway" id="awayBtn"></button>
<div class="box hid" id="awayBox"><table><tbody id="tbAway"></tbody></table></div>
<section class="ln" id="ln"></section>
<div id="race"></div>
<div id="soon"></div>
<div id="ago"></div>
<div class="sh" id="xtHead"><h2>The <span>Crosstable</span></h2><p>Every pair who have met</p></div>
<p class="l">Read across a row. <b>+3</b> means three more wins than losses against that player. Tap a square for the head-to-head.</p>
<button class="xbtn" id="xtBtn">Show the crosstable</button>
<div id="xtWrap" class="hid">
<div class="xt" id="xt"></div>
<div class="xlist" id="xl"></div>
<div class="key">
<span><i style="background:#1B5A3A"></i>Well ahead</span>
<span><i style="background:#132520"></i>Just ahead</span>
<span><i style="background:var(--panel-2);border:1px solid var(--rule-2)"></i>All square</span>
<span><i style="background:#281B12"></i>Just behind</span>
<span><i style="background:#573510"></i>Well behind</span>
<span>&middot; = never played</span></div>
</div>
</main>
<main id="hv" class="hid">
<button class="back" id="hbk">&larr; Back to the ladder</button>
<div class="sh"><h2>The <span>whole story</span></h2><p id="allMeta"></p></div>
<p class="l">Every game the club has a record of. These records begin in <span class="oldkava" role="button" tabindex="0">September 2022</span> &mdash;
the club is older than its paperwork.</p>
<dl class="kpis" id="clubKpis"></dl>
<p class="nfoot" id="nightsLink"></p>
<div class="sh"><h2>The <span>club</span></h2><p>Downtown Bradenton, Florida &middot; since 2021</p></div>
<div class="story">
<p>The club started in 2021, just after COVID, when a handful of players began meeting at Kava
Social in downtown Bradenton. When the original organizer moved on, Harold Gonzalez took over
as director and built it into what it is today.</p>
<p>Stronger players teach the rest. Study nights work through positions as a room. FIDE Masters
come in for lectures and simuls. Anyone who wants rated chess can play US Chess events here.</p>
<p>Harold also opened the club up to the wider game &mdash; the Manasota Chess Center, the Tampa,
St.&nbsp;Petersburg, Orlando and University of Florida chess communities, Chess67 and US Chess
organizers &mdash; and members travel together to tournaments across the state.</p>
<p>The league came later. For years it was just chess nights. The ladder, the brackets and the
ratings grew out of the club, not the other way round.</p>
<p class="pull">It was never about who&rsquo;s best in the room. This is a community that happens to
play chess, and nobody is turned away for being new or rusty.</p>
</div>
<div class="sh"><h2>Night <span>by night</span></h2><p>every club night on record</p></div>
<div class="gwrap" id="clubCharts"></div>
<button class="pmore" id="arcMore" aria-expanded="false">Show Seasons 1&ndash;7 and the all-time table</button>
<div id="arcRest" class="hid">
<div class="sh"><h2>KAVA Social <span>History</span></h2><p id="arcMeta"></p></div>
<p class="l">Seasons 1&ndash;7, the club before this ladder. Old-system ratings, not comparable with today&rsquo;s numbers &mdash; this is the record of what happened. Players still with us link through to their page.</p>
<div class="box"><div class="sc"><table><thead><tr>
<th style="padding-left:1rem">#</th><th>Player</th><th class="r">Old-system rating</th><th class="r hm">Games</th><th class="hm">W&ndash;D&ndash;L</th><th class="hm">Since then</th>
</tr></thead><tbody id="arc"></tbody></table></div></div>
<div class="sh"><h2>All <span>time</span></h2><p>Every era the club has a record of, added together</p></div>
<p class="l">Everyone who played in both eras, with their whole record at the club.</p>
<div class="box"><div class="sc"><table><thead><tr>
<th style="padding-left:1rem">Player</th><th class="r">Games</th><th class="hm">Seasons 1&ndash;7</th><th class="hm">Since then</th><th>All time</th>
</tr></thead><tbody id="alltime"></tbody></table></div></div>
</div>
</main>
<main id="pv" class="hid">
<button class="back" id="bk">&larr; Back to the ladder</button>
<div class="phead2"><div class="ph2row"><div id="pav"></div><div class="pcol"><h1 id="pname"></h1><div class="psub" id="psub"></div><div class="pnick" id="pnick"></div></div><div class="ptro" id="ptro"></div></div><div class="pact" id="pact"></div></div>
<div class="cmpsel scope hid" id="scope"><label for="scopeSel">Showing</label><select id="scopeSel"></select><span class="sn" id="scopeNote"></span><button class="howbtn recapbtn hid" id="recapBtn">Season recap</button></div>
<h2 class="sr" id="pvH2">Player details</h2>
<dl class="kpis" id="kpis"></dl>
<div id="stand"></div>
<h3 class="factsH" id="factsH">Career highlights</h3>
<div class="facts" id="facts"></div>
<div id="upnext"></div>
<div class="gwrap" id="graphs"></div>
<button class="achmore" id="pvMore" hidden></button>
<div id="graphs2"></div>
<div id="graphs3"></div>
</main>
<main id="nv" class="hid"></main>
<main id="aw" class="hid"></main>
<main id="rv" class="hid"></main>
<footer id="foot"></footer>
</div>
<div class="modal" id="how" role="dialog" aria-modal="true" aria-labelledby="howT"><div class="mbox">
<button class="x" id="howX" aria-label="Close">&times;</button>
<h2 id="howT">How the <span>ratings</span> work</h2>
<ul class="faq">
<li>Win and your number goes up. Lose and it goes down.</li>
<li>Beat someone rated higher: big gain. Lose to someone lower: big loss.</li>
<li>The <b>&plusmn;</b> is how settled your number is. It shrinks as you play.</li>
<li>About 8 games gets you on the main table.</li>
<li>Your bracket is set on your first night and lasts the season.</li>
<li>No games for 90 days puts you on the away list. Play once and you are back.</li>
<li>Cups: top three in your bracket on a night. Three games needed.</li>
<li>Places and prizes: see the <a href="#/rules" onclick="closeHow()">bracket rules</a>.</li>
<li>The <b>10+</b>, <b>25+</b>, <b>50+</b> tag by a name: club nights they have come to.</li>
</ul></div></div>
<div class="modal" id="recapM" role="dialog" aria-modal="true" aria-label="Season recap"><div class="mbox rbox">
<button class="x" id="recapX" aria-label="Close">&times;</button>
<canvas id="recapC" width="1080" height="1350"></canvas>
<div class="ract"><button class="howbtn red" id="recapShare">Share</button><button class="howbtn" id="recapSave">Save image</button></div>
</div></div>
<script>
const D=${JSON.stringify(D)};
const $=s=>document.querySelector(s), E=s=>String(s).replace(/[&<>"]/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;"}[c]));
var esc=E;
/* The tab title, kept in one place so a sub-view cannot wander away from
   what the head says. */
const PAGE_TITLE=document.title, CLUB="Kava Social Chess Club";
/* The club predates its records: it started in 2021, the first night anyone
   kept is September 2022. Anything about the club's age counts from here. */
const CLUB_FROM=2021;
/* where and when a club night is, for somebody who has only got the date */
const NIGHT_TIME="8pm", VENUE="Kava Social, 540 13th St W", CLUB_SITE="https://kavasocialchessclub.com/";
const RS=110, IDLE=90, UPSET=150, NAMES=D.names, DATES=D.dates, LASTI=DATES.length-1;
/* One-off nights (the Halloween bracket): their games are rated, but they are not
   season nights - not in the season's count, qualifying, or the Regular. */
const NOCOUNT=new Set(D.nocount||[]), SDATES=DATES.filter(d=>!NOCOUNT.has(d));
/* The ladder is one season. Everything before it is the vault: still in the
   ratings, because Glicko needs the whole run to know what anybody is worth,
   but off the board and counted only where a total is claimed. */
const SEASON=D.season||null, VAULT=D.vault||null;
/* A season that has started by the calendar but has no night in it yet. The
   board is then last season's players at the rating they carry, in the
   bracket they will start in. Up here, not by pool(): the header needs it first. */
const PRESEASON=!!SEASON&&!D.dates.length&&!D.arch;
/* Every season page is one season, season 8 included - it is the first ladder
   era, December 2024 to May 2026. Seasons 1-7 only ever appear added to it, in
   the profile era picker, because the old system's ratings cannot be ranked
   against these. */
const seasonName=n=>"Season "+n;
const SEA=SEASON?seasonName(SEASON.no):"This season";
const seaLower=SEASON?seasonName(SEASON.no).toLowerCase():"this season";
/* ALL includes the one-off visitors, so their games still count towards the
   regulars' records and ratings. P is who the site actually shows. */
const ALL=D.players, P=ALL.filter(p=>!p.gh);
const byN={}, byI={};
ALL.forEach(p=>{ byN[p.n]=p; p.id=NAMES.indexOf(p.n); byI[p.id]=p; });
const fd=s=>s?new Date(s+"T12:00").toLocaleDateString("en-GB",{day:"numeric",month:"long",year:"numeric"}):"—";
const fshort=s=>s?new Date(s+"T12:00").toLocaleDateString("en-GB",{day:"numeric",month:"short"}):"";
const fdate=fd;
const daysBetween=(a,b)=>Math.round((new Date(b+"T12:00")-new Date(a+"T12:00"))/864e5);
const dtx=v=>v>0?"▲ +"+v:v<0?"▼ −"+Math.abs(v):"— 0";
const res=l=>l.s===1?"W":l.s===.5?"D":"L";
const TROPHY_MIN=3;   // a night only counts if you played at least three games
const BYE_FULL_FROM="2026-09-01";   // from here a bye scores a whole point
/* Brackets are assigned by hand, so they come from the club's own workbooks:
   each backup holds the division sheets as they stood on its date. A night uses
   the latest snapshot on or before it, which is how a trophy stays with the
   division the player was actually in when they won it. */
const DIVS=D.divisions.slice();
/* The bracket is the rating band. The numbers come out of the division names,
   so "over 1400" floors at 1400, "U1400" floors at whatever the next bracket
   opens at, and the last one catches everybody else. */
const DIVNUM=DIVS.map(d=>{ const m=String(d).match(/(\d+)/); return m?+m[1]:0 });
const DIVFLOOR=DIVS.map((d,i)=> i===0?DIVNUM[0] : (i+1<DIVS.length?DIVNUM[i+1]:-Infinity));
function bandOf(r){
  for(let i=0;i<DIVS.length;i++) if(r>=DIVFLOOR[i]) return DIVS[i];
  return DIVS[DIVS.length-1];
}
/* The band a player was in going into a given night. Hand-kept bracket sheets
   drifted months behind the ratings and put U1400 cups on 927; this cannot. */
function divAt(name,ni){
  const p=byN[name];
  return p&&p.band?p.band:DIVS[DIVS.length-1];
}
const divRank=d=>{ const i=DIVS.indexOf(d); return i<0?DIVS.length:i };   // 0 is the strongest
const away=p=>!!p.aw||(!p.ac&&p.idle!=null&&p.idle>IDLE);
const awayWhy=p=>p.aw?"taking a break":"no games in "+p.idle+" days";
const slug=n=>n.toLowerCase().replace(/[^a-z0-9]+/g,"-").replace(/^-+|-+$/g,"");
/* somebody who has left the club and is not listed. The build has already
   replaced the name; the number is only there to keep them apart in the data. */
const isVis=n=>/^Visitor \d+$/.test(n);
const anon=n=>isVis(n)?"Visitor":n;
const PICS=(D.pics&&D.pics.length)?new Set(D.pics):null;
const hasPic=n=>PICS?PICS.has(slug(n)):true;
const av=(n,size)=>'<span class="av '+size+(hasPic(n)?'':' noimg')+'" aria-hidden="true"><span>'+E(n.charAt(0).toUpperCase())+'</span>'+
  (hasPic(n)?'<img src="photos/'+slug(n)+'.jpg" alt="" loading="lazy" onload="this.parentNode.classList.add(&quot;has&quot;)">':'')+'</span>';
let NIGHT=[];

/* ---------- everything derived from the games ---------- */
function derive(){
  ALL.forEach(p=>{
    p.log=[]; p.opp={}; p.rec=[0,0,0]; p.wh=[0,0,0]; p.bl=[0,0,0]; p.games=0; p.att={}; p.rb={};
    let prev=p.seed;
    p.hist.forEach(h=>{ p.rb[h[0]]=prev; prev=h[1]; });
    /* The bracket is set on the first night of the season and does not move
       inside it. Break your section's ceiling and you still play for its prize,
       then go up when the next season starts - which is how Harold has always
       run it, and the only version that does not punish improving.

       A newcomer's seed is a number somebody typed rather than a rating anybody
       has tested, so theirs is set by the first night they actually play.
       p.pk is the best rating the club tested last season: a band sticks for two
       seasons, so tanking the end of one cannot open the next in an easier
       bracket. Nothing moves within a season, so nothing can be moved by losing
       on purpose within one either. */
    const entry=p.nw?(p.hist.length?p.hist[0][1]:p.r):p.seed;
    p.entry=entry;
    // the build works the band out once; this only falls back if it is absent
    p.band=p.bd||bandOf(Math.max(entry,p.pk!=null?p.pk:-Infinity));
    p.peak9=Math.max(entry,p.r,p.pk!=null?p.pk:-Infinity);
    p.hist.forEach(h=>{ p.peak9=Math.max(p.peak9,h[1]) });
    p.up=divRank(bandOf(p.r))<divRank(p.band);   // earned a move up next season
    p.d=p.band;
  });
  const rb=(p,ni)=>p.rb[ni]!=null?p.rb[ni]:p.seed;
  D.games.forEach(g=>{
    const ni=g[0], w=byI[g[1]], b=byI[g[2]], r=g[3]; if(!w||!b) return;
    const sw=r==="w"?1:r==="b"?0:.5, k=sw===1?0:sw===.5?1:2;
    w.log.push({ni,o:b.n,orat:rb(b,ni),mrat:rb(w,ni),s:sw,c:"w"});
    b.log.push({ni,o:w.n,orat:rb(w,ni),mrat:rb(b,ni),s:1-sw,c:"b"});
    w.games++; b.games++; w.att[ni]=1; b.att[ni]=1;
    w.rec[k]++; b.rec[2-k]++; w.wh[k]++; b.bl[2-k]++;
    (w.opp[b.n]=w.opp[b.n]||[0,0,0])[k]++; (b.opp[w.n]=b.opp[w.n]||[0,0,0])[2-k]++;
  });
  /* Each bye carries what it was worth: the club's software awards a whole
     point for a real one and a half for a requested one, and only the standings
     page ever showed the whole ones. */
  const byeOf={};
  D.byes.forEach(a=>{ const p=byI[a[1]]; if(!p) return;
    p.att[a[0]]=1;
    const at=byeOf[a[0]]=byeOf[a[0]]||{};
    at[p.n]=(at[p.n]||0)+(a[2]!=null?a[2]:0.5); });
  NIGHT=DATES.map((d,i)=>({pts:{},g:{},ni:i}));
  ALL.forEach(p=>p.log.forEach(l=>{ const N=NIGHT[l.ni]; N.pts[p.n]=(N.pts[p.n]||0)+l.s; N.g[p.n]=(N.g[p.n]||0)+1 }));
  /* No date rule any more: what a bye was worth is recorded with it. */
  Object.keys(byeOf).forEach(ni=>{ const N=NIGHT[ni];
    Object.keys(byeOf[ni]).forEach(n=>{ N.pts[n]=(N.pts[n]||0)+byeOf[ni][n]; N.byes=(N.byes||0)+1 }) });
  NIGHT.forEach(N=>{
    N.table=Object.keys(N.pts).map(n=>[n,N.pts[n],N.g[n]]).sort((a,b)=>b[1]-a[1]||a[2]-b[2]);
    N.place={}; N.table.forEach((row,i)=>{ N.place[row[0]]=(i>0&&N.table[i-1][1]===row[1])?N.place[N.table[i-1][0]]:i+1 });
    // and again within each bracket, which is where the trophies come from
    N.sec={}; N.secDiv={}; const byDiv={};
    N.table.forEach(row=>{ const p=byN[row[0]]; if(!p||p.gh||row[2]<TROPHY_MIN) return;
      const d=divAt(p.n,N.ni);
      N.secDiv[row[0]]=d; (byDiv[d]=byDiv[d]||[]).push(row) });
    Object.keys(byDiv).forEach(d=>{ let place=0, prev=null;
      byDiv[d].forEach((row,i)=>{ if(prev===null||row[1]!==prev){ place=i+1; prev=row[1] } N.sec[row[0]]=place }) });
  });
  const cut=new Date(D.date+"T12:00"); cut.setDate(cut.getDate()-90); const cutS=cut.toISOString().slice(0,10);
  ALL.forEach(p=>{
    const lg=p.log, hl=p.hist.length;
    const nightsIn=Object.keys(p.att).map(Number).sort((a,b)=>a-b);
    p.cons=nightsIn.length;
    p.lastNi=nightsIn.length?nightsIn[nightsIn.length-1]:null;
    p.last=p.lastNi!=null?DATES[p.lastNi]:null;
    p.idle=p.last?daysBetween(p.last,D.date):null;
    p.played=!!(lg.length&&lg[lg.length-1].ni===LASTI);
    p.delta=p.played?(hl>=2?p.hist[hl-1][1]-p.hist[hl-2][1]:p.r-p.seed):null;
    p.form=lg.slice(-20).map(res).join("");
    const all=lg.map(res); let best=0,cur=0; all.forEach(x=>{ cur=x==="W"?cur+1:0; if(cur>best) best=cur });
    let tail=0; for(let i=all.length-1;i>=0&&all[i]==="W";i--) tail++;
    p.streak=[best,tail];
    const BANDS=[["Much stronger",150,9999],["Stronger",50,150],["Even",-50,50],["Weaker",-150,-50],["Much weaker",-9999,-150]];
    const ni0=lg.length?lg[0].ni:-1; lg.forEach(l=>{ l.first=l.ni===ni0 });
    p.bands=BANDS.map(b=>{ const o=[b[0],0,0,0]; lg.forEach(l=>{ if(l.first&&lg.length>4) return; const gap=l.orat-l.mrat; if(gap>=b[1]&&gap<b[2]) o[l.s===1?1:l.s===.5?2:3]++ }); return o });
    const nn={}; lg.forEach(l=>{ const e=nn[l.ni]=nn[l.ni]||[0,0,0]; e[l.s===1?0:l.s===.5?1:2]++ });
    const hmap={}; p.hist.forEach(h=>hmap[h[0]]=h[1]);
    p.nightly=Object.keys(nn).map(Number).sort((a,b)=>a-b).map(ni=>{
      const N=NIGHT[ni]; return {ni, d:DATES[ni], delta:(hmap[ni]!=null?hmap[ni]:p.r)-rb(p,ni), w:nn[ni][0], dr:nn[ni][1], l:nn[ni][2],
        pts:N.pts[p.n]||0, place:N.place[p.n]||0, of:N.table.length, first:ni===lg[0].ni};
    });
    let pk=null, lo=null; p.hist.forEach(h=>{ if(!pk||h[1]>pk[1]) pk=h; if(!lo||h[1]<lo[1]) lo=h });
    p.peak=pk?[pk[1],DATES[pk[0]]]:null; p.low=lo?[lo[1],DATES[lo[0]]]:null;
    p.avgOpp=lg.length?Math.round(lg.reduce((s,l)=>s+l.orat,0)/lg.length):null;
    p.upsets=lg.filter(l=>l.s===1&&!(l.first&&lg.length>4)&&l.orat-l.mrat>=UPSET).length;
    p.nem=null; p.vic=null;
    Object.keys(p.opp).forEach(o=>{ const a=p.opp[o], g=a[0]+a[1]+a[2]; if(g<3) return; const net=a[0]-a[2];
      if(!p.nem||net<p.nem[4]) p.nem=[o,a[0],a[1],a[2],net]; if(!p.vic||net>p.vic[4]) p.vic=[o,a[0],a[1],a[2],net]; });
    p.first=lg.length?DATES[lg[0].ni]:null;
    const prior=p.hist.filter(h=>DATES[h[0]]<=cutS);
    /* Most improved is for the two lower brackets only. Harold's call: at the
       top a three-month swing says more about which nights people turned up to
       than about anyone getting better, and it crowds out the players the
       measure is actually for. */
    p.imp=(prior.length>=3&&p.rd<=RS&&p.games>=12&&p.d!==DIVS[0])?p.r-prior[prior.length-1][1]:null;
    p.trophies=[0,0,0]; p.trophyNights=[]; p.byDiv={};
    NIGHT.forEach((N,ni)=>{ const pl=N.sec[p.n];
      if(pl>=1&&pl<=3){
        const d=N.secDiv[p.n]||p.d;
        p.trophies[pl-1]++; p.trophyNights.push([ni,pl,d]);
        (p.byDiv[d]=p.byDiv[d]||[0,0,0])[pl-1]++;
      } });
    // the strongest bracket they have ever taken a cup in
    p.topDiv=Object.keys(p.byDiv).sort((a,b)=>divRank(a)-divRank(b))[0]||p.d;
    p.recent=lg.slice(-10).reverse();
    p.bigNight=0; p.nightly.forEach(n=>{ if(!n.first&&n.delta>p.bigNight) p.bigNight=n.delta });
  });
}
derive();

/* ---------- state + routing ---------- */
let div="all", sortK="r", showAway=false, CUR=null, RIVAL=null, boardHash="", boardScroll=0, xtShown=false;
const shortDiv=d=>{ if(d==="all") return "Club"; const m=/^over ([0-9]+)$/i.exec(d); if(m) return m[1]+"+"; const u=/^under ([0-9]+)$/i.exec(d); if(u) return "U"+u[1]; return d };
const DIVNAME={"over 1400":"Over 1400 ELO","U1400":"Under 1400 ELO","U1000":"Under 1000 ELO"};
/* the bands are read out of their own names, so the old era's Over 1000 /
   U1000 / U800 read the same way as today's three */
const longDiv=d=>{ if(d==="all") return "Whole Club";
  let m=/^over[ _]?(\d+)$/i.exec(d); if(m) return "Over "+m[1]+" ELO";
  m=/^u(?:nder)?[ _]?(\d+)$/i.exec(d); if(m) return "Under "+m[1]+" ELO";
  return DIVNAME[d]||d.charAt(0).toUpperCase()+d.slice(1) };
function stateHash(){ const a=[]; if(div!=="all") a.push("b",div); if(sortK!=="r") a.push("sort",sortK); return a.length?"#/"+a.map(encodeURIComponent).join("/"):"" }
function go(h){ if(location.hash===h||(h===""&&!location.hash)){ route(); return } location.hash=h }
function route(){
  const parts=location.hash.replace(/^#[/]?/,"").split("/").map(s=>{ try{return decodeURIComponent(s)}catch(e){return s} }).filter(Boolean);
  if(parts[0]==="p"&&byN[parts[1]]&&!byN[parts[1]].gh){ showProfile(parts[1], parts[2]==="vs"&&byN[parts[3]]&&!byN[parts[3]].gh?parts[3]:null); return }
  if(parts[0]==="history"){ showHistory(); return }
  if(parts[0]==="night"&&parts[1]){ showNight(parts[1]); return }
  if(parts[0]==="awards"){ showAwards(parts[1]?+parts[1]:null); return }
  if(parts[0]==="rules"){ showRules(); return }
  let i=0, nd="all", ns="r";
  while(i<parts.length){ if(parts[i]==="b"&&(parts[i+1]==="all"||D.divisions.indexOf(parts[i+1])>=0)){ nd=parts[i+1]; i+=2 }
    else if(parts[i]==="sort"&&SORTS.some(s=>s.k===parts[i+1])){ ns=parts[i+1]; i+=2 } else i++; }
  div=nd; sortK=ns;
  showBoard();
}
window.addEventListener("hashchange",route);

/* ---------- header ---------- */
(function(){
  const today=new Date().toISOString().slice(0,10);
  const fresh=D.built&&daysBetween(D.built,today)<=2;
  $("#upd").className="upd"+(fresh?" fresh":"");
  $("#upd").innerHTML='<span class="u1">Updated <b class="d">'+fshort(D.built)+'</b> &middot; last night <b>'+fshort(D.date)+'</b></span>'+
    (D.next&&!D.arch?'<br>Next night <b>'+new Date(D.next+"T12:00").toLocaleDateString("en-GB",{weekday:"short"})+' '+fshort(D.next)+'</b> &middot; '+NIGHT_TIME+
      ' &middot; <a href="'+CLUB_SITE+'">'+VENUE+'</a>':'');
  { const w=$("#wmSeason"); if(w) w.innerHTML="Season <b>"+(SEASON?SEASON.no:"")+"</b>"; }
  /* Which season this page is, worked out rather than typed into the masthead:
     a hand-written "Season 10 up next" is right for exactly one season. */
  { const arch=D.arch||null, now=new Date(Date.now()-new Date().getTimezoneOffset()*60000).toISOString().slice(0,10);   // the club's date, not UTC's
    const over=!arch&&SEASON&&now>=SEASON.to;
    const tag=$("#seasonTag"), note=$("#seasonNote"), past=$("#seaSel");
    // once a season is over by the calendar the header names the next one; only
    // the board keeps the old season's final standings until its first night
    if(over){ const w=$("#wmSeason"); if(w) w.innerHTML="Season <b>"+(SEASON.no+1)+"</b>"; }
    const first=D.next?(D.next===now?"tonight":fshort(D.next)):"soon";
    if(tag) tag.innerHTML=arch?'<b>Final</b><small>standings</small>'
      :(over||PRESEASON)?'<b>First night</b><small>'+first+'</small>'
      :SEASON?'<b>Night '+SDATES.length+'</b><small>of about '+seasonExpected()+'</small>':'';
    if(note) note.innerHTML=arch
      ?'This is how '+seasonName(arch)+' finished. <a href="#/awards">Season awards</a> &middot; <a href="./">Back to the current season &rarr;</a>'
      :PRESEASON?'Season '+SEASON.no+' starts '+(D.next===now?'<b>tonight</b>':D.next?'<b>'+fd(D.next)+'</b>':'soon')+
            '. Ratings carry over from Season '+(SEASON.no-1)+', so this is where everyone starts.'
      :over?'Season '+(SEASON.no+1)+' starts '+(D.next===now?'<b>tonight</b>':D.next?'<b>'+fd(D.next)+'</b>':'soon')+
            '. Until the first results are in, this is how Season '+SEASON.no+' finished.':'';
    // one line for somebody's first visit, gone the first time they tap a name
    { const f=$("#firstNote"); let seen=false; try{ seen=localStorage.getItem("kv-first")==="1" }catch(e){}
      const done=()=>{ try{ localStorage.setItem("kv-first","1") }catch(e){} if(f) f.innerHTML="" };
      if(f&&!seen&&!arch&&!location.hash)
        f.innerHTML='<span>New here? Tap your name, then <b>This is me</b>.</span><button id="firstX" aria-label="Got it">&times;</button>';
      document.addEventListener("click",e=>{ if(e.target.closest("#firstX")||e.target.closest("[data-n]")) done() },true);
      addEventListener("hashchange",()=>{ if(location.hash.indexOf("#/p/")===0) done() }); }
    // one picker for every season with standings: the current one, then each frozen season
    if(past&&(D.past||[]).length){ const cur=SEASON?SEASON.no:0;
      past.innerHTML='<option value="./"'+(arch?'':' selected')+'>'+'Season '+cur+'</option>'+
        (D.past||[]).slice().reverse().map(n=>'<option value="season-'+n+'.html"'+(n===arch?' selected':'')+'>'+seasonName(n)+'</option>').join("");
      past.classList.remove("hid");
      past.onchange=function(){ if(this.value) location.href=this.value } }
    if(arch){ const j=$("#jumpBtn"); if(j) j.classList.remove("red") }
  }
  { const l=$("#ladSub"); if(l) l.textContent=SEA+" · tap a name"; }
  $("#foot").innerHTML="KAVA Social Chess Club &middot; "+seaLower+": "+D.games.length+" games across "+DATES.length+" club night"+(DATES.length===1?"":"s")+
    ((D.past||[]).length?" &middot; earlier: "+(D.past||[]).slice().reverse().slice(0,4).map(n=>'<a href="season-'+n+'.html">'+seasonName(n)+'</a>').join(", ")+
      ((D.past||[]).length>4?" and "+((D.past||[]).length-4)+" more":""):"")+
    ' &middot; <a href="#/rules">Rules</a>'+
    " &middot; ratings recalculated from every game &middot; built "+fd(D.built)+
    ' <button id="hintDot" aria-label="A hint" title="">&bull;</button>';
})();
const TABART=D.tabart||[];
const tabSlug=d=>d==="all"?"all":slug(d);
const TABS=[{i:"all"}].concat(D.divisions.map(d=>({i:d})));
const artOK=TABS.every(t=>TABART.indexOf(tabSlug(t.i))>=0);
if(artOK) $("#tabs").classList.add("art");
$("#tabs").innerHTML=TABS.map(t=>{
  // the count is who the tab opens onto: this season's players, or before its
  // first night last season's. Same rule as pool(), written out because pool()
  // is defined further down and this runs first.
  const played=P.filter(p=>PRESEASON?(!p.gh&&p.ls>0):p.games>0);
  const n=t.i==="all"?played.length:played.filter(p=>p.d===t.i).length;
  const art=artOK?'<i class="ta" style="background-image:url(tabs/'+tabSlug(t.i)+'.png)"></i>':'';
  return '<button role="tab" data-d="'+E(t.i)+'" aria-selected="false" aria-controls="ladder" aria-label="'+E(longDiv(t.i))+', '+n+' players">'+art+
    '<span class="lg">'+E(longDiv(t.i))+'</span><span class="sm">'+E(shortDiv(t.i))+'</span>'+
    '<span class="n">'+n+(artOK?' players':'')+'</span></button>'}).join("");
$("#tabs").onclick=e=>{ const b=e.target.closest("[data-d]"); if(!b) return; div=b.dataset.d; go(stateHash()); $("#live").textContent=longDiv(div)+" ladder"; };
let howOpener=null;
function closeHow(){ const was=$("#how").classList.contains("open"); $("#how").classList.remove("open"); if(was&&howOpener){ howOpener.focus(); howOpener=null } }
$("#howBtn").onclick=function(){ howOpener=this; $("#how").classList.add("open"); $("#howX").focus() };
$("#howX").onclick=closeHow;
$("#how").onclick=e=>{ if(e.target===$("#how")) closeHow() };
document.addEventListener("keydown",e=>{ if(e.key==="Escape"){ closeHow(); hideSearch();
  const m=document.getElementById("sortMenu"); if(m&&!m.classList.contains("hid")){ m.classList.add("hid"); $("#sortBtn").setAttribute("aria-expanded","false"); $("#sortBtn").focus() } } });

/* ---------- search ---------- */
const ARC=D.archive, ARCBY=Object.fromEntries((ARC?ARC.players:[]).map(p=>[p.n,p]));
const stillPlaying=Object.fromEntries(Object.entries(ARC?ARC.link:{}).map(([c,a])=>[a,c]));
let sIdx=0;
function searchHits(q){
  q=q.trim().toLowerCase(); if(!q) return [];
  const hit=[];
  P.forEach(p=>{ const i=p.n.toLowerCase().indexOf(q); if(i>=0) hit.push({p, w:i===0?0:1}) });
  hit.sort((a,b)=>a.w-b.w||b.p.r-a.p.r);
  const out=hit.slice(0,6).map(h=>({n:h.p.n, sub:(h.p.d?longDiv(h.p.d):"")+" · "+h.p.r+(away(h.p)?" · away":h.p.rd>RS?" · settling":"")}));
  if(out.length<6&&ARC) ARC.players.forEach(a=>{ if(out.length>=6||stillPlaying[a.n]) return; if(a.n.toLowerCase().indexOf(q)>=0) out.push({n:a.n, sub:"seasons 1–7 only", arc:true}) });
  return out;
}
function drawSearch(){
  const q=$("#q").value, hits=searchHits(q), box=$("#sres");
  if(!q.trim()){ hideSearch(); return }
  box.classList.remove("hid"); $("#q").setAttribute("aria-expanded","true");
  box.innerHTML=hits.length?hits.map((h,i)=>'<button role="option" aria-selected="'+(i===sIdx)+'" data-n="'+E(h.n)+'"'+(h.arc?' data-arc="1"':'')+' class="'+(i===sIdx?"on":"")+'"><b>'+E(h.n)+'</b><span>'+E(h.sub)+'</span></button>').join(""):'<div class="no">No one by that name.</div>';
}
function hideSearch(){ $("#sres").classList.add("hid"); $("#q").setAttribute("aria-expanded","false"); sIdx=0 }
function pickSearch(b){ if(!b) return; $("#q").value=""; hideSearch(); $("#q").blur();
  if(b.dataset.arc){ location.hash="#/history"; setTimeout(()=>{ const tr=$("#arc").querySelector('tr[data-arc="'+CSS.escape(b.dataset.n)+'"]'); if(tr){ tr.scrollIntoView({block:"center"}); tr.style.outline="2px solid var(--scarlet)" } },80) } else openProfile(b.dataset.n) }
$("#q").oninput=function(){ sIdx=0;
  if(searchEgg(this.value)){ this.value=""; hideSearch(); this.blur(); return }
  drawSearch() };
$("#q").onfocus=drawSearch;
$("#q").onkeydown=e=>{ const bs=[...$("#sres").querySelectorAll("button")];
  if(e.key==="ArrowDown"){ sIdx=Math.min(bs.length-1,sIdx+1); drawSearch(); e.preventDefault() }
  else if(e.key==="ArrowUp"){ sIdx=Math.max(0,sIdx-1); drawSearch(); e.preventDefault() }
  else if(e.key==="Enter"){ pickSearch(bs[sIdx]||bs[0]); e.preventDefault() } };
$("#sres").onmousedown=e=>{ const b=e.target.closest("button[data-n]"); if(b){ e.preventDefault(); pickSearch(b) } };
document.addEventListener("click",e=>{ if(!e.target.closest(".srch")) hideSearch() });

/* ---------- board ---------- */
const pct=(w,d,g)=>g?Math.round((w+d/2)/g*100):0;
/* A season's ladder is the people who played it. Somebody who missed the
   whole season keeps their rating and their page, but is not on the board. */
/* A finished season's places need half its nights (a night with a game in
   it, half rounded up - as champions() counts them in the builder). */
const FINAL=!!D.arch||(!!SEASON&&!PRESEASON&&new Date(Date.now()-new Date().getTimezoneOffset()*60000).toISOString().slice(0,10)>=SEASON.to);
const NEED=Math.ceil((FINAL?SDATES.length:seasonExpected())/2);
const LEFT=FINAL?0:Math.max(0,seasonExpected()-SDATES.length);
/* season nights with a game in them; ds is the dates the log's night numbers point into */
const gameNights=(p,ds)=>{ ds=ds||DATES; const s={}; p.log.forEach(l=>{ if(!NOCOUNT.has(ds[l.ni])) s[l.ni]=1 }); return Object.keys(s).length };
/* a finished season: made half its nights. A live one: can still make it. Anyone who
   can't drops below the line on the ladder and out of the prize race. */
const qualifies=p=>gameNights(p)+LEFT>=NEED;
const NQ_NOTE="Didn\u2019t qualify";
const pool=()=>P.filter(p=>(PRESEASON?(!p.gh&&p.ls>0):p.games>0)&&(div==="all"||p.d===div));
const rank=()=>pool().filter(p=>!away(p)&&p.rd<=RS);
const prov=()=>pool().filter(p=>!away(p)&&p.rd>RS);
const gone=()=>pool().filter(away);
const SORTS=[
 {k:"r", ic:"🏆", t:"Rating",         col:"Last night", val:p=>p.r, show:null, note:""},
 {k:"win", ic:"🎯", t:"Win rate",       col:"Win rate",   val:p=>pct(p.rec[0],p.rec[1],p.games), show:p=>pct(p.rec[0],p.rec[1],p.games)+"%", min:8, note:"Draws count half. Fewer than 8 games drops to the bottom."},
 {k:"g", ic:"♟️", t:"Games played",   col:"Games",      val:p=>p.games, show:p=>p.games, note:"Every game this season."},
 {k:"imp", ic:"📈", t:"Most improved",  col:"3 months",   val:p=>p.imp==null?-9999:p.imp,
   show:p=>p.imp!=null?(p.imp>0?"+"+p.imp:p.imp)
     :'<span style="font-size:.7rem;color:var(--ink-3)">'+(p.d===DIVS[0]?"—":"settling")+'</span>',
   sign:p=>p.imp||0, note:"Change over the last 90 days, for the two lower brackets. Settled ratings only, at least 12 games."},
 {k:"con", ic:"🪑", t:"Most consistent",col:"Nights", fun:true,    val:p=>p.cons||0, show:p=>(p.cons||0)+" of "+DATES.length, note:"Club nights turned up to."},
 {k:"blk", ic:"♚", t:"Best as Black",  col:"As Black", fun:true,  val:p=>{const g=p.bl[0]+p.bl[1]+p.bl[2];return g?pct(p.bl[0],p.bl[1],g):-1},
   show:p=>{const g=p.bl[0]+p.bl[1]+p.bl[2];return g?pct(p.bl[0],p.bl[1],g)+"%":"—"}, min:6, note:"Score with the Black pieces. Fewer than 6 games as Black drops to the bottom."},
 {k:"ups", ic:"⚡", t:"Giant killer", col:"Upsets", fun:true, val:p=>p.upsets, min:4,
   show:p=>p.upsets>0?p.upsets:'<span style="color:var(--ink-3)">0</span>',
   note:"Wins over someone rated 150 or more above you. The lower you are, the more chances you get."},
 {k:"up", ic:"🥊", t:"Punching up", col:"Who you play", fun:true, min:8,
   val:p=>p.avgOpp?p.avgOpp-p.r:-9999, sign:p=>p.avgOpp?p.avgOpp-p.r:0,
   show:p=>{ if(!p.avgOpp) return "—"; const v=p.avgOpp-p.r; return (v>0?"+":"")+v },
   note:"How much stronger your average opponent has been than you. Take on the tough ones."},
 {k:"opps", ic:"🌍", t:"Plays everyone", col:"Opponents", fun:true, min:4,
   val:p=>Object.keys(p.opp).length, show:p=>Object.keys(p.opp).length,
   note:"Different people you have faced. Turn up, say yes to a game, climb this one."},
 {k:"big", ic:"🚀", t:"Best night", col:"Best night", fun:true, min:4,
   val:p=>p.bigNight, sign:p=>p.bigNight,
   show:p=>p.bigNight>0?"+"+p.bigNight:'<span style="color:var(--ink-3)">—</span>',
   note:"Biggest rating jump in a single night. One good evening is all it takes."},
 {k:"peace", ic:"🤝", t:"Peacemaker", col:"Draws", fun:true, min:6,
   val:p=>p.rec[1], show:p=>p.rec[1],
   note:"Games that ended in a handshake."},
 {k:"cab", ic:"🏆", t:"Trophy cabinet", col:"Top three", fun:true, min:1,
   val:p=>p.trophies[0]*1e6+p.trophies[1]*1e3+p.trophies[2], show:p=>trophyLine(p),
   note:"Nights finished in the top three of the bracket you were in at the time."},
 {k:"form3", ic:"🔥", t:"On form", col:"Last 3 nights", fun:true, min:4,
   val:p=>form3(p).v, show:p=>{ const f=form3(p); return f.g?f.v+"%":"—" },
   note:"Score over the last three nights you played, whoever you are."}
];
function form3(p){
  const n=p.nightly.slice(-3); let s=0,g=0;
  n.forEach(x=>{ s+=x.w+x.dr/2; g+=x.w+x.dr+x.l });
  return g?{v:Math.round(s/g*100),g:g}:{v:-1,g:0};
}
const SORT=()=>SORTS.find(s=>s.k===sortK);
/* ties on rating: the player with more games, then the name */
function byRating(a,b){ return b.r-a.r||b.games-a.games||a.n.localeCompare(b.n) }
function orderOf(list){
  const s=SORT(); if(s.k==="r") return [...list].sort(byRating);
  const enough=p=>!s.min||p.games>=s.min;
  return [...list].sort((a,b)=>{ const ea=enough(a), eb=enough(b); if(ea!==eb) return ea?-1:1; return s.val(b)-s.val(a)||b.r-a.r });
}
function spark(p){
  const d=(p.nightly.length>1?p.nightly.filter(n=>!n.first):p.nightly).slice(-12); if(!d.length) return "";
  const mx=Math.max(20,...d.map(n=>Math.abs(n.delta))); const W=60,H=18,bw=W/12;
  return '<svg class="spk" viewBox="0 0 '+W+' '+H+'" aria-hidden="true"><line x1="0" y1="9" x2="'+W+'" y2="9" stroke="#343A40"/>'+
    d.map((n,i)=>{ const h=Math.max(1.5,Math.abs(n.delta)/mx*8), x=(12-d.length+i)*bw+1, y=n.delta>=0?9-h:9;
      return '<rect x="'+x+'" y="'+y+'" width="'+(bw-2)+'" height="'+h+'" fill="'+(n.delta>0?"#3BC79A":n.delta<0?"#F0883E":"#4A5058")+'"/>' }).join("")+'</svg>';
}
function metricCell(p){
  const s=SORT();
  if(!s.show){
    const ln=p.nightly[p.nightly.length-1];
    // their first night at the club, ever - not the first this season: the seed
    // settling, not points lost. nw = no rating from before this season.
    if(p.played&&p.nw&&p.nightly.length===1&&ln&&ln.ni===LASTI) return '<span class="dl f">first night</span>';
    return p.played&&p.delta!=null?'<span class="dl '+(p.delta>0?"u":p.delta<0?"d":"f")+'">'+dtx(p.delta)+'</span>':'<span class="dl f">—</span>';
  }
  let cls="";
  if(s.sign){ const v=s.sign(p); cls=v>0?"u":v<0?"d":"f" }
  return '<span class="dl '+cls+'">'+s.show(p)+'</span>';
}
function row(p,i,kind,ctx){
  ctx=ctx||{};
  return '<tr data-n="'+E(p.n)+'" tabindex="0" role="button" class="'+(kind==="r"&&i<3?"one":kind==="p"?"pv":"")+(p.n===meName()?" me":"")+'">'+
   '<td class="k">'+(kind==="r"?(i+1)+(ctx.prev&&!FINAL?moveMark(p,i,ctx.prev):""):"·")+'</td>'+
   '<td class="nmc2"><span class="avw">'+av(p.n,"s")+clubBadge(p.n).replace('class="mc','class="mcp mc')+'</span><span class="nmc">'+E(p.n)+'</span>'+clubBadge(p.n)+'<span class="chev">›</span>'+
     '</td>'+
   '<td class="r">'+(kind==="p"?settleCell(p):'<span class="rat">'+p.r+'</span><span class="rdv">±'+p.rd+'</span>')+(ctx.gap>0?'<span class="gap">'+ctx.gap+' behind</span>':'')+'</td>'+
   '<td class="r">'+metricCell(p)+form5(p)+'</td>'+
   '<td class="hm">'+spark(p)+'</td>'+
   '<td class="wdl hm">'+p.rec[0]+'<i>–</i>'+p.rec[1]+'<i>–</i>'+p.rec[2]+'</td></tr>';
}
function sortFade(){ const s=$("#sortbar"); if(!s) return; const more=s.scrollWidth>s.clientWidth+2;
  s.classList.toggle("more",more); s.classList.toggle("end",more&&s.scrollLeft+s.clientWidth>=s.scrollWidth-2) }
$("#sortbar").addEventListener("scroll",sortFade,{passive:true}); addEventListener("resize",sortFade);
function draw(){
  const rk=orderOf(rank()), pv=orderOf(prov()), gn=orderOf(gone());
  setTimeout(sortFade,0);
  [...$("#tabs").children].forEach(x=>x.setAttribute("aria-selected",x.dataset.d===div));
  // on a phone the tiles are one sideways row: keep the picked one in view, without moving the page
  { const T=$("#tabs"), s=T.querySelector("[aria-selected=true]");
    if(s&&T.scrollWidth>T.clientWidth){ const l=s.offsetLeft-T.offsetLeft; if(l<T.scrollLeft||l+s.offsetWidth>T.scrollLeft+T.clientWidth) T.scrollLeft=Math.max(0,l-8) } }
  const cur=SORT();
  $("#sorts").innerHTML=SORTS.filter(s=>!s.fun).map(s=>'<button data-s="'+s.k+'" aria-pressed="'+(s.k===sortK)+'">'+s.t+'</button>').join("");
  $("#sortNow").textContent=cur.fun?cur.ic+" "+cur.t:"Just for fun";
  $("#sortBtn").setAttribute("aria-pressed",cur.fun?"true":"false");
  $("#sortMenu").innerHTML='<h4>Anyone can win these</h4>'+SORTS.filter(s=>s.fun).map(s=>
    '<button role="menuitemradio" data-s="'+s.k+'" aria-checked="'+(s.k===sortK)+'">'
    +'<span class="ic" aria-hidden="true">'+s.ic+'</span><span><b>'+s.t+'</b><small>'+s.note+'</small></span></button>').join("");
  $("#thMetric").textContent=SORT().col;
  $("#sortNote").textContent=SORT().k==="r"?(SEASON?(NEED?"Places need "+NEED+" of "+(FINAL?SDATES.length:seasonExpected())+" nights. ":"Places need half the season’s nights. "):"")+"Ties: more games, then name."
      :(SORT().note||"");
  $("#awayBtn").innerHTML=gn.length?(showAway?"Hide the "+gn.length+" away":"Show "+gn.length+" away — not on the board right now"):"";
  $("#awayBtn").style.display=gn.length?"":"none";
  $("#awayBox").classList.toggle("hid",!(gn.length&&showAway));
  $("#bt").innerHTML=(div==="all"?"Club":E(longDiv(div)))+' <span>Ladder</span>';
  const prev=prevRanks(div), byR=SORT().k==="r";
  // ranked by rating: places go to those who qualify (or still can); the rest wait below a line
  const rq=byR?rk.filter(qualifies):rk, rn=byR?rk.filter(p=>!qualifies(p)):[];
  $("#tb").innerHTML=rq.map((p,i)=>row(p,i,"r",{prev, gap:byR&&i>0?rq[i-1].r-p.r:0})).join("")
   +(rn.length?'<tr><td colspan="6" class="gh">\uD83D\uDEAB '+(FINAL?'Didn\u2019t qualify':'Can\u2019t qualify this season')+
      '<small>'+(FINAL?'under '+NEED+' of the '+SDATES.length+' nights':'can\u2019t reach '+NEED+' of the '+seasonExpected()+' nights')+' \u00b7 <a href="#/rules/placing">Rules</a></small></td></tr>'+
      rn.map(p=>row(p,0,"nq")).join(""):"")
   +(pv.length?'<tr><td colspan="6" class="gh">🌱 Still settling in<small>new numbers are a guess for the first few nights</small></td></tr>'+pv.map(p=>row(p,0,"p")).join(""):"");
  $("#tbAway").innerHTML=gn.length?'<tr><td colspan="6" class="gh">💤 Away<small>not on the board at the moment — one night brings them back</small></td></tr>'+gn.map(p=>row(p,0,"g")).join(""):"";
  // on Whole Club the top three are always the top bracket's, so that view shows
  // each bracket's leader instead - the three people the prizes are between
  const leaders=div==="all"?D.divisions.map(d=>({p:rankedIn(d)[0],d})).filter(x=>x.p)
                           :[...rank()].filter(qualifies).sort(byRating).slice(0,3).map((p,i)=>({p,i}));
  $("#pod").innerHTML=leaders.map((x,i)=>{ const p=x.p, lab=x.d?longDiv(x.d)+" leader":"number "+(i+1)+" in "+longDiv(div);
    return '<button class="pc p'+(x.d?1:i+1)+'" data-n="'+E(p.n)+'" aria-label="'+E(p.n)+', '+E(lab)+'">'+
   '<span class="pcav">'+av(p.n,"m")+'</span>'+
   '<span class="pcw"><span class="nm">'+E(p.n)+'</span>'+
   '<span class="rt">'+(x.d?'<i class="pcb">'+E(shortDiv(x.d))+'</i>':'')+p.r+'<sub>±'+p.rd+'</sub></span></span></button>' }).join("");
  fitPodium();
  drawLastNight();
  drawYou(); drawRace(); drawSoon(); drawYearAgo();
  if(xtShown) cross();
}

/* ---------- you, movement, form, the race ---------- */
const ME_KEY="kv-me";
function ordinal(n){ const s=["th","st","nd","rd"], v=n%100; return n+(s[(v-20)%10]||s[v]||s[0]) }
function meName(){ try{ const n=localStorage.getItem(ME_KEY); return n&&byN[n]&&!byN[n].gh?n:"" }catch(e){ return "" } }
function setMe(n){ try{ if(n) localStorage.setItem(ME_KEY,n); else localStorage.removeItem(ME_KEY) }catch(e){} }
function rankedIn(d){ return P.filter(p=>p.games>0&&!p.gh&&(d==="all"||p.d===d)&&!away(p)&&p.rd<=RS&&qualifies(p)).sort(byRating) }
/* where everyone stood before the latest night: their rating and ± as of the night before it */
function prevRanks(d){
  if(DATES.length<2) return null;
  // the same table as tonight's, one night earlier: on the board (a game by
  // then), not away, settled - or everyone looks like they climbed past the
  // people who never played this season. Only tonight's qualifiers, so dropping
  // below the line moves nobody up.
  const was=[]; P.forEach(p=>{ if(p.gh||away(p)||!qualifies(p)||(d!=="all"&&p.d!==d)||!p.log.some(l=>l.ni<LASTI)) return;
    let h=null; p.hist.forEach(x=>{ if(x[0]<LASTI) h=x }); if(h&&h[2]<=RS) was.push({n:p.n,r:h[1],g:p.log.filter(l=>l.ni<LASTI).length}) });
  const out={}; was.sort((a,b)=>b.r-a.r||b.g-a.g||a.n.localeCompare(b.n)).forEach((x,i)=>out[x.n]=i+1); return out;
}
function moveMark(p,i,prev){
  const was=prev[p.n]; if(!was) return '<i class="mv nw">new</i>';
  const d=was-(i+1); return d>0?'<i class="mv up">&#8593;'+d+'</i>':d<0?'<i class="mv dn">&#8595;'+(-d)+'</i>':'';
}
function form5(p){
  const l=p.log.slice(-5); if(!l.length) return "";
  return '<span class="fs5" role="img" aria-label="Last '+l.length+': '+l.map(x=>x.s===1?"win":x.s===.5?"draw":"loss").join(", ")+'">'+
    l.map(x=>'<i class="'+(x.s===1?"W":x.s===.5?"D":"L")+'"></i>').join("")+'</span>';
}
function drawYou(){
  const box=$("#you"); if(!box) return; const n=meName(); if(!n||D.arch){ box.innerHTML=""; return }
  const p=byN[n], list=rankedIn(p.d), i=list.findIndex(x=>x.n===n);
  const prev=prevRanks(p.d), mv=(i>=0&&prev)?moveMark(p,i,prev).replace('class="mv nw"','class="mv nw" hidden'):"";
  const where=i>=0?ordinal(i+1)+" in "+longDiv(p.d):p.games>0?"still settling in":"no games yet this season";
  box.innerHTML='<button id="youGo"><b>You</b>'+E(n)+' &middot; '+where+' &middot; '+p.r+mv+'<span class="chev">&#8250;</span></button>'+standStrip(p,true);
  $("#youGo").onclick=()=>{ if(!scrollToMe()) openProfile(n) };
}
function scrollToMe(){
  const n=meName(); if(!n) return false;
  let r=document.querySelector("#tb tr.me, #tbAway tr.me");
  if(!r&&div!=="all"){ div="all"; draw(); r=document.querySelector("#tb tr.me, #tbAway tr.me") }
  if(!r) return false;
  r.scrollIntoView({block:"center",behavior:"instant"}); return true;
}
/* The club's prizes, strongest bracket first. Change them here and in the
   phone tool together. */
const PRIZES={"over 1400":"$100 Kava Social gift card","U1400":"$75 gift card","U1000":"$50 gift card"};
function seasonExpected(){
  if(!SEASON||!DATES.length) return 0;
  let n=SDATES.length; const d=new Date(DATES[LASTI]+"T12:00");
  for(let g=0;g<20;g++){ d.setDate(d.getDate()+14); if(d.toISOString().slice(0,10)>=SEASON.to) break; n++ }
  return n;
}
function drawRace(){
  const box=$("#race"); if(!box) return;
  if(D.arch||!SEASON||!DATES.length){ box.innerHTML=""; return }
  const exp=seasonExpected(), need=NEED, played=SDATES.length;
  const more=Math.max(0,need-played), left=Math.max(0,exp-played), PIECE=["\u2654","\u265C","\u265F"];
  const amount=d=>((PRIZES[d]||"").match(/[$][0-9]+/)||[""])[0];
  const cards=D.divisions.map((d,k)=>{
    // only settled ratings can win it, so those are the ones racing
    const field=P.filter(p=>p.games>0&&!p.gh&&p.d===d&&!away(p)&&p.rd<=RS&&qualifies(p)).sort(byRating);
    const top=field[0];
    const rows=field.slice(0,3).map((p,i)=>{
      const gn=gameNights(p), ok=gn>=need;
      return '<li'+(i?'':' class="lead"')+' data-n="'+E(p.n)+'" tabindex="0" role="button">'+
        '<span class="pos'+(i?'':' cup')+'">'+(i?i+1:'\uD83C\uDFC6')+'</span>'+
        '<span class="who">'+av(p.n,"s")+'<b>'+E(p.n)+'</b></span>'+
        '<span class="nq'+(ok?' ok':'')+'" title="'+gn+' of the '+need+' nights needed to qualify">'+gn+'/'+need+'</span>'+
        '<span class="rt">'+p.r+(i?'<em>'+(top.r-p.r)+' behind</em>':'')+'</span></li>';
    }).join("");
    return '<div class="rc"><h4 class="rch"><i>'+PIECE[k]+'</i><b>'+E(longDiv(d))+'</b><span class="rcp" title="Kava Social gift card"><em>\uD83C\uDF81</em>'+amount(d)+'</span></h4>'+
      (rows?'<ol class="rcr">'+rows+'</ol>':'<p class="rcn">Nobody settled yet \u2014 play a few games.</p>')+'</div>';
  }).join("");
  const status=more>0
    ? played+' of them played, so <b>'+more+' more night'+(more===1?'':'s')+'</b> and you are in the running.'
    : left>0?'<b>'+left+' night'+(left===1?'':'s')+' left.</b>':'<b>Last night of the season.</b>';
  box.innerHTML='<div class="sh"><h2>Season <span>prize race</span></h2>'+(ERAS?'<a class="howbtn shl" href="#/awards">Season awards &rsaquo;</a>':'')+'<a class="howbtn" href="#/rules">Rules</a></div>'+
    '<p class="l">\uD83D\uDCB5 Top of your bracket wins a <b>Kava Social gift card</b>. Turn up to <b>'+need+' of the '+exp+' nights</b> to qualify. '+status+
      (SDATES.length<DATES.length?' One-off nights don\u2019t count.':'')+'</p>'+
    '<div class="rcs">'+cards+regCard()+'</div>';
}
function showHistory(){
  CUR=null; RIVAL=null; document.title="Club history \u00b7 "+CLUB;
  $("#board").classList.add("hid"); $("#pv").classList.add("hid"); $("#hv").classList.remove("hid"); document.body.classList.add("sub");
  $("#nv").classList.add("hid"); $("#aw").classList.add("hid"); $("#rv").classList.add("hid");
  scrollTo({top:0,behavior:"instant"});
}
function fitPodium(){
  document.querySelectorAll("#pod .nm").forEach(function(el){
    el.style.fontSize="";
    const box=el.parentNode.clientWidth||1;
    let size=parseFloat(getComputedStyle(el).fontSize), guard=0;
    while(el.scrollWidth>box+1&&size>7&&guard++<60){ size-=0.4; el.style.fontSize=size+"px" }
  });
}
if(document.fonts&&document.fonts.ready) document.fonts.ready.then(fitPodium);
addEventListener("resize",()=>{ document.querySelectorAll("#pod .nm").forEach(e=>e.style.fontSize=""); fitPodium() });
function showBoard(){
  if(CUR){ CUR=null; RIVAL=null; document.title=PAGE_TITLE; }
  $("#hv").classList.add("hid"); $("#pv").classList.add("hid"); $("#board").classList.remove("hid"); document.body.classList.remove("sub");
  $("#nv").classList.add("hid"); $("#aw").classList.add("hid"); $("#rv").classList.add("hid");
  draw();
  if(boardScroll){ scrollTo({top:boardScroll,behavior:"instant"}); boardScroll=0 }
}

/* ---------- last night ---------- */
function drawLastNight(){
  const ni=LASTI, N=NIGHT[ni]; if(ni<0||!N||!N.table.length){ $("#ln").innerHTML=""; return }
  const played=P.filter(p=>p.played), games=D.games.filter(g=>g[0]===ni);
  let riser=null; played.forEach(p=>{ if(p.delta>0&&(!riser||p.delta>riser.delta)) riser=p });
  let up=null; played.forEach(p=>p.log.forEach(l=>{ if(l.ni===ni&&l.s===1&&l.orat-l.mrat>=100&&(!up||l.orat-l.mrat>up.gap)) up={p, o:l.o, gap:l.orat-l.mrat} }));
  if(up&&riser&&riser.n===up.p.n){ riser=null; played.forEach(p=>{ if(p.n!==up.p.n&&p.delta>0&&(!riser||p.delta>riser.delta)) riser=p }) }
  const sweeps=played.filter(p=>{ const n=p.nightly[p.nightly.length-1]; return n&&n.ni===ni&&n.w>=3&&n.l===0&&n.dr===0 });
  const top=N.table.filter(r=>r[2]>=3); const win=top.length?top.filter(r=>r[1]===top[0][1]):[];
  const tiles=[];
  if(win.length) tiles.push('<div data-n="'+E(win[0][0])+'" tabindex="0" role="button"><dt>'+(win.length>1?"Shared the night":"Won the night")+'</dt><dd>'+E(win.map(r=>r[0]).join(" & "))+'<small>'+win[0][1]+' of '+win[0][2]+' points</small></dd></div>');
  if(riser) tiles.push('<div data-n="'+E(riser.n)+'" tabindex="0" role="button"><dt>Biggest climb</dt><dd>'+E(riser.n)+'<small><span class="u">+'+riser.delta+'</span> rating points</small></dd></div>');
  if(up) tiles.push('<div data-n="'+E(up.p.n)+'" tabindex="0" role="button"><dt>Upset of the night</dt><dd>'+E(up.p.n)+'<small>beat '+nameLink(up.o)+', rated '+up.gap+' higher</small></dd></div>');
  if(sweeps.length&&!(win.length===1&&sweeps.length===1&&sweeps[0].n===win[0][0])) tiles.push('<div data-n="'+E(sweeps[0].n)+'" tabindex="0" role="button"><dt>Clean sweep</dt><dd>'+E(sweeps.map(p=>p.n).join(", "))+'<small>every game won</small></dd></div>');
  tiles.push('<div><dt>Turnout</dt><dd>'+N.table.length+' players<small>'+games.length+' games played</small></dd></div>');
  const results=games.map(g=>{ const w=NAMES[g[1]], b=NAMES[g[2]], r=g[3];
    return '<tr><td class="'+(r==="w"?"win":"")+'">'+nameLink(w)+'</td><td class="res">'+(r==="w"?"1–0":r==="b"?"0–1":"½–½")+'</td><td class="'+(r==="b"?"win":"")+'">'+nameLink(b)+'</td></tr>' }).join("");
  const standings=N.table.map(r=>'<tr data-n="'+E(r[0])+'"><td class="n">'+N.place[r[0]]+'</td><td>'+E(r[0])+'</td><td class="n">'+r[1]+' / '+r[2]+'</td></tr>').join("");
  $("#ln").innerHTML='<div class="lh"><b>Last <span>night</span></b><small>'+fd(DATES[ni])+'</small><button class="howbtn" id="lnBtn" aria-expanded="false">Full results</button>'+(ERAS?'<a class="howbtn" href="#/night/'+DATES[ni]+'">Night page &rsaquo;</a>':'')+'</div>'+
    '<dl class="lg">'+tiles.join("")+'</dl>'+
    '<div class="recap"><div><h4>Standings on the night</h4><table>'+standings+'</table></div><div><h4>Results &middot; White first</h4><table>'+results+'</table></div></div>';
  $("#lnBtn").onclick=function(){ const o=$("#ln").classList.toggle("open"); this.setAttribute("aria-expanded",o); this.textContent=o?"Hide results":"Full results" };
  $("#ln").onclick=e=>{ if(e.target.closest("#lnBtn")) return; const t=e.target.closest("[data-n]"); if(t&&byN[t.dataset.n]) openProfile(t.dataset.n) };
  $("#ln").onkeydown=e=>{ if(e.key!=="Enter"&&e.key!==" ") return; const t=e.target.closest("[data-n]"); if(t&&byN[t.dataset.n]){ e.preventDefault(); openProfile(t.dataset.n) } };
}

/* ---------- crosstable ---------- */
let XL_PICK=null;
function crossList(){ return orderOf(rank()).concat(orderOf(prov())).slice(0,div==="all"?18:24) }
function cellCls(a){ const net=a[0]-a[2], mag=Math.min(4,Math.abs(net)); return net>0?"w"+mag:net<0?"l"+mag:"lev" }
function cross(){
  const list=crossList();
  if(list.length<2){ $("#xt").innerHTML='<p style="padding:1rem;color:var(--ink-3)">Not enough players yet.</p>'; $("#xl").innerHTML=""; return }
  const head=list.map((p,i)=>'<th data-n="'+E(p.n)+'" style="cursor:pointer"><div class="vt"><b>'+(i+1)+'</b>'+E(p.n)+'</div></th>').join("");
  const rows=list.map((p,i)=>{
    const cells=list.map(o=>{
      if(o.n===p.n) return '<td class="self"></td>';
      const a=p.opp[o.n];
      if(!a) return '<td class="none" data-o="'+E(o.n)+'" title="'+E(p.n)+' and '+E(o.n)+' have never played">·</td>';
      const net=a[0]-a[2], txt=net>0?"+"+net:net<0?String(net):"=";
      return '<td class="'+cellCls(a)+'" data-o="'+E(o.n)+'" title="'+E(p.n)+' v '+E(o.n)+' — '+a[0]+' won, '+a[1]+' drawn, '+a[2]+' lost">'+txt+'</td>';
    }).join("");
    return '<tr data-n="'+E(p.n)+'"><th><span class="rn">'+(i+1)+'</span><span class="nm2">'+E(p.n)+'</span><span class="r2">'+p.r+'</span></th>'+cells+'</tr>';
  }).join("");
  $("#xt").innerHTML='<table><thead><tr><th class="c">Row v column<br>ahead / behind</th>'+head+'</tr></thead><tbody>'+rows+'</tbody></table>';
  const tbl=$("#xt").querySelector("table");
  tbl.onclick=e=>{ const th=e.target.closest("thead th[data-n]"); if(th){ openProfile(th.dataset.n); return }
    const td=e.target.closest("td[data-o]"), tr=e.target.closest("tr[data-n]"); if(!tr) return;
    if(td) openProfile(tr.dataset.n, td.dataset.o); else openProfile(tr.dataset.n) };
  tbl.onmouseover=e=>{ const td=e.target.closest("td"); if(!td) return; tbl.dataset.c=td.cellIndex };
  tbl.onmouseleave=()=>{ delete tbl.dataset.c };
  // a phone never sees the matrix, so the list has to arrive already showing somebody
  if(!XL_PICK||!list.some(p=>p.n===XL_PICK)){
    const mine=meName();
    XL_PICK=(mine&&list.some(p=>p.n===mine))?mine:list[0].n;
  }
  const sel='<div class="xsel"><select id="xtPick" aria-label="Pick a player"><option value="">Pick a player…</option>'+list.map(p=>'<option value="'+E(p.n)+'"'+(XL_PICK===p.n?" selected":"")+'>'+E(p.n)+' — '+p.r+'</option>').join("")+'</select></div>';
  const me=XL_PICK&&byN[XL_PICK];
  $("#xl").innerHTML=sel+(me?list.filter(o=>o.n!==me.n).map(o=>{ const a=me.opp[o.n];
     if(!a) return '<div class="xrow" data-o="'+E(o.n)+'"><b>'+nameLink(o.n)+'</b><span class="net" style="color:#3A4046">·</span><span class="rc">never played</span></div>';
     const net=a[0]-a[2]; return '<div class="xrow" data-o="'+E(o.n)+'"><b>'+nameLink(o.n)+'</b><span class="net '+cellCls(a)+'">'+(net>0?"+"+net:net<0?net:"=")+'</span><span class="rc">'+a[0]+'–'+a[1]+'–'+a[2]+'</span></div>' }).join("")
    :'<p style="color:var(--ink-3);font-size:.88rem;margin:0">Pick a name to see their record against everyone.</p>')+
    '<p class="cap" style="margin-top:.6rem">Tap a name for their page, the rest of the row for the head to head.</p>';
  $("#xtPick").onchange=function(){ XL_PICK=this.value||null; cross() };
  $("#xl").onclick=e=>{ const r=e.target.closest(".xrow"); if(r&&me) openProfile(me.n, r.dataset.o) };
}
(function(){ /* column crosshair: one attribute on the table, CSS does the rest */
  let css=""; for(let c=1;c<=40;c++){ css+='.xt table[data-c="'+c+'"] td:nth-child('+(c+1)+'){outline:2px solid var(--scarlet);outline-offset:-2px}.xt table[data-c="'+c+'"] thead th:nth-child('+(c+1)+') .vt{color:var(--scarlet)}' }
  const st=document.createElement("style"); st.textContent=css; document.head.appendChild(st);
})();
$("#xtBtn").onclick=function(){ xtShown=!xtShown; $("#xtWrap").classList.toggle("hid",!xtShown); this.textContent=xtShown?"Hide the crosstable":"Show the crosstable"; if(xtShown) cross() };

/* ---------- archive ---------- */
function drawArchive(){
  if(!ARC||!ARC.players||!ARC.players.length){ const hb=document.getElementById("histBtn"); if(hb) hb.style.display="none"; return }
  $("#arcMeta").textContent="Seasons 1–7 · "+ARC.nights+" nights · "+ARC.games+" games";
  $("#arc").innerHTML=ARC.players.map((p,i)=>{
    const now=stillPlaying[p.n];
    return '<tr data-arc="'+E(p.n)+'"'+(now?' data-n="'+E(now)+'" tabindex="0" role="button"':' tabindex="-1"')+' class="'+(i<3?"one":"")+'">'+
     '<td class="k">'+(i+1)+'</td>'+
     '<td class="nmc2"><span class="nmc">'+E(p.n)+'</span>'+
       (now?'<span class="sml" style="color:var(--gain)">still playing — '+E(now)+'</span>'
          :p.st==="dormant"?'<span class="sml" style="color:var(--loss)">away</span>':'')+'</td>'+
     '<td class="r"><span class="rat">'+p.r+'</span></td>'+
     '<td class="r wdl hm">'+p.g+'</td>'+
     '<td class="wdl hm">'+p.rec[0]+'<i>–</i>'+p.rec[1]+'<i>–</i>'+p.rec[2]+'</td>'+
     '<td class="hm" style="white-space:nowrap">'+(now?'<span style="font-family:var(--fm);font-size:.7rem;color:var(--gain)"><span class="hm">still playing — </span>'+E(now)+'</span>'
             :p.st==="dormant"?'<span style="font-family:var(--fm);font-size:.7rem;color:var(--loss)">away</span>'
                :'<span style="font-family:var(--fm);font-size:.7rem;color:var(--ink-3)">—</span>')+'</td></tr>'}).join("");
}
function nightsAll(){
  // one row per club night, oldest first: [date, games, players, white, drawn, black, era]
  // three eras, drawn as two: the old records, then everything since. The
    // vault is in "since" because that is what the All time column means too.
    const out=(ARC&&ARC.tl?ARC.tl:[]).map(x=>x.concat([0]));
    ((VAULT&&VAULT.tl)||[]).forEach(x=>out.push(x.concat([1])));
  DATES.forEach((d,i)=>{
    let g=0,w=0,dr=0,b=0; const pl={};
    D.games.forEach(x=>{ if(x[0]!==i) return; g++; pl[x[1]]=1; pl[x[2]]=1;
      if(x[3]==="w") w++; else if(x[3]==="b") b++; else dr++ });
    out.push([d,g,Object.keys(pl).length,w,dr,b,1]);
  });
  return out;
}
/* Dates from the old workbook that hold a backlog of games, not one night's
   play. The games count; the date sets no record. */
const BATCH=new Set(D.batch||[]);
const realNights=()=>nightsAll().filter(r=>!BATCH.has(r[0]));
function clubStats(){
  const rows=nightsAll();
  const s={nights:rows.length, games:0, w:0, d:0, b:0, best:null, busiest:null};
  rows.forEach(r=>{ s.games+=r[1]; s.w+=r[3]; s.d+=r[4]; s.b+=r[5];
    if(!BATCH.has(r[0])&&(!s.busiest||r[1]>s.busiest[1])) s.busiest=r;
    if(!s.best||r[2]>s.best[2]) s.best=r; });
  s.rows=rows;
  s.old=rows.filter(r=>!r[6]); s.now=rows.filter(r=>r[6]);
  return s;
}
function timelineChart(s){
  const rows=s.rows, W=880,H=210,L=40,R=14,T=16,B=34;
  const mx=Math.max.apply(null,rows.map(r=>r[1]))||1, bw=(W-L-R)/rows.length;
  const Y=v=>T+(H-T-B)*(1-v/mx);
  const bars=rows.map((r,i)=>{
    const h=Math.max(1.5,(H-T-B)*r[1]/mx), x=L+i*bw;
    return '<rect x="'+(x+bw*0.12)+'" y="'+(H-B-h)+'" width="'+(bw*0.76)+'" height="'+h+'" rx="1" '+
      'fill="'+(BATCH.has(r[0])?"#2A2E33":r[6]?"#D9D0C3":"#5B6067")+'"><title>'+fshort(r[0])+" \u00b7 "+r[1]+' games, '+r[2]+' players'+(BATCH.has(r[0])?' (a backlog entered under one date, not one night)':'')+'</title></rect>';
  }).join("");
  const ticks=[0,Math.round(mx/2),mx].map(v=>'<line x1="'+L+'" y1="'+Y(v)+'" x2="'+(W-R)+'" y2="'+Y(v)+
    '" stroke="#24282C"/><text x="'+(L-7)+'" y="'+(Y(v)+3.5)+'" text-anchor="end" font-family="JetBrains Mono,monospace" font-size="9.5" fill="#8A8276">'+v+'</text>').join("");
  const marks=[0,Math.floor(rows.length/3),Math.floor(2*rows.length/3),rows.length-1]
    .filter((v,i,a)=>a.indexOf(v)===i)
    .map(i=>'<text x="'+(L+i*bw+bw/2)+'" y="'+(H-9)+'" text-anchor="middle" font-family="JetBrains Mono,monospace" font-size="9" fill="#8A8276">'+fshort(rows[i][0])+'</text>').join("");
  return svgWrap(ticks+bars+marks,W,H,"Games played on each club night on record")+
    '<div class="lgd">'+
    '<span><i style="display:inline-block;width:12px;height:9px;background:#5B6067;margin-right:.3rem"></i>Seasons 1&ndash;7</span>'+
    '<span><i style="display:inline-block;width:12px;height:9px;background:#D9D0C3;margin-right:.3rem"></i>Since then</span></div>'+
    '<p class="cap">Games played on each of the '+rows.length+' club nights on record. Busiest was '+
    fdate(s.busiest[0])+' with '+s.busiest[1]+' games.</p>'+
    numsTable(["Night","Games","Players"],rows.slice().reverse().map(r=>[fmid(r[0])+(BATCH.has(r[0])?" (backlog)":""),r[1],BATCH.has(r[0])?"\u2014":r[2]]));
}
function turnoutChart(s){
  const rows=s.rows, W=880,H=170,L=40,R=14,T=14,B=32;
  const mx=Math.max.apply(null,rows.map(r=>r[2]))||1;
  const X=i=>L+i*(W-L-R)/(rows.length-1), Y=v=>T+(H-T-B)*(1-v/mx);
  const path=rows.map((r,i)=>(i?"L":"M")+X(i)+","+Y(r[2])).join(" ");
  const split=s.old.length?X(s.old.length-0.5):null;
  return svgWrap(
    [0,Math.round(mx/2),mx].map(v=>'<line x1="'+L+'" y1="'+Y(v)+'" x2="'+(W-R)+'" y2="'+Y(v)+'" stroke="#24282C"/>'+
      '<text x="'+(L-7)+'" y="'+(Y(v)+3.5)+'" text-anchor="end" font-family="JetBrains Mono,monospace" font-size="9.5" fill="#8A8276">'+v+'</text>').join("")+
    (split!=null?'<line x1="'+split+'" y1="'+T+'" x2="'+split+'" y2="'+(H-B)+'" stroke="#343A40" stroke-dasharray="4 4"/>':'')+
    '<path d="'+path+'" fill="none" stroke="#FFF6E8" stroke-width="2" stroke-linejoin="round"/>'+
    rows.map((r,i)=>'<circle cx="'+X(i)+'" cy="'+Y(r[2])+'" r="8" fill="transparent"><title>'+fshort(r[0])+" \u00b7 "+r[2]+' players</title></circle>').join(""),
    W,H,"Players at each club night")+
    '<p class="cap">How many people played each night. The dashed line is where the new ladder starts.</p>'+
    numsTable(["Night","Players"],rows.slice().reverse().map(r=>[fmid(r[0]),r[2]]));
}
function colourChart2(s){
  function bar(label,w,d,b){
    const g=w+d+b||1;
    return '<div style="margin-bottom:.85rem"><div style="display:flex;justify-content:space-between;font-family:var(--label);font-size:.8rem;color:var(--ink-2);margin-bottom:.3rem">'+
      '<span>'+label+'</span><span>'+g+' games</span></div>'+
      // which side won, not whether you won: White in cream, Black in grey (green and orange mean won and lost)
      '<div class="bar"><i class="cw" style="width:'+(w/g*100)+'%"></i><i class="bd" style="width:'+(d/g*100)+'%"></i><i class="cb" style="width:'+(b/g*100)+'%"></i></div>'+
      '<div style="font-family:var(--label);font-size:.8rem;color:var(--ink-2);margin-top:.25rem">'+
      Math.round(w/g*100)+'% White &middot; '+Math.round(d/g*100)+'% drawn &middot; '+Math.round(b/g*100)+'% Black</div></div>';
  }
  const o=s.old.reduce((a,r)=>[a[0]+r[3],a[1]+r[4],a[2]+r[5]],[0,0,0]);
  const n=s.now.reduce((a,r)=>[a[0]+r[3],a[1]+r[4],a[2]+r[5]],[0,0,0]);
  return (s.old.length?bar("Seasons 1&ndash;7",o[0],o[1],o[2]):'')+
    (s.now.length?bar("Since then",n[0],n[1],n[2]):'')+
    bar("All time",s.w,s.d,s.b)+
    '<p class="cap">Who wins with which colour, across every recorded game.</p>'+
    numsTable(["","White wins","Draws","Black wins","Games"],
      [s.old.length?["Seasons 1\u20137",o[0],o[1],o[2],o[0]+o[1]+o[2]]:null, s.now.length?["Since then",n[0],n[1],n[2],n[0]+n[1]+n[2]]:null,
       ["All time",s.w,s.d,s.b,s.w+s.d+s.b]].filter(Boolean));
}
function drawClub(){
  if(!document.getElementById("clubKpis")) return;
  const s=clubStats();
  // measured from the club, not from the first night somebody wrote down
  const yrs=Math.max(1,new Date(D.date+"T12:00").getFullYear()-CLUB_FROM);
  const everOld=(ARC&&ARC.everPlayed)||0, everNow=P.length;
  $("#allMeta").textContent=fdate(s.rows[0][0])+" \u2013 "+fdate(D.date);
  $("#clubKpis").innerHTML=
    '<div><dt>Games</dt><dd>'+s.games.toLocaleString()+'<small>on record</small></dd></div>'+
    '<div><dt>Club nights</dt><dd>'+s.nights+'<small>on record</small></dd></div>'+
    '<div><dt>Players</dt><dd>'+everOld+'+<small>have played a game</small></dd></div>'+
    '<div><dt>Running</dt><dd>'+yrs+'+<small>years, since '+CLUB_FROM+'</small></dd></div>'+
    '<div class="hm"><dt>Busiest night</dt><dd>'+s.busiest[1]+'<small>games on '+fshort(s.busiest[0])+'</small></dd></div>';
  $("#clubCharts").innerHTML=
    card("Games on every club night", timelineChart(s), "gwide")+
    card("Turnout", turnoutChart(s), "gwide")+
    card("White and Black, all time", colourChart2(s), "gwide");
}
function drawAllTime(){
  if(!ARC||!ARC.link) return;
  const rows=Object.keys(ARC.link).map(cur=>{
    const a=ARCBY[ARC.link[cur]], p=byN[cur];
    if(!a||!p) return null;
    // "since seasons 1-7" is the vault plus this season, or the totals lose 813 games
    const v=p.v||[0,0,0,0];
    const since=[p.rec[0]+v[0],p.rec[1]+v[1],p.rec[2]+v[2]], sinceG=p.games+v[3];
    const tot=[since[0]+a.rec[0],since[1]+a.rec[1],since[2]+a.rec[2]];
    return {n:cur, old:a, g:sinceG+a.g, now:since, tot:tot};
  }).filter(Boolean).sort((x,y)=>y.g-x.g);
  if(!rows.length){ $("#alltime").innerHTML=''; return }
  $("#alltime").innerHTML=rows.map(r=>'<tr data-n="'+E(r.n)+'" tabindex="0" role="button">'+
    '<td class="nmc2" style="padding-left:1rem">'+av(r.n,"s")+'<span class="nmc">'+E(r.n)+'</span><span class="chev">\u203a</span></td>'+
    '<td class="r wdl">'+r.g+'</td>'+
    '<td class="wdl hm">'+r.old.rec.join("\u2013")+'<i style="margin-left:.4rem">as '+E(r.old.n)+'</i></td>'+
    '<td class="wdl hm">'+r.now.join("\u2013")+'</td>'+
    '<td class="wdl" style="color:var(--gain);font-weight:700">'+r.tot.join("\u2013")+'</td></tr>').join("");
}
function legacyFor(p){
  const key=ARC&&ARC.link?ARC.link[p.n]:null, a=key?ARCBY[key]:null;
  if(!a) return "";
  const v=p.v||[0,0,0,0];
  const since=[p.rec[0]+v[0], p.rec[1]+v[1], p.rec[2]+v[2]], sinceG=p.games+v[3];
  const tot=[since[0]+a.rec[0], since[1]+a.rec[1], since[2]+a.rec[2]], g=sinceG+a.g;
  const td=(t,extra)=>'<td style="padding:.35rem .2rem;'+(extra||"")+'">'+t+'</td>';
  return '<p style="margin:0 0 .8rem;color:var(--ink-2);font-size:.86rem">Played as <b>'+E(a.n)+'</b> in seasons 1&ndash;7.</p>'+
   '<table style="font-size:.86rem"><tbody>'+
   '<tr>'+td("Seasons 1&ndash;7","color:var(--ink-3)")+td(a.g+" games","text-align:right;font-family:var(--fm)")+td(a.rec.join("–"),"text-align:right;font-family:var(--fm);font-weight:700")+'</tr>'+
   '<tr>'+td("Since then","color:var(--ink-3)")+td(sinceG+" games","text-align:right;font-family:var(--fm)")+td(since.join("–"),"text-align:right;font-family:var(--fm);font-weight:700")+'</tr>'+
   '<tr>'+td("All time","font-weight:700;padding:.5rem .2rem")+td(g+" games","text-align:right;font-family:var(--fm);font-weight:700")+td(tot.join("–"),"text-align:right;font-family:var(--fm);font-weight:700;color:var(--gain)")+'</tr>'+
   '</tbody></table><p class="cap">Old-system rating back then: '+a.r+'. Not comparable with today&rsquo;s number.</p>';
}

/* ---------- titles ----------
   Forty traits read off the player's own record, five names each. Highest weight
   wins; the variant is a hash of the name so a title is stable for life.
   Nothing here is unkind. No gendered wording anywhere.                     */
function sc(p){return p.rec[0]+p.rec[1]/2}
function wr(p){return p.games?Math.round(sc(p)/p.games*100):0}
function cpct(a){var g=a[0]+a[1]+a[2];return g?Math.round((a[0]+a[1]/2)/g*100):0}
function hashName(s){var h=2166136261>>>0;for(var i=0;i<s.length;i++){h^=s.charCodeAt(i);h=Math.imul(h,16777619)>>>0}return h>>>0}
function T(w,ic,test,names,why,share){return {w:w,ic:ic,test:test,names:names,why:why,share:!!share}}
/* Titles are career-wide: the test gets the whole-career player, so "longest
   winning run" and "games played" mean what they say. The bars are set from
   the club's own career spread, not a season's - at career scale a season's
   bar names half the room. Anything about form reads the end of the career
   log, which is still tonight.                                            */
var TITLES=[
 T(100,"👑",function(p,c){return c.rank1&&c.win>=85&&p.games>=30},["The Untouchable","Final Boss","Flawless","The Ceiling","Apex Predator"],function(p,c){return "Top of the ladder, scoring "+c.win+"% across "+p.games+" career games."}),
 T(96,"👑",function(p,c){return c.rank1},["Top of the Mountain","The Benchmark","King of the Hill","The One to Beat","Head of the Table"],function(p,c){return "Number one on the ladder at "+c.now+"."}),
 T(94,"🗡️",function(p,c){return c.beatTop},["Regicide","Toppled the Top","Slayer of Giants","Took the Crown","Big Game Hunter"],function(p,c){return "Has beaten "+c.topName+", the top of the ladder."}),
 T(90,"⚡",function(p){return p.upsets>=8},["Giant Killer","Bracket Buster","The Upset Machine","Dragon Slayer","Seed Wrecker"],function(p,c){return p.upsets+" career wins over opponents rated 150 or more above them."}),
 T(86,"💣",function(p){return p.upsets>=4},["Upset Artist","The Spoiler","Dark Horse","Ambush Specialist","Sleeper Threat"],function(p,c){return p.upsets+" career wins over opponents rated 150 or more above them."}),
 T(84,"🔥",function(p){return p.streak[0]>=10},["The Streak","Avalanche","Ten Straight","Unstoppable Once Started","Chain Reaction"],function(p,c){return "Longest winning run at the club: "+p.streak[0]+" straight."}),
 T(80,"🔥",function(p){return p.streak[0]>=6},["Hot Hand","On a Tear","Runs Deep","The Surge","Snowball"],function(p,c){return "Once put together "+p.streak[0]+" wins in a row."}),
 T(78,"🚀",function(p,c){return c.mostImproved},["Story of the Season","Biggest Riser","The Jump","Most Improved","Season's Climber"],function(p,c){return "The biggest three-month rise in the club, up "+c.imp+"."}),
 T(76,"📈",function(p,c){return c.imp!=null&&c.imp>=100},["The Climber","Rocket","Rising Fast","Up and Up","The Ascent"],function(p,c){return "Up "+c.imp+" points over the last three months."}),
 T(74,"🥇",function(p,c){return c.atPeak&&p.games>=30},["Career Best","Peak Form","Highest Ever","Top of Their Game","New Heights"],function(p,c){return "Sitting at their highest rating ever, "+c.now+"."}),
 T(72,"♚",function(p,c){return c.bpc>=c.wpc+12&&c.blk>=20},["Nightfall","Second Mover","The Dark Side","Better in Black","Shadow Play"],function(p,c){return c.bpc+"% with Black against "+c.wpc+"% with White, over "+c.blk+" career games as Black."}),
 T(72,"♔",function(p,c){return c.wpc>=c.bpc+12&&c.wht>=20},["First Strike","Opening Bell","The Initiative","Better in White","Sets the Pace"],function(p,c){return c.wpc+"% with White against "+c.bpc+"% with Black, over "+c.wht+" career games as White."}),
 T(70,"🎯",function(p,c){return c.dominates},["Has Their Number","The Bogey","Tough Matchup","Owns the Fixture","Head-to-Head Edge"],function(p,c){return "Holds "+p.vic[1]+"-"+p.vic[2]+"-"+p.vic[3]+" over "+anon(p.vic[0])+", all time."}),
 T(68,"🏛️",function(p,c){return c.att>=0.75&&p.games>=30},["Ever-Present","Pillar of the Club","Never Misses","The Constant","Always There"],function(p,c){return "At the board on "+p.cons+" of the "+c.since+" club nights since they joined."}),
 T(66,"⛏️",function(p){return p.games>=200},["The Grinder","Iron Board","Marathon Player","Never Says No","Endless Energy"],function(p,c){return p.games+" career games, more than almost anyone."}),
 T(64,"🧊",function(p,c){return c.rd<=55&&p.games>=40},["The Metronome","Known Quantity","Rock Solid","The Baseline","Steady State"],function(p,c){return "Rating settled to within "+c.rd+" after "+p.games+" games."}),
 T(62,"🥊",function(p,c){return p.games>=40&&p.avgOpp&&p.avgOpp>=c.now+80},["Punching Up","Swims Upstream","Takes All Comers","No Easy Nights","Books the Hard Ones"],function(p,c){return "Career opponents average "+p.avgOpp+", about "+(p.avgOpp-c.now)+" above them."}),
 T(60,"🎲",function(p,c){return c.wildcard},["The Wildcard","Surprise Package","Chaos Agent","Never the Same Twice","Hard to Predict"],function(p,c){return "Beats players above them and drops games below — never the same twice."}),
 T(58,"🤝",function(p,c){return p.rec[1]>=8},["The Diplomat","Peace Broker","Splits the Point","Hard to Beat","The Handshake"],function(p,c){return p.rec[1]+" career draws, at a club where three games in a hundred are drawn."}),
 T(57,"⚔️",function(p,c){return p.rec[1]===0&&p.games>=40},["No Quarter","All or Nothing","Decisive","No Middle Ground","Wins or Loses"],function(p,c){return "Not a single draw in "+p.games+" career games."}),
 T(56,"✅",function(p,c){return c.noSlips&&p.games>=20},["No Slip-Ups","Clinical","Does the Job","Takes Care of Business","Nothing Dropped"],function(p,c){return "Never beaten by a player rated well below them."}),
 T(54,"🌟",function(p,c){return c.last5win},["Five From Five","Untouched Lately","Clean Sweep Mode","Perfect Fortnight","Nothing Given Away"],function(p,c){return "Won the last five games on record."}),
 T(52,"📊",function(p,c){return Math.abs(c.wpc-c.bpc)<=3&&p.games>=50},["Ambidextrous","Either Side","No Preference","Same Either Way","Colour Agnostic"],function(p,c){return c.wpc+"% with White, "+c.bpc+"% with Black - no preference at all."}),
 T(50,"🌍",function(p,c){return c.opps>=50},["Plays Anyone","Knows Everyone","Full Circuit","No Ducking","The Socialite"],function(p,c){return "Has faced "+c.opps+" different opponents."}),
 T(48,"🏃",function(p,c){return p.streak[1]>=4},["Red Hot","Rolling","In Form","Riding the Wave","Can't Miss"],function(p,c){return "On "+p.streak[1]+" straight wins right now."}),
 T(46,"💥",function(p,c){return p.bigNight>=200},["Big Night Merchant","The Spike","Peaks Hard","One Great Evening","Big Swing"],function(p,c){return "Once gained "+p.bigNight+" rating points in a single night."}),
 T(44,"🛡️",function(p,c){return p.games>=40&&p.avgOpp&&p.avgOpp<=c.now-80},["Front Runner","Protects the Lead","Handles the Field","Business as Usual","Holds Station"],function(p,c){return "Career opponents average "+p.avgOpp+", around "+(c.now-p.avgOpp)+" below them."}),
 T(42,"🔁",function(p,c){return c.returner},["The Returner","Back in the Room","Long Time No See","Comeback Trail","Rejoined the Fray"],function(p,c){return "Back at the board after a spell away."}),
 T(40,"🌙",function(p,c){return c.awayNow},["Missed at the Board","On Sabbatical","Seat Saved","Welcome Back Anytime","On a Break"],function(p,c){return c.aw?"Away from the ladder at the moment.":"No games in "+c.idle+" days."}),
 T(38,"🧩",function(p,c){return c.rd>=110&&p.games>=15},["The Enigma","Hard to Read","Still a Mystery","Unresolved","Work in Progress"],function(p,c){return "Still swinging by "+c.rd+" after "+p.games+" games - hard to pin down."}),
 T(36,"🧱",function(p,c){return c.hasNemesis},["Unfinished Business","Rivalry Running","Wants the Rematch","Next Time's the One","A Score to Settle"],function(p,c){return anon(p.nem[0])+" leads it "+p.nem[3]+"-"+p.nem[1]+" all time."}),
 T(34,"🔨",function(p){return p.games>=100},["The Workhorse","Plenty of Reps","In the Chair","Puts the Hours In","Always Playing"],function(p,c){return p.games+" career games and counting."}),
 // being new outranks everything but the top of the ladder: a first-timer
 // should read as a first-timer, not as whatever their four games imply
 T(98,"🌱",function(p){return p.games<8},["The Newcomer","Fresh Start","Just Arrived","Welcome Aboard","Unwritten","New Face","The Debutant","Just Sat Down","First Nights","Only Getting Started"],function(p,c){return "Only "+p.games+" game"+(p.games===1?"":"s")+" on the board so far."},true),
 T(30,"🏗️",function(p,c){return c.imp!=null&&c.imp>=40},["Trending Up","Finding Form","Sharpening","On the Rise","Building Something"],function(p,c){return "Up "+c.imp+" points over the last three months."}),
 T(28,"🌊",function(p,c){return c.imp!=null&&c.imp<=-80},["Due a Bounce","Between Gears","Rebuilding","Storm to Ride Out","Better Days Coming"],function(p,c){return "Down "+Math.abs(c.imp)+" over three months - it comes back."}),
 T(26,"🎢",function(p,c){return c.slips>=6},["Gives Everyone a Game","Anything Can Happen","Keeps It Interesting","Every Game Counts","Never a Given"],function(p,c){return "Every board against them is a real game: nothing is a given."}),
 T(24,"👥",function(p,c){return c.topRival>=25},["Old Rivals","Long Rivalry","Regular Matchup","Familiar Foes","The Usual Suspects"],function(p,c){return "Has played one opponent "+c.topRival+" times."}),
 T(22,"🌤️",function(p,c){return c.last5loss},["Keep Swinging","Next One's Yours","Grinding Through","Turning a Corner","Fortunes Will Turn"],function(p,c){return "The next win is coming."}),
 T(20,"⏳",function(p,c){return p.games>=30&&p.peak&&c.now<p.peak[0]-120},["Chasing the Peak","Climbing Back","Road Back","Eyes on the Peak","The Long Climb"],function(p,c){return "Career high was "+p.peak[0]+", currently "+c.now+"."}),
 T(10,"♟️",function(){return true},["The Regular","Club Stalwart","Board Warrior","One of the Crew","Always Game","Sunday Regular","Pull Up a Chair","Part of the Room","Always Welcome","Plays the Game","Keeps It Going","Here for It","On the Books","In the Mix","Good for a Game"],function(p,c){return p.games+" games across "+p.cons+" nights."},true)
];
/* The rise over the last three months, from the full career history: the
   season's own history is at most three months long, so measuring this inside
   it can only ever return nothing. Cached - it is the same answer for everyone
   until the next build. */
var CIMP=null;
function careerImp(){
  if(CIMP) return CIMP;
  CIMP={};
  P.forEach(function(x){
    var q=achP(x), DT=dsOf(q).dates, h=q.hist||[];
    if(h.length<4||x.rd>RS) return;
    var prior=null;
    for(var i=0;i<h.length;i++){ if(daysBetween(DT[h[i][0]],D.date)>=90) prior=h[i]; else break }
    if(prior&&q.games>=12) CIMP[x.n]=x.r-prior[1];
  });
  return CIMP;
}

/* p is the career player; the live board, the rating and the away flag come
   from the season copy, because "top of the ladder" and "no games in 94 days"
   are facts about now. */
function titleCtx(p,live){
  var board=P.filter(function(x){return !away(x)&&x.rd<=RS}), top=board[0], rank1=!!(top&&top.n===live.n);
  var wht=p.wh[0]+p.wh[1]+p.wh[2], blk=p.bl[0]+p.bl[1]+p.bl[2];
  // most improved stays Harold's rule: the two lower brackets only
  var IMP=careerImp(), imp=IMP[live.n]!=null?IMP[live.n]:null, mostImp=null;
  P.forEach(function(x){ var v=IMP[x.n];
    if(v!=null&&x.d!==DIVS[0]&&(mostImp===null||v>mostImp.v)) mostImp={n:x.n,v:v}; });
  var strong=p.bands[0], weak=p.bands[4], f=p.form||"", last5=f.slice(-5);
  var gapBefore=0; if(p.nightly.length>=2){ var a=p.nightly[p.nightly.length-2].ni, b=p.nightly[p.nightly.length-1].ni; gapBefore=b-a-1 }
  // turning up is measured over the nights since they joined, not the club's whole history
  var nis=Object.keys(p.att).map(Number).sort(function(a,b){return a-b}), all=dsOf(p).dates.length;
  var since=nis.length?all-nis[0]:0;
  var idle=live.idle!=null?live.idle:(p.last?daysBetween(p.last,D.date):null);
  return {rank1:rank1, topName:top?top.n:"", beatTop:!!(top&&top.n!==live.n&&p.opp[top.n]&&p.opp[top.n][0]>0),
    now:live.r, rd:live.rd, imp:imp, aw:live.aw,
    // a season one night old cannot tell you who has stopped coming; the career can
    idle:idle, awayNow:!!(live.aw||(!live.ac&&idle!=null&&idle>IDLE)),
    win:wr(p), wpc:cpct(p.wh), bpc:cpct(p.bl), wht:wht, blk:blk,
    att:since?p.cons/since:0, since:since,
    opps:Object.keys(p.opp).length, topRival:(p.c&&p.c.topRival)||0,
    atPeak:!!(p.peak&&Math.abs(live.r-p.peak[0])<=2),
    mostImproved:!!(mostImp&&mostImp.n===live.n&&mostImp.v>=40), dominates:!!(p.vic&&p.vic[1]-p.vic[3]>=8),
    hasNemesis:!!(p.nem&&p.nem[3]-p.nem[1]>=8), wildcard:strong[1]>=5&&weak[3]>=5, noSlips:weak[3]===0&&weak[1]>=8, slips:weak[3],
    returner:p.played&&gapBefore>=3,
    last5win:last5.length===5&&last5.indexOf("L")<0&&last5.indexOf("D")<0, last5loss:last5.length===5&&last5.indexOf("W")<0};
}
/* A title belongs to one player. They are handed out in rating order: the
   highest-rated player takes the best title they qualify for, the next takes
   the best one left. Only the newcomer title and the plain fallback are
   shared - and a shared group hands each holder a different name. */
var TITLE_MAP=null;
function titleOne(live,taken,used){
  var p=achP(live), c=titleCtx(p,live), fit=[];
  for(var i=0;i<TITLES.length;i++){ var t=TITLES[i];
    try{ if(t.test(p,c)) fit.push(t) }catch(e){} }
  fit.sort(function(a,b){ return b.w-a.w });
  var pick=null;
  for(var k=0;k<fit.length;k++){ var g=fit[k];
    if(g.share||!taken||!taken[g.w+"|"+g.names[0]]){ pick=g; break } }
  if(!pick) pick=TITLES[TITLES.length-1];
  var key=pick.w+"|"+pick.names[0];
  if(taken&&!pick.share) taken[key]=1;
  var idx=hashName(live.n)%pick.names.length;
  if(used){ var seen=used[key]||(used[key]={});
    for(var s=0;s<pick.names.length&&seen[idx];s++) idx=(idx+1)%pick.names.length;
    seen[idx]=1 }
  var why=""; try{ why=pick.why(p,c) }catch(e){ why="" }
  return {name:pick.names[idx], ic:pick.ic, why:why};
}
function titleAssign(){
  if(TITLE_MAP) return TITLE_MAP;
  var taken={}, used={}, out={};
  P.filter(function(x){ return !x.gh })
   .slice().sort(function(a,b){ return b.r-a.r||a.n.localeCompare(b.n) })
   .forEach(function(x){ out[x.n]=titleOne(x,taken,used) });
  return TITLE_MAP=out;
}
function titleFor(live){
  var m=titleAssign();
  return m[live.n]||titleOne(live,null,null);
}

/* ---------- achievements ----------
   Fifty of them, and most are not about being good: turning up, playing lots of
   different people, taking on stronger opponents, coming back after a break.
   id doubles as the icon file name: achievements/<id>.png                    */
function achCtx(p){
  const nights=Object.keys(p.att).map(Number).sort((a,b)=>a-b);
  let run=1, bestRun=nights.length?1:0;
  for(let i=1;i<nights.length;i++){ if(nights[i]===nights[i-1]+1){ run++; if(run>bestRun) bestRun=run } else run=1 }
  const DS=dsOf(p), DT=DS.dates;
  let backAfter=0;
  for(let i=1;i<nights.length;i++){
    const gap=daysBetween(DT[nights[i-1]],DT[nights[i]]);
    if(gap>backAfter) backAfter=gap;
  }
  const perNight=p.nightly.map(n=>n.w+n.dr+n.l);
  const opps=Object.keys(p.opp);
  const oppDivs={}; opps.forEach(o=>{ const q=DS.byN[o]; if(q&&q.d) oppDivs[q.d]=1 });
  let debutFaced=false, topBeaten=false;
  const board=P.filter(x=>!away(x)&&x.rd<=RS), top=board[0];
  p.log.forEach(l=>{
    const q=DS.byN[l.o];
    if(q&&q.log&&q.log.length&&q.log[0].ni===l.ni&&q.n!==p.n&&l.ni!==p.log[0].ni) debutFaced=true;
    if(top&&l.o===top.n&&l.s===1) topBeaten=true;
  });
  const sweeps=p.nightly.filter(n=>n.l===0&&n.dr===0&&n.w>=4).length;
  const perfect5=p.nightly.some(n=>n.l===0&&n.dr===0&&n.w>=5);
  const wins=p.rec[0], first=p.first, last=p.last;
  const span=(first&&last)?daysBetween(first,last):0;
  const years=(first&&last)?(new Date(first+"T12:00").getFullYear()!==new Date(last+"T12:00").getFullYear()):false;
  const climb=(p.peak&&p.low)?p.peak[0]-p.low[0]:0;
  const rl=p.log.filter(l=>!l.nr);   // the old system had no brackets
  const startDiv=rl.length?bandAtNi(p,rl[0].ni):p.d;
  const nowDiv=rl.length?bandAtNi(p,rl[rl.length-1].ni):p.d;
  const tro=p.trophies;
  const months={}; nights.forEach(i=>{ months[DT[i].slice(0,7)]=1 });
  const calYears={}; nights.forEach(i=>{ calYears[DT[i].slice(0,4)]=1 });
  const fullNights=p.nightly.filter(n=>n.w+n.dr+n.l>=5).length;
  const tough=p.log.filter(l=>l.orat-l.mrat>=200).length;
  let topRival=0; Object.keys(p.opp).forEach(o=>{ const a=p.opp[o], g=a[0]+a[1]+a[2]; if(g>topRival) topRival=g });
  const beatDivs={}; Object.keys(p.opp).forEach(o=>{ const q=DS.byN[o]; if(q&&q.d&&p.opp[o][0]>0) beatDivs[q.d]=1 });
  const nemesisBeaten=Object.keys(p.opp).some(o=>p.opp[o][0]>=1&&p.opp[o][2]>=4);
  let debuts=0; const seenDebut={};
  p.log.forEach(l=>{ const q=DS.byN[l.o];
    if(q&&q.log&&q.log.length&&q.log[0].ni===l.ni&&q.n!==p.n&&l.ni!==p.log[0].ni&&!seenDebut[q.n]){ seenDebut[q.n]=1; debuts++ } });
  let bounced=false, lossRun=0;
  p.log.forEach(l=>{ if(l.s===0) lossRun++; else { if(l.s===1&&lossRun>=3) bounced=true; lossRun=0 } });
  const field=P.filter(x=>x.n!==p.n&&x.d===p.d&&!away(x)&&x.rd<=RS);
  const fieldLeft=field.filter(x=>!p.opp[x.n]).length;
  const share=nights.length?nights.length/Math.max(1,(DT.length-1-nights[0]+1)):0;
  /* Everything that counts up reads the career, so a season's worth of nights
     cannot make a lifetime of turning up unreachable. Form stays seasonal:
     trophies, promotion, the climb, and how much of this field is left. */
  const K=p.c||null;
  const ctx={months:Object.keys(months).length, calYears:Object.keys(calYears).length, fullNights:fullNights,
    tough:tough, topRival:topRival, beatDivs:Object.keys(beatDivs).length, nemesisBeaten:nemesisBeaten,
    debuts:debuts, bounced:bounced, fieldSize:field.length, fieldLeft:fieldLeft, share:share,
    nights:nights.length, bestRun:bestRun, backAfter:backAfter,
    maxNight:perNight.length?Math.max.apply(null,perNight):0,
    opps:opps.length, oppDivs:Object.keys(oppDivs).length, debutFaced:debutFaced, topBeaten:topBeaten,
    topName:top?top.n:"", sweeps:sweeps, perfect5:perfect5, wins:wins, span:span, years:years, climb:climb,
    promoted:divRank(nowDiv)<divRank(startDiv), tro:tro, gold:tro[0], podium:tro[0]+tro[1]+tro[2],
    fullSet:tro[0]>0&&tro[1]>0&&tro[2]>0, white:p.wh[0]+p.wh[1]+p.wh[2], black:p.bl[0]+p.bl[1]+p.bl[2],
    games:p.games, draws:p.rec[1]};
  if(K){
    ctx.games=K.games; ctx.wins=K.rec[0]; ctx.draws=K.rec[1];
    ctx.nights=K.nights; ctx.bestRun=K.bestRun; ctx.backAfter=K.backAfter;
    ctx.months=K.months; ctx.calYears=K.calYears; ctx.span=K.span;
    ctx.years=K.first.slice(0,4)!==K.last.slice(0,4);
    ctx.opps=K.opps; ctx.topRival=K.topRival; ctx.maxNight=K.maxNight;
    ctx.fullNights=K.full; ctx.sweeps=K.sweeps; ctx.perfect5=K.perfect5;
    ctx.white=K.wh[0]+K.wh[1]+K.wh[2]; ctx.black=K.bl[0]+K.bl[1]+K.bl[2];
    ctx.share=K.share;
  }
  return ctx;
}
function A(id,ic,name,how,test,prog){ return {id:id,ic:ic,name:name,how:how,test:test,prog:prog} }
var ACH=[
 // showing up, which is the whole point of a club
 A("nights-5","☕","Regular","Turn up to 5 club nights.",(p,c)=>c.nights>=5,(p,c)=>[c.nights,5]),
 A("nights-10","🪑","Fixture","Turn up to 10 club nights.",(p,c)=>c.nights>=10,(p,c)=>[c.nights,10]),
 A("nights-15","🏛️","Ever-Present","Turn up to 15 club nights.",(p,c)=>c.nights>=15,(p,c)=>[c.nights,15]),
 A("nights-20","🗿","Pillar of the Club","Turn up to 20 club nights.",(p,c)=>c.nights>=20,(p,c)=>[c.nights,20]),
 A("run-3","📅","Three on the Bounce","Make three club nights in a row.",(p,c)=>c.bestRun>=3,(p,c)=>[c.bestRun,3]),
 A("run-5","🗓️","Five on the Bounce","Make five club nights in a row.",(p,c)=>c.bestRun>=5,(p,c)=>[c.bestRun,5]),
 A("run-8","⏰","Never Misses","Make eight club nights in a row.",(p,c)=>c.bestRun>=8,(p,c)=>[c.bestRun,8]),
 A("reliable","🧭","Reliable","Make three quarters of the nights since you started, over at least 8.",(p,c)=>c.nights>=8&&c.share>=0.75,(p,c)=>[Math.round(c.share*100),75]),
 A("returner","🔁","Back in the Room","Come back after two months away.",(p,c)=>c.backAfter>=60),
 A("long-return","👤","Long Time No See","Come back after six months away.",(p,c)=>c.backAfter>=180),
 // sticking around
 A("months-6","🌙","Six Months a Member","Play in six different months.",(p,c)=>c.months>=6,(p,c)=>[c.months,6]),
 A("months-12","🌀","A Year of Nights","Play in twelve different months.",(p,c)=>c.months>=12,(p,c)=>[c.months,12]),
 A("across-years","🎇","Across the Years","Play in two different calendar years.",(p,c)=>c.calYears>=2,(p,c)=>[c.calYears,2]),
 A("year-one","🎂","One Year In","A year between your first game and your last.",(p,c)=>c.span>=365,(p,c)=>[Math.min(c.span,365),365]),
 A("two-years","🏰","Old Guard","Two years between your first game and your last.",(p,c)=>c.span>=730,(p,c)=>[Math.min(c.span,730),730]),
 // games on the board
 A("games-25","💪","Twenty-Five","Play 25 games.",(p,c)=>c.games>=25,(p,c)=>[c.games,25]),
 A("games-50","🔥","Half a Hundred","Play 50 games.",(p,c)=>c.games>=50,(p,c)=>[c.games,50]),
 A("games-75","⚔️","Seventy-Five","Play 75 games.",(p,c)=>c.games>=75,(p,c)=>[c.games,75]),
 A("games-100","💯","Century","Play 100 games.",(p,c)=>c.games>=100,(p,c)=>[c.games,100]),
 A("games-150","⛏️","The Grind","Play 150 games.",(p,c)=>c.games>=150,(p,c)=>[c.games,150]),
 A("games-200","🗿","Double Century","Play 200 games.",(p,c)=>c.games>=200,(p,c)=>[c.games,200]),
 A("night-5","🏃","Full Card","Play five games in a single night.",(p,c)=>c.maxNight>=5,(p,c)=>[c.maxNight,5]),
 A("full-card-15","🥵","Every Round, Every Time","Play a five-game night, fifteen times over.",(p,c)=>c.fullNights>=15,(p,c)=>[c.fullNights,15]),
 A("full-card-5","📈","Five Full Nights","Play a five-game night, five times over.",(p,c)=>c.fullNights>=5,(p,c)=>[c.fullNights,5]),
 A("full-card-10","🎯","Ten Full Nights","Play a five-game night, ten times over.",(p,c)=>c.fullNights>=10,(p,c)=>[c.fullNights,10]),
 // both sides of the board
 A("white-25","♔","Twenty-Five as White","Play 25 games with White.",(p,c)=>c.white>=25,(p,c)=>[c.white,25]),
 A("white-50","♕","Fifty as White","Play 50 games with White.",(p,c)=>c.white>=50,(p,c)=>[c.white,50]),
 A("black-25","♚","Twenty-Five as Black","Play 25 games with Black.",(p,c)=>c.black>=25,(p,c)=>[c.black,25]),
 A("black-50","♛","Fifty as Black","Play 50 games with Black.",(p,c)=>c.black>=50,(p,c)=>[c.black,50]),
 // who you sit down with
 A("opps-10","🤝","Ten Faces","Play ten different people.",(p,c)=>c.opps>=10,(p,c)=>[c.opps,10]),
 A("opps-20","🌍","Twenty Faces","Play twenty different people.",(p,c)=>c.opps>=20,(p,c)=>[c.opps,20]),
 A("opps-30","🎪","Thirty Faces","Play thirty different people.",(p,c)=>c.opps>=30,(p,c)=>[c.opps,30]),
 A("opps-40","🌐","Knows Everyone","Play forty different people.",(p,c)=>c.opps>=40,(p,c)=>[c.opps,40]),
 A("all-brackets","🧳","Crossed the Divide","Play someone from every bracket.",(p,c)=>c.oppDivs>=D.divisions.length,(p,c)=>[c.oppDivs,D.divisions.length]),
 A("beat-brackets","🏳️","Beaten All Comers","Beat someone from every bracket.",(p,c)=>c.beatDivs>=D.divisions.length,(p,c)=>[c.beatDivs,D.divisions.length]),
 A("own-bracket","📋","Faced the Field","Play every ranked player in your own bracket.",(p,c)=>c.fieldLeft===0&&c.fieldSize>2,(p,c)=>[c.fieldSize-c.fieldLeft,c.fieldSize]),
 A("welcomer-3","🌱","Welcoming","Sit down with three people on their first night.",(p,c)=>c.debuts>=3,(p,c)=>[c.debuts,3]),
 A("rivalry-6","🔁","A Proper Rivalry","Play the same person six times.",(p,c)=>c.topRival>=6,(p,c)=>[c.topRival,6]),
 A("rivalry-10","♾️","The Long Feud","Play the same person ten times.",(p,c)=>c.topRival>=10,(p,c)=>[c.topRival,10]),
 // taking on the hard games
 A("punch-up-50","🥊","Punching Up","Average opponent 50 above you, over 20 games.",(p,c)=>p.games>=20&&!!p.avgOpp&&p.avgOpp-p.r>=50),
 A("punch-up-150","🏋️","No Easy Nights","Average opponent 150 above you, over 25 games.",(p,c)=>p.games>=25&&!!p.avgOpp&&p.avgOpp-p.r>=150),
 A("tough-10","⛰️","Uphill Battles","Play 6 games in a season against people 200 or more above you.",(p,c)=>c.tough>=6,(p,c)=>[c.tough,6]),
 A("tough-25","🗻","Fearless","Play 12 games in a season against people 200 or more above you.",(p,c)=>c.tough>=12,(p,c)=>[c.tough,12]),
 A("tough-50","🤖","Never Backs Down","Play 20 games in a season against people 200 or more above you.",(p,c)=>c.tough>=20,(p,c)=>[c.tough,20]),
 // results, still earned the hard way
 A("wins-25","⭐","Twenty-Five Wins","Win 25 games.",(p,c)=>c.wins>=25,(p,c)=>[c.wins,25]),
 A("wins-50","💥","Fifty Wins","Win 50 games.",(p,c)=>c.wins>=50,(p,c)=>[c.wins,50]),
 A("wins-100","👑","Hundred Wins","Win 100 games.",(p,c)=>c.wins>=100,(p,c)=>[c.wins,100]),
 A("streak-5","🚀","Five Straight","Win five games in a row.",(p,c)=>p.streak[0]>=5,(p,c)=>[p.streak[0],5]),
 A("streak-10","⚡","Ten Straight","Win ten games in a row.",(p,c)=>p.streak[0]>=10,(p,c)=>[p.streak[0],10]),
 A("sweep","🧹","Clean Sweep","Win every game on a night, at least four of them.",(p,c)=>c.sweeps>=1,(p,c)=>[c.sweeps,1]),
 A("sweep-3","🌀","Three Clean Sweeps","Sweep a night three times over.",(p,c)=>c.sweeps>=3,(p,c)=>[c.sweeps,3]),
 A("perfect-5","💎","Perfect Night","Win all five games on a night.",(p,c)=>c.perfect5),
 A("upset-3","🗡️","Giant Killer","Three wins over players 150 or more above you.",(p,c)=>p.upsets>=3,(p,c)=>[p.upsets,3]),
 A("upset-6","💣","Serial Upsetter","Four wins in a season over players 150 or more above you.",(p,c)=>p.upsets>=4,(p,c)=>[p.upsets,4]),
 A("beat-top","👑","Regicide","Beat the player at the top of the ladder.",(p,c)=>c.topBeaten),
 A("comeback","🧱","Bounced Back","Win straight after losing three in a row.",(p,c)=>c.bounced),
 A("nemesis-beaten","⛓️","Monkey Off Your Back","Beat someone who had already beaten you four times.",(p,c)=>c.nemesisBeaten),
 A("draws-4","🤝","Peacemaker","Draw four games.",(p,c)=>c.draws>=4,(p,c)=>[c.draws,4]),
 A("decisive-40","⚔️","No Middle Ground","Play 40 games without a single draw.",(p,c)=>c.games>=40&&c.draws===0,(p,c)=>[Math.min(c.games,40),40]),
 // the night itself
 A("podium-3","🏅","On the Podium","Finish top three on a night, three times.",(p,c)=>c.podium>=3,(p,c)=>[c.podium,3]),
 A("podium-10","🎖️","Podium Regular","Finish top three on five nights in a season.",(p,c)=>c.podium>=5,(p,c)=>[c.podium,5]),
 A("gold-3","🏆","Night Winner","Win three club nights in your bracket.",(p,c)=>c.gold>=3,(p,c)=>[c.gold,3]),
 A("gold-10","👑","Ran the Season","Win four club nights in your bracket in one season.",(p,c)=>c.gold>=4,(p,c)=>[c.gold,4]),
 A("full-set","🥇","The Full Set","Take a first, a second and a third.",(p,c)=>c.fullSet),
 A("two-bracket-podium","🪜","Up and Still Winning","Finish top three in two different brackets.",(p,c)=>Object.keys(p.byDiv).length>=2),
 A("promoted","📈","Moved Up","Climb into a higher bracket.",(p,c)=>c.promoted),
 // the number beside your name
 A("settled","🧊","Settled In","Play enough games for a ranked rating.",(p,c)=>p.rd<=RS),
 A("climb-150","🏔️","Climbing","Rise 150 points from your lowest, over 25 games.",(p,c)=>p.games>=25&&c.climb>=150,(p,c)=>[c.climb,150]),
 A("climb-300","🚀","Long Climb","Rise 300 points from your lowest, over 25 games.",(p,c)=>p.games>=25&&c.climb>=300,(p,c)=>[c.climb,300]),
 A("at-peak","🌞","Career Best","Sit at your highest rating yet, after 25 games.",(p,c)=>p.games>=25&&!!(p.peak&&Math.abs(p.r-p.peak[0])<=2)),
 A("improve-120","📈","On the Up","Gain 120 points over three months.",(p,c)=>p.imp!=null&&p.imp>=120,(p,c)=>[Math.max(0,p.imp||0),120])
];

/* ---------- the club's own list, on top ----------
   Patterns below read this season's games (p.log, grouped by night); the
   counts read the career through the context. Worked out once per player
   and kept on the object, like achWhen does. */
function achX(p){
  if(p._ax) return p._ax;
  const DS=dsOf(p), DT=DS.dates, NT=DS.night, BN=DS.byN, UNR=DS.unrated||{};
  const L=p.log, byNi={};
  L.forEach(l=>{ (byNi[l.ni]=byNi[l.ni]||[]).push(l) });
  const nis=Object.keys(byNi).map(Number).sort((a,b)=>a-b);
  const x={};
  // firsts and runs
  let seenLoss=false; x.playedAfterLoss=false;
  L.forEach(l=>{ if(seenLoss) x.playedAfterLoss=true; if(l.s===0) seenLoss=true });
  let ub=0; x.unbeaten=0; L.forEach(l=>{ if(l.s>0){ ub++; if(ub>x.unbeaten) x.unbeaten=ub } else ub=0 });
  x.peak=Math.max(p.peak?p.peak[0]:0, p.r||0);
  // beating up
  x.maxGap=0;
  L.forEach(l=>{ if(l.s===1){ const g=l.orat-l.mrat; if(g>x.maxGap) x.maxGap=g } });
  x.dragon=false;
  nis.forEach(ni=>{ const N=NT[ni]; if(!N||!N.table.length||UNR[ni]) return;
    let top=null, tr=-1; N.table.forEach(r=>{ const q=BN[r[0]]; if(!q) return; const rr=q.rb[ni]!=null?q.rb[ni]:q.seed; if(rr>tr){ tr=rr; top=r[0] } });   // rating going into that night
    if(top&&top!==p.n&&byNi[ni].some(l=>l.o===top&&l.s===1)) x.dragon=true; });
  // rivalries, in the order the games were played
  const seq={}; L.forEach(l=>{ (seq[l.o]=seq[l.o]||[]).push(l.s) });
  x.settled=false; x.revenge=false; x.turned=false; x.beatUnique=0; x.drewTwice=false; x.maxWith=0;
  Object.keys(seq).forEach(o=>{
    const s=seq[o]; let w=0,d=0,l=0,lossRun=0,wasNeg=false;
    if(s.length>x.maxWith) x.maxWith=s.length;
    s.forEach(r=>{
      if(r===1){ if(l>0) x.settled=true; if(lossRun>=2) x.revenge=true; w++ } else if(r===0){ l++ } else d++;
      lossRun=r===0?lossRun+1:0;
      if(w-l<0) wasNeg=true; if(wasNeg&&w-l>0) x.turned=true;
    });
    if(w>0) x.beatUnique++;
    if(d>=2) x.drewTwice=true;
  });
  x.uno=false; x.youAgain=false;
  for(let i=1;i<L.length;i++){
    if(L[i].o===L[i-1].o&&L[i-1].s===0&&L[i].s===1) x.uno=true;
    if(i>=2&&L[i].o===L[i-1].o&&L[i].o===L[i-2].o) x.youAgain=true;
  }
  x.rollercoaster=false;
  for(let i=4;i<L.length;i++){ const s=L.slice(i-4,i+1).map(l=>l.s); if(s.join(",")==="1,0,1,0,1") x.rollercoaster=true }
  // nights
  x.untouched=false; x.marathon=false; x.personal=false; x.gauntlet=false; x.bossRush=false; x.survivor=false;
  x.reverseSweep=false; x.redemption=false; x.chaos=false; x.imperfect=false; x.mainCharacter=false; x.dejaVu=false; x.groundhog=false;
  let prevRec=null, prevOpps=null;
  nis.forEach(ni=>{
    const g=byNi[ni], w=g.filter(l=>l.s===1).length, d=g.filter(l=>l.s===.5).length, l=g.length-w-d;
    if(g.length>=4&&l===0) x.untouched=true;
    if(g.length>=7) x.marathon=true;
    const beat={}; g.forEach(q=>{ if(q.s===1) beat[q.o]=(beat[q.o]||0)+1 });
    if(Object.values(beat).some(n=>n>=2)) x.personal=true;
    if(Object.keys(beat).length>=3) x.gauntlet=true;
    if(g.filter(q=>q.s===1&&q.orat>q.mrat).length>=3) x.bossRush=true;
    if(g.length>=4&&g[0].s===0&&g[1].s===0&&w>l) x.survivor=true;
    if(g.length>=5&&g[0].s===0&&g[1].s===0&&g[2].s===1&&g[3].s===1&&g[4].s===1) x.reverseSweep=true;
    const lostTo={}; g.forEach(q=>{ if(q.s===0) lostTo[q.o]=1; else if(q.s===1&&lostTo[q.o]) x.redemption=true });
    if(g.some(q=>q.s===1&&q.orat>q.mrat)&&g.some(q=>q.s===0&&q.orat<q.mrat)) x.chaos=true;
    if(w===1&&d===1&&l===1&&g.length===3) x.imperfect=true;
    const mine=p.nightly.find(n=>n.ni===ni);
    if(mine&&mine.delta>0&&mine.delta>=topDelta(DS)[ni]) x.mainCharacter=true;
    const rec=w+"-"+d+"-"+l, opps=g.map(q=>q.o).sort().join("|");
    if(prevRec!==null&&rec===prevRec) x.dejaVu=true;
    if(prevOpps!==null&&opps===prevOpps) x.groundhog=true;
    prevRec=rec; prevOpps=opps;
  });
  // coming back, and the season
  x.comeback=false;
  for(let i=1;i<nis.length;i++){ if(daysBetween(DT[nis[i-1]],DT[nis[i]])>=90&&byNi[nis[i]][0].s===1) x.comeback=true }
  x.plotArmor=false;
  if(p.low&&p.hist.length){ const lowNi=(p.hist.find(h=>h[1]===p.low[0])||[])[0];
    const next=nis.find(ni=>ni>lowNi); if(next!=null&&byNi[next][0].s===1) x.plotArmor=true }
  x.nightGames=nis.map(ni=>byNi[ni].length);   // every night, in order, for the exact-number secrets
  // the season-shaped ones take the best single season on record
  const SK=DS.seasonOf||(()=>0), bySea={}; L.forEach(l=>{ const k=SK(l.ni); if(k!=null) (bySea[k]=bySea[k]||[]).push(l) });   // Seasons 1-7 have no season lines in the record
  x.seasonWins=0; x.seasonGain=0; x.positive=false; x.winsHigher=0; x.lead=0; x.deadEven=false;
  Object.keys(bySea).forEach(k=>{ const g=bySea[k], w=g.filter(l=>l.s===1).length, lo=g.filter(l=>l.s===0).length;
    if(w>x.seasonWins) x.seasonWins=w; if(g.length>=10&&w>lo) x.positive=true;
    const wh=g.filter(l=>l.s===1&&!l.nr&&l.orat-l.mrat>0).length; if(wh>x.winsHigher) x.winsHigher=wh;
    const rec={}; g.forEach(l=>{ const e=rec[l.o]=rec[l.o]||[0,0,0]; e[l.s===1?0:l.s===.5?1:2]++ });
    Object.keys(rec).forEach(o=>{ const e=rec[o]; if(e[0]-e[2]>x.lead) x.lead=e[0]-e[2]; if(e[0]+e[1]+e[2]>=4&&e[0]===e[2]) x.deadEven=true }) });
  const hs={}; p.hist.forEach(h=>{ const k=SK(h[0]); if(k!=null) (hs[k]=hs[k]||[]).push(h) });
  Object.keys(hs).forEach(k=>{ const h=hs[k], gain=h[h.length-1][1]-h[0][1]; if(gain>x.seasonGain) x.seasonGain=gain });
  x.archives=!!(ARC&&ARC.link&&ARC.link[p.n]);
  return p._ax=x;
}
{
  const X=(id,ic,name,how,test,prog)=>ACH.push(A(id,ic,name,how,test,prog));
  // career total at the end of each night this season, counted back from now
  const endedOn=(p,c,n)=>{ let total=c.games; if(total===n) return true; const g=achX(p).nightGames; for(let k=g.length-1;k>=0;k--){ total-=g[k]; if(total===n) return true } return false };
  const nightsOf=(p,c)=>c.nights;
  // firsts
  X("first-move","\u265F\uFE0F","First Move","Play your first recorded game.",(p,c)=>c.games>=1);
  X("first-night","\uD83D\uDEAA","Welcome to the Board","Complete your first club night.",(p,c)=>c.nights>=1);
  X("first-blood","\uD83E\uDE78","First Blood","Win your first game.",(p,c)=>c.wins>=1);
  X("first-draw","\uD83E\uDD1D","Peace Treaty","Record your first draw.",(p,c)=>c.draws>=1);
  X("go-again","\uD83D\uDD01","We Go Again","Play another game after your first loss.",(p,c)=>achX(p).playedAfterLoss);
  X("games-5","\uD83C\uDF31","Getting Settled","Play 5 games.",(p,c)=>c.games>=5,(p,c)=>[c.games,5]);
  X("games-10","\u2615","Regular Customer","Play 10 games.",(p,c)=>c.games>=10,(p,c)=>[c.games,10]);
  X("games-20","\uD83E\uDDE9","One of Us","Play 20 games.",(p,c)=>c.games>=20,(p,c)=>[c.games,20]);
  X("nights-3","\uD83D\uDD6F\uFE0F","Kava Initiate","Turn up to 3 club nights.",(p,c)=>c.nights>=3,(p,c)=>[c.nights,3]);
  // games
  X("games-250","\uD83C\uDFAF","250 Club","Play 250 games.",(p,c)=>c.games>=250,(p,c)=>[c.games,250]);
  X("games-300","\uD83D\uDEE1\uFE0F","Iron Knight","Play 300 games.",(p,c)=>c.games>=300,(p,c)=>[c.games,300]);
  X("games-400","\u2694\uFE0F","Four Hundred Battles","Play 400 games.",(p,c)=>c.games>=400,(p,c)=>[c.games,400]);
  X("games-500","\uD83D\uDC51","Kava Immortal","Play 500 games.",(p,c)=>c.games>=500,(p,c)=>[c.games,500]);
  // wins
  X("wins-5","\uD83C\uDF57","Winner Winner","Win 5 games.",(p,c)=>c.wins>=5,(p,c)=>[c.wins,5]);
  X("wins-10","\uD83D\uDD1F","Double Digits","Win 10 games.",(p,c)=>c.wins>=10,(p,c)=>[c.wins,10]);
  X("wins-20","\uD83C\uDF57","Twenty Piece","Win 20 games.",(p,c)=>c.wins>=20,(p,c)=>[c.wins,20]);
  X("wins-75","\uD83C\uDFF0","Conqueror","Win 75 games.",(p,c)=>c.wins>=75,(p,c)=>[c.wins,75]);
  X("wins-150","\uD83E\uDE93","Executioner","Win 150 games.",(p,c)=>c.wins>=150,(p,c)=>[c.wins,150]);
  X("wins-200","\uD83C\uDFF4","Warlord","Win 200 games.",(p,c)=>c.wins>=200,(p,c)=>[c.wins,200]);
  X("wins-250","\uD83C\uDFDB\uFE0F","Hall of Victors","Win 250 games.",(p,c)=>c.wins>=250,(p,c)=>[c.wins,250]);
  // runs
  X("streak-2","\uD83C\uDF21\uFE0F","Heating Up","Win two games in a row.",(p,c)=>p.streak[0]>=2,(p,c)=>[p.streak[0],2]);
  X("streak-3","\uD83C\uDFA9","Hat Trick","Win three games in a row.",(p,c)=>p.streak[0]>=3,(p,c)=>[p.streak[0],3]);
  X("streak-4","\uD83D\uDD25","On Fire","Win four games in a row.",(p,c)=>p.streak[0]>=4,(p,c)=>[p.streak[0],4]);
  X("streak-7","\uD83D\uDE82","Juggernaut","Win seven games in a row.",(p,c)=>p.streak[0]>=7,(p,c)=>[p.streak[0],7]);
  X("unbeaten-5","\uD83E\uDDF1","Untouchable","Go five games without losing.",(p,c)=>achX(p).unbeaten>=5,(p,c)=>[achX(p).unbeaten,5]);
  X("unbeaten-10","\uD83C\uDFF0","Fortress","Go ten games without losing.",(p,c)=>achX(p).unbeaten>=10,(p,c)=>[achX(p).unbeaten,10]);
  X("unbeaten-15","\uD83E\uDDF1","Iron Wall","Go fifteen games without losing.",(p,c)=>achX(p).unbeaten>=15,(p,c)=>[achX(p).unbeaten,15]);
  X("unbeaten-20","\uD83C\uDF19","The Long Night","Go twenty games without losing.",(p,c)=>achX(p).unbeaten>=20,(p,c)=>[achX(p).unbeaten,20]);
  // rating
  [[1000,"Four Digits","\uD83D\uDD22"],[1100,"Breaking Through","\uD83D\uDCA5"],[1200,"Rising Knight","\u265E"],[1300,"Dangerous","\u26A0\uFE0F"],
   [1400,"Club Fighter","\uD83E\uDD4A"],[1500,"The 1500 Wall","\uD83E\uDDF1"],[1600,"Heavyweight","\uD83C\uDFCB\uFE0F"],[1700,"Elite Company","\uD83C\uDF96\uFE0F"],
   [1800,"Monster","\uD83D\uDC79"],[1900,"Boss Fight","\uD83D\uDC09"]].forEach(([r,nm,ic])=>
    X("reach-"+r,ic,nm,"Reach a rating of "+r+".",(p,c)=>achX(p).peak>=r,(p,c)=>[Math.min(achX(p).peak,r),r]));
  // beating up
  X("upset-50","\uD83E\uDD4A","Punching Above","Beat someone rated 50 or more above you.",(p,c)=>achX(p).maxGap>=50);
  X("upset-100","\uD83D\uDEA8","Upset Alert","Beat someone rated 100 or more above you.",(p,c)=>achX(p).maxGap>=100);
  X("upset-200","\uD83E\uDE83","David","Beat someone rated 200 or more above you.",(p,c)=>achX(p).maxGap>=200);
  X("upset-300","\uD83E\uDD2F","What Just Happened?","Beat someone rated 300 or more above you.",(p,c)=>achX(p).maxGap>=300);
  X("upset-400","\uD83E\uDEE8","There Are Levels?","Beat someone rated 400 or more above you.",(p,c)=>achX(p).maxGap>=400);
  X("dragon","\uD83D\uDC09","Dragon Slayer","Beat the highest-rated player in the room that night.",(p,c)=>achX(p).dragon);
  X("higher-5","\uD83C\uDFF9","Serial Giant Killer","Five wins over players rated above you.",(p,c)=>achX(p).winsHigher>=5,(p,c)=>[achX(p).winsHigher,5]);
  X("higher-10","\uD83D\uDC51","Hunter of Kings","Ten wins over players rated above you.",(p,c)=>achX(p).winsHigher>=10,(p,c)=>[achX(p).winsHigher,10]);
  X("higher-15","\uD83D\uDC06","Predator","Fifteen wins over players rated above you in one season.",(p,c)=>achX(p).winsHigher>=15,(p,c)=>[achX(p).winsHigher,15]);
  // rivalries
  X("rivalry-2","\uD83D\uDC4B","Hello Again","Play the same person twice.",(p,c)=>c.topRival>=2);
  X("rivalry-20","\u2694\uFE0F","Archrivals","Play the same person twenty times, over your whole time at the club.",(p,c)=>c.topRival>=20,(p,c)=>[c.topRival,20]);
  X("settled-score","\uD83E\uDDFE","Settling the Score","Beat someone who had beaten you before.",(p,c)=>achX(p).settled);
  X("revenge-arc","\uD83C\uDFAC","Revenge Arc","Lose twice running to someone, then beat them.",(p,c)=>achX(p).revenge);
  X("tables-turned","\uD83D\uDD04","Tables Turned","Go from behind to ahead against the same person.",(p,c)=>achX(p).turned);
  X("dead-even","\u2696\uFE0F","Dead Even","Four or more games against someone this season, exactly level.",(p,c)=>achX(p).deadEven);
  X("dominance","\uD83E\uDDB8","Dominance","Lead someone by three wins head to head this season.",(p,c)=>achX(p).lead>=3,(p,c)=>[achX(p).lead,3]);
  // the room
  X("opps-5","\uD83E\uDD1D","Making Friends","Play five different people.",(p,c)=>c.opps>=5,(p,c)=>[c.opps,5]);
  X("opps-15","\uD83E\uDD8B","Around the Room","Play fifteen different people.",(p,c)=>c.opps>=15,(p,c)=>[c.opps,15]);
  X("opps-25","\uD83D\uDEC2","Passport Full","Play twenty-five different people.",(p,c)=>c.opps>=25,(p,c)=>[c.opps,25]);
  X("opps-50","\uD83C\uDF10","I Know Everybody Here","Play fifty different people.",(p,c)=>c.opps>=50,(p,c)=>[c.opps,50]);
  X("beat-10","\uD83D\uDE08","Equal Opportunity Menace","Beat ten different people.",(p,c)=>achX(p).beatUnique>=10,(p,c)=>[achX(p).beatUnique,10]);
  X("nights-50","\uD83D\uDD11","Do You Work Here?","Turn up to 50 club nights.",(p,c)=>c.nights>=50,(p,c)=>[c.nights,50]);
  // cups
  X("cup-1","\uD83C\uDFC6","First Cup","Finish top three on a night.",(p,c)=>c.podium>=1);
  X("cup-5","\uD83C\uDFC6","Trophy Shelf","Five top-three finishes.",(p,c)=>c.podium>=5,(p,c)=>[c.podium,5]);
  // a night
  X("untouched","\uD83E\uDDE4","Untouched","Finish a night of four or more games without losing.",(p,c)=>achX(p).untouched);
  X("gauntlet","\uD83E\uDDE8","Gauntlet","Beat three different people in one night.",(p,c)=>achX(p).gauntlet);
  X("boss-rush","\uD83D\uDC7E","Boss Rush","Beat three players rated above you in one night.",(p,c)=>achX(p).bossRush);
  X("survivor","\uD83E\uDE79","Survivor","Lose the first two games of a night and still finish with more wins than losses.",(p,c)=>achX(p).survivor);
  X("reverse-sweep","\uD83E\uDD38","Reverse Sweep","Lose the first two games of a night, then win the next three.",(p,c)=>achX(p).reverseSweep);
  X("chaos","\uD83C\uDF00","Chaos Theory","Beat someone above you and lose to someone below you on the same night.",(p,c)=>achX(p).chaos);
  X("imperfect","\uD83C\uDFAD","Perfectly Imperfect","A night of exactly one win, one draw and one loss.",(p,c)=>achX(p).imperfect);
  X("main-character","\uD83C\uDF1F","Main Character Night","Gain more rating than anyone else that night.",(p,c)=>achX(p).mainCharacter);
  // the season
  X("positive-season","\uD83D\uDCC8","Positive Season","More wins than losses this season, over ten or more games.",(p,c)=>achX(p).positive);
  X("season-wins-10","\uD83D\uDD1F","Ten Win Season","Win ten games in one season.",(p,c)=>achX(p).seasonWins>=10,(p,c)=>[achX(p).seasonWins,10]);
  X("season-wins-20","\uD83D\uDCAF","Twenty Win Season","Win twenty games in one season.",(p,c)=>achX(p).seasonWins>=20,(p,c)=>[achX(p).seasonWins,20]);
  X("season-gain-100","\uD83E\uDDD7","Season Climber","Gain 100 rating points in one season.",(p,c)=>achX(p).seasonGain>=100,(p,c)=>[Math.max(0,achX(p).seasonGain),100]);
  X("season-gain-200","\uD83D\uDE80","Breakout Season","Gain 200 rating points in one season.",(p,c)=>achX(p).seasonGain>=200,(p,c)=>[Math.max(0,achX(p).seasonGain),200]);
  // time
  X("three-years","\uD83C\uDFDB\uFE0F","Ancient One","Three years between your first game and your last.",(p,c)=>c.span>=1095,(p,c)=>[Math.min(c.span,1095),1095]);
  X("archives","\uD83D\uDCDC","From the Archives","Played in Seasons 1 to 7, before this ladder.",(p,c)=>achX(p).archives);
  X("five-years","\uD83D\uDDFF","Living History","Play in five different calendar years.",(p,c)=>c.calYears>=5,(p,c)=>[c.calYears,5]);
  X("the-comeback","\uD83D\uDD1B","The Comeback","Win your first game back after three months away.",(p,c)=>achX(p).comeback);
  // draws and balance
  X("draws-10","\uD83D\uDD4A\uFE0F","Peacekeeper","Draw ten games.",(p,c)=>c.draws>=10,(p,c)=>[c.draws,10]);
  X("balanced","\u2696\uFE0F","Perfectly Balanced","Exactly as many wins as losses, after twenty or more games.",(p,c)=>c.games>=20&&c.wins===c.games-c.wins-c.draws);
  X("rollercoaster","\uD83C\uDFA2","Rollercoaster","Win, lose, win, lose, win - five games running.",(p,c)=>achX(p).rollercoaster);
  // secrets
  X("nice","\uD83D\uDE0F","Nice.","Reach 69 games on record. Nice.",(p,c)=>c.games>=69,(p,c)=>[c.games,69]);
  X("average","\uD83D\uDE10","Perfectly Average","End a night on a rating of exactly 1500.",(p,c)=>p.r===1500||p.hist.some(h=>h[1]===1500));
  X("the-answer","\uD83E\uDDE0","The Answer","End a night on exactly 42 recorded games.",(p,c)=>endedOn(p,c,42));
  X("deja-vu","\uD83D\uDC08\u200D\u2B1B","D\u00E9j\u00E0 Vu","The same win-draw-loss line two nights running.",(p,c)=>achX(p).dejaVu);
  X("uno-reverse","\uD83D\uDD03","Uno Reverse Card","Beat someone in the very next game after they beat you.",(p,c)=>achX(p).uno);
  X("plot-armor","\uD83E\uDDBE","Plot Armor","Win the first game after your lowest rating.",(p,c)=>achX(p).plotArmor);
  X("after-dark","\uD83C\uDF03","Kava After Dark","Earn 25 other achievements.",(p,c)=>false,(p,c)=>[0,25]);
}
var ACHART=(D.achart&&D.achart.length)?D.achart:[];
/* The player as they stood after a given night of the season: enough of them
   for the achievement tests, and no more. Career totals come down by whatever
   they went on to do after that night. */
function playerAsOf(p, upTo){
  const log=p.log.filter(l=>l.ni<=upTo), DT=dsOf(p).dates;
  const q=Object.assign(Object.create(Object.getPrototypeOf(p)), p);
  delete q._ax; delete q._achWhen;   // the season's patterns are not this night's
  q.log=log;
  q.games=log.length;
  q.rec=[0,0,0]; q.wh=[0,0,0]; q.bl=[0,0,0]; q.opp={}; q.att={};
  log.forEach(l=>{
    const k=l.s===1?0:l.s===.5?1:2;
    q.rec[k]++; (l.c==="w"?q.wh:q.bl)[k]++;
    (q.opp[l.o]=q.opp[l.o]||[0,0,0])[k]++;
    q.att[l.ni]=1;
  });
  Object.keys(p.att).forEach(ni=>{ if(+ni<=upTo) q.att[ni]=1 });
  q.cons=Object.keys(q.att).length;
  q.nightly=p.nightly.filter(n=>n.ni<=upTo);
  q.first=log.length?DT[log[0].ni]:null;
  q.last=log.length?DT[log[log.length-1].ni]:null;
  const res=l=>l.s===1?"W":l.s===.5?"D":"L";
  const all=log.map(res); let best=0,cur=0;
  all.forEach(x=>{ cur=x==="W"?cur+1:0; if(cur>best) best=cur });
  let tail=0; for(let i=all.length-1;i>=0&&all[i]==="W";i--) tail++;
  q.streak=[best,tail];
  q.upsets=log.filter(l=>l.s===1&&!(l.first&&log.length>4)&&l.orat-l.mrat>=UPSET).length;
  q.trophies=[0,0,0]; q.byDiv={};
  p.trophyNights.forEach(tn=>{ if(tn[0]<=upTo){
    q.trophies[tn[1]-1]++; (q.byDiv[tn[2]]=q.byDiv[tn[2]]||[0,0,0])[tn[1]-1]++; } });
  const h=p.hist.filter(x=>x[0]<=upTo);
  q.hist=h;
  q.r=h.length?h[h.length-1][1]:p.seed;
  let pk=null, lo=null; h.forEach(x=>{ if(!pk||x[1]>pk[1]) pk=x; if(!lo||x[1]<lo[1]) lo=x });
  q.peak=pk?[pk[1],DT[pk[0]]]:null; q.low=lo?[lo[1],DT[lo[0]]]:null;
  if(p.c){
    // the career, wound back by what the season did after this night
    const after=p.log.filter(l=>l.ni>upTo);
    const back=[0,0,0], bw=[0,0,0], bb=[0,0,0];
    after.forEach(l=>{ const k=l.s===1?0:l.s===.5?1:2;
      back[k]++; (l.c==="w"?bw:bb)[k]++; });
    const nightsAfter=new Set(after.map(l=>l.ni)).size;
    q.c=Object.assign({},p.c,{
      games:p.c.games-after.length,
      rec:[p.c.rec[0]-back[0],p.c.rec[1]-back[1],p.c.rec[2]-back[2]],
      wh:[p.c.wh[0]-bw[0],p.c.wh[1]-bw[1],p.c.wh[2]-bw[2]],
      bl:[p.c.bl[0]-bb[0],p.c.bl[1]-bb[1],p.c.bl[2]-bb[2]],
      nights:p.c.nights-nightsAfter,
      last:q.last||p.c.last});
  }
  return q;
}

/* The first night of the season each achievement came true. Anything already
   true beforehand is not dated: that night is in the vault. */
function achWhen(p){
  if(p._achWhen) return p._achWhen;
  const when={}, nights=p.nightly.map(n=>n.ni);
  let prev=null;
  if(nights.length){
    const before=playerAsOf(p, nights[0]-1);
    prev=new Set(achFor(before).filter(r=>r.got).map(r=>r.a.id));
    prev.forEach(id=>when[id]="earlier");
  }
  nights.forEach(ni=>{
    const now=new Set(achFor(playerAsOf(p,ni)).filter(r=>r.got).map(r=>r.a.id));
    now.forEach(id=>{ if(!prev||!prev.has(id)) when[id]=dsOf(p).dates[ni] });
    prev=now;
  });
  p._achWhen=when;
  return when;
}

function achFor(p){
  const c=achCtx(p);
  const rows=ACH.map(a=>{
    let got=false; try{ got=!!a.test(p,c) }catch(e){}
    let pr=null; try{ pr=a.prog?a.prog(p,c):null }catch(e){}
    return {a:a, got:got, pr:pr};
  });
  const ad=rows.find(r=>r.a.id==="after-dark");
  if(ad){ const n=rows.filter(r=>r.got&&r.a.id!=="after-dark").length; ad.got=n>=25; ad.pr=[Math.min(n,25),25] }
  return rows;
}
function huntTile(){
  const f=eggsFound().size, n=EGG_IDS.length, done=f>=n;
  return '<div class="ach hunt'+(f?' got':'')+'" data-ach="hunt" tabindex="0" role="button" aria-expanded="false" title="Kept in this browser, not on anyone\'s record">'+
    '<span class="ic">'+(done?"\uD83E\uDD5A":"\uD83D\uDD0D")+'</span>'+
    '<span class="tx"><b class="nm2">Egg hunter</b>'+
    '<span class="hw">Found '+f+' of '+n+' easter eggs. Yours, on this device.</span>'+
    '<span class="pgb"><i style="width:'+Math.round(f/n*100)+'%"></i></span></span></div>';
}
/* What they picked up, most recent night first. */
function achFeed(p){
  const when=achWhen(p), by={};
  ACH.forEach(a=>{ const w=when[a.id];
    if(w&&w!=="earlier"){ (by[w]=by[w]||[]).push(a) } });
  const dates=Object.keys(by).sort().reverse().slice(0,3);
  if(!dates.length) return "";
  return '<div class="feed"><b>Recently earned</b>'+dates.map(function(d){
    return '<div class="fd"><small>'+fshort(d)+'</small>'+by[d].map(function(a){
      return '<span class="fa">'+a.ic+' '+esc(a.name)+'</span>' }).join("")+'</div>' }).join("")+
    '</div>';
}
function achBlock(p){
  const rows=achFor(p), got=rows.filter(r=>r.got).length;
  const pct=Math.round(got/rows.length*100);
  const order=rows.slice().sort((x,y)=>{
    if(x.got!==y.got) return x.got?-1:1;
    const px=x.pr?x.pr[0]/x.pr[1]:0, py=y.pr?y.pr[0]/y.pr[1]:0;
    return py-px;
  });
  const tile=r=>{
    const a=r.a, hasImg=ACHART.indexOf(a.id)>=0;
    const ic=hasImg?'<span class="ic" style="background-image:url(achievements/'+a.id+'.png)"></span>'
                   :'<span class="ic">'+a.ic+'</span>';
    let pg="";
    if(!r.got&&r.pr){
      const cur=Math.min(r.pr[0],r.pr[1]);
      pg='<span class="pg">'+cur+' of '+r.pr[1]+'</span><span class="pgb"><i style="width:'+Math.round(cur/r.pr[1]*100)+'%"></i></span>';
    }
    return '<div class="ach'+(r.got?' got':'')+(hasImg?' img':'')+'" data-ach="'+esc(a.id)+'" tabindex="0" role="button" aria-expanded="false" title="'+esc(a.how)+'">'+ic+
      '<span class="tx"><b class="nm2">'+esc(a.name)+'</b><span class="hw">'+esc(a.how)+'</span>'+pg+'</span></div>';
  };
  return '<div class="achhead"><b>'+got+' of '+rows.length+'</b><span class="bar"><i style="width:'+pct+'%"></i></span>'+
    '<small>earned</small></div>'+
    achFeed(p)+
    (function(){ const near=order.filter(r=>!r.got&&r.pr&&r.pr[1]>0&&r.pr[0]<r.pr[1]&&r.pr[0]/r.pr[1]>=.34).slice(0,3);
      return near.length?'<div class="near"><b>Nearly there</b><div class="achs">'+near.map(tile).join("")+'</div></div>':"" })()+
    '<div class="achs" id="achWrap">'+huntTile()+order.slice(0,8).map(tile).join("")+'</div>'+
    '<div class="achs hid" id="achRest">'+order.slice(8).map(tile).join("")+'</div>'+
    '<div class="achinfo hid" id="achInfo"></div>'+
    '<button class="achmore" id="achMore">Show all '+rows.length+'</button>';
}

/* Tap a tile and it says what the achievement is, how it is earned, and where
   this player stands with it. On a phone the tile has no room for that and a
   hover tooltip never opens. */
function achDetail(p,id){
  if(id==="hunt"){ const f=eggsFound().size, n=EGG_IDS.length;
    return {name:"Egg hunter", how:"Find the hidden jokes around the site. Kept in this browser only.", status:f>=n?"All "+n+" found.":f+" of "+n+" found so far.", got:f>=n} }
  const r=achFor(p).find(x=>x.a.id===id); if(!r) return null;
  let status="";
  if(r.got){ const w=achWhen(p)[id]; status=w==="earlier"?"Earned earlier.":w?"Earned "+fd(w)+".":"Earned." }
  else if(r.pr){ const cur=Math.min(r.pr[0],r.pr[1]); status=cur+" of "+r.pr[1]+" so far." }
  else status="Not yet.";
  return {name:r.a.name, how:r.a.how, status:status, got:r.got};
}
function achToggle(tile){
  const p=CUR&&achP(CUR), box=$("#achInfo"); if(!p||!box) return;
  const open=tile.classList.contains("open");
  document.querySelectorAll(".ach.open").forEach(x=>{ x.classList.remove("open"); x.setAttribute("aria-expanded","false") });
  if(open){ box.classList.add("hid"); box.innerHTML=""; return }
  const d=achDetail(p,tile.dataset.ach); if(!d) return;
  tile.classList.add("open"); tile.setAttribute("aria-expanded","true");
  box.innerHTML='<b>'+esc(d.name)+'</b><span>'+esc(d.how)+'</span><em class="'+(d.got?"got":"")+'">'+esc(d.status)+'</em>';
  tile.parentNode.after(box); box.classList.remove("hid");   // under the grid the tile is in
}

/* ---------- fun facts: five, most unusual first ---------- */
function pctile(arr,v){ var n=arr.length; if(!n) return .5; var below=0, eq=0; arr.forEach(function(x){ if(x<v) below++; else if(x===v) eq++ }); return (below+eq/2)/n }
function facts(p){
  var S=dsOf(p), pool=S.list.filter(function(x){return x.games>=5}), wpc=cpct(p.wh), bpc=cpct(p.bl);
  var surprise=function(f,v){ return Math.abs(pctile(pool.map(f),v)-.5) };
  var bestNight=null; p.nightly.forEach(function(n){ if(!n.first&&(!bestNight||n.delta>bestNight.delta)) bestNight=n });
  var c=[];
  if(p.peak&&p.games>=8) c.push([surprise(function(x){return x.peak?x.peak[0]:0},p.peak[0]),"🏔️",p.peak[0],"Career-high rating, reached "+fd(p.peak[1])+"."]);
  if(p.streak[0]>=3) c.push([surprise(function(x){return x.streak[0]},p.streak[0])+.05,"🔥",p.streak[0]+" in a row","Their longest winning run to date."]);
  if(p.upsets>=1) c.push([surprise(function(x){return x.upsets},p.upsets)+.1,"⚡",p.upsets+(p.upsets===1?" upset":" upsets"),"Wins over players rated 150 or more above them."]);
  if(p.vic&&p.vic[1]-p.vic[3]>=2) c.push([surprise(function(x){return x.vic?x.vic[1]-x.vic[3]:0},p.vic[1]-p.vic[3]),"🎯",p.vic[1]+"–"+p.vic[2]+"–"+p.vic[3],"Their best record against anyone — "+nameLink(p.vic[0])+"."]);
  if(p.nem&&p.nem[3]-p.nem[1]>=2) c.push([surprise(function(x){return x.nem?x.nem[3]-x.nem[1]:0},p.nem[3]-p.nem[1]),"🧱",p.nem[1]+"–"+p.nem[2]+"–"+p.nem[3],nameLink(p.nem[0])+" has their number."]);
  if(bestNight&&bestNight.delta>=15) c.push([surprise(function(x){return x.bigNight},bestNight.delta),"🚀","+"+bestNight.delta,"Biggest single night, on "+fd(bestNight.d)+"."]);
  if(p.cons>=2) c.push([surprise(function(x){return x.cons},p.cons),"🪑",p.cons+" of "+S.dates.length,"Club nights turned up to."]);
  if(Math.abs(wpc-bpc)>=10&&p.games>=10) c.push([surprise(function(x){return Math.abs(cpct(x.wh)-cpct(x.bl))},Math.abs(wpc-bpc)),"♟️",(bpc>wpc?bpc:wpc)+"%","Better with "+(bpc>wpc?"Black":"White")+" — "+wpc+"% as White, "+bpc+"% as Black."]);
  if(p.avgOpp) c.push([surprise(function(x){return x.avgOpp||0},p.avgOpp)-.05,"📏",p.avgOpp,"Average rating of everyone they have faced."]);
  var oppsN=Object.keys(p.opp).length; if(oppsN>=2) c.push([surprise(function(x){return Object.keys(x.opp).length},oppsN)-.05,"🌍",oppsN,"Different opponents faced."]);
  if(p.first) c.push([surprise(function(x){return x.first},p.first)-.1,"🌱",(S===MAIN?fshort:fmid)(p.first),"First night on the board."]);
  if(p.games>=2) c.push([surprise(function(x){return x.games},p.games)-.1,"♜",p.games,"Games played in "+S.lower+"."]);
  if(p.low&&p.peak&&p.peak[0]-p.low[0]>=150&&p.games>=10) c.push([surprise(function(x){return x.peak&&x.low?x.peak[0]-x.low[0]:0},p.peak[0]-p.low[0]),"🎢",(p.peak[0]-p.low[0])+" pts","Between their lowest and highest rating."]);
  c.sort(function(a,b){return b[0]-a[0]});
  return c.slice(0,5).map(function(f){return [f[1],f[2],f[3]]});
}

/* ---------- charts ---------- */
function svgWrap(inner,w,h,label){ return '<svg viewBox="0 0 '+w+' '+h+'" width="100%" style="display:block" role="img" aria-label="'+esc(label)+'">'+inner+'</svg>' }
function journey(p,rival){
  var S=dsOf(p), DT=S.dates, h=p.hist;
  if(S.rated===false){ var orr=S.oldR&&S.oldR[p.n];
    return orr?'<p class="cap" style="margin-top:0">The old system kept one number, not a night-by-night line: '+esc(p.n)+' finished Seasons 1&ndash;7 rated <b style="color:var(--cream)">'+orr+'</b>. Not comparable with today&rsquo;s ratings.</p>':'<p style="color:var(--ink-3)">No ratings on record.</p>' }
  if((!h||h.length<2)&&S.oldR&&S.oldR[p.n]!=null&&!(h&&h.length)) return '<p class="cap" style="margin-top:0">The old system kept one number, not a night-by-night line: '+esc(p.n)+' finished it rated <b style="color:var(--cream)">'+S.oldR[p.n]+'</b>. Not comparable with today&rsquo;s ratings.</p>';
  if(!h||h.length<2) return '<p style="color:var(--ink-3)">Not enough nights yet.</p>';
  var fdx=(DT[h[h.length-1][0]].slice(0,4)!==DT[h[0][0]].slice(0,4))?fmid:fshort;
  var W=620,H=250,L=48,R=16,T=18,B=30, lo=1e9,hi=-1e9;
  h.forEach(function(x){lo=Math.min(lo,x[1]-x[2]);hi=Math.max(hi,x[1]+x[2])});
  if(rival&&rival.hist) rival.hist.forEach(function(x){lo=Math.min(lo,x[1]);hi=Math.max(hi,x[1])});
  var pad=(hi-lo)*.08||40; lo-=pad; hi+=pad;
  var st=[25,50,100,200,250,500].find(function(s){return (hi-lo)/s<=5})||1000;
  lo=Math.floor(lo/st)*st; hi=Math.ceil(hi/st)*st;
  var N=h.length, X=function(i){return L+i*(W-L-R)/(N-1)}, Y=function(v){return T+(hi-v)*(H-T-B)/(hi-lo)};
  var tv=[]; for(var v=lo;v<=hi+.5;v+=st) tv.push(v);
  var band=h.map(function(x,i){return X(i)+","+Y(x[1]+x[2])}).join(" ")+" "+h.map(function(x,i){return X(i)+","+Y(x[1]-x[2])}).reverse().join(" ");
  var path=h.map(function(x,i){return (i?"L":"M")+X(i)+","+Y(x[1])}).join(" ");
  var rv=""; if(rival&&rival.hist&&rival.hist.length>1){
    var rmap={}; rival.hist.forEach(function(x){rmap[x[0]]=x[1]});
    var pts=[]; h.forEach(function(x,i){ if(rmap[x[0]]!=null) pts.push((pts.length?"L":"M")+X(i)+","+Y(rmap[x[0]])) });
    if(pts.length>1) rv='<path d="'+pts.join(" ")+'" fill="none" stroke="#8A8276" stroke-width="2" stroke-dasharray="5 4"/>';
  }
  var pk=""; if(p.peak){ var pi=h.findIndex(function(x){return DT[x[0]]===p.peak[1]});
    if(pi>=0) pk='<circle cx="'+X(pi)+'" cy="'+Y(p.peak[0])+'" r="5" fill="none" stroke="#E4B02F" stroke-width="1.5"/>'+
      '<text x="'+X(pi)+'" y="'+(Y(p.peak[0])-10)+'" text-anchor="middle" font-family="JetBrains Mono,monospace" font-size="9" fill="#FFF6E8">peak</text>'; }
  var idx=[0,Math.floor((N-1)/3),Math.floor(2*(N-1)/3),N-1].filter(function(v,i,a){return a.indexOf(v)===i});
  return svgWrap(
    tv.map(function(v){return '<line x1="'+L+'" y1="'+Y(v)+'" x2="'+(W-R)+'" y2="'+Y(v)+'" stroke="#24282C"/><text x="'+(L-8)+'" y="'+(Y(v)+3.5)+'" text-anchor="end" font-family="JetBrains Mono,monospace" font-size="9.5" fill="#8A8276">'+v+'</text>'}).join("")+
    '<polygon points="'+band+'" fill="rgba(255,246,232,.07)"/>'+rv+
    '<path d="'+path+'" fill="none" stroke="#FFF6E8" stroke-width="2" stroke-linejoin="round" stroke-linecap="round"/>'+pk+
    '<circle cx="'+X(N-1)+'" cy="'+Y(h[N-1][1])+'" r="4.5" fill="#FFF6E8" stroke="#161719" stroke-width="2"/>'+
    // a hover target on every night: the date, the rating and how sure it is
    h.map(function(x,i){return '<circle cx="'+X(i)+'" cy="'+Y(x[1])+'" r="10" fill="transparent"><title>'+fdx(DT[x[0]])+': '+x[1]+' \u00b1'+x[2]+'</title></circle>'}).join("")+
    idx.map(function(i){return '<text x="'+X(i)+'" y="'+(H-9)+'" text-anchor="middle" font-family="JetBrains Mono,monospace" font-size="9" fill="#8A8276">'+fdx(DT[h[i][0]])+'</text>'}).join(""),
    W,H,p.n+" rating across "+N+" club nights, now "+p.r)+
    '<div class="lgd">'+
    '<span><i style="display:inline-block;width:14px;border-top:2px solid #FFF6E8;vertical-align:.25em;margin-right:.3rem"></i>Rating</span>'+
    '<span><i style="display:inline-block;width:14px;height:9px;background:rgba(255,246,232,.14);vertical-align:-.1em;margin-right:.3rem"></i>Wiggle room</span>'+
    (rival?'<span><i style="display:inline-block;width:14px;border-top:2px dashed #8A8276;vertical-align:.25em;margin-right:.3rem"></i>'+esc(rival.n)+'</span>':'')+'</div>'+
    '<p class="cap">Rating after each of the last '+N+' club nights. The band is how sure the number is'+(p.peak?'; peak '+p.peak[0]+' on '+fdx(p.peak[1]):'')+'.</p>'+
    (function(){ var rm={}; if(rival&&rival.hist) rival.hist.forEach(function(x){rm[x[0]]=x[1]});
      return numsTable(["Night","Rating","\u00b1"].concat(rival?[rival.n]:[]),h.slice().reverse().map(function(x){
        return [fdx(DT[x[0]]),x[1],x[2]].concat(rival?[rm[x[0]]!=null?rm[x[0]]:"\u2014"]:[]) })) })();
}
/* the night that looks like a refutation of the whole rating system: won more
   than you lost, still went down. There is a deeper motif, and it is who you
   played.                                                                    */
function oddNight(p){
  return p.nightly.filter(n=>!n.first&&n.w>n.l&&n.delta<0)
    .sort((a,b)=>((b.w-b.l)-(a.w-a.l))||(a.delta-b.delta))[0]||null;
}
function oddNightWhy(p,ni){
  const n=p.nightly.find(x=>x.ni===ni); if(!n) return "";
  const gs=p.log.filter(l=>l.ni===ni); if(!gs.length) return "";
  const avg=Math.round(gs.reduce((s,l)=>s+l.orat,0)/gs.length), mine=gs[0].mrat;
  const lost=gs.filter(l=>l.s===0), beat=gs.filter(l=>l.s===1);
  const bits=[];
  bits.push(esc(p.n)+" went "+n.w+"\u2013"+n.dr+"\u2013"+n.l+" on "+fd(n.d)+" and still lost "+Math.abs(n.delta)+" points.");
  bits.push("Everyone that night averaged "+avg+", against "+mine+" going in.");
  if(beat.length) bits.push("Beating someone below you is what the number already expects, so it pays almost nothing.");
  if(lost.length) bits.push("Losing to one of them costs more than those wins earn. That is the whole of it.");
  bits.push("The system is not broken. It is just counting who, not how many.");
  return bits.join(" ");
}
function nightlyRecord(p){
  var d=p.nightly.slice(-16); if(!d.length) return '<p style="color:var(--ink-3)">No nights recorded.</p>';
  var W=620,H=190,L=40,R=12,T=14,B=34, mx=Math.max(1,Math.max.apply(null,d.map(function(x){return x.w+x.dr+x.l})));
  var bw=(W-L-R)/d.length, Y0=H-B, k=(H-T-B)/mx;
  return svgWrap(
    '<line x1="'+L+'" y1="'+Y0+'" x2="'+(W-R)+'" y2="'+Y0+'" stroke="#343A40"/>'+
    '<text x="'+(L-6)+'" y="'+(T+8)+'" text-anchor="end" font-family="JetBrains Mono,monospace" font-size="9" fill="#8A8276">'+mx+'</text>'+
    '<text x="'+(L-6)+'" y="'+(Y0+3)+'" text-anchor="end" font-family="JetBrains Mono,monospace" font-size="9" fill="#8A8276">0</text>'+
    d.map(function(x,i){
      var x0=L+i*bw+bw*0.18, w=bw*0.64, y=Y0, out="";
      [[x.w,"#3BC79A"],[x.dr,"#5B6067"],[x.l,"#F0883E"]].forEach(function(s){ if(!s[0]) return; var hgt=s[0]*k; y-=hgt;
        out+='<rect x="'+x0+'" y="'+y+'" width="'+w+'" height="'+Math.max(0,hgt-2)+'" fill="'+s[1]+'"><title>'+fmid(x.d)+": "+x.w+"W "+x.dr+"D "+x.l+"L</title></rect>" });
      return out;
    }).join("")+
    d.map(function(x,i){ return (i%Math.ceil(d.length/5)===0)?'<text x="'+(L+i*bw+bw/2)+'" y="'+(H-8)+'" text-anchor="middle" font-family="JetBrains Mono,monospace" font-size="8.5" fill="#8A8276">'+fmid(x.d)+'</text>':""}).join(""),
    W,H,"Games won, drawn and lost each night")+
    '<p class="cap">Won, drawn and lost on each of the last '+d.length+' nights played. The old system kept one rating, not a night-by-night change, so this is the record instead.</p>'+
    numsTable(["Night","Won","Drawn","Lost"],d.slice().reverse().map(function(x){return [fmid(x.d),x.w,x.dr,x.l]}));
}
/* every chart's numbers, one tap away: a table for anyone who would rather read than look */
function numsTable(head,rows){
  if(!rows.length) return "";
  return '<details class="nums"><summary>See the numbers</summary><div class="nwrap"><table><thead><tr>'+head.map(function(h,i){return '<th'+(i?' class="r"':'')+'>'+h+'</th>'}).join("")+
    '</tr></thead><tbody>'+rows.map(function(r){return '<tr>'+r.map(function(c,i){return '<td'+(i?' class="n"':'')+'>'+esc(String(c))+'</td>'}).join("")+'</tr>'}).join("")+'</tbody></table></div></details>';
}
/* on a phone a hover title never shows, so a tap on a bar, a dot or a block shows the same words */
(function(){
  if(!(window.matchMedia&&matchMedia("(hover: none)").matches)) return;
  const tip=document.createElement("div"); tip.id="vtip"; tip.setAttribute("role","status"); document.body.appendChild(tip);
  const hide=()=>tip.classList.remove("on");
  document.addEventListener("click",function(e){
    const m=e.target.closest(".card svg rect, .card svg path, .card svg circle, .att i[title]");
    let t=""; if(m){ const k=m.querySelector&&m.querySelector("title"); t=k?k.textContent:(m.getAttribute("title")||"") }
    if(!t){ hide(); return }
    tip.textContent=t; tip.classList.add("on");
    const r=m.getBoundingClientRect();
    tip.style.left=Math.max(12,Math.min(innerWidth-12-tip.offsetWidth,r.left+r.width/2-tip.offsetWidth/2))+"px";
    tip.style.top=Math.max(8,r.top-tip.offsetHeight-8)+"px";
  },true);
  addEventListener("scroll",hide,{passive:true});
})();
/* a bar from the baseline y0, h up (negative) or down (positive): the data end
   rounded, the baseline end square, so every bar visibly starts at zero */
function barPath(x,y0,w,h){
  var r=Math.min(3,Math.abs(h)/2,w/2), y1=y0+h, s=h<0?1:-1;
  return "M"+x+","+y0+"V"+(y1+s*r)+"Q"+x+","+y1+" "+(x+r)+","+y1+"H"+(x+w-r)+"Q"+(x+w)+","+y1+" "+(x+w)+","+(y1+s*r)+"V"+y0+"Z";
}
function nightly(p){
  var S=dsOf(p); if(S.rated===false) return nightlyRecord(p);
  var d=(p.nightly.length>1?p.nightly.filter(function(n){return !n.first&&!n.nr}):p.nightly).slice(-16); if(!d.length) return '<p style="color:var(--ink-3)">No nights recorded.</p>';
  var W=620,H=190,L=40,R=12,T=14,B=34, mx=Math.max(20,Math.max.apply(null,d.map(function(x){return Math.abs(x.delta)})));
  var bw=(W-L-R)/d.length, Y0=T+(H-T-B)/2, k=(H-T-B)/2/mx;
  var ord=function(n){return n===1?"1st":n===2?"2nd":n===3?"3rd":n+"th"};
  return svgWrap(
    '<line x1="'+L+'" y1="'+Y0+'" x2="'+(W-R)+'" y2="'+Y0+'" stroke="#343A40"/>'+
    '<text x="'+(L-6)+'" y="'+(Y0+3)+'" text-anchor="end" font-family="JetBrains Mono,monospace" font-size="9" fill="#8A8276">0</text>'+
    '<text x="'+(L-6)+'" y="'+(T+8)+'" text-anchor="end" font-family="JetBrains Mono,monospace" font-size="9" fill="#8A8276">+'+Math.round(mx)+'</text>'+
    '<text x="'+(L-6)+'" y="'+(H-B+2)+'" text-anchor="end" font-family="JetBrains Mono,monospace" font-size="9" fill="#8A8276">-'+Math.round(mx)+'</text>'+
    d.map(function(x,i){
      var v=x.delta, hgt=Math.max(2,Math.abs(v)*k), w=Math.min(bw*0.5,26), x0=L+i*bw+(bw-w)/2;
      return '<path d="'+barPath(x0,Y0,w,v>=0?-hgt:hgt)+'" fill="'+(v>0?"#3BC79A":v<0?"#F0883E":"#343A40")+'"><title>'+fshort(x.d)+": "+(v>0?"+":"")+v+" · "+x.w+"W "+x.dr+"D "+x.l+"L · "+x.pts+" pts, "+ord(x.place)+" of "+x.of+"</title></path>";
    }).join("")+
    d.map(function(x,i){ return (i%Math.ceil(d.length/5)===0)?'<text x="'+(L+i*bw+bw/2)+'" y="'+(H-8)+'" text-anchor="middle" font-family="JetBrains Mono,monospace" font-size="8.5" fill="#8A8276">'+fshort(x.d)+'</text>':""}).join(""),
    W,H,"Rating points won or lost each night")+
    (oddNight(p)?'<button class="bh" data-bh="'+oddNight(p).ni+'">But Harold&hellip;</button>':'')+
    '<p class="cap">Points gained or lost on each of the last '+d.length+' nights played'+(p.nightly.length>1?', not counting the first night while the rating was still a guess':'')+'. Tap or hover a bar for the record and where they finished that night.</p>'+
    numsTable(["Night","Change","W\u2013D\u2013L","Place"],d.slice().reverse().map(function(x){return [fshort(x.d),(x.delta>0?"+":"")+x.delta,x.w+"\u2013"+x.dr+"\u2013"+x.l,(x.place?ord(x.place)+" of "+x.of:"")]}));
}
function formStrip(p){
  var f=p.form||""; if(!f) return '<p style="color:var(--ink-3)">No games yet.</p>';
  return '<div class="strip">'+f.split("").map(function(c){return '<i class="'+c+'">'+c+'</i>'}).join("")+'</div>'+
   '<p class="cap">Last '+f.length+' games, oldest first. Longest run <b style="color:var(--cream)">'+p.streak[0]+'</b>'+(p.streak[1]>0?' &middot; on <b style="color:var(--cream)">'+p.streak[1]+'</b> right now':' &middot; not on a run')+'.</p>';
}
function bandsChart(p){
  if(dsOf(p).rated===false) return '<p style="color:var(--ink-3)">No ratings on record for the old system.</p>';
  var rows=p.bands.filter(function(b){return b[1]+b[2]+b[3]>0});
  if(!rows.length) return '<p style="color:var(--ink-3)">No games yet.</p>';
  var mx=Math.max.apply(null,rows.map(function(b){return b[1]+b[2]+b[3]}));
  return rows.map(function(b){ var g=b[1]+b[2]+b[3];
    return '<div class="bandrow"><span class="lb">'+b[0]+'</span><span class="bar" style="width:'+(g/mx*100)+'%">'+
      '<i class="bw" style="width:'+(b[1]/g*100)+'%"></i><i class="bd" style="width:'+(b[2]/g*100)+'%"></i><i class="bl" style="width:'+(b[3]/g*100)+'%"></i></span>'+
      '<span class="vv">'+b[1]+'-'+b[2]+'-'+b[3]+'</span></div>' }).join("")+
    '<p class="cap">Opponent strength at the time, first night not counted. Bar length is how often, colour is how it went.</p>';
}
function colourChart(p){
  var tw=p.wh[0]+p.wh[1]+p.wh[2], tb=p.bl[0]+p.bl[1]+p.bl[2], wp=cpct(p.wh), bp=cpct(p.bl);
  function block(lab,a,pc,tot){
    return '<div style="margin-bottom:.8rem"><div style="display:flex;justify-content:space-between;font-family:var(--label);font-size:.8rem;color:var(--ink-2);margin-bottom:.3rem">'+
      '<span>'+lab+' &middot; '+tot+' games</span><span style="font-family:var(--fm);color:var(--cream);font-weight:700">'+pc+'%</span></div>'+
      '<div class="bar"><i class="bw" style="width:'+(tot?a[0]/tot*100:0)+'%"></i><i class="bd" style="width:'+(tot?a[1]/tot*100:0)+'%"></i><i class="bl" style="width:'+(tot?a[2]/tot*100:0)+'%"></i></div>'+
      '<div style="font-family:var(--label);font-size:.8rem;color:var(--ink-2);margin-top:.25rem">'+a[0]+' won &middot; '+a[1]+' drawn &middot; '+a[2]+' lost</div></div>';
  }
  return '<div class="wb2">'+block("As White",p.wh,wp,tw)+block("As Black",p.bl,bp,tb)+'</div><p class="cap">'+(Math.abs(wp-bp)>=10?("Clearly stronger with "+(bp>wp?"Black":"White")+"."):"About the same either way.")+'</p>';
}
/* Every opponent, most-played first: the record, how far ahead or behind,
   and by how much. Eight is enough to read at a glance - a profile with
   seventy of them was three phone screens of table. */
function opponents(p){
  var rec=oppRows(p);
  var rows=Object.keys(rec).map(function(o){ var a=rec[o];
    return {n:o,w:a[0],d:a[1],l:a[2],g:a[0]+a[1]+a[2],net:a[0]-a[2]} })
    .sort(function(a,b){ var A=a.n==="Visitors"?1:0, B=b.n==="Visitors"?1:0;   // a total, not a rival
      return A-B||b.g-a.g||b.net-a.net||a.n.localeCompare(b.n) });
  if(!rows.length) return '<p style="color:var(--ink-3)">No opponents yet.</p>';
  // the lump of departed players dwarfs every real rivalry, so it sets no scale
  var named=rows.filter(function(r){return r.n!=="Visitors"});
  var mx=Math.max.apply(null,(named.length?named:rows).map(function(r){return Math.abs(r.net)}))||1;
  var line=function(r){
    var lump=r.n==="Visitors", gh=!lump&&byN[r.n]&&byN[r.n].gh, tap=!lump&&!gh;
    var k=r.net>0?"var(--gain)":r.net<0?"var(--loss)":"var(--ink-3)", w=Math.min(50,Math.abs(r.net)/mx*50);
    return '<div class="opp"'+(tap?' data-o="'+esc(r.n)+'" tabindex="0" role="button"':' style="cursor:default"')+'>'+
      '<span class="on">'+esc(r.n)+(gh?'<em>visitor</em>':'')+'</span>'+
      '<span class="ow">'+r.w+'<i>&ndash;</i>'+r.d+'<i>&ndash;</i>'+r.l+'</span>'+
      '<span class="ob"><span class="mid"></span>'+
        (r.net>0?'<i class="p" style="width:'+w+'%"></i>':r.net<0?'<i class="m" style="width:'+w+'%"></i>':'')+'</span>'+
      '<span class="ov">'+(r.net>0?"+"+r.net:r.net===0?"=":"\u2212"+Math.abs(r.net))+'</span></div>';
  };
  var top=rows.slice(0,8), rest=rows.slice(8);
  return '<div>'+top.map(line).join("")+'</div>'+
    (rest.length?'<div class="hid" id="oppRest">'+rest.map(line).join("")+'</div>'+
      '<button class="achmore" id="oppMore">Show all '+rows.length+'</button>':'')+
    '<p class="cap">Most played first, then the record: won, drawn, lost. The bar is how far ahead or behind. Tap a name for their page.</p>';
}
function attendance(p){
  var DT=dsOf(p).dates;
  return '<div class="att">'+DT.map(function(d,i){return '<i class="'+(p.att[i]?"on":"")+'" title="'+fmid(d)+(p.att[i]?" — there":" — missed")+'"></i>'}).join("")+'</div>'+
   '<p class="cap">One block per club night, oldest first. There for <b style="color:var(--cream)">'+p.cons+'</b> of '+DT.length+'.</p>'+
   numsTable(["Night",""],DT.map(function(d,i){return [fmid(d),p.att[i]?"There":"Missed"]}).reverse());
}
function recentGames(p){
  if(!p.recent.length) return '<p style="color:var(--ink-3)">No games yet.</p>';
  var nd={}, DT=dsOf(p).dates, cur=dsOf(p)===MAIN; p.nightly.forEach(function(n){nd[n.ni]=n});
  return '<div class="rg-wrap"><table class="rg"><tbody>'+p.recent.map(function(l){ var n=nd[l.ni], r=res(l);
    return '<tr><td class="d">'+(ERAS?'<a href="#/night/'+DT[l.ni]+'">'+(cur?fshort:fmid)(DT[l.ni])+'</a>':(cur?fshort:fmid)(DT[l.ni]))+'</td><td class="o"'+(canOpen(l.o)?' data-o="'+esc(l.o)+'" tabindex="0" role="button"':'')+'><i class="cc c'+l.c+'"></i>'+esc(anon(l.o))+(l.s===1&&l.orat-l.mrat>=200?'<i class="zap" title="Upset alert: '+(l.orat-l.mrat)+' points up">&#9889;</i>':'')+(l.nr?'':'<span style="font-family:var(--fm);font-size:.7rem;color:var(--ink-3)"> '+l.orat+'</span>')+'</td>'+
      '<td class="rs '+r+'">'+r+'</td><td class="dl2" style="color:'+(n&&n.delta>0?"var(--gain)":n&&n.delta<0?"var(--loss)":"var(--ink-3)")+'">'+(n&&!n.nr?(n.delta>0?"+":"")+n.delta:"")+'</td></tr>' }).join("")+'</tbody></table></div>'+
    '<p class="cap">Newest first. The block is the side they had'+(dsOf(p).rated===false?'.':'; the last column is the rating change for that whole night.')+'</p>';
}
/* the club's number one, caught losing */
const WINNERS=[
 "More wins than losses. The number takes its time agreeing.",
 "A winning record. Somebody had to be on the good side of it.",
 "Wins outnumber losses here. Quietly, without fuss.",
 "Ahead on the count. The hard part is staying there."];
function openingEggs(p){
  const board=P.filter(x=>!away(x)&&x.rd<=RS), top=board[0], bottom=board[board.length-1];
  const lastN=p.nightly[p.nightly.length-1];
  const say=(msg,id,ms)=>setTimeout(function(){ if(CUR===p) egg(msg,ms||3600,null,id) },12000);

  // the top of the ladder, caught dropping one
  if(top&&top.n===p.n&&lastN&&lastN.l>0&&Math.random()<0.7){
    say("The bigger they are, the harder they fall. Or something like that.",
        "mighty-fall",4000); return;
  }
  // the bottom rung. Somebody real reads this, so it is warm or it is nothing.
  if(bottom&&bottom.n===p.n&&board.length>4&&Math.random()<0.8){
    say("Somebody has to hold the bottom rung. It is the only one with room above it.",
        "bottom-rung",4200); return;
  }
  // the most recent arrival at the club
  const newest=P.filter(x=>x.first).sort((a,b)=>a.first<b.first?1:-1)[0];
  if(newest&&newest.n===p.n&&Math.random()<0.8){
    say("Newest name on the board. Everyone here started exactly where you are.",
        "newest",4200); return;
  }
  // sat opposite more of the club than anyone
  const travelled=P.reduce((m,x)=>(!m||Object.keys(x.opp).length>Object.keys(m.opp).length)?x:m,null);
  if(travelled&&travelled.n===p.n&&Math.random()<0.7){
    say("Has sat opposite more of this club than anybody. "+Object.keys(p.opp).length+" different people.",
        "most-travelled",4200); return;
  }
  // two people on exactly the same number
  const twin=P.filter(x=>x.n!==p.n&&!away(x)&&Math.abs(x.r-p.r)<=5)
    .sort((a,b)=>Math.abs(a.r-p.r)-Math.abs(b.r-p.r))[0];
  if(twin&&Math.random()<0.9){
    const gap=Math.abs(twin.r-p.r);
    say(gap===0?("Dead level with "+twin.n+" on "+p.r+". Somebody will have to do something about that.")
               :("Neck and neck with "+twin.n+", "+gap+" point"+(gap===1?"":"s")+" apart. One game settles it."),
        "twin",4200); return;
  }
  if(p.rec[0]>p.rec[2]&&p.games>=10&&Math.random()<0.15){
    say(WINNERS[Math.floor(Math.random()*WINNERS.length)],"winning-record",3400);
  }
}
function scoutLine(p){
  const w=wr(p);
  if(p.streak[1]>=3) return "Scouting report: on a run. Bring a clock and a plan.";
  if(p.rec[1]>=4) return "Scouting report: hard to beat, harder to finish off.";
  if(p.upsets>=4) return "Scouting report: has beaten better. Do not relax.";
  if(p.cons>=15) return "Scouting report: always here. That is the whole trick.";
  if(w>=60) return "Scouting report: wins more than they lose. Annoying.";
  return "Scouting report: dangerous when underestimated.";
}
/* The cups are the era's totals, every bracket counted - the top bracket alone
   read as wrong against eighty nights. The split by bracket goes underneath
   when there is more than one; the old system had no brackets. */
/* Section titles, by the same rule the finale uses. A frozen season page
   shows only what had been won by then. */
const CROWNS=D.crowns||{};
function crownList(p){
  const all=CROWNS[p.n]||[];
  return D.arch?all.filter(c=>c.no<=D.arch):all;
}
function trophyHead(p){
  const L=["First","Second","Third"], counts=p.trophies||[0,0,0];
  const any=counts[0]+counts[1]+counts[2];
  const divs=Object.keys(p.byDiv).filter(d=>p.byDiv[d][0]+p.byDiv[d][1]+p.byDiv[d][2]>0).sort((a,b)=>divRank(a)-divRank(b));
  const dn=d=>d==="all"?"old system":shortDiv(d);
  const under=divs.length===1?dn(divs[0]):divs.length>1?"all brackets":shortDiv(p.d);
  const tip=any ? "Top-three finishes on a club night, in "+dsOf(p).lower : "No top-three finish yet in "+dsOf(p).lower;
  const cr=crownList(p);
  const ctip=cr.length?("Won their section outright in "+(cr.length===1?"season ":"seasons ")+
      cr.map(function(c){return c.no}).join(", ")+" \u2014 "+cr.map(function(c){return shortDiv(c.d)}).filter(function(v,i,a){return a.indexOf(v)===i}).join(", "))
    :"Has never won a section over a whole season";
  const crown='<div class="it crown'+(cr.length?'':' z')+'" title="'+esc(ctip)+'">'+
    '<span class="pic ts"></span><span class="n">\u00d7'+cr.length+'</span>'+
    '<span class="lb">Section</span></div>'+regTile(p)+'<div class="tsep" aria-hidden="true"></div>';
  const cups='<div class="tset">'+crown+L.map(function(lab,i){
    return '<div class="it'+(counts[i]?'':' z')+'"><span class="pic t'+(i+1)+'"></span>'+
      '<span class="n">\u00d7'+counts[i]+'</span>'+
      '<span class="lb">'+lab+'</span></div>';
  }).join("")+'</div>';
  // the split by bracket reads first / second / third, the same order as the cups
  // one bracket a line, so a count never wraps away from the bracket it belongs to
  const split=divs.length>1?divs.map(d=>{ const c=p.byDiv[d];
    return '<span class="tp"><b>'+esc(dn(d))+'</b><i>'+c[0]+' / '+c[1]+' / '+c[2]+'</i></span>' }):[];
  return '<div class="ptro" id="ptro" title="'+esc(tip)+'">'+cups+
    '<p class="cap2">Season titles \u00b7 cups '+(split.length?'by bracket':'in '+esc(under))+'</p>'+
    (split.length?'<div class="tprev">'+split.join("")+'</div>':'')+'</div>';
}
function trophyLine(p){
  const T=p.trophies;
  return '<span class="trow">'+[0,1,2].map(function(i){
    return '<i class="t'+(i+1)+'"></i>'+(T[i]?T[i]:'<s>0</s>') }).join("")+'</span>';
}
/* Opponents as the page shows them: everyone who has left the club and is no
   longer listed collapses into a single Visitors line, so a profile never has
   two rows that both read the same. */
function oppRows(p){
  var rec={}, gone=null;
  Object.keys(p.opp).forEach(function(o){ var a=p.opp[o];
    if(isVis(o)){ gone=gone||[0,0,0]; gone[0]+=a[0]; gone[1]+=a[1]; gone[2]+=a[2]; return }
    rec[o]=a });
  if(gone) rec["Visitors"]=gone;
  return rec;
}
function suggestRivals(p){
  var out=[], seen={};
  // only people on the board: a visitor's chip opens nothing when tapped
  var add=function(n,lab){ if(n&&n!==p.n&&byN[n]&&!byN[n].gh&&!seen[n]){ seen[n]=1; out.push([n,lab]) } };
  var most=null; Object.keys(p.opp).forEach(function(o){ if(byN[o]&&byN[o].gh) return;
    var g=p.opp[o][0]+p.opp[o][1]+p.opp[o][2]; if(!most||g>most[1]) most=[o,g] });
  if(most) add(most[0],"most played");
  if(p.nem&&p.nem[4]<0) add(p.nem[0],"nemesis");
  var close=null; P.forEach(function(x){ if(x.n===p.n||away(x)) return; var d=Math.abs(x.r-p.r); if(!close||d<close[1]) close=[x.n,d] });
  if(close) add(close[0],"closest rating");
  return out.slice(0,3);
}
function comparePanel(p,R){
  var opts=P.filter(function(x){return x.n!==p.n}).sort(function(a,b){return b.r-a.r}), DT=dsOf(p).dates;
  var sel='<div class="cmpsel"><label for="rivalSel">Compare with</label><select id="rivalSel"><option value="">Pick a player…</option>'+
    opts.map(function(o){return '<option value="'+esc(o.n)+'"'+(RIVAL&&RIVAL.n===o.n?" selected":"")+'>'+esc(o.n)+' — '+o.r+'</option>'}).join("")+'</select></div>';
  if(!R) return sel+'<p style="margin:.2rem 0 0;color:var(--ink-3);font-size:.88rem;line-height:1.5">Their rating line drops onto the journey chart, with the head-to-head and every stat side by side.</p>';
  var a=p.opp[R.n]||null, net=a?a[0]-a[2]:0;
  var lastMeet=null; for(var i=p.log.length-1;i>=0;i--){ if(p.log[i].o===R.n){ lastMeet=p.log[i]; break } }
  var groups=[["Strength",[["Rating",p.r||0,R.r||0],["Win rate",wr(p),wr(R),"%"],["Upsets",p.upsets,R.upsets],["Best run",p.streak[0],R.streak[0]]],true],
              ["Activity",[["Games",p.games,R.games],["Nights",p.cons,R.cons]],false],
              ["Style",[["As White",cpct(p.wh),cpct(R.wh),"%"],["As Black",cpct(p.bl),cpct(R.bl),"%"]],true]];
  var body=groups.map(function(g){ return '<div class="cgrp">'+g[0]+'</div>'+g[1].map(function(r){
    var A=r[1], B=r[2], suf=r[3]||"", tot=(A+B)||1, pa=Math.round(A/tot*100), pb=100-pa, aw=g[2]&&A>B, bw=g[2]&&B>A;
    return '<div class="cmprow"><div class="lab">'+r[0]+'</div><div class="line"><span class="va'+(aw?" win":"")+'">'+A+suf+'</span>'+
      '<span class="cmpbar"><i class="a'+(aw?" win":"")+'" style="width:'+pa+'%"></i><i class="b'+(bw?" win":"")+'" style="width:'+pb+'%"></i></span>'+
      '<span class="vb'+(bw?" win":"")+'">'+B+suf+'</span></div></div>' }).join("") }).join("");
  return sel+'<div class="vsbar"><div class="side">'+av(p.n,"m")+'<b>'+esc(p.n)+'</b><span>'+p.r+'</span><em>this page</em></div>'+
   '<div class="mid"><em>Head to head</em><div class="sc2">'+(a?('<span style="color:'+(net>0?"var(--gain)":"var(--ink-2)")+'">'+a[0]+'</span><span style="color:var(--ink-3)">–</span><span style="color:'+(net<0?"var(--gain)":"var(--ink-2)")+'">'+a[2]+'</span>'):'<span style="color:var(--ink-3);font-size:.9rem">never met</span>')+'</div></div>'+
   '<div class="side">'+av(R.n,"m")+'<b>'+nameLink(R.n)+'</b><span>'+(R.r||"")+'</span></div></div>'+
   (a?'<p style="text-align:center;font-family:var(--fm);font-size:.7rem;color:var(--ink-3);margin:-.6rem 0 1rem">'+(a[1]?a[1]+' drawn &middot; ':'')+'last met '+fmid(DT[lastMeet.ni])+', '+esc(p.n)+' '+(lastMeet.s===1?"won":lastMeet.s===.5?"drew":"lost")+'</p>':'')+oddsLine(p,R)+body;
}

/* ---------- eras: the same derivation, over any run of nights ----------
   The board is one season. A profile can be redrawn over Season 8, 9, 10,
   the old system's Seasons 1-7, or everything: each is a dataset - dates,
   games, ratings - derived exactly the way the season is, and every chart
   reads the dataset its player came from. */
const ERAS=D.eras||null;
const MAIN={key:"cur",dates:DATES,night:NIGHT,byN:byN,list:P,rated:true,label:SEA,lower:seaLower,unrated:{},seasonOf:()=>SEASON?SEASON.no:0};
function dsOf(p){ return (p&&p.S)||MAIN }
const fmid=s=>s?new Date(s+"T12:00").toLocaleDateString("en-GB",{day:"numeric",month:"short",year:"2-digit"}):"";
const fmy=s=>s?new Date(s+"T12:00").toLocaleDateString("en-GB",{month:"short",year:"numeric"}):"";
function bandAtNi(p,ni){ const S=dsOf(p); if(S===MAIN) return divAt(p.n,ni); return S.bandAt?(S.bandAt(p.n,ni,p.rb[ni]!=null?p.rb[ni]:p.seed)||p.d):p.d }
// the biggest single-night gain anyone in the dataset made, per night
function topDelta(S){ if(S.topD) return S.topD; const t={}; S.list.forEach(q=>q.nightly.forEach(n=>{ if(t[n.ni]==null||n.delta>t[n.ni]) t[n.ni]=n.delta })); return S.topD=t }
function deriveSet(S){
  const dates=S.dates, L=dates.length, pl={}, unr=S.unrated||{};
  const get=n=>{ if(!pl[n]){ const m=byN[n];
      const q=pl[n]={n:n, gh:S.member?!S.member(n):(!m||!!m.gh), d:m?m.d:"", c:m?m.c:null, imp:m?m.imp:null, S:S, aw:m?m.aw:0, ac:m?m.ac:0,
        seed:(S.seed&&S.seed[n]!=null)?S.seed[n]:(m?m.seed:1000), hist:(S.hist&&S.hist[n])||[], log:[], opp:{}, rec:[0,0,0], wh:[0,0,0], bl:[0,0,0], games:0, att:{}, rb:{}};
      let prev=q.seed; q.hist.forEach(h=>{ q.rb[h[0]]=prev; prev=h[1] });
      q.r=q.hist.length?q.hist[q.hist.length-1][1]:(S.oldR&&S.oldR[n]!=null?S.oldR[n]:q.seed);
      q.rd=q.hist.length?q.hist[q.hist.length-1][2]:(m?m.rd:RS) }
    return pl[n] };
  const rb=(p,ni)=>p.rb[ni]!=null?p.rb[ni]:p.seed;
  S.games.forEach(g=>{ const ni=g[0], w=get(g[1]), b=get(g[2]), r=g[3], nr=!!unr[ni];
    const sw=r==="w"?1:r==="b"?0:.5, k=sw===1?0:sw===.5?1:2;
    w.log.push({ni,o:b.n,orat:nr?0:rb(b,ni),mrat:nr?0:rb(w,ni),s:sw,c:"w",nr:nr});
    b.log.push({ni,o:w.n,orat:nr?0:rb(w,ni),mrat:nr?0:rb(b,ni),s:1-sw,c:"b",nr:nr});
    w.games++; b.games++; w.att[ni]=1; b.att[ni]=1;
    w.rec[k]++; b.rec[2-k]++; w.wh[k]++; b.bl[2-k]++;
    (w.opp[b.n]=w.opp[b.n]||[0,0,0])[k]++; (b.opp[w.n]=b.opp[w.n]||[0,0,0])[2-k]++; });
  const byeOf={};
  (S.byes||[]).forEach(a=>{ const p=get(a[1]); p.att[a[0]]=1; const at=byeOf[a[0]]=byeOf[a[0]]||{}; at[p.n]=(at[p.n]||0)+(a[2]!=null?a[2]:0.5) });
  const NT=dates.map((d,i)=>({pts:{},g:{},ni:i}));
  Object.keys(pl).forEach(n=>pl[n].log.forEach(l=>{ const N=NT[l.ni]; N.pts[n]=(N.pts[n]||0)+l.s; N.g[n]=(N.g[n]||0)+1 }));
  Object.keys(byeOf).forEach(ni=>{ const N=NT[ni]; Object.keys(byeOf[ni]).forEach(n=>{ N.pts[n]=(N.pts[n]||0)+byeOf[ni][n]; N.byes=(N.byes||0)+1 }) });
  NT.forEach(N=>{
    N.table=Object.keys(N.pts).map(n=>[n,N.pts[n],N.g[n]]).sort((a,b)=>b[1]-a[1]||a[2]-b[2]);
    N.place={}; N.table.forEach((row,i)=>{ N.place[row[0]]=(i>0&&N.table[i-1][1]===row[1])?N.place[N.table[i-1][0]]:i+1 });
    N.sec={}; N.secDiv={}; const byDiv={};
    N.table.forEach(row=>{ const p=pl[row[0]]; if(!p||p.gh||row[2]<TROPHY_MIN) return;
      const d=(S.bandAt&&S.bandAt(p.n,N.ni,rb(p,N.ni)))||"all";
      N.secDiv[row[0]]=d; (byDiv[d]=byDiv[d]||[]).push(row) });
    Object.keys(byDiv).forEach(d=>{ let place=0, prev=null;
      byDiv[d].forEach((row,i)=>{ if(prev===null||row[1]!==prev){ place=i+1; prev=row[1] } N.sec[row[0]]=place }) });
  });
  const BANDS=[["Much stronger",150,9999],["Stronger",50,150],["Even",-50,50],["Weaker",-150,-50],["Much weaker",-9999,-150]];
  const fin=p=>{
    const lg=p.log;
    const nightsIn=Object.keys(p.att).map(Number).sort((a,b)=>a-b);
    p.cons=nightsIn.length; p.lastNi=nightsIn.length?nightsIn[nightsIn.length-1]:null;
    p.last=p.lastNi!=null?dates[p.lastNi]:null; p.idle=null; p.played=!!(lg.length&&lg[lg.length-1].ni===L-1); p.delta=null;
    p.form=lg.slice(-20).map(res).join("");
    const all=lg.map(res); let best=0,cur=0; all.forEach(x=>{ cur=x==="W"?cur+1:0; if(cur>best) best=cur });
    let tail=0; for(let i=all.length-1;i>=0&&all[i]==="W";i--) tail++;
    p.streak=[best,tail];
    const ni0=lg.length?lg[0].ni:-1; lg.forEach(l=>{ l.first=l.ni===ni0 });
    const rated=lg.filter(l=>!l.nr);
    p.bands=BANDS.map(b=>{ const o=[b[0],0,0,0]; rated.forEach(l=>{ if(l.first&&lg.length>4) return; const gap=l.orat-l.mrat; if(gap>=b[1]&&gap<b[2]) o[l.s===1?1:l.s===.5?2:3]++ }); return o });
    const nn={}; lg.forEach(l=>{ const e=nn[l.ni]=nn[l.ni]||[0,0,0]; e[l.s===1?0:l.s===.5?1:2]++ });
    const hmap={}; p.hist.forEach(h=>hmap[h[0]]=h[1]);
    p.nightly=Object.keys(nn).map(Number).sort((a,b)=>a-b).map(ni=>{ const N=NT[ni];
      return {ni, d:dates[ni], delta:unr[ni]?0:(hmap[ni]!=null?hmap[ni]:p.r)-rb(p,ni), w:nn[ni][0], dr:nn[ni][1], l:nn[ni][2],
        pts:N.pts[p.n]||0, place:N.place[p.n]||0, of:N.table.length, first:ni===lg[0].ni, nr:!!unr[ni]} });
    let pk=null, lo=null; p.hist.forEach(h=>{ if(!pk||h[1]>pk[1]) pk=h; if(!lo||h[1]<lo[1]) lo=h });
    p.peak=pk?[pk[1],dates[pk[0]]]:null; p.low=lo?[lo[1],dates[lo[0]]]:null;
    p.avgOpp=rated.length?Math.round(rated.reduce((s,l)=>s+l.orat,0)/rated.length):null;
    p.upsets=rated.filter(l=>l.s===1&&!(l.first&&lg.length>4)&&l.orat-l.mrat>=UPSET).length;
    p.nem=null; p.vic=null;
    Object.keys(p.opp).forEach(o=>{ const a=p.opp[o], g=a[0]+a[1]+a[2]; if(g<3) return; const net=a[0]-a[2];
      if(!p.nem||net<p.nem[4]) p.nem=[o,a[0],a[1],a[2],net]; if(!p.vic||net>p.vic[4]) p.vic=[o,a[0],a[1],a[2],net]; });
    p.first=lg.length?dates[lg[0].ni]:null;
    p.trophies=[0,0,0]; p.trophyNights=[]; p.byDiv={};
    NT.forEach((N,ni)=>{ const pl_=N.sec[p.n];
      if(pl_>=1&&pl_<=3){ const d=N.secDiv[p.n]||p.d; p.trophies[pl_-1]++; p.trophyNights.push([ni,pl_,d]); (p.byDiv[d]=p.byDiv[d]||[0,0,0])[pl_-1]++ } });
    p.topDiv=Object.keys(p.byDiv).sort((a,b)=>divRank(a)-divRank(b))[0]||p.d;
    p.recent=lg.slice(-10).reverse();
    p.bigNight=0; p.nightly.forEach(n=>{ if(!n.first&&n.delta>p.bigNight) p.bigNight=n.delta });
    return p;
  };
  Object.keys(pl).forEach(n=>fin(pl[n]));
  S.night=NT; S.byN=pl; S.players=pl; S.list=Object.keys(pl).map(n=>pl[n]).filter(p=>!p.gh);
  S.blank=n=>fin(get(n));
  return S;
}
const SCOPES={};
/* Everyone the old era rated is a member of it, whatever became of them since.
   Anonymised names are not, the same as on that season's own page. */
const oldBands=()=>(ERAS&&ERAS.old&&ERAS.old.bands)||{};
const wasMember=n=>n.indexOf("Visitor ")!==0&&!!oldBands()[n];
const everMember=n=>wasMember(n)||!!(byN[n]&&!byN[n].gh);
const oldRating=n=>{ const a=ARCBY[n]||(ARC&&ARC.link&&ARC.link[n]?ARCBY[ARC.link[n]]:null); return a?a.r:null };
function scopeDefs(){
  if(!ERAS) return [];
  // every season the page holds, the old ones included
  const OS=(ERAS.old&&ERAS.old.season)||[];
  const seen={}, nos=[];
  const add=no=>{ if(no!=null&&!seen[no]){ seen[no]=1; nos.push(no) } };
  ERAS.season.forEach(add); OS.forEach(add);
  if(SEASON) add(SEASON.no);
  nos.sort((a,b)=>b-a);
  const datesOf=no=>{ const a=ERAS.dates.filter((d,i)=>ERAS.season[i]===no);
    return a.length?a:(ERAS.old&&ERAS.old.dates?ERAS.old.dates.filter((d,i)=>OS[i]===no):[]) };
  const defs=nos.map(no=>{ const cur=SEASON&&no===SEASON.no, ds=datesOf(no);
    return {k:"s"+no, label:cur&&!D.arch?"Current season":seasonName(no), sub:cur?(D.arch?"final":"Season "+no):(ds.length?(ds[0].slice(0,4)===ds[ds.length-1].slice(0,4)?fmy(ds[0]).slice(0,3):fmy(ds[0]))+" \u2013 "+fmy(ds[ds.length-1]):"")} });
  if(D.arch) defs.unshift({k:"live",label:"Current season",sub:"on the ladder"});
  // the old-system pages hold only what came before them, and say so
  defs.push({k:"all",label:"Whole career",
    sub:!D.era0?"":(SEASON&&SEASON.no>1?"seasons 1\u2013"+SEASON.no+" on record here":"season 1 on record here")});
  return defs;
}
function scopeOf(k){
  if(SCOPES[k]) return SCOPES[k];
  const O=ERAS.old?ERAS.old.dates.length:0, F=ERAS.dates, nm=i=>NAMES[i];
  const snaps=(D.divhist||[]).slice().sort((a,b)=>a.date<b.date?-1:1);
  // the bracket someone was in on a Glicko night: fixed for the season from the
  // anchor on, the roster's sheet before that, the rating band failing both
  const bandFull=(name,ni,rIn)=>{ const no=ERAS.season[ni], bm=ERAS.bands[name];
    if(bm&&bm[no]) return bm[no];
    let s=null; snaps.forEach(x=>{ if(x.date<=F[ni]&&x.div[name]) s=x.div[name] });
    return s||bandOf(rIn) };
  let S;
  const oR={}; P.forEach(p=>{ const r=oldRating(p.n); if(r!=null) oR[p.n]=r });
  if(k==="old"){ const un={}; ERAS.old.dates.forEach((d,i)=>un[i]=1);
    S={key:k,label:"Seasons 1\u20137",lower:"seasons 1\u20137",dates:ERAS.old.dates,games:ERAS.old.games.map(g=>[g[0],nm(g[1]),nm(g[2]),g[3]]),byes:[],hist:{},seed:{},unrated:un,bandAt:null,oldR:oR,rated:false,seasonOf:()=>null} }
  else if(k==="all"){ const un={}; for(let i=0;i<O;i++) un[i]=1;
    const hist={}; Object.keys(ERAS.hist).forEach(n=>{ hist[n]=ERAS.hist[n].map(h=>[h[0]+O,h[1],h[2]]) });
    S={key:k,label:"Whole career",lower:"their whole career",dates:ERAS.old.dates.concat(F),
      games:ERAS.old.games.map(g=>[g[0],nm(g[1]),nm(g[2]),g[3]]).concat(ERAS.games.map(g=>[g[0]+O,nm(g[1]),nm(g[2]),g[3]])),
      byes:ERAS.byes.map(b=>[b[0]+O,nm(b[1]),b[2]]),hist:hist,seed:ERAS.seed,unrated:un,oldR:oR,
      bandAt:(name,ni,rIn)=>ni<O?null:bandFull(name,ni-O,rIn),member:everMember,rated:true,seasonOf:ni=>ni<O?null:ERAS.season[ni-O]} }
  else if(ERAS.old&&(ERAS.old.season||[]).indexOf(+k.slice(1))>=0){
    const no=+k.slice(1), OS=ERAS.old.season, OD=ERAS.old.dates, OH=ERAS.old.hist||{}, OB=ERAS.old.bands||{};
    const idx=[]; OS.forEach((s,i)=>{ if(s===no) idx.push(i) });
    const off=idx[0], inS=i=>i>=off&&i<off+idx.length;
    const hist={}, seed={};
    Object.keys(OH).forEach(n=>{ const h=OH[n], before=h.filter(x=>x[0]<off);
      seed[n]=before.length?before[before.length-1][1]:1000;
      hist[n]=h.filter(x=>inS(x[0])).map(x=>[x[0]-off,x[1],x[2]]); });
    S={key:k,label:"Season "+no,lower:"season "+no,dates:idx.map(i=>OD[i]),
      games:ERAS.old.games.filter(g=>inS(g[0])).map(g=>[g[0]-off,nm(g[1]),nm(g[2]),g[3]]),
      byes:[],hist:hist,seed:seed,unrated:{},
      bandAt:(name,ni,rIn)=>(OB[name]||{})[no]||null,member:wasMember,rated:true,seasonOf:()=>no};
  }
  else { const no=+k.slice(1), idx=[]; ERAS.season.forEach((s,i)=>{ if(s===no) idx.push(i) });
    const off=idx.length?idx[0]:F.length, inS=i=>i>=off&&i<off+idx.length;
    const hist={}, seed={}; Object.keys(ERAS.hist).forEach(n=>{ const before=ERAS.hist[n].filter(h=>h[0]<off);
      seed[n]=before.length?before[before.length-1][1]:ERAS.seed[n]; hist[n]=ERAS.hist[n].filter(h=>inS(h[0])).map(h=>[h[0]-off,h[1],h[2]]) });
    S={key:k,label:"Season "+no,lower:"season "+no,dates:idx.map(i=>F[i]),games:ERAS.games.filter(g=>inS(g[0])).map(g=>[g[0]-off,nm(g[1]),nm(g[2]),g[3]]),
      byes:ERAS.byes.filter(b=>inS(b[0])).map(b=>[b[0]-off,nm(b[1]),b[2]]),hist:hist,seed:seed,unrated:{},
      bandAt:(name,ni,rIn)=>bandFull(name,ni+off,rIn),rated:true,seasonOf:()=>no} }
  return SCOPES[k]=deriveSet(S);
}
let SCOPE=SEASON?"s"+SEASON.no:"cur";
const isCurScope=k=>!ERAS||k==="cur"||(SEASON&&k==="s"+SEASON.no);
function scoped(p,k){ if(!p||isCurScope(k)) return p; const S=scopeOf(k); return S.players[p.n]||S.blank(p.n) }
const achP=p=>scoped(p,ERAS?"all":"cur");   // achievements read the whole career
function kpiHTML(p){
  const S=dsOf(p), cur=S===MAIN;
  let rating;
  if(cur&&p.rd>RS){ const s=settleOf(p);
    rating='<div><dt>Rating</dt><dd class="kset">Settling<span class="sbar"><i style="width:'+s.pct+'%"></i></span><small>'+s.txt+' \u00b7 now '+p.r+'</small></dd></div>' }
  else if(S.rated===false) rating='<div><dt>Old rating</dt><dd>'+(S.oldR&&S.oldR[p.n]!=null?S.oldR[p.n]:'&mdash;')+'<small>old system</small></dd></div>';
  else if(cur||S.key==="all") rating='<div><dt>Rating</dt><dd>'+p.r+'<small>probably '+(p.r-Math.round(1.96*p.rd))+'&ndash;'+(p.r+Math.round(1.96*p.rd))+'</small></dd></div>';
  else rating='<div><dt>Rating</dt><dd>'+(p.hist.length?p.r+'<small>at the end</small>':(S.oldR&&S.oldR[p.n]!=null?S.oldR[p.n]+'<small>old system</small>':'&mdash;<small>not rated</small>'))+'</dd></div>';
  return rating+
    '<div><dt>Record</dt><dd>'+p.rec.join("\u2013")+'<small>W\u2013D\u2013L</small></dd></div>'+
    '<div><dt>Win rate</dt><dd style="color:'+(wr(p)>=50?"var(--gain)":"var(--loss)")+'">'+wr(p)+'%<small>across '+p.games+' games</small></dd></div>'+
    '<div><dt>Nights</dt><dd>'+p.cons+'<small>of '+S.dates.length+'</small></dd></div>'+
    '<div class="hm"><dt>Peak</dt><dd>'+(p.peak?p.peak[0]+'<small>'+(cur?fshort:fmid)(p.peak[1])+'</small>':'&mdash;')+'</dd></div>';
}
function scopeBar(p){
  const bar=$("#scope"); if(!ERAS){ bar.classList.add("hid"); return }
  const defs=scopeDefs();
  if(!defs.some(d=>d.k===SCOPE)) SCOPE=defs[0].k;
  const show=defs.filter(d=>d.k==="live"||isCurScope(d.k)||d.k==="all"||d.k===SCOPE||scoped(p,d.k).games>0);
  $("#scopeSel").innerHTML=show.map(d=>{ const sp=scoped(p,d.k);
    return '<option value="'+d.k+'"'+(d.k===SCOPE?' selected':'')+'>'+d.label+(d.sub?' \u00b7 '+d.sub:'')+'</option>' }).join("");
  const sp=scoped(p,SCOPE), S=dsOf(sp);
  { const rb=$("#recapBtn"), no=/^s[0-9]+$/.test(SCOPE)?+SCOPE.slice(1):null;
    rb.classList.toggle("hid",!(no&&sp.games>0));
    rb.textContent=no&&SEASON&&no===SEASON.no&&!D.arch?"Season so far":"Season recap";
    rb.onclick=function(){ if(no) openRecap(p.n,no) }; }
  { const no=/^s[0-9]+$/.test(SCOPE)?+SCOPE.slice(1):(SEASON?SEASON.no:null), done=no!=null&&(isCurScope(SCOPE)?FINAL:seasonDone(no));
    const sn=S.dates.filter(d=>!NOCOUNT.has(d)).length, need=Math.ceil(sn/2), gn=gameNights(sp,S.dates), short=done&&sp.games>0&&gn<need;
    let nq=$("#scopeNq"); if(!nq){ nq=document.createElement("p"); nq.id="scopeNq"; nq.className="nqbar"; $("#scope").after(nq) }
    nq.innerHTML=short?E(NQ_NOTE+" for "+(isCurScope(SCOPE)?SEA:S.label)+" rewards: "+gn+" of "+sn+" nights, "+need+" needed.")+' <a href="#/rules/placing">Rules</a>':"";
    nq.hidden=!short; }
  $("#scopeNote").textContent=sp.games?(sp.games+" games \u00b7 "+sp.cons+" of "+S.dates.length+" nights"+(sp.first&&sp.last&&sp.first!==sp.last?" \u00b7 "+fmy(sp.first)+" \u2013 "+fmy(sp.last):"")):"No games in "+S.lower+".";
  bar.classList.remove("hid");
  $("#scopeSel").onchange=function(){
    if(this.value==="live"){ location.href="./#/p/"+encodeURIComponent(CUR.n)+(RIVAL?"/vs/"+encodeURIComponent(RIVAL.n):""); return }
    SCOPE=this.value; renderScope(CUR); scopeBar(CUR) };
}
/* a row of the season strip picks that season, like the dropdown does */
function pickScope(k){ if(!scopeDefs().some(d=>d.k===k)) return; SCOPE=k; scopeBar(CUR); renderScope(CUR);
  const b=$("#scope"); if(b) scrollTo({top:b.getBoundingClientRect().top+scrollY-8,behavior:"instant"}) }
/* everything on the profile below the name that the era picker redraws */
function renderScope(p){
  const sp=scoped(p,SCOPE), S=dsOf(sp), cur=S===MAIN;
  $("#ptro").outerHTML=trophyHead(sp);
  $("#psub").innerHTML='<span>'+esc(longDiv(p.d))+'</span><span>'+sp.games+' games'+(cur?'':' \u00b7 '+esc(S.label))+'</span>'+(clubBadge(p.n)?'<span class="pclub">'+clubBadge(p.n)+'nights</span>':'')+(p.rd>RS?'<span class="pill set">settling \u00b7 '+settleOf(p).txt+'</span>':'')+(away(p)?'<span class="pill">away \u00b7 '+awayWhy(p)+'</span>':'');
  $("#upnext").innerHTML=(cur||S.key==="all")?upNextLine(p):"";
  $("#stand").innerHTML=cur?standStrip(p):"";
  if(!cur&&!sp.games){
    $("#kpis").innerHTML=""; $("#facts").innerHTML=""; $("#factsH").textContent="";
    $("#graphs").innerHTML='<p class="cap" style="margin:0 0 1rem">'+esc(p.n)+' has no games in '+S.lower+'.</p>'; $("#graphs2").innerHTML=""; $("#pvMore").hidden=true;
    $("#graphs3").innerHTML='<div class="gwrap">'+card("Achievements \u00b7 whole career", achBlock(achP(p)), "gwide")+'</div>';
    return }
  $("#kpis").innerHTML=kpiHTML(sp);
  $("#factsH").textContent=(cur?SEA:S.key==="all"?"Career":S.label)+" highlights";
  $("#facts").innerHTML=facts(sp).map(function(f){return '<div class="fact"><div class="ic">'+f[0]+'</div><div class="ft"><b>'+f[1]+'</b><span>'+f[2]+'</span></div></div>'}).join("");
  drawGraphs();
}


/* ---------- showing up: the clubs, the regular, settling in, what is next ----------
   The best stats sites reward turning up as well as winning. Everything here
   is worked out from the same games as the rest of the page. Art Harold has
   drawn sits in trophies/; anything not drawn yet falls back to an emoji. */
const TART=D.trophyart||[];
const hasArt=k=>TART.indexOf(k)>=0;
const CLUBS=[5,10,25,50,100];
const GT=[25,50,100,150,200,250,300,400,500,750,1000];
const WT=[10,25,50,75,100,150,200,250,300];
const clubToday=()=>new Date(Date.now()-new Date().getTimezoneOffset()*60000).toISOString().slice(0,10);
const oldN=()=>(ERAS&&ERAS.old&&ERAS.old.dates)?ERAS.old.dates.length:0;
const careerS=()=>ERAS?scopeOf("all"):null;
function careerOf(n){ const S=careerS(); return S?(S.players[n]||null):(byN[n]||null) }
function allSeasonOf(i){ const O=oldN(); return i<O?((ERAS.old.season||[])[i]):ERAS.season[i-O] }
/* a member of the club: not a one-off visitor, not somebody who asked to be unlisted */
const isMember=n=>!isVis(n)&&(byN[n]?!byN[n].gh:wasMember(n));
const canOpen=n=>!!(byN[n]&&!byN[n].gh);
const nameLink=n=>canOpen(n)?'<span class="nlk" data-n="'+E(n)+'" tabindex="0" role="button">'+E(n)+'</span>':E(anon(n));
function clubOf(k){ let t=0; CLUBS.forEach(x=>{ if(k>=x) t=x }); return t }
let NIGHTS_OF=null;
function nightsOf(n){
  if(!NIGHTS_OF){ NIGHTS_OF={}; const S=careerS();
    if(S) Object.keys(S.players).forEach(k=>{ NIGHTS_OF[k]=Object.keys(S.players[k].att).filter(x=>!BATCH.has(S.dates[+x])).length }) }
  if(NIGHTS_OF[n]!=null) return NIGHTS_OF[n];
  const q=careerOf(n); return q?q.cons:0 }
/* strongest bracket first, today's or the old era's, read from the name */
function divOrder(d){ const i=DIVS.indexOf(d); if(i>=0) return i;
  const num=parseInt(String(d).replace(/[^0-9]/g,""),10)||0; return /^over/i.test(String(d))?-1e5-num:-num }
function clubBadge(n){
  if(isVis(n)) return "";
  const k=nightsOf(n), t=clubOf(k); if(!t) return "";
  const art=hasArt("nights-"+t);
  return '<span class="mc mc'+t+(art?' art':'')+'" title="Has come to '+k+' club nights" aria-label="'+t+' or more club nights">'+
    (art?'<i style="background-image:url(trophies/nights-'+t+'.png)"></i>':'<b>'+t+'+</b>')+'</span>';
}
const artOr=(k,emo,cls)=>hasArt(k)?'<span class="'+cls+' art" style="background-image:url(trophies/'+k+'.png)"></span>':'<span class="'+cls+' emo">'+emo+'</span>';

/* ---------- regular of the season: most nights, any rating ---------- */
let REGS=null;
function regulars(){
  if(REGS) return REGS; REGS={}; if(!ERAS) return REGS;
  const add=(no,key,n,g)=>{ if(no==null||isVis(n)) return;
    const d=key.charAt?(key.charAt(0)==="o"?ERAS.old.dates[+key.slice(1)]:null):ERAS.dates[key];
    if(d&&NOCOUNT.has(d)) return;   // a one-off night: not part of the season
    const s=REGS[no]=REGS[no]||{nights:{},games:{},all:{}};
    s.games[n]=(s.games[n]||0)+g;
    if(d&&BATCH.has(d)) return;   // a backlog date: games, not a night anyone came to
    s.all[key]=1; (s.nights[n]=s.nights[n]||{})[key]=1 };
  const OS=(ERAS.old&&ERAS.old.season)||[];
  ((ERAS.old&&ERAS.old.games)||[]).forEach(g=>{ const no=OS[g[0]]; add(no,"o"+g[0],NAMES[g[1]],1); add(no,"o"+g[0],NAMES[g[2]],1) });
  ERAS.games.forEach(g=>{ const no=ERAS.season[g[0]]; add(no,g[0],NAMES[g[1]],1); add(no,g[0],NAMES[g[2]],1) });
  ERAS.byes.forEach(b=>{ add(ERAS.season[b[0]],b[0],NAMES[b[1]],0) });
  Object.keys(REGS).forEach(no=>{ const s=REGS[no];
    s.total=Object.keys(s.all).length;
    s.rows=Object.keys(s.nights).filter(isMember).map(n=>({n:n,k:Object.keys(s.nights[n]).length,g:s.games[n]||0}))
      .sort((a,b)=>b.k-a.k||b.g-a.g||a.n.localeCompare(b.n));
    const t=s.rows[0]; s.win=t?s.rows.filter(r=>r.k===t.k&&r.g===t.g).map(r=>r.n):[] });
  return REGS;
}
/* a season counts once it is over: on a frozen page, that season and every one before it */
const seasonDone=no=>D.arch?no<=D.arch:(SEASON?no<SEASON.no:true);
function regSeasons(n){ const R=regulars(); return Object.keys(R).map(Number).filter(no=>seasonDone(no)&&R[no].win.indexOf(n)>=0).sort((a,b)=>a-b) }

/* ---------- settling in ----------
   A new rating is a guess until it has a few nights behind it. The number
   of nights that takes is read from everyone who has already settled. */
let SETTLE_N=null;
function settleNights(){
  if(SETTLE_N) return SETTLE_N; const c=[];
  if(ERAS){ const S=careerS(), O=oldN();
    Object.keys(ERAS.hist).forEach(n=>{ const p=S.players[n]; if(!p) return;
      const played={}; Object.keys(p.att).forEach(x=>{ if(+x>=O) played[+x-O]=1 });
      let k=0, got=0; ERAS.hist[n].forEach(x=>{ if(got||!played[x[0]]) return; k++; if(x[2]<=RS) got=k });
      if(got) c.push(got) }) }
  c.sort((a,b)=>a-b); SETTLE_N=c.length?c[Math.floor(c.length/2)]:3; return SETTLE_N;
}
function settleOf(p){
  const pct=Math.max(5,Math.min(95,Math.round((350-p.rd)/(350-RS)*100)));
  let k=p.cons; if(ERAS){ const q=careerOf(p.n), O=oldN(); if(q) k=Object.keys(q.att).filter(x=>+x>=O).length }
  const left=Math.max(1,settleNights()-k);
  return {pct:pct,left:left,txt:left===1?"about 1 more night":"about "+left+" more nights"};
}
function settleCell(p){ const s=settleOf(p);
  return '<span class="setl" title="Rating so far: '+p.r+' ±'+p.rd+'"><b>Settling</b><span class="sbar"><i style="width:'+s.pct+'%"></i></span><em>'+s.txt+'</em></span>' }

/* ---------- win chances ----------
   The expected score of one game, from both ratings and how sure the system
   is of each - Glickman's formula. A draw counts as half. */
function winChance(r1,rd1,r2,rd2){
  const q=Math.log(10)/400, rd=Math.sqrt(rd1*rd1+rd2*rd2), g=1/Math.sqrt(1+3*q*q*rd*rd/(Math.PI*Math.PI));
  return 1/(1+Math.pow(10,-g*(r1-r2)/400));
}
/* what one win against somebody of your own rating is worth, about */
function winWorth(p){
  const q=Math.log(10)/400, rd=Math.max(p.rd,30), ro=60, g=1/Math.sqrt(1+3*q*q*ro*ro/(Math.PI*Math.PI));
  const d2=1/(q*q*g*g*.25); return Math.max(1,Math.round(q/(1/(rd*rd)+1/d2)*g*.5));
}

/* ---------- what is coming up: the next milestone within reach ---------- */
function nextOf(list,v){ for(let i=0;i<list.length;i++) if(list[i]>v) return list[i]; return null }
function careerCups(){ const S=careerS(), out={};
  if(!S) return out;
  S.list.forEach(q=>{ if(!isMember(q.n)) return; const t=q.trophies[0]+q.trophies[1]+q.trophies[2]; if(t) out[q.n]=t });
  return out }
function upNextFor(n,loose){
  const q=careerOf(n); if(!q) return [];
  const out=[], k=nightsOf(n), g=q.games, w=q.rec[0];
  const c=nextOf(CLUBS,k); if(c&&(loose||c-k<=2)) out.push({n:n,s:(c-k)/c,ic:"🎟️",goal:c+" nights",left:(c-k)+" to go",cur:k,tgt:c,t:(c-k)+" night"+(c-k===1?"":"s")+" to the "+c+" club"});
  const gg=nextOf(GT,g); if(gg&&(loose||gg-g<=5)) out.push({n:n,s:(gg-g)/gg,ic:"♟️",goal:gg+" games",left:(gg-g)+" to go",cur:g,tgt:gg,t:(gg-g)+" game"+(gg-g===1?"":"s")+" to "+gg});
  const ww=nextOf(WT,w); if(ww&&(loose||ww-w<=3)) out.push({n:n,s:(ww-w)/ww,ic:"⭐",goal:ww+" wins",left:(ww-w)+" to go",cur:w,tgt:ww,t:(ww-w)+" win"+(ww-w===1?"":"s")+" to "+ww});
  const cc=careerCups(), mine=cc[n]||0;
  let above=null; Object.keys(cc).forEach(o=>{ if(o!==n&&cc[o]>mine&&(!above||cc[o]<cc[above])) above=o });
  if(above&&(loose||cc[above]-mine<=2)) out.push({n:n,s:(cc[above]-mine)/Math.max(4,cc[above]),ic:"🏆",goal:"Catch "+nameLink(above),left:(cc[above]-mine)+" cup"+(cc[above]-mine===1?"":"s")+" to go",cur:mine,tgt:cc[above],
    t:(cc[above]-mine)+" cup"+(cc[above]-mine===1?"":"s")+" to catch "+nameLink(above)+" ("+cc[above]+")"});
  return out;
}
function drawSoon(){
  const box=$("#soon"); if(!box) return;
  if(D.arch||!ERAS){ box.innerHTML=""; return }
  const who=P.filter(p=>!p.gh&&!away(p)&&(p.games>0||(PRESEASON&&p.ls>0))&&(div==="all"||p.d===div));
  let items=[]; who.forEach(p=>{ items=items.concat(upNextFor(p.n,false)) });
  items.sort((a,b)=>a.s-b.s||a.n.localeCompare(b.n));
  if(!items.length){ box.innerHTML=""; return }
  const li=x=>'<li data-n="'+E(x.n)+'" tabindex="0" role="button"><span class="si">'+x.ic+'</span>'+av(x.n,"s")+'<b>'+E(x.n)+'</b><span>'+x.t+'</span></li>';
  box.innerHTML='<div class="sh"><h2>Coming <span>up</span></h2></div>'+
    '<p class="l">Close to something. One good night gets them there.</p>'+
    '<ul class="soon">'+items.slice(0,6).map(li).join("")+'</ul>'+
    (items.length>6?'<ul class="soon hid" id="soonRest">'+items.slice(6).map(li).join("")+'</ul><button class="achmore" id="soonMore">Show all '+items.length+'</button>':'');
  const m=$("#soonMore"); if(m) m.onclick=function(){ const o=$("#soonRest").classList.toggle("hid")===false; this.textContent=o?"Show fewer":"Show all "+items.length };
}
function upNextLine(p){
  if(D.arch||!ERAS||p.gh) return "";
  const it=upNextFor(p.n,true).sort((a,b)=>a.s-b.s).slice(0,3);
  const cards=it.map(x=>'<div class="upc"><span class="upk">'+x.goal+'</span><b>'+x.left+'</b>'+
    '<span class="upb" role="img" aria-label="'+x.cur+' of '+x.tgt+'"><i style="width:'+Math.max(4,Math.round(x.cur/x.tgt*100))+'%"></i></span></div>');
  if(p.rd<=RS) cards.push('<div class="upc win"><span class="upk">One win vs an equal</span><b>+'+winWorth(p)+'</b><small>rating points, about</small></div>');
  if(!cards.length) return "";
  return '<div class="upnext"><h3 class="upt">Up next</h3><div class="upg">'+cards.join("")+'</div></div>';
}
function standStrip(p,compact){
  if(D.arch||!p) return "";
  const list=P.filter(x=>x.games>0&&!x.gh&&!away(x)&&x.rd<=RS).sort((a,b)=>b.r-a.r);
  if(list.length<4) return "";
  const hiR=list[0].r, loR=list[list.length-1].r, pad=Math.max(15,(hiR-loR)*.04), lo=loR-pad, hi=hiR+pad;
  const X=r=>(Math.max(lo,Math.min(hi,r))-lo)/(hi-lo)*100;
  // the brackets as shaded zones, strongest on the right, each named underneath
  let zones="";
  D.divisions.forEach((d,k)=>{
    const a=Math.max(lo,isFinite(DIVFLOOR[k])?DIVFLOOR[k]:lo), b=Math.min(hi,k===0?hi:DIVFLOOR[k-1]);
    if(b<=a) return;
    const n=list.filter(x=>x.d===d).length;
    zones+='<div class="ssz z'+Math.min(k,3)+(d===p.d?' mine':'')+'" style="left:'+X(a).toFixed(2)+'%;width:'+(X(b)-X(a)).toFixed(2)+'%">'+
      '<span><b>'+E(shortDiv(d))+'</b> \u00b7 '+n+' player'+(n===1?'':'s')+'</span></div>' });
  // everyone else is a quiet dot; near neighbours step up and down so none hides another
  let dots="", last=-9, flip=0;
  list.slice().reverse().forEach(x=>{ if(x.n===p.n) return; const px=X(x.r);
    flip=px-last<1.6?(flip?0:1):0; last=px;
    dots+='<i class="ssd'+(flip?' up':'')+'" style="left:'+px.toFixed(2)+'%" title="'+E(x.n)+' '+x.r+'"></i>' });
  const at=list.findIndex(x=>x.n===p.n), settled=at>=0, mx=X(p.r);
  const side=mx>86?' r':mx<14?' l':'';
  const me='<i class="ssme'+(settled?'':' unset')+side+'" style="left:'+mx.toFixed(2)+'%"><b>'+(compact?'You':E(p.n))+' \u00b7 '+p.r+'</b></i>';
  const inB=rankedIn(p.d), bi=inB.findIndex(x=>x.n===p.n);
  const head=settled
    ?'<b>'+ordinal(at+1)+'</b> of '+list.length+' on the ladder'+(bi>=0?'<span class="sep">\u00b7</span><b>'+ordinal(bi+1)+'</b> of '+inB.length+' in '+E(shortDiv(p.d)):'')
    :'Still settling. The ring shows where the number sits for now.';
  return '<div class="stand'+(compact?' cp':'')+'"><div class="ssh"><h3>Where '+(compact?'you stand':E(p.n)+' stands')+'</h3><p>'+head+'</p></div>'+
    '<div class="sst" role="img" aria-label="'+E(p.n)+' is '+(settled?ordinal(at+1)+' of '+list.length:'still settling')+' on the ladder">'+zones+'<div class="ssline"></div>'+dots+me+'</div></div>';
}

/* ---------- a page for every night ---------- */
function sysHist(n,i){
  const O=oldN();
  if(i<O) return {h:((ERAS.old&&ERAS.old.hist)||{})[n]||[],seed:1000};
  return {h:(ERAS.hist[n]||[]).map(x=>[x[0]+O,x[1],x[2]]),seed:ERAS.seed[n]!=null?ERAS.seed[n]:1000};
}
function nightFacts(i){
  const S=careerS(), d=S.dates[i], N=S.night[i], no=allSeasonOf(i);
  const out={i:i,d:d,no:no,batch:BATCH.has(d),players:N.table.length,games:S.games.filter(g=>g[0]===i),
    firsts:[],pbs:[],clubs:[],gms:[],climb:null,upset:null,sweeps:[],win:[],cups:{},sn:null,of:null};
  const before={};
  N.table.forEach(row=>{ const n=row[0], p=S.players[n]; if(!p) return;
    const H=sysHist(n,i), at=H.h.findIndex(x=>x[0]===i);
    before[n]={r:at>0?H.h[at-1][1]:(at===0?H.seed:null),fresh:at<=0};
    if(isVis(n)) return;
    const nis=Object.keys(p.att).map(Number).sort((a,b)=>a-b), k=nis.indexOf(i);
    if(k===0) out.firsts.push(n);
    if(isMember(n)&&CLUBS.indexOf(k+1)>=0) out.clubs.push([n,k+1]);
    const gb=p.log.filter(l=>l.ni<i).length, ga=gb+p.log.filter(l=>l.ni===i).length;
    if(isMember(n)) GT.forEach(t=>{ if(gb<t&&ga>=t) out.gms.push([n,t]) });
    if(at>0){ const a=H.h[at][1], b=H.h[at-1][1];
      if(isMember(n)&&(!out.climb||a-b>out.climb[1])) out.climb=[n,a-b];
      const prior=H.h.slice(0,at);
      if(isMember(n)&&prior.length>=3&&a>Math.max.apply(null,prior.map(x=>x[1]))) out.pbs.push([n,a]) }
    const lg=p.log.filter(l=>l.ni===i);
    if(lg.length>=3&&lg.every(l=>l.s===1)) out.sweeps.push(n);
  });
  out.games.forEach(g=>{ if(g[3]==="d") return; const w=g[3]==="w"?g[1]:g[2], l=g[3]==="w"?g[2]:g[1];
    const bw=before[w], bl=before[l]; if(!bw||!bl||bw.fresh||bl.fresh||bw.r==null||bl.r==null||isVis(w)) return;
    const gap=bl.r-bw.r; if(gap>=100&&(!out.upset||gap>out.upset[2])) out.upset=[w,l,gap] });
  const top=N.table.filter(r=>r[2]>=3); out.win=top.length?top.filter(r=>r[1]===top[0][1]):[];
  if(no!=null){ const S2=scopeOf("s"+no), j=S2.dates.indexOf(d);
    if(j>=0){ const real=S2.dates.filter(x=>!BATCH.has(x)&&!NOCOUNT.has(x)); out.sn=real.indexOf(d)+1; out.of=real.length; const N2=S2.night[j];
      Object.keys(N2.sec).forEach(n=>{ const pl=N2.sec[n]; if(pl>3) return; const dv=N2.secDiv[n]||"all";
        (out.cups[dv]=out.cups[dv]||[]).push([pl,n]) });
      Object.keys(out.cups).forEach(dv=>out.cups[dv].sort((a,b)=>a[0]-b[0]||a[1].localeCompare(b[1]))) } }
  return out;
}
/* the season's table as it stood after one night: a time machine */
function tableAfter(i){
  const S=careerS(), no=allSeasonOf(i); if(no==null) return null;
  const S2=scopeOf("s"+no), d=S.dates[i], j=S2.dates.indexOf(d); if(j<0) return null;
  const at=(jj)=>{ const ii=S.dates.indexOf(S2.dates[jj]), dd=S2.dates[jj], rows=[];
    Object.keys(S2.players).forEach(n=>{ const q=S2.players[n]; if(q.gh||isVis(n)||!isMember(n)) return;
      const nis=Object.keys(q.att).map(Number).filter(x=>x<=jj); if(!nis.length) return;
      if(daysBetween(S2.dates[Math.max.apply(null,nis)],dd)>IDLE) return;
      let e=null; sysHist(n,ii).h.forEach(x=>{ if(x[0]<=ii) e=x }); if(!e) return;
      rows.push({n:n,r:e[1],rd:e[2],b:(S2.bandAt&&S2.bandAt(n,jj,e[1]))||"all",gn:Object.keys(q.att).filter(x=>+x<=jj&&q.log.some(l=>l.ni===+x)).length}) });
    return rows };
  const now=at(j), prev=j>0?at(j-1):null, byB={};
  // the season's last night, once it is over: places need half its nights
  const fin=seasonDone(no)&&j===S2.dates.length-1, need=Math.ceil(S2.dates.length/2);
  if(fin) now.forEach(x=>{ if(x.rd<=RS&&x.gn<need) x.nq=1 });
  now.forEach(x=>{ (byB[x.b]=byB[x.b]||[]).push(x) });
  const rankIn=(rows,b)=>{ const o={}; rows.filter(x=>x.b===b&&x.rd<=RS).sort((a,c)=>c.r-a.r||a.n.localeCompare(c.n)).forEach((x,k)=>o[x.n]=k+1); return o };
  const bs=Object.keys(byB).sort((a,c)=>Math.max.apply(null,byB[c].map(x=>x.r))-Math.max.apply(null,byB[a].map(x=>x.r)));
  return bs.map(b=>{ const was=prev?rankIn(prev,b):{};
    const set=byB[b].filter(x=>x.rd<=RS).sort((a,c)=>c.r-a.r||a.n.localeCompare(c.n)), un=byB[b].filter(x=>x.rd>RS).sort((a,c)=>c.r-a.r);
    let k=0; const placed=set.map(x=>x.nq?Object.assign({k:0},x):Object.assign({k:++k,mv:fin?null:(was[x.n]?was[x.n]-k:null),nw:!fin&&!!prev&&!was[x.n]},x));
    return {b:b,rows:placed.concat(un.map(x=>Object.assign({k:0},x)))} });
}
function openNight(d){ if(!CUR&&!$("#board").classList.contains("hid")){ boardHash=stateHash(); boardScroll=scrollY } location.hash="#/night/"+d }
function showOnly(id){
  ["#board","#hv","#pv","#nv","#aw","#rv"].forEach(s=>{ const el=$(s); if(el) el.classList.toggle("hid",s!==id) });
  document.body.classList.toggle("sub",id!=="#board");
}
const cupIc=k=>'<i class="cupi t'+k+'"></i>';
function showNight(d){
  if(!ERAS){ go(""); return }
  const S=careerS(), i=S.dates.indexOf(d); if(i<0){ go(""); return }
  CUR=null; RIVAL=null; showOnly("#nv"); scrollTo({top:0,behavior:"instant"});
  const F=nightFacts(i), wd=new Date(d+"T12:00").toLocaleDateString("en-GB",{weekday:"long"});
  document.title="Night of "+fd(d)+" · "+CLUB;
  const sum=[F.players+" players",F.games.length+" games"];
  if(F.firsts.length) sum.push(F.firsts.length+" first-timer"+(F.firsts.length===1?"":"s"));
  if(F.pbs.length) sum.push(F.pbs.length+" new personal best"+(F.pbs.length===1?"":"s"));
  // the picker: every night, newest first, grouped by season
  const idx=S.dates.map((x,k)=>({d:x,k:k,no:allSeasonOf(k)})).filter(x=>!BATCH.has(x.d)||x.k===i).reverse();
  let opts="", grp=null;
  idx.forEach(x=>{ const g=x.no!=null?seasonName(x.no):"Earlier"; if(g!==grp){ opts+=(grp?'</optgroup>':'')+'<optgroup label="'+g+'">'; grp=g }
    opts+='<option value="'+x.d+'"'+(x.k===i?' selected':'')+'>'+fmid(x.d)+'</option>' });
  opts+='</optgroup>';
  const near=k=>{ let j=k; while(j>=0&&j<S.dates.length&&BATCH.has(S.dates[j])&&j!==i) j+=(k<i?-1:1); return (j>=0&&j<S.dates.length)?S.dates[j]:null };
  const pv=i>0?near(i-1):null, nx=i<S.dates.length-1?near(i+1):null;
  const tiles=[];
  if(F.win.length) tiles.push('<div><dt>'+(F.win.length>1?"Shared the night":"Won the night")+'</dt><dd>'+F.win.map(r=>nameLink(r[0])).join(" & ")+'<small>'+F.win[0][1]+' of '+F.win[0][2]+' points</small></dd></div>');
  if(F.climb&&F.climb[1]>0) tiles.push('<div><dt>Biggest climb</dt><dd>'+nameLink(F.climb[0])+'<small><span class="u">+'+F.climb[1]+'</span> rating points</small></dd></div>');
  if(F.upset) tiles.push('<div><dt>Upset of the night</dt><dd>'+nameLink(F.upset[0])+'<small>beat '+nameLink(F.upset[1])+', rated '+F.upset[2]+' higher</small></dd></div>');
  // a lone winner who swept is the same story twice
  if(F.sweeps.length&&!(F.win.length===1&&F.sweeps.length===1&&F.sweeps[0]===F.win[0][0])) tiles.push('<div><dt>Clean sweep</dt><dd>'+F.sweeps.map(nameLink).join(", ")+'<small>every game won</small></dd></div>');
  const cupDivs=Object.keys(F.cups).sort((a,b)=>divOrder(a)-divOrder(b));
  const cups=cupDivs.length?'<div class="card ncard"><h3>Cups on the night</h3><div class="ncups">'+cupDivs.map(dv=>
    '<div><b>'+E(dv==="all"?"Whole room":longDiv(dv))+'</b>'+F.cups[dv].map(c=>'<span>'+cupIc(c[0])+nameLink(c[1])+'</span>').join("")+'</div>').join("")+'</div></div>':'';
  const chips=[];
  F.clubs.forEach(c=>chips.push('🎟️ '+nameLink(c[0])+' joined the <b>'+c[1]+' club</b>'));
  F.gms.forEach(c=>chips.push('♟️ '+nameLink(c[0])+' played game <b>'+c[1]+'</b>'));
  F.pbs.forEach(c=>chips.push('📈 '+nameLink(c[0])+' hit a new best, <b>'+c[1]+'</b>'));
  const res=F.games.map((g,k)=>'<tr'+(k>=10?' class="more hid"':'')+'><td class="'+(g[3]==="w"?"win":"")+'">'+nameLink(g[1])+'</td><td class="res">'+(g[3]==="w"?"1–0":g[3]==="b"?"0–1":"½–½")+'</td><td class="'+(g[3]==="b"?"win":"")+'">'+nameLink(g[2])+'</td></tr>').join("");
  const N=S.night[i];
  const st=N.table.map(r=>'<tr><td class="n">'+N.place[r[0]]+'</td><td>'+nameLink(r[0])+clubBadge(r[0])+'</td><td class="n">'+r[1]+' / '+r[2]+'</td></tr>').join("");
  const T=F.batch?null:tableAfter(i);
  const tbl=T&&T.length?'<div class="sh"><h2>The <span>ladder</span></h2><p>after this night</p></div>'+
    '<p class="l">Where everyone stood once the night was done'+(i<oldN()?', on the old system':'')+'. Arrows are places moved in their bracket.</p>'+
    '<div class="tafter">'+T.map(g=>'<div class="box"><table><thead><tr><th colspan="3" class="tb">'+E(g.b==="all"?"Everyone":longDiv(g.b))+'</th></tr></thead><tbody>'+
      g.rows.map(x=>'<tr><td class="n">'+(x.k||"·")+(x.mv>0?'<i class="mv up">&#8593;'+x.mv+'</i>':x.mv<0?'<i class="mv dn">&#8595;'+(-x.mv)+'</i>':x.nw?'<i class="mv nw">new</i>':'')+'</td><td>'+nameLink(x.n)+(x.nq?'<span class="nqn" title="Under half the nights: no place or prize">'+NQ_NOTE+'</span>':'')+'</td><td class="n">'+(x.k||x.nq?x.r:'<span class="dim">settling</span>')+'</td></tr>').join("")+
      '</tbody></table></div>').join("")+'</div>':'';
  $("#nv").innerHTML='<button class="back" id="nbk">&larr; Back to the ladder</button>'+
    '<div class="nhead"><div class="nt"><small>'+(F.no!=null?seasonName(F.no)+(F.sn?' · night '+F.sn+' of '+F.of:NOCOUNT.has(F.d)?' · special night':''):'Club night')+'</small>'+
      '<h1>'+wd+' '+fd(d)+'</h1><p class="nsum">'+sum.join(' · ')+'</p></div>'+
      '<div class="nnav">'+(pv?'<a class="howbtn" href="#/night/'+pv+'" aria-label="Night before">&lsaquo;</a>':'')+
      '<select class="seasel" id="nPick" aria-label="Pick a night">'+opts+'</select>'+
      (nx?'<a class="howbtn" href="#/night/'+nx+'" aria-label="Night after">&rsaquo;</a>':'')+
      '<button class="howbtn" id="nShare">Share</button></div></div>'+
    (F.batch?'<p class="bnote">A backlog: games from more than one night, entered under this date.</p>':'')+
    (F.firsts.length&&!F.batch?'<div class="welcome"><b>👋 Welcome</b><span>First night at the club for '+F.firsts.map(nameLink).join(", ")+'. Come back soon.</span></div>':'')+
    (tiles.length?'<dl class="lg nlg">'+tiles.join("")+'</dl>':'')+
    (chips.length&&!F.batch?'<div class="nchips">'+chips.map(c=>'<span>'+c+'</span>').join("")+'</div>':'')+
    cups+
    '<div class="gwrap"><div class="card"><h3>Standings on the night</h3><table class="ntab">'+st+'</table></div>'+
    '<div class="card"><h3>Results · White first</h3><table class="ntab">'+res+'</table>'+
      (F.games.length>10?'<button class="achmore" id="resMore">Show all '+F.games.length+' results</button>':'')+'</div></div>'+
    tbl+
    (F.no!=null?'<p class="nfoot"><a class="howbtn" href="#/awards/'+F.no+'">'+seasonName(F.no)+' awards &rsaquo;</a></p>':'');
  $("#nbk").onclick=()=>go(boardHash||"");
  { const m=$("#resMore"); if(m) m.onclick=function(){ const rows=document.querySelectorAll("#nv tr.more"), open=rows[0].classList.contains("hid");
      rows.forEach(r=>r.classList.toggle("hid",!open)); this.textContent=open?"Show fewer":"Show all "+F.games.length+" results" } }
  $("#nPick").onchange=function(){ location.hash="#/night/"+this.value };
  $("#nShare").onclick=function(){ const url=location.href, b=this;
    const done=()=>{ b.textContent="Link copied"; setTimeout(()=>{ b.textContent="Share" },1800) };
    if(navigator.share) navigator.share({title:"KAVA chess, "+fd(d),url:url}).catch(()=>{});
    else if(navigator.clipboard) navigator.clipboard.writeText(url).then(done,()=>{});
  };
}
/* a year ago tonight, and the years before: one line each, newest first */
function drawYearAgo(){
  const box=$("#ago"); if(!box) return;
  if(D.arch||!ERAS){ box.innerHTML=""; return }
  const S=careerS(), today=clubToday(), lines=[];
  for(let y=1;y<=4&&lines.length<2;y++){
    const t=new Date(today+"T12:00"); t.setFullYear(t.getFullYear()-y); const ts=t.toISOString().slice(0,10);
    let best=-1, gap=99; S.dates.forEach((d,k)=>{ if(BATCH.has(d)) return; const g=Math.abs(daysBetween(d,ts)); if(g<=7&&g<gap){ gap=g; best=k } });
    if(best<0) continue;
    const N=S.night[best], top=N.table.filter(r=>r[2]>=3), w=top.length?top[0][0]:null;
    lines.push('<a class="agol" href="#/night/'+S.dates[best]+'"><b>'+(y===1?"A year ago":y+" years ago")+'</b><span>'+fmid(S.dates[best])+' · '+N.table.length+' players'+
      (w&&!isVis(w)?' · '+E(w)+' won the night':'')+'</span><i>&rsaquo;</i></a>');
  }
  box.innerHTML=lines.join("");
}

/* ---------- the rules ---------- */
function showRules(){
  CUR=null; RIVAL=null; showOnly("#rv"); scrollTo({top:0,behavior:"instant"});
  document.title="Rules \u00b7 "+CLUB;
  const brk=D.divisions.map(d=>'<li><b>'+E(longDiv(d))+'</b>'+(PRIZES[d]?'<span>'+((PRIZES[d].match(/[$][0-9]+/)||[""])[0])+' gift card</span>':'')+'</li>').join("");
  const sec=(id,ic,h,items)=>'<section class="rsec" id="'+id+'"><h3><i>'+ic+'</i>'+h+'</h3><ul>'+items.map(x=>'<li>'+x+'</li>').join("")+'</ul></section>';
  $("#rv").innerHTML='<button class="back" id="rbk">&larr; Back to the ladder</button>'+
    '<div class="nhead"><div class="nt"><small>Every season</small><h1>Bracket <span>rules</span></h1>'+
    '<p class="nsum">How brackets, places and prizes work.</p></div></div>'+
    '<div class="rgrid">'+
    sec("brackets","\u265F\uFE0F","Your bracket",[
      "Seasons run three months.",
      "Your bracket is set by your rating on your first night of the season. It stays put all season.",
      "It can\u2019t drop below where last season left you.",
      "Break your bracket\u2019s ceiling? You still play for its prize, and move up next season."])+
    sec("placing","\uD83C\uDFC5","Placing at the end of the season",[
      "Places go by rating on the last night, within your bracket.",
      "Your rating must be settled (\u00b1"+RS+" or less). A few nights does it.",
      "<b>Play at least half the season\u2019s nights.</b> A night counts if you played a game. Under half: no place and no prize, in any bracket.",
      "One-off nights, like the Halloween bracket, are rated but don\u2019t count as season nights.",
      "Once you can\u2019t reach half, you drop below the line on the ladder and out of the prize race.",
      "Ties: more games played goes first.",
      "1st in your bracket is the season\u2019s section title."])+
    sec("rewards","\uD83C\uDF81","Rewards",[
      "The top of each bracket wins a Kava Social gift card:<ul class='rprize'>"+brk+"</ul>",
      "Regular of the season: most nights played, any rating. More games breaks a tie.",
      "Nightly cups: top three in your bracket on the night. Three games needed."])+
    sec("fairplay","\uD83E\uDD1D","Fair play",[
      "Anyone who breaks fair play or the club\u2019s code of conduct is excluded from seasonal rewards."])+
    '</div>';
  $("#rbk").onclick=()=>go(boardHash||"");
  const h=location.hash.split("/")[2]; if(h){ const el=document.getElementById(h); if(el) scrollTo({top:el.getBoundingClientRect().top+scrollY-12,behavior:"instant"}) }
}

/* ---------- season awards ---------- */
function allSeasons(){
  if(!ERAS) return SEASON?[SEASON.no]:[];
  const s={}; ERAS.season.forEach(x=>{ if(x!=null) s[x]=1 }); ((ERAS.old&&ERAS.old.season)||[]).forEach(x=>{ if(x!=null) s[x]=1 });
  return Object.keys(s).map(Number).filter(no=>!D.arch||no<=D.arch).sort((a,b)=>b-a);
}
function awardList(no){
  const S=scopeOf("s"+no), total=S.dates.length, out=[], C=careerS();
  const L=S.list.filter(p=>p.games>0&&isMember(p.n));
  if(!total||!L.length) return out;
  const done=seasonDone(no), first=S.dates[0], last=S.dates[total-1];
  const champs=[]; Object.keys(CROWNS).forEach(n=>CROWNS[n].forEach(c=>{ if(c.no===no) champs.push([c.d,n]) }));
  if(champs.length) out.push({k:"champion",ic:"👑",t:"Section champions",rows:champs.sort((a,b)=>divOrder(a[0])-divOrder(b[0]))});
  const R=regulars()[no];
  if(R&&R.win.length) out.push({k:"regular",ic:"🪑",t:"Regular of the season",who:R.win,line:R.rows[0].k+" of "+R.total+" nights · any rating wins this"});
  const real=S.dates.filter(d=>!BATCH.has(d)&&!NOCOUNT.has(d)).length;
  const ever=L.filter(p=>Object.keys(p.att).filter(x=>!BATCH.has(S.dates[+x])&&!NOCOUNT.has(S.dates[+x])).length>=real&&real>=3).map(p=>p.n);
  // the same people as the Regular: one card says it
  if(ever.length&&!(R&&R.win.length===ever.length&&ever.every(n=>R.win.indexOf(n)>=0))) out.push({k:"ever",ic:"🏛️",t:"Ever-present",who:ever,line:"Every one of the "+real+" nights"});
  const newc=n=>{ const q=C&&C.players[n]; return !!(q&&q.first&&q.first>=first&&q.first<=last) };
  const minN=Math.max(3,Math.ceil(total/3));
  let imp=null; if(S.rated) L.forEach(p=>{ if(newc(p.n)||!p.hist.length||p.cons<minN||p.rd>RS) return; const dd=p.r-p.seed; if(dd>0&&(!imp||dd>imp[1])) imp=[p.n,dd,p.seed,p.r] });
  if(imp) out.push({k:"improved",ic:"📈",t:"Most improved",who:[imp[0]],line:"+"+imp[1]+" · "+imp[2]+" to "+imp[3]});
  let rk=null; L.forEach(p=>{ if(!newc(p.n)||p.cons<2) return;
    if(!rk||p.cons>rk[1]||(p.cons===rk[1]&&p.games>rk[2])) rk=[p.n,p.cons,p.games] });
  if(rk) out.push({k:"rookie",ic:"🌱",t:"Rookie of the season",who:[rk[0]],line:rk[1]+" nights and "+rk[2]+" games in their first season"});
  let up=null; if(S.rated) L.forEach(p=>p.log.forEach(l=>{ if(l.s!==1||l.nr||(l.first&&newc(p.n))||BATCH.has(S.dates[l.ni])) return; const g=l.orat-l.mrat; if(g>=100&&(!up||g>up[1])) up=[p.n,g,l.o,S.dates[l.ni]] }));
  if(up) out.push({k:"upset",ic:"⚡",t:"Upset of the season",who:[up[0]],line:"Beat "+nameLink(up[2])+", rated "+up[1]+" higher · "+fmid(up[3]),night:up[3]});
  let bn=null; if(S.rated) L.forEach(p=>p.nightly.forEach(x=>{ if(x.first||x.nr||BATCH.has(x.d)) return; if(!bn||x.delta>bn[1]) bn=[p.n,x.delta,x.d] }));
  if(bn&&bn[1]>0) out.push({k:"bestnight",ic:"🚀",t:"Best night",who:[bn[0]],line:"+"+bn[1]+" in one night · "+fmid(bn[2]),night:bn[2]});
  const sk=Math.max.apply(null,L.map(p=>p.streak[0]));
  if(sk>=3) out.push({k:"streak",ic:"🔥",t:"Longest winning run",who:L.filter(p=>p.streak[0]===sk).map(p=>p.n),line:sk+" wins in a row"});
  const mg=Math.max.apply(null,L.map(p=>p.games));
  out.push({k:"workhorse",ic:"♟️",t:"Most games",who:L.filter(p=>p.games===mg).map(p=>p.n),line:mg+" games"});
  out.forEach(a=>{ a.done=done });
  return out;
}
function showAwards(no){
  const list=allSeasons(); if(!list.length){ go(""); return }
  if(no==null||list.indexOf(no)<0) no=D.arch||(SEASON&&list.indexOf(SEASON.no)>=0?SEASON.no:list[0]);
  CUR=null; RIVAL=null; showOnly("#aw"); scrollTo({top:0,behavior:"instant"});
  document.title=seasonName(no)+" awards · "+CLUB;
  const A=awardList(no), done=seasonDone(no), S=scopeOf("s"+no);
  const who=a=>a.rows?a.rows.map(r=>'<span class="awr"><em>'+E(longDiv(r[0]))+'</em>'+nameLink(r[1])+'</span>').join(""):a.who.map(nameLink).join(", ");
  $("#aw").innerHTML='<button class="back" id="abk">&larr; Back to the ladder</button>'+
    '<div class="nhead"><div class="nt"><small>'+(done?'Final':(k=>'So far · '+k+' night'+(k===1?'':'s')+' in')(S.dates.filter(d=>!NOCOUNT.has(d)).length))+'</small><h1>'+seasonName(no)+' <span>awards</span></h1>'+
    '<p class="nsum">'+(done?'How the season went, beyond the top of the table.':'Still being decided. The section titles are settled on the last night.')+'</p></div>'+
    '<div class="nnav"><select class="seasel" id="aPick" aria-label="Pick a season">'+list.map(n=>'<option value="'+n+'"'+(n===no?' selected':'')+'>'+seasonName(n)+'</option>').join("")+'</select></div></div>'+
    (A.length?'<div class="awg">'+A.map(a=>'<div class="awc aw-'+a.k+'">'+artOr(a.k==="regular"&&!hasArt("award-regular")&&hasArt("regular")?"regular":"award-"+a.k,a.ic,"awi")+
      '<div class="awt"><h4>'+a.t+'</h4><p>'+who(a)+'</p>'+(a.line?'<small>'+(a.night?'<a href="#/night/'+a.night+'">'+a.line+'</a>':a.line)+'</small>':'')+'</div></div>').join("")+'</div>'
      :'<p class="l">Nothing to award yet.</p>');
  $("#abk").onclick=()=>go(boardHash||"");
  $("#aPick").onchange=function(){ location.hash="#/awards/"+this.value };
}

/* ---------- a season on one line each ---------- */
function finishIn(S,q,live){
  if(!S.rated||!q.hist.length) return null;
  // the finale's rule: nights with a game in them, at least half the season's
  const need=Math.ceil(S.dates.filter(d=>!NOCOUNT.has(d)).length/2);
  const nights=x=>gameNights(x,S.dates);
  const band=x=>S.bandAt?S.bandAt(x.n,x.nightly.length?x.nightly[0].ni:0,x.seed):null;
  const ok=x=>x.hist.length&&x.rd<=RS&&(live||nights(x)>=need);
  const b=band(q);
  if(!ok(q)) return {b:b,out:q.rd>RS?"settling":"didn\u2019t qualify"};
  // the season's own members, as on its page: today's roster can call a past champion a visitor
  const peers=S.list.filter(x=>x.games>0&&!x.gh&&!isVis(x.n)&&ok(x)&&band(x)===b).sort((a,c)=>c.r-a.r);
  const k=peers.findIndex(x=>x.n===q.n); return k<0?null:{b:b,k:k+1,of:peers.length};
}
function seasonsCard(p){
  if(!ERAS) return "";
  const nos=allSeasons().filter(no=>{ const q=scopeOf("s"+no).players[p.n]; return q&&q.games>0 });
  if(!nos.length) return "";
  const cr=crownList(p).map(c=>c.no), rg=regSeasons(p.n);
  const rows=nos.map(no=>{ const S=scopeOf("s"+no), q=S.players[p.n], live=SEASON&&no===SEASON.no&&!D.arch, f=finishIn(S,q,live);
    const b=f?f.b:(S.bandAt?S.bandAt(p.n,q.nightly.length?q.nightly[0].ni:0,q.seed):null);
    const marks=(cr.indexOf(no)>=0?'<i title="Section champion">👑</i>':'')+(rg.indexOf(no)>=0?'<i title="Regular of the season">🪑</i>':'');
    return '<tr data-sc="s'+no+'" tabindex="0" role="button"'+(("s"+no)===SCOPE?' class="on"':'')+'><td class="sn">'+no+'</td><td>'+(b&&b!=="all"?E(shortDiv(b)):'<span class="dim">—</span>')+'</td>'+
      '<td class="n">'+Object.keys(q.att).filter(x=>!BATCH.has(S.dates[+x])).length+'<small>/'+S.dates.filter(d=>!BATCH.has(d)).length+'</small></td><td class="n hm">'+q.rec.join("–")+'</td>'+
      '<td class="n">'+(f&&f.k?(live?'now ':'')+ordinal(f.k)+'<small> of '+f.of+'</small>':f&&f.out?'<small class="nqs">'+f.out+'</small>':'<span class="dim">—</span>')+'</td>'+
      '<td>'+trophyLine(q)+'</td><td class="mk">'+marks+'</td></tr>' }).join("");
  return '<div class="rg-wrap"><table class="seas"><thead><tr><th>Season</th><th>Bracket</th><th class="n">Nights</th><th class="n hm">W–D–L</th><th class="n">Finish</th><th>Cups</th><th></th></tr></thead><tbody>'+rows+'</tbody></table></div>'+
    '<p class="cap">Finish is the place in their bracket on the last night. Only players who made half the nights in the season can place, the same rule as the section title, so 1st is the title. Tap a season to see it.</p>';
}

/* ---------- a season recap to share ---------- */
function recapFor(n,no){
  const S=scopeOf("s"+no), q=S.players[n]; if(!q||!q.games) return null;
  let bw=null; q.log.forEach(l=>{ if(l.s===1&&!l.nr&&!isVis(l.o)&&(!bw||l.orat>bw[1])) bw=[l.o,l.orat] });
  let mp=null; Object.keys(q.opp).forEach(o=>{ if(isVis(o)) return; const g=q.opp[o][0]+q.opp[o][1]+q.opp[o][2]; if(!mp||g>mp[1]) mp=[o,g] });
  const C=careerS(), cq=C&&C.players[n], endI=C?C.dates.indexOf(S.dates[S.dates.length-1]):-1;
  const nightsThen=cq?Object.keys(cq.att).filter(x=>+x<=endI).length:0;
  const rated=S.rated&&q.hist.length;
  return {n:n,no:no,live:SEASON&&no===SEASON.no&&!D.arch,nights:q.cons,total:S.dates.length,games:q.games,rec:q.rec,
    from:rated?(q.nightly.length&&q.nightly[0].first&&C&&cq&&cq.first===q.first?q.hist[0][1]:q.seed):null,to:rated?q.r:null,
    cups:q.trophies,best:bw,most:mp,club:clubOf(nightsThen),
    awards:awardList(no).filter(a=>(a.who||[]).indexOf(n)>=0||(a.rows||[]).some(r=>r[1]===n)).map(a=>a.k==="champion"?a.ic+" Section champion":a.ic+" "+a.t)};
}
function drawRecap(cv,R,done){
  const x=cv.getContext("2d"), W=cv.width, H=cv.height, F='"Archivo",system-ui,sans-serif', M='"JetBrains Mono",monospace';
  const bg=x.createLinearGradient(0,0,0,H); bg.addColorStop(0,"#1B0E11"); bg.addColorStop(.45,"#111214"); bg.addColorStop(1,"#0C0D0E");
  x.fillStyle=bg; x.fillRect(0,0,W,H);
  const gl=x.createRadialGradient(W*.15,0,10,W*.15,0,W*.9); gl.addColorStop(0,"rgba(254,39,58,.35)"); gl.addColorStop(1,"rgba(254,39,58,0)");
  x.fillStyle=gl; x.fillRect(0,0,W,H);
  const txt=(s,px,y,sz,wt,col,fam,al)=>{ x.font=wt+" "+sz+"px "+(fam||F); x.fillStyle=col; x.textAlign=al||"left"; x.fillText(s,px,y) };
  const fit=(s,max,sz,wt)=>{ let z=sz; x.font=wt+" "+z+"px "+F; while(x.measureText(s).width>max&&z>30){ z-=4; x.font=wt+" "+z+"px "+F } return z };
  const logo=new Image(), pic=new Image(); let left=2;
  const go2=()=>{ if(--left>0) return;
    try{ x.save(); x.beginPath(); x.arc(126,126,62,0,Math.PI*2); x.clip(); x.drawImage(logo,64,64,124,124); x.restore() }catch(e){}
    txt("KAVA SOCIAL CHESS CLUB",214,114,30,"800","#FFF6E8");
    txt(seasonName(R.no).toUpperCase()+(R.live?" · SO FAR":" · RECAP"),214,158,28,"700","#FE273A",M);
    let y=330;
    if(pic.width){ try{ x.save(); x.beginPath(); x.arc(W-190,y-80,110,0,Math.PI*2); x.clip(); const s=Math.max(220/pic.width,220/pic.height);
      x.drawImage(pic,W-190-pic.width*s/2,y-80-pic.height*s/2,pic.width*s,pic.height*s); x.restore() }catch(e){} }
    const nz=fit(R.n.toUpperCase(),pic.width?W-420:W-128,120,"900");
    txt(R.n.toUpperCase(),64,y,nz,"900","#FFF6E8");
    txt(R.club?(R.club+" CLUB · "+R.nights+" OF "+R.total+" NIGHTS"):(R.nights+" OF "+R.total+" NIGHTS"),64,y+56,28,"700","#B3ABA0",M);
    const stats=[["GAMES",String(R.games)],["RECORD",R.rec.join("–")],
      ["RATING",R.to!=null?(R.from!=null&&R.from!==R.to?R.from+" → "+R.to:String(R.to)):"—"],
      ["CUPS",R.cups[0]+" · "+R.cups[1]+" · "+R.cups[2]],
      ["BEST WIN",R.best?(isVis(R.best[0])?"Visitor":R.best[0])+" ("+R.best[1]+")":"—"],
      ["MOST PLAYED",R.most?R.most[0]+" ×"+R.most[1]:"—"]];
    y=500; stats.forEach((s,k)=>{ const cx=64+(k%2)*(W/2-32), cy=y+Math.floor(k/2)*190;
      x.fillStyle="rgba(255,246,232,.05)"; x.fillRect(cx,cy,W/2-96,160); x.fillStyle="#FE273A"; x.fillRect(cx,cy,6,160);
      txt(s[0],cx+32,cy+50,24,"700","#8A8276",M);
      const z=fit(s[1],W/2-160,s[1].length>12?48:68,"900"); txt(s[1],cx+32,cy+122,z,"900","#FFF6E8") });
    y=1100; if(R.awards.length){ txt("AWARDS",64,y,24,"700","#8A8276",M); R.awards.slice(0,3).forEach((a,k)=>txt(a,64,y+50+k*48,36,"800","#FFF6E8")) }
    txt("ladder.kavasocialchessclub.com",W-64,H-56,26,"700","#8A8276",M,"right");
    if(done) done();
  };
  logo.onload=go2; logo.onerror=go2; logo.src="logo.png";
  if(hasPic(R.n)){ pic.onload=go2; pic.onerror=go2; pic.src="photos/"+slug(R.n)+".jpg" } else go2();
}
function openRecap(n,no){
  const R=recapFor(n,no); if(!R) return;
  const m=$("#recapM"), cv=$("#recapC");
  m.classList.add("open");
  const go3=()=>drawRecap(cv,R);
  if(document.fonts&&document.fonts.load) Promise.all([document.fonts.load('900 60px "Archivo"'),document.fonts.load('700 20px "JetBrains Mono"')]).then(go3,go3); else go3();
  const file=cb=>cv.toBlob(b=>cb(new File([b],"kava-"+slug(n)+"-season-"+no+".png",{type:"image/png"})),"image/png");
  $("#recapSave").onclick=()=>file(f=>{ const a=document.createElement("a"); a.href=URL.createObjectURL(f); a.download=f.name; document.body.appendChild(a); a.click(); a.remove() });
  const sh=$("#recapShare");
  sh.style.display=(navigator.canShare&&navigator.share)?"":"none";
  sh.onclick=()=>file(f=>{ if(navigator.canShare({files:[f]})) navigator.share({files:[f],title:n+", "+seasonName(no)}).catch(()=>{}) });
  $("#recapX").focus();
}
function regCard(){
  if(!ERAS||!SEASON) return "";
  const R=regulars()[SEASON.no]; if(!R||!R.rows.length) return "";
  const rows=R.rows.slice(0,3).map((x,i)=>'<li'+(i?'':' class="lead"')+' data-n="'+E(x.n)+'" tabindex="0" role="button">'+
    '<span class="pos'+(i?'':' cup')+'">'+(i?i+1:'\uD83E\uDE91')+'</span><span class="who">'+av(x.n,"s")+'<b>'+E(x.n)+'</b></span>'+
    '<span class="nq ok" title="'+x.k+' of the '+R.total+' nights so far">'+x.k+'/'+R.total+'</span><span class="rt">'+x.g+'<em>games</em></span></li>').join("");
  return '<div class="rc reg"><h4 class="rch"><i>\uD83E\uDE91</i><b>Regular of the season</b><span class="rcp rg" title="The Regular crown">'+
    (hasArt("regular")?'<em class="rgi" style="background-image:url(trophies/regular.png)"></em>':'<em>\uD83D\uDC51</em>')+'Crown</span></h4>'+
    '<ol class="rcr">'+rows+'</ol><p class="rcn rgn">Most nights played wins it. Any rating.</p></div>';
}
function regTile(p){
  const rs=regSeasons(p.n);
  const tip=rs.length?"Regular of the season (most nights played) in "+(rs.length===1?"season ":"seasons ")+rs.join(", "):"Not the Regular yet. Most nights played in a season wins it";
  return '<div class="it reg'+(rs.length?'':' z')+'" title="'+esc(tip)+'">'+
    (hasArt("regular")?'<span class="pic tr" style="background-image:url(trophies/regular.png)"></span>':'<span class="pic tr emo">\uD83E\uDE91</span>')+
    '<span class="n">\u00d7'+rs.length+'</span><span class="lb">Regular</span></div>';
}
function oddsLine(p,R){
  const a=byN[p.n], b=byN[R.n]; if(!a||!b||!a.hist.length||!b.hist.length||D.arch) return "";
  const pa=Math.round(winChance(a.r,a.rd,b.r,b.rd)*100);
  return '<p class="odds">Next time they meet: <b>'+esc(p.n)+' '+pa+'%</b> \u00b7 <b>'+esc(R.n)+' '+(100-pa)+'%</b><small>From today\u2019s ratings. A draw counts as half.</small></p>';
}
["#nv","#aw","#soon"].forEach(function(s){ const el=$(s); if(!el) return;
  el.addEventListener("click",function(e){ const t=e.target.closest("[data-n]"); if(t&&canOpen(t.dataset.n)) openProfile(t.dataset.n) });
  el.addEventListener("keydown",function(e){ if((e.key==="Enter"||e.key===" ")&&e.target.matches("[data-n]")&&canOpen(e.target.dataset.n)){ e.preventDefault(); openProfile(e.target.dataset.n) } }) });
(function(){ const m=$("#recapM"); if(!m) return;
  const shut=()=>m.classList.remove("open");
  $("#recapX").onclick=shut; m.onclick=e=>{ if(e.target===m) shut() };
  document.addEventListener("keydown",e=>{ if(e.key==="Escape") shut() }); })();
(function(){ const el=$("#nightsLink"); if(!el||!ERAS||!D.date) return;
  el.innerHTML='<a class="howbtn" href="#/night/'+D.date+'">Browse every night &rsaquo;</a><a class="howbtn" href="#/awards">Season awards &rsaquo;</a>'; })();

/* ---------- profile ---------- */
function openProfile(n,rival){ if(!byN[n]||byN[n].gh) return; if(!CUR){ boardHash=stateHash(); boardScroll=scrollY } location.hash="#/p/"+encodeURIComponent(n)+(rival&&byN[rival]&&rival!==n?"/vs/"+encodeURIComponent(rival):"") }
function showProfile(n,rival){
  var p=byN[n]; if(!p) return;
  var same=CUR&&CUR.n===n; CUR=p; RIVAL=rival&&rival!==n?byN[rival]:null;
  document.title=p.n+" · "+CLUB;
  try{ if(window.eggProfile) eggProfile(p) }catch(e){}
  setTimeout(function(){ if(CUR===p&&document.querySelector(".rg .zap")) eggFind("upset-alert") },50);
  var tt=titleFor(p), el=$("#pnick");
  if(Math.random()<0.12) setTimeout(function(){ if(CUR===p) egg(scoutLine(p),3600) },12000);
  try{ openingEggs(p) }catch(e){}
  el.setAttribute("tabindex","0");
  el.innerHTML='<span class="ni">'+tt.ic+'</span>'+tt.name+'<span class="q" aria-hidden="true">?</span><span class="tip"><b>Why this title</b>'+esc(tt.why||"Earned from their record.")+'</span>';
  el.onclick=function(){ this.classList.toggle("open") };
  var hinted=false; try{ hinted=sessionStorage.getItem("kv-hint")==="1" }catch(e){}
  if(!hinted){ el.classList.add("open"); setTimeout(function(){ el.classList.remove("open") },2600); try{ sessionStorage.setItem("kv-hint","1") }catch(e){} }
  $("#pname").textContent=p.n; $("#pav").innerHTML=av(p.n,"l");
  $("#pact").innerHTML='<button class="cmpbtn" id="cmpGo">Compare with a rival</button>'+suggestRivals(p).map(function(r){return '<button class="chip" data-r="'+esc(r[0])+'"><small>'+r[1]+'</small>'+esc(r[0])+'</button>'}).join("")+
    '<button class="chip" id="meBtn" aria-pressed="'+(meName()===p.n)+'">'+(meName()===p.n?"Not me":"This is me")+'</button>';
  $("#meBtn").onclick=function(){ const on=meName()!==p.n; setMe(on?p.n:""); this.textContent=on?"Not me":"This is me"; this.setAttribute("aria-pressed",on); draw() };
  $("#cmpGo").onclick=function(){ var c=$("#cmpCard"); if(c){ c.scrollIntoView({behavior:"instant",block:"start"}); var s=$("#rivalSel"); if(s&&!RIVAL) setTimeout(function(){ s.focus() },400) } };
  scopeBar(p);
  renderScope(p);
  $("#board").classList.add("hid"); $("#hv").classList.add("hid"); $("#pv").classList.remove("hid"); document.body.classList.add("sub");
  $("#nv").classList.add("hid"); $("#aw").classList.add("hid"); $("#rv").classList.add("hid");
  if(!same) scrollTo({top:0,behavior:"instant"});
  $("#live").textContent=p.n+", "+tt.name;
  try{ profileEggs(p) }catch(e){}
}
function card(title,body,cls,id){ return '<div class="card'+(cls?" "+cls:"")+'"'+(id?' id="'+id+'"':'')+'><h3>'+title+'</h3>'+body+'</div>' }
function drawGraphs(){
  if(!CUR) return;
  var p=scoped(CUR,SCOPE), R=RIVAL?scoped(RIVAL,SCOPE):null;
  $("#graphs").innerHTML=
    card("Rating journey"+(R?" vs "+esc(R.n):""), journey(p,R), "gwide")+
    card("Points won and lost each night", nightly(p), "gwide")+
    card("Recent form", formStrip(p))+
    card("Recent games", recentGames(p));
  // who they beat and who beats them, then the breakdowns, then the long feed last
  // the rest waits behind one button: five screens of charts is where people
  // stopped reading. A rival in the address opens it, since that is where it lives.
  $("#graphs2").innerHTML=
    '<div class="gwrap">'+
    (function(){ const sc=seasonsCard(p); return sc?card("Season by season", sc, "gwide")+'</div><div class="gwrap">':"" })()+
    card("Record against everyone", opponents(p))+
    card("Compare with a rival", comparePanel(p,R), "", "cmpCard")+
    '</div><div class="gwrap">'+
    card("Against each level", bandsChart(p), "half")+
    card("Turnout", attendance(p), "half")+
    card("White and Black", colourChart(p))+
    '</div>';
  $("#graphs3").innerHTML='<div class="gwrap">'+card("Achievements"+(ERAS?" \u00b7 whole career":""), achBlock(achP(CUR)), "gwide")+'</div>';
  // on a phone the breakdowns wait behind one button; a rival in the address opens them
  { const m=$("#pvMore"), g=$("#graphs2"), fold=!!(window.matchMedia&&matchMedia("(max-width:640px)").matches)&&!RIVAL;
    g.classList.toggle("folded",fold); m.hidden=!fold; m.textContent="Show more about "+p.n;
    m.onclick=function(){ g.classList.remove("folded"); m.hidden=true } }
  // a card with nothing in it yet is a box saying so: drop it until it has something
  document.querySelectorAll("#graphs .card, #graphs2 .card, #graphs3 .card").forEach(function(c){
    var body=[...c.children].filter(function(x){ return x.tagName!=="H3" });
    if(body.length===1&&body[0].tagName==="P"&&/^(Not enough|No nights|No games|No ratings|No opponents)/.test(body[0].textContent.trim())) c.remove();
  });
  var om=$("#oppMore");
  if(om) om.onclick=function(){ const rest=$("#oppRest"), open=rest.classList.toggle("hid")===false;
    this.textContent=open?"Show fewer":"Show all "+(8+rest.children.length) };
  var more=$("#achMore");
  if(more) more.onclick=function(){
    const rest=$("#achRest"), open=rest.classList.toggle("hid")===false;
    this.textContent=open?"Show fewer":"Show all "+ACH.length;
  };
  var s=$("#rivalSel"); if(s) s.onchange=function(){ location.hash="#/p/"+encodeURIComponent(CUR.n)+(this.value?"/vs/"+encodeURIComponent(this.value):"") };
}
$("#pv").onkeydown=function(e){
  if(e.key!=="Enter"&&e.key!==" ") return;
  const sc=e.target.closest("[data-sc]"); if(sc&&CUR){ e.preventDefault(); pickScope(sc.dataset.sc); return }
  const at=e.target.closest(".ach[data-ach]"); if(at){ e.preventDefault(); achToggle(at); return }
  const o=e.target.closest("[data-o]"); if(!o||!CUR) return;
  e.preventDefault(); if(e.target.closest(".riv")) openProfile(CUR.n,o.dataset.o); else openProfile(o.dataset.o);
};
$("#pv").onclick=function(e){
  const at=e.target.closest(".ach[data-ach]"); if(at){ achToggle(at); return }
  const sc=e.target.closest("[data-sc]"); if(sc&&CUR){ pickScope(sc.dataset.sc); return }
  var chip=e.target.closest("[data-r]"); if(chip&&CUR){ openProfile(CUR.n, chip.dataset.r); return }
  var o=e.target.closest("[data-o]"); if(o&&CUR){ if(e.target.closest(".riv")) openProfile(CUR.n, o.dataset.o); else openProfile(o.dataset.o) }
};
$("#bk").onclick=function(){ go(boardHash||"") };
$("#hbk").onclick=function(){ go(boardHash||"") };
document.addEventListener("click",function(e){
  const bh=e.target.closest("[data-bh]");
  if(bh&&CUR){
    const why=oddNightWhy(scoped(CUR,SCOPE),parseInt(bh.dataset.bh,10));
    const box=document.createElement("p"); box.className="bhx"; box.innerHTML=why;
    bh.replaceWith(box); eggFind("deeper-motif");
    egg("There is a deeper motif.",2600);
    return;
  }
  if(e.target.closest("#hintDot")){ e.stopPropagation(); giveHint(); return }
});
$("#histBtn").onclick=function(){ boardHash=stateHash(); boardScroll=scrollY; location.hash="#/history" };
$("#arcMore").onclick=function(){ const open=$("#arcRest").classList.toggle("hid")===false;
  this.setAttribute("aria-expanded",open); this.textContent=open?"Hide Seasons 1\u20137 and the all-time table":"Show Seasons 1\u20137 and the all-time table" };
$("#jumpBtn").onclick=function(){
  if($("#board").classList.contains("hid")){ location.hash=boardHash||""; }
  setTimeout(function(){ if(scrollToMe()) return; const l=$("#ladder"); if(l) window.scrollTo({top:l.getBoundingClientRect().top+scrollY-8,behavior:"instant"}) },60);
};

/* ---------- round two of the eggs ---------- */
function fx(cls,html,ms){
  const el=document.createElement("div"); el.className="fx "+cls; el.innerHTML=html; document.body.appendChild(el);
  setTimeout(function(){ if(el.parentNode) el.remove() },ms||2000); return el;
}
function eggFx(kind){
  if(kind==="bong"){ fx("banner","&#9818; Ke2?!",1400) }
  if(kind==="holyhell"){ fx("holyhell","holy hell",10000) }
  if(kind==="gg"){ fx("gg","<b>&#9812;</b> &#129309; <b>&#9818;</b>",3000) }
  if(kind==="check"){ fx("banner","CHECK!",1400) }
  if(kind==="castle"){ fx("banner","0-0-0",1400) }
  if(kind==="gallop"){ fx("gallop","&#9822;",1900) }
  if(kind==="racer"){ fx("racer","&#9822;&#128168;",1500) }
  if(kind==="swords"){ fx("swords","&#9876;&#65039;",1700) }
  if(kind==="wilhelm"){ fx("wilhelm","AAAAAAAAAAH",1700) }
}
// the typing-into-a-field guard the whole set shares
const typing=e=>e.target&&(e.target.tagName==="INPUT"||e.target.tagName==="SELECT"||e.target.tagName==="TEXTAREA");

// Konami: a chessboard appears and a knight goes for a walk on it
{ const SEQ=["ArrowUp","ArrowUp","ArrowDown","ArrowDown","ArrowLeft","ArrowRight","ArrowLeft","ArrowRight"]; let at=0;
  document.addEventListener("keydown",e=>{ if(typing(e)) return;
    at=e.key===SEQ[at]?at+1:(e.key===SEQ[0]?1:0);
    if(at===SEQ.length){ at=0; eggFind("konami"); egg("Cheat code accepted. There are no cheats in chess.",3200);
      let cells=""; for(let i=0;i<64;i++){ const r=Math.floor(i/8), c=i%8; cells+='<i class="'+((r+c)%2?"d":"l")+'"></i>' }
      const s="calc(min(80vw,320px)/8)";
      fx("kboard",cells+'<b style="left:calc('+s+' * 1);top:calc('+s+' * 7);--dx:calc('+s+' * 1);--dy:calc('+s+' * -2);--dx2:calc('+s+' * 3);--dy2:calc('+s+' * -3)">&#9822;</b>'+
        '<b style="left:calc('+s+' * 6);top:calc('+s+' * 0);--dx:calc('+s+' * -1);--dy:calc('+s+' * 2);--dx2:calc('+s+' * -3);--dy2:calc('+s+' * 3)">&#9816;</b>',4000) } }); }

// the badge, tapped seven times, gallops
{ let taps=0, t0=0; document.addEventListener("click",e=>{ const img=e.target.closest(".tb img"); if(!img) return;
    const now=Date.now(); taps=now-t0<4000?taps+1:1; t0=now;
    if(taps===7){ taps=0; eggFind("gallop"); eggFx("gallop") } }); }

// your rating, tapped until it is not sure
{ let taps=0, t0=0; document.addEventListener("click",e=>{ const dd=e.target.closest("#kpis>div:first-child dd"); if(!dd) return;
    const now=Date.now(); taps=now-t0<3000?taps+1:1; t0=now;
    if(taps===5){ taps=0; eggFind("glitch"); const keep=dd.innerHTML; dd.classList.add("glitch"); dd.innerHTML="??? ELO";
      setTimeout(function(){ dd.classList.remove("glitch"); dd.innerHTML=keep },2000) } }); }

// the crown on the top player's title comes off
document.addEventListener("click",e=>{ const ic=e.target.closest("#pnick .ni"); if(!ic||ic.textContent.trim()!=="\uD83D\uDC51"||ic.classList.contains("crownfall")) return;
  e.stopPropagation(); eggFind("crown"); ic.classList.add("crownfall"); egg("Heavy is the head.",2200);
  setTimeout(function(){ ic.classList.remove("crownfall") },2400) },true);

// pieces on the page: check, long castle, promotion, and the scream
{ let seq=[], pawnTaps=0, pawnAt=0;
  document.addEventListener("click",e=>{
    const el=e.target.closest(".rc h4 i"); if(!el) return;
    const g=el.textContent.trim(); if(!/^[\u265A-\u265F\u2654-\u2659]$/.test(g)) return;
    if(el.closest("a")) e.preventDefault();   // the glyph is the toy; the words are the link
    const now=Date.now();
    if(g==="\u265F"||g==="\u2659"){ pawnTaps=now-pawnAt<10000?pawnTaps+1:1; pawnAt=now;
      if(Math.random()<0.05){ eggFind("wilhelm"); eggFx("wilhelm") }
      if(pawnTaps===8){ pawnTaps=0; eggFind("promotion"); const keep=el.textContent; el.textContent="\u265B"; el.classList.add("promoted"); egg("Promoted. Every pawn's dream.",2400);
        setTimeout(function(){ el.textContent=keep; el.classList.remove("promoted") },3000) } }
    seq.push(g); seq=seq.slice(-3);
    const K=/[\u265A\u2654]/, R=/[\u265C\u2656]/;
    if(seq.length>=3&&K.test(seq[0])&&R.test(seq[1])&&K.test(seq[2])){ seq=[]; eggFind("castle-long"); egg("Long castle. The king hops.",2400); eggFx("castle"); return }
    if(seq.length>=2&&K.test(seq[seq.length-2])&&R.test(seq[seq.length-1])){ eggFind("check"); eggFx("check") }
  }); }

// after midnight, a moon
function eggNightOwl(h){ if(h>=0&&h<5&&!$(".moon")){ const w=$(".wm small"); if(w){ w.insertAdjacentHTML("beforeend",'<i class="moon" title="Night owl">&#127769;</i>'); eggFind("nightowl") } } }
eggNightOwl(new Date().getHours());

// the last week of October, some pieces are not themselves
function eggHalloween(d){ if(d.getMonth()===9&&d.getDate()>=24){ eggFind("halloween");
  const swap=()=>document.querySelectorAll(".rc h4 i").forEach(i=>{ if(Math.random()<0.3&&!i.dataset.k){ i.dataset.k=i.textContent; i.textContent="\uD83D\uDC80" } });
  swap(); setInterval(swap,20000); return true } return false }
eggHalloween(new Date());

// the first of April, a tapped rating is over nine thousand
let eggToday=new Date();   // the real date; swapped in tests
document.addEventListener("click",e=>{ const d=eggToday; if(!(d.getMonth()===3&&d.getDate()===1)) return;
  const r=e.target.closest(".rat, #kpis>div:first-child dd, .pc .rt"); if(!r||r.dataset.fool) return;
  eggFind("aprilfools"); r.dataset.fool="1"; const keep=r.innerHTML; r.innerHTML="9001"; setTimeout(function(){ r.innerHTML=keep; delete r.dataset.fool },1500) });

// old Kava: the month the records begin opens the oldest standings
document.addEventListener("click",e=>{ const o=e.target.closest(".oldkava"); if(!o) return; eggFind("oldkava");
  const more=$("#arcMore"), rest=$("#arcRest"); if(rest&&rest.classList.contains("hid")&&more) more.click();
  const arc=$("#arc"); if(arc){ arc.scrollIntoView({block:"start",behavior:"instant"}); egg("Where it started: September 2022, 28 games, 20 players.",3200) } });
document.addEventListener("keydown",e=>{ if((e.key==="Enter"||e.key===" ")&&e.target.closest&&e.target.closest(".oldkava")){ e.preventDefault(); e.target.click() } });

// the void: at the very bottom, keep going
{ let pushes=0, shown=false;
  const atBottom=()=>scrollY+innerHeight>=document.documentElement.scrollHeight-6;
  const push=()=>{ if(!atBottom()){ pushes=0; return } pushes++;
    if(pushes>=3&&!shown){ shown=true; eggFind("void"); fx("voidpawn","&#9823;<small>one pawn, alone</small>",6000); setTimeout(function(){ shown=false; pushes=0 },8000) } };
  addEventListener("wheel",e=>{ if(e.deltaY>0) push() },{passive:true});
  let ty=null; addEventListener("touchstart",e=>{ ty=e.touches[0].clientY },{passive:true});
  addEventListener("touchmove",e=>{ if(ty!=null&&ty-e.touches[0].clientY>20){ push(); ty=e.touches[0].clientY } },{passive:true}); }

// profiles opened this sitting: rematch, speedrun, spectator, rival
{ const seen=(()=>{ try{ return JSON.parse(sessionStorage.getItem("kv-seen")||"[]") }catch(e){ return [] } })();
  const times=[];
  window.eggProfile=function(p){
    if(!p) return;
    const now=Date.now(); times.push({n:p.n,t:now}); while(times.length&&now-times[0].t>30000) times.shift();
    const inWindow=new Set(times.map(x=>x.n));
    if(inWindow.size>=5&&!eggsFound().has("speedrun")){ eggFind("speedrun"); egg("Speedrun. Any%.",2400); eggFx("racer") }
    if(seen.indexOf(p.n)>=0){ if(eggFind("rematch")) egg("Run it back?",2400) }
    else{ seen.push(p.n); try{ sessionStorage.setItem("kv-seen",JSON.stringify(seen)) }catch(e){} }
    if(Math.random()<0.125) setTimeout(function(){ dropHint() },1200);
    if(seen.length>=10&&!$("#spectator")){ eggFind("spectator"); const w=$(".wm small"); if(w) w.insertAdjacentHTML("beforeend",'<i id="spectator" title="The spectator">&#128301;</i>') }
    const me=meName(); if(me&&me!==p.n&&byN[me]){ let most=null, mg=0; Object.keys(byN[me].opp).forEach(o=>{ const a=byN[me].opp[o], g=a[0]+a[1]+a[2]; if(g>mg){ mg=g; most=o } });
      if(most===p.n){ eggFind("rival"); eggFx("swords") } }
  }; }

// one achievement, tapped seven times
{ let last=null, taps=0; document.addEventListener("click",e=>{ const a=e.target.closest(".ach[data-ach]"); if(!a) return;
    taps=a===last?taps+1:1; last=a; if(taps===7){ taps=0; eggFind("lucky7"); a.classList.add("sparkle"); egg("Lucky seven.",2000); setTimeout(function(){ a.classList.remove("sparkle") },3800) } }); }

// the crosstable, flipped
document.addEventListener("dblclick",e=>{ if(!e.target.closest("#xtHead")) return; const x=$("#xt"); if(!x||!x.firstChild) return;
  eggFind("flip"); x.classList.add("flipped"); egg("Board flipped. Black to play.",2200); setTimeout(function(){ x.classList.remove("flipped") },1300) });

// the knight's tour: the badge and the three podium cards
{ const got=new Set(), keys=[".tb img","#pod .pc:nth-child(1)","#pod .pc:nth-child(2)","#pod .pc:nth-child(3)"];
  const touch=e=>{ keys.forEach((k,i)=>{ if(e.target.closest(k)) got.add(div==="all"?k:k+div) });
    const need=keys.filter(k=>document.querySelector(k)).length;
    if(need>=4&&[...got].filter(k=>keys.some(b=>k.indexOf(b)===0)).length>=4&&!eggsFound().has("tour")){
      eggFind("tour"); egg("A knight's tour.",2400);
      const hop=fx("tourhop","&#9822;",3400); const stops=keys.map(k=>document.querySelector(k)).filter(Boolean);
      let i=0; const go=()=>{ const r=stops[i%stops.length].getBoundingClientRect(); hop.style.left=(r.left+r.width/2-14)+"px"; hop.style.top=(r.top+r.height/2-14)+"px"; i++; if(i<=stops.length) setTimeout(go,550) }; go(); } };
  document.addEventListener("mouseover",touch,{passive:true}); document.addEventListener("touchstart",touch,{passive:true}); document.addEventListener("click",touch); }

// five minutes without a touch and there is a kava on the table
{ let timer=null, cup=null, COFFEE_MS=300000;
  const arm=()=>{ clearTimeout(timer); if(cup){ cup.remove(); cup=null } timer=setTimeout(function(){ if(document.visibilityState!=="visible") return; eggFind("coffee");
      cup=fx("cup",'&#9749;<i>~</i><small>still here?</small>',3600000); cup.onclick=function(){ cup.remove(); cup=null } },COFFEE_MS) };
  window.eggCoffee=function(ms){ COFFEE_MS=ms; arm() };
  ["pointerdown","keydown","scroll","touchstart","mousemove"].forEach(ev=>addEventListener(ev,arm,{passive:true})); arm(); }

/* ---------- easter eggs ----------
   All of them hang off something people already touch. None of them block a tap
   that was meant for navigation, and none change any number on the page.      */
/* every egg somebody can go looking for, in the order they are likely to meet
   them. Passive ones (the goblin dropping in, a quip on the way past) are not
   in here: you cannot hunt for something that hunts you.                     */
const EGG_IDS=["badge","seasons","updated","ladder-name","wiggle","away","vibes","self-cell",
 "rating","record","trophy","spirit","turnout","code",
 "e4","e5","d4","sicilian","gambit","positional","theory","blunder",
 "lenny","goblin","checkers","backgammon","pony","update","kava","leet","checkmate",
 // and thirty more
 "castle","stalemate","fork","pin","skewer","zugzwang","opening","endgame",
 "queen","rook","bishop","pawn","king","draw","resign","clock","blitz","bullet",
 "sunday","elo","glicko","beginner","magnus","engine","brilliant","tilt",
 "lastnight","footer","searchicon","earned","but-harold","deeper-motif","mighty-fall","winning-record",
 "bottom-rung","newest","most-travelled","twin",
 // round two
 "konami","gallop","glitch","crown","castle-long","bongcloud","enpassant","nightowl","halloween","aprilfools",
 "oldkava","void","rival","upset-alert","wilhelm","promotion","check","speedrun","rematch","lucky7",
 "flip","tour","coffee","gg","spectator"];
function eggsFound(){
  try{ return new Set((localStorage.getItem("kv-eggs")||"").split(",").filter(Boolean)) }
  catch(e){ return new Set() }
}
function eggFind(id){
  if(!id) return false;
  const s=eggsFound();
  if(s.has(id)) return false;
  s.add(id);
  try{ localStorage.setItem("kv-eggs",[...s].join(",")) }catch(e){}
  return true;
}
function egg(msg,ms,cls,id){
  let el=document.getElementById("eggToast");
  if(!el){ el=document.createElement("div"); el.id="eggToast"; document.body.appendChild(el) }
  const fresh=eggFind(id);
  el.innerHTML=E(msg)+(fresh?'<i class="eggn">Easter egg '+eggsFound().size+' of '+EGG_IDS.length+'</i>':'');
  el.className=cls?cls:"";
  void el.offsetWidth; el.classList.add("on");
  clearTimeout(el._t); el._t=setTimeout(function(){ el.classList.remove("on") }, ms||2400);
}
function flash(cls,ms){
  const h=document.documentElement; h.classList.add(cls);
  setTimeout(function(){ h.classList.remove(cls) }, ms||3000);
}
/* Study night: somebody spots a refutation, and a deeper motif allows it after
   all. The toast objects, waits, then corrects itself.                       */
const BUT_HAROLD=[
 ["But Harold, doesn't Nxe5 just win a pawn?","It does not. There is a deeper motif. There is always a deeper motif."],
 ["But Harold, can't Black simply take with the queen?","Simply. He said simply. Look three moves further."],
 ["But Harold, that hangs the rook.","It hangs nothing. The rook is doing something you have not noticed yet."],
 ["But Harold, surely the king just walks away?","The king would love to. The king may not. Look at the diagonal."],
 ["But Harold, isn't that refuted by the pin?","The pin is the point. That is why it works."],
 ["But Harold, the engine says it's equal.","The engine is not sitting at the board on Sunday. You are."]];
function butHarold(){
  const pair=BUT_HAROLD[Math.floor(Math.random()*BUT_HAROLD.length)];
  egg(pair[0],2600,null,"but-harold");
  setTimeout(function(){ egg(pair[1],3800) },2500);
}
const PIECES=["\u265F pawn","\u265E knight","\u265D bishop","\u265C rook","\u265B queen","\u265A king"];
const spiritOf=n=>PIECES[hashName(n)%PIECES.length];
const todayMD=()=>{ const d=new Date(); return String(d.getMonth()+1).padStart(2,"0")+"-"+String(d.getDate()).padStart(2,"0") };

// 1. the badge hops like a knight
$(".tb img").style.cursor="pointer";
$(".tb img").onclick=function(){ this.classList.remove("hop"); void this.offsetWidth; this.classList.add("hop");
  egg("Knight to e4.",2400,null,"badge") };
// 2. the seasons tag remembers when it all started
$(".wm small").style.cursor="pointer";
$(".wm small").onclick=()=>egg("Kava has been playing since September 2022. "+D.games.length+" games this era alone.",2400,null,"seasons");
// 3. the updated line owns up to what it knows
$("#upd").style.cursor="pointer";
$("#upd").onclick=()=>egg("Built "+fd(D.built)+" from "+D.games.length+" games over "+DATES.length+" nights. Nothing typed in by hand.",2800,null,"updated");
// 4. tonight
(function(){ const t=new Date().toISOString().slice(0,10);
  if(D.next===t){ const u=$("#upd"); u.innerHTML=u.innerHTML.replace(/Next night <b>[^<]*<\/b>/,'<b class="tonight">TONIGHT</b>') } })();
// 5. the ladder is called a few things
const LADNAMES=["Ladder","Pecking Order","Table","Standings","Ladder"];
let ladIdx=0;
$("#bt").style.cursor="pointer";
$("#bt").onclick=function(){ ladIdx=(ladIdx+1)%LADNAMES.length;
  const sp=this.querySelector("span"); if(sp) sp.textContent=LADNAMES[ladIdx];
  if(ladIdx===1) egg("Call it what you like.",2400,null,"ladder-name") };
// 6. the wiggle room wiggles
document.addEventListener("click",function(e){
  const b=e.target.closest("p.l b"); if(!b||b.textContent.indexOf("\u00b1")<0) return;
  b.classList.remove("wig"); void b.offsetWidth; b.classList.add("wig");
});
// 7. open the fun menu enough times and it offers something silly
let funOpens=0;
function maybeVibes(){
  funOpens++;
  if(funOpens<3||SORTS.some(s=>s.k==="vibes")) return;
  const seed=Math.random();
  SORTS.push({k:"vibes", ic:"\uD83D\uDD2E", t:"By vibes", col:"Vibe", fun:true,
    val:p=>((hashName(p.n)>>>0)%1000)/10+seed, show:p=>((hashName(p.n)>>>0)%1000)/10>50?"immaculate":"questionable",
    note:"Not a real measurement. Scientifically useless. Sorts the same way every time you look."});
  egg("You found the vibes. They are now sortable.",3200,null,"vibes");
}
// 8-12 live on a profile, wired when one is drawn
function profileEggs(p){
  const rate=$("#kpis dd");
  if(rate){ rate.style.cursor="pointer"; rate.onclick=function(){
    const to=p.r, from=p.seed; let i=0; const steps=26;
    const small=this.querySelector("small"); const tick=setInterval(()=>{
      i++; const v=Math.round(from+(to-from)*(i/steps));
      this.firstChild.nodeValue=v; if(i>=steps){ clearInterval(tick); this.firstChild.nodeValue=to }
    },28);
    egg("From "+from+" to "+to+", one game at a time.",2400,null,"rating");
  } }
  const rec=$("#kpis>div:nth-child(2) dd");
  if(rec){ let mode=0; rec.style.cursor="pointer"; rec.onclick=function(){
    mode=(mode+1)%3; const g=p.games||1;
    if(mode===1&&eggFind("record")) egg("Same record, three ways.",2200);
    const txt=mode===0?p.rec.join("\u2013")
      :mode===1?Math.round(p.rec[0]/g*100)+"% / "+Math.round(p.rec[1]/g*100)+"% / "+Math.round(p.rec[2]/g*100)+"%"
      :"won "+p.rec[0]+" of "+g;
    this.childNodes[0].nodeValue=txt;
  } }
  document.querySelectorAll("#ptro .it").forEach(function(it){
    it.style.cursor="pointer";
    it.onclick=function(){ const pic=this.querySelector(".pic");
      pic.classList.remove("spun"); void pic.offsetWidth; pic.classList.add("spun");
      if(eggFind("trophy")) egg("That one is yours.",2000) };
  });
  const av=$("#pav");
  if(av){ av.style.cursor="pointer"; av.onclick=function(){
    const box=this.querySelector(".av"); if(!box||box._busy) return; box._busy=1;
    const keep=box.innerHTML; box.innerHTML='<span style="font-size:2.2rem;line-height:1">'+spiritOf(p.n).split(" ")[0]+'</span>';
    egg(p.n+" plays like a "+spiritOf(p.n).split(" ")[1]+".",2400,null,"spirit");
    setTimeout(function(){ box.innerHTML=keep; box._busy=0 },1800);
  } }
  const att=$(".att");
  if(att){ att.style.cursor="pointer"; att.onclick=function(){
    const on=[...this.querySelectorAll("i.on")];
    on.forEach((el,i)=>setTimeout(()=>{ el.classList.add("rip"); setTimeout(()=>el.classList.remove("rip"),450) }, i*45));
    if(eggFind("turnout")) egg("Every one of those is a Sunday you turned up.",2800);
  } }
  // 13-15: things true of this player alone
  // the first game at the club, not the first this season - and never on the day itself
  const first0=(p.c&&p.c.first)||p.first;
  if(first0&&first0.slice(5)===todayMD()&&first0.slice(0,4)<String(new Date().getFullYear()))
    setTimeout(function(){ if(CUR===p) egg("Today is "+p.n+"'s club anniversary. First game "+fd(first0)+".",4000) },12000);
  if(p.r===1337) egg("1337. Somebody had to.",3500);
  if(p.games===64) egg("Exactly 64 games. One for every square.",3500);
}
// 16-19: type these into the search box
const LENNY=[
 'Lenny thayth: "Actually, that transposeth into the Thveshnikov. I have a databathe."',
 'Lenny thayth: "You played it, but did you underthtand it? No. No, you did not."',
 'Lenny thayth: "That line ith refuted. Page thickthty-one. I will wait."',
 'Lenny thayth: "Thith ith why nobody thtudies theory any more."',
 'Lenny thayth: "Interethting move. Wrong, but interethting."'];
function searchEgg(v){
  const k=v.trim().toLowerCase();
  if(k==="ke2"||k==="2.ke2"||k==="bongcloud"){ egg("The Bongcloud. Bold. Wrong. Beautiful.",3200,null,"bongcloud"); eggFx("bong"); return true }
  if(k==="en passant"||k==="enpassant"){ egg("Holy hell.",2600,null,"enpassant"); eggFx("holyhell"); return true }
  if(k==="gg"){ egg("Good game.",2600,null,"gg"); eggFx("gg"); return true }
  if(k==="e4"){ egg("Best by test. Lenny disagrees, at length.",2800,null,"e4"); return true }
  if(k==="e5"){ egg("Straight back at it. Bold. Symmetrical. Lenny has notes.",2800,null,"e5"); return true }
  if(k==="d4"){ egg("The slow squeeze. Bring a flask.",2600,null,"d4"); return true }
  if(k==="sicilian"){ egg("The Sicilian. Half the club plays it and no two agree which one.",3000,null,"sicilian"); return true }
  if(k==="gambit"){ egg("A gambit: give away a pawn, receive an argument.",2800,null,"gambit"); return true }
  if(k==="positional"){ egg("Positional chess: losing slowly, with dignity.",2800,null,"positional"); return true }
  if(k==="theory"){ egg("Theory is what you quote after you have already lost.",2800,null,"theory"); return true }
  if(k==="blunder"){ egg("We have all been there. Most of us last Sunday.",2800,null,"blunder"); return true }
  if(k==="lenny"){ egg(LENNY[Math.floor(Math.random()*LENNY.length)],4200,null,"lenny"); return true }
  if(k==="checkers"){ egg("Have you considered checkers? I hear you can win as White every time.",3200,null,"checkers"); return true }
  if(k==="backgammon"){ egg("Backgammon has gambling in it. Maybe try that instead.",3200,null,"backgammon"); return true }
  if(k==="pony"||k==="knight"){ egg("You know the knight can also be called a pony.",3000,null,"pony"); return true }
  if(k==="update"||k==="patch"){ egg("Still waiting on a chess update. Last patch shipped about "+(new Date().getFullYear()-1475)+" years ago.",3600,null,"update"); return true }
  if(k==="goblin"||k==="goblin chess"||k==="chess goblin"){
    egg('The chess goblin says "CHYEEEEEEECK"',4200,"goblin","goblin"); return true }
  if(k==="en passant"||k==="enpassant"){ egg("En passant is forced.",2600); return true }
  if(k==="kava"){ flash("dim-mode",2600); egg("Lights down. Bowls up.",2600,null,"kava"); return true }
  if(k==="1337"||k==="leet"){ flash("gold-mode",2600); egg("Elite.",2000,null,"leet"); return true }
  if(k==="checkmate"){ egg("Not on this page. Take it to the board.",2600,null,"checkmate"); return true }
  if(k==="castle"||k==="castling"){ egg("Castle early, castle often, regret nothing.",2800,null,"castle"); return true }
  if(k==="stalemate"){ egg("Half a point is still a point. Take it and say nothing.",3000,null,"stalemate"); return true }
  if(k==="fork"){ egg("The knight's favourite meal.",2600,null,"fork"); return true }
  if(k==="pin"){ egg("It is only a pin if the piece cannot move. Otherwise it is a suggestion.",3200,null,"pin"); return true }
  if(k==="skewer"){ egg("Like a pin, but ruder.",2600,null,"skewer"); return true }
  if(k==="zugzwang"){ egg("The cruellest rule in chess: you have to move.",3000,null,"zugzwang"); return true }
  if(k==="opening"){ egg("Everyone has one. Not everyone has two.",2800,null,"opening"); return true }
  if(k==="endgame"){ egg("Where the pawns finally get their moment.",2800,null,"endgame"); return true }
  if(k==="queen"){ egg("Nine points of strong opinion.",2600,null,"queen"); return true }
  if(k==="rook"){ egg("Belongs on an open file. It knows this. You know this.",3000,null,"rook"); return true }
  if(k==="bishop"){ egg("Half the board, all of the confidence.",2800,null,"bishop"); return true }
  if(k==="pawn"){ egg("Small, ambitious, and occasionally a queen.",2800,null,"pawn"); return true }
  if(k==="king"){ egg("Slow, dramatic, and the entire point.",2800,null,"king"); return true }
  if(k==="draw"){ egg("A handshake is a result too.",2600,null,"draw"); return true }
  if(k==="resign"){ egg("Never. Well. Sometimes. Around move sixty.",2800,null,"resign"); return true }
  if(k==="clock"){ egg("The clock has beaten more players than any opening.",3000,null,"clock"); return true }
  if(k==="blitz"){ egg("Blitz: chess with the thinking taken out.",2800,null,"blitz"); return true }
  if(k==="bullet"){ egg("One minute each. No regrets. Many regrets.",2800,null,"bullet"); return true }
  if(k==="sunday"){ egg("Sunday is a chess word around here.",2600,null,"sunday"); return true }
  if(k==="thursday"){ egg("Wrong day. It happens here on a Sunday.",2600,null,"sunday"); return true }
  if(k==="elo"){ egg("Arpad Elo did not expect this much arguing.",2800,null,"elo"); return true }
  if(k==="glicko"){ egg("Glicko-2. The plus-minus is the interesting half.",2800,null,"glicko"); return true }
  if(k==="beginner"||k==="newbie"){ egg("Everyone was. Several of us still are.",2800,null,"beginner"); return true }
  if(k==="magnus"||k==="hikaru"){ egg("Not a member. The bracket is open if they fancy it.",3000,null,"magnus"); return true }
  if(k==="engine"||k==="cheat"){ egg("No engines at the board. The kava is the only enhancement.",3200,null,"engine"); return true }
  if(k==="brilliant"){ egg("Double exclamation mark. Somebody write it down.",2800,null,"brilliant"); return true }
  if(k==="tilt"){ egg("Stand up. Walk about. The pieces will wait.",2800,null,"tilt"); return true }
  if(k==="but harold"||k==="butharold"||k==="harold?"){ butHarold(); return true }
  return false;
}
// 20: the old code still works
(function(){
  const seq=["ArrowUp","ArrowUp","ArrowDown","ArrowDown"];
  let i=0;
  document.addEventListener("keydown",function(e){
    const k=e.key.length===1?e.key.toLowerCase():e.key;
    i=(k===seq[i])?i+1:(k===seq[0]?1:0);
    if(i===seq.length){ i=0; flash("gold-mode",5000); egg("Tournament mode. Purely decorative.",3200,null,"code") }
  });
})();
// the code needs a keyboard, so phones get the same thing as a swipe
(function swipeCode(){
  const want=["up","up","down","down"];
  let i=0, x0=0, y0=0, t0=0;
  addEventListener("touchstart",function(e){
    const t=e.changedTouches[0]; x0=t.clientX; y0=t.clientY; t0=Date.now();
  },{passive:true});
  addEventListener("touchend",function(e){
    const t=e.changedTouches[0], dx=t.clientX-x0, dy=t.clientY-y0;
    if(Date.now()-t0>700) { i=0; return }
    const ax=Math.abs(dx), ay=Math.abs(dy);
    if(Math.max(ax,ay)<45){ return }
    const dir=ax>ay?(dx>0?"right":"left"):(dy>0?"down":"up");
    i=(dir===want[i])?i+1:(dir===want[0]?1:0);
    if(i===want.length){ i=0; flash("gold-mode",5000); egg("Tournament mode. Purely decorative.",3200,null,"code") }
  },{passive:true});
})();

// the last-night heading, the footer, the search icon, the earned label
document.addEventListener("click",function(e){
  if(e.target.closest("#ln .lh b")) egg("The one that just happened.",2400,null,"lastnight");
  if(e.target.closest("footer")&&!e.target.closest("#hintDot"))
    egg("Turn up, play someone, write it down. That is the whole club.",3200,null,"footer");
  if(e.target.closest(".srch svg")) egg("Looking for someone? So is everyone.",2600,null,"searchicon");
  if(e.target.closest(".achhead small")) egg("Slowly. That is rather the point.",2600,null,"earned");
});

// and one on the crosstable's own diagonal
document.addEventListener("click",function(e){
  if(e.target.classList&&e.target.classList.contains("self")) egg("You cannot play yourself. Believe me, it has been tried.",2400,null,"self-cell");
});

/* A quip on the way in, about one visit in twelve. Nothing here is aimed at
   anybody in particular and none of it is unkind: the joke is always chess.  */
const QUIPS=[
 "Have you considered checkers? I hear you can win as White every time.",
 "Backgammon has gambling in it. Maybe try that instead.",
 ()=>"Still waiting on a chess update. Last patch shipped about "+(new Date().getFullYear()-1475)+" years ago.",
 "You know the knight can also be called a pony.",
 "The bishop is stuck on one colour for life. Sit with that.",
 "Reminder: pawns cannot go backwards. Neither can Sunday.",
 "Nobody in recorded history has won an argument about the Sicilian.",
 "En passant is still legal, no matter how loudly it is discussed.",
 "The clock is not your enemy. The clock is simply honest.",
 "If you lost, it was the lighting. Obviously.",
 "Somewhere in this club, someone is preparing a line you will never face.",
 "Chess: eight by eight, and still nobody agrees on anything."];
function quip(){ const q=QUIPS[Math.floor(Math.random()*QUIPS.length)]; return typeof q==="function"?q():q }

/* The goblin shows on one open in a hundred, counted across everyone: the page
   is a static file with no server behind it, so there is no shared tally to
   keep. A flat one per cent chance per visit gives the same club-wide rate
   without asking anyone's browser to phone home.                              */
(function goblinWatch(){
  const roll=Math.random();
  // late, and only if the page is still being looked at: a joke over the
  // podium while somebody is finding their name is a joke on them
  const later=function(fn){ setTimeout(function(){ if(document.visibilityState==="visible") fn() },15000) };
  if(roll<0.04){ later(function(){ egg('The chess goblin says "CHYEEEEEEECK"',5200,"goblin") }); return }
  if(roll<0.06){ later(butHarold); return }
  if(roll<0.22) later(function(){ egg(quip(),4600) });
})();

/* One hint per visit, from the dim dot in the footer. Always points at
   something this browser has not found, and never gives the whole answer.   */
const HINTS={
 "badge":"The club badge has somewhere it would rather be.",
 "seasons":"The line under the club name remembers when this started.",
 "updated":"The small print about when this was built has more to say.",
 "ladder-name":"The word Ladder is not attached very firmly.",
 "wiggle":"The plus-minus does exactly what it says, if you poke it.",
 "away":"Somebody has to go looking for the players who stopped coming.",
 "vibes":"Open the fun sorts a few times. They get suspicious.",
 "self-cell":"In the crosstable, find where a player meets themselves.",
 "rating":"A big rating on a profile did not start there. Ask it how.",
 "record":"A W-D-L can be written three ways. Tap it twice.",
 "trophy":"Cups like being handled.",
 "spirit":"A portrait will tell you what that player really is.",
 "turnout":"The little blocks counting nights will wave back.",
 "code":"Up, up, down, down. Keys or thumbs, either works.",
 "e4":"Type the first move most people ever learn.",
 "e5":"Type Black's most stubborn reply to it.",
 "d4":"Type the quiet first move.",
 "sicilian":"Type the opening half this club argues about.",
 "gambit":"Type the word for giving a pawn away on purpose.",
 "positional":"Type the polite word for slow chess.",
 "theory":"Type the thing people quote after they have lost.",
 "blunder":"Type what happened on move nine.",
 "lenny":"Somebody here knows every line and will tell you. Type his name.",
 "goblin":"Something small and loud lives in the search box. Two words.",
 "checkers":"Type the game with no bishops.",
 "backgammon":"Type the game with dice.",
 "pony":"Type the other word for a knight.",
 "update":"Type the thing software gets and chess never does.",
 "kava":"Type where you are.",
 "leet":"Type the four-digit number that means elite.",
 "checkmate":"Type how the game ends.",
 "castle":"Type the move that tucks the king away.",
 "stalemate":"Type the draw nobody enjoys.",
 "fork":"Type the knight's favourite meal.",
 "pin":"Type the tactic that stops a piece moving.",
 "skewer":"Type the pin's ruder cousin.",
 "zugzwang":"Type the German one.",
 "opening":"Type the start of a game.",
 "endgame":"Type the finish.",
 "queen":"Type the strongest piece.",
 "rook":"Type the piece that wants an open file.",
 "bishop":"Type the piece stuck on one colour for life.",
 "pawn":"Type the smallest piece.",
 "king":"Type the piece the whole game is about.",
 "draw":"Type the handshake.",
 "resign":"Type the thing you refuse to do until move sixty.",
 "clock":"Type the thing ticking beside the board.",
 "blitz":"Type fast chess.",
 "bullet":"Type even faster chess.",
 "sunday":"Type the day this club lives for.",
 "elo":"Type the surname behind every rating argument.",
 "glicko":"Type the system that gives you the plus-minus.",
 "beginner":"Type what everyone here was once.",
 "magnus":"Type a world champion. Any of the famous two.",
 "engine":"Type the thing that is not allowed at the board.",
 "brilliant":"Type what a double exclamation mark means.",
 "tilt":"Type what happens after three losses in a row.",
 "lastnight":"The Last night heading will answer if you tap it.",
 "footer":"The very bottom of the page has a club motto in it.",
 "searchicon":"The magnifier in the search box is listening.",
 "earned":"The word EARNED beside your achievements has an opinion.",
 "but-harold":"Study night has a catchphrase. Two words, one of them is a name.",
 "deeper-motif":"Somewhere a player won more games than they lost and still went down. That page argues back.",
 "mighty-fall":"Open the top of the ladder after a night they did not win everything.",
 "winning-record":"Open somebody who has won more than they have lost. Keep opening them.",
 "bottom-rung":"Open the last ranked name on a board. It has something kind to say.",
 "newest":"Open whoever arrived at the club most recently.",
 "most-travelled":"Open whoever has faced the most different people.",
 "twin":"Two players are almost level on rating. Open either of them.",
 "konami":"Up, up, down, down. You know the rest.",
 "gallop":"The badge does not mind being tapped. Seven times, say.",
 "glitch":"Tap your own rating enough and it stops being sure.",
 "crown":"The crown on the top player's title is not glued on.",
 "castle-long":"King, rook, king. The pieces on the page can castle.",
 "bongcloud":"Search for the worst second move in chess.",
 "enpassant":"Search for the rule nobody believes at first.",
 "nightowl":"Open the ladder after midnight.",
 "halloween":"Come back in the last week of October.",
 "aprilfools":"Tap a rating on the first of April.",
 "oldkava":"In the club history, the month the records begin is a link.",
 "void":"Scroll to the very bottom, then keep going.",
 "rival":"Mark yourself, then open the page of the person you have played most.",
 "upset-alert":"A big enough upset gets a flash in someone's recent games.",
 "wilhelm":"Very rarely, tapping a pawn hurts.",
 "promotion":"Tap a pawn eight times.",
 "check":"Tap a king, then a rook.",
 "speedrun":"Five player pages in thirty seconds.",
 "rematch":"Open the same player's page twice.",
 "lucky7":"Tap one achievement seven times.",
 "flip":"Double-tap the crosstable's heading.",
 "tour":"Touch the badge and all three podium cards.",
 "coffee":"Leave the page alone for five minutes.",
 "gg":"Search for two letters that end a game politely.",
 "spectator":"Ten player pages in one sitting."
};
function hintUsed(){ try{ return sessionStorage.getItem("kv-hint-used")==="1" }catch(e){ return false } }
function giveHint(){
  const found=eggsFound(), left=EGG_IDS.filter(id=>!found.has(id));
  if(!left.length){ egg("All "+EGG_IDS.length+" found. Nothing left but chess.",3600,"goblin"); return }
  if(hintUsed()){ egg("One hint a visit. Come back later.",2600); return }
  try{ sessionStorage.setItem("kv-hint-used","1") }catch(e){}
  const id=left[Math.floor(Math.random()*left.length)];
  egg((HINTS[id]||"Keep poking about.")+"  ("+found.size+" of "+EGG_IDS.length+" found)",5200);
}

/* A hint that comes to you. Rare but not too rare: about one visit in three,
   twenty seconds in - never over the page while somebody is arriving - or one
   time in eight when a player's page opens. Once a visit, always for an egg
   this browser has not found, and quiet once they are all found. */
function dropHint(force){
  if(document.visibilityState!=="visible"&&!force) return false;
  let done=false; try{ done=sessionStorage.getItem("kv-hint-auto")==="1" }catch(e){}
  if(done&&!force) return false;
  const found=eggsFound(), left=EGG_IDS.filter(id=>!found.has(id)&&HINTS[id]);
  if(!left.length) return false;
  try{ sessionStorage.setItem("kv-hint-auto","1") }catch(e){}
  const id=left[Math.floor(Math.random()*left.length)];
  egg(HINTS[id],5600,"hint");
  return true;
}
window.eggHint=dropHint;
setTimeout(function(){ if(Math.random()<0.3) dropHint() },20000);

/* "Didn't qualify" anywhere opens the placing rules */
document.addEventListener("click",function(e){ const q=e.target.closest(".nqn,.nqs,.nqbar a");
  if(!q) return; e.preventDefault(); e.stopPropagation(); location.hash="#/rules/placing" },true);

/* ---------- names are links ----------
   Any .nlk name opens that player's page, before the row or card it sits
   in gets the tap - a name inside a head-to-head row still means the person. */
document.addEventListener("click",function(e){ const n=e.target.closest(".nlk[data-n]");
  if(!n||!canOpen(n.dataset.n)) return; e.preventDefault(); e.stopPropagation(); openProfile(n.dataset.n) },true);
document.addEventListener("keydown",function(e){ if(e.key!=="Enter"&&e.key!==" ") return; const n=e.target.closest&&e.target.closest(".nlk[data-n]");
  if(!n||!canOpen(n.dataset.n)) return; e.preventDefault(); e.stopPropagation(); openProfile(n.dataset.n) },true);

/* ---------- no holes ----------
   Every grid of cards: when a row comes up short, its last card stretches
   across the rest of it. Runs after anything renders and on resize. */
const FILL=".gwrap,.rcs,.awg,.tafter,.soon,.upg,.rgrid";
function fillGrids(){
  document.querySelectorAll(FILL).forEach(function(g){
    if(!g.offsetParent) return;
    const kids=[...g.children].filter(c=>c.offsetParent!==null&&!c.classList.contains("hid"));
    kids.forEach(c=>{ if(c.dataset.fill){ c.style.gridColumn=""; delete c.dataset.fill } });
    const cs=getComputedStyle(g), cols=cs.gridTemplateColumns.split(" ").filter(Boolean).length;
    if(cols<2||!kids.length) return;
    const gap=parseFloat(cs.columnGap)||0, cw=(g.clientWidth-parseFloat(cs.paddingLeft||0)-parseFloat(cs.paddingRight||0)-gap*(cols-1))/cols;
    const rows=[]; kids.forEach(c=>{ const top=Math.round(c.getBoundingClientRect().top), r=rows[rows.length-1];
      if(r&&Math.abs(r.top-top)<4) r.items.push(c); else rows.push({top:top,items:[c]}) });
    rows.forEach(function(r){
      let used=0; r.items.forEach(c=>{ used+=Math.max(1,Math.round((c.getBoundingClientRect().width+gap)/(cw+gap))) });
      const miss=cols-used, last=r.items[r.items.length-1];
      if(miss>0){ const own=Math.max(1,Math.round((last.getBoundingClientRect().width+gap)/(cw+gap)));
        last.style.gridColumn="span "+(own+miss); last.dataset.fill="1" } });
  });
}
let fillQ=0;
// a timer, not an animation frame: a hidden tab never runs those
const fillSoon=()=>{ if(fillQ) return; fillQ=setTimeout(()=>{ fillQ=0; fillGrids() },30) };
new MutationObserver(fillSoon).observe(document.body,{childList:true,subtree:true,attributes:true,attributeFilter:["class"]});
addEventListener("resize",fillSoon);
if(document.fonts&&document.fonts.ready) document.fonts.ready.then(fillSoon);

/* ---------- wiring ---------- */
function rowKeys(e){ if((e.key==="Enter"||e.key===" ")&&e.target.matches("[data-n]")){ e.preventDefault(); openProfile(e.target.dataset.n) } }
["#tb","#tbAway","#arc","#alltime","#race"].forEach(function(s){ $(s).onclick=function(e){ var t=e.target.closest("[data-n]"); if(t) openProfile(t.dataset.n) }; $(s).addEventListener("keydown",rowKeys) });
function closeSort(){ $("#sortMenu").classList.add("hid"); $("#sortBtn").setAttribute("aria-expanded","false") }
$("#sortBtn").onclick=e=>{ e.stopPropagation();
  const open=$("#sortMenu").classList.toggle("hid")===false;
  if(open){ try{ maybeVibes(); draw() }catch(err){} }
  $("#sortBtn").setAttribute("aria-expanded",open?"true":"false");
  if(open){ const on=$('#sortMenu [aria-checked="true"]'); if(on) on.focus() } };
$("#sortMenu").onclick=e=>{ const b=e.target.closest("[data-s]"); if(!b) return;
  sortK=b.dataset.s; closeSort(); $("#sortBtn").focus(); go(stateHash()); $("#live").textContent="Sorted by "+SORT().t };
$("#sorts").onclick=e=>{ const b=e.target.closest("[data-s]"); if(!b) return;
  sortK=b.dataset.s; closeSort(); go(stateHash()); $("#live").textContent="Sorted by "+SORT().t };
document.addEventListener("click",e=>{ if(!e.target.closest(".sortbar")) closeSort() });
$("#awayBtn").onclick=()=>{ showAway=!showAway; draw();
  if(showAway&&Math.random()<0.35) egg("Ghosts of Sundays past.",2600,null,"away") };
$("#pod").onclick=e=>{ const t=e.target.closest("[data-n]"); if(t) openProfile(t.dataset.n) };
window.matchMedia("(max-width:640px)").addEventListener("change",()=>{ if(xtShown) cross() });
drawArchive(); drawAllTime(); drawClub(); route();
<\/script></body></html>`;
}
