// url=https://www.figma.com/design/EiD5WCIJH7gCEF87RHdmkC/Vois-Core-Design-System?node-id=3603-4785
// source=registry/vois/alert/alert.tsx
// component=Alert
import figma from 'figma'
const instance = figma.selectedInstance
const variant = instance.getEnum('States', { Info: 'info', Positive: 'positive', Notice: 'notice', Negative: 'negative', Branded: 'branded' })
const placement = instance.getEnum('Placement', { Inline: 'inline', Top: 'top', Bottom: 'bottom' })

export default {
  example: figma.code`<Alert variant="${variant}" placement="${placement}">
  <AlertTitle>Title</AlertTitle>
  <AlertDescription>Message</AlertDescription>
</Alert>`,
  imports: ['import { Alert, AlertTitle, AlertDescription } from "@/components/ui/alert"'],
  id: 'vois-alert',
}
