// DS-COMPONENT-009: a design-system component restyled where it is used. A Button, Input, Badge or Card gets its
// color, corner radius and shadow from its own variants; `<Button className="bg-positive rounded-full">` replaces them
// for one caller, so the screens drift apart. Layout classes (margin, width, flex, grid, padding, type size) are fine.
//
// What it reads, and what it cannot see, is in ../references/hooks.md. Helpers are kept here because registry.mjs
// imports this file.

import { openingTags } from "./jsx-tags.mjs";
import { finding } from "./check-utils.mjs";

/**
 * The components whose look is theirs: each draws its own fill, edge, corner or shadow in registry/vois/<item>.
 * Keyed by registry item. detect.test.mjs checks that every component the registry exports is in this list or in
 * OPEN, so a new component has to be put on one side.
 */
export const CLOSED = {
  accordion: ["AccordionItem", "AccordionTrigger"],
  alert: ["Alert", "AlertAction"],
  "alert-dialog": ["AlertDialogOverlay", "AlertDialogContent", "AlertDialogAction", "AlertDialogCancel"],
  "anchor-picker": ["AnchorPicker"],
  "angle-field": ["AngleDial"],
  avatar: ["Avatar", "AvatarFallback"],
  badge: ["Badge"],
  button: ["Button"],
  "button-group": ["ButtonGroupText", "ButtonGroupSeparator"],
  calendar: ["Calendar", "CalendarDayButton"],
  card: ["Card"],
  carousel: ["CarouselPrevious", "CarouselNext"],
  chart: ["ChartTooltipContent"],
  checkbox: ["Checkbox"],
  "choice-card": ["ChoiceCardItem"],
  "choice-list": ["ChoiceListItem"],
  "color-picker": ["ColorField"],
  combobox: ["Combobox"],
  command: ["CommandDialog", "CommandItem", "CommandSeparator"],
  dialog: ["DialogOverlay", "DialogContent"],
  drawer: ["DrawerOverlay", "DrawerContent"],
  "dropdown-menu": ["DropdownMenuContent", "DropdownMenuItem", "DropdownMenuCheckboxItem", "DropdownMenuRadioItem", "DropdownMenuSeparator", "DropdownMenuSubTrigger", "DropdownMenuSubContent"],
  "hover-card": ["HoverCardContent"],
  "icon-button": ["IconButton"],
  input: ["Input"],
  "input-group": ["InputGroup", "InputGroupButton", "InputGroupPasswordToggle"],
  "input-otp": ["InputOTPSlot", "InputOTPSeparator"],
  inspector: ["InspectorToggle"],
  menubar: ["Menubar", "MenubarTrigger", "MenubarContent", "MenubarItem", "MenubarCheckboxItem", "MenubarRadioItem", "MenubarSeparator", "MenubarSubTrigger", "MenubarSubContent"],
  "navigation-menu": ["NavigationMenuTrigger", "NavigationMenuLink", "NavigationMenuHero", "NavigationMenuViewport"],
  "number-field": ["NumberField"],
  pagination: ["PaginationLink", "PaginationPrevious", "PaginationNext"],
  panel: ["Panel"],
  "panel-layout": ["PanelLayoutPanel"],
  popover: ["PopoverContent"],
  progress: ["Progress"],
  "radio-group": ["RadioGroupItem"],
  "range-slider": ["RangeSlider"],
  resizable: ["ResizableHandle"],
  "segmented-control": ["SegmentedControl", "SegmentedControlItem"],
  select: ["SelectTrigger", "SelectContent", "SelectItem", "SelectSeparator"],
  separator: ["Separator"],
  slider: ["Slider", "StepSlider"],
  "slider-field": ["SliderField", "RangeSliderField"],
  "specialized-inputs": ["EmailInput", "PhoneInput", "UrlInput", "UsZipCodeInput", "PersonNameInput", "VinInput", "MoneyInput", "PercentInput", "SsnInput", "DriversLicenseInput"],
  "swatch-picker": ["SwatchPicker"],
  switch: ["Switch"],
  table: ["TableHead"],
  tabs: ["TabsList", "TabsTrigger"],
  textarea: ["Textarea"],
  toast: ["Toast", "ToastAction", "ToastClose"],
  "toggle-group": ["ToggleGroupItem"],
  tooltip: ["TooltipContent"],
  tray: ["Tray"],
  "xy-pad": ["XYPad"],
};

/**
 * The components a caller may give a surface or a text color: they draw nothing themselves (Dialog, ScrollArea), they
 * take the look of the place they sit in (Command, SharedElement), or they are text and layout slots (CardTitle).
 */
export const OPEN = {
  accordion: ["Accordion", "AccordionContent"],
  alert: ["AlertTitle", "AlertDescription"],
  "alert-dialog": ["AlertDialog", "AlertDialogTrigger", "AlertDialogPortal", "AlertDialogHeader", "AlertDialogFooter", "AlertDialogTitle", "AlertDialogDescription"],
  "amount-field": ["AmountField"],
  "angle-field": ["AngleField"],
  avatar: ["AvatarImage"],
  "avatar-group": ["AvatarGroup"],
  "avatar-upload": ["AvatarUpload"],
  "button-group": ["ButtonGroup"],
  card: ["CardHeader", "CardTitle", "CardDescription", "CardAction", "CardContent", "CardFooter", "CardLink"],
  "card-stack": ["CardStack", "CardStackHeader"],
  carousel: ["Carousel", "CarouselContent", "CarouselItem"],
  chart: ["ChartContainer", "ChartTooltip", "ChartLegend", "ChartLegendContent", "ChartTable", "ChartSkeleton", "ChartMessage"],
  "choice-list": ["ChoiceRadioGroup", "ChoiceCheckboxGroup", "ChoiceControl"],
  collapsible: ["Collapsible", "CollapsibleTrigger", "CollapsibleContent"],
  "color-picker": ["ColorPicker"],
  command: ["Command", "CommandInput", "CommandList", "CommandEmpty", "CommandGroup", "CommandShortcut"],
  "data-table": ["DataTable", "MiddleTruncate", "CellPreview", "SortIcon"],
  dialog: ["Dialog", "DialogTrigger", "DialogPortal", "DialogClose", "DialogHeader", "DialogBody", "DialogFooter", "DialogTitle", "DialogDescription"],
  drawer: ["Drawer", "DrawerTrigger", "DrawerPortal", "DrawerClose", "DrawerHeader", "DrawerBody", "DrawerFooter", "DrawerTitle", "DrawerDescription"],
  "dropdown-menu": ["DropdownMenu", "DropdownMenuPortal", "DropdownMenuTrigger", "DropdownMenuGroup", "DropdownMenuLabel", "DropdownMenuRadioGroup", "DropdownMenuShortcut", "DropdownMenuSub"],
  field: ["Field", "FieldContent", "FieldControl", "FieldDescription", "FieldError", "FieldGroup", "FieldLabel", "FieldLegend", "FieldSet", "FieldTitle"],
  filters: ["Filters", "FilterChips"],
  "gradient-editor": ["GradientEditor"],
  "hover-card": ["HoverCard", "HoverCardTrigger"],
  "icon-morph": ["IconMorph"],
  "input-group": ["InputGroupAddon", "InputGroupText", "InputGroupInput", "InputGroupSearchIcon", "InputGroupEmailIcon", "InputGroupLinkIcon", "InputGroupClearIcon"],
  "input-otp": ["InputOTP", "InputOTPGroup"],
  inspector: ["InspectorSection", "InspectorSectionTrigger", "InspectorSectionContent", "InspectorRow", "InspectorLabel", "InspectorControlGroup"],
  menubar: ["MenubarPortal", "MenubarMenu", "MenubarGroup", "MenubarLabel", "MenubarShortcut", "MenubarRadioGroup", "MenubarSub"],
  "navigation-menu": ["NavigationMenu", "NavigationMenuList", "NavigationMenuItem", "NavigationMenuContent", "NavigationMenuTitle", "NavigationMenuDescription"],
  "number-field": ["VectorField"],
  "number-roll": ["NumberRoll"],
  "page-grid": ["CollectionGrid", "CollectionGridItem", "PageFrame"],
  pagination: ["Pagination", "PaginationContent", "PaginationItem", "PaginationEllipsis"],
  panel: ["PanelHeader", "PanelTitle", "PanelDescription", "PanelContent", "PanelFooter"],
  "panel-layout": ["PanelLayout", "PanelLayoutMain"],
  popover: ["Popover", "PopoverTrigger", "PopoverAnchor", "PopoverClose"],
  questionnaire: ["ChoiceGroup", "FieldShell", "LikertBattery", "LikertScale", "PollResults", "Question", "TapToRank"],
  "radio-group": ["RadioGroup"],
  resizable: ["ResizablePanelGroup", "ResizablePanel"],
  "scroll-area": ["ScrollArea", "ScrollBar"],
  select: ["Select", "SelectGroup", "SelectLabel", "SelectScrollDownButton", "SelectScrollUpButton", "SelectValue"],
  "shared-element": ["SharedElement", "SharedElementContent", "SharedElementGroup"],
  spinner: ["Spinner"],
  stepper: ["Stepper", "StepperItem"],
  table: ["Table", "TableHeader", "TableBody", "TableFooter", "TableRow", "TableCell", "TableCaption"],
  tabs: ["Tabs", "TabsContent"],
  "text-morph": ["TextMorph"],
  toast: ["ToastProvider", "ToastViewport", "ToastTitle", "ToastDescription"],
  "toggle-group": ["ToggleGroup"],
  tooltip: ["Tooltip", "TooltipTrigger", "TooltipProvider"],
  tray: ["TrayStep", "TrayTrigger", "TrayFooter"],
};

const CLOSED_NAMES = new Set(Object.values(CLOSED).flat());

// Where a design system's components are imported from: a `ui` folder or package ("@/components/ui/button", "../ui",
// "@acme/ui"), or the Vois registry source. "@radix-ui/react-dialog" and "@headlessui/react" are not a `ui` segment.
const UI_PATH = /(?:^|\/)(?:ui(?:\/|$)|registry\/vois\/)/;
// An icon set exported from there ("@acme/ui/icons") reuses names such as Calendar and Badge. Coloring an icon is normal.
const ICON_PATH = /(?:^|\/)icons?(?:\/|$)/i;
// Files that are the design system, whatever they import. Raw styling belongs there.
const UI_FILE = /(?:^|\/)(?:components\/ui|registry\/vois|packages\/ui)\//;

/**
 * Whether `file` sits in the same `ui` folder that `path` imports from, so a design system kept in src/ui or libs/ui is
 * not flagged for building on itself. "@/shared/ui/button" is the folder shared/ui; "@acme/ui" is any folder ui. Only
 * the imported folder counts: with "@/components/ui", a feature folder of its own named `ui` is still read.
 */
function inImportedFolder(path, file) {
  const folder = /^(.*?(?:^|\/)ui)(?:\/|$)/.exec(path)?.[1];
  if (!folder) return false;
  if (/^\.\.?\//.test(folder)) {
    const parts = file.split("/").slice(0, -1);
    for (const part of folder.split("/")) {
      if (part === "..") parts.pop();
      else if (part !== ".") parts.push(part);
    }
    return file.startsWith(`${parts.join("/")}/`);
  }
  return `/${file}`.includes(`/${folder.replace(/^(?:@[\w.-]*|~|#)\//, "")}/`);
}

/** "alert-dialog" from ".../ui/alert-dialog.tsx" as a component name, AlertDialog. */
const nameFromPath = (path) => path.split("/").pop().replace(/\.\w+$/, "").replace(/(?:^|-)(\w)/g, (_, c) => c.toUpperCase());

const MAX_IMPORT = 4000;

/** Local tag name -> component name, for each closed component this file imports. `Ui.Button` after `import * as Ui`. */
function closedImports(content, file) {
  const names = new Map();
  const add = (local, name) => { if (CLOSED_NAMES.has(name)) names.set(local, name); };
  for (const m of content.matchAll(/(?<![\w$.])from\s{0,20}["']([^"'\n]{1,300})["']/g)) {
    if (!UI_PATH.test(m[1]) || ICON_PATH.test(m[1]) || inImportedFolder(m[1], file)) continue;
    // Read back to the nearest `import` word, so a long file costs one short look per import.
    const before = content.slice(Math.max(0, m.index - MAX_IMPORT), m.index);
    let at = before.lastIndexOf("import");
    while (at > 0 && /[\w$.]/.test(before[at - 1] + (before[at + 6] ?? ""))) at = before.lastIndexOf("import", at - 1);
    const clause = at === -1 ? "" : before.slice(at + 6).trim();
    if (/[;"'()]|^type\s+[\w${*]/.test(clause)) continue; // another statement, or `import type`
    const star = /\*\s*as\s+([\w$]+)/.exec(clause);
    if (star) for (const name of CLOSED_NAMES) names.set(`${star[1]}.${name}`, name);
    const first = /^([\w$]+)/.exec(clause);
    if (first) add(first[1], nameFromPath(m[1])); // a default import is the component its file is named for
    for (const part of (/\{([^}]*)\}/.exec(clause)?.[1] ?? "").split(",")) {
      const p = /^\s*([\w$]+)(?:\s+as\s+([\w$]+))?\s*$/.exec(part); // `type ButtonProps` does not match
      if (p) add(p[2] ?? p[1], p[1] === "default" ? nameFromPath(m[1]) : p[1]);
    }
  }
  return names;
}

const CLOSER = { "(": ")", "[": "]", "{": "}" };

/**
 * The index just past the quoted string or template that starts at `i`. A quote with no partner on its line is an
 * apostrophe in JSX text (<p>Don't</p>), not a string.
 */
function stringEnd(text, i) {
  const q = text[i];
  for (let j = i + 1; j < text.length; j++) {
    if (text[j] === "\n" && q !== "`") return i + 1;
    if (text[j] === "\\") j++;
    else if (text[j] === q) return j + 1;
    else if (q === "`" && text[j] === "$" && text[j + 1] === "{") j = groupEnd(text, j + 1) - 1;
  }
  return q === "`" ? text.length : i + 1;
}

/** The index just past the bracket that closes the one at `i`, skipping strings; the end of the text if none does. */
function groupEnd(text, i) {
  const open = text[i];
  let depth = 0;
  for (let j = i; j < text.length; j++) {
    const c = text[j];
    if (c === '"' || c === "'" || c === "`") j = stringEnd(text, j) - 1;
    else if (c === open) depth++;
    else if (c === CLOSER[open] && --depth === 0) return j + 1;
  }
  return text.length;
}

/** One attribute of the tag itself, not of an element inside another attribute: { value, index } or null. */
function attribute(attrs, name) {
  for (let i = 0; i < attrs.length; ) {
    const c = attrs[i];
    if (c === "{") { i = groupEnd(attrs, i); continue; }
    if (!/[\w$]/.test(c)) { i++; continue; }
    const key = /^[\w$:.-]+/.exec(attrs.slice(i, i + 200))[0];
    i += key.length;
    const eq = /^\s*=\s*/.exec(attrs.slice(i, i + 200));
    if (!eq) continue;
    i += eq[0].length;
    const start = i;
    // A JSX attribute string has no escapes, so it ends at the next quote.
    if (attrs[i] === "{") i = groupEnd(attrs, i);
    else if (attrs[i] === '"' || attrs[i] === "'") { const e = attrs.indexOf(attrs[i], i + 1); i = e === -1 ? attrs.length : e + 1; }
    else i++;
    if (key === name) return { value: attrs.slice(start, i), index: start };
  }
  return null;
}

// Calls that join class names. A string handed to any other call (buttonVariants({ variant: "outline" })) is not one.
const JOINERS = /^(?:cn|clsx|cx|classnames|classNames|twMerge|twJoin)$/;
const LIST_TEST = /^\s*\??\.\s*(?:includes|indexOf|some)\b/; // ["rounded", "pill"].includes(shape)
const HOLE = "\u0000"; // stands for each character of a ${...} in a template

/**
 * The class text in a className expression: [{ text, index }]. Reads string literals, both sides of a condition,
 * arrays, templates and the keys of an object, inside the joiners above. Not a class: a compared string
 * (size === "rounded"), a lookup key (tones["shadow"]), an object's value, or an argument to another call.
 */
function classTexts(src, from = 0, to = src.length, out = []) {
  const stack = [{ classes: true, object: false, value: false, ternaries: 0 }];
  let prev = ""; // the code just before `i`, whitespace dropped, last 40 characters
  const step = (s) => { prev = (prev + s).slice(-40); };
  const top = () => stack[stack.length - 1];
  const reads = () => { const f = top(); return f.classes && !(f.object && f.value); };
  for (let i = from; i < to; ) {
    const c = src[i];
    if (/\s/.test(c)) { i++; continue; }
    if (c === '"' || c === "'" || c === "`") {
      const end = Math.min(stringEnd(src, i), to);
      const compared = /(?:[=!]==?\(?|(?<![\w$])(?:as|satisfies|case))$/.test(prev) || /^\s*(?:[=!]==?|in\b)/.test(src.slice(end, end + 20));
      if (reads() && !compared) {
        let text = src.slice(i + 1, end - 1);
        if (c === "`") {
          for (let j = i + 1; j < end - 1; j++) {
            if (src[j] === "\\") { j++; continue; }
            if (src[j] !== "$" || src[j + 1] !== "{") continue;
            const close = Math.min(groupEnd(src, j + 1), end - 1);
            text = text.slice(0, j - i - 1) + HOLE.repeat(close - j) + text.slice(close - i - 1);
            classTexts(src, j + 2, close - 1, out);
            j = close - 1;
          }
        }
        out.push({ text, index: i + 1 });
      }
      step('""');
      i = end;
      continue;
    }
    const word = /^[\w$]+/.exec(src.slice(i, Math.min(to, i + 200)))?.[0];
    if (word) {
      // An unquoted key: cn({ rounded: isRound }).
      const f = top();
      if (f.object && reads() && /^\s*:/.test(src.slice(i + word.length, i + word.length + 20))) out.push({ text: word, index: i });
      step(/[\w$]$/.test(prev) ? ` ${word}` : word);
      i += word.length;
      continue;
    }
    if (c === "(" || c === "[" || c === "{") {
      let classes = reads();
      if (c === "(") {
        const callee = /(\.?)([\w$]+)$/.exec(prev);
        if (callee) classes = classes && !callee[1] && JOINERS.test(callee[2]);
        else if (/[)\]]$/.test(prev)) classes = false; // f()("x")
      } else if (c === "[" && (/[\w$)\]".]$/.test(prev) || LIST_TEST.test(src.slice(groupEnd(src, i), groupEnd(src, i) + 20)))) classes = false; // a lookup, or a list a value is looked for in
      stack.push({ classes, object: c === "{", value: false, ternaries: 0 });
    } else if (c === ")" || c === "]" || c === "}") {
      if (stack.length > 1) stack.pop();
    } else if (c === "?" && src[i + 1] === "?") {
      step("??");
      i += 2;
      continue;
    } else if (c === "?" && src[i + 1] !== ".") top().ternaries++;
    else if (c === ":") {
      if (top().ternaries > 0) top().ternaries--;
      else top().value = true;
    } else if (c === ",") top().value = false;
    step(c);
    i++;
  }
  return out;
}

const PALETTE = "slate|gray|zinc|neutral|stone|mauve|olive|mist|taupe|red|orange|amber|yellow|lime|green|emerald|teal|cyan|sky|blue|indigo|violet|purple|fuchsia|pink|rose";
// Color names in the text-* and border-* families, which also hold sizes, alignment and widths. A name that is not
// here (text-hero-title, border-hairline) may be either, so it is left alone.
const ROLES = "foreground|background|primary|secondary|tertiary|muted|accent|destructive|card|popover|sidebar|positive|negative|notice|warning|success|error|danger|info|brand|inverse|subtle|hint|link|auxiliary|disabled|chart|border|input|ring|default|strong|pretty";
const COLOR_NAME = new RegExp(`^(?:white|black|transparent|current|inherit|(?:${PALETTE})-\\d{2,3}|(?:${ROLES})(?:-(?:foreground|accent|primary|border|ring|hover|active|strong|subtle|soft|muted|dark|light|\\d{1,3}))*)$`);
const COLOR_FUNCTION = /^(?:#|(?:rgba?|hsla?|hwb|lab|lch|oklab|oklch|color|color-mix|light-dark)\(|[a-z]+$)/i;
const SIZE_WORD = /^(?:smaller|larger|thin|medium|thick|(?:x+-)?(?:small|large))$/;
const LENGTH_VAR = /size|font|leading|line-height|width/i;

/** Whether an arbitrary value, [..] or (..), is a color in a family that also takes lengths. */
function arbitraryColor(value) {
  const inner = value.slice(1, -1);
  const hint = /^([a-z-]+):/.exec(inner);
  if (hint) return hint[1] === "color";
  const name = /^(?:var\()?(--[\w-]+)/.exec(inner);
  if (name) return !LENGTH_VAR.test(name[1]);
  return COLOR_FUNCTION.test(inner) && !SIZE_WORD.test(inner);
}

function namedOrArbitraryColor(rest) {
  const value = rest.replace(/\/(?:[\w.%-]+|\[[^\]]*\]|\([^)]*\))$/, ""); // the /50 opacity
  return /^\[.*\]$|^\(.*\)$/.test(value) ? arbitraryColor(value) : COLOR_NAME.test(value);
}

const BG_NOT_COLOR = /^(?:none|auto|cover|contain|fixed|local|scroll|center|(?:top|bottom|left|right)(?:-(?:top|bottom|left|right))?|repeat(?:-[a-z]+)?|no-repeat|(?:clip|origin|blend|size|position)-.+|[[(](?:length|size|position|percentage|bg-size|url):.*|\[(?:image:)?url\(.*|\[(?:center|top|bottom|left|right|auto|cover|contain|-?[\d.]).*)$/;

/** "color", "corner radius" or "shadow" when a Tailwind utility (variants already removed) sets one, else null. */
function restyles(utility) {
  if (/^rounded(?:-|$)/.test(utility) || /^\[border(?:-[a-z]+)*-radius:/.test(utility)) return "corner radius";
  // Tailwind draws a ring as a box shadow.
  if (/^(?:(?:inset-|drop-)?shadow|(?:inset-)?ring)(?:-|$)/.test(utility) || /^\[box-shadow:/.test(utility)) return "shadow";
  if (/^\[(?:background(?:-color)?|color|border(?:-[a-z]+)*-color):/.test(utility)) return "color";
  const m = /^(bg|text|border)-(.+)$/s.exec(utility);
  if (!m) return null;
  if (m[1] === "bg") return BG_NOT_COLOR.test(m[2]) ? null : "color";
  const rest = m[1] === "border" ? m[2].replace(/^(?:[trblxyse]|bs|be)-(?=.)/, "") : m[2];
  return namedOrArbitraryColor(rest) ? "color" : null;
}

/** A class split at its variants: "dark:hover:bg-x" gives { variants: ["dark", "hover"], utility: "bg-x" }. */
function splitClass(cls) {
  const parts = [""];
  let depth = 0;
  for (const c of cls) {
    if (c === "[" || c === "(") depth++;
    else if (c === "]" || c === ")") depth--;
    if (c === ":" && depth === 0) parts.push("");
    else parts[parts.length - 1] += c;
  }
  return { variants: parts.slice(0, -1), utility: parts[parts.length - 1].replace(/^!|!$/g, "") };
}

/**
 * Whether a variant takes the class off the component itself: onto a child the caller may have passed ([&_svg]:,
 * [&>p]:, *:), or into a mode where the platform or the person sets the colors (print:, forced-colors:, contrast-more:).
 */
function leavesComponent(variant) {
  if (/^(?:\*{1,2}|print|(?:not-)?forced-colors|contrast-(?:more|less))$/.test(variant)) return true;
  if (/^\[@media[^\]]*(?:[_\s(]print\b|forced-colors|prefers-contrast)/.test(variant)) return true;
  if (!variant.startsWith("[") || !variant.includes("&")) return false;
  const after = variant.slice(variant.lastIndexOf("&") + 1, -1).replace(/\[[^\]]*\]|\([^)]*\)/g, "");
  return /[_\s>+~]/.test(after);
}

const STYLE_PROPS = [
  [/^(?:background|backgroundColor|color|border(?:Top|Right|Bottom|Left|Block|Inline|BlockStart|BlockEnd|InlineStart|InlineEnd)?Color)$/, "color"],
  [/^border(?:(?:Top|Bottom)(?:Left|Right)|(?:Start|End)(?:Start|End))?Radius$/, "corner radius"],
  [/^boxShadow$/, "shadow"],
];

/** Restyling keys of an inline style object whose value is written out. A computed value (tag.color) is data. */
function styleHits(value, base) {
  const open = /^\{\s*\{/.exec(value);
  if (!open) return [];
  const hits = [];
  const end = groupEnd(value, open[0].length - 1) - 1;
  for (let i = open[0].length; i < end; ) {
    let j = i;
    while (j < end && value[j] !== ",") j = CLOSER[value[j]] ? groupEnd(value, j) : /["'`]/.test(value[j]) ? stringEnd(value, j) : j + 1;
    const entry = value.slice(i, j);
    const m = /^\s*(["']?)([a-zA-Z]+)\1\s*:\s*([\s\S]*?)\s*$/.exec(entry);
    const kind = m && STYLE_PROPS.find(([re]) => re.test(m[2]))?.[1];
    if (kind && /^(?:-?[\d.]+|"[^"]*"|'[^']*'|`[^`$]*`)$/.test(m[3]) && !/url\(/.test(m[3])) {
      hits.push({ label: `style ${m[2]}`, kind, index: base + i + entry.search(/\S/) });
    }
    i = j + 1;
  }
  return hits;
}

/** An Alert set flush with a container's edge takes that container's corners (registry/vois/alert/alert.tsx). */
const takesCorners = (name, attrs) => name === "Alert" && /^(?!\{\s*["'`]inline)(?:\{|["'](?:top|bottom)["'])/.test(attribute(attrs, "placement")?.value ?? "");

/** Every opening tag in `names`, those inside another one's props (icon={<Badge />}) too, which openingTags steps over. */
function allTags(text, names, base = 0) {
  return openingTags(text, names).flatMap((t) => {
    const at = base + t.index;
    return [{ ...t, index: at }, ...(t.attrs.includes("<") ? allTags(t.attrs, names, at + 1 + t.name.length) : [])];
  });
}

export function restyledComponent({ content, lines, filePath }) {
  const file = (filePath || "").replace(/\\/g, "/");
  if (UI_FILE.test(file)) return [];
  const names = closedImports(content, file);
  if (names.size === 0) return [];
  const findings = [];
  for (const tag of allTags(content, [...names.keys()].map((n) => n.replace(/[.$]/g, "\\$&")))) {
    const hits = [];
    const cls = attribute(tag.attrs, "className");
    if (cls) {
      const texts = cls.value[0] === "{" ? classTexts(cls.value, 1, cls.value.length - 1) : [{ text: cls.value.slice(1, -1), index: 1 }];
      for (const { text, index } of texts) {
        for (const m of text.matchAll(/\S+/g)) {
          const { variants, utility } = splitClass(m[0]);
          const kind = variants.some(leavesComponent) ? null : restyles(utility);
          if (kind) hits.push({ label: m[0].replace(/\u0000+/g, "…"), kind, index: cls.index + index + m.index });
        }
      }
    }
    const style = attribute(tag.attrs, "style");
    if (style) hits.push(...styleHits(style.value, style.index));
    const name = names.get(tag.name);
    const kept = takesCorners(name, tag.attrs) ? hits.filter((h) => h.kind !== "corner radius") : hits;
    if (kept.length === 0) continue;
    kept.sort((a, b) => a.index - b.index);
    const labels = [...new Set(kept.map((h) => h.label))];
    const shown = labels.length > 4 ? `${labels.slice(0, 4).join(", ")} and ${labels.length - 4} more` : labels.join(", ");
    const kinds = ["color", "corner radius", "shadow"].filter((k) => kept.some((h) => h.kind === k));
    // Reported on the line of the first class, so a waived value or a disable comment sits next to it.
    const at = tag.index + 1 + tag.name.length + kept[0].index;
    findings.push(finding(content, lines, at, `<${tag.name}> has its ${kinds.join(", ").replace(/, ([^,]*)$/, " and $1")} changed where it is used: ${shown}.`));
  }
  return findings;
}
