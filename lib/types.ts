export interface District {
  id: string
  name: string
  province: string
  population?: number
  area_km2?: number
  latitude?: number
  longitude?: number
  created_at?: string
}

export interface MalnutritionIndicator {
  id: string
  district_id: string
  indicator_type: string
  value: number
  percentage?: number
  age_group?: string
  gender?: string
  year: number
  quarter?: number
  data_source?: string
  created_at?: string
}

export interface Prediction {
  id: string
  district_id: string
  indicator_type: string
  predicted_value: number
  confidence_level?: number
  prediction_year: number
  prediction_quarter?: number
  model_version?: string
  risk_level?: string
  created_at?: string
  ai_insights?: {
    trend_analysis: string
    key_factors: string[]
    recommendations: string[]
    intervention_priority: string
  }
}

export interface Intervention {
  id: string
  district_id: string
  title: string
  description?: string
  intervention_type: string
  target_indicator?: string
  status?: string
  priority?: string
  estimated_cost?: number
  estimated_impact?: number
  start_date?: string
  end_date?: string
  sectors?: string[]
  created_at?: string
  updated_at?: string
}

export interface PolicyBrief {
  id: string
  title: string
  district_id: string
  executive_summary?: string
  problem_statement?: string
  data_analysis?: string
  recommendations?: string
  implementation_plan?: string
  budget_estimate?: number
  target_sectors?: string[]
  priority_level?: string
  status?: string
  created_by?: string
  created_at?: string
  updated_at?: string
}

export interface RootCause {
  id: string
  district_id: string
  cause_category: string
  description?: string
  severity_score?: number
  affected_population?: number
  contributing_factors?: string[]
  evidence?: string
  created_at?: string
}

export interface DistrictWithStats extends District {
  stunting_rate?: number
  wasting_rate?: number
  underweight_rate?: number
  risk_level?: string
}
