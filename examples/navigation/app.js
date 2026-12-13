const $=s=>document.querySelector(s), app=$('#app'), nav=$('#nav'), dialog=$('dialog'),
  main=$('main'), detail=$('aside'), lines=$('#lines');
const paths={
 Projects:'M3 5h7l2 2h9v13H3Z',Reports:'M4 20V10h5v10M9 20V4h6v16M15 20v-7h5v7M2 20h20',
 Activity:'M4 18h16l-2-4V9a6 6 0 0 0-12 0v5zM10 21h4',
 Settings:'M3 7h5m4 0h9M3 17h10m4 0h4M8 4h4v6H8zM13 14h4v6h-4z',
 More:'M4 12h1m6 0h1m6 0h1',Search:'M17 10a7 7 0 1 1-14 0 7 7 0 1 1 14 0M15 15l6 6',
 Sidebar:'M3 4h18v16H3zM9 4v16',Grid:'M3 3h18v18H3zM9 3v18m6-18v18M3 9h18M3 15h18',
 Close:'M5 5l14 14M5 19L19 5',Next:'M9 6l6 6-6 6',Back:'M10 6l-6 6 6 6M4 12h16'
};
const icon=k=>'<svg aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="'+(k==='More'?3:1.7)+'" stroke-linecap="round" stroke-linejoin="round"><path d="'+paths[k]+'"/></svg>';
const projects=[['Research library',12,'Today'],['Mobile checkout',8,'Yesterday'],['Account setup',6,'Dec 9'],['Pricing page',4,'Dec 6'],['Search experience',3,'Dec 3'],['Team onboarding',2,'Nov 30']];
const routes=['Projects','Reports','Activity','Settings'], sections=['Profile','Workspace','Appearance'];
let collapsed=false, selection=null, route='', grid=false, layout;
try{collapsed=localStorage.voisCollapsed==='true'}catch{}
function dest(name, active) {
  const child = active && name === 'Settings' && sections.includes(location.hash.slice(1));
  const state = child ? 'class="current"' : active ? 'aria-current="page"' : '';
  return '<a href="#'+name+'" aria-label="'+name+'" '+state+'>'+icon(name)+'<span>'+name+'</span></a>';
}
const tool=(key,name)=>'<button data-do="'+key+'">'+name+'</button>';
function drawNav(){
 const bottom=layout.nav==='bottom';
 const focused=nav.contains(document.activeElement)?document.activeElement.textContent:null;
 const keepFocus=document.activeElement;
 nav.innerHTML=bottom?routes.slice(0,3).map(n=>dest(n,n===route)).join('')+
 '<button data-do="more" aria-haspopup="dialog" class="'+(route==='Settings'?'current':'')+'">'+icon('More')+'<span>More</span></button>':
 '<button class="brand" aria-label="Vois workspace" data-do="more"><b class="logo">V</b><span>Vois</span></button>'+
 routes.map(n=>dest(n,n===route)).join('')+
 '<button class="end" aria-label="Layout grid" data-do="grid" aria-pressed="'+grid+'">'+icon('Grid')+'<span>Layout grid</span></button>';
 if(focused)(Array.from(nav.children).find(n=>n.textContent===focused)||nav.lastElementChild).focus();
 $('#account').hidden=bottom;
 const toggle=$('#collapse');
 toggle.hidden=app.clientWidth<tokens.grid.classes[3].min||(!collapsed&&layout.nav==='rail')||
  (collapsed&&appLayout(tokens,app.clientWidth,{inspector:selection!==null}).nav==='rail');
 if(keepFocus.hidden && [toggle,$('#account')].includes(keepFocus))$('#search').focus();
 toggle.innerHTML=icon('Sidebar');
 const toggleName=collapsed?'Expand sidebar':'Collapse sidebar';
 toggle.title=toggleName;toggle.setAttribute('aria-label',toggleName);
}
function resize(force=false, openingInspector=false){
 const prior=layout, width=app.clientWidth;
 app.dataset.route=route;
 layout=appLayout(tokens,width,{collapsed,inspector:selection!==null,fill:route!=='Settings'});
 app.dataset.nav=layout.nav;app.dataset.panel=layout.inspector;
 const g=layout.grid;
 for(const [key,n] of Object.entries({'inner':g.inner,'nav-w':layout.navWidth,'grid-margin':g.margin,'grid-gutter':g.gutter,'panel-w':layout.inspectorWidth}))
   app.style.setProperty('--'+key,n+'px');
 app.style.setProperty('--cols',g.cols);
 lines.hidden=!grid;
 lines.innerHTML='<i></i>'.repeat(g.cols)+'<output>'+layout.region+' px · '+g.id+' · '+g.cols+' columns · '+g.margin.toFixed(1)+' / '+g.gutter.toFixed(1)+'</output>';
 if(force||prior?.nav!==layout.nav||prior?.inspector!==layout.inspector||collapsed)drawNav();
 nav.inert=$('#region').inert=layout.inspector==='full';
 document.querySelector('.skip').hidden=layout.inspector==='full';
 layoutSettings();
 if (!openingInspector) reconcileFocus();
}
function settingsPage(key) {
  const section = sections.includes(key) ? key : sections[0];
  const dark = document.documentElement.dataset.theme === 'dark';
  const content = {
    Profile: '<span>Display name</span><strong>Alex Morgan</strong>',
    Workspace: '<span>Vois</span><span class="muted">6 projects</span>',
    Appearance: '<span>Color mode</span>' +
      tool('theme', dark ? 'Switch to light mode' : 'Switch to dark mode')
  };
  const links = sections.map(name =>
    '<a href="#' + name + '">' + name + '<span hidden>' + icon('Next') + '</span></a>'
  ).join('');
  const options = sections.map(name =>
    '<option' + (name === section ? ' selected' : '') + '>' + name + '</option>'
  ).join('');
  return '<div class="settings" data-section="' + section + '">' +
    '<nav aria-label="Settings">' + links + '</nav>' +
    '<select aria-label="Settings section" hidden>' + options + '</select>' +
    '<a class="parent" href="#Settings" hidden>' + icon('Back') + 'Settings</a>' +
    '<section aria-label="' + section + '"><h2>' + section + '</h2>' +
    '<div class="setting">' + content[section] + '</div></section></div>';
}

function layoutSettings() {
  const page = main.querySelector('.settings');
  if (!page) return;
  const links = page.querySelector('nav');
  const picker = page.querySelector('select');
  const parent = page.querySelector('.parent');
  const section = page.querySelector('section');
  const phone = layout.nav === 'bottom';
  $('h1').textContent = phone && location.hash !== '#Settings' ? page.dataset.section : 'Settings';
  const list = phone && location.hash === '#Settings';
  const focus = document.activeElement;
  const style = getComputedStyle(page);
  const pinnedWidth = parseFloat(style.getPropertyValue('--region-subnav')) +
    layout.grid.gutter + tokens.panel.paneMin;
  const canPin = navFor(tokens, app.clientWidth, 'app') === tokens.nav.sidebar &&
    page.clientWidth >= pinnedWidth;

  page.dataset.mode = phone ? (list ? 'list' : 'detail') : (canPin ? 'pinned' : 'tabs');
  links.hidden = phone && !list;
  parent.hidden = !phone || list;
  section.hidden = list;
  section.querySelector('h2').hidden = phone;
  picker.hidden = true;
  for (const link of links.children) {
    link.querySelector('span').hidden = !list;
    if (!phone && link.hash === '#' + page.dataset.section) link.setAttribute('aria-current','page');
    else link.removeAttribute('aria-current');
  }
  if (page.dataset.mode === 'tabs' && links.scrollWidth > links.clientWidth) {
    page.dataset.mode = 'picker';
    links.hidden = true;
    picker.hidden = false;
  }
  if (page.contains(focus) && focus.closest('[hidden]')) {
    (list ? links.firstElementChild : !picker.hidden ? picker :
      !parent.hidden ? parent : links.querySelector('[aria-current]')).focus();
  }
}

main.addEventListener('change', event => {
  if (event.target.matches('.settings select')) location.hash = event.target.value;
});

// A docked overlay remains non-modal. Reveal any keyboard target it fully covers.
function coveredByInspector(target) {
  if (layout?.inspector !== 'overlay' || !app.contains(target) || detail.contains(target))
    return false;
  const box = target.getBoundingClientRect();
  const panel = detail.getBoundingClientRect();
  return box.width > 0 && box.left >= panel.left && box.right <= panel.right;
}

function reconcileFocus() {
  if (dialog.open) return;
  const current = document.activeElement;
  if (layout.inspector === 'full') {
    if (!detail.contains(current)) detail.querySelector('button').focus();
  } else if (coveredByInspector(current)) {
    inspect(null, false);
  } else if (current === $('#account') && !current.getClientRects().length) {
    $('#search').focus();
  }
}

document.addEventListener('focusin', event => {
  if (!dialog.open && coveredByInspector(event.target)) inspect(null, false);
});
dialog.addEventListener('close', () => {
  if (dialog.open) return;
  // The original opener may have been removed, hidden or made inert during resize.
  if (document.activeElement === document.body && layout.inspector !== 'full')
    $('#search').focus();
  reconcileFocus();
});

function inspect(index,restore=true){
 selection=index;
 detail.hidden=index===null;
 document.querySelectorAll('[data-project]').forEach(n=>n.setAttribute('aria-expanded',String(+n.dataset.project===index)));
 const old=detail.dataset.origin;
 if(index!==null){
  const [name,count,date]=projects[index];
  detail.dataset.origin=index;
  detail.innerHTML='<div class="line"><h3>Project details</h3>'+closeButton+'</div><h2>'+name+'</h2><p>'+count+' studies</p><p class="muted">Updated '+date.toLowerCase()+'</p><a href="#Reports">View reports '+icon('Next')+'</a>';
 }
 resize(true, index!==null);
 if(index!==null)detail.querySelector('button').focus();
 else if(restore)main.querySelector('[data-project="'+old+'"]')?.focus();
}
const closeButton='<button data-do="close" aria-label="Close">'+icon('Close')+'</button>';
function render(){
 dialog.close();
 selection=null;
 detail.hidden=true;
 const key=location.hash.slice(1);
 route=sections.includes(key)?'Settings':routes.includes(key)?key:'Projects';
 const title=sections.includes(key)?key:route;
 $('h1').textContent=title;document.title=(sections.includes(key)?title+' · Settings':title)+' · Vois';
 let body='';
 if(route==='Settings'){
  body=settingsPage(key);
 }else{
  body='<div class="line"><h2>'+({Projects:'All projects',Reports:'Studies by project',Activity:'Recent updates'})[route]+'</h2><small>6 projects</small></div>';
  projects.forEach(([name,count,date],i)=>{
    const initials=name.split(' ').map(s=>s[0]).join('').toUpperCase();
    body+='<button class="row" data-project="'+i+'" aria-controls="inspector" aria-expanded="false"><span class="monogram">'+initials+'</span><span class="grow"><strong>'+name+'</strong><small>'+(route==='Activity'?'Updated '+date:count+' studies')+'</small></span>'+
      (route==='Reports'?'<meter min="0" max="12" value="'+count+'"></meter>':route==='Projects'?'<time>'+date+'</time>':'')+icon('Next')+'</button>';
  });
 }
 main.innerHTML=body;main.scrollTop=0;resize(true);
}
function popup(search){
 dialog.innerHTML='<div class="line"><h2 id="title">'+(search?'Search workspace':'Vois workspace')+'</h2>'+closeButton+'</div>'+
  (search?'<input type="search" aria-label="Search workspace" placeholder="Find a project or page" autofocus>':'')+
  '<div id="results"></div>';
 function results(q){
  const links=routes.filter(n=>n.toLowerCase().includes(q)).map(n=>'<a class="row" href="#'+n+'">'+icon(n)+n+'</a>');
  if(search)projects.forEach(([name],i)=>{if(name.toLowerCase().includes(q))links.push('<button class="row" data-open="'+i+'">'+icon('Projects')+name+'</button>')});
  else links.push('<a class="row" href="#Profile">Alex Morgan · Profile</a>',tool('theme','Switch color mode'),tool('grid',grid?'Hide layout grid':'Show layout grid'));
  $('#results').innerHTML=links.join('')||'<p>No matches</p>';
 }
 results('');dialog.showModal();
 if(search)$('input').oninput=e=>results(e.target.value.trim().toLowerCase());
}
$('#collapse').onclick=()=>{collapsed=!collapsed;try{localStorage.voisCollapsed=collapsed}catch{}resize(true)};
$('#search').innerHTML=icon('Search')+'<span>Search workspace</span>';$('#search').setAttribute('aria-label','Search workspace');
$('#search').onclick=()=>popup(true);$('#account').onclick=()=>popup(false);
document.addEventListener('click',e=>{
 const el=e.target.closest('a,button');if(!el)return;
 const {do:key,project,open}=el.dataset;
 if(el.tagName==='A'&&dialog.open)dialog.close();
 if(el.tagName==='A'&&el.hash===location.hash&&selection!==null)inspect(null);
 if(project!==undefined)inspect(+project);
 if(open!==undefined){dialog.close();if(location.hash!=='#Projects')history.pushState(null,'','#Projects');render();inspect(+open)}
 if(key==='close')dialog.open?dialog.close():inspect(null);
 if(key==='more')popup(false);
 if(key==='grid'){grid=!grid;dialog.close();resize(true)}
 if(key==='theme'){
   const root=document.documentElement;
   const dark=root.dataset.theme!=='dark';
   root.dataset.theme=dark?'dark':'light';
   const mode=main.querySelector('[data-do="theme"]');
   if(mode){
     mode.textContent=dark?'Switch to light mode':'Switch to dark mode';
   }
   dialog.close();
 }
});
document.addEventListener('keydown',e=>{
 if(dialog.open)return;
 if(e.key==='Escape'&&selection!==null)inspect(null);
 if((e.ctrlKey||e.metaKey)&&e.key==='k'&&layout.inspector!=='full'){e.preventDefault();popup(true)}
});
$('.skip').addEventListener('click', event => {
  event.preventDefault();
  main.focus();
});
// Moving between sections of the same page keeps focus on the control the person used, so arrowing
// through the picker or tabbing along the links is not interrupted. Any other route change, or a
// control that is no longer shown (the phone list drills into a section), goes to the heading.
window.addEventListener('hashchange',()=>{
 const was=document.activeElement;
 const kept=main.contains(was)&&was.closest('.settings')&&(was.matches('select')?'.settings select':
  was.matches('nav a')?'.settings nav a[href="'+was.getAttribute('href')+'"]':null);
 render();
 const target=kept&&main.querySelector(kept);
 (target&&target.getClientRects().length?target:$('h1')).focus();
});
// A classic scrollbar narrows #main without narrowing the region. Publish its width so the Settings
// track and the guide agree. The observer also fires when the scrollbar appears or goes away.
new ResizeObserver(()=>{
 const bar=main.offsetWidth-main.clientWidth;
 if(app.style.getPropertyValue('--scrollbar')!==bar+'px')app.style.setProperty('--scrollbar',bar+'px');
}).observe(main);
window.addEventListener('resize',()=>resize());
render();
