"use client"

import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { ThemeToggle } from "@/components/theme-toggle"
import { PerformanceTab } from "@/components/performance-tab"
import { ProcessesTab } from "@/components/processes-tab"
import { SystemStatsSummary } from "@/components/system-stats-summary"
import { Activity } from "lucide-react"
import { useSystemData } from "@/hooks/use-system-data"

export default function Home() {
  const { data, loading, error } = useSystemData(1000)

  if (loading && !data) {
    return (
      <div className="flex min-h-screen items-center justify-center">
        <div className="text-center">
          <Activity className="mx-auto h-8 w-8 animate-spin text-primary" />
          <p className="mt-2 text-sm text-muted-foreground">Loading system data...</p>
        </div>
      </div>
    )
  }

  if (error) {
    return (
      <div className="flex min-h-screen items-center justify-center">
        <div className="text-center">
          <p className="text-sm text-destructive">Error: {error}</p>
        </div>
      </div>
    )
  }

  return (
    <div className="min-h-screen bg-background">
      <header className="sticky top-0 z-50 border-b border-border bg-card/50 backdrop-blur supports-[backdrop-filter]:bg-card/30">
        <div className="container mx-auto flex h-14 items-center justify-between px-4">
          <div className="flex items-center gap-2">
            <Activity className="h-5 w-5 text-primary" />
            <h1 className="text-lg font-semibold tracking-tight">System Monitor</h1>
          </div>
          <ThemeToggle />
        </div>
      </header>

      <main className="container mx-auto px-4 py-6">
        <div className="mb-6">
          <SystemStatsSummary data={data} />
        </div>

        <Tabs defaultValue="performance" className="w-full">
          <TabsList className="grid w-full max-w-md grid-cols-2">
            <TabsTrigger value="performance">Performance</TabsTrigger>
            <TabsTrigger value="processes">Processes</TabsTrigger>
          </TabsList>
          <TabsContent value="performance" className="mt-6">
            <PerformanceTab data={data} />
          </TabsContent>
          <TabsContent value="processes" className="mt-6">
            <ProcessesTab data={data} />
          </TabsContent>
        </Tabs>
      </main>
    </div>
  )
}
