import { dataTable } from "./data-table"
import type { Story } from "../frame"
import { chart } from "./chart"
import { table } from "./table"
import { button, buttonDestructive, iconButton } from "./button"
import { input, inputOtp, specializedInputs, textarea } from "./inputs"
import { checkbox, radioGroup, switchStory } from "./toggles"
import { alert, avatar, avatarUpload, badge, carousel, progress, separator, spinner, tooltip } from "./display"
import { choiceCard, choiceCardDisabled, choiceList, combobox, segmentedControl, select, selectPlaceholder, stepper, tabs, toggleGroup } from "./choosing"
import { anchorPicker, angleField, colorPicker, controlPanel, gradientEditor, inspector, numberField, rangeSlider, slider, sliderField, stepSlider, swatchPicker, xyPad } from "./controls"
import { questionnaire, questionnaireNps } from "./questionnaire"
import { alertDialog, command, commandSeparator, dialog, drawer, dropdownMenu, hoverCard, popover } from "./overlays"
import { calendar, menubar, navigationMenu, pagination } from "./navigation"
import { toast } from "./feedback"
import { pageGrid, panel, panelLayout, resizable } from "./layout"
import { amountField, buttonCollapse, cardStack, iconMorph, sharedElementStory, trayGrow, trayMove, sendJourney, numberRoll, sendFlow, textMorph } from "./motion"
import { accordion, buttonGroup, card, cardDisabled, collapsible, inputGroup, scrollArea } from "./containers"

/** Page id (the path) -> story. The id is also the surface id in vois-render.json, so keep it lowercase with dashes. */
export const STORIES: Record<string, Story> = {
  alert,
  accordion,
  chart,
  "data-table": dataTable,
  table,
  "alert-dialog": alertDialog,
  "amount-field": amountField,
  "anchor-picker": anchorPicker,
  "angle-field": angleField,
  avatar,
  "avatar-upload": avatarUpload,
  badge,
  button,
  "button-destructive": buttonDestructive,
  "button-group": buttonGroup,
  calendar,
  card,
  carousel,
  "card-disabled": cardDisabled,
  "choice-card": choiceCard,
  "choice-card-disabled": choiceCardDisabled,
  "choice-list": choiceList,
  checkbox,
  collapsible,
  "color-picker": colorPicker,
  "control-panel": controlPanel,
  command,
  combobox,
  "command-separator": commandSeparator,
  dialog,
  drawer,
  "dropdown-menu": dropdownMenu,
  "gradient-editor": gradientEditor,
  "hover-card": hoverCard,
  "icon-button": iconButton,
  "icon-morph": iconMorph,
  input,
  "specialized-inputs": specializedInputs,
  inspector,
  "input-group": inputGroup,
  "input-otp": inputOtp,
  menubar,
  "navigation-menu": navigationMenu,
  "number-field": numberField,
  "number-roll": numberRoll,
  "page-grid": pageGrid,
  pagination,
  panel,
  "panel-layout": panelLayout,
  popover,
  questionnaire,
  "questionnaire-nps": questionnaireNps,
  "radio-group": radioGroup,
  "range-slider": rangeSlider,
  resizable,
  "scroll-area": scrollArea,
  "segmented-control": segmentedControl,
  select,
  "select-placeholder": selectPlaceholder,
  "send-flow": sendFlow,
  "button-collapse": buttonCollapse,
  "shared-element": sharedElementStory,
  "tray-grow": trayGrow,
  "tray-move": trayMove,
  "send-journey": sendJourney,
  "card-stack": cardStack,
  slider,
  "slider-field": sliderField,
  progress,
  separator,
  spinner,
  stepper,
  "toggle-group": toggleGroup,
  "step-slider": stepSlider,
  switch: switchStory,
  "swatch-picker": swatchPicker,
  "text-morph": textMorph,
  tabs,
  textarea,
  toast,
  tooltip,
  "xy-pad": xyPad,
}
