// url=https://www.figma.com/design/EiD5WCIJH7gCEF87RHdmkC/Vois-Core-Design-System?node-id=9920-2073
// source=registry/vois/table/table.tsx
// component=TableCell
import figma from 'figma'
const instance = figma.selectedInstance
const align = instance.getBoolean('Align Right', { true: ' align="end"', false: '' })
const leading = instance.getBoolean('Leading Checkbox', { true: ' leading={<Checkbox aria-label="Select row" />}', false: '' })

// align="end" sets the value in the mono font. For right-aligned words, add numeric={false}.
// Density is set once, on <Table density>: 32, 44 or 56. In a Card the first and last cells take its padding by themselves. A selected row is <TableRow data-state="selected">.
export default {
  example: figma.code`<TableCell${align}${leading}>Value</TableCell>`,
  imports: ['import { TableCell } from "@/components/ui/table"'],
  id: 'vois-table-cell',
}
