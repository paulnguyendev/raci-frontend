import * as React from "react"
import MuiCard from "@mui/material/Card"
import CardHeader from "@mui/material/CardHeader"
import CardContent from "@mui/material/CardContent"
import CardActions from "@mui/material/CardActions"
import Typography from "@mui/material/Typography"

const Card = React.forwardRef<
  HTMLDivElement,
  React.HTMLAttributes<HTMLDivElement>
>(({ ...props }, ref) => (
  <MuiCard ref={ref} {...props} />
))
Card.displayName = "Card"

const CardTitle = React.forwardRef<
  HTMLDivElement,
  React.HTMLAttributes<HTMLHeadingElement> & { children?: React.ReactNode }
>(({ children, ...props }, ref) => (
  <Typography
    ref={ref}
    variant="h6"
    component="div"
    sx={{ fontWeight: 600, mb: 1 }}
    {...props}
  >
    {children}
  </Typography>
))
CardTitle.displayName = "CardTitle"

const CardDescription = React.forwardRef<
  HTMLDivElement,
  React.HTMLAttributes<HTMLParagraphElement> & { children?: React.ReactNode }
>(({ children, ...props }, ref) => (
  <Typography
    ref={ref}
    variant="body2"
    color="textSecondary"
    {...props}
  >
    {children}
  </Typography>
))
CardDescription.displayName = "CardDescription"

const CardFooter = React.forwardRef<
  HTMLDivElement,
  React.HTMLAttributes<HTMLDivElement>
>(({ ...props }, ref) => (
  <CardActions ref={ref} {...props} />
))
CardFooter.displayName = "CardFooter"

export { Card, CardHeader, CardFooter, CardTitle, CardDescription, CardContent }

