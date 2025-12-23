"use client"

import { Card, CardContent } from "@/components/ui/card"
import { Activity, Cpu, HardDrive, MemoryStick, Network } from "lucide-react"
import type { SystemData } from "@/lib/system-types"

interface SystemStatsSummaryProps {
  data: SystemData | null
}

export function SystemStatsSummary({ data }: SystemStatsSummaryProps) {
  if (!data) return null

  const cpuUsage = data.cpu.usage
  const memoryUsage = data.memory.usage
  const diskUsage = data.disk[0]?.usage || 0
  const networkUsage =
    data.network.length > 0
      ? Math.min(((data.network[0].rx_sec + data.network[0].tx_sec) / (1024 * 1024)) * 10, 100)
      : 0

  const stats = [
    {
      label: "CPU",
      value: `${cpuUsage.toFixed(1)}%`,
      detail: `${data.cpu.currentSpeed.toFixed(2)} GHz`,
      icon: <Cpu className="h-4 w-4" />,
      color: getStatColor(cpuUsage),
    },
    {
      label: "Memory",
      value: `${memoryUsage.toFixed(1)}%`,
      detail: `${(data.memory.used / 1024 / 1024 / 1024).toFixed(1)} GB`,
      icon: <MemoryStick className="h-4 w-4" />,
      color: getStatColor(memoryUsage),
    },
    {
      label: "Disk",
      value: `${diskUsage.toFixed(1)}%`,
      detail: `${(data.disk[0]?.used / 1024 / 1024 / 1024).toFixed(1)} GB`,
      icon: <HardDrive className="h-4 w-4" />,
      color: getStatColor(diskUsage),
    },
    {
      label: "Network",
      value: `${networkUsage.toFixed(1)}%`,
      detail: `${(data.network[0]?.rx_sec / 1024).toFixed(0)} KB/s`,
      icon: <Network className="h-4 w-4" />,
      color: getStatColor(networkUsage),
    },
    {
      label: "Processes",
      value: data.processes.all.toString(),
      detail: `${data.processes.running} running`,
      icon: <Activity className="h-4 w-4" />,
      color: "text-primary",
    },
  ]

  return (
    <div className="grid grid-cols-2 gap-2 md:grid-cols-3 lg:grid-cols-5">
      {stats.map((stat) => (
        <Card key={stat.label} className="border-border/50">
          <CardContent className="flex items-center justify-between p-3">
            <div className="flex flex-col gap-1">
              <span className="text-xs text-muted-foreground">{stat.label}</span>
              <span className={`text-lg font-semibold tabular-nums ${stat.color}`}>{stat.value}</span>
              <span className="text-xs text-muted-foreground">{stat.detail}</span>
            </div>
            <div className={stat.color}>{stat.icon}</div>
          </CardContent>
        </Card>
      ))}
    </div>
  )
}

function getStatColor(value: number): string {
  if (value >= 80) return "text-chart-red"
  if (value >= 60) return "text-chart-orange"
  if (value >= 40) return "text-chart-yellow"
  return "text-chart-green"
}
