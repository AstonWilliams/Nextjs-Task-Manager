"use client"

import { useState } from "react"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import { Input } from "@/components/ui/input"
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu"
import { Collapsible, CollapsibleContent, CollapsibleTrigger } from "@/components/ui/collapsible"
import type { SystemData } from "@/lib/system-types"
import { ChevronDown, ChevronUp, Copy, GitBranch, MoreVertical, PlayCircle, X, Search } from "lucide-react"
import { ForkAnimation } from "@/components/fork-animation"
import { toast } from "sonner"

interface ProcessesTabProps {
  data: SystemData | null
}

export function ProcessesTab({ data }: ProcessesTabProps) {
  const [specialProcessesOpen, setSpecialProcessesOpen] = useState(false)
  const [animatingFork, setAnimatingFork] = useState<{ parent: any; child: any } | null>(null)
  const [sortBy, setSortBy] = useState<"cpu" | "mem" | "name">("cpu")
  const [searchQuery, setSearchQuery] = useState("")
  const [forkedProcesses, setForkedProcesses] = useState<any[]>([])

  if (!data) return null

  const processes = [...data.processes.list, ...forkedProcesses].sort((a, b) => {
    if (sortBy === "cpu") return b.cpu - a.cpu
    if (sortBy === "mem") return b.mem - a.mem
    return a.name.localeCompare(b.name)
  })

  const filteredProcesses = processes.filter(
    (p) =>
      p.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
      p.pid.toString().includes(searchQuery) ||
      (p.user && p.user.toLowerCase().includes(searchQuery.toLowerCase())),
  )

  const zombieProcesses = filteredProcesses.filter((p) => p.state === "Z" || p.state === "zombie")
  const orphanProcesses = filteredProcesses.filter((p) => p.parentPid === 1 && p.pid !== 1)

  const handleKillProcess = async (pid: number) => {
    try {
      const response = await fetch("/api/process/kill", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ pid }),
      })
      const result = await response.json()

      if (response.ok) {
        toast.success(`Process ${pid} killed successfully`)
        setForkedProcesses((prev) => prev.filter((p) => p.pid !== pid))
      } else {
        toast.error(result.error || `Failed to kill process ${pid}`)
      }
    } catch (error) {
      toast.error(`Error killing process: ${error instanceof Error ? error.message : "Unknown error"}`)
    }
  }

  const handleForkProcess = async (process: any) => {
    try {
      const response = await fetch("/api/process/fork", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ pid: process.pid }),
      })
      const result = await response.json()

      if (response.ok) {
        const child = {
          ...process,
          pid: result.childPid,
          parentPid: process.pid,
          name: `${process.name} (forked)`,
          cpu: 0,
          mem: process.mem * 0.8,
          state: "S",
          started: new Date().toISOString(),
        }

        setAnimatingFork({ parent: process, child })
        setSpecialProcessesOpen(true)

        setTimeout(() => {
          setForkedProcesses((prev) => [...prev, child])
          setAnimatingFork(null)
          toast.success(`Forked ${process.name} - New PID: ${result.childPid}`)
        }, 3000)
      } else {
        toast.error(result.error || "Failed to fork process")
      }
    } catch (error) {
      toast.error(`Error forking process: ${error instanceof Error ? error.message : "Unknown error"}`)
    }
  }

  const handleCopyPid = (pid: number) => {
    navigator.clipboard.writeText(pid.toString())
    toast.success(`Copied PID ${pid}`)
  }

  const getStatusColor = (state: string) => {
    if (state === "R" || state === "running") return "bg-chart-green text-foreground"
    if (state === "S" || state === "sleeping") return "bg-chart-yellow text-foreground"
    if (state === "Z" || state === "zombie") return "bg-destructive text-destructive-foreground"
    if (state === "D") return "bg-chart-orange text-foreground"
    return "bg-muted text-muted-foreground"
  }

  const getStatusLabel = (state: string) => {
    const statusMap: Record<string, string> = {
      R: "Running",
      S: "Sleeping",
      D: "Waiting",
      Z: "Zombie",
      T: "Stopped",
      running: "Running",
      sleeping: "Sleeping",
      zombie: "Zombie",
    }
    return statusMap[state] || state
  }

  const getProcessIcon = (name: string) => {
    const lowerName = name.toLowerCase()
    if (lowerName.includes("chrome") || lowerName.includes("browser")) return "🌐"
    if (lowerName.includes("code") || lowerName.includes("vscode")) return "💻"
    if (lowerName.includes("terminal") || lowerName.includes("bash")) return "⌨️"
    if (lowerName.includes("docker")) return "🐳"
    if (lowerName.includes("node")) return "💚"
    if (lowerName.includes("python")) return "🐍"
    if (lowerName.includes("java")) return "☕"
    if (lowerName.includes("systemd") || lowerName.includes("init")) return "⚙️"
    if (lowerName.includes("ssh")) return "🔐"
    if (lowerName.includes("git")) return "📦"
    return "📋"
  }

  return (
    <div className="grid gap-6">
      {/* Header with Search and Sort */}
      <div className="flex flex-col sm:flex-row gap-4 items-start sm:items-center justify-between">
        <div className="relative flex-1 max-w-md">
          <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
          <Input
            placeholder="Search by name, PID, or user..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="pl-9"
          />
        </div>

        <DropdownMenu>
          <DropdownMenuTrigger asChild>
            <Button variant="outline">
              Sort by: {sortBy === "cpu" ? "CPU" : sortBy === "mem" ? "Memory" : "Name"}
            </Button>
          </DropdownMenuTrigger>
          <DropdownMenuContent>
            <DropdownMenuItem onClick={() => setSortBy("cpu")}>CPU Usage</DropdownMenuItem>
            <DropdownMenuItem onClick={() => setSortBy("mem")}>Memory Usage</DropdownMenuItem>
            <DropdownMenuItem onClick={() => setSortBy("name")}>Name</DropdownMenuItem>
          </DropdownMenuContent>
        </DropdownMenu>
      </div>
      <Card>
        <CardHeader className="flex flex-row items-center justify-between space-y-0">
          <CardTitle>Active Processes ({filteredProcesses.length})</CardTitle>
          <div className="flex gap-2">
            <Button variant={sortBy === "cpu" ? "default" : "outline"} size="sm" onClick={() => setSortBy("cpu")}>
              Sort by CPU
            </Button>
            <Button variant={sortBy === "mem" ? "default" : "outline"} size="sm" onClick={() => setSortBy("mem")}>
              Sort by Memory
            </Button>
            <Button variant={sortBy === "name" ? "default" : "outline"} size="sm" onClick={() => setSortBy("name")}>
              Sort by Name
            </Button>
          </div>
        </CardHeader>
        <CardContent>
          <div className="mb-4">
            <div className="relative">
              <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
              <Input
                type="text"
                placeholder="Search by name, PID, or user..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="pl-10"
              />
            </div>
          </div>

          <div className="space-y-2">
            <div className="grid grid-cols-[40px_80px_2fr_1fr_80px_80px_100px_80px] gap-3 border-b border-border pb-2 text-sm font-medium text-muted-foreground">
              <div>Icon</div>
              <div>PID</div>
              <div>Name</div>
              <div>User</div>
              <div>CPU %</div>
              <div>Memory %</div>
              <div>Status</div>
              <div>Actions</div>
            </div>
            <div className="max-h-[500px] space-y-1 overflow-y-auto">
              {filteredProcesses.map((process) => (
                <div
                  key={`${process.pid}-${process.started || ""}`}
                  className="grid grid-cols-[40px_80px_2fr_1fr_80px_80px_100px_80px] gap-3 rounded-lg border border-border bg-card p-2 text-sm transition-all hover:bg-accent/50"
                >
                  <div className="text-xl">{getProcessIcon(process.name)}</div>
                  <div className="font-mono">{process.pid}</div>
                  <div className="truncate" title={process.command}>
                    {process.name}
                  </div>
                  <div className="text-muted-foreground">{process.user || "unknown"}</div>
                  <div
                    className={`font-medium tabular-nums ${process.cpu >= 50
                        ? "text-chart-red"
                        : process.cpu >= 20
                          ? "text-chart-orange"
                          : "text-chart-green"
                      }`}
                  >
                    {process.cpu.toFixed(1)}%
                  </div>
                  <div className="font-medium tabular-nums">{process.mem.toFixed(1)}%</div>
                  <Badge className={getStatusColor(process.state)} variant="secondary">
                    {getStatusLabel(process.state)}
                  </Badge>
                  <DropdownMenu>
                    <DropdownMenuTrigger asChild>
                      <Button variant="ghost" size="icon" className="h-8 w-8">
                        <MoreVertical className="h-4 w-4" />
                      </Button>
                    </DropdownMenuTrigger>
                    <DropdownMenuContent align="end">
                      <DropdownMenuItem onClick={() => handleCopyPid(process.pid)}>
                        <Copy className="mr-2 h-4 w-4" />
                        Copy PID
                      </DropdownMenuItem>
                      <DropdownMenuItem onClick={() => handleForkProcess(process)}>
                        <GitBranch className="mr-2 h-4 w-4" />
                        Fork Process
                      </DropdownMenuItem>
                      <DropdownMenuItem>
                        <PlayCircle className="mr-2 h-4 w-4" />
                        Send to Background
                      </DropdownMenuItem>
                      <DropdownMenuSeparator />
                      <DropdownMenuItem onClick={() => handleKillProcess(process.pid)} className="text-destructive">
                        <X className="mr-2 h-4 w-4" />
                        Kill Process
                      </DropdownMenuItem>
                    </DropdownMenuContent>
                  </DropdownMenu>
                </div>
              ))}
            </div>
          </div>
        </CardContent>
      </Card>

      <Collapsible open={specialProcessesOpen} onOpenChange={setSpecialProcessesOpen}>
        <Card>
          <CardHeader>
            <CollapsibleTrigger className="flex w-full items-center justify-between">
              <CardTitle className="flex items-center gap-2 text-base">
                Special Processes & Fork Animation
                <Badge variant="secondary">{zombieProcesses.length + orphanProcesses.length}</Badge>
              </CardTitle>
              {specialProcessesOpen ? <ChevronUp className="h-4 w-4" /> : <ChevronDown className="h-4 w-4" />}
            </CollapsibleTrigger>
          </CardHeader>
          <CollapsibleContent>
            <CardContent>
              <div className="space-y-4">
                {animatingFork && (
                  <div className="mb-6 rounded-lg border-2 border-primary/50 bg-primary/5 p-4">
                    <h4 className="mb-3 text-sm font-semibold">Process Forking Animation</h4>
                    <ForkAnimation parent={animatingFork.parent} child={animatingFork.child} />
                  </div>
                )}

                <div>
                  <h4 className="mb-2 flex items-center gap-2 text-sm font-medium text-muted-foreground">
                    Zombie Processes
                    <Badge variant="outline">{zombieProcesses.length}</Badge>
                  </h4>
                  {zombieProcesses.length === 0 ? (
                    <p className="text-sm text-muted-foreground">No zombie processes detected</p>
                  ) : (
                    <div className="space-y-1">
                      {zombieProcesses.map((process) => (
                        <div
                          key={process.pid}
                          className="grid grid-cols-[40px_100px_2fr_1fr_120px] gap-4 rounded-lg border border-border bg-card p-2 text-sm"
                        >
                          <div className="text-xl">{getProcessIcon(process.name)}</div>
                          <div className="font-mono">{process.pid}</div>
                          <div>{process.name}</div>
                          <div className="text-muted-foreground">{process.user}</div>
                          <Badge className={getStatusColor(process.state)} variant="secondary">
                            Zombie
                          </Badge>
                        </div>
                      ))}
                    </div>
                  )}
                </div>

                <div>
                  <h4 className="mb-2 flex items-center gap-2 text-sm font-medium text-muted-foreground">
                    Orphan Processes
                    <Badge variant="outline">{orphanProcesses.length}</Badge>
                  </h4>
                  {orphanProcesses.length === 0 ? (
                    <p className="text-sm text-muted-foreground">No orphan processes detected</p>
                  ) : (
                    <div className="space-y-1">
                      {orphanProcesses.map((process) => (
                        <div
                          key={process.pid}
                          className="grid grid-cols-[40px_100px_2fr_1fr_120px] gap-4 rounded-lg border border-border bg-card p-2 text-sm"
                        >
                          <div className="text-xl">{getProcessIcon(process.name)}</div>
                          <div className="font-mono">{process.pid}</div>
                          <div>{process.name}</div>
                          <div className="text-muted-foreground">{process.user}</div>
                          <Badge className={getStatusColor(process.state)} variant="secondary">
                            Orphan
                          </Badge>
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              </div>
            </CardContent>
          </CollapsibleContent>
        </Card>
      </Collapsible>
    </div>
  )
}
