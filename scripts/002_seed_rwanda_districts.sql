-- Seed Rwanda districts with coordinates
INSERT INTO districts (name, province, latitude, longitude, population) VALUES
-- Kigali City
('Gasabo', 'Kigali City', -1.9403, 30.1380, 530907),
('Kicukiro', 'Kigali City', -1.9900, 30.1030, 318061),
('Nyarugenge', 'Kigali City', -1.9536, 30.0606, 284561),

-- Eastern Province
('Bugesera', 'Eastern Province', -2.2500, 30.1500, 363339),
('Gatsibo', 'Eastern Province', -1.6000, 30.4167, 433020),
('Kayonza', 'Eastern Province', -1.8833, 30.6167, 344157),
('Kirehe', 'Eastern Province', -2.2167, 30.7167, 339579),
('Ngoma', 'Eastern Province', -2.1500, 30.5167, 338907),
('Nyagatare', 'Eastern Province', -1.3000, 30.3333, 466944),
('Rwamagana', 'Eastern Province', -1.9500, 30.4333, 313289),

-- Northern Province
('Burera', 'Northern Province', -1.4833, 29.8833, 338600),
('Gakenke', 'Northern Province', -1.7000, 29.7833, 338586),
('Gicumbi', 'Northern Province', -1.6167, 30.0500, 485127),
('Musanze', 'Northern Province', -1.5000, 29.6333, 368267),
('Rulindo', 'Northern Province', -1.7833, 30.0667, 287681),

-- Southern Province
('Gisagara', 'Southern Province', -2.5833, 29.8333, 312702),
('Huye', 'Southern Province', -2.6000, 29.7500, 381900),
('Kamonyi', 'Southern Province', -2.0333, 29.9833, 340501),
('Muhanga', 'Southern Province', -2.0833, 29.7500, 317619),
('Nyamagabe', 'Southern Province', -2.5000, 29.5000, 365769),
('Nyanza', 'Southern Province', -2.3500, 29.7500, 323719),
('Nyaruguru', 'Southern Province', -2.6833, 29.4333, 317895),
('Ruhango', 'Southern Province', -2.2333, 29.7833, 318885),

-- Western Province
('Karongi', 'Western Province', -2.0000, 29.3833, 333808),
('Ngororero', 'Western Province', -1.8167, 29.5333, 317074),
('Nyabihu', 'Western Province', -1.6500, 29.4833, 288579),
('Nyamasheke', 'Western Province', -2.3500, 29.1167, 362056),
('Rubavu', 'Western Province', -1.6833, 29.2667, 388567),
('Rusizi', 'Western Province', -2.4833, 28.9000, 348586),
('Rutsiro', 'Western Province', -1.9833, 29.3333, 317677)
ON CONFLICT (name) DO NOTHING;
