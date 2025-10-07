-- Ensure pgcrypto extension for gen_random_uuid is available
CREATE EXTENSION IF NOT EXISTS pgcrypto;

-- Create districts table
CREATE TABLE IF NOT EXISTS districts (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  name TEXT NOT NULL UNIQUE,
  province TEXT NOT NULL,
  population INTEGER,
  area_km2 DECIMAL,
  latitude DECIMAL,
  longitude DECIMAL,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Create malnutrition indicators table
CREATE TABLE IF NOT EXISTS malnutrition_indicators (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  district_id UUID REFERENCES districts(id) ON DELETE CASCADE,
  indicator_type TEXT NOT NULL, -- stunting, wasting, underweight, anemia, vitamin_a_deficiency, etc.
  value DECIMAL NOT NULL,
  percentage DECIMAL,
  age_group TEXT, -- 0-6months, 6-23months, 24-59months, etc.
  gender TEXT, -- male, female, all
  year INTEGER NOT NULL,
  quarter INTEGER, -- 1, 2, 3, 4
  data_source TEXT,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Create predictions table
CREATE TABLE IF NOT EXISTS predictions (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  district_id UUID REFERENCES districts(id) ON DELETE CASCADE,
  indicator_type TEXT NOT NULL,
  predicted_value DECIMAL NOT NULL,
  confidence_level DECIMAL,
  prediction_year INTEGER NOT NULL,
  prediction_quarter INTEGER,
  model_version TEXT,
  risk_level TEXT, -- low, medium, high, critical
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Create interventions table
CREATE TABLE IF NOT EXISTS interventions (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  district_id UUID REFERENCES districts(id) ON DELETE CASCADE,
  title TEXT NOT NULL,
  description TEXT,
  intervention_type TEXT NOT NULL, -- health, agriculture, education, infrastructure
  target_indicator TEXT,
  status TEXT DEFAULT 'proposed', -- proposed, approved, ongoing, completed
  priority TEXT, -- low, medium, high, critical
  estimated_cost DECIMAL,
  estimated_impact DECIMAL,
  start_date DATE,
  end_date DATE,
  sectors TEXT[], -- array of sectors involved
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Create policy briefs table
CREATE TABLE IF NOT EXISTS policy_briefs (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  title TEXT NOT NULL,
  district_id UUID REFERENCES districts(id) ON DELETE CASCADE,
  executive_summary TEXT,
  problem_statement TEXT,
  data_analysis TEXT,
  recommendations TEXT,
  implementation_plan TEXT,
  budget_estimate DECIMAL,
  target_sectors TEXT[],
  priority_level TEXT,
  status TEXT DEFAULT 'draft', -- draft, review, approved, published
  created_by TEXT,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Create root causes analysis table
CREATE TABLE IF NOT EXISTS root_causes (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  district_id UUID REFERENCES districts(id) ON DELETE CASCADE,
  cause_category TEXT NOT NULL, -- poverty, food_insecurity, poor_sanitation, lack_of_healthcare, education
  description TEXT,
  severity_score DECIMAL, -- 0-10
  affected_population INTEGER,
  contributing_factors TEXT[],
  evidence TEXT,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Enable Row Level Security
ALTER TABLE districts ENABLE ROW LEVEL SECURITY;
ALTER TABLE malnutrition_indicators ENABLE ROW LEVEL SECURITY;
ALTER TABLE predictions ENABLE ROW LEVEL SECURITY;
ALTER TABLE interventions ENABLE ROW LEVEL SECURITY;
ALTER TABLE policy_briefs ENABLE ROW LEVEL SECURITY;
ALTER TABLE root_causes ENABLE ROW LEVEL SECURITY;

-- Create policies for public read access (data is public for health officials)
CREATE POLICY "Allow public read access to districts" ON districts FOR SELECT USING (true);
CREATE POLICY "Allow public read access to indicators" ON malnutrition_indicators FOR SELECT USING (true);
CREATE POLICY "Allow public read access to predictions" ON predictions FOR SELECT USING (true);
CREATE POLICY "Allow public read access to interventions" ON interventions FOR SELECT USING (true);
CREATE POLICY "Allow public read access to policy briefs" ON policy_briefs FOR SELECT USING (true);
CREATE POLICY "Allow public read access to root causes" ON root_causes FOR SELECT USING (true);

-- Create policies for insert/update/delete (can be restricted later with auth)
CREATE POLICY "Allow public insert to districts" ON districts FOR INSERT WITH CHECK (true);
CREATE POLICY "Allow public insert to indicators" ON malnutrition_indicators FOR INSERT WITH CHECK (true);
CREATE POLICY "Allow public insert to predictions" ON predictions FOR INSERT WITH CHECK (true);
CREATE POLICY "Allow public insert to interventions" ON interventions FOR INSERT WITH CHECK (true);
CREATE POLICY "Allow public insert to policy briefs" ON policy_briefs FOR INSERT WITH CHECK (true);
CREATE POLICY "Allow public insert to root causes" ON root_causes FOR INSERT WITH CHECK (true);

CREATE POLICY "Allow public update to interventions" ON interventions FOR UPDATE USING (true);
CREATE POLICY "Allow public update to policy briefs" ON policy_briefs FOR UPDATE USING (true);

-- Create indexes for better query performance
CREATE INDEX idx_indicators_district ON malnutrition_indicators(district_id);
CREATE INDEX idx_indicators_type ON malnutrition_indicators(indicator_type);
CREATE INDEX idx_indicators_year ON malnutrition_indicators(year);
CREATE INDEX idx_predictions_district ON predictions(district_id);
CREATE INDEX idx_interventions_district ON interventions(district_id);
CREATE INDEX idx_policy_briefs_district ON policy_briefs(district_id);
CREATE INDEX idx_root_causes_district ON root_causes(district_id);
