import * as React from "react"
import MuiFormLabel from "@mui/material/FormLabel"
import type { FormLabelProps } from "@mui/material/FormLabel"

export interface LabelProps extends FormLabelProps {}

const Label = React.forwardRef<HTMLLabelElement, LabelProps>(
  ({ ...props }, ref) => (
    <MuiFormLabel
      ref={ref}
      {...props}
    />
  )
)
Label.displayName = "Label"

export { Label }

