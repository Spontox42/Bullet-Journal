import * as React from "react"

export function PumpkinIcon({ fillColor = 'transparent', className }: { fillColor?: string, className?: string }) {
  return (
    <svg 
        viewBox="0 0 48 48" 
        xmlns="http://www.w3.org/2000/svg"
        className={className}
    >
        <g stroke="#000" strokeWidth="2.4" fill="none" fillRule="evenodd">
            <path d="M24 14V9c0-1.657 1.343-3 3-3h3" strokeLinecap="round" strokeLinejoin="round"/>
            <rect 
                fill={fillColor}
                x="4" 
                y="14" 
                width="40" 
                height="26" 
                rx="13"
            />
            <ellipse 
                fill={fillColor}
                cx="24" 
                cy="27" 
                rx="8" 
                ry="13"
            />
        </g>
    </svg>
  )
}
