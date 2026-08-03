import * as React from "react"
import * as CheckboxPrimitive from "@radix-ui/react-checkbox"

import { IconCheck } from "../icons/default-icons"
import { cn } from "../utils/cn"

function Checkbox({
  className,
  ...props
}: React.ComponentProps<typeof CheckboxPrimitive.Root>) {
  return (
    <CheckboxPrimitive.Root
      data-slot="checkbox"
      className={cn("apna-select-checkbox", className)}
      {...props}
    >
      <CheckboxPrimitive.Indicator className="apna-select-checkbox-indicator">
        <IconCheck />
      </CheckboxPrimitive.Indicator>
    </CheckboxPrimitive.Root>
  )
}

export { Checkbox }
