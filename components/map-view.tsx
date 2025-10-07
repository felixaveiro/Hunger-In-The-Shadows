"use client"

import type React from "react"

import { useEffect, useRef, useState } from "react"
import { Card } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import type { DistrictWithStats } from "@/lib/types"

interface MapViewProps {
  districts: DistrictWithStats[]
  onDistrictClick?: (district: DistrictWithStats) => void
}

export function MapView({ districts, onDistrictClick }: MapViewProps) {
  const canvasRef = useRef<HTMLCanvasElement>(null)
  const [hoveredDistrict, setHoveredDistrict] = useState<DistrictWithStats | null>(null)
  const [mousePos, setMousePos] = useState({ x: 0, y: 0 })

  useEffect(() => {
    const canvas = canvasRef.current
    if (!canvas) return

    const ctx = canvas.getContext("2d")
    if (!ctx) return

    // Set canvas size
    canvas.width = canvas.offsetWidth
    canvas.height = canvas.offsetHeight

    // Rwanda bounds (approximate)
    const bounds = {
      minLat: -2.85,
      maxLat: -1.05,
      minLng: 28.85,
      maxLng: 30.9,
    }

    // Convert lat/lng to canvas coordinates
    const latLngToXY = (lat: number, lng: number) => {
      const x = ((lng - bounds.minLng) / (bounds.maxLng - bounds.minLng)) * canvas.width
      const y = ((bounds.maxLat - lat) / (bounds.maxLat - bounds.minLat)) * canvas.height
      return { x, y }
    }

    // Clear canvas
    ctx.clearRect(0, 0, canvas.width, canvas.height)

    // Draw background
    ctx.fillStyle = "#f8fafc"
    ctx.fillRect(0, 0, canvas.width, canvas.height)

    // Draw districts
    districts.forEach((district) => {
      if (!district.latitude || !district.longitude) return

      const { x, y } = latLngToXY(district.latitude, district.longitude)

      // Determine color based on risk level
      let color = "#10b981" // green - low risk
      if (district.risk_level === "medium") color = "#f59e0b" // amber
      if (district.risk_level === "high") color = "#ef4444" // red
      if (district.risk_level === "critical") color = "#991b1b" // dark red

      // Draw circle for district
      ctx.beginPath()
      ctx.arc(x, y, 8, 0, 2 * Math.PI)
      ctx.fillStyle = color
      ctx.fill()
      ctx.strokeStyle = "#ffffff"
      ctx.lineWidth = 2
      ctx.stroke()

      // Draw label
      ctx.fillStyle = "#1e293b"
      ctx.font = "11px sans-serif"
      ctx.textAlign = "center"
      ctx.fillText(district.name, x, y - 12)
    })
  }, [districts])

  const handleMouseMove = (e: React.MouseEvent<HTMLCanvasElement>) => {
    const canvas = canvasRef.current
    if (!canvas) return

    const rect = canvas.getBoundingClientRect()
    const x = e.clientX - rect.left
    const y = e.clientY - rect.top

    setMousePos({ x: e.clientX, y: e.clientY })

    // Rwanda bounds
    const bounds = {
      minLat: -2.85,
      maxLat: -1.05,
      minLng: 28.85,
      maxLng: 30.9,
    }

    // Convert lat/lng to canvas coordinates
    const latLngToXY = (lat: number, lng: number) => {
      const canvasX = ((lng - bounds.minLng) / (bounds.maxLng - bounds.minLng)) * canvas.width
      const canvasY = ((bounds.maxLat - lat) / (bounds.maxLat - bounds.minLat)) * canvas.height
      return { x: canvasX, y: canvasY }
    }

    // Check if mouse is over any district
    let found = false
    for (const district of districts) {
      if (!district.latitude || !district.longitude) continue

      const { x: dx, y: dy } = latLngToXY(district.latitude, district.longitude)
      const distance = Math.sqrt((x - dx) ** 2 + (y - dy) ** 2)

      if (distance < 12) {
        setHoveredDistrict(district)
        found = true
        break
      }
    }

    if (!found) {
      setHoveredDistrict(null)
    }
  }

  const handleClick = (e: React.MouseEvent<HTMLCanvasElement>) => {
    if (hoveredDistrict && onDistrictClick) {
      onDistrictClick(hoveredDistrict)
    }
  }

  return (
    <div className="relative">
      <canvas
        ref={canvasRef}
        className="w-full h-[600px] rounded-lg border cursor-pointer"
        onMouseMove={handleMouseMove}
        onClick={handleClick}
      />

      {hoveredDistrict && (
        <Card
          className="absolute z-10 p-3 shadow-lg pointer-events-none"
          style={{
            left: mousePos.x + 10,
            top: mousePos.y + 10,
          }}
        >
          <div className="space-y-1">
            <h4 className="font-semibold">{hoveredDistrict.name}</h4>
            <p className="text-sm text-muted-foreground">{hoveredDistrict.province}</p>
            {hoveredDistrict.population && (
              <p className="text-sm">Population: {hoveredDistrict.population.toLocaleString()}</p>
            )}
            {hoveredDistrict.stunting_rate && (
              <p className="text-sm">Stunting: {hoveredDistrict.stunting_rate.toFixed(1)}%</p>
            )}
            {hoveredDistrict.risk_level && (
              <Badge
                variant={
                  hoveredDistrict.risk_level === "critical"
                    ? "destructive"
                    : hoveredDistrict.risk_level === "high"
                      ? "destructive"
                      : hoveredDistrict.risk_level === "medium"
                        ? "default"
                        : "secondary"
                }
              >
                {hoveredDistrict.risk_level} risk
              </Badge>
            )}
          </div>
        </Card>
      )}
    </div>
  )
}
