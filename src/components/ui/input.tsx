import * as React from "react"
import TextField from "@mui/material/TextField"
import type { TextFieldProps } from "@mui/material/TextField"

export interface InputProps extends Omit<TextFieldProps, 'variant'> {}

const Input = React.forwardRef<HTMLInputElement, InputProps>(
  ({ ...props }, ref) => (
    <TextField
      variant="outlined"
      size="small"
      inputRef={ref}
      {...props}
    />
  )
)
Input.displayName = "Input"

export { Input }

