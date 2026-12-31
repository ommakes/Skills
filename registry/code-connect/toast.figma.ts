// url=https://www.figma.com/design/EiD5WCIJH7gCEF87RHdmkC/Vois-Core-Design-System?node-id=1391-2170
// source=registry/vois/toast/toast.tsx
// component=ToastProvider
import figma from 'figma'

export default {
  example: figma.code`<ToastProvider><Toast><ToastTitle>Saved</ToastTitle></Toast><ToastViewport /></ToastProvider>`,
  imports: ['import { ToastProvider, Toast, ToastTitle, ToastViewport } from "@/components/ui/toast"'],
  id: 'vois-toast',
}
