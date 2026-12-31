// url=https://www.figma.com/design/EiD5WCIJH7gCEF87RHdmkC/Vois-Core-Design-System?node-id=8084-6370
// source=registry/vois/tabs/tabs.tsx
// component=Tabs
import figma from 'figma'

export default {
  example: figma.code`<Tabs defaultValue="a"><TabsList><TabsTrigger value="a">Tab</TabsTrigger></TabsList><TabsContent value="a">Content</TabsContent></Tabs>`,
  imports: ['import { Tabs, TabsList, TabsTrigger, TabsContent } from "@/components/ui/tabs"'],
  id: 'vois-tabs',
}
