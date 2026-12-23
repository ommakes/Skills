import * as React from "react"
import { Slider, StepSlider } from "@/components/ui/slider"
import { SwatchPicker } from "@/components/ui/swatch-picker"
import {
  InspectorControlGroup, InspectorLabel, InspectorRow, InspectorSection, InspectorSectionContent, InspectorSectionTrigger, InspectorToggle,
} from "@/components/ui/inspector"
import { Input } from "@/components/ui/input"
import { AnchorPicker } from "@/components/ui/anchor-picker"
import { AngleDial, AngleField } from "@/components/ui/angle-field"
import { ColorField, ColorPicker } from "@/components/ui/color-picker"
import { GradientEditor } from "@/components/ui/gradient-editor"
import { NumberField, VectorField } from "@/components/ui/number-field"
import { RangeSlider } from "@/components/ui/range-slider"
import { SegmentedControl, SegmentedControlItem } from "@/components/ui/segmented-control"
import { RangeSliderField, SliderField } from "@/components/ui/slider-field"
import { Switch } from "@/components/ui/switch"
import { XYPad } from "@/components/ui/xy-pad"
import { gradientToCss, type Gradient } from "@/lib/color-logic"
import { PlusIcon, Row, type Story } from "../frame"

export const slider: Story = {
  title: "Slider",
  items: ["vois-slider"],
  render: ({ id }) => (
    <div className="flex max-w-md flex-col gap-6">
      <div className="flex flex-col gap-2">
        <label htmlFor={id("volume")}>Volume</label>
        <Slider id={id("volume")} defaultValue={40} getValueText={(v) => `${v} percent`} />
      </div>
      <div className="flex flex-col gap-2">
        <label htmlFor={id("muted")}>Disabled</label>
        <Slider id={id("muted")} defaultValue={70} disabled />
      </div>
    </div>
  ),
}

/**
 * The StepSlider. Its focus ring is drawn around the thumb, on an element the checker does not compare, so it reports
 * focus-visible although the ring shows (checked by eye in Chromium). The page is in the baseline, on its own.
 */
export const stepSlider: Story = {
  title: "Step slider",
  items: ["vois-slider"],
  render: ({ id }) => (
    <div className="flex max-w-md flex-col gap-2">
      <label htmlFor={id("quality")}>Quality</label>
      <StepSlider
        id={id("quality")}
        defaultValue="medium"
        steps={[
          { value: "low", label: "Low", description: "Smallest file" },
          { value: "medium", label: "Medium" },
          { value: "high", label: "High", description: "Best look" },
        ]}
      />
    </div>
  ),
}

export const swatchPicker: Story = {
  title: "Swatch picker",
  items: ["vois-swatch-picker"],
  render: ({ id }) => (
    <Row label="Colors, with a None choice">
      <span id={id("fill-label")}>Fill color</span>
      <SwatchPicker
        // The trigger shows the chosen color's name, so its accessible name must contain it: the label, then its own text.
        aria-labelledby={`${id("fill-label")} ${id("fill")}`}
        id={id("fill")}
        defaultValue="blue"
        noneLabel="None"
        groups={[
          { label: "Brand", swatches: [{ value: "blue", label: "Blue", color: "#1f6feb" }, { value: "navy", label: "Navy", color: "#0b2a5b" }] },
          { label: "Status", swatches: [{ value: "green", label: "Green", color: "#1a7f37" }, { value: "red", label: "Red", color: "#cf222e" }, { value: "amber", label: "Amber", color: "#bf8700" }] },
        ]}
      />
    </Row>
  ),
}

export const inspector: Story = {
  title: "Inspector",
  items: ["vois-inspector", "vois-collapsible"],
  render: ({ id }) => (
    <div className="max-w-xs">
      <InspectorSection>
        <InspectorSectionTrigger>Layout</InspectorSectionTrigger>
        <InspectorSectionContent>
          <div className="flex flex-col gap-3 py-3">
            <InspectorRow>
              <InspectorLabel htmlFor={id("w")}>Width</InspectorLabel>
              <Input id={id("w")} size="compact" defaultValue="320" />
            </InspectorRow>
            <InspectorRow>
              <InspectorLabel htmlFor={id("h")}>Height</InspectorLabel>
              <Input id={id("h")} size="compact" defaultValue="240" />
            </InspectorRow>
            <InspectorRow>
              <InspectorLabel htmlFor={id("clip")}>Clip content</InspectorLabel>
              <InspectorControlGroup>
                <InspectorToggle id={id("clip")} aria-label="Clip content" defaultPressed><PlusIcon /></InspectorToggle>
              </InspectorControlGroup>
            </InspectorRow>
          </div>
        </InspectorSectionContent>
      </InspectorSection>
      <InspectorSection defaultOpen={false}>
        <InspectorSectionTrigger>Effects</InspectorSectionTrigger>
        <InspectorSectionContent>
          <p className="py-3">No effects yet.</p>
        </InspectorSectionContent>
      </InspectorSection>
    </div>
  ),
}

function PriceRange({ disabled }: { disabled?: boolean }) {
  const [value, setValue] = React.useState<[number, number]>([40, 160])
  return (
    <div className="flex flex-col">
      <div className="flex justify-between">
        <span>{disabled ? "Disabled" : "Price"}</span>
        <output data-slot="range-output">${value[0]} to ${value[1]}</output>
      </div>
      <RangeSlider
        aria-label={disabled ? "Disabled price" : "Price"}
        startLabel="Lowest price"
        endLabel="Highest price"
        min={0}
        max={200}
        step={10}
        minGap={20}
        value={value}
        onValueChange={setValue}
        getValueText={(v) => `$${v}`}
        disabled={disabled}
      />
    </div>
  )
}

export const rangeSlider: Story = {
  title: "Range slider",
  items: ["vois-range-slider"],
  render: () => (
    <div className="flex max-w-md flex-col gap-6">
      <PriceRange />
      <PriceRange disabled />
    </div>
  ),
}

export const sliderField: Story = {
  title: "Slider field",
  items: ["vois-slider-field"],
  render: () => (
    <div className="flex max-w-xs flex-col gap-6">
      <div className="flex flex-col gap-2">
        <SliderField label="Radius" defaultValue={24} max={64} unit="px" />
        <SliderField label="Scale" defaultValue={1.2} min={0} max={3} step={0.1} />
        <SliderField label="Columns" defaultValue={3} min={1} max={8} />
        <RangeSliderField label="Fade" defaultValue={[20, 80]} unit="%" />
        <SliderField label="Disabled" defaultValue={40} disabled />
      </div>
      <div className="flex flex-col gap-2">
        <SliderField size="compact" label="Opacity" defaultValue={80} unit="%" />
        <SliderField size="compact" label="Empty" defaultValue={0} />
        <SliderField size="compact" label="Full" defaultValue={100} ticks={false} />
        <RangeSliderField size="compact" label="Trim" defaultValue={[10, 45]} />
      </div>
    </div>
  ),
}

export const numberField: Story = {
  title: "Number field",
  items: ["vois-number-field"],
  render: ({ id }) => (
    <div className="flex max-w-xs flex-col gap-6">
      <Row label="With buttons">
        <label htmlFor={id("guests")}>Guests</label>
        <NumberField id={id("guests")} defaultValue={2} min={1} max={8} decreaseLabel="Fewer guests" increaseLabel="More guests" className="w-36" />
      </Row>
      <Row label="Compact, at its lowest value">
        <NumberField aria-label="Count" size="compact" defaultValue={1} min={1} max={8} className="w-28" />
      </Row>
      <Row label="Drag the mark, with a unit">
        <NumberField aria-label="Width" size="compact" buttons={false} prefix="W" unit="px" defaultValue={320} min={0} className="w-28" />
      </Row>
      <Row label="Error and disabled">
        <NumberField aria-label="Seats" defaultValue={12} aria-invalid className="w-36" />
        <NumberField aria-label="Locked seats" defaultValue={4} disabled className="w-36" />
      </Row>
      <Row label="Axes, kept in proportion">
        <VectorField
          aria-label="Scale"
          axes={[{ mark: "X", label: "Scale X" }, { mark: "Y", label: "Scale Y" }, { mark: "Z", label: "Scale Z" }]}
          defaultValue={[1, 1, 0.5]}
          min={0}
          max={3}
          step={0.01}
          linkable
          defaultLinked
        />
      </Row>
    </div>
  ),
}

export const xyPad: Story = {
  title: "XY pad",
  items: ["vois-xy-pad"],
  render: () => (
    <div className="flex flex-wrap items-start gap-6">
      <div className="w-60">
        <XYPad
          aria-label="Character"
          x={{ label: "Quiet to bold" }}
          y={{ label: "Compact to airy" }}
          edges={{ top: "Airy", right: "Bold", bottom: "Compact", left: "Quiet" }}
        />
      </div>
      <div className="w-32">
        <XYPad aria-label="Shadow offset" x={{ label: "Offset X", min: -20, max: 20, unit: "px" }} y={{ label: "Offset Y", min: -20, max: 20, unit: "px" }} defaultValue={{ x: -8, y: 10 }} />
      </div>
      <div className="w-32">
        <XYPad aria-label="Disabled pad" x={{ label: "X" }} y={{ label: "Y" }} disabled />
      </div>
    </div>
  ),
}

export const angleField: Story = {
  title: "Angle field",
  items: ["vois-angle-field"],
  render: () => (
    <div className="flex flex-col gap-6">
      <Row label="Field">
        <AngleField aria-label="Tilt" defaultValue={35} className="w-32" />
        <AngleField aria-label="Locked tilt" defaultValue={120} disabled className="w-32" />
      </Row>
      <Row label="Dial">
        <AngleDial aria-label="Light direction" size="large" defaultValue={315} />
        <AngleDial aria-label="Rotation" defaultValue={90} />
        <AngleDial aria-label="Small rotation" size="compact" defaultValue={0} />
        <AngleDial aria-label="Locked rotation" size="large" defaultValue={45} disabled />
      </Row>
    </div>
  ),
}

export const anchorPicker: Story = {
  title: "Anchor picker",
  items: ["vois-anchor-picker"],
  render: () => (
    <Row label="Origin, and a disabled one">
      <AnchorPicker aria-label="Transform origin" />
      <AnchorPicker aria-label="Locked origin" defaultValue="right top" disabled />
    </Row>
  ),
}

const SAVED = [
  { label: "Coral", color: "#da6979" },
  { label: "Navy", color: "#283568" },
  { label: "Sand", color: "#ffce82" },
  { label: "Smoke, half see-through", color: "#5b5b5b80" },
]

export const colorPicker: Story = {
  title: "Color picker",
  items: ["vois-color-picker"],
  states: { open: { expect: "[data-slot=color-field-content][data-state=open]" } },
  render: ({ state, id }) =>
    state === "open" ? (
      <OpenColorField id={id("accent")} />
    ) : (
      <div className="flex flex-wrap items-start gap-6">
        <div className="w-60">
          <ColorPicker aria-label="Accent color" defaultValue="#1f6feb" alpha swatches={SAVED} />
        </div>
        <div className="flex w-44 flex-col gap-3">
          <span id={id("accent-label")}>Accent</span>
          <ColorField id={id("accent")} aria-labelledby={`${id("accent-label")} ${id("accent")}`} panelLabel="Accent color" defaultValue="#da6979cc" alpha />
          <span id={id("locked-label")}>Disabled</span>
          <ColorField id={id("locked")} aria-labelledby={`${id("locked-label")} ${id("locked")}`} panelLabel="Locked color" defaultValue="#283568" disabled />
        </div>
      </div>
    ),
}

// Opens the field on load, so the check sees the popover.
function OpenColorField({ id }: { id: string }) {
  const ref = React.useRef<HTMLButtonElement>(null)
  React.useEffect(() => ref.current?.click(), [])
  return (
    <div className="w-44">
      <ColorField ref={ref} id={id} aria-label="Accent color, #1f6feb" panelLabel="Accent color" defaultValue="#1f6feb" swatches={SAVED} />
    </div>
  )
}

const SUNSET: Gradient = {
  type: "linear",
  angle: 120,
  stops: [
    { id: "a", color: "#283568", position: 0 },
    { id: "b", color: "#da6979", position: 55 },
    { id: "c", color: "#ffce82", position: 100 },
  ],
}

export const gradientEditor: Story = {
  title: "Gradient editor",
  items: ["vois-gradient-editor"],
  render: () => <GradientDemo />,
}

function GradientDemo() {
  const [value, setValue] = React.useState(SUNSET)
  return (
    <div className="flex flex-wrap items-start gap-6">
      <div className="w-72">
        <GradientEditor aria-label="Cover fill" value={value} onValueChange={setValue} />
      </div>
      <div data-slot="gradient-preview" className="size-40 rounded-[var(--radius-large-container)]" style={{ background: gradientToCss(value) }} />
    </div>
  )
}

/**
 * The controls together in an inspector, as a tool for tuning a card would use them. It is the page to compare with other
 * control panels, and it checks that one row fits the next.
 */
export const controlPanel: Story = {
  title: "Control panel",
  items: ["vois-inspector", "vois-slider-field", "vois-number-field", "vois-angle-field", "vois-anchor-picker", "vois-color-picker", "vois-xy-pad"],
  render: ({ id }) => <ControlPanelDemo id={id} />,
}

function ControlPanelDemo({ id }: { id: (name: string) => string }) {
  const [radius, setRadius] = React.useState(24)
  const [opacity, setOpacity] = React.useState(100)
  const [color, setColor] = React.useState("#1f6feb")
  const [tilt, setTilt] = React.useState(8)
  const [offset, setOffset] = React.useState({ x: 0, y: -12 })
  const [blur, setBlur] = React.useState(32)
  const [origin, setOrigin] = React.useState<React.ComponentProps<typeof AnchorPicker>["value"]>("center")
  const [scale, setScale] = React.useState([1, 1])
  return (
    <div className="flex flex-wrap items-center gap-10">
      <div className="w-80 rounded-[var(--radius-small-container)] border border-[color:var(--border-pretty)] bg-[color:var(--bg-card)] px-4">
        <InspectorSection>
          <InspectorSectionTrigger>Shape</InspectorSectionTrigger>
          <InspectorSectionContent>
            <SliderField size="compact" label="Radius" value={radius} onValueChange={setRadius} max={64} unit="px" />
            <SliderField size="compact" label="Opacity" value={opacity} onValueChange={setOpacity} unit="%" />
            <InspectorRow>
              <InspectorLabel htmlFor={id("fill")}>Fill</InspectorLabel>
              <ColorField id={id("fill")} aria-label={`Fill, ${color}`} panelLabel="Fill" value={color} onValueChange={setColor} />
            </InspectorRow>
            <InspectorRow>
              <InspectorLabel id={id("clip")}>Clip</InspectorLabel>
              <div className="flex justify-end"><Switch aria-labelledby={id("clip")} defaultChecked /></div>
            </InspectorRow>
          </InspectorSectionContent>
        </InspectorSection>
        <InspectorSection>
          <InspectorSectionTrigger>Transform</InspectorSectionTrigger>
          <InspectorSectionContent>
            <InspectorRow>
              <InspectorLabel htmlFor={id("tilt")}>Tilt</InspectorLabel>
              <AngleField id={id("tilt")} aria-label="Tilt" value={tilt} onValueChange={setTilt} />
            </InspectorRow>
            <InspectorRow>
              <InspectorLabel id={id("scale")}>Scale</InspectorLabel>
              <VectorField aria-labelledby={id("scale")} axes={[{ mark: "X", label: "Scale X" }, { mark: "Y", label: "Scale Y" }]} value={scale} onValueChange={setScale} min={0} max={2} step={0.05} linkable defaultLinked />
            </InspectorRow>
            <InspectorRow className="items-start">
              <InspectorLabel id={id("origin")} className="py-1.5">Origin</InspectorLabel>
              <AnchorPicker aria-labelledby={id("origin")} value={origin} onValueChange={setOrigin} />
            </InspectorRow>
          </InspectorSectionContent>
        </InspectorSection>
        <InspectorSection>
          <InspectorSectionTrigger>Shadow</InspectorSectionTrigger>
          <InspectorSectionContent>
            <SliderField size="compact" label="Blur" value={blur} onValueChange={setBlur} max={80} unit="px" />
            <RangeSliderField size="compact" label="Fade" defaultValue={[20, 80]} unit="%" />
            <InspectorRow className="items-start">
              <InspectorLabel id={id("offset")} className="py-1.5">Offset</InspectorLabel>
              <XYPad aria-labelledby={id("offset")} x={{ label: "Offset X", min: -40, max: 40, unit: "px" }} y={{ label: "Offset Y", min: -40, max: 40, unit: "px" }} value={offset} onValueChange={setOffset} />
            </InspectorRow>
            <InspectorRow>
              <InspectorLabel id={id("layout")}>Layers</InspectorLabel>
              <NumberField aria-labelledby={id("layout")} size="compact" defaultValue={3} min={1} max={8} />
            </InspectorRow>
            <SegmentedControl aria-label="Blend" defaultValue="soft" className="w-full [&>*]:flex-1">
              <SegmentedControlItem value="soft">Soft</SegmentedControlItem>
              <SegmentedControlItem value="hard">Hard</SegmentedControlItem>
            </SegmentedControl>
          </InspectorSectionContent>
        </InspectorSection>
      </div>
      <div
        data-slot="control-panel-preview"
        className="size-40"
        style={{
          background: color,
          borderRadius: radius,
          opacity: opacity / 100,
          transformOrigin: origin,
          transform: `rotate(${tilt}deg) scale(${scale.join(", ")})`,
          boxShadow: `${offset.x}px ${-offset.y}px ${blur}px color-mix(in oklab, var(--bg-always-dark) 30%, transparent)`,
        }}
      />
    </div>
  )
}
