import test from "node:test";
import assert from "node:assert/strict";
import {readFileSync} from "node:fs";
import {appLayout} from "./app-layout.mjs";
import {frame} from "./grid-logic.mjs";
const t=JSON.parse(readFileSync(new URL("./grid-fixture.json", import.meta.url))).tokens;
test("default Vois breakpoint transitions, using the remaining track",()=>{
  for(const [width,open,nav,mode,region,id,cols] of [
    [360,true,"bottom","full",360,"narrow",4],
    [600,false,"bottom","closed",600,"sm",8],
    [767,true,"bottom","full",767,"sm",8],
    [768,true,"rail","overlay",688,"sm",8],
    [879,true,"rail","overlay",799,"md",8],
    [880,true,"rail","push",480,"narrow",4],
    [1024,false,"sidebar","closed",784,"md",8],
    [1039,true,"rail","push",639,"sm",8],
    [1040,true,"sidebar","push",480,"narrow",4],
    [1440,true,"sidebar","push",880,"md",8],
    [1440,false,"sidebar","closed",1200,"lg",12]
  ]){
    const a=appLayout(t,width,{inspector:open});
    assert.deepEqual([a.nav,a.inspector,a.region,a.grid.id,a.grid.cols],[nav,mode,region,id,cols]);
  }
});
test("grid tracks, bounds and nav preference survive panel resize",()=>{
  for(let w=320;w<=1920;w++)for(const panelWidth of [240,320,450])for(const collapsed of [true,false]){
    const a=appLayout(t,w,{inspector:true,panelWidth,collapsed});
    assert.equal(a.region+a.navWidth+(a.inspector==="push"?a.inspectorWidth:0),w);
    assert.deepEqual(a.grid,frame(t,a.region));
    if(a.inspector==="push")assert.ok(a.region>=t.panel.mainMin);
    if(collapsed)assert.notEqual(a.nav,"sidebar");
  }
  assert.equal(appLayout(t,1920).grid.inner,t.grid.contentMax);
  assert.ok(appLayout(t,1920,{fill:true}).grid.inner>t.grid.contentMax);
});
test("panel width must be a finite number",()=>{
  for(const bad of [NaN,Infinity,-Infinity])
    assert.throws(()=>appLayout(t,1440,{inspector:true,panelWidth:bad}),TypeError);
});
test("panel width clamps to the token bounds",()=>{
  const lo=appLayout(t,1440,{inspector:true,panelWidth:1});
  const hi=appLayout(t,1440,{inspector:true,panelWidth:99999});
  assert.equal(lo.inspector,"push");
  assert.equal(lo.inspectorWidth,t.panel.pushMin);
  assert.equal(hi.inspectorWidth,t.panel.pushMax);
  assert.equal(lo.region+lo.navWidth+lo.inspectorWidth,1440);
});
test("inspector width: zero closed, overlay at the overlay tier, full width on a phone",()=>{
  assert.equal(appLayout(t,1440).inspectorWidth,0);
  const tablet=appLayout(t,768,{inspector:true});
  assert.equal(tablet.inspector,"overlay");
  assert.ok(tablet.inspectorWidth>0&&tablet.inspectorWidth<=768);
  const phone=appLayout(t,360,{inspector:true});
  assert.equal(phone.inspector,"full");
  assert.equal(phone.inspectorWidth,360);
});
test("nav width is 0 on bottom nav, even when collapsed, and the rail when collapsed",()=>{
  for(const collapsed of [false,true]){
    const phone=appLayout(t,360,{collapsed});
    assert.equal(phone.nav,"bottom");
    assert.equal(phone.navWidth,0);
    assert.equal(phone.region,360);
  }
  const wide=appLayout(t,1440,{collapsed:true});
  assert.equal(wide.nav,"rail");
  assert.equal(wide.navWidth,t.nav.rail);
  assert.equal(appLayout(t,1440).navWidth,t.nav.sidebar);
});
test("fill lets the grid use the whole region on every width",()=>{
  for(const w of [360,768,1024,1440,1920]){
    const fixed=appLayout(t,w);
    const filled=appLayout(t,w,{fill:true});
    assert.equal(filled.region,fixed.region);
    assert.ok(filled.grid.inner>=fixed.grid.inner);
  }
});
