import { NextResponse } from "next/server"

export async function POST(request: Request) {
  try {
    const { pid } = await request.json()

    if (!pid || typeof pid !== "number") {
      return NextResponse.json({ error: "Invalid PID" }, { status: 400 })
    }

    // Import spawn dynamically to avoid Turbopack static analysis issues
    const { spawn } = await import("child_process")

    // Create a simple forked process that will appear in the process list
    // Using a long-running node process to simulate a forked child
    const scriptCode = "setInterval(() => {}, 1000)"
    const args = ["-e", scriptCode]

    const childProcess = spawn("node", args, {
      detached: true,
      stdio: "ignore",
    })

    childProcess.unref()

    const childPid = childProcess.pid

    return NextResponse.json({
      success: true,
      message: `Forked from PID ${pid}`,
      parentPid: pid,
      childPid,
    })
  } catch (error) {
    console.error("[v0] Fork process error:", error)
    return NextResponse.json(
      { error: error instanceof Error ? error.message : "Failed to fork process" },
      { status: 500 },
    )
  }
}
