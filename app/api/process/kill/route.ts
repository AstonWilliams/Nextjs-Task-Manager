import { NextResponse } from "next/server"
import { exec } from "child_process"
import { promisify } from "util"

const execAsync = promisify(exec)

export async function POST(request: Request) {
  try {
    const { pid } = await request.json()

    if (!pid || typeof pid !== "number") {
      return NextResponse.json({ error: "Invalid PID" }, { status: 400 })
    }

    const isWindows = process.platform === "win32"
    const command = isWindows
      ? `taskkill /PID ${pid} /F`  // /F = force
      : `kill -9 ${pid}`           // -9 = SIGKILL (unblockable)

    await execAsync(command)

    return NextResponse.json({ success: true, message: `Process ${pid} terminated` })
  } catch (error: any) {
    console.error("[v0] Kill process error:", error)

    if (error.message.includes("No process found") || error.code === "ESRCH") {
      return NextResponse.json({ error: "Process not found" }, { status: 404 })
    }

    return NextResponse.json(
      { 
        error: "Failed to kill process (permission denied or protected system process)" 
      },
      { status: 403 }
    )
  }
}