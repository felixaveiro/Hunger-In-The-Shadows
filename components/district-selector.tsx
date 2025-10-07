"use client"

import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import type { District } from "@/lib/types"

interface DistrictSelectorProps {
  districts: District[]
  value?: string
  onValueChange: (value: string) => void
}

export function DistrictSelector({ districts, value, onValueChange }: DistrictSelectorProps) {
  // Group districts by province
  const groupedDistricts = districts.reduce(
    (acc, district) => {
      if (!acc[district.province]) {
        acc[district.province] = []
      }
      acc[district.province].push(district)
      return acc
    },
    {} as Record<string, District[]>,
  )

  return (
    <Select value={value} onValueChange={onValueChange}>
      <SelectTrigger className="w-full">
        <SelectValue placeholder="Select a district" />
      </SelectTrigger>
      <SelectContent>
        {Object.entries(groupedDistricts).map(([province, provinceDistricts]) => (
          <div key={province}>
            <div className="px-2 py-1.5 text-sm font-semibold text-muted-foreground">{province}</div>
            {provinceDistricts.map((district) => (
              <SelectItem key={district.id} value={district.id}>
                {district.name}
              </SelectItem>
            ))}
          </div>
        ))}
      </SelectContent>
    </Select>
  )
}
