-- TravelEase PostgreSQL Schema (Demo Travel Booking Platform)

CREATE TABLE IF NOT EXISTS airlines (
    code VARCHAR(4) PRIMARY KEY,
    name VARCHAR(120) NOT NULL,
    airline_type VARCHAR(50) NOT NULL,
    region VARCHAR(40) NOT NULL,
    color_hex VARCHAR(12) NOT NULL,
    bg_hex VARCHAR(12) NOT NULL,
    baggage_allowance VARCHAR(120) NOT NULL,
    extra_baggage BOOLEAN NOT NULL DEFAULT FALSE
);

CREATE TABLE IF NOT EXISTS airports (
    code VARCHAR(4) PRIMARY KEY,
    city VARCHAR(80) NOT NULL,
    country VARCHAR(80) NOT NULL,
    name VARCHAR(180) NOT NULL,
    region VARCHAR(40) NOT NULL,
    parent_city_code VARCHAR(4),
    distance_km INTEGER NOT NULL DEFAULT 0,
    is_primary BOOLEAN NOT NULL DEFAULT TRUE
);

CREATE TABLE IF NOT EXISTS destinations (
    id VARCHAR(60) PRIMARY KEY,
    name VARCHAR(100) NOT NULL,
    state_or_country VARCHAR(100) NOT NULL,
    tagline VARCHAR(255),
    category VARCHAR(50),
    best_time VARCHAR(60),
    duration_label VARCHAR(40),
    starting_price_inr INTEGER NOT NULL,
    rating NUMERIC(3,2) DEFAULT 4.70,
    is_international BOOLEAN NOT NULL DEFAULT FALSE
);

CREATE TABLE IF NOT EXISTS flights (
    id VARCHAR(80) PRIMARY KEY,
    airline_code VARCHAR(4) NOT NULL REFERENCES airlines(code),
    flight_number VARCHAR(20) NOT NULL,
    from_airport_code VARCHAR(4) NOT NULL REFERENCES airports(code),
    to_airport_code VARCHAR(4) NOT NULL REFERENCES airports(code),
    departure_date DATE NOT NULL,
    depart_time VARCHAR(10) NOT NULL,
    arrive_time VARCHAR(10) NOT NULL,
    duration_mins INTEGER NOT NULL,
    stops_count INTEGER NOT NULL DEFAULT 0,
    cabin_class VARCHAR(40) NOT NULL DEFAULT 'Economy',
    price_inr INTEGER NOT NULL,
    student_price_inr INTEGER,
    student_eligible BOOLEAN NOT NULL DEFAULT FALSE,
    check_in_included BOOLEAN NOT NULL DEFAULT TRUE,
    extra_baggage BOOLEAN NOT NULL DEFAULT FALSE,
    refundable BOOLEAN NOT NULL DEFAULT FALSE,
    free_cancellation BOOLEAN NOT NULL DEFAULT FALSE,
    free_seat_selection BOOLEAN NOT NULL DEFAULT FALSE,
    seats_left INTEGER NOT NULL DEFAULT 8,
    is_demo BOOLEAN NOT NULL DEFAULT TRUE
);

CREATE TABLE IF NOT EXISTS wishlist_items (
    id VARCHAR(120) PRIMARY KEY,
    user_id VARCHAR(80),
    item_type VARCHAR(30) NOT NULL,
    title VARCHAR(180) NOT NULL,
    subtitle VARCHAR(255),
    price_inr INTEGER,
    link VARCHAR(255),
    saved_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE IF NOT EXISTS bookings (
    id VARCHAR(60) PRIMARY KEY,
    user_id VARCHAR(80),
    booking_type VARCHAR(30) NOT NULL,
    title VARCHAR(180) NOT NULL,
    provider VARCHAR(180) NOT NULL,
    travel_date VARCHAR(30) NOT NULL,
    travel_time VARCHAR(60),
    passengers_count INTEGER NOT NULL DEFAULT 1,
    amount_inr INTEGER NOT NULL,
    currency_code VARCHAR(6) NOT NULL DEFAULT 'INR',
    seats_csv VARCHAR(255),
    addons_csv VARCHAR(255),
    traveler_name VARCHAR(120),
    traveler_email VARCHAR(160),
    status VARCHAR(40) NOT NULL DEFAULT 'Demo Confirmed',
    is_demo BOOLEAN NOT NULL DEFAULT TRUE,
    created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE IF NOT EXISTS passengers (
    id BIGSERIAL PRIMARY KEY,
    booking_id VARCHAR(60) NOT NULL REFERENCES bookings(id) ON DELETE CASCADE,
    first_name VARCHAR(80) NOT NULL,
    last_name VARCHAR(80) NOT NULL,
    passenger_type VARCHAR(20) NOT NULL DEFAULT 'Adult',
    gender VARCHAR(30)
);

CREATE TABLE IF NOT EXISTS user_preferences (
    user_id VARCHAR(80) PRIMARY KEY,
    country_code VARCHAR(6) NOT NULL DEFAULT 'IN',
    currency_code VARCHAR(6) NOT NULL DEFAULT 'INR',
    language_code VARCHAR(10) NOT NULL DEFAULT 'en',
    preferred_airlines_csv VARCHAR(255),
    cabin_class VARCHAR(40) NOT NULL DEFAULT 'Economy',
    seat_preference VARCHAR(30) NOT NULL DEFAULT 'Window',
    meal_preference VARCHAR(40) NOT NULL DEFAULT 'Vegetarian',
    hotel_category VARCHAR(30) NOT NULL DEFAULT '4-Star',
    budget_tier VARCHAR(30) NOT NULL DEFAULT 'Moderate',
    ai_consent BOOLEAN NOT NULL DEFAULT FALSE,
    updated_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE IF NOT EXISTS user_profiles (
    user_id VARCHAR(80) PRIMARY KEY,
    full_name VARCHAR(120) NOT NULL,
    display_name VARCHAR(80),
    email VARCHAR(160) NOT NULL UNIQUE,
    phone VARCHAR(30),
    date_of_birth VARCHAR(20),
    gender VARCHAR(30),
    bio VARCHAR(400),
    avatar_url TEXT,
    address_line VARCHAR(200),
    city VARCHAR(80),
    state VARCHAR(80),
    country VARCHAR(80) DEFAULT 'India',
    postal_code VARCHAR(20),
    emergency_contact_name VARCHAR(120),
    emergency_contact_phone VARCHAR(30),
    email_verified BOOLEAN NOT NULL DEFAULT FALSE,
    phone_verified BOOLEAN NOT NULL DEFAULT FALSE,
    two_factor_enabled BOOLEAN NOT NULL DEFAULT FALSE,
    reward_points INTEGER NOT NULL DEFAULT 0,
    membership_tier VARCHAR(40) NOT NULL DEFAULT 'Explorer',
    updated_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE IF NOT EXISTS saved_travellers (
    id VARCHAR(80) PRIMARY KEY,
    user_id VARCHAR(80) NOT NULL,
    first_name VARCHAR(80) NOT NULL,
    last_name VARCHAR(80) NOT NULL,
    relation VARCHAR(40) DEFAULT 'Family',
    date_of_birth VARCHAR(20),
    gender VARCHAR(30),
    nationality VARCHAR(60) DEFAULT 'India',
    passport_last4 VARCHAR(8),
    passport_expiry VARCHAR(20),
    seat_preference VARCHAR(30) DEFAULT 'Any',
    meal_preference VARCHAR(40) DEFAULT 'No Preference',
    created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE IF NOT EXISTS travel_documents (
    id VARCHAR(80) PRIMARY KEY,
    user_id VARCHAR(80) NOT NULL,
    doc_type VARCHAR(40) NOT NULL,
    holder_name VARCHAR(120) NOT NULL,
    issuing_country VARCHAR(80) DEFAULT 'India',
    masked_number VARCHAR(40) NOT NULL,
    expiry_date VARCHAR(20),
    verified BOOLEAN NOT NULL DEFAULT FALSE,
    created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE IF NOT EXISTS user_notifications (
    id VARCHAR(80) PRIMARY KEY,
    user_id VARCHAR(80) NOT NULL,
    category VARCHAR(40) NOT NULL,
    title VARCHAR(160) NOT NULL,
    message VARCHAR(500) NOT NULL,
    is_read BOOLEAN NOT NULL DEFAULT FALSE,
    created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE IF NOT EXISTS support_tickets (
    id VARCHAR(80) PRIMARY KEY,
    user_id VARCHAR(80) NOT NULL,
    category VARCHAR(60) NOT NULL,
    priority VARCHAR(20) NOT NULL DEFAULT 'Normal',
    subject VARCHAR(180) NOT NULL,
    description VARCHAR(1000) NOT NULL,
    status VARCHAR(30) NOT NULL DEFAULT 'Open',
    created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP
);

CREATE INDEX IF NOT EXISTS idx_flights_route_date
    ON flights (from_airport_code, to_airport_code, departure_date, cabin_class);
CREATE INDEX IF NOT EXISTS idx_bookings_user_id ON bookings (user_id);
CREATE INDEX IF NOT EXISTS idx_wishlist_user_id ON wishlist_items (user_id);
CREATE INDEX IF NOT EXISTS idx_travellers_user_id ON saved_travellers (user_id);
CREATE INDEX IF NOT EXISTS idx_documents_user_id ON travel_documents (user_id);
CREATE INDEX IF NOT EXISTS idx_notifications_user_id ON user_notifications (user_id);
CREATE INDEX IF NOT EXISTS idx_support_user_id ON support_tickets (user_id);

