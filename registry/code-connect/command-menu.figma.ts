// url=https://www.figma.com/design/EiD5WCIJH7gCEF87RHdmkC/Vois-Core-Design-System?node-id=5256-7993
// source=registry/vois/command/command.tsx
// component=Command
import figma from 'figma'

export default {
  example: figma.code`<Command><CommandInput placeholder="Search" /><CommandList><CommandItem>Item</CommandItem></CommandList></Command>`,
  imports: ['import { Command, CommandInput, CommandList, CommandItem } from "@/components/ui/command"'],
  id: 'vois-command-menu',
}
