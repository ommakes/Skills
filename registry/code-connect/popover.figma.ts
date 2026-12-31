// url=https://www.figma.com/design/EiD5WCIJH7gCEF87RHdmkC/Vois-Core-Design-System?node-id=5938-11483
// source=registry/vois/popover/popover.tsx
// component=Popover
import figma from 'figma'

export default {
  example: figma.code`<Popover><PopoverTrigger>Open</PopoverTrigger><PopoverContent>Content</PopoverContent></Popover>`,
  imports: ['import { Popover, PopoverTrigger, PopoverContent } from "@/components/ui/popover"'],
  id: 'vois-popover',
}
