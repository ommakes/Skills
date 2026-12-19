// Server entry for the component pages. scripts/build-site.mjs bundles it for node and calls render() once per page.
// renderToStaticMarkup, not renderToString: the pages are never hydrated, so they carry no React markers.
import { renderToStaticMarkup } from "react-dom/server"
import { ComponentPage, type ComponentPageData } from "./component-page"

export const render = (page: ComponentPageData, titles: Record<string, string>) => renderToStaticMarkup(<ComponentPage page={page} titles={titles} />)
