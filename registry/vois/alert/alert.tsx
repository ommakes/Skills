// Vois Alert: an inline message that sits in the page, next to what it is about. Replaces shadcn/ui's
// components/ui/alert.tsx with the same parts (Alert, AlertTitle, AlertDescription), plus AlertAction.
//
// From the Figma Alert set (Vois Core Design System, node 3603:4785):
//   variant: info (default), positive, notice, negative, branded. Fill --bg-<status> (--bg-accent for branded) and
//     a 20px --icon-<status> icon of its own shape, so color is never the only signal (DS-COLOR-003). shadcn's
//     "destructive" is negative. The icon paths are the Figma icons.
//   AlertTitle: 16/24 medium in --text-primary. AlertDescription: 14/20 in --text-secondary.
//   AlertAction: one trailing control, a text button or an icon button, never both. It gets the soft overlay fill
//     (the Figma Overlay Action Button: black over light, white over dark), so it works on every status fill. Pass one Button,
//     link or IconButton; its look comes from here.
//   placement: inline (default), top or bottom. top and bottom sit flush with a Card's edge and take its corners: they
//     pull out by the Card's padding (--space-padding-medium). For a container with other padding or corners, override
//     the margins and radius with className. One per container.
//   Inline corners are 4 on the left and 6 on the right. Padding is 16 by 12.
//   icon: pass a node to replace the default, or false for none.
//
// The alert wraps only its message. Do not tint the whole card or section around it.
// It has no role by default: a message that is there when the page loads is read in order. When one appears after an
// action, pass role="alert" for an error or role="status" otherwise.
// Serves vois-components JOB-TRANSIENT-FEEDBACK for a message that stays put. A message that comes and goes is a Toast.
import * as React from "react"
import { cva, type VariantProps } from "class-variance-authority"

import { cn } from "@/lib/utils"

const alertVariants = cva(
  "flex items-center px-[var(--space-padding-small)] py-[var(--space-padding-medium)]",
  {
    variants: {
      variant: {
        info: "bg-[color:var(--bg-info)] [--alert-icon:var(--icon-info)]",
        positive: "bg-[color:var(--bg-positive)] [--alert-icon:var(--icon-positive)]",
        notice: "bg-[color:var(--bg-notice)] [--alert-icon:var(--icon-notice)]",
        negative: "bg-[color:var(--bg-negative)] [--alert-icon:var(--icon-negative)]",
        destructive: "bg-[color:var(--bg-negative)] [--alert-icon:var(--icon-negative)]",
        branded: "bg-[color:var(--bg-accent)] [--alert-icon:var(--icon-accent)]",
      },
      placement: {
        inline: "w-full rounded-tl-[var(--radii-4)] rounded-bl-[var(--radii-4)] rounded-tr-[var(--radii-6)] rounded-br-[var(--radii-6)]",
        top: "self-stretch mx-[calc(-1*var(--space-padding-medium))] mt-[calc(-1*var(--space-padding-medium))] rounded-t-[var(--shape-rounded)]",
        bottom: "self-stretch mx-[calc(-1*var(--space-padding-medium))] mb-[calc(-1*var(--space-padding-medium))] rounded-b-[var(--shape-rounded)]",
      },
    },
    defaultVariants: { variant: "info", placement: "inline" },
  }
)

const PATHS = {
  info: "M16.6667 10C16.6667 13.6819 13.6819 16.6667 10 16.6667C6.3181 16.6667 3.33333 13.6819 3.33333 10C3.33333 6.3181 6.3181 3.33333 10 3.33333C13.6819 3.33333 16.6667 6.3181 16.6667 10ZM18.3333 10C18.3333 14.6024 14.6024 18.3333 10 18.3333C5.39763 18.3333 1.66667 14.6024 1.66667 10C1.66667 5.39762 5.39763 1.66667 10 1.66667C14.6024 1.66667 18.3333 5.39762 18.3333 10ZM10.8333 5.83333C10.8333 6.29356 10.4602 6.66667 10 6.66667C9.53976 6.66667 9.16667 6.29356 9.16667 5.83333C9.16667 5.3731 9.53976 5 10 5C10.4602 5 10.8333 5.3731 10.8333 5.83333ZM10 8.33333C10.4602 8.33333 10.8333 8.70641 10.8333 9.16667V13.3333C11.2936 13.3333 11.6667 13.7064 11.6667 14.1667C11.6667 14.6269 11.2936 15 10.8333 15H10H9.16667C8.70642 15 8.33333 14.6269 8.33333 14.1667C8.33333 13.7064 8.70642 13.3333 9.16667 13.3333V10C8.70642 10 8.33333 9.62692 8.33333 9.16667C8.33333 8.70641 8.70642 8.33333 9.16667 8.33333H10Z",
  positive: "M16.3821 4.82741C16.7285 5.13047 16.7635 5.65694 16.4605 6.00331L9.03624 14.4882C8.73317 14.8345 8.2067 14.8696 7.86034 14.5665L3.61791 10.8544C3.27155 10.5514 3.23645 10.0249 3.53952 9.67853C3.84259 9.33216 4.36906 9.29706 4.71542 9.60013L8.3307 12.7635L15.2062 4.9058C15.5093 4.55943 16.0357 4.52434 16.3821 4.82741Z",
  notice: "M4.10744 4.10744C5.67025 2.54464 7.78986 1.66667 10 1.66667C12.2101 1.66667 14.3298 2.54464 15.8926 4.10744C17.4554 5.67025 18.3333 7.78986 18.3333 10C18.3333 12.2101 17.4554 14.3298 15.8926 15.8926C14.3298 17.4554 12.2101 18.3333 10 18.3333C7.78986 18.3333 5.67025 17.4554 4.10744 15.8926C2.54464 14.3298 1.66667 12.2101 1.66667 10C1.66667 7.78986 2.54464 5.67025 4.10744 4.10744ZM10 3.18182C8.19171 3.18182 6.45747 3.90016 5.17882 5.17882C3.90016 6.45747 3.18182 8.19171 3.18182 10C3.18182 11.8083 3.90016 13.5425 5.17882 14.8212C6.45747 16.0998 8.19171 16.8182 10 16.8182C11.8083 16.8182 13.5425 16.0998 14.8212 14.8212C16.0998 13.5425 16.8182 11.8083 16.8182 10C16.8182 8.19171 16.0998 6.45747 14.8212 5.17882C13.5425 3.90016 11.8083 3.18182 10 3.18182ZM9.16667 14.1667C9.16667 14.3877 9.25446 14.5996 9.41074 14.7559C9.56702 14.9122 9.77899 15 10 15C10.221 15 10.433 14.9122 10.5893 14.7559C10.7455 14.5996 10.8333 14.3877 10.8333 14.1667C10.8333 13.9457 10.7455 13.7337 10.5893 13.5774C10.433 13.4211 10.221 13.3333 10 13.3333C9.77899 13.3333 9.56702 13.4211 9.41074 13.5774C9.25446 13.7337 9.16667 13.9457 9.16667 14.1667ZM10 5C9.53976 5 9.16667 5.3731 9.16667 5.83333V10.8333C9.16667 11.2936 9.53976 11.6667 10 11.6667C10.4602 11.6667 10.8333 11.2936 10.8333 10.8333V5.83333C10.8333 5.3731 10.4602 5 10 5Z",
  negative: "M12.082 2.89619L18.7895 14.3309C19.8116 16.0733 18.6359 18.3333 16.7075 18.3333H3.2925C1.36406 18.3333 0.188394 16.0732 1.21046 14.3309L7.91796 2.89619C8.8796 1.25682 11.1204 1.25683 12.082 2.89619ZM10.694 3.8205C10.3735 3.27405 9.62653 3.27405 9.30599 3.8205L2.59848 15.2552C2.25779 15.836 2.64969 16.5893 3.2925 16.5893H16.7075C17.3503 16.5893 17.7422 15.836 17.4015 15.2552L10.694 3.8205ZM9.16667 15C9.16667 15.221 9.25446 15.433 9.41074 15.5893C9.56702 15.7455 9.77899 15.8333 10 15.8333C10.221 15.8333 10.433 15.7455 10.5893 15.5893C10.7455 15.433 10.8333 15.221 10.8333 15C10.8333 14.779 10.7455 14.567 10.5893 14.4107C10.433 14.2545 10.221 14.1667 10 14.1667C9.77899 14.1667 9.56702 14.2545 9.41074 14.4107C9.25446 14.567 9.16667 14.779 9.16667 15ZM10 5.83333C9.53976 5.83333 9.16667 6.20643 9.16667 6.66667V11.6667C9.16667 12.1269 9.53976 12.5 10 12.5C10.4602 12.5 10.8333 12.1269 10.8333 11.6667V6.66667C10.8333 6.20643 10.4602 5.83333 10 5.83333Z",
  branded: "M10 0.958328C7.602 0.958328 5.30222 1.91093 3.60658 3.60657C1.91094 5.30221 0.958335 7.602 0.958335 10C0.958335 12.398 1.91094 14.6978 3.60658 16.3934C5.30222 18.0891 7.602 19.0417 10 19.0417C12.398 19.0417 14.6978 18.0891 16.3934 16.3934C18.0891 14.6978 19.0417 12.398 19.0417 10C19.0417 7.602 18.0891 5.30221 16.3934 3.60657C14.6978 1.91093 12.398 0.958328 10 0.958328ZM4.60831 4.60831C6.03828 3.17834 7.97773 2.37499 10 2.37499C12.0223 2.37499 13.9617 3.17834 15.3917 4.60831C16.8217 6.03827 17.625 7.97772 17.625 10C17.625 12.0223 16.8217 13.9617 15.3917 15.3917C13.9617 16.8216 12.0223 17.625 10 17.625C7.97773 17.625 6.03828 16.8216 4.60831 15.3917C3.17835 13.9617 2.375 12.0223 2.375 10C2.375 7.97772 3.17835 6.03827 4.60831 4.60831ZM10.0478 5.01347C9.43499 4.96244 8.81823 5.05692 8.25608 5.28792C7.69392 5.51892 7.20505 5.87878 6.83587 6.33333C6.55561 6.67841 6.63134 7.16794 7.00502 7.42675C7.3787 7.68555 7.90883 7.61562 8.18909 7.27055C8.38527 7.029 8.64506 6.83777 8.94378 6.71502C9.2425 6.59227 9.57025 6.54206 9.89589 6.56918C10.2215 6.59629 10.5343 6.69983 10.8044 6.86995C11.0745 7.04006 11.2931 7.27112 11.4393 7.54118C11.5855 7.81124 11.6546 8.11133 11.6399 8.41295C11.6252 8.71458 11.5272 9.00773 11.3553 9.26457C11.1834 9.52141 10.9433 9.73341 10.6577 9.88044C10.3721 10.0275 10.0506 10.1046 9.72363 10.1046C9.25653 10.1046 8.87787 10.4543 8.87787 10.8857C8.87787 11.317 9.25653 11.6667 9.72363 11.6667C10.3389 11.6667 10.944 11.5214 11.4814 11.2447C12.0188 10.9681 12.4707 10.5691 12.7942 10.0858C13.1177 9.60244 13.302 9.05078 13.3297 8.48316C13.3573 7.91555 13.2274 7.35082 12.9522 6.84262C12.6771 6.33442 12.2658 5.8996 11.7575 5.57947C11.2491 5.25933 10.6606 5.0645 10.0478 5.01347ZM9.41074 14.7559C9.25446 14.5996 9.16667 14.3877 9.16667 14.1667C9.16667 13.9457 9.25446 13.7337 9.41074 13.5774C9.56702 13.4211 9.77899 13.3333 10 13.3333C10.221 13.3333 10.433 13.4211 10.5893 13.5774C10.7455 13.7337 10.8333 13.9457 10.8333 14.1667C10.8333 14.3877 10.7455 14.5996 10.5893 14.7559C10.433 14.9122 10.221 15 10 15C9.77899 15 9.56702 14.9122 9.41074 14.7559Z",
}

type AlertProps = React.ComponentProps<"div"> & VariantProps<typeof alertVariants> & { icon?: React.ReactNode | false }

function Alert({ className, variant, placement, icon, children, ...props }: AlertProps) {
  const kind = variant ?? "info"
  const items = React.Children.toArray(children)
  const isAction = (child: React.ReactNode) => React.isValidElement(child) && child.type === AlertAction
  const actions = items.filter(isAction)
  // The icon sits on the first line, beside the title; the rest starts at the left edge, as in Figma.
  const [first, ...rest] = items.filter((child) => !isAction(child))
  return (
    <div data-slot="alert" data-variant={kind} data-placement={placement ?? "inline"} className={cn(alertVariants({ variant: kind, placement }), className)} {...props}>
      <div data-slot="alert-content" className="flex min-w-0 flex-1 flex-col gap-[var(--space-8)] pr-[var(--space-padding-x-small)] [overflow-wrap:anywhere]">
        <div className="flex items-start gap-[var(--space-8)]">
          {icon === false ? null : (
            <span data-slot="alert-icon" aria-hidden="true" className="flex h-[var(--line-height-small)] shrink-0 items-center text-[color:var(--alert-icon)]">
              {icon ?? (
                <svg viewBox="0 0 20 20" fill="currentColor" className="size-[var(--size-20)]">
                  <path fillRule="evenodd" clipRule="evenodd" d={PATHS[kind === "destructive" ? "negative" : kind]} />
                </svg>
              )}
            </span>
          )}
          <div className="min-w-0 flex-1">{first}</div>
        </div>
        {rest}
      </div>
      {actions}
    </div>
  )
}

function AlertTitle({ className, ...props }: React.ComponentProps<"div">) {
  return <div data-slot="alert-title" className={cn("text-[length:var(--font-size-small)] leading-[var(--line-height-small)] [font-weight:var(--font-weight-medium)] text-[color:var(--text-primary)]", className)} {...props} />
}

function AlertDescription({ className, ...props }: React.ComponentProps<"div">) {
  return <div data-slot="alert-description" className={cn("text-[length:var(--font-size-xsmall)] leading-[var(--line-height-xsmall)] text-[color:var(--text-secondary)]", className)} {...props} />
}

// The control is 28px tall (--size-action-medium), so its hit area reaches --hit-area-min without changing how it
// looks. The aria-label selector makes an icon button square.
const actionClasses = [
  "flex shrink-0",
  "[&>*]:relative [&>*]:inline-flex [&>*]:h-[var(--size-action-medium)] [&>*]:min-w-[var(--size-action-medium)] [&>*]:cursor-pointer [&>*]:items-center [&>*]:justify-center [&>*]:px-[var(--space-12)] [&>*]:rounded-[var(--radius-buttons-and-controls)]",
  "[&>*]:text-[length:var(--font-size-xsmall)] [&>*]:leading-[var(--line-height-xsmall)] [&>*]:[font-weight:var(--font-weight-medium)] [&>*]:text-[color:var(--text-state-resting)] [&>*:hover]:text-[color:var(--text-state-hover)] [&>*:active]:text-[color:var(--text-primary)]",
  // The Figma Overlay Action Button: --action-overlay-*, black over light and white over dark, one step up each for
  // hover and press.
  "[&>*]:bg-[color:var(--action-overlay-resting)] [&>*:hover]:bg-[color:var(--action-overlay-hover)] [&>*:active]:bg-[color:var(--action-overlay-pressed)]",
  "[&>[aria-label]]:w-[var(--size-action-medium)] [&>[aria-label]]:px-0",
  "[&>*:focus-visible]:outline-2 [&>*:focus-visible]:outline-offset-2 [&>*:focus-visible]:outline-[color:var(--border-state-focus)]",
  "[&>*]:after:absolute [&>*]:after:top-1/2 [&>*]:after:left-1/2 [&>*]:after:size-full [&>*]:after:min-h-[var(--hit-area-min)] [&>*]:after:min-w-[var(--hit-area-min)] [&>*]:after:-translate-x-1/2 [&>*]:after:-translate-y-1/2 [&>*]:after:content-['']",
]

/** One trailing control: a text button or an icon button, never both. */
function AlertAction({ className, children, ...props }: Omit<React.ComponentProps<"div">, "children"> & { children: React.ReactElement }) {
  return (
    <div data-slot="alert-action" className={cn(actionClasses, className)} {...props}>
      {children}
    </div>
  )
}

export { Alert, AlertTitle, AlertDescription, AlertAction, alertVariants }
