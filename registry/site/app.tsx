// The page at the root of registry.voisdesign.com. It looks like vois.design and is built from the registry's own
// Button, Input and Icon Button, so it shows what you get when you install them. Nothing here is a registry item.
import * as React from "react"
import ITEMS from "vois:items"
import { Button, buttonVariants } from "@/components/ui/button"
import { IconButton } from "@/components/ui/icon-button"
import { Input } from "@/components/ui/input"
import { Logo } from "./logo"

export type Item = { name: string; title: string; summary: string; kind: "component" | "base"; source: string; page: string | null }

export const REPO = "https://github.com/ommakes/Skills"
export const HOST = "https://registry.voisdesign.com"
export const command = (name: string) => `npx shadcn@4.23.0 add ${HOST}/r/${name}.json`
const NAMESPACE = `"registries": { "@vois": "${HOST}/r/{name}.json" }`
const IMPORTS = `@import "tailwindcss";
@import "./styles/vois-tokens.css";
@import "./styles/motion-tokens.css";
@import "./styles/shape-tokens.css";
@import "./styles/vois-theme.css";`

export const WRAP = "mx-auto w-full max-w-6xl"
export const GUTTER = "px-3 md:px-6 lg:px-10"
export const LINK = "inline-flex min-h-[var(--hit-area-min)] items-center rounded-[var(--shape-subtle)] text-[color:var(--text-secondary)] hover:text-[color:var(--text-primary)] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[color:var(--border-state-focus)]"
export const H2 = "font-display text-[length:var(--site-h2)] leading-tight tracking-tight"

const icon = (d: string) => (
  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
    <path d={d} />
  </svg>
)
const COPY = icon("M9 9h11v11H9zM5 15H4V4h11v1")
const DONE = icon("M20 6 9 17l-5-5")

/** Text to copy, with its button. The text stays selectable, so it still works when the clipboard is blocked. */
function CodeBlock({ code, label }: { code: string; label: string }) {
  const [state, setState] = React.useState<"idle" | "copied" | "failed">("idle")
  const timer = React.useRef<ReturnType<typeof setTimeout>>(undefined)
  React.useEffect(() => () => clearTimeout(timer.current), [])

  async function copy() {
    clearTimeout(timer.current)
    try {
      await navigator.clipboard.writeText(code)
      setState("copied")
      timer.current = setTimeout(() => setState("idle"), 2000)
    } catch {
      setState("failed")
    }
  }

  return (
    <div className="min-w-0">
      <div className="flex min-w-0 items-start gap-2 rounded-[var(--shape-subtle)] border border-[color:var(--border-pretty)] bg-[color:var(--bg-subtle)] py-1 pr-1 pl-3">
        <pre className="min-w-0 flex-1 py-2 font-mono text-[length:var(--font-size-xsmall)] leading-[var(--line-height-xsmall)] break-words whitespace-pre-wrap">
          <code>{code}</code>
        </pre>
        <IconButton label={state === "copied" ? "Copied" : label} icon={state === "copied" ? DONE : COPY} onClick={copy} />
      </div>
      <p role="status" className={state === "failed" ? "mt-2 text-[length:var(--font-size-xsmall)] text-[color:var(--text-negative)]" : "sr-only"}>
        {state === "copied" ? "Copied" : state === "failed" ? "Couldn't copy. Select the text and copy it." : ""}
      </p>
    </div>
  )
}

function ItemCard({ item }: { item: Item }) {
  return (
    <li className="flex min-w-0 flex-col gap-3 rounded-[var(--shape-subtle)] border border-[color:var(--border-pretty)] bg-[color:var(--bg-card)] p-4">
      <div>
        <h3 className="[font-weight:var(--font-weight-semi-bold)]">
          <a className={`${LINK} !text-[color:var(--text-primary)] hover:underline`} href={item.page ?? item.source}>{item.title}</a>
        </h3>
        <p className="line-clamp-3 text-[length:var(--font-size-small)] leading-[var(--line-height-small)] text-[color:var(--text-secondary)]">{item.summary}</p>
      </div>
      <div className="mt-auto">
        <CodeBlock code={command(item.name)} label={`Copy the ${item.title} command`} />
      </div>
    </li>
  )
}

function Catalog() {
  const [query, setQuery] = React.useState("")
  const input = React.useRef<HTMLInputElement>(null)
  const needle = query.trim().toLowerCase()
  const shown = ITEMS.filter((i) => `${i.name} ${i.title} ${i.summary}`.toLowerCase().includes(needle))
  const groups = [
    { title: "Components", items: shown.filter((i) => i.kind === "component") },
    { title: "Tokens, theme and helpers", items: shown.filter((i) => i.kind === "base") },
  ].filter((g) => g.items.length > 0)

  return (
    <section aria-labelledby="catalog" className={`${GUTTER} py-16 md:py-24`}>
      <div className={WRAP}>
        <h2 id="catalog" className={H2}>Browse the registry</h2>
        <div className="mt-6 max-w-md">
          <label htmlFor="search" className="sr-only">Search components</label>
          <Input ref={input} id="search" type="search" placeholder="Search components" value={query} onChange={(e) => setQuery(e.target.value)} />
        </div>
        <p role="status" className="mt-2 text-[length:var(--font-size-xsmall)] text-[color:var(--text-secondary)]">
          {shown.length === 1 ? "1 item" : `${shown.length} items`}
        </p>
        {groups.map((group) => (
          <div key={group.title} className="mt-10">
            <h3 className="mb-4 text-[length:var(--font-size-medium)] [font-weight:var(--font-weight-semi-bold)]">{group.title}</h3>
            <ul className="grid grid-cols-[repeat(auto-fill,minmax(min(20rem,100%),1fr))] gap-4">
              {group.items.map((item) => <ItemCard key={item.name} item={item} />)}
            </ul>
          </div>
        ))}
        {shown.length === 0 && (
          <div className="mt-10 flex flex-col items-start gap-3">
            <p>Nothing matches “{query.trim()}”.</p>
            <Button variant="outline" onClick={() => { setQuery(""); input.current?.focus() }}>Clear search</Button>
          </div>
        )}
      </div>
    </section>
  )
}

export function App() {
  return (
    <>
      <header className={`sticky top-0 z-10 border-b border-[color:var(--border-pretty)] bg-[color:var(--bg-background)] ${GUTTER}`}>
        <div className={`${WRAP} flex h-14 items-center justify-between gap-3`}>
          <a href="https://www.vois.design" aria-label="Registry by Vois: go to vois.design" className={`${LINK} gap-2 !text-[color:var(--text-primary)]`}>
            <Logo />
            <span className="[font-weight:var(--font-weight-semi-bold)]">Registry</span>
          </a>
          <nav aria-label="Main" className="flex items-center gap-4 text-[length:var(--font-size-small)] sm:gap-6">
            <a className={LINK} href="/components/">Components</a>
            <a className={LINK} href="/foundations/tokens/">Foundations</a>
            <a className={`${LINK} hidden md:inline-flex`} href="https://www.vois.design">vois.design</a>
            <a className={LINK} href={`${REPO}/tree/main/registry`}>GitHub</a>
          </nav>
        </div>
      </header>

      <main>
        <section className={`site-dots ${GUTTER} py-14 md:py-24`}>
          <div className={`${WRAP} grid grid-cols-[repeat(auto-fit,minmax(min(26rem,100%),1fr))] items-center gap-10 lg:gap-16`}>
            <div>
              <h1 className="font-display text-[length:var(--site-h1)] leading-tight tracking-tight text-balance">Vois component registry</h1>
              <p className="mt-4 max-w-[48ch] text-[length:var(--font-size-medium)] text-pretty text-[color:var(--text-secondary)]">
                Free components you install with one command. Built on shadcn/ui.
              </p>
              <a className={`${buttonVariants({ size: "lg" })} mt-8 !px-6`} href="/components/">Browse components</a>
            </div>
            <div className="min-w-0 rounded-[var(--shape-subtle)] border border-[color:var(--border-pretty)] bg-[color:var(--bg-card)] p-4">
              <p className="mb-2 text-[length:var(--font-size-small)] [font-weight:var(--font-weight-semi-bold)]">Try it in your app</p>
              <CodeBlock code={command("vois-button")} label="Copy the install command" />
              <p className="mt-2 text-[length:var(--font-size-xsmall)] text-[color:var(--text-secondary)]">
                The tokens and theme come with it. shadcn asks before it replaces a file you have.
              </p>
            </div>
          </div>
        </section>

        <section aria-labelledby="setup" className={`border-y border-[color:var(--border-pretty)] ${GUTTER} py-16 md:py-24`}>
          <div className={WRAP}>
            <h2 id="setup" className={H2}>Finish setup</h2>
            <div className="mt-8 grid grid-cols-[repeat(auto-fit,minmax(min(26rem,100%),1fr))] gap-10">
              <div className="min-w-0">
                <h3 className="[font-weight:var(--font-weight-semi-bold)]">Import the styles</h3>
                <p className="mt-1 mb-3 text-[color:var(--text-secondary)]">Add these to your CSS, tokens first.</p>
                <CodeBlock code={IMPORTS} label="Copy the imports" />
              </div>
              <div className="min-w-0">
                <h3 className="[font-weight:var(--font-weight-semi-bold)]">Use shorter names</h3>
                <p className="mt-1 mb-3 text-[color:var(--text-secondary)]">
                  Optional. Add this to <code className="font-mono">components.json</code>, then run <code className="font-mono">shadcn add @vois/vois-button</code>.
                </p>
                <CodeBlock code={NAMESPACE} label="Copy the registry setting" />
              </div>
            </div>
          </div>
        </section>

        <Catalog />
      </main>

      <footer className={`border-t border-[color:var(--border-pretty)] ${GUTTER} py-12`}>
        <div className={`${WRAP} flex flex-col gap-3 text-[length:var(--font-size-small)] sm:flex-row sm:items-center sm:justify-between`}>
          <p className="text-[color:var(--text-secondary)]">© 2026 Personify Labs Inc.</p>
          <nav aria-label="Footer" className="flex flex-wrap gap-x-6">
            <a className={LINK} href="https://ui.shadcn.com">Built on shadcn/ui</a>
            <a className={LINK} href={`${REPO}/blob/main/registry/vois/notices/shadcn-ui.ts`}>shadcn/ui license</a>
            <a className={LINK} href="https://osuthar.com/skills">Vois skills</a>
          </nav>
        </div>
      </footer>
    </>
  )
}
