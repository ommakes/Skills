// url=https://www.figma.com/design/EiD5WCIJH7gCEF87RHdmkC/Vois-Core-Design-System?node-id=8574-4433
// source=registry/vois/range-slider/range-slider.tsx
// component=RangeSlider
import figma from 'figma'

export default {
  example: figma.code`<RangeSlider startLabel="Minimum price" endLabel="Maximum price" defaultValue={[20, 80]} />`,
  imports: ['import { RangeSlider } from "@/components/ui/range-slider"'],
  id: 'vois-range-slider',
}
