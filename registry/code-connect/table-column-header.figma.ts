// url=https://www.figma.com/design/EiD5WCIJH7gCEF87RHdmkC/Vois-Core-Design-System?node-id=9921-2063
// source=registry/vois/table/table.tsx
// component=TableHead
import figma from 'figma'
const instance = figma.selectedInstance
const label = instance.getString('Label')
const align = instance.getBoolean('Align Right', { true: ' align="end"', false: '' })
const sort = instance.getEnum('Sort', { None: 'none', Ascending: 'ascending', Descending: 'descending' })
const sorting = instance.getBoolean('Sortable', { true: ` sort="${sort}" onSort={() => {}}`, false: '' })

// Density is set once, on <Table density>. Has Filter and Resizable are not built in.
export default {
  example: figma.code`<TableHead${align}${sorting}>${label}</TableHead>`,
  imports: ['import { TableHead } from "@/components/ui/table"'],
  id: 'vois-table-column-header',
}
