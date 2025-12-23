"use client"

import { useEffect, useRef } from "react"
import { gsap } from "gsap"
import type { Process } from "@/lib/system-data"
import { Badge } from "@/components/ui/badge"

interface ForkAnimationProps {
  parent: Process
  child: Process
}

export function ForkAnimation({ parent, child }: ForkAnimationProps) {
  const containerRef = useRef<HTMLDivElement>(null)
  const parentRef = useRef<HTMLDivElement>(null)
  const childRef = useRef<HTMLDivElement>(null)
  const dnaRef1 = useRef<SVGPathElement>(null)
  const dnaRef2 = useRef<SVGPathElement>(null)

  useEffect(() => {
    if (!containerRef.current || !parentRef.current || !childRef.current || !dnaRef1.current || !dnaRef2.current) return

    const ctx = gsap.context(() => {
      const timeline = gsap.timeline()

      // Initial state
      gsap.set(childRef.current, {
        opacity: 0,
        scale: 0.3,
        x: -50,
        y: 0,
      })

      gsap.set([dnaRef1.current, dnaRef2.current], {
        strokeDashoffset: 500,
        opacity: 0,
      })

      timeline
        // Phase 1: Parent preparation (cell swelling)
        .to(parentRef.current, {
          scale: 1.15,
          duration: 0.5,
          ease: "power2.inOut",
        })
        // Phase 2: Membrane wobble (biological distortion)
        .to(parentRef.current, {
          rotation: 3,
          yoyo: true,
          repeat: 2,
          duration: 0.15,
          ease: "sine.inOut",
        })
        // Phase 3: DNA strands appear and split
        .to(
          [dnaRef1.current, dnaRef2.current],
          {
            strokeDashoffset: 0,
            opacity: 0.8,
            duration: 0.8,
            ease: "power1.inOut",
            stagger: 0.1,
          },
          "-=0.3",
        )
        // Phase 4: Child emerges (mitosis)
        .to(
          childRef.current,
          {
            opacity: 1,
            scale: 1,
            x: 0,
            duration: 0.7,
            ease: "back.out(1.5)",
          },
          "-=0.5",
        )
        // Phase 5: Separation (cells push apart)
        .to(
          childRef.current,
          {
            x: 280,
            duration: 0.9,
            ease: "power2.out",
          },
          "+=0.2",
        )
        // Phase 6: Both cells stabilize
        .to(
          [parentRef.current, childRef.current],
          {
            scale: 1,
            rotation: 0,
            duration: 0.4,
            ease: "elastic.out(1, 0.5)",
          },
          "-=0.5",
        )
        // Phase 7: DNA strands dissolve
        .to(
          [dnaRef1.current, dnaRef2.current],
          {
            opacity: 0,
            duration: 0.5,
          },
          "-=0.3",
        )
        // Phase 8: Final pulse (life confirmation)
        .to([parentRef.current, childRef.current], {
          scale: 1.05,
          duration: 0.3,
          yoyo: true,
          repeat: 1,
          ease: "power2.inOut",
        })
    }, containerRef)

    return () => ctx.revert()
  }, [parent.pid, child.pid]) // Stable dependencies

  return (
    <div ref={containerRef} className="relative flex min-h-[200px] items-center justify-center overflow-hidden py-8">
      <div className="relative flex items-center justify-center gap-8">
        {/* Parent Process Card */}
        <div
          ref={parentRef}
          className="relative z-10 flex h-28 w-72 flex-col justify-between rounded-xl border-2 border-primary bg-gradient-to-br from-primary/20 to-primary/5 p-4 shadow-xl backdrop-blur"
        >
          <div className="flex items-center gap-3">
            <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-primary/20 text-2xl">
              {parent.icon}
            </div>
            <div className="flex flex-col">
              <div className="text-sm font-semibold text-foreground">Parent Process</div>
              <div className="font-mono text-xs text-muted-foreground">PID: {parent.pid}</div>
            </div>
          </div>
          <div className="flex items-center justify-between">
            <span className="text-sm text-muted-foreground">{parent.name}</span>
            <Badge variant="secondary" className="bg-chart-green/20 text-chart-green">
              {parent.status}
            </Badge>
          </div>
        </div>

        {/* DNA/Connection SVG with double helix */}
        <svg
          className="absolute left-1/2 top-1/2 h-40 w-96 -translate-x-1/2 -translate-y-1/2"
          style={{ zIndex: 5 }}
          viewBox="0 0 400 160"
        >
          <defs>
            <linearGradient id="dna-gradient-1" x1="0%" y1="0%" x2="100%" y2="0%">
              <stop offset="0%" stopColor="hsl(var(--primary))" stopOpacity="0.9" />
              <stop offset="100%" stopColor="hsl(var(--chart-green))" stopOpacity="0.9" />
            </linearGradient>
            <linearGradient id="dna-gradient-2" x1="0%" y1="0%" x2="100%" y2="0%">
              <stop offset="0%" stopColor="hsl(var(--chart-green))" stopOpacity="0.9" />
              <stop offset="100%" stopColor="hsl(var(--primary))" stopOpacity="0.9" />
            </linearGradient>
            <filter id="glow">
              <feGaussianBlur stdDeviation="4" result="coloredBlur" />
              <feMerge>
                <feMergeNode in="coloredBlur" />
                <feMergeNode in="SourceGraphic" />
              </feMerge>
            </filter>
          </defs>
          {/* DNA strand 1 (top helix) */}
          <path
            ref={dnaRef1}
            d="M 50 60 Q 100 40, 150 60 T 250 60 T 350 60"
            fill="none"
            stroke="url(#dna-gradient-1)"
            strokeWidth="3"
            strokeDasharray="500"
            strokeLinecap="round"
            filter="url(#glow)"
          />
          {/* DNA strand 2 (bottom helix) */}
          <path
            ref={dnaRef2}
            d="M 50 100 Q 100 120, 150 100 T 250 100 T 350 100"
            fill="none"
            stroke="url(#dna-gradient-2)"
            strokeWidth="3"
            strokeDasharray="500"
            strokeLinecap="round"
            filter="url(#glow)"
          />
          {/* Connecting rungs */}
          {[80, 130, 180, 230, 280, 330].map((x, i) => (
            <line
              key={i}
              x1={x}
              y1={60 + Math.sin(i) * 20}
              x2={x}
              y2={100 - Math.sin(i) * 20}
              stroke="hsl(var(--primary))"
              strokeWidth="2"
              opacity="0.4"
              strokeDasharray="3 3"
            />
          ))}
        </svg>

        {/* Child Process Card */}
        <div
          ref={childRef}
          className="relative z-10 flex h-28 w-72 flex-col justify-between rounded-xl border-2 border-chart-green bg-gradient-to-br from-chart-green/20 to-chart-green/5 p-4 shadow-xl backdrop-blur"
        >
          <div className="flex items-center gap-3">
            <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-chart-green/20 text-2xl">
              {child.icon}
            </div>
            <div className="flex flex-col">
              <div className="text-sm font-semibold text-foreground">Child Process</div>
              <div className="font-mono text-xs text-muted-foreground">PID: {child.pid}</div>
            </div>
          </div>
          <div className="flex items-center justify-between">
            <span className="text-sm text-muted-foreground">{child.name}</span>
            <Badge variant="secondary" className="bg-chart-green/20 text-chart-green">
              {child.status}
            </Badge>
          </div>
        </div>
      </div>

      {/* Particle system for biological effect */}
      <div className="pointer-events-none absolute inset-0 overflow-hidden">
        {[...Array(12)].map((_, i) => (
          <div
            key={i}
            className="absolute left-1/2 top-1/2 h-1.5 w-1.5 rounded-full bg-primary/60"
            style={{
              animation: `particle-scatter ${1.5 + (i % 3) * 0.3}s ease-out forwards`,
              animationDelay: `${0.6 + i * 0.15}s`,
              left: "50%",
              top: "50%",
            }}
          />
        ))}
      </div>

      <style jsx>{`
        @keyframes particle-scatter {
          0% {
            opacity: 0;
            transform: translate(-50%, -50%) rotate(${Math.random() * 360}deg) translateX(0) scale(1);
          }
          30% {
            opacity: 1;
          }
          100% {
            opacity: 0;
            transform: translate(-50%, -50%) rotate(${Math.random() * 360}deg)
              translateX(${60 + Math.random() * 40}px) scale(0.3);
          }
        }
      `}</style>
    </div>
  )
}
