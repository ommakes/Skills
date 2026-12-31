// url=https://www.figma.com/design/EiD5WCIJH7gCEF87RHdmkC/Vois-Core-Design-System?node-id=8080-2089
// source=registry/vois/card/card.tsx
// component=Card
import figma from 'figma'

export default {
  example: figma.code`<Card><CardHeader><CardTitle>Title</CardTitle></CardHeader><CardContent>Content</CardContent></Card>`,
  imports: ['import { Card, CardHeader, CardTitle, CardContent } from "@/components/ui/card"'],
  id: 'vois-card',
}
