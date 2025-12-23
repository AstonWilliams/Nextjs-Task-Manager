export interface SystemData {
  cpu: {
    manufacturer: string
    brand: string
    speed: number
    cores: number
    physicalCores: number
    processors: number
    usage: number
    currentSpeed: number
    minSpeed: number
    maxSpeed: number
    temperature: number
    cache: {
      l1d: number
      l1i: number
      l2: number
      l3: number
    }
  }
  memory: {
    total: number
    used: number
    available: number
    free: number
    active: number
    usage: number
    swapTotal: number
    swapUsed: number
  }
  disk: Array<{
    fs: string
    type: string
    size: number
    used: number
    available: number
    usage: number
    mount: string
  }>
  network: Array<{
    iface: string
    operstate: string
    rx_sec: number
    tx_sec: number
    rx_bytes: number
    tx_bytes: number
  }>
  processes: {
    all: number
    running: number
    blocked: number
    sleeping: number
    list: Array<{
      pid: number
      parentPid: number
      name: string
      cpu: number
      mem: number
      priority: number
      memVsz: number
      memRss: number
      nice: number
      started: string
      state: string
      tty: string
      user: string
      command: string
    }>
  }
  os: {
    platform: string
    distro: string
    release: string
    arch: string
    hostname: string
  }
  graphics: Array<{
    model: string
    vendor: string
    vram: number
    vramDynamic: boolean
  }>
}

export interface ProcessAction {
  type: "fork" | "kill" | "background"
  pid: number
  name: string
}
