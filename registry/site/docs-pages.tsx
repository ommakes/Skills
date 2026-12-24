import * as React from "react"
import { Logo } from "./logo"
import { LINK, REPO, command } from "./app"

export const FOUNDATION_LINKS = [
  ["tokens", "Token overview"], ["colors", "Colors"], ["typography", "Typography"], ["spacing", "Spacing"],
  ["corner-radius", "Corner radius"], ["motion", "Motion"], ["elevation", "Elevation"],
]
type Titles = Record<string, string>
type Token = { name: string; authored: string; darkAuthored: string; light: string; dark: string; lightChain: string[]; darkChain: string[]; layer: string | null; family: string | null; step: string | null; brandSlot: boolean; note: string | null }
type Page = { id: string; title: string; description: string }
type CatalogItem = { name: string; title: string; summary: string; kind: "component" | "base"; source: string; page: string | null }
const muted = "text-[color:var(--text-secondary)]"
const panel = "docs-panel"
const tokenFont = "font-mono text-[length:var(--font-size-xsmall)]"
const pathFor = (id: string) => "/foundations/" + id + "/"

function Navigation({ titles, current }: { titles: Titles; current: string }) {
  const foundation = current.startsWith("/foundations/");
  return <nav className="docs-nav" aria-label="Documentation">
    <details className="docs-nav-group" open={foundation}>
      <summary>Foundations</summary>
      <div className="docs-nav-group-items">
        {FOUNDATION_LINKS.map(([id, label]) => <a className="docs-nav-link" key={id} href={pathFor(id)} aria-current={current === pathFor(id) ? "page" : undefined}>{label}</a>)}
      </div>
    </details>
    <details className="docs-nav-group" open={!foundation}>
      <summary>Components</summary>
      <div className="docs-nav-group-items">
        <a className="docs-nav-link" aria-current={current === "/components/" ? "page" : undefined} href="/components/">All components</a>
        <input className="docs-field" type="search" data-nav-filter placeholder="Find a component" aria-label="Filter component navigation" />
        <div data-nav-items>
          {Object.entries(titles).sort((a,b) => a[1].localeCompare(b[1])).map(([slug,title]) => <a className="docs-nav-link" data-name={title.toLowerCase()} key={slug} href={"/components/" + slug + "/"} aria-current={current === "/components/" + slug + "/" ? "page" : undefined}>{title}</a>)}
        </div>
      </div>
    </details>
  </nav>
}

export function DocsShell({ titles, current, children }: { titles: Titles; current: string; children: React.ReactNode }) {
  const foundation = current.startsWith("/foundations/");
  const section = foundation ? "Foundations" : "Components";
  const slug = current.split("/").filter(Boolean).at(-1) ?? "";
  const title = foundation ? FOUNDATION_LINKS.find(([id])=>id===slug)?.[1] : titles[slug];
  return <>
    <a href="#docs-main" className="docs-skip">Skip to content</a>
    <header className="docs-header">
      <a className={LINK + " gap-2 !text-[color:var(--text-primary)]"} href="/" aria-label="Vois registry home"><Logo/><span className="font-semibold">Registry</span></a>
      <nav aria-label="Main" className="docs-desktop-nav">
        <a className={LINK} href="/components/" aria-current={!foundation ? "location" : undefined}>Components</a>
        <a className={LINK} href="/foundations/tokens/" aria-current={foundation ? "location" : undefined}>Foundations</a>
        <a className={LINK} href="https://www.vois.design">vois.design</a>
      </nav>
      <div className="docs-header-controls">
        <button className="docs-icon-control" data-site-theme aria-label="Switch color mode">◐</button>
        <button className="docs-icon-control docs-nav-open" data-nav-open aria-label="Open documentation navigation" aria-haspopup="dialog" aria-controls="docs-nav-dialog" aria-expanded="false"><svg viewBox="0 0 24 24" aria-hidden="true" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round"><path d="M4 6h16M4 12h16M4 18h16"/></svg></button>
      </div>
    </header>
    <div className="docs-mobile-context" aria-label="Current section"><a href={foundation ? "/foundations/tokens/" : "/components/"}>{section}</a>{title && <><span aria-hidden="true">/</span><span aria-current="page">{title}</span></>}</div>
    <dialog id="docs-nav-dialog" className="docs-nav-dialog" aria-labelledby="docs-nav-title">
      <div className="docs-dialog-header"><h2 id="docs-nav-title" className="font-display text-xl">Registry navigation</h2><button className="docs-icon-control" data-nav-close aria-label="Close documentation navigation"><svg viewBox="0 0 24 24" aria-hidden="true" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round"><path d="m6 6 12 12M18 6 6 18"/></svg></button></div>
      <div className="docs-dialog-scroll"><Navigation titles={titles} current={current}/><a className="docs-nav-external" href="https://www.vois.design">vois.design ↗</a></div>
    </dialog>
    <div className="docs-shell">
      <aside className="docs-sidebar"><Navigation titles={titles} current={current}/></aside>
      <main className="docs-main" id="docs-main">{children}</main>
    </div>
  </>
}

function Intro({ section, title, description }: { section: string; title: string; description: string }) {
  return <div className="docs-intro"><p className={muted + " text-sm"}>{section}</p><h1 className="font-display text-[length:var(--site-h1)] leading-tight tracking-tight">{title}</h1><p className={"max-w-[60ch] text-lg " + muted}>{description}</p></div>
}
export function CatalogPage({ items, titles }: { items: CatalogItem[]; titles: Titles }) {
  return <DocsShell titles={titles} current="/components/">
    <Intro section="Registry" title="Components" description="Browse the components you can install today. Open a component to inspect its live examples, behavior and tokens."/>
    <div className="docs-toolbar">
      <input data-catalog-search className="docs-field" type="search" placeholder="Search components" aria-label="Search components"/>
      <select data-catalog-kind className="docs-field" aria-label="Item type"><option value="component">Components</option><option value="base">Tokens and helpers</option><option value="all">All items</option></select>
      <button data-catalog-view className="docs-button" aria-pressed="false">List view</button>
    </div>
    <p className={muted + " text-sm"} data-catalog-count role="status">{items.length} items</p>
    <ul className="docs-catalog" data-catalog>
      {items.map(item => <li key={item.name} data-kind={item.kind} data-search={(item.title + " " + item.name + " " + item.summary).toLowerCase()} className="docs-tile">
        {["vois-button","vois-card","vois-input","vois-segmented-control"].includes(item.name) && <div className="docs-tile-art site-dots" data-preview-tile={item.name.slice(5)} aria-hidden="true" inert/>}
        <div className="docs-tile-body"><h2><a className="docs-tile-link" href={item.page ?? item.source}>{item.title}</a></h2><p className={muted}>{item.summary}</p><code className={tokenFont}>{item.name}</code></div>
        <div className="docs-tile-actions"><button className="docs-button" data-copy={command(item.name)}>Copy install</button><a className={LINK} href={item.page ?? item.source}>View <span aria-hidden="true">↗</span></a></div>
      </li>)}
    </ul>
    <p data-catalog-empty hidden>No matching items. Try a different search or filter.</p>
  </DocsShell>
}

const tokenAttrs = (token: Token) => ({
  "data-token": token.name, "data-light": token.light, "data-dark": token.dark,
  "data-light-chain": token.lightChain.join(" → "), "data-dark-chain": token.darkChain.join(" → "),
  "data-light-authored": token.authored, "data-dark-authored": token.darkAuthored,
});
function Swatch({ token, step }: { token: Token; step?: string }) {
  return <button className="docs-swatch" {...tokenAttrs(token)} aria-label={token.name + ", " + token.light} title={token.name} style={{ "--swatch": token.light } as React.CSSProperties}><span>{step}</span></button>
}

function TokenRows({ tokens, visual }: { tokens: Token[]; visual?: string }) {
  return <div className="docs-table-wrap" tabIndex={0} role="region" aria-label="Scrollable token table"><table className="docs-table">
    <thead><tr><th scope="col">Token</th><th scope="col">Value</th><th scope="col">Preview / alias</th></tr></thead>
    <tbody>{tokens.map(t => <tr key={t.name} data-token-row={t.name.toLowerCase()}>
      <th scope="row"><button className="docs-token-name" {...tokenAttrs(t)}>{t.name}</button></th>
      <td className={tokenFont} data-mode-value="" data-light={t.light} data-dark={t.dark}>{t.light}</td>
      <td>{t.layer ? <span className="docs-inline-swatch" data-color-preview data-light={t.light} data-dark={t.dark} style={{ "--swatch": t.light } as React.CSSProperties}/> :
        visual === "spacing" && /^\d+(\.\d+)?px$/.test(t.light) ? <span className="docs-space-bar" style={{width: "min(" + t.light + ", 100%)"}}/> :
        visual === "typography" && t.name.startsWith("--font-size-") ? <span style={{fontSize: t.light, lineHeight: 1.2}}>Aa</span> :
        visual === "corner-radius" ? <span className="docs-radius" style={{borderRadius: t.light}}/> :
        visual === "elevation" && t.name.startsWith("--shadow-") ? <span className="docs-shadow" data-shadow-preview data-light={t.light} data-dark={t.dark} style={{boxShadow:t.light}}/> :
        visual === "motion" && t.name.startsWith("--motion-duration-") ? <span className="docs-motion-track"><span className="docs-motion-dot" style={{transitionDuration:t.light}}/><button className="docs-button" data-motion>Play</button></span> : null}
        <span className={muted + " " + tokenFont} data-mode-chain data-light={t.lightChain.join(" → ")} data-dark={t.darkChain.join(" → ")}>{t.lightChain.slice(1).join(" → ") || t.note || "—"}</span>
      </td></tr>)}</tbody></table></div>
}
function TokenInspector() {
  return <section className={panel + " docs-token-inspector"} aria-label="Selected token" aria-live="polite">
    <span data-inspector-swatch className="docs-inspector-swatch" hidden/>
    <div className="min-w-0"><h2 data-inspector-name className="font-semibold">Select a token</h2><p data-inspector-value className={tokenFont + " " + muted}>Choose a swatch or token name to inspect its value.</p><p data-inspector-chain className={tokenFont + " " + muted}/></div>
    <button data-inspector-copy className="docs-button" disabled>Copy token</button>
    <button data-inspector-value-copy className="docs-button" disabled>Copy value</button>
  </section>
}
function ColorPage({ tokens }: { tokens: Token[] }) {
  const color = tokens.filter(t => t.layer);
  const global = color.filter(t => t.layer === "Global");
  const families = [...new Set(global.map(t => t.family).filter(Boolean))] as string[];
  const steps = Array.from({length: 12}, (_,i) => String(i+1));
  const palette = (alpha: boolean) => <div className="docs-palette-scroll" tabIndex={0} role="region" aria-label={alpha ? "Scrollable alpha palette" : "Scrollable global palette"} data-palette={alpha ? "alpha" : "solid"} hidden={alpha}>
    <div className="docs-palette-grid"><span/>{steps.map(s => <span className="docs-palette-step" key={s}>{s}</span>)}
      {families.map(f => <React.Fragment key={f}><span className="docs-palette-name" data-palette-family={f}>{f.replaceAll("-", " ")}</span>{steps.map(s => {
        const token = global.find(t => t.family === f && t.step === (alpha ? "a" : "") + s)
        return token ? <Swatch key={s} token={token} step={s}/> : <span key={s}/>
      })}</React.Fragment>)}
    </div>
  </div>;
  const base = color.filter(t => t.layer === "Base");
  const assignments = color.filter(t => t.brandSlot);
  return <>
    <p className={muted + " text-sm"}>Global palette → Base theming → System roles → Component states</p>
    <div className="docs-tabs" role="group" aria-label="Color layers">{["Global","Base","System","Component"].map((layer,i) => <button key={layer} className="docs-tab" data-layer={layer} aria-pressed={i===0}>{layer}</button>)}</div>
    <TokenInspector/>
    <section data-layer-panel="Global" className="docs-section"><h2 className="font-display text-2xl">Global palette</h2><div className="docs-toolbar"><button className="docs-button" data-alpha aria-pressed="false">Show alpha scale</button></div>{palette(false)}{palette(true)}
      <h3 className="font-semibold">Additional palette values</h3><TokenRows tokens={global.filter(t => !t.family || !/^(a)?([1-9]|1[0-2])$/.test(t.step ?? ""))}/>
    </section>
    <section data-layer-panel="Base" hidden className="docs-section"><h2 className="font-display text-2xl">Base theming</h2><p className={muted}>The brand and semantic roles that define a theme. These are the registry defaults, not the website's monochrome overrides.</p>
      <div className={panel + " docs-theme-preview"} data-base-preview><div><h3 className="font-display text-2xl">Theme preview</h3><p className={muted}>Try a global assignment. This changes only the isolated preview.</p></div><div className="docs-base-demo"><span data-brand-sample>Brand</span><span data-accent-sample>Accent solid</span><span data-soft-sample>Accent soft</span></div><button className="docs-button" data-base-reset>Reset preview</button></div>
      <div className="docs-table-wrap" tabIndex={0} role="region" aria-label="Scrollable token table"><table className="docs-table"><thead><tr><th>Role</th><th>Default alias</th><th>Preview assignment</th></tr></thead><tbody>{base.filter(t => t.brandSlot).map(t => <tr key={t.name}><th><button className="docs-token-name" {...tokenAttrs(t)}>{t.name}</button></th><td className={tokenFont} data-mode-value data-light={t.authored} data-dark={t.darkAuthored}>{t.authored}</td><td><select className="docs-field" aria-label={"Preview assignment for " + t.name} data-base-assignment={t.name}><option value="">Registry default</option>{global.filter(g => g.step === "9" || g.step === "10" || g.step === "4").map(g => <option key={g.name} value={g.name}>{g.name}</option>)}</select></td></tr>)}</tbody></table></div>
      <h3 className="font-semibold">All Base roles</h3><TokenRows tokens={base}/>
      <h3 className="font-semibold">Other brand-controlled color slots</h3><p className={muted}>These theme slots retain their authored System or Component layer. Some point straight to Global; changing a Base role does not automatically change those aliases.</p><TokenRows tokens={assignments.filter(t => t.layer !== "Base")}/>
    </section>
    {["System","Component"].map(layer => <section key={layer} data-layer-panel={layer} hidden className="docs-section"><h2 className="font-display text-2xl">{layer} colors</h2><input type="search" className="docs-field" data-token-search aria-label={"Filter " + layer + " tokens"} placeholder="Filter tokens"/><TokenRows tokens={color.filter(t => t.layer===layer)}/></section>)}
  </>
}
function TokenOverview({ tokens }: { tokens: Token[] }) {
  const layers = [
    {name:"Global", description:"Raw scales: named palette steps and primitive values. Change a primitive only when the scale itself needs to change.", example:"--blue-9", link:"Explore global colors"},
    {name:"Base", description:"The theming layer. Assign brand, accent and other base roles to global values. Product themes can replace brand slots without renaming component tokens.", example:"--base-accent-solid", link:"Explore Base theming"},
    {name:"System", description:"Semantic roles shared by components: backgrounds, text, icons and borders. Their aliases can vary by mode or context.", example:"--border-default", link:"Explore system colors"},
    {name:"Component", description:"Component-specific roles and state values. They refer to the intended semantic or theme role where applicable, not an arbitrary new color.", example:"--switch-on", link:"Explore component colors"},
  ];
  const byName = new Map(tokens.map(t=>[t.name,t]));
  const examples = ["--switch-on", "--base-accent-solid", "--border-default", "--text-primary"].map(name=>byName.get(name)).filter((t): t is Token=>Boolean(t));
  return <>
    <nav className="docs-on-page" aria-label="On this page"><a href="#architecture">Architecture</a><a href="#aliases">Aliases and modes</a><a href="#application">Applying tokens</a><a href="#token-families">Token families</a></nav>
    <section className="docs-section" aria-labelledby="architecture"><h2 id="architecture" className="font-display text-2xl">From value to intent</h2><p className={muted}>Vois separates the definition of a value from the purpose it serves. The four color layers increase in specificity, but aliases may skip a layer when that is the authored relationship.</p>
      <ol className="docs-architecture">{layers.map(layer=>{const t=byName.get(layer.example);return <li key={layer.name} className="docs-architecture-layer">
        <div><h3 className="font-display text-xl">{layer.name}{layer.name==="Base" && <span className="docs-layer-label">Theming</span>}</h3><p className={muted}>{layer.description}</p></div>
        {t && <div className="docs-architecture-example"><span className="docs-inline-swatch" data-color-preview data-light={t.light} data-dark={t.dark} style={{"--swatch":t.light} as React.CSSProperties}/><div><button className="docs-token-name" {...tokenAttrs(t)}>{t.name}</button><p className={tokenFont + " " + muted} data-mode-value data-light={t.authored} data-dark={t.darkAuthored}>{t.authored}</p></div></div>}
        <a className={LINK} href={"/foundations/colors/?layer="+layer.name}>{layer.link} <span aria-hidden="true">↗</span></a></li>})}</ol>
    </section>
    <section className="docs-section" aria-labelledby="aliases"><h2 id="aliases" className="font-display text-2xl">Aliases and modes</h2><p className={muted}>The examples below use the shipped token names and actual alias paths. Switch token mode to see which references change; select any token to inspect or copy its authored and resolved value.</p><TokenInspector/>
      <div className="docs-alias-examples">{examples.map(t=><div key={t.name} className="docs-panel docs-alias-example"><h3 className="font-semibold"><button className="docs-token-name" {...tokenAttrs(t)}>{t.name}</button></h3><p className={tokenFont} data-mode-value data-light={t.lightChain.join(" → ")} data-dark={t.darkChain.join(" → ")}>{t.lightChain.join(" → ")}</p><span className="docs-inline-swatch" data-color-preview data-light={t.light} data-dark={t.dark} style={{"--swatch":t.light} as React.CSSProperties}/><span className={tokenFont + " " + muted} data-mode-value data-light={t.light} data-dark={t.dark}>{t.light}</span></div>)}</div>
    </section>
    <section className="docs-section" aria-labelledby="application"><h2 id="application" className="font-display text-2xl">Applying tokens</h2>
      <div className="docs-application"><div className="docs-panel docs-application-example"><div className="docs-surface-example" style={{backgroundColor:"var(--bg-card)",color:"var(--text-primary)",borderColor:"var(--border-default)"}}><h3 className="font-semibold">Project details</h3><p className={muted}>A semantic surface with text and boundary roles.</p><div className="docs-switch-example" style={{backgroundColor:"var(--switch-on)"}} aria-hidden="true"><span/></div></div></div>
      <div><h3 className="font-semibold">Choose by role</h3><ul className="docs-roles"><li><code>--bg-card</code> · surface fill</li><li><code>--text-primary</code> · foreground text</li><li><code>--border-default</code> · functional boundary where required</li><li><code>--switch-on</code> · selected control fill</li></ul><p className={muted}>Figma variables carry their Web CSS names. The registry generator preserves references so values and modes stay connected to the design library.</p></div></div>
    </section>
    <section className="docs-section" aria-labelledby="token-families"><h2 id="token-families" className="font-display text-2xl">Token families</h2><div className="docs-family-grid">{FOUNDATION_LINKS.filter(([id])=>id!=="tokens").map(([id,label])=><a className="docs-panel docs-family-link" key={id} href={pathFor(id)}>{label}<span aria-hidden="true">↗</span></a>)}</div></section>
  </>
}

const matches: Record<string, RegExp> = {
  typography: /^--(?:font-|line-height-)/, spacing: /^--space-/, "corner-radius": /^--(?:radii-|radius-|shape-)/,
  motion: /^--motion-/, elevation: /^--(?:shadow-|elevation-|z-)/,
}
export function FoundationPage({ page, tokens, titles }: { page: Page; tokens: Token[]; titles: Titles }) {
  const subset = tokens.filter(t => matches[page.id]?.test(t.name));
  return <DocsShell titles={titles} current={pathFor(page.id)}>
    <Intro section="Foundations" title={page.title} description={page.description}/>
    <div className="docs-toolbar"><span className={muted}>Token mode</span><div className="docs-tabs" role="group" aria-label="Token mode"><button className="docs-tab" data-token-mode="light" aria-pressed="true">Light</button><button className="docs-tab" data-token-mode="dark" aria-pressed="false">Dark</button></div></div>
    {page.id === "tokens" ? <TokenOverview tokens={tokens}/> : page.id === "colors" ? <ColorPage tokens={tokens}/> : <>
      <TokenInspector/>
      <section className="docs-section"><h2 className="font-display text-2xl">Scale and roles</h2><p className={muted}>The values come from the generated registry CSS. Select a token to copy its name or value.</p>
      {page.id === "typography" && <div className={panel + " docs-type-specimens"}>{subset.filter(t => t.name.startsWith("--font-size-")).map(t => <div key={t.name} className="docs-type-line"><span className={tokenFont}>{t.name} · {t.light}</span><span style={{fontSize:t.light,lineHeight:1.2}}>Design with intent.</span></div>)}</div>}
      {page.id === "motion" && <p className={muted}>Replay duration examples. The preview respects your device's reduced-motion setting.</p>}
      <TokenRows tokens={subset} visual={page.id}/>
      </section>
    </>}
  </DocsShell>
}
