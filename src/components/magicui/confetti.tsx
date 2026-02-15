"use client"

import React, {
  createContext,
  forwardRef,
  useCallback,
  useEffect,
  useImperativeHandle,
  useMemo,
  useRef,
  ReactNode,
} from "react"
import confetti, { Options as ConfettiOptions, GlobalOptions as ConfettiGlobalOptions, CreateTypes as ConfettiInstance } from "canvas-confetti"
import { Button } from "@/components/ui/button"

// -----------------------------
// Types
// -----------------------------
export type ConfettiRef = {
  fire: (options?: ConfettiOptions) => void
} | null

type Props = React.ComponentPropsWithRef<"canvas"> & {
  options?: ConfettiOptions
  globalOptions?: ConfettiGlobalOptions
  manualstart?: boolean
  children?: ReactNode
}

// -----------------------------
// Context (optional, for nested components)
// -----------------------------
const ConfettiContext = createContext<ConfettiRef>(null)

// -----------------------------
// Confetti Component
// -----------------------------
const ConfettiComponent = forwardRef<ConfettiRef, Props>((props, ref) => {
  const {
    options,
    globalOptions = { resize: true, useWorker: true },
    manualstart = false,
    children,
    ...rest
  } = props

  const instanceRef = useRef<ConfettiInstance | null>(null)

  // attach canvas to confetti
  const canvasRef = useCallback(
    (node: HTMLCanvasElement | null) => {
      if (node) {
        if (!instanceRef.current) {
          instanceRef.current = confetti.create(node, { ...globalOptions })
        }
      } else {
        if (instanceRef.current) {
          instanceRef.current.reset()
          instanceRef.current = null
        }
      }
    },
    [globalOptions]
  )

  // fire confetti
  const fire = useCallback(
    (opts: ConfettiOptions = {}) => {
      instanceRef.current?.({ ...options, ...opts })
    },
    [options]
  )

  // expose ref
  useImperativeHandle(ref, () => ({ fire }), [fire])

  // fire on mount if not manual
  useEffect(() => {
    if (!manualstart) {
      fire()
    }
  }, [manualstart, fire])

  return (
    <ConfettiContext.Provider value={{ fire }}>
      <canvas ref={canvasRef} {...rest} />
      {children}
    </ConfettiContext.Provider>
  )
})

ConfettiComponent.displayName = "Confetti"
export const Confetti = ConfettiComponent

// -----------------------------
// Optional ConfettiButton
// -----------------------------
interface ConfettiButtonProps extends React.ComponentProps<"button"> {
  options?: ConfettiOptions & ConfettiGlobalOptions
}

export const ConfettiButton: React.FC<ConfettiButtonProps> = ({ options, children, ...props }) => {
  const handleClick = (event: React.MouseEvent<HTMLButtonElement>) => {
    const rect = event.currentTarget.getBoundingClientRect()
    const x = rect.left + rect.width / 2
    const y = rect.top + rect.height / 2

    confetti({
      ...options,
      origin: { x: x / window.innerWidth, y: y / window.innerHeight },
    })
  }

  return (
    <Button {...props} onClick={handleClick}>
      {children}
    </Button>
  )
}
