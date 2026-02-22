-- C) Universities located in regions warmer than the overall average fall temperature

-- Baseline
EXPLAIN ANALYZE
SELECT
    u.university_name,
    u.city,
    u.state,
    w.average_temperature_fall
FROM University u
JOIN Zip_Lat_Lon z ON u.zip_code = z.zip_code
JOIN Weather w
  ON ABS(z.latitude  - w.latitude)  < 0.001
 AND ABS(z.longitude - w.longitude) < 0.001
WHERE w.average_temperature_fall > (
    SELECT AVG(average_temperature_fall) FROM Weather
)
ORDER BY w.average_temperature_fall DESC
LIMIT 15;

-- BTREE on Zip_Lat_Lon.zip_code and BTREE on Weather(average_temperature_fall)
CREATE INDEX idx_ziplatlon_zip ON Zip_Lat_Lon(zip_code);
CREATE INDEX idx_weather_avgfall ON Weather(average_temperature_fall);

EXPLAIN ANALYZE
SELECT
    u.university_name,
    u.city,
    u.state,
    w.average_temperature_fall
FROM University u
JOIN Zip_Lat_Lon z ON u.zip_code = z.zip_code
JOIN Weather w
  ON ABS(z.latitude  - w.latitude)  < 0.001
 AND ABS(z.longitude - w.longitude) < 0.001
WHERE w.average_temperature_fall > (
    SELECT AVG(average_temperature_fall) FROM Weather
)
ORDER BY w.average_temperature_fall DESC
LIMIT 15;

DROP INDEX idx_ziplatlon_zip ON Zip_Lat_Lon;
DROP INDEX idx_weather_avgfall ON Weather;


-- Composite BTREE on (latitude, longitude) for Zip_Lat_Lon and on (latitude, longitude) for Weather
CREATE INDEX idx_ziplatlon_latlon ON Zip_Lat_Lon(latitude, longitude);
CREATE INDEX idx_weather_latlon ON Weather(latitude, longitude);

EXPLAIN ANALYZE
SELECT
    u.university_name,
    u.city,
    u.state,
    w.average_temperature_fall
FROM University u
JOIN Zip_Lat_Lon z ON u.zip_code = z.zip_code
JOIN Weather w
  ON w.latitude BETWEEN z.latitude - 0.001 AND z.latitude + 0.001
 AND w.longitude BETWEEN z.longitude - 0.001 AND z.longitude + 0.001
WHERE w.average_temperature_fall > (
    SELECT AVG(average_temperature_fall) FROM Weather
)
ORDER BY w.average_temperature_fall DESC
LIMIT 15;

DROP INDEX idx_ziplatlon_latlon ON Zip_Lat_Lon;
DROP INDEX idx_weather_latlon ON Weather;


-- Approximate Hash for Zip_Lat_Lon keyed by zip_code (MEMORY) + BTREE on Weather(average_temperature_fall)
CREATE TABLE mem_ziplatlon ENGINE=MEMORY
AS SELECT zip_code, latitude, longitude FROM Zip_Lat_Lon;
ALTER TABLE mem_ziplatlon ADD INDEX idx_mem_zip (zip_code);

CREATE INDEX idx_weather_avgfall ON Weather(average_temperature_fall);

-- Run the rewritten query using mem_ziplatlon
EXPLAIN ANALYZE
SELECT
    u.university_name, u.city, u.state, w.average_temperature_fall
FROM University u
JOIN mem_ziplatlon z ON u.zip_code = z.zip_code
JOIN Weather w
  ON w.latitude BETWEEN z.latitude - 0.001 AND z.latitude + 0.001
 AND w.longitude BETWEEN z.longitude - 0.001 AND z.longitude + 0.001
WHERE w.average_temperature_fall > (
    SELECT AVG(average_temperature_fall) FROM Weather
)
ORDER BY w.average_temperature_fall DESC
LIMIT 15;

DROP TABLE IF EXISTS mem_ziplatlon;
DROP INDEX idx_weather_avgfall ON Weather;