"use client"

import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Area, AreaChart, ResponsiveContainer, YAxis, Tooltip } from "recharts"
import { getUsageColor } from "@/lib/system-data"
import { useEffect, useRef } from "react"
import gsap from "gsap"

interface MetricsChartProps {
  title: string
  data: number[]
  color: string
  fullWidth?: boolean
}

export function MetricsChart({ title, data, color, fullWidth }: MetricsChartProps) {
  const chartData = data.map((value, index) => ({
    time: index,
    value,
  }))

  const currentValue = data[data.length - 1] || 0
  const colorClass = getUsageColor(currentValue)
  const cardRef = useRef<HTMLDivElement>(null)

  const getGradientColors = () => {
    if (currentValue >= 80) return { from: "#ef4444", mid: "#dc2626", to: "#991b1b", shadow: "rgba(239, 68, 68, 0.3)" } // Fiery red
    if (currentValue >= 60) return { from: "#f97316", mid: "#ea580c", to: "#c2410c", shadow: "rgba(249, 115, 22, 0.3)" } // Orange
    if (currentValue >= 40) return { from: "#eab308", mid: "#ca8a04", to: "#a16207", shadow: "rgba(234, 179, 8, 0.3)" } // Yellow
    return { from: "#22c55e", mid: "#16a34a", to: "#15803d", shadow: "rgba(34, 197, 94, 0.3)" } // Green
  }

  const gradientColors = getGradientColors()

  useEffect(() => {
    if (cardRef.current) {
      const intensity = currentValue / 100
      gsap.to(cardRef.current, {
        boxShadow: `0 0 ${20 * intensity}px ${gradientColors.shadow}`,
        duration: 0.5,
        ease: "power2.out",
      })
    }
  }, [currentValue, gradientColors.shadow])

  return (
    <Card ref={cardRef} className={`transition-all duration-500 ${fullWidth ? "lg:col-span-2" : ""}`}>
      <CardHeader>
        <CardTitle className="text-base font-medium">{title}</CardTitle>
      </CardHeader>
      <CardContent>
        <ResponsiveContainer width="100%" height={200}>
          <AreaChart data={chartData}>
            <defs>
              <linearGradient id={`gradient-${color}`} x1="0" y1="0" x2="0" y2="1">
                <stop offset="0%" stopColor={gradientColors.from} stopOpacity={0.9} />
                <stop offset="50%" stopColor={gradientColors.mid} stopOpacity={0.6} />
                <stop offset="100%" stopColor={gradientColors.to} stopOpacity={0.1} />
              </linearGradient>
              <filter id={`glow-${color}`}>
                <feGaussianBlur stdDeviation="3" result="coloredBlur" />
                <feMerge>
                  <feMergeNode in="coloredBlur" />
                  <feMergeNode in="SourceGraphic" />
                </feMerge>
              </filter>
            </defs>
            <YAxis domain={[0, 100]} hide />
            <Tooltip
              content={({ active, payload }) => {
                if (active && payload && payload.length) {
                  const value = payload[0].value;
                  const formattedValue = typeof value === 'number' ? value.toFixed(1) : value;
                  return (
                    <div className="rounded-lg border border-border bg-card p-2 shadow-sm">
                      <div className={`text-sm font-medium text-${colorClass}`}>{formattedValue}%</div>
                    </div>
                  );
                }
                return null;
              }}
            />
            <Area
              type="monotone"
              dataKey="value"
              stroke={gradientColors.from}
              strokeWidth={2}
              fill={`url(#gradient-${color})`}
              animationDuration={300}
              filter={currentValue >= 70 ? `url(#glow-${color})` : undefined} // Apply glow at high usage
            />
          </AreaChart>
        </ResponsiveContainer>
        <div className="mt-2 text-right">
          <span className={`text-2xl font-bold tabular-nums text-${colorClass}`}>
            {typeof currentValue === 'number' ? currentValue.toFixed(1) : currentValue}%
          </span>
        </div>
      </CardContent>
    </Card>
  )
}
