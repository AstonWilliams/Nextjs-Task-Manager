"use client"

import { useState, useEffect, useCallback } from "react"
import type { SystemData } from "@/lib/system-types"

export function useSystemData(refreshInterval = 1000) {
  const [data, setData] = useState<SystemData | null>(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)

  const fetchData = useCallback(async () => {
    try {
      const response = await fetch("/api/system")
      if (!response.ok) throw new Error("Failed to fetch system data")
      const systemData = await response.json()
      setData(systemData)
      setError(null)
    } catch (err) {
      setError(err instanceof Error ? err.message : "Unknown error")
    } finally {
      setLoading(false)
    }
  }, [])

  useEffect(() => {
    fetchData()
    const interval = setInterval(fetchData, refreshInterval)
    return () => clearInterval(interval)
  }, [fetchData, refreshInterval])

  return { data, loading, error, refetch: fetchData }
}
