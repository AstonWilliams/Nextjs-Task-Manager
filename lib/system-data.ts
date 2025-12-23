// Simulated system data generation for demo purposes
// In a real implementation, this would come from system APIs

export type ProcessStatus = "running" | "sleeping" | "zombie" | "orphan"

export interface Process {
  pid: number
  name: string
  user: string
  cpu: number
  memory: number
  disk: number // Added disk usage
  network: number // Added network usage
  status: ProcessStatus
  ppid: number | null
  threads: number
  icon: string // Added icon property for process logos
  children?: Process[]
}

export interface SystemMetrics {
  cpu: number
  memory: number
  disk: number
  network: number // Added network metric
  timestamp: number
}

const cpuHistory: number[] = Array(60)
  .fill(0)
  .map(() => Math.random() * 30 + 10)
const memoryHistory: number[] = Array(60)
  .fill(0)
  .map(() => Math.random() * 40 + 30)
const diskHistory: number[] = Array(60)
  .fill(0)
  .map(() => Math.random() * 20 + 40)
const networkHistory: number[] = Array(60)
  .fill(0)
  .map(() => Math.random() * 50 + 10)

export function generateSystemMetrics(): SystemMetrics {
  // Simulate gradual changes in system metrics
  const cpu = Math.max(0, Math.min(100, cpuHistory[cpuHistory.length - 1] + (Math.random() - 0.5) * 10))
  const memory = Math.max(0, Math.min(100, memoryHistory[memoryHistory.length - 1] + (Math.random() - 0.5) * 5))
  const disk = Math.max(0, Math.min(100, diskHistory[diskHistory.length - 1] + (Math.random() - 0.5) * 2))
  const network = Math.max(0, Math.min(100, networkHistory[networkHistory.length - 1] + (Math.random() - 0.5) * 15))

  cpuHistory.push(cpu)
  memoryHistory.push(memory)
  diskHistory.push(disk)
  networkHistory.push(network) // Track network history

  if (cpuHistory.length > 60) cpuHistory.shift()
  if (memoryHistory.length > 60) memoryHistory.shift()
  if (diskHistory.length > 60) diskHistory.shift()
  if (networkHistory.length > 60) networkHistory.shift() // Maintain 60-second window

  return {
    cpu,
    memory,
    disk,
    network, // Include network in return
    timestamp: Date.now(),
  }
}

export function getMetricsHistory() {
  return {
    cpu: [...cpuHistory],
    memory: [...memoryHistory],
    disk: [...diskHistory],
    network: [...networkHistory], // Include network history
  }
}

const processNames = [
  "chrome",
  "firefox",
  "vscode",
  "node",
  "python",
  "docker",
  "postgres",
  "nginx",
  "systemd",
  "bash",
  "ssh",
  "git",
  "npm",
  "redis",
  "mongodb",
]

const users = ["root", "user", "www-data", "postgres", "admin"]

let processIdCounter = 1000
let processList: Process[] = []

export function getProcessIcon(name: string): string {
  const iconMap: Record<string, string> = {
    chrome: "🌐",
    firefox: "🦊",
    vscode: "💻",
    node: "🟢",
    python: "🐍",
    docker: "🐳",
    postgres: "🐘",
    nginx: "🔷",
    systemd: "⚙️",
    bash: "💲",
    ssh: "🔐",
    git: "📦",
    npm: "📦",
    redis: "🔴",
    mongodb: "🍃",
  }
  return iconMap[name.toLowerCase()] || "⚡"
}

export function initializeProcesses(): Process[] {
  processList = Array.from({ length: 25 }, (_, i) => {
    const name = processNames[Math.floor(Math.random() * processNames.length)]
    return {
      pid: processIdCounter++,
      name,
      user: users[Math.floor(Math.random() * users.length)],
      cpu: Math.random() * 25,
      memory: Math.random() * 15,
      disk: Math.random() * 10, // Added disk usage
      network: Math.random() * 30, // Added network usage
      status: i < 22 ? "running" : i === 22 ? "zombie" : i === 23 ? "orphan" : ("sleeping" as ProcessStatus),
      ppid: i > 0 ? Math.floor(Math.random() * i) + 1000 : null,
      threads: Math.floor(Math.random() * 8) + 1,
      icon: getProcessIcon(name), // Assign icon based on process name
    }
  })
  return processList
}

export function getProcesses(): Process[] {
  // Update existing processes with slight variations
  processList = processList.map((proc) => ({
    ...proc,
    cpu: Math.max(0, Math.min(100, proc.cpu + (Math.random() - 0.5) * 5)),
    memory: Math.max(0, Math.min(100, proc.memory + (Math.random() - 0.5) * 2)),
    disk: Math.max(0, Math.min(100, proc.disk + (Math.random() - 0.5) * 3)), // Update disk
    network: Math.max(0, Math.min(100, proc.network + (Math.random() - 0.5) * 8)), // Update network
  }))
  return processList
}

export function killProcess(pid: number): boolean {
  const index = processList.findIndex((p) => p.pid === pid)
  if (index !== -1) {
    processList.splice(index, 1)
    return true
  }
  return false
}

export function forkProcess(pid: number): Process | null {
  const parent = processList.find((p) => p.pid === pid)
  if (!parent) return null

  const child: Process = {
    pid: processIdCounter++,
    name: parent.name,
    user: parent.user,
    cpu: parent.cpu * 0.5,
    memory: parent.memory * 0.5,
    disk: parent.disk * 0.5, // Inherit disk usage
    network: parent.network * 0.5, // Inherit network usage
    status: "running",
    ppid: parent.pid,
    threads: 1,
    icon: parent.icon, // Inherit parent icon
  }

  processList.push(child)
  return child
}

export function getZombieProcesses(): Process[] {
  return processList.filter((p) => p.status === "zombie")
}

export function getOrphanProcesses(): Process[] {
  return processList.filter((p) => p.status === "orphan")
}

export function getUsageColor(value: number): string {
  if (value >= 80) return "chart-red"
  if (value >= 60) return "chart-orange"
  if (value >= 40) return "chart-yellow"
  return "chart-green"
}
