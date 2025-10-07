"use client"

import type React from "react"

import { useState } from "react"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Textarea } from "@/components/ui/textarea"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { DistrictSelector } from "@/components/district-selector"
import type { District } from "@/lib/types"

interface InterventionFormProps {
  districts: District[]
  onSubmit: (data: any) => Promise<void>
}

export function InterventionForm({ districts, onSubmit }: InterventionFormProps) {
  const [isSubmitting, setIsSubmitting] = useState(false)
  const [formData, setFormData] = useState({
    district_id: "",
    title: "",
    description: "",
    intervention_type: "",
    priority: "medium",
    estimated_cost: "",
    estimated_impact: "",
    sectors: [] as string[],
  })

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setIsSubmitting(true)

    try {
      await onSubmit({
        ...formData,
        estimated_cost: formData.estimated_cost ? Number.parseFloat(formData.estimated_cost) : null,
        estimated_impact: formData.estimated_impact ? Number.parseFloat(formData.estimated_impact) : null,
      })

      // Reset form
      setFormData({
        district_id: "",
        title: "",
        description: "",
        intervention_type: "",
        priority: "medium",
        estimated_cost: "",
        estimated_impact: "",
        sectors: [],
      })
    } catch (error) {
      console.error("[v0] Error submitting intervention:", error)
    } finally {
      setIsSubmitting(false)
    }
  }

  const toggleSector = (sector: string) => {
    setFormData((prev) => ({
      ...prev,
      sectors: prev.sectors.includes(sector) ? prev.sectors.filter((s) => s !== sector) : [...prev.sectors, sector],
    }))
  }

  return (
    <Card>
      <CardHeader>
        <CardTitle>Create New Intervention</CardTitle>
        <CardDescription>Propose a new intervention to address malnutrition</CardDescription>
      </CardHeader>
      <CardContent>
        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="space-y-2">
            <Label htmlFor="district">District</Label>
            <DistrictSelector
              districts={districts}
              value={formData.district_id}
              onValueChange={(value) => setFormData((prev) => ({ ...prev, district_id: value }))}
            />
          </div>

          <div className="space-y-2">
            <Label htmlFor="title">Title</Label>
            <Input
              id="title"
              value={formData.title}
              onChange={(e) => setFormData((prev) => ({ ...prev, title: e.target.value }))}
              placeholder="e.g., Community Nutrition Education Program"
              required
            />
          </div>

          <div className="space-y-2">
            <Label htmlFor="description">Description</Label>
            <Textarea
              id="description"
              value={formData.description}
              onChange={(e) => setFormData((prev) => ({ ...prev, description: e.target.value }))}
              placeholder="Describe the intervention and its objectives"
              rows={4}
            />
          </div>

          <div className="grid gap-4 md:grid-cols-2">
            <div className="space-y-2">
              <Label htmlFor="type">Intervention Type</Label>
              <Select
                value={formData.intervention_type}
                onValueChange={(value) => setFormData((prev) => ({ ...prev, intervention_type: value }))}
              >
                <SelectTrigger>
                  <SelectValue placeholder="Select type" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="health">Health</SelectItem>
                  <SelectItem value="agriculture">Agriculture</SelectItem>
                  <SelectItem value="education">Education</SelectItem>
                  <SelectItem value="infrastructure">Infrastructure</SelectItem>
                  <SelectItem value="social_protection">Social Protection</SelectItem>
                </SelectContent>
              </Select>
            </div>

            <div className="space-y-2">
              <Label htmlFor="priority">Priority Level</Label>
              <Select
                value={formData.priority}
                onValueChange={(value) => setFormData((prev) => ({ ...prev, priority: value }))}
              >
                <SelectTrigger>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="low">Low</SelectItem>
                  <SelectItem value="medium">Medium</SelectItem>
                  <SelectItem value="high">High</SelectItem>
                  <SelectItem value="critical">Critical</SelectItem>
                </SelectContent>
              </Select>
            </div>
          </div>

          <div className="grid gap-4 md:grid-cols-2">
            <div className="space-y-2">
              <Label htmlFor="cost">Estimated Cost (USD)</Label>
              <Input
                id="cost"
                type="number"
                value={formData.estimated_cost}
                onChange={(e) => setFormData((prev) => ({ ...prev, estimated_cost: e.target.value }))}
                placeholder="50000"
              />
            </div>

            <div className="space-y-2">
              <Label htmlFor="impact">Expected Impact (%)</Label>
              <Input
                id="impact"
                type="number"
                value={formData.estimated_impact}
                onChange={(e) => setFormData((prev) => ({ ...prev, estimated_impact: e.target.value }))}
                placeholder="15"
              />
            </div>
          </div>

          <div className="space-y-2">
            <Label>Sectors Involved</Label>
            <div className="flex flex-wrap gap-2">
              {["Health", "Agriculture", "Education", "Water & Sanitation", "Social Protection"].map((sector) => (
                <Button
                  key={sector}
                  type="button"
                  variant={formData.sectors.includes(sector) ? "default" : "outline"}
                  size="sm"
                  onClick={() => toggleSector(sector)}
                >
                  {sector}
                </Button>
              ))}
            </div>
          </div>

          <Button type="submit" disabled={isSubmitting} className="w-full">
            {isSubmitting ? "Creating..." : "Create Intervention"}
          </Button>
        </form>
      </CardContent>
    </Card>
  )
}
