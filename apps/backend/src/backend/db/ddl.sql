-- =========================================
-- Table: High_School
-- =========================================
DROP TABLE IF EXISTS `High_School`;
CREATE TABLE High_School (
    school_id INT PRIMARY KEY AUTO_INCREMENT,
    school_name VARCHAR(255),
    street_addr VARCHAR(255),
    city VARCHAR(100),
    state VARCHAR(50),
    zip_code VARCHAR(20),
    country VARCHAR(100)
);

-- =========================================
-- Table: University
-- =========================================
DROP TABLE IF EXISTS `University`;
CREATE TABLE University (
    university_id INT PRIMARY KEY AUTO_INCREMENT,
    university_name VARCHAR(255),
    street_addr VARCHAR(255),
    city VARCHAR(100),
    state VARCHAR(50),
    zip_code VARCHAR(20),
    country VARCHAR(100)
);

-- =========================================
-- Table: Weather
-- =========================================
DROP TABLE IF EXISTS `Weather`;
CREATE TABLE Weather (
    latitude DECIMAL(9,6),
    longitude DECIMAL(9,6),
    average_temperature_fall DECIMAL(4,1),
    average_temperature_spring DECIMAL(4,1),
    average_humidity_fall DECIMAL(5,2),
    average_humidity_spring DECIMAL(5,2),
    PRIMARY KEY (latitude, longitude)
);

-- =========================================
-- Table: Academic_Program
-- =========================================
DROP TABLE IF EXISTS `Academic_Program`;
CREATE TABLE Academic_Program (
    program_id INT PRIMARY KEY AUTO_INCREMENT,
    university_id INT NOT NULL,
    department VARCHAR(255),
    program_name VARCHAR(255),
    degree_type VARCHAR(50),
    tuition DECIMAL(12,2),
    GPA DECIMAL(3,2),
    SAT INT,
    ACT INT,
    LSAT INT,
    MCAT INT,
    GMAT INT,
    DAT INT,
    recommendation_letter INT,
    CONSTRAINT fk_program_university
        FOREIGN KEY (university_id)
        REFERENCES University(university_id)
);

-- =========================================
-- Table: App_User
-- =========================================
DROP TABLE IF EXISTS `App_User`;
CREATE TABLE App_User (
    user_id VARCHAR(63) NOT NULL,
    password_hash VARCHAR(255),
    user_name VARCHAR(100),
    created_at DATETIME,
    first_name VARCHAR(100),
    last_name VARCHAR(100),
    school_id INT,
    program_id INT,
    GPA DECIMAL(3,2),
    SAT INT,
    ACT INT,
    GRE INT,
    GMAT INT,
    LSAT INT,
    DAT INT,
    MCAT INT,
    PRIMARY KEY (`user_id`),
    CONSTRAINT fk_appuser_highschool
        FOREIGN KEY (school_id)
        REFERENCES High_School(school_id),
    CONSTRAINT fk_appuser_program
        FOREIGN KEY (program_id)
        REFERENCES Academic_Program(program_id)
);

-- =========================================
-- Table: User_Program_Status
-- =========================================
DROP TABLE IF EXISTS `User_Program_Status`;
CREATE TABLE User_Program_Status (
    application_id INT PRIMARY KEY AUTO_INCREMENT,
    user_id VARCHAR(63) NOT NULL,
    program_id INT NOT NULL,
    status VARCHAR(50) NOT NULL DEFAULT 'interested',
    created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
    updated_at DATETIME DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    CONSTRAINT fk_ups_user
        FOREIGN KEY (user_id)
        REFERENCES App_User(user_id),
    CONSTRAINT fk_ups_program
        FOREIGN KEY (program_id)
        REFERENCES Academic_Program(program_id),
    UNIQUE KEY unique_user_program (user_id, program_id)
);

-- =========================================
-- Table: Program_Offered_By
-- =========================================
DROP TABLE IF EXISTS `Program_Offered_By`;
CREATE TABLE Program_Offered_By (
    program_id INT,
    university_id INT,
    PRIMARY KEY (program_id, university_id),
    CONSTRAINT fk_pob_program
        FOREIGN KEY (program_id)
        REFERENCES Academic_Program(program_id),
    CONSTRAINT fk_pob_university
        FOREIGN KEY (university_id)
        REFERENCES University(university_id)
);

-- =========================================
-- Table: Zip_Lat_Lon
-- =========================================
DROP TABLE IF EXISTS `Zip_Lat_Lon`;
CREATE TABLE Zip_Lat_Lon(
    zip_code VARCHAR(20) PRIMARY KEY, 
    latitude DECIMAL(9,6),
    longitude DECIMAL(9,6)
);

-- =========================================
-- Indexes for Complex Queries
-- =========================================

-- Indexes for High_School (used in cities_hs_and_uni.sql and state_hs_and_uni_fall_avg_temp.sql)
CREATE INDEX idx_highschool_city_state ON High_School(city, state);
CREATE INDEX idx_highschool_zip ON High_School(zip_code);

-- Indexes for University (used in cities_hs_and_uni.sql, state_hs_and_uni_fall_avg_temp.sql, states_fall_weather.sql)
CREATE INDEX idx_university_city_state ON University(city, state);
CREATE INDEX idx_university_zip ON University(zip_code);

-- Indexes for Zip_Lat_Lon (used in all complex weather queries)
-- Note: zip_code already has PRIMARY KEY index
CREATE INDEX idx_ziplatlon_latlon ON Zip_Lat_Lon(latitude, longitude);

-- Indexes for Weather (used in warm_fall_uni.sql, state_hs_and_uni_fall_avg_temp.sql, states_fall_weather.sql)
-- Note: (latitude, longitude) already has PRIMARY KEY index
CREATE INDEX idx_weather_avgfall ON Weather(average_temperature_fall);