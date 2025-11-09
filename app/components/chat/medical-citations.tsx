"use client"

import { cn } from "@/lib/utils"
import { BookOpen, CaretDown } from "@phosphor-icons/react"
import { AnimatePresence, motion } from "motion/react"
import { useState, useMemo } from "react"

export type MedicalCitation = {
  number: number
  text: string
}

type MedicalCitationsProps = {
  content: string
  className?: string
}

const TRANSITION = {
  type: "spring",
  duration: 0.2,
  bounce: 0,
}

/**
 * Extract citation markers [1], [2], etc. from the message content
 * This component displays references to medical literature cited in the response
 */
export function MedicalCitations({ content, className }: MedicalCitationsProps) {
  const [isExpanded, setIsExpanded] = useState(false)

  // Extract unique citation numbers from the content
  const citations = useMemo(() => {
    if (!content) return []
    
    const citationRegex = /\[(\d+)\]/g
    const matches = content.matchAll(citationRegex)
    const citationNumbers = new Set<number>()
    
    for (const match of matches) {
      const num = parseInt(match[1], 10)
      if (num > 0) {
        citationNumbers.add(num)
      }
    }
    
    return Array.from(citationNumbers).sort((a, b) => a - b)
  }, [content])

  // Don't render if no citations found
  if (citations.length === 0) {
    return null
  }

  return (
    <div className={cn("my-4", className)}>
      <div className="border-border flex flex-col gap-0 overflow-hidden rounded-md border">
        <button
          onClick={() => setIsExpanded(!isExpanded)}
          type="button"
          className="hover:bg-accent flex w-full flex-row items-center rounded-t-md px-3 py-2 transition-colors"
        >
          <div className="flex flex-1 flex-row items-center gap-2 text-left text-sm">
            <BookOpen className="text-muted-foreground h-4 w-4" />
            <span className="font-medium">Medical References</span>
            <span className="text-muted-foreground text-xs">
              ({citations.length} {citations.length === 1 ? "citation" : "citations"})
            </span>
          </div>
          <CaretDown
            className={cn(
              "h-4 w-4 transition-transform",
              isExpanded ? "rotate-180 transform" : ""
            )}
          />
        </button>

        <AnimatePresence initial={false}>
          {isExpanded && (
            <motion.div
              initial={{ height: 0, opacity: 0 }}
              animate={{ height: "auto", opacity: 1 }}
              exit={{ height: 0, opacity: 0 }}
              transition={TRANSITION}
              className="overflow-hidden"
            >
              <div className="space-y-3 px-3 pt-3 pb-3">
                <div className="bg-muted/50 rounded-md p-3">
                  <p className="text-muted-foreground text-xs leading-relaxed">
                    <strong className="text-foreground">Note:</strong> This response includes references to medical
                    literature from the{" "}
                    <span className="text-foreground font-medium">
                      Nelson Textbook of Pediatrics
                    </span>
                    . Citation numbers [1], [2], etc. in the text correspond to specific
                    chapters and sections in the textbook.
                  </p>
                </div>

                <div className="space-y-2">
                  <p className="text-muted-foreground text-xs font-medium">
                    Citations found in this response:
                  </p>
                  <ul className="grid grid-cols-2 gap-2 sm:grid-cols-3 md:grid-cols-4">
                    {citations.map((num) => (
                      <li
                        key={num}
                        className="bg-accent/50 flex items-center justify-center rounded px-2 py-1.5 text-xs font-medium"
                      >
                        [{num}]
                      </li>
                    ))}
                  </ul>
                </div>

                <div className="border-border border-t pt-3">
                  <p className="text-muted-foreground text-xs leading-relaxed">
                    <strong className="text-foreground">Evidence-Based Response:</strong> The
                    information provided is sourced from authoritative pediatric medical
                    literature. Each citation represents a specific section that was
                    semantically matched to your query.
                  </p>
                </div>
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </div>
  )
}
