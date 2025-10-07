"use client"

import type React from "react"

import { useState, useEffect } from "react"
import { apiGet, apiPost } from "@/lib/api-client"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { useRouter } from "next/navigation"
import { DatabaseSetupChecker } from "@/components/database-setup-checker"

export default function DataEntryPage() {
  const router = useRouter()
  const [districts, setDistricts] = useState([])
  const [isSubmitting, setIsSubmitting] = useState(false)
  const [isLoading, setIsLoading] = useState(true)

  useEffect(() => {
    const fetchDistricts = async () => {
      try {
        const data = await apiGet('/api/districts')

        if (Array.isArray(data)) setDistricts(data)
        else {
          console.error('[v0] Districts data is not an array:', data)
          setDistricts([])
        }
      } catch (error) {
        console.error('[v0] Error fetching districts:', error)
        setDistricts([])
      } finally {
        setIsLoading(false)
      }
    }

    fetchDistricts()
  }, [])

  const [indicatorForm, setIndicatorForm] = useState({
    district_id: "",
    indicator_type: "",
    value: "",
    percentage: "",
    age_group: "",
    gender: "all",
    year: new Date().getFullYear().toString(),
    quarter: "",
    data_source: "",
  })

  const handleIndicatorSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setIsSubmitting(true)

    try {
      try {
        const created = await apiPost('/api/indicators', {
          ...indicatorForm,
          value: Number.parseFloat(indicatorForm.value),
          percentage: indicatorForm.percentage ? Number.parseFloat(indicatorForm.percentage) : null,
          year: Number.parseInt(indicatorForm.year),
          quarter: indicatorForm.quarter ? Number.parseInt(indicatorForm.quarter) : null,
        })

        if (created) {
          alert('Indicator data saved successfully!')
          setIndicatorForm({
            district_id: '',
            indicator_type: '',
            value: '',
            percentage: '',
            age_group: '',
            gender: 'all',
            year: new Date().getFullYear().toString(),
            quarter: '',
            data_source: '',
          })
        }
      } catch (err) {
        console.error('[v0] Error submitting indicator (apiPost):', err)
        alert('Failed to save indicator data')
      }
    } catch (error) {
      console.error("[v0] Error submitting indicator:", error)
      alert("Failed to save indicator data")
    } finally {
      setIsSubmitting(false)
    }
  }

  return (
    <div className="space-y-6 max-w-4xl">
      <DatabaseSetupChecker />

      <div>
        <h1 className="text-3xl font-bold">Data Entry</h1>
        <p className="text-muted-foreground">Enter malnutrition indicators and related data</p>
      </div>

      <Tabs defaultValue="indicators" className="space-y-4">
        <TabsList>
          <TabsTrigger value="indicators">Malnutrition Indicators</TabsTrigger>
          <TabsTrigger value="root-causes">Root Causes</TabsTrigger>
          <TabsTrigger value="import">Import Data</TabsTrigger>
        </TabsList>

        <TabsContent value="indicators">
          <Card>
            <CardHeader>
              <CardTitle>Add Malnutrition Indicator</CardTitle>
              <CardDescription>Enter data for stunting, wasting, underweight, or other indicators</CardDescription>
            </CardHeader>
            <CardContent>
              {isLoading ? (
                <p className="text-sm text-muted-foreground">Loading districts...</p>
              ) : (
                <form onSubmit={handleIndicatorSubmit} className="space-y-4">
                  <div className="grid gap-4 md:grid-cols-2">
                    <div className="space-y-2">
                      <Label htmlFor="district">District</Label>
                      <Select
                        value={indicatorForm.district_id}
                        onValueChange={(value) => setIndicatorForm((prev) => ({ ...prev, district_id: value }))}
                      >
                        <SelectTrigger>
                          <SelectValue placeholder="Select district" />
                        </SelectTrigger>
                        <SelectContent>
                          {districts.map((district: any) => (
                            <SelectItem key={district.id} value={district.id}>
                              {district.name}
                            </SelectItem>
                          ))}
                        </SelectContent>
                      </Select>
                    </div>

                    <div className="space-y-2">
                      <Label htmlFor="indicator_type">Indicator Type</Label>
                      <Select
                        value={indicatorForm.indicator_type}
                        onValueChange={(value) => setIndicatorForm((prev) => ({ ...prev, indicator_type: value }))}
                      >
                        <SelectTrigger>
                          <SelectValue placeholder="Select indicator" />
                        </SelectTrigger>
                        <SelectContent>
                          <SelectItem value="stunting">Stunting</SelectItem>
                          <SelectItem value="wasting">Wasting</SelectItem>
                          <SelectItem value="underweight">Underweight</SelectItem>
                          <SelectItem value="anemia">Anemia</SelectItem>
                          <SelectItem value="vitamin_a_deficiency">Vitamin A Deficiency</SelectItem>
                          <SelectItem value="iron_deficiency">Iron Deficiency</SelectItem>
                        </SelectContent>
                      </Select>
                    </div>
                  </div>

                  <div className="grid gap-4 md:grid-cols-2">
                    <div className="space-y-2">
                      <Label htmlFor="value">Value</Label>
                      <Input
                        id="value"
                        type="number"
                        step="0.1"
                        value={indicatorForm.value}
                        onChange={(e) => setIndicatorForm((prev) => ({ ...prev, value: e.target.value }))}
                        placeholder="e.g., 35.2"
                        required
                      />
                    </div>

                    <div className="space-y-2">
                      <Label htmlFor="percentage">Percentage (%)</Label>
                      <Input
                        id="percentage"
                        type="number"
                        step="0.1"
                        value={indicatorForm.percentage}
                        onChange={(e) => setIndicatorForm((prev) => ({ ...prev, percentage: e.target.value }))}
                        placeholder="e.g., 35.2"
                      />
                    </div>
                  </div>

                  <div className="grid gap-4 md:grid-cols-3">
                    <div className="space-y-2">
                      <Label htmlFor="age_group">Age Group</Label>
                      <Select
                        value={indicatorForm.age_group}
                        onValueChange={(value) => setIndicatorForm((prev) => ({ ...prev, age_group: value }))}
                      >
                        <SelectTrigger>
                          <SelectValue placeholder="Select age group" />
                        </SelectTrigger>
                        <SelectContent>
                          <SelectItem value="0-6months">0-6 months</SelectItem>
                          <SelectItem value="6-23months">6-23 months</SelectItem>
                          <SelectItem value="24-59months">24-59 months</SelectItem>
                          <SelectItem value="under5">Under 5 years</SelectItem>
                        </SelectContent>
                      </Select>
                    </div>

                    <div className="space-y-2">
                      <Label htmlFor="gender">Gender</Label>
                      <Select
                        value={indicatorForm.gender}
                        onValueChange={(value) => setIndicatorForm((prev) => ({ ...prev, gender: value }))}
                      >
                        <SelectTrigger>
                          <SelectValue />
                        </SelectTrigger>
                        <SelectContent>
                          <SelectItem value="all">All</SelectItem>
                          <SelectItem value="male">Male</SelectItem>
                          <SelectItem value="female">Female</SelectItem>
                        </SelectContent>
                      </Select>
                    </div>

                    <div className="space-y-2">
                      <Label htmlFor="year">Year</Label>
                      <Input
                        id="year"
                        type="number"
                        value={indicatorForm.year}
                        onChange={(e) => setIndicatorForm((prev) => ({ ...prev, year: e.target.value }))}
                        required
                      />
                    </div>
                  </div>

                  <div className="grid gap-4 md:grid-cols-2">
                    <div className="space-y-2">
                      <Label htmlFor="quarter">Quarter (Optional)</Label>
                      <Select
                        value={indicatorForm.quarter}
                        onValueChange={(value) => setIndicatorForm((prev) => ({ ...prev, quarter: value }))}
                      >
                        <SelectTrigger>
                          <SelectValue placeholder="Select quarter" />
                        </SelectTrigger>
                        <SelectContent>
                          <SelectItem value="1">Q1</SelectItem>
                          <SelectItem value="2">Q2</SelectItem>
                          <SelectItem value="3">Q3</SelectItem>
                          <SelectItem value="4">Q4</SelectItem>
                        </SelectContent>
                      </Select>
                    </div>

                    <div className="space-y-2">
                      <Label htmlFor="data_source">Data Source</Label>
                      <Input
                        id="data_source"
                        value={indicatorForm.data_source}
                        onChange={(e) => setIndicatorForm((prev) => ({ ...prev, data_source: e.target.value }))}
                        placeholder="e.g., DHS 2024, NISR Survey"
                      />
                    </div>
                  </div>

                  <Button type="submit" disabled={isSubmitting} className="w-full">
                    {isSubmitting ? "Saving..." : "Save Indicator Data"}
                  </Button>
                </form>
              )}
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="root-causes">
          <Card>
            <CardHeader>
              <CardTitle>Add Root Cause</CardTitle>
              <CardDescription>Document underlying causes of malnutrition</CardDescription>
            </CardHeader>
            <CardContent>
              <p className="text-sm text-muted-foreground">Root cause entry form coming soon...</p>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="import">
          <Card>
            <CardHeader>
              <CardTitle>Import Data</CardTitle>
              <CardDescription>Import data from Rwanda microdata portal or CSV files</CardDescription>
            </CardHeader>
            <CardContent>
              <p className="text-sm text-muted-foreground">Data import functionality coming soon...</p>
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>
    </div>
  )
}
