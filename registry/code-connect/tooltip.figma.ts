// url=https://www.figma.com/design/EiD5WCIJH7gCEF87RHdmkC/Vois-Core-Design-System?node-id=8312-29213
// source=registry/vois/tooltip/tooltip.tsx
// component=Tooltip
import figma from 'figma'

export default {
  example: figma.code`<Tooltip><TooltipTrigger>Info</TooltipTrigger><TooltipContent>Help text</TooltipContent></Tooltip>`,
  imports: ['import { Tooltip, TooltipTrigger, TooltipContent } from "@/components/ui/tooltip"'],
  id: 'vois-tooltip',
}
