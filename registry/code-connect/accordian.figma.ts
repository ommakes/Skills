// url=https://www.figma.com/design/EiD5WCIJH7gCEF87RHdmkC/Vois-Core-Design-System?node-id=4508-6933
// source=registry/vois/accordion/accordion.tsx
// component=Accordion
import figma from 'figma'

export default {
  example: figma.code`<Accordion type="single" collapsible><AccordionItem value="a"><AccordionTrigger>Title</AccordionTrigger><AccordionContent>Content</AccordionContent></AccordionItem></Accordion>`,
  imports: ['import { Accordion, AccordionItem, AccordionTrigger, AccordionContent } from "@/components/ui/accordion"'],
  id: 'vois-accordian',
}
