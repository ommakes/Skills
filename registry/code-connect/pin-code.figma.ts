// url=https://www.figma.com/design/EiD5WCIJH7gCEF87RHdmkC/Vois-Core-Design-System?node-id=2263-3248
// source=registry/vois/input-otp/input-otp.tsx
// component=InputOTP
import figma from 'figma'

export default {
  example: figma.code`<InputOTP maxLength={4}><InputOTPGroup><InputOTPSlot index={0} /><InputOTPSlot index={1} /><InputOTPSlot index={2} /><InputOTPSlot index={3} /></InputOTPGroup></InputOTP>`,
  imports: ['import { InputOTP, InputOTPGroup, InputOTPSlot } from "@/components/ui/input-otp"'],
  id: 'vois-pin-code',
}
