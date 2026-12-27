import * as React from "react"
import { Button as BefButton, type ButtonProps as BefButtonProps } from "../befui/button"
import { cn } from "../../lib/utils"

/** The app's button props on befui's button: pages keep their variants, sizes and icons. */
const VARIANT = {
  default: "primary", primary: "primary", destructive: "destructive", danger: "destructive", outline: "outline",
  secondary: "dark", success: "primary", soft: "soft", ghost: "ghost", link: "link",
} as const

const SIZE = {
  default: "h-9 px-4 text-sm",
  xxs: "h-7 px-2.5 text-[11px] font-semibold",
  xs: "h-7 px-2.5 text-xs",
  sm: "h-9 px-3 text-[13px]",
  md: "h-9 px-4 text-sm",
  lg: "h-11 px-6 text-[15px]",
  icon: "size-9 p-0",
}

export interface ButtonProps extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: keyof typeof VARIANT | null
  size?: keyof typeof SIZE | null
  asChild?: boolean
  isLoading?: boolean
  leftIcon?: React.ReactNode
  rightIcon?: React.ReactNode
}

const Button = React.forwardRef<HTMLButtonElement, ButtonProps>(
  ({ className, variant, size, asChild = false, isLoading, leftIcon, rightIcon, children, ...props }, ref) => (
    <BefButton
      ref={ref}
      asChild={asChild}
      loading={isLoading}
      variant={VARIANT[variant ?? "default"] as BefButtonProps["variant"]}
      size="xs"
      className={cn(SIZE[size ?? "default"], variant === "success" && "bg-emerald-600 text-white hover:bg-emerald-700", variant === "link" && "h-auto p-0", className)}
      {...props}
    >
      {asChild ? children : (
        <>
          {!isLoading && leftIcon}
          {children}
          {!isLoading && rightIcon}
        </>
      )}
    </BefButton>
  ),
)
Button.displayName = "Button"

export { Button }
