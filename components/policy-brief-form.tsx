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
import { Sparkles } from "lucide-react"
import type { District } from "@/lib/types"

interface PolicyBriefFormProps {
  districts: District[]
  onSubmit: (data: any) => Promise<void>
  onGenerate?: (districtId: string) => Promise<any>
}

export function PolicyBriefForm({ districts, onSubmit, onGenerate }: PolicyBriefFormProps) {
  const [isSubmitting, setIsSubmitting] = useState(false)
  const [isGenerating, setIsGenerating] = useState(false)
  const [formData, setFormData] = useState({
    district_id: "",
    title: "",
    executive_summary: "",
    problem_statement: "",
    data_analysis: "",
    recommendations: "",
    implementation_plan: "",
    budget_estimate: "",
    priority_level: "medium",
    target_sectors: [] as string[],
  })

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setIsSubmitting(true)

    try {
      await onSubmit({
        ...formData,
        budget_estimate: formData.budget_estimate ? Number.parseFloat(formData.budget_estimate) : null,
      })
    } catch (error) {
      console.error("[v0] Error submitting policy brief:", error)
    } finally {
      setIsSubmitting(false)
    }
  }

  const handleGenerate = async () => {
    if (!formData.district_id || !onGenerate) return

    setIsGenerating(true)
    try {
      const generated = await onGenerate(formData.district_id)
      setFormData((prev) => ({
        ...prev,
        ...generated,
      }))
    } catch (error) {
      console.error("[v0] Error generating policy brief:", error)
    } finally {
      setIsGenerating(false)
    }
  }

  const toggleSector = (sector: string) => {
    setFormData((prev) => ({
      ...prev,
      target_sectors: prev.target_sectors.includes(sector)
        ? prev.target_sectors.filter((s) => s !== sector)
        : [...prev.target_sectors, sector],
    }))
  }

  return (
    <Card>
      <CardHeader>
        <CardTitle>Create Policy Brief</CardTitle>
        <CardDescription>Generate evidence-based policy recommendations</CardDescription>
      </CardHeader>
      <CardContent>
        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="space-y-2">
            <Label htmlFor="district">District</Label>
            <div className="flex gap-2">
              <div className="flex-1">
                <DistrictSelector
                  districts={districts}
                  value={formData.district_id}
                  onValueChange={(value) => setFormData((prev) => ({ ...prev, district_id: value }))}
                />
              </div>
              {onGenerate && (
                <Button
                  type="button"
                  variant="outline"
                  onClick={handleGenerate}
                  disabled={!formData.district_id || isGenerating}
                >
                  <Sparkles className="h-4 w-4 mr-2" />
                  {isGenerating ? "Generating..." : "Auto-Generate"}
                </Button>
              )}
            </div>
          </div>

          <div className="space-y-2">
            <Label htmlFor="title">Title</Label>
            <Input
              id="title"
              value={formData.title}
              onChange={(e) => setFormData((prev) => ({ ...prev, title: e.target.value }))}
              placeholder="e.g., Policy Brief: Addressing Malnutrition in [District]"
              required
            />
          </div>

          <div className="space-y-2">
            <Label htmlFor="executive_summary">Executive Summary</Label>
            <Textarea
              id="executive_summary"
              value={formData.executive_summary}
              onChange={(e) => setFormData((prev) => ({ ...prev, executive_summary: e.target.value }))}
              placeholder="Brief overview of the key findings and recommendations"
              rows={3}
            />
          </div>

          <div className="space-y-2">
            <Label htmlFor="problem_statement">Problem Statement</Label>
            <Textarea
              id="problem_statement"
              value={formData.problem_statement}
              onChange={(e) => setFormData((prev) => ({ ...prev, problem_statement: e.target.value }))}
              placeholder="Describe the malnutrition challenge and its scope"
              rows={4}
            />
          </div>

          <div className="space-y-2">
            <Label htmlFor="data_analysis">Data Analysis</Label>
            <Textarea
              id="data_analysis"
              value={formData.data_analysis}
              onChange={(e) => setFormData((prev) => ({ ...prev, data_analysis: e.target.value }))}
              placeholder="Present key data findings and trends"
              rows={4}
            />
          </div>

          <div className="space-y-2">
            <Label htmlFor="recommendations">Recommendations</Label>
            <Textarea
              id="recommendations"
              value={formData.recommendations}
              onChange={(e) => setFormData((prev) => ({ ...prev, recommendations: e.target.value }))}
              placeholder="List specific policy recommendations"
              rows={5}
            />
          </div>

          <div className="space-y-2">
            <Label htmlFor="implementation_plan">Implementation Plan</Label>
            <Textarea
              id="implementation_plan"
              value={formData.implementation_plan}
              onChange={(e) => setFormData((prev) => ({ ...prev, implementation_plan: e.target.value }))}
              placeholder="Outline steps for implementation"
              rows={4}
            />
          </div>

          <div className="grid gap-4 md:grid-cols-2">
            <div className="space-y-2">
              <Label htmlFor="budget">Budget Estimate (USD)</Label>
              <Input
                id="budget"
                type="number"
                value={formData.budget_estimate}
                onChange={(e) => setFormData((prev) => ({ ...prev, budget_estimate: e.target.value }))}
                placeholder="250000"
              />
            </div>

            <div className="space-y-2">
              <Label htmlFor="priority">Priority Level</Label>
              <Select
                value={formData.priority_level}
                onValueChange={(value) => setFormData((prev) => ({ ...prev, priority_level: value }))}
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

          <div className="space-y-2">
            <Label>Target Sectors</Label>
            <div className="flex flex-wrap gap-2">
              {["Health", "Agriculture", "Education", "Water & Sanitation", "Social Protection", "Infrastructure"].map(
                (sector) => (
                  <Button
                    key={sector}
                    type="button"
                    variant={formData.target_sectors.includes(sector) ? "default" : "outline"}
                    size="sm"
                    onClick={() => toggleSector(sector)}
                  >
                    {sector}
                  </Button>
                ),
              )}
            </div>
          </div>

          <Button type="submit" disabled={isSubmitting} className="w-full">
            {isSubmitting ? "Creating..." : "Create Policy Brief"}
          </Button>
        </form>
      </CardContent>
    </Card>
  )
}
