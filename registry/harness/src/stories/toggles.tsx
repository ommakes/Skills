import { Checkbox } from "@/components/ui/checkbox"
import { Switch } from "@/components/ui/switch"
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group"
import { Field, FieldContent, FieldControl, FieldDescription, FieldLabel } from "@/components/ui/field"
import { Row, type Story } from "../frame"

export const checkbox: Story = {
  title: "Checkbox",
  items: ["vois-checkbox", "vois-field"],
  render: ({ id }) => (
    <div className="flex max-w-md flex-col gap-4">
      <Field orientation="horizontal" controlId={id("news")}>
        <FieldControl><Checkbox /></FieldControl>
        <FieldContent>
          <FieldLabel>Send me the newsletter</FieldLabel>
          <FieldDescription>One email a month.</FieldDescription>
        </FieldContent>
      </Field>
      <Field orientation="horizontal" controlId={id("terms")}>
        <FieldControl><Checkbox defaultChecked /></FieldControl>
        <FieldContent><FieldLabel>I accept the terms</FieldLabel></FieldContent>
      </Field>
      <Field orientation="horizontal" controlId={id("some")}>
        <FieldControl><Checkbox checked="indeterminate" /></FieldControl>
        <FieldContent><FieldLabel>Some items selected</FieldLabel></FieldContent>
      </Field>
      <Field orientation="horizontal" controlId={id("off")}>
        <FieldControl><Checkbox disabled /></FieldControl>
        <FieldContent><FieldLabel>Unavailable</FieldLabel></FieldContent>
      </Field>
      <Field orientation="horizontal" controlId={id("off-on")}>
        <FieldControl><Checkbox disabled defaultChecked /></FieldControl>
        <FieldContent><FieldLabel>Unavailable and checked</FieldLabel></FieldContent>
      </Field>
      <Row label="Compact and error">
        <Checkbox size="compact" aria-label="Compact checkbox" />
        <Checkbox aria-invalid="true" defaultChecked aria-label="Invalid checkbox" />
        <Checkbox aria-invalid="true" checked="indeterminate" aria-label="Invalid mixed checkbox" />
        <Checkbox aria-invalid="true" size="compact" defaultChecked aria-label="Invalid compact checkbox" />
        <Checkbox aria-invalid="true" aria-label="Invalid empty checkbox" />
      </Row>
    </div>
  ),
}

export const switchStory: Story = {
  title: "Switch",
  items: ["vois-switch", "vois-field"],
  render: ({ id }) => (
    <div className="flex max-w-md flex-col gap-4">
      <Field orientation="horizontal" controlId={id("wifi")}>
        <FieldControl><Switch /></FieldControl>
        <FieldContent><FieldLabel>Wi-Fi</FieldLabel></FieldContent>
      </Field>
      <Field orientation="horizontal" controlId={id("sync")}>
        <FieldControl><Switch defaultChecked /></FieldControl>
        <FieldContent>
          <FieldLabel>Sync across devices</FieldLabel>
          <FieldDescription>Uses mobile data when Wi-Fi is off.</FieldDescription>
        </FieldContent>
      </Field>
      <Field orientation="horizontal" controlId={id("beta")}>
        <FieldControl><Switch disabled /></FieldControl>
        <FieldContent><FieldLabel>Beta features (disabled)</FieldLabel></FieldContent>
      </Field>
      <Row label="Sizes">
        <Switch aria-label="Default size" />
        <Switch size="compact" aria-label="Compact size" />
        <Switch size="native" aria-label="Native size" />
      </Row>
      <Row label="I/O and error">
        <Switch showIO aria-label="Show markings" />
        <Switch showIO defaultChecked aria-label="Marked on" />
        <Switch aria-invalid="true" defaultChecked aria-label="Invalid switch" />
        <Switch aria-invalid="true" size="compact" defaultChecked aria-label="Invalid compact switch" />
        <Switch aria-invalid="true" size="native" defaultChecked aria-label="Invalid native switch" />
        <Switch aria-invalid="true" aria-label="Invalid off switch" />
      </Row>
    </div>
  ),
}

export const radioGroup: Story = {
  title: "Radio group",
  items: ["vois-radio-group", "vois-field"],
  render: ({ id }) => (
    <div className="flex max-w-md flex-col gap-6">
      <RadioGroup defaultValue="monthly" aria-label="Billing period">
        <Field orientation="horizontal" controlId={id("monthly")}>
          <FieldControl><RadioGroupItem value="monthly" /></FieldControl>
          <FieldContent><FieldLabel>Monthly</FieldLabel></FieldContent>
        </Field>
        <Field orientation="horizontal" controlId={id("yearly")}>
          <FieldControl><RadioGroupItem value="yearly" /></FieldControl>
          <FieldContent>
            <FieldLabel>Yearly</FieldLabel>
            <FieldDescription>Two months free.</FieldDescription>
          </FieldContent>
        </Field>
        <Field orientation="horizontal" controlId={id("compact")}>
          <FieldControl><RadioGroupItem size="compact" value="compact" /></FieldControl>
          <FieldContent><FieldLabel>Compact option</FieldLabel></FieldContent>
        </Field>
        <Field orientation="horizontal" controlId={id("invalid")}>
          <FieldControl><RadioGroupItem aria-invalid="true" value="invalid" /></FieldControl>
          <FieldContent><FieldLabel>Invalid option</FieldLabel></FieldContent>
        </Field>
        <Field orientation="horizontal" controlId={id("never")}>
          <FieldControl><RadioGroupItem value="never" disabled /></FieldControl>
          <FieldContent><FieldLabel>Never (disabled)</FieldLabel></FieldContent>
        </Field>
      </RadioGroup>
      <RadioGroup defaultValue="wrong" aria-label="Invalid, selected">
        <RadioGroupItem aria-invalid="true" value="wrong" aria-label="Invalid radio" />
      </RadioGroup>
      <RadioGroup defaultValue="wrong" aria-label="Invalid, selected, compact">
        <RadioGroupItem aria-invalid="true" size="compact" value="wrong" aria-label="Invalid compact radio" />
      </RadioGroup>
    </div>
  ),
}
