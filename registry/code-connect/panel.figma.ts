// url=https://www.figma.com/design/EiD5WCIJH7gCEF87RHdmkC/Vois-Core-Design-System?node-id=8080-2138
// source=registry/vois/panel/panel.tsx
// component=Panel
import figma from 'figma'

export default {
  example: figma.code`<Panel><PanelHeader><PanelTitle>Title</PanelTitle></PanelHeader><PanelContent>Content</PanelContent></Panel>`,
  imports: ['import { Panel, PanelHeader, PanelTitle, PanelContent } from "@/components/ui/panel"'],
  id: 'vois-panel',
}
