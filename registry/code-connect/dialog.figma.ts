// url=https://www.figma.com/design/EiD5WCIJH7gCEF87RHdmkC/Vois-Core-Design-System?node-id=3613-6593
// source=registry/vois/dialog/dialog.tsx
// component=Dialog
import figma from 'figma'

export default {
  example: figma.code`<Dialog><DialogTrigger>Open</DialogTrigger><DialogContent><DialogTitle>Title</DialogTitle></DialogContent></Dialog>`,
  imports: ['import { Dialog, DialogTrigger, DialogContent, DialogTitle } from "@/components/ui/dialog"'],
  id: 'vois-dialog',
}
