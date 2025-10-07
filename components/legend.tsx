import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"

export function Legend() {
  return (
    <Card>
      <CardHeader>
        <CardTitle className="text-base">Risk Levels</CardTitle>
      </CardHeader>
      <CardContent className="space-y-2">
        <div className="flex items-center gap-2">
          <div className="w-4 h-4 rounded-full bg-emerald-500" />
          <span className="text-sm">Low Risk</span>
        </div>
        <div className="flex items-center gap-2">
          <div className="w-4 h-4 rounded-full bg-amber-500" />
          <span className="text-sm">Medium Risk</span>
        </div>
        <div className="flex items-center gap-2">
          <div className="w-4 h-4 rounded-full bg-red-500" />
          <span className="text-sm">High Risk</span>
        </div>
        <div className="flex items-center gap-2">
          <div className="w-4 h-4 rounded-full bg-red-900" />
          <span className="text-sm">Critical Risk</span>
        </div>
      </CardContent>
    </Card>
  )
}
