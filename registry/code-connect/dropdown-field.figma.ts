// url=https://www.figma.com/design/EiD5WCIJH7gCEF87RHdmkC/Vois-Core-Design-System?node-id=3414-6634
// source=registry/vois/select/select.tsx
// component=Select
import figma from 'figma'

export default {
  example: figma.code`<Select><SelectTrigger aria-label="Month"><SelectValue placeholder="Select" /></SelectTrigger><SelectContent><SelectItem value="a">Option</SelectItem></SelectContent></Select>`,
  imports: ['import { Select, SelectTrigger, SelectValue, SelectContent, SelectItem } from "@/components/ui/select"'],
  id: 'vois-dropdown-field',
}
