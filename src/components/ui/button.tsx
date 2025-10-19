import * as React from "react"
import MuiButton from "@mui/material/Button"
import type { ButtonProps as MuiButtonProps } from "@mui/material/Button"

export interface ButtonProps extends MuiButtonProps {
  asChild?: boolean
}

const Button = React.forwardRef<HTMLButtonElement, ButtonProps>(
  ({ asChild = false, ...props }, ref) => {
    return (
      <MuiButton
        ref={ref}
        {...props}
      />
    )
  }
)
Button.displayName = "Button"

export { Button }

