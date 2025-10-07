"use client"

import React, { useEffect, useState } from "react"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { AlertCircle, Database, Play } from "lucide-react"
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert"

export function DatabaseSetupChecker({ children }: { children?: React.ReactNode }) {
  const [tablesNotFound, setTablesNotFound] = useState<boolean | null>(null)

  useEffect(() => {
    let mounted = true

    const checkDb = async () => {
      try {
        const res = await fetch("/api/db-status")
        const json = await res.json()
        if (!mounted) return
        setTablesNotFound(Boolean(json.tablesNotFound))
      } catch (err) {
        console.error("Error checking DB status:", err)
        if (!mounted) return
        setTablesNotFound(true)
      }
    }

    checkDb()

    return () => {
      mounted = false
    }
  }, [])

  // While checking, render nothing (prevents server/client mismatch)
  if (tablesNotFound === null) return <>{children}</>

  if (tablesNotFound) {
    return (
      <div className="container mx-auto p-6 max-w-4xl">
        <Alert className="mb-6 border-amber-500 bg-amber-50">
          <AlertCircle className="h-4 w-4 text-amber-600" />
          <AlertTitle className="text-amber-900">Database Setup Required</AlertTitle>
          <AlertDescription className="text-amber-800">
            The database tables have not been created yet. Please run the setup scripts to initialize the system.
          </AlertDescription>
        </Alert>

        <Card>
          <CardHeader>
            <div className="flex items-center gap-2">
              <Database className="h-6 w-6 text-primary" />
              <CardTitle>Setup Instructions</CardTitle>
            </div>
            <CardDescription>Follow these steps to set up the Hidden Hunger Tracking System</CardDescription>
          </CardHeader>
          <CardContent className="space-y-6">
            <div className="space-y-4">
              <div className="flex gap-4">
                <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-primary text-primary-foreground font-semibold">
                  1
                </div>
                <div className="space-y-2 flex-1">
                  <h3 className="font-semibold">Run Database Creation Script</h3>
                  <p className="text-sm text-muted-foreground">
                    Run <code className="bg-muted px-2 py-1 rounded text-xs">scripts/001_create_tables.sql</code> to create all
                    necessary database tables.
                  </p>
                  <div className="bg-muted p-3 rounded-lg text-xs font-mono">
                    This script creates: districts, malnutrition_indicators, predictions, interventions,
                    policy_briefs, and root_causes tables
                  </div>
                </div>
              </div>

              <div className="flex gap-4">
                <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-primary text-primary-foreground font-semibold">
                  2
                </div>
                <div className="space-y-2 flex-1">
                  <h3 className="font-semibold">Seed Rwanda Districts Data</h3>
                  <p className="text-sm text-muted-foreground">
                    Run <code className="bg-muted px-2 py-1 rounded text-xs">scripts/002_seed_rwanda_districts.sql</code> to
                    populate Rwanda districts with their geographic data.
                  </p>
                  <div className="bg-muted p-3 rounded-lg text-xs font-mono">
                    This script inserts all districts with provinces, coordinates, and population data
                  </div>
                </div>
              </div>

              <div className="flex gap-4">
                <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-primary text-primary-foreground font-semibold">
                  3
                </div>
                <div className="space-y-2 flex-1">
                  <h3 className="font-semibold">Refresh the Page</h3>
                  <p className="text-sm text-muted-foreground">After running both scripts successfully, refresh this page.</p>
                </div>
              </div>
            </div>

            <Alert>
              <AlertCircle className="h-4 w-4" />
              <AlertTitle>Where to find the scripts?</AlertTitle>
              <AlertDescription>
                Look for the <code className="bg-muted px-2 py-1 rounded text-xs">scripts</code> folder in the project.
              </AlertDescription>
            </Alert>
          </CardContent>
        </Card>
      </div>
    )
  }

  return <>{children}</>
}
