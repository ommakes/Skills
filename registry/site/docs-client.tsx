import * as React from "react"
import { createRoot } from "react-dom/client"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Switch } from "@/components/ui/switch"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { InspectorRow, InspectorLabel, InspectorSection, InspectorSectionTrigger, InspectorSectionContent } from "@/components/ui/inspector"
import { Card, CardHeader, CardTitle, CardDescription, CardContent, CardFooter, CardLink } from "@/components/ui/card"
import { SegmentedControl, SegmentedControlItem } from "@/components/ui/segmented-control"

const $ = <T extends HTMLElement = HTMLElement>(q: string, parent: ParentNode = document) => parent.querySelector<T>(q)
const $$ = <T extends HTMLElement = HTMLElement>(q: string, parent: ParentNode = document) => Array.from(parent.querySelectorAll<T>(q))
let mode: "light" | "dark" = "light"
let selected: HTMLElement | null = null
let copied: ReturnType<typeof setTimeout> | undefined
const say = (message: string) => {
  let status = $<HTMLElement>("[data-docs-status]")
  if (!status) {
    status = document.createElement("div"); status.dataset.docsStatus = ""; status.setAttribute("role", "status")
    status.className = "docs-status"; document.body.append(status)
  }
  status.textContent = message; status.hidden = false
  clearTimeout(copied); copied = setTimeout(() => { status!.hidden = true }, 2500)
}
async function copy(value: string) {
  try { await navigator.clipboard.writeText(value); say("Copied") }
  catch { say("Could not copy. Select and copy the text manually.") }
}
function inspect(el: HTMLElement) {
  selected = el
  const name = $("[data-inspector-name]"), value = $("[data-inspector-value]"), chain = $("[data-inspector-chain]")
  if (!name || !value || !chain) return
  name.textContent = el.dataset.token ?? ""
  value.textContent = (el.dataset[mode] ?? "") + (" · authored: " + (el.dataset[mode + "Authored"] ?? ""))
  chain.textContent = el.dataset[mode + "Chain"] ?? ""
  const swatch = $("[data-inspector-swatch]")
  if (swatch) { const color = el.dataset[mode] ?? ""; swatch.hidden = !CSS.supports("color",color); swatch.style.setProperty("--swatch",color) }
  $$<HTMLButtonElement>("[data-inspector-copy], [data-inspector-value-copy]").forEach(b => b.disabled = false)
  $$("[data-token]").forEach(t => { if (t === el) t.setAttribute("aria-pressed","true"); else t.removeAttribute("aria-pressed") })
}
function setMode(next: "light" | "dark") {
  mode = next
  $$("[data-token-mode]").forEach(el => el.setAttribute("aria-pressed", String(el.dataset.tokenMode === next)))
  $$("[data-mode-value], [data-mode-chain]").forEach(el => { el.textContent = el.dataset[next] ?? "" })
  $$("[data-color-preview], .docs-swatch").forEach(el => {
    el.style.setProperty("--swatch", el.dataset[next] ?? "")
    if (el.dataset.token) el.setAttribute("aria-label", el.dataset.token + ", " + el.dataset[next])
  })
  $$("[data-shadow-preview]").forEach(el => { el.style.boxShadow = el.dataset[next] ?? "" })
  if (selected) inspect(selected)
  updateBase()
}
type Token = { name: string; authored: string; darkAuthored: string; light: string; dark: string }
let tokenPromise: Promise<Token[]> | null = null
function getTokens() {
  return tokenPromise ??= fetch("/docs-tokens.json").then(r => { if(!r.ok) throw new Error("Tokens unavailable"); return r.json() })
}
const baseSelects = () => $$<HTMLSelectElement>("[data-base-assignment]")
async function updateBase() {
  const box = $("[data-base-preview]"); if (!box) return
  try {
    const tokens = await getTokens()
    // A local scope with the registry defaults, not the website overrides.
    for (const t of tokens) box.style.setProperty(t.name, mode === "light" ? t.authored : t.darkAuthored)
    for (const select of baseSelects()) if (select.value && select.dataset.baseAssignment) box.style.setProperty(select.dataset.baseAssignment, "var(" + select.value + ")")
  } catch { say("Theme preview tokens could not be loaded.") }
}
$$<HTMLButtonElement>("[data-site-theme]").forEach(b => b.onclick = () => {
  document.documentElement.classList.toggle("dark")
  try { localStorage.setItem("vois-docs-theme", document.documentElement.classList.contains("dark") ? "dark" : "light") } catch {}
})
$$<HTMLButtonElement>("[data-copy]").forEach(b => b.onclick = () => copy(b.dataset.copy ?? ""))
$$<HTMLButtonElement>("[data-token]").forEach(b => b.onclick = () => inspect(b))
$<HTMLButtonElement>("[data-inspector-copy]")?.addEventListener("click", () => { if (selected) copy(selected.dataset.token ?? "") })
$<HTMLButtonElement>("[data-inspector-value-copy]")?.addEventListener("click", () => { if (selected) copy(selected.dataset[mode] ?? "") })
$$("[data-token-mode]").forEach(el => el.onclick = () => setMode(el.dataset.tokenMode === "dark" ? "dark" : "light"))
function showLayer(layer: string) {
  $$("[data-layer]").forEach(x => x.setAttribute("aria-pressed",String(x.dataset.layer === layer)))
  $$("[data-layer-panel]").forEach(x => x.hidden = x.dataset.layerPanel !== layer)
}
$$("[data-layer]").forEach(el => el.onclick = () => showLayer(el.dataset.layer!))
const initialLayer = new URLSearchParams(location.search).get("layer")
if(initialLayer && ["Global","Base","System","Component"].includes(initialLayer)) showLayer(initialLayer)

const navDialog = $<HTMLDialogElement>("#docs-nav-dialog")
const navOpen = $<HTMLButtonElement>("[data-nav-open]")
if(navDialog && navOpen) {
  navOpen.addEventListener("click", () => {
    navDialog.showModal()
    navOpen.setAttribute("aria-expanded","true")
    document.documentElement.classList.add("docs-menu-open")
    $<HTMLButtonElement>("[data-nav-close]",navDialog)?.focus()
  })
  $<HTMLButtonElement>("[data-nav-close]",navDialog)?.addEventListener("click",()=>navDialog.close())
  navDialog.addEventListener("close",()=>{
    navOpen.setAttribute("aria-expanded","false")
    document.documentElement.classList.remove("docs-menu-open")
    if(navOpen.getClientRects().length) navOpen.focus()
  })
  navDialog.addEventListener("click",e=>{if(e.target===navDialog)navDialog.close()})
  $$("a[href]",navDialog).forEach(a=>a.addEventListener("click",()=>navDialog.close()))
  matchMedia("(min-width: 900px)").addEventListener("change",e=>{if(e.matches && navDialog.open)navDialog.close()})
}
$("[data-alpha]")?.addEventListener("click", e => {
  const button = e.currentTarget as HTMLButtonElement, alpha = button.getAttribute("aria-pressed") !== "true"
  button.setAttribute("aria-pressed",String(alpha)); button.textContent = alpha ? "Show solid scale" : "Show alpha scale"
  $$("[data-palette]").forEach(x => x.hidden = x.dataset.palette !== (alpha ? "alpha" : "solid"))
})
$$<HTMLInputElement>("[data-token-search]").forEach(el => el.oninput = () => {
  const panel = el.closest("[data-layer-panel]"); if (!panel) return
  $$("[data-token-row]",panel).forEach(row => row.hidden = !row.dataset.tokenRow!.includes(el.value.trim().toLowerCase()))
})
baseSelects().forEach(el => el.onchange = updateBase)
$("[data-base-reset]")?.addEventListener("click", () => { baseSelects().forEach(el => el.value = ""); updateBase() })
updateBase()
$$<HTMLInputElement>("[data-nav-filter]").forEach(el => el.oninput = () => {
  const nav = el.closest("nav"); if (nav) $$("[data-name]",nav).forEach(x => x.hidden = !x.dataset.name!.includes(el.value.trim().toLowerCase()))
})
const catalog = $("[data-catalog]"), search = $<HTMLInputElement>("[data-catalog-search]"), kind = $<HTMLSelectElement>("[data-catalog-kind]")
function filterCatalog() {
  if (!catalog || !search || !kind) return
  let count = 0
  $$("[data-kind]",catalog).forEach(x => {
    const visible = (kind.value === "all" || kind.value === x.dataset.kind) && x.dataset.search!.includes(search.value.trim().toLowerCase())
    x.hidden = !visible; if (visible) count++
  })
  const status = $("[data-catalog-count]"); if (status) status.textContent = count + (count === 1 ? " item" : " items")
  const empty = $("[data-catalog-empty]"); if (empty) empty.hidden = count !== 0
}
if(search) search.oninput = filterCatalog
if(kind) kind.onchange = filterCatalog
filterCatalog()
$("[data-catalog-view]")?.addEventListener("click", e => {
  const b = e.currentTarget as HTMLButtonElement, list = b.getAttribute("aria-pressed") !== "true"
  b.setAttribute("aria-pressed",String(list)); b.textContent = list ? "Grid view" : "List view"; catalog?.classList.toggle("docs-list",list)
})
$$("[data-motion]").forEach(b => b.onclick = () => b.parentElement?.querySelector(".docs-motion-dot")?.classList.toggle("docs-motion-run"))

const icon = <svg viewBox="0 0 24 24" aria-hidden="true" fill="none" stroke="currentColor" strokeWidth="2"><path d="M12 5v14M5 12h14"/></svg>
type Props = { label: string; variant: string; size: string; disabled: boolean; loading: boolean; leading: boolean; trailing: boolean; linked: boolean; description: boolean; footer: boolean; readOnly: boolean; invalid: boolean; prefill: boolean; count: string; selected: string; value: string }
const defaults = (id: string): Props => ({label:id === "card" ? "Project details" : id === "input" ? "Email address" : "Continue",variant:"default",size:"default",disabled:false,loading:false,leading:false,trailing:false,linked:true,description:true,footer:false,readOnly:false,invalid:false,prefill:false,count:"3",selected:"Week",value:""})
const number = (n: number) => Math.round(n*10)/10
function Playground({ id }: { id: string }) {
  const [p,setP] = React.useState(defaults(id))
  const [theme,setTheme] = React.useState<"light"|"dark">("light")
  const [measure,setMeasure] = React.useState(true)
  const [tokenData,setTokenData] = React.useState<Token[]>([])
  const [error,setError] = React.useState(false)
  const [status,setStatus] = React.useState("")
  const [box,setBox] = React.useState({width:0,height:0,padding:"",radius:"",gap:"",ring:"",offset:""})
  const sample = React.useRef<HTMLDivElement>(null)
  React.useEffect(() => { let alive=true;getTokens().then(t=>{if(alive)setTokenData(t)},()=>{if(alive)setError(true)});return()=>{alive=false} }, [])
  const change = <K extends keyof Props>(key: K, value: Props[K]) => setP(prev => ({...prev,[key]:value}))
  const boole = (key: keyof Props, title: string) => <InspectorRow><InspectorLabel htmlFor={"pg-" + key}>{title}</InspectorLabel><Switch id={"pg-" + key} size="compact" checked={Boolean(p[key])} onCheckedChange={v=>change(key,v as never)}/></InspectorRow>
  const choose = (key: keyof Props, title: string, options: string[]) => <InspectorRow><InspectorLabel htmlFor={"pg-" + key}>{title}</InspectorLabel><Select value={options.includes(String(p[key]))?String(p[key]):options[0]} onValueChange={v => {if(key==="count"){setP(prev=>{const next=["Day","Week","Month","Year"].slice(0,Number(v));return {...prev,count:v,selected:next.includes(prev.selected)?prev.selected:next[0]}})}else change(key,v as never)}}><SelectTrigger id={"pg-" + key} size="compact"><SelectValue/></SelectTrigger><SelectContent>{options.map(v=><SelectItem key={v} value={v}>{v}</SelectItem>)}</SelectContent></Select></InspectorRow>
  const text = (key: "label"|"value", title: string) => <InspectorRow stacked><InspectorLabel htmlFor={"pg-" + key}>{title}</InspectorLabel><Input size="compact" id={"pg-" + key} value={p[key]} onChange={e=>change(key,e.target.value)}/></InspectorRow>
  const segments = ["Day","Week","Month","Year"].slice(0,Number(p.count))
  const selectedSegment = segments.includes(p.selected) ? p.selected : segments[0]
  const read = React.useCallback(() => {
    const el = sample.current?.firstElementChild as HTMLElement | null; if(!el)return
    const r = el.getBoundingClientRect(), s = getComputedStyle(el)
    const next = { width:number(r.width),height:number(r.height),padding:s.padding,radius:s.borderRadius,gap:s.gap,ring:s.outlineWidth,offset:s.outlineOffset }
    setBox(old => JSON.stringify(old)===JSON.stringify(next)?old:next)
  },[])
  React.useLayoutEffect(() => { read(); const el=sample.current?.firstElementChild; if(!el)return; const o=new ResizeObserver(read);o.observe(el);return()=>o.disconnect() },[p,theme,tokenData,read])
  const propsStr = (keys: string[]) => keys.filter(k=>p[k as keyof Props]===true).map(k=>" "+k).join("")
  let preview: React.ReactNode, controls: React.ReactNode, code: string, tokenNames: string[]
  if(id==="button"){
    preview=<Button variant={p.variant as React.ComponentProps<typeof Button>["variant"]} size={p.size as "sm"|"default"|"lg"} disabled={p.disabled} loading={p.loading} leadingIcon={p.leading?icon:undefined} trailingIcon={p.trailing?icon:undefined} onClick={()=>setStatus("Action activated")}>{p.label || "Continue"}</Button>
    controls=<>{choose("variant","Variant",["default","secondary","outline","ghost","destructive","destructive-soft","link","auxiliary","soft","glass"])}{choose("size","Size",["sm","default","lg"])}{text("label","Label")}{boole("leading","Leading icon")}{boole("trailing","Trailing icon")}{boole("loading","Loading")}{boole("disabled","Disabled")}</>
    code='<Button variant='+JSON.stringify(p.variant)+' size='+JSON.stringify(p.size)+propsStr(["loading","disabled"])+(p.leading?' leadingIcon={<PlusIcon />}':'')+(p.trailing?' trailingIcon={<PlusIcon />}':'')+'>{'+JSON.stringify(p.label || "Continue")+'}</Button>'
    tokenNames=[p.size==="sm"?"--size-action-medium":p.size==="lg"?"--size-action-x-large":"--size-action-large","--space-padding-x-small","--shape-button-base","--focus-ring-width","--focus-ring-offset","--hit-area-min"]
  }else if(id==="card"){
    preview=<Card className="max-w-full w-[18rem]" disabled={p.disabled}><CardHeader><CardTitle>{p.linked?<CardLink href="#playground" onClick={e=>{e.preventDefault();setStatus("Card link activated")}}>{p.label || "Project details"}</CardLink>:p.label||"Project details"}</CardTitle>{p.description&&<CardDescription>Manage your project and team.</CardDescription>}</CardHeader><CardContent>Collaborate with your team and keep work in sync.</CardContent>{p.footer&&<CardFooter>View project</CardFooter>}</Card>
    controls=<>{text("label","Title")}{boole("linked","CardLink")}{boole("description","Description")}{boole("footer","Footer")}{boole("disabled","Disabled")}</>
    code='<Card'+propsStr(["disabled"])+'>\n  <CardHeader>\n    <CardTitle>'+(p.linked?'<CardLink href="/project">{'+JSON.stringify(p.label)+'}</CardLink>':'{'+JSON.stringify(p.label)+'}')+'</CardTitle>\n'+(p.description?'    <CardDescription>Manage your project and team.</CardDescription>\n':'')+'  </CardHeader>\n  <CardContent>Collaborate with your team.</CardContent>\n'+(p.footer?'  <CardFooter>View project</CardFooter>\n':'')+'</Card>'
    tokenNames=["--space-padding-medium","--space-padding-2x-small","--shape-rounded","--shadow-base",p.linked?"--border-default":"--border-pretty"]
  }else if(id==="input"){
    preview=<Input className="w-[16rem] max-w-full" aria-label={p.label||"Email address"} type="email" placeholder="name@example.com" size={p.size as "default"|"native"|"compact"} value={p.value} onChange={e=>change("value",e.target.value)} readOnly={p.readOnly} disabled={p.disabled} prefill={p.prefill} aria-invalid={p.invalid}/>
    controls=<>{choose("size","Size",["default","native","compact"])}{text("label","Accessible label")}{text("value","Value")}{boole("disabled","Disabled")}{boole("readOnly","Read only")}{boole("prefill","Prefill")}{boole("invalid","Invalid")}</>
    code='<Input aria-label='+JSON.stringify(p.label||"Email address")+' type="email" size='+JSON.stringify(p.size)+' defaultValue='+JSON.stringify(p.value)+propsStr(["disabled","readOnly","prefill"])+(p.invalid?' aria-invalid="true"':'')+' />'
    tokenNames=[p.size==="native"?"--size-field-native":p.size==="compact"?"--size-field-compact":"--size-field-web","--space-padding-small","--radius-input","--input-border","--focus-ring-width","--focus-ring-offset"]
  }else{
    preview=<SegmentedControl aria-label="Date range" value={selectedSegment} onValueChange={value=>change("selected",value)}>{segments.map(s=><SegmentedControlItem key={s} value={s} disabled={p.disabled}>{s}</SegmentedControlItem>)}</SegmentedControl>
    controls=<>{choose("count","Segments",["2","3","4"])}{choose("selected","Selection",segments)}{boole("disabled","Disabled")}</>
    code='<SegmentedControl aria-label="Date range" defaultValue='+JSON.stringify(selectedSegment)+'>\n'+segments.map(s=>'  <SegmentedControlItem value='+JSON.stringify(s)+propsStr(["disabled"])+'>'+s+'</SegmentedControlItem>').join('\n')+'\n</SegmentedControl>'
    tokenNames=["--size-32","--size-28","--space-padding-small","--shape-subtle","--shadow-base","--segment-active","--segment-inactive"]
  }
  const themeStyles=Object.fromEntries(tokenData.map(t=>[t.name,theme==="dark"?t.darkAuthored:t.authored])) as React.CSSProperties
  if(error)return <p role="alert">The token preview is unavailable. The examples below still use the registry harness.</p>
  return <div className="docs-workbench">
    <div className="docs-workbench-main"><div className="docs-toolbar docs-workbench-toolbar"><div className="docs-tabs" role="group" aria-label="Preview theme"><button className="docs-tab" aria-pressed={theme==="light"} onClick={()=>setTheme("light")}>Light</button><button className="docs-tab" aria-pressed={theme==="dark"} onClick={()=>setTheme("dark")}>Dark</button></div><label className="flex items-center gap-2">Measurements <Switch checked={measure} onCheckedChange={setMeasure} size="compact"/></label></div>
      <div className={"docs-preview site-dots "+(theme==="dark"?"dark":"")} style={{...themeStyles,backgroundColor:"var(--bg-subtle)",color:"var(--text-primary)"}}>
        {tokenData.length>0?<div className={"docs-sample "+(measure?"docs-measured":"")} ref={sample} onFocus={read} onBlur={read} onPointerEnter={read} onPointerLeave={read}>{preview}{measure&&<><span className="docs-measure-width">{box.width}px</span><span className="docs-measure-height">{box.height}px</span></>}</div>:<p role="status">Loading preview…</p>}
      </div>
      <div className="docs-toolbar docs-workbench-toolbar"><p className="text-sm text-[color:var(--text-secondary)]" role="status">{status||"Use Tab, hover or press to see native interaction states."}</p><Button size="sm" variant="outline" onClick={()=>copy(code)}>Copy JSX</Button></div>
    </div>
    <div className="docs-inspector"><div className="flex items-center justify-between gap-2"><h3 className="font-semibold">Properties</h3><Button variant="ghost" size="sm" onClick={()=>{setP(defaults(id));setTheme("light");setStatus("")}}>Reset</Button></div><InspectorSection><InspectorSectionTrigger>Configure</InspectorSectionTrigger><InspectorSectionContent>{controls}</InspectorSectionContent></InspectorSection></div>
    <div className="docs-workbench-values"><h3 className="font-semibold">Measured values</h3><div className="docs-table-wrap" tabIndex={0} role="region" aria-label="Scrollable measurement table"><table className="docs-table"><tbody>{[["Visible bounds",box.width+" × "+box.height+" px"],["Padding",box.padding],["Corner radius",box.radius],["Gap",box.gap],["Outline width / offset",box.ring+" / "+box.offset]].map(([label,value])=><tr key={label}><th>{label}</th><td className="font-mono">{value}</td></tr>)}</tbody></table></div><h3 className="font-semibold">Related authored tokens</h3><div className="docs-table-wrap" tabIndex={0} role="region" aria-label="Scrollable measurement table"><table className="docs-table"><tbody>{tokenNames.map(name=>{const t=tokenData.find(t=>t.name===name);return t?<tr key={name}><th className="font-mono">{name}</th><td className="font-mono">{t[theme]}</td></tr>:null})}</tbody></table></div><p className="text-sm text-[color:var(--text-secondary)]">Bounds are computed from the rendered root. Token rows describe relevant authored values, not a complete slot-by-slot measurement. Hit targets and focus rings may extend outside the bounds.</p></div>
  </div>
}
$$("[data-playground]").forEach(el => { const id=el.dataset.playground!;if(["button","card","input","segmented-control"].includes(id))createRoot(el).render(<Playground id={id}/>) })

// Small live, inert specimens on the first vertical slice of catalog entries. The other items stay text-only until a real fixture is curated.
$$("[data-preview-tile]").forEach(el=>{
  const id=el.dataset.previewTile
  const sample=id==="button"?<Button>Continue</Button>:id==="card"?<Card><CardHeader><CardTitle>Project details</CardTitle><CardDescription>Manage your project.</CardDescription></CardHeader></Card>:id==="input"?<Input aria-label="Email address" placeholder="name@example.com"/>:<SegmentedControl aria-label="Range" defaultValue="Week"><SegmentedControlItem value="Day">Day</SegmentedControlItem><SegmentedControlItem value="Week">Week</SegmentedControlItem><SegmentedControlItem value="Month">Month</SegmentedControlItem></SegmentedControl>
  createRoot(el).render(sample)
})
