// Server entry for the component pages. scripts/build-site.mjs bundles it for node and calls render() once per page.
// renderToStaticMarkup, not renderToString: the pages are never hydrated, so they carry no React markers.
import type * as React from "react"
import { renderToStaticMarkup } from "react-dom/server"
import { ComponentPage, type ComponentPageData } from "./component-page"

export const render = (page: ComponentPageData, titles: Record<string, string>) => renderToStaticMarkup(<ComponentPage page={page} titles={titles} />)

import { CatalogPage, FoundationPage } from "./docs-pages"
export const renderCatalog = (items: React.ComponentProps<typeof CatalogPage>["items"], titles: Record<string,string>) => renderToStaticMarkup(<CatalogPage items={items} titles={titles}/>);
export const renderFoundation = (page: React.ComponentProps<typeof FoundationPage>["page"], tokens: React.ComponentProps<typeof FoundationPage>["tokens"], titles: Record<string,string>) => renderToStaticMarkup(<FoundationPage page={page} tokens={tokens} titles={titles}/>);
