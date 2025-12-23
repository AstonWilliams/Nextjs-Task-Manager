import { NextResponse } from "next/server"
import si from "systeminformation"

export const dynamic = "force-dynamic"

export async function GET() {
  try {
    const [cpu, mem, disk, network, processes, cpuTemp, graphics, osInfo, networkInterfaces] = await Promise.all([
      si.cpu(),
      si.mem(),
      si.fsSize(),
      si.networkStats(),
      si.processes(),
      si.cpuTemperature(),
      si.graphics(),
      si.osInfo(),
      si.networkInterfaces(),
    ])

    const cpuLoad = await si.currentLoad()
    const cpuSpeed = await si.cpuCurrentSpeed()
    const diskIO = await si.disksIO()

    const sortedProcesses = [...processes.list]
      .sort((a, b) => b.cpu - a.cpu)
      .map((p) => ({
        pid: p.pid,
        parentPid: p.parentPid,
        name: p.name,
        cpu: p.cpu,
        mem: p.mem,
        priority: p.priority,
        memVsz: p.memVsz,
        memRss: p.memRss,
        nice: p.nice,
        started: p.started,
        state: p.state,
        tty: p.tty,
        user: p.user,
        command: p.command,
        path: p.path,
      }))

    const primaryInterface = networkInterfaces.find((ni) => ni.default) || networkInterfaces[0]

    return NextResponse.json({
      cpu: {
        manufacturer: cpu.manufacturer,
        brand: cpu.brand,
        speed: cpu.speed,
        cores: cpu.cores,
        physicalCores: cpu.physicalCores,
        processors: cpu.processors,
        usage: cpuLoad.currentLoad,
        currentSpeed: cpuSpeed.avg,
        minSpeed: cpuSpeed.min,
        maxSpeed: cpuSpeed.max,
        temperature: cpuTemp.main || 0,
        socket: cpu.socket || "Unknown",
        virtualization: cpu.virtualization || false,
        cache: {
          l1d: cpu.cache?.l1d || 0,
          l1i: cpu.cache?.l1i || 0,
          l2: cpu.cache?.l2 || 0,
          l3: cpu.cache?.l3 || 0,
        },
      },
      memory: {
        total: mem.total,
        used: mem.used,
        available: mem.available,
        free: mem.free,
        active: mem.active,
        usage: (mem.used / mem.total) * 100,
        swapTotal: mem.swaptotal,
        swapUsed: mem.swapused,
        speed: 0, // systeminformation doesn't provide this easily
      },
      disk: disk.map((d) => ({
        fs: d.fs,
        type: d.type,
        size: d.size,
        used: d.used,
        available: d.available,
        usage: d.use,
        mount: d.mount,
        rIO_sec: diskIO?.rIO_sec || 0,
        wIO_sec: diskIO?.wIO_sec || 0,
        rIO: diskIO?.rIO || 0,
        wIO: diskIO?.wIO || 0,
      })),
      network: network.map((n) => ({
        iface: n.iface,
        operstate: n.operstate,
        rx_sec: n.rx_sec || 0,
        tx_sec: n.tx_sec || 0,
        rx_bytes: n.rx_bytes || 0,
        tx_bytes: n.tx_bytes || 0,
      })),
      networkInterface: primaryInterface
        ? {
            iface: primaryInterface.iface,
            ip4: primaryInterface.ip4,
            ip6: primaryInterface.ip6,
            mac: primaryInterface.mac,
            type: primaryInterface.type,
            speed: primaryInterface.speed || 0,
            dhcp: primaryInterface.dhcp,
            internal: primaryInterface.internal,
          }
        : null,
      processes: {
        all: processes.all,
        running: processes.running,
        blocked: processes.blocked,
        sleeping: processes.sleeping,
        list: sortedProcesses,
      },
      os: {
        platform: osInfo.platform,
        distro: osInfo.distro,
        release: osInfo.release,
        arch: osInfo.arch,
        hostname: osInfo.hostname,
      },
      graphics: graphics.controllers.map((g) => ({
        model: g.model,
        vendor: g.vendor,
        vram: g.vram || 0,
        vramDynamic: g.vramDynamic || false,
      })),
    })
  } catch (error) {
    console.error("[v0] System info error:", error)
    return NextResponse.json({ error: "Failed to fetch system information" }, { status: 500 })
  }
}
