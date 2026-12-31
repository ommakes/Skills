// url=https://www.figma.com/design/EiD5WCIJH7gCEF87RHdmkC/Vois-Core-Design-System?node-id=5188-14596
// source=registry/vois/menubar/menubar.tsx
// component=Menubar
import figma from 'figma'

export default {
  example: figma.code`<Menubar><MenubarMenu><MenubarTrigger>File</MenubarTrigger><MenubarContent><MenubarItem>New</MenubarItem></MenubarContent></MenubarMenu></Menubar>`,
  imports: ['import { Menubar, MenubarMenu, MenubarTrigger, MenubarContent, MenubarItem } from "@/components/ui/menubar"'],
  id: 'vois-menubar',
}
