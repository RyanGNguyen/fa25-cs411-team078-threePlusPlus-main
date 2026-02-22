-- High School Data
LOAD DATA LOCAL INFILE 'high_school.csv'
INTO TABLE High_School
FIELDS TERMINATED BY ','
ENCLOSED BY '"'
LINES TERMINATED BY '\n'
IGNORE 1 ROWS
(@Name, @Address, @City, @State, @Zip)
SET
    school_name = @Name,
    street_addr = @Address,
    city = @City,
    state = @State,
    zip_code = @Zip,
    country = 'United States';

-- Weather Data
LOAD DATA LOCAL INFILE 'lat_lon_weather.csv'
INTO TABLE Weather
FIELDS TERMINATED BY ','
ENCLOSED BY '"'
LINES TERMINATED BY '\n'
IGNORE 1 ROWS
(@Latitude, @Longitude, @F_Temp, @F_Hum, @S_Temp, @S_Hum)
SET
    latitude = CAST(@Latitude AS DECIMAL(9,6)),
    longitude = CAST(@Longitude AS DECIMAL(9,6)),
    average_temperature_fall = CAST(@F_Temp AS DECIMAL(4,1)),
    average_temperature_spring = CAST(@S_Temp AS DECIMAL(4,1)),
    average_humidity_fall = CAST(@F_Hum AS DECIMAL(5,2)),
    average_humidity_spring = CAST(@S_Hum AS DECIMAL(5,2));

-- University Data
LOAD DATA LOCAL INFILE 'university_data.csv'
INTO TABLE University
FIELDS TERMINATED BY ','
ENCLOSED BY '"'
LINES TERMINATED BY '\n'
IGNORE 1 ROWS
(@Name, @URL, @Address, @City, @State, @Zip, @Latitude, @Longitude)
SET
    university_name = @Name,
    street_addr = @Address,
    city = @City,
    state = @State,
    zip_code = @Zip,
    country = 'United States';

-- Zip Data
LOAD DATA LOCAL INFILE 'zip_to_lat_long.csv'
INTO TABLE Zip_Lat_Lon
FIELDS TERMINATED BY ','
ENCLOSED BY '"'
LINES TERMINATED BY '\n'
IGNORE 1 ROWS
(@Zip, @Latitude, @Longitude)
SET
    zip_code = @Zip,
    latitude = CAST(@Latitude AS DECIMAL(9,6)),
    longitude = CAST(@Longitude AS DECIMAL(9,6));
