// One component page on registry.voisdesign.com (/components/<name>/). It is rendered ahead of time and ships no
// React hydration of the article itself: the examples use the accessibility harness, and the playground is mounted separately. The state links load a state into
// that frame by its name. scripts/component-pages.mjs builds the data, scripts/build-site.mjs writes the files.
import * as React from "react"
import { DocsShell } from "./docs-pages"
import { GUTTER, H2, LINK, REPO, WRAP, command } from "./app"

/** A card line. `support` is already in plain words (scripts/component-pages.mjs, SUPPORT). */
type Line = { id: string; group: string; text: string; support: string; note: string | null }
export type ComponentPageData = {
  slug: string
  name: string
  title: string
  purpose: string
  summary: string
  story: { id: string; title: string; states: string[] }
  card: null | {
    basis: { checkedAt?: string; note?: string } | null
    notFor: { use: string; when: string }[]
    anatomy: { part: string; required: boolean; note?: string }[]
    groups: { id: string; title: string; lines: Line[] }[]
    mistakes: Line[]
    lineCount: number
  }
  builtOn: string[]
  tokens: { title: string; tokens: { name: string; light: string; dark: string }[] }[]
  limits: { check: string; page: string; state: string | null }[]
}

export const HARNESS = "/harness/"
export const pagePath = (slug: string) => `/components/${slug}/`

const SMALL = "text-[length:var(--font-size-small)] leading-[var(--line-height-small)]"
const MUTED = "text-[color:var(--text-secondary)]"
const H3 = "text-[length:var(--font-size-medium)] [font-weight:var(--font-weight-semi-bold)]"
const PANEL = "rounded-[var(--shape-subtle)] border border-[color:var(--border-pretty)] bg-[color:var(--bg-card)]"
const COLOR = /^(?:#|oklch\(|rgb|hsl|color\()/

/** Turns a harness state id such as "open" into words for a link. */
const stateWords = (state: string) => state.replace(/-/g, " ")

function Demo({ page, theme }: { page: ComponentPageData; theme: "light" | "dark" }) {
  const frame = `demo-${page.slug}-${theme}`
  const src = (state?: string) => `${HARNESS}${page.story.id}?${state ? `state=${encodeURIComponent(state)}&` : ""}theme=${theme}`
  return (
    <figure className="flex min-w-0 flex-col gap-2">
      <figcaption className={`${SMALL} ${MUTED}`}>{theme === "light" ? "Light theme" : "Dark theme"}</figcaption>
      <iframe
        name={frame}
        title={`${page.title} demo, ${theme} theme`}
        src={src()}
        loading="lazy"
        className={`${PANEL} h-[28rem] w-full resize-y overflow-auto`}
      />
      <div className={`flex flex-wrap gap-x-4 ${SMALL}`}>
        {page.story.states.length > 0 && (
          <>
            <a className={LINK} href={src()} target={frame}>Show the default</a>
            {page.story.states.map((s) => (
              <a key={s} className={LINK} href={src(s)} target={frame}>Show {stateWords(s)}</a>
            ))}
          </>
        )}
        <a className={LINK} href={src()}>Open on its own page</a>
      </div>
    </figure>
  )
}

function Behavior({ card }: { card: NonNullable<ComponentPageData["card"]> }) {
  return (
    <div className="flex flex-col gap-8">
      {card.groups.map((g) => (
        <div key={g.id}>
          <h3 className={H3}>{g.title}</h3>
          <ul className="mt-3 flex flex-col gap-3">
            {g.lines.map((b) => <BehaviorLine key={b.id} line={b} />)}
          </ul>
        </div>
      ))}
    </div>
  )
}

function BehaviorLine({ line }: { line: Line }) {
  return (
    <li id={line.id} className={`${PANEL} p-3`}>
      <p>{line.text}</p>
      {line.note && <p className={`mt-1 ${SMALL} ${MUTED}`}>{line.note}</p>}
      <p className={`mt-2 ${SMALL} ${MUTED}`}>
        <span className="[font-weight:var(--font-weight-semi-bold)] text-[color:var(--text-primary)]">{line.support}</span>
        <span aria-hidden="true"> · </span>
        <span className="font-mono">{line.id}</span>
      </p>
    </li>
  )
}

function Swatch({ value }: { value: string }) {
  if (!COLOR.test(value)) return null
  return <span aria-hidden="true" className="inline-block size-3 shrink-0 rounded-full border border-[color:var(--border-pretty)] align-middle" style={{ background: value }} />
}

function Tokens({ page }: { page: ComponentPageData }) {
  const count = page.tokens.reduce((n, g) => n + g.tokens.length, 0)
  if (count === 0) {
    return <p className={MUTED}>{page.title} names no tokens in its own file. Its look comes from the components it builds on and the Vois theme.</p>
  }
  return (
    <details className="group">
      <summary className={`${LINK} cursor-pointer !text-[color:var(--text-primary)]`}>
        Show the {count === 1 ? "1 token" : `${count} tokens`} {page.title} names
      </summary>
      <p className={`mt-2 max-w-[70ch] ${SMALL} ${MUTED}`}>
        The tokens written in {page.title}'s own file. Classes from shadcn/ui such as text-muted-foreground also reach tokens, through the Vois theme, and aren't listed here.
      </p>
      <div className="mt-4 flex flex-col gap-6">
        {page.tokens.map((g) => (
          <div key={g.title} className="docs-table-wrap" role="region" aria-label={g.title + " token table"} tabIndex={0}>
            <table className={`w-full border-collapse text-left ${SMALL}`}>
              <caption className={`${H3} mb-2 text-left`}>{g.title}</caption>
              <thead>
                <tr className="border-b border-[color:var(--border-pretty)]">
                  <th scope="col" className="py-2 pr-4 [font-weight:var(--font-weight-semi-bold)]">Token</th>
                  <th scope="col" className="py-2 pr-4 [font-weight:var(--font-weight-semi-bold)]">Light</th>
                  <th scope="col" className="py-2 [font-weight:var(--font-weight-semi-bold)]">Dark</th>
                </tr>
              </thead>
              <tbody>
                {g.tokens.map((t) => (
                  <tr key={t.name} className="border-b border-[color:var(--border-pretty)]">
                    <th scope="row" className="py-2 pr-4 font-mono [font-weight:var(--font-weight-regular)]">{t.name}</th>
                    <td className="py-2 pr-4 font-mono"><span className="inline-flex items-center gap-2"><Swatch value={t.light} />{t.light}</span></td>
                    <td className="py-2 font-mono">
                      {t.dark === t.light ? <span className={MUTED}>Same as light</span> : <span className="inline-flex items-center gap-2"><Swatch value={t.dark} />{t.dark}</span>}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        ))}
      </div>
    </details>
  )
}

function Section({ id, title, children }: { id: string; title: string; children: React.ReactNode }) {
  return (
    <section aria-labelledby={id} className="border-t border-[color:var(--border-pretty)] py-12">
      <h2 id={id} className={H2}>{title}</h2>
      <div className="mt-6">{children}</div>
    </section>
  )
}

export function ComponentPage({ page, titles }: { page: ComponentPageData; titles: Record<string, string> }) {
  const card = page.card
  return (
    <>
      <DocsShell current={pagePath(page.slug)} titles={titles}>
        <div>
          <div className="py-12">
            <a className={`${LINK} ${SMALL}`} href="/components/"><span aria-hidden="true">←</span>&nbsp;All components</a>
            <h1 className="mt-2 font-display text-[length:var(--site-h1)] leading-tight tracking-tight">{page.title}</h1>
            <p className={`mt-3 max-w-[60ch] text-[length:var(--font-size-medium)] text-pretty ${MUTED}`}>{page.purpose}</p>
            <div className="mt-6 max-w-3xl">
              <p className={`mb-2 ${SMALL} [font-weight:var(--font-weight-semi-bold)]`}>Install</p>
              <pre className={`${PANEL} overflow-x-auto px-3 py-2 font-mono text-[length:var(--font-size-xsmall)] leading-[var(--line-height-xsmall)] whitespace-pre-wrap break-words`}><code>{command(page.name)}</code></pre>
            </div>
            {page.builtOn.length > 0 && (
              <p className={`mt-4 ${SMALL} ${MUTED}`}>
                Builds on{" "}
                {page.builtOn.map((s, i) => (
                  <React.Fragment key={s}>
                    {i > 0 && (i === page.builtOn.length - 1 ? " and " : ", ")}
                    <a className="underline hover:text-[color:var(--text-primary)]" href={pagePath(s)}>{titles[s] ?? s}</a>
                  </React.Fragment>
                ))}
                .
              </p>
            )}
          </div>

          <nav className="docs-on-page" aria-label="On this page">
            {["button","card","input","segmented-control"].includes(page.slug) && <a className={LINK} href="#playground">Playground</a>}
            <a className={LINK} href="#try">Examples</a>
            <a className={LINK} href="#behavior">Behavior & anatomy</a>
            <a className={LINK} href="#tokens">Tokens</a>
            <a className={LINK} href="#accessibility">Accessibility</a>
          </nav>
          {["button","card","input","segmented-control"].includes(page.slug) && (
            <Section id="playground" title="Playground">
              <div data-playground={page.slug}><p className={MUTED}>The playground needs JavaScript. The examples below remain available.</p></div>
            </Section>
          )}
          <Section id="try" title="Examples">
            <p className={`mb-6 max-w-[70ch] ${MUTED}`}>
              The real component, as the registry installs it. Use Tab and the arrow keys inside a demo. If an open state holds focus, press Escape to close it, then Tab to move on.
            </p>
            <div className="grid grid-cols-[repeat(auto-fit,minmax(min(26rem,100%),1fr))] gap-6">
              <Demo page={page} theme="light" />
              <Demo page={page} theme="dark" />
            </div>
          </Section>

          <Section id="behavior" title="How it behaves">
            {card ? (
              <div className="flex flex-col gap-10">
                <p className={`max-w-[70ch] ${MUTED}`}>
                  {card.lineCount === 1 ? "1 rule" : `${card.lineCount} rules`} from the {page.title} behavior card. Each one says whether it is built in, or whether you add it yourself.
                  {card.basis?.checkedAt && <> Checked against the source on {card.basis.checkedAt}.</>}
                </p>
                <Behavior card={card} />
                {card.notFor.length > 0 && (
                  <div>
                    <h3 className={H3}>Don't use it for</h3>
                    <ul className="mt-3 flex flex-col gap-2">
                      {card.notFor.map((n) => (
                        <li key={n.use}>
                          <span className="[font-weight:var(--font-weight-semi-bold)]">{n.use}:</span> <span className={MUTED}>{n.when}</span>
                        </li>
                      ))}
                    </ul>
                  </div>
                )}
                {card.anatomy.length > 0 && (
                  <div className="docs-table-wrap" role="region" aria-label="Component parts table" tabIndex={0}>
                    <table className={`w-full border-collapse text-left ${SMALL}`}>
                      <caption className={`${H3} mb-2 text-left`}>Parts</caption>
                      <thead>
                        <tr className="border-b border-[color:var(--border-pretty)]">
                          <th scope="col" className="py-2 pr-4 [font-weight:var(--font-weight-semi-bold)]">Part</th>
                          <th scope="col" className="py-2 pr-4 [font-weight:var(--font-weight-semi-bold)]">Required</th>
                          <th scope="col" className="py-2 [font-weight:var(--font-weight-semi-bold)]">What it does</th>
                        </tr>
                      </thead>
                      <tbody>
                        {card.anatomy.map((a) => (
                          <tr key={a.part} className="border-b border-[color:var(--border-pretty)]">
                            <th scope="row" className="py-2 pr-4 font-mono [font-weight:var(--font-weight-regular)]">{a.part}</th>
                            <td className="py-2 pr-4">{a.required ? "Yes" : "No"}</td>
                            <td className={`py-2 ${MUTED}`}>{a.note}</td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                )}
                {card.mistakes.length > 0 && (
                  <div>
                    <h3 className={H3}>Common mistakes</h3>
                    <ul className="mt-3 flex flex-col gap-3">
                      {card.mistakes.map((b) => <BehaviorLine key={b.id} line={b} />)}
                    </ul>
                  </div>
                )}
              </div>
            ) : (
              <p className={MUTED}>{page.title} has no behavior card yet, so its rules aren't written down here. The demo, tokens and accessibility notes are still current.</p>
            )}
          </Section>

          <Section id="tokens" title="Tokens">
            <Tokens page={page} />
          </Section>

          <Section id="accessibility" title="Accessibility">
            <div className="flex max-w-[70ch] flex-col gap-4">
              <p>
                The registry's automated check opens this demo in a browser. It runs axe, checks that every control Tab reaches shows a focus ring, checks that motion stops when reduced motion is on, and checks that nothing scrolls sideways on a phone.
              </p>
              {page.limits.length > 0 ? (
                <div>
                  <h3 className={H3}>Known limits of the check</h3>
                  <p className={`mt-1 ${SMALL} ${MUTED}`}>Each one is a case the tool can't judge, accepted with a reason in the <a className="underline" href={`${REPO}/blob/main/registry/harness/README.md#what-the-baseline-holds-and-why`}>harness notes</a>.</p>
                  <ul className="mt-3 flex flex-col gap-1">
                    {page.limits.map((l) => (
                      <li key={`${l.check}|${l.page}|${l.state}`}>
                        <span className="[font-weight:var(--font-weight-semi-bold)]">{l.check}</span>
                        <span className={MUTED}> on the {l.page} demo{l.state ? `, ${stateWords(l.state)} state` : ""}</span>
                      </li>
                    ))}
                  </ul>
                </div>
              ) : (
                <p className={MUTED}>The check has no accepted exceptions for this demo.</p>
              )}
              <p className={`${SMALL} ${MUTED}`}>
                The check does not cover hover, press and touch behavior, the size of the area you can tap, or items you reach with the arrow keys inside a group. Test those in your own product too.
              </p>
            </div>
          </Section>
        </div>
      </DocsShell>

      <footer className={`border-t border-[color:var(--border-pretty)] ${GUTTER} py-12`}>
        <div className={`${WRAP} flex flex-col gap-3 text-[length:var(--font-size-small)] sm:flex-row sm:items-center sm:justify-between`}>
          <p className={MUTED}>© 2026 Personify Labs Inc.</p>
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
