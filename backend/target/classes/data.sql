-- Seed 15 realistic demo airlines
INSERT INTO airlines (code, name, airline_type, region, color_hex, bg_hex, baggage_allowance, extra_baggage) VALUES
('AI', 'Air India', 'Full Service', 'India', '#B91C1C', '#FEE2E2', '15 kg check-in · 7 kg cabin', TRUE),
('IX', 'Air India Express', 'Value Carrier', 'India', '#EA580C', '#FFEDD5', '15 kg check-in · 7 kg cabin', FALSE),
('6E', 'IndiGo', 'Low Cost', 'India', '#1D4ED8', '#DBEAFE', '15 kg check-in · 7 kg cabin', FALSE),
('QP', 'Akasa Air', 'Low Cost', 'India', '#C2410C', '#FFEDD5', '15 kg check-in · 7 kg cabin', FALSE),
('SG', 'SpiceJet', 'Low Cost', 'India', '#DC2626', '#FEE2E2', '15 kg check-in · 7 kg cabin', FALSE),
('9I', 'Alliance Air', 'Regional', 'India', '#0369A1', '#E0F2FE', '15 kg check-in · 5 kg cabin', FALSE),
('EK', 'Emirates', 'Full Service', 'Gulf', '#991B1B', '#FEE2E2', '30 kg check-in · 7 kg cabin', TRUE),
('QR', 'Qatar Airways', 'Full Service', 'Gulf', '#701A75', '#FAE8FF', '30 kg check-in · 7 kg cabin', TRUE),
('SQ', 'Singapore Airlines', 'Full Service', 'SEA', '#1E3A8A', '#DBEAFE', '25 kg check-in · 7 kg cabin', TRUE),
('EY', 'Etihad Airways', 'Full Service', 'Gulf', '#A16207', '#FEF9C3', '25 kg check-in · 7 kg cabin', TRUE),
('LH', 'Lufthansa', 'Full Service', 'Europe', '#1E3A8A', '#E0E7FF', '23 kg check-in · 8 kg cabin', TRUE),
('BA', 'British Airways', 'Full Service', 'Europe', '#1E40AF', '#DBEAFE', '23 kg check-in · 7 kg cabin', TRUE),
('TG', 'Thai Airways', 'Full Service', 'SEA', '#6B21A8', '#F3E8FF', '25 kg check-in · 7 kg cabin', TRUE),
('MH', 'Malaysia Airlines', 'Full Service', 'SEA', '#1D4ED8', '#DBEAFE', '25 kg check-in · 7 kg cabin', TRUE),
('AK', 'AirAsia', 'Low Cost', 'SEA', '#DC2626', '#FEE2E2', '7 kg cabin (check-in optional)', FALSE)
ON CONFLICT (code) DO NOTHING;

-- Seed primary & nearby Indian and International airports
INSERT INTO airports (code, city, country, name, region, parent_city_code, distance_km, is_primary) VALUES
('BOM', 'Mumbai', 'India', 'Chhatrapati Shivaji Maharaj International Airport', 'India', 'BOM', 0, TRUE),
('NMI', 'Mumbai', 'India', 'Navi Mumbai International Airport', 'India', 'BOM', 25, FALSE),
('DEL', 'Delhi', 'India', 'Indira Gandhi International Airport', 'India', 'DEL', 0, TRUE),
('DXN', 'Delhi', 'India', 'Hindon Airport', 'India', 'DEL', 32, FALSE),
('JWR', 'Delhi', 'India', 'Noida International Airport', 'India', 'DEL', 71, FALSE),
('PNQ', 'Pune', 'India', 'Pune International Airport', 'India', 'PNQ', 0, TRUE),
('BLR', 'Bengaluru', 'India', 'Kempegowda International Airport', 'India', 'BLR', 0, TRUE),
('HYD', 'Hyderabad', 'India', 'Rajiv Gandhi International Airport', 'India', 'HYD', 0, TRUE),
('MAA', 'Chennai', 'India', 'Chennai International Airport', 'India', 'MAA', 0, TRUE),
('CCU', 'Kolkata', 'India', 'Netaji Subhas Chandra Bose International Airport', 'India', 'CCU', 0, TRUE),
('GOI', 'Goa', 'India', 'Dabolim Airport', 'India', 'GOI', 0, TRUE),
('GOX', 'Goa', 'India', 'Manohar International Airport (Mopa)', 'India', 'GOI', 35, FALSE),
('JAI', 'Jaipur', 'India', 'Jaipur International Airport', 'India', 'JAI', 0, TRUE),
('AMD', 'Ahmedabad', 'India', 'Sardar Vallabhbhai Patel International Airport', 'India', 'AMD', 0, TRUE),
('COK', 'Kochi', 'India', 'Cochin International Airport', 'India', 'COK', 0, TRUE),
('SXR', 'Srinagar', 'India', 'Sheikh ul-Alam International Airport', 'India', 'SXR', 0, TRUE),
('VNS', 'Varanasi', 'India', 'Lal Bahadur Shastri International Airport', 'India', 'VNS', 0, TRUE),
('LKO', 'Lucknow', 'India', 'Chaudhary Charan Singh International Airport', 'India', 'LKO', 0, TRUE),
('DXB', 'Dubai', 'United Arab Emirates', 'Dubai International Airport', 'International', 'DXB', 0, TRUE),
('SIN', 'Singapore', 'Singapore', 'Singapore Changi Airport', 'International', 'SIN', 0, TRUE),
('BKK', 'Bangkok', 'Thailand', 'Suvarnabhumi Airport', 'International', 'BKK', 0, TRUE),
('LHR', 'London', 'United Kingdom', 'Heathrow Airport', 'International', 'LHR', 0, TRUE),
('CDG', 'Paris', 'France', 'Charles de Gaulle Airport', 'International', 'CDG', 0, TRUE),
('JFK', 'New York', 'United States', 'John F. Kennedy International Airport', 'International', 'JFK', 0, TRUE),
('MLE', 'Maldives', 'Maldives', 'Velana International Airport', 'International', 'MLE', 0, TRUE),
('DPS', 'Bali', 'Indonesia', 'Ngurah Rai International Airport', 'International', 'DPS', 0, TRUE),
('KUL', 'Kuala Lumpur', 'Malaysia', 'Kuala Lumpur International Airport', 'International', 'KUL', 0, TRUE),
('HND', 'Tokyo', 'Japan', 'Haneda International Airport', 'International', 'HND', 0, TRUE)
ON CONFLICT (code) DO NOTHING;

-- Seed sample destinations
INSERT INTO destinations (id, name, state_or_country, tagline, category, best_time, duration_label, starting_price_inr, rating, is_international) VALUES
('goa', 'Goa', 'Western Coast, India', 'Sunlit beaches, coastal cafés & heritage lanes', 'Beaches', 'Nov – Feb', '3N / 4D', 2899, 4.80, FALSE),
('manali', 'Manali', 'Himachal Pradesh, India', 'Snow-dusted peaks, pine trails & riverside stays', 'Mountains', 'Oct – Jun', '4N / 5D', 3499, 4.70, FALSE),
('jaipur', 'Jaipur', 'Rajasthan, India', 'Rose-pink palaces, hilltop forts & royal bazaars', 'Heritage', 'Oct – Mar', '2N / 3D', 2499, 4.80, FALSE),
('kerala', 'Kerala', 'Malabar & Backwaters, India', 'Emerald houseboat canals, tea hills & spice groves', 'Nature', 'Sep – Mar', '4N / 5D', 4199, 4.90, FALSE),
('mumbai', 'Mumbai', 'Maharashtra, India', 'Marine Drive twilights & coastal street food', 'City Break', 'Nov – Feb', '2N / 3D', 1299, 4.60, FALSE),
('kashmir', 'Kashmir', 'Jammu & Kashmir, India', 'Misty Dal Lake shikaras & alpine meadows', 'Mountains', 'Apr – Oct', '5N / 6D', 6499, 4.90, FALSE)
ON CONFLICT (id) DO NOTHING;

