// Run with: node --test tests/core.test.js
// Pulls the <script id="core"> block out of index.html, so the app stays a single file.
const {test}=require("node:test"),assert=require("node:assert/strict"),fs=require("fs"),path=require("path");
const html=fs.readFileSync(path.join(__dirname,"../index.html"),"utf8");
const m={exports:{}};new Function("module",html.match(/<script id="core">([\s\S]*?)<\/script>/)[1])(m);
const C=m.exports;
const note=(id,title,content,o={})=>({id,title,content,cat:"Philosophy",tags:[],created:1,modified:1,...o});
const card=(o={})=>({id:"c",ease:2.5,interval:0,reps:0,lapses:0,...o});

test("scheduler: good answers space out 1, 6, then by ease",()=>{const c=card(),got=[];for(let i=0;i<4;i++){C.schedule(c,2);got.push(c.interval);}assert.deepEqual(got,[1,6,15,38]);});
test("scheduler: forgetting resets the card and ease never drops below 1.3",()=>{const c=card({reps:5,interval:40});for(let i=0;i<20;i++)C.schedule(c,0);assert.equal(c.reps,0);assert.equal(c.interval,0);assert.equal(c.ease,1.3);assert.equal(c.lapses,20);});
test("scheduler: hard < good < easy",()=>{const iv=g=>{const c=card({reps:3,interval:10});C.schedule(c,g);return c.interval;};assert.ok(iv(1)<iv(2));assert.ok(iv(2)<=iv(3));});
test("weeks start on Monday, including across a new year",()=>{assert.equal(C.weekStart("2026-12-27"),"2026-12-21");assert.equal(C.weekStart("2026-12-28"),"2026-12-28");assert.equal(C.weekStart("2027-01-01"),"2026-12-28");});
test("adding days survives clock changes",()=>{assert.equal(C.addDays("2026-03-28",2),"2026-03-30");assert.equal(C.addDays("2026-10-26",-2),"2026-10-24");});
test("search ranks the note about the topic first and ignores unrelated ones",()=>{
  const st={notes:[note("a","Bread","Flour, water and salt."),note("b","Discipline","Doing it when you don't feel like it."),note("c","Gym","Training needs some discipline and a lot of sleep, food, patience and time.")],journal:{}};
  assert.deepEqual(C.searchPassages(C.buildPassages(st),"What have I written about discipline?").map(h=>h.id),["b","c"]);});
test("search matches other word endings",()=>{for(const[a,b]of[["discipline","disciplined"],["note-taking habit","habits"],["running","runs"],["theology","theologies"],["pray","praying"]])assert.ok(C.words(b).some(w=>C.words(a).includes(w)),a+" / "+b);});
test("a question with no topic words finds nothing",()=>{assert.deepEqual(C.searchPassages(C.buildPassages({notes:[note("a","X","what is it")],journal:{}}),"what is it?"),[]);});
test("the journal is only searched when asked",()=>{const st={notes:[],journal:{"2026-12-01":{content:"Felt grateful"}}};assert.equal(C.searchPassages(C.buildPassages(st,false),"grateful").length,0);assert.equal(C.searchPassages(C.buildPassages(st,true),"grateful").length,1);});
test("long notes split without losing words",()=>{const t=Array.from({length:900},(_,i)=>"word"+i+(i%12?"":".")).join(" ");const p=C.splitPassages(t);assert.ok(p.length>3);assert.ok(p.every(x=>x.length<=900));assert.equal(p.join(" "),t);assert.equal(C.splitPassages("x".repeat(2000)).join("").length,2000);});
test("unlinked notes ignore links to missing notes and themselves",()=>{assert.deepEqual(C.unlinkedNotes([note("a","A","see [[b]]"),note("b","B",""),note("c","C","[[Nowhere]] [[C]]")]).map(n=>n.id),["c"]);});
test("week summary counts the right days",()=>{const t=C.dayStart("2026-12-23")+1,st={...C.blank(),notes:[note("a","A","x",{created:t,modified:t}),note("b","B","x",{modified:t}),note("c","C","x")],journal:{"2026-12-21":{content:"hi"},"2026-12-27":{content:"yo"},"2026-12-28":{content:"no"},"2026-12-22":{content:" "}}};const s=C.weekSummary(st,"2026-12-21");assert.deepEqual([s.created.length,s.edited.length,s.journal.length],[1,1,2]);});
test("revisit picks the oldest note not already shown",()=>{const st={notes:[note("a","A","x",{modified:1}),note("b","B","x",{modified:2})],reviews:{"2026-12-14":{revisitId:"a"}}};assert.equal(C.pickRevisit(st,"2026-12-21").id,"b");});
test("backups leave out the API key and round-trip everything else",()=>{const st=C.blank();st.settings.apiKey="sk-secret";st.notes=[note("a","A","x")];st.journal={"2026-01-01":{content:"é 🙂",updated:1}};const t=JSON.stringify(C.makeBackup(st));assert.ok(!t.includes("sk-secret"));assert.equal(C.checkBackup(JSON.parse(t)),null);const back=C.normalise(JSON.parse(t));assert.deepEqual(back.notes,st.notes);assert.deepEqual(back.journal,st.journal);assert.equal(st.settings.apiKey,"sk-secret");});
test("damaged or unrelated files are refused",()=>{for(const x of[null,[],{},{hello:1},{notes:"x"},{notes:[{id:1}]},{journal:{a:null}}])assert.ok(C.checkBackup(x),JSON.stringify(x));});
test("merging the old copy keeps both sides",()=>{
  const st={...C.blank(),notes:[note("a","A","new text",{modified:20}),note("b","B","same")],journal:{d1:{content:"mine",updated:20},d2:{content:"kept",updated:1}}};
  const old={...C.blank(),notes:[note("a","A","old-app text",{modified:30}),note("b","B","changed",{modified:30}),note("z","Z","deleted here, untouched there"),note("n","N","brand new",{created:30,modified:30})],journal:{d1:{content:"theirs",updated:30},d2:{content:"kept",updated:1}}};
  C.mergeOld(st,old,10);
  assert.equal(st.notes.find(n=>n.id==="a").content,"new text");assert.ok(st.notes.some(n=>n.title==="A (from old version)"&&n.content==="old-app text"));
  assert.equal(st.notes.find(n=>n.id==="b").content,"changed");assert.ok(st.notes.some(n=>n.id==="n"));assert.ok(!st.notes.some(n=>n.id==="z"));
  assert.equal(st.journal.d1.content,"mine\n\ntheirs");assert.equal(st.journal.d2.content,"kept");});
