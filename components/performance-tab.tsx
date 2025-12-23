"use client"

import { useEffect, useState } from "react"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { MetricsChart } from "@/components/metrics-chart"
import type { SystemData } from "@/lib/system-types"
import { Cpu, HardDrive, MemoryStick, Network } from "lucide-react"

interface PerformanceTabProps {
  data: SystemData | null
}

export function PerformanceTab({ data }: PerformanceTabProps) {
  const [cpuHistory, setCpuHistory] = useState<number[]>([])
  const [memHistory, setMemHistory] = useState<number[]>([])
  const [diskHistory, setDiskHistory] = useState<number[]>([])
  const [networkHistory, setNetworkHistory] = useState<number[]>([])

  useEffect(() => {
    if (!data) return

    const maxHistory = 60

    setCpuHistory((prev) => [...prev.slice(-maxHistory + 1), data.cpu.usage])
    setMemHistory((prev) => [...prev.slice(-maxHistory + 1), data.memory.usage])
    setDiskHistory((prev) => [...prev.slice(-maxHistory + 1), data.disk[0]?.usage || 0])

    const totalBandwidth = 1024 * 1024 * 100 // Assume 100 Mbps connection
    const currentTraffic = data.network.length > 0 ? data.network[0].rx_sec + data.network[0].tx_sec : 0
    const networkUsage = Math.min((currentTraffic / totalBandwidth) * 100, 100)

    console.log("[v0] Network stats:", {
      rx_sec: data.network[0]?.rx_sec,
      tx_sec: data.network[0]?.tx_sec,
      networkUsage,
    })

    setNetworkHistory((prev) => [...prev.slice(-maxHistory + 1), networkUsage])
  }, [data])

  if (!data) return null

  const networkAdapter = data.network[0] || { iface: "N/A", rx_sec: 0, tx_sec: 0, operstate: "down" }

  return (
    <div className="grid gap-6">
      <div className="grid gap-6 lg:grid-cols-2">
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Cpu className="h-5 w-5" />
              CPU
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <MetricsChart title="Usage" data={cpuHistory} color="cpu" />
            <div className="grid gap-3 text-sm">
              <div className="flex justify-between border-b border-border pb-2">
                <span className="font-medium">Processor</span>
                <span className="text-muted-foreground">{data.cpu.brand}</span>
              </div>
              <div className="flex justify-between border-b border-border pb-2">
                <span className="font-medium">Base Speed</span>
                <span className="text-muted-foreground">{data.cpu.speed} GHz</span>
              </div>
              <div className="flex justify-between border-b border-border pb-2">
                <span className="font-medium">Current Speed</span>
                <span className="text-muted-foreground">{data.cpu.currentSpeed.toFixed(2)} GHz</span>
              </div>
              <div className="flex justify-between border-b border-border pb-2">
                <span className="font-medium">Cores</span>
                <span className="text-muted-foreground">{data.cpu.cores}</span>
              </div>
              <div className="flex justify-between border-b border-border pb-2">
                <span className="font-medium">Logical Processors</span>
                <span className="text-muted-foreground">{data.cpu.cores}</span>
              </div>
              <div className="flex justify-between border-b border-border pb-2">
                <span className="font-medium">Utilization</span>
                <span className="text-muted-foreground">{data.cpu.usage.toFixed(1)}%</span>
              </div>
              <div className="flex justify-between border-b border-border pb-2">
                <span className="font-medium">Processes</span>
                <span className="text-muted-foreground">{data.processes.all}</span>
              </div>
              <div className="flex justify-between border-b border-border pb-2">
                <span className="font-medium">Threads</span>
                <span className="text-muted-foreground">{data.processes.all * 2}</span>
              </div>
              {data.cpu.cache.l1d > 0 && (
                <div className="flex justify-between border-b border-border pb-2">
                  <span className="font-medium">L1 Cache</span>
                  <span className="text-muted-foreground">{(data.cpu.cache.l1d / 1024).toFixed(0)} KB</span>
                </div>
              )}
              {data.cpu.cache.l2 > 0 && (
                <div className="flex justify-between border-b border-border pb-2">
                  <span className="font-medium">L2 Cache</span>
                  <span className="text-muted-foreground">{(data.cpu.cache.l2 / 1024).toFixed(0)} KB</span>
                </div>
              )}
              {data.cpu.cache.l3 > 0 && (
                <div className="flex justify-between">
                  <span className="font-medium">L3 Cache</span>
                  <span className="text-muted-foreground">{(data.cpu.cache.l3 / 1024 / 1024).toFixed(1)} MB</span>
                </div>
              )}
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <MemoryStick className="h-5 w-5" />
              Memory
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <MetricsChart title="Usage" data={memHistory} color="memory" />
            <div className="grid gap-3 text-sm">
              <div className="flex justify-between border-b border-border pb-2">
                <span className="font-medium">In Use</span>
                <span className="text-muted-foreground">
                  {(data.memory.used / 1024 / 1024 / 1024).toFixed(1)} GB ({data.memory.usage.toFixed(1)}%)
                </span>
              </div>
              <div className="flex justify-between border-b border-border pb-2">
                <span className="font-medium">Available</span>
                <span className="text-muted-foreground">
                  {(data.memory.available / 1024 / 1024 / 1024).toFixed(1)} GB
                </span>
              </div>
              <div className="flex justify-between border-b border-border pb-2">
                <span className="font-medium">Total</span>
                <span className="text-muted-foreground">{(data.memory.total / 1024 / 1024 / 1024).toFixed(1)} GB</span>
              </div>
              <div className="flex justify-between border-b border-border pb-2">
                <span className="font-medium">Active</span>
                <span className="text-muted-foreground">{(data.memory.active / 1024 / 1024 / 1024).toFixed(1)} GB</span>
              </div>
              {data.memory.swapTotal > 0 && (
                <>
                  <div className="flex justify-between border-b border-border pb-2">
                    <span className="font-medium">Swap Total</span>
                    <span className="text-muted-foreground">
                      {(data.memory.swapTotal / 1024 / 1024 / 1024).toFixed(1)} GB
                    </span>
                  </div>
                  <div className="flex justify-between">
                    <span className="font-medium">Swap Used</span>
                    <span className="text-muted-foreground">
                      {(data.memory.swapUsed / 1024 / 1024 / 1024).toFixed(1)} GB
                    </span>
                  </div>
                </>
              )}
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <HardDrive className="h-5 w-5" />
              Disk ({data.disk[0]?.fs || "N/A"})
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <MetricsChart title="Usage" data={diskHistory} color="disk" />
            <div className="grid gap-3 text-sm">
              <div className="flex justify-between border-b border-border pb-2">
                <span className="font-medium">Type</span>
                <span className="text-muted-foreground">{data.disk[0]?.type || "N/A"}</span>
              </div>
              <div className="flex justify-between border-b border-border pb-2">
                <span className="font-medium">Capacity</span>
                <span className="text-muted-foreground">{(data.disk[0]?.size / 1024 / 1024 / 1024).toFixed(0)} GB</span>
              </div>
              <div className="flex justify-between border-b border-border pb-2">
                <span className="font-medium">Used</span>
                <span className="text-muted-foreground">{(data.disk[0]?.used / 1024 / 1024 / 1024).toFixed(0)} GB</span>
              </div>
              <div className="flex justify-between border-b border-border pb-2">
                <span className="font-medium">Available</span>
                <span className="text-muted-foreground">
                  {(data.disk[0]?.available / 1024 / 1024 / 1024).toFixed(0)} GB
                </span>
              </div>
              <div className="flex justify-between">
                <span className="font-medium">Mount Point</span>
                <span className="text-muted-foreground">{data.disk[0]?.mount || "/"}</span>
              </div>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Network className="h-5 w-5" />
              Network ({networkAdapter.iface})
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <MetricsChart title="Usage" data={networkHistory} color="network" />
            <div className="grid gap-3 text-sm">
              <div className="flex justify-between border-b border-border pb-2">
                <span className="font-medium">Adapter Name</span>
                <span className="text-muted-foreground">{networkAdapter.iface}</span>
              </div>
              <div className="flex justify-between border-b border-border pb-2">
                <span className="font-medium">Connection Status</span>
                <span className="text-muted-foreground capitalize">{networkAdapter.operstate}</span>
              </div>
              <div className="flex justify-between border-b border-border pb-2">
                <span className="font-medium">Download Speed</span>
                <span className="text-muted-foreground">{(networkAdapter.rx_sec / 1024).toFixed(0)} KB/s</span>
              </div>
              <div className="flex justify-between border-b border-border pb-2">
                <span className="font-medium">Upload Speed</span>
                <span className="text-muted-foreground">{(networkAdapter.tx_sec / 1024).toFixed(0)} KB/s</span>
              </div>
              <div className="flex justify-between border-b border-border pb-2">
                <span className="font-medium">Total Received</span>
                <span className="text-muted-foreground">{(networkAdapter.rx_bytes / 1024 / 1024).toFixed(0)} MB</span>
              </div>
              <div className="flex justify-between">
                <span className="font-medium">Total Sent</span>
                <span className="text-muted-foreground">{(networkAdapter.tx_bytes / 1024 / 1024).toFixed(0)} MB</span>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  )
}
