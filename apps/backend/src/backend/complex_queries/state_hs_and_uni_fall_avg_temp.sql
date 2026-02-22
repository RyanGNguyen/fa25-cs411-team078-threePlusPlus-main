-- D) Average fall temp per institution type by state 

-- Baseline
EXPLAIN ANALYZE
SELECT
    t.state,
    t.institution_type,
    COUNT(*) AS institutions_count,
    ROUND(AVG(t.avg_fall_temp), 2) AS avg_fall_temp
FROM (
    -- High schools with approximate weather
    SELECT
        h.school_id AS id,
        h.city,
        h.state,
        'High_School' AS institution_type,
        w.average_temperature_fall AS avg_fall_temp
    FROM High_School h
    JOIN Zip_Lat_Lon z ON h.zip_code = z.zip_code
    JOIN Weather w
      ON ABS(z.latitude  - w.latitude)  < 0.001
     AND ABS(z.longitude - w.longitude) < 0.001

    UNION ALL

    -- Universities with approximate weather
    SELECT
        u.university_id AS id,
        u.city,
        u.state,
        'University' AS institution_type,
        w.average_temperature_fall AS avg_fall_temp
    FROM University u
    JOIN Zip_Lat_Lon z ON u.zip_code = z.zip_code
    JOIN Weather w
      ON ABS(z.latitude  - w.latitude)  < 0.001
     AND ABS(z.longitude - w.longitude) < 0.001
) AS t
GROUP BY t.state, t.institution_type
ORDER BY t.state, institutions_count DESC
LIMIT 15;


-- BTREE on both High_School.zip_code and University.zip_code and Zip_Lat_Lon.zip_code
CREATE INDEX idx_highschool_zip ON High_School(zip_code);
CREATE INDEX idx_university_zip ON University(zip_code);
CREATE INDEX idx_ziplatlon_zip ON Zip_Lat_Lon(zip_code);

EXPLAIN ANALYZE
SELECT
    t.state,
    t.institution_type,
    COUNT(*) AS institutions_count,
    ROUND(AVG(t.avg_fall_temp), 2) AS avg_fall_temp
FROM (
    -- High schools with approximate weather
    SELECT
        h.school_id AS id,
        h.city,
        h.state,
        'High_School' AS institution_type,
        w.average_temperature_fall AS avg_fall_temp
    FROM High_School h
    JOIN Zip_Lat_Lon z ON h.zip_code = z.zip_code
    JOIN Weather w
      ON ABS(z.latitude  - w.latitude)  < 0.001
     AND ABS(z.longitude - w.longitude) < 0.001

    UNION ALL

    -- Universities with approximate weather
    SELECT
        u.university_id AS id,
        u.city,
        u.state,
        'University' AS institution_type,
        w.average_temperature_fall AS avg_fall_temp
    FROM University u
    JOIN Zip_Lat_Lon z ON u.zip_code = z.zip_code
    JOIN Weather w
      ON ABS(z.latitude  - w.latitude)  < 0.001
     AND ABS(z.longitude - w.longitude) < 0.001
) AS t
GROUP BY t.state, t.institution_type
ORDER BY t.state, institutions_count DESC
LIMIT 15;

DROP INDEX idx_highschool_zip ON High_School;
DROP INDEX idx_university_zip ON University;
DROP INDEX idx_ziplatlon_zip ON Zip_Lat_Lon;


-- Composite index on (zip_code, city, state) on High_School and University, and (latitude, longitude) composite on Weather/Zip_Lat_Lon
CREATE INDEX idx_highschool_zip_city_state ON High_School(zip_code, city, state);
CREATE INDEX idx_university_zip_city_state ON University(zip_code, city, state);
CREATE INDEX idx_ziplatlon_latlon ON Zip_Lat_Lon(latitude, longitude);
CREATE INDEX idx_weather_latlon ON Weather(latitude, longitude);

EXPLAIN ANALYZE
SELECT
    t.state,
    t.institution_type,
    COUNT(*) AS institutions_count,
    ROUND(AVG(t.avg_fall_temp), 2) AS avg_fall_temp
FROM (
    -- High schools with approximate weather
    SELECT
        h.school_id AS id,
        h.city,
        h.state,
        'High_School' AS institution_type,
        w.average_temperature_fall AS avg_fall_temp
    FROM High_School h
    JOIN Zip_Lat_Lon z ON h.zip_code = z.zip_code
    JOIN Weather w
      ON ABS(z.latitude  - w.latitude)  < 0.001
     AND ABS(z.longitude - w.longitude) < 0.001

    UNION ALL

    -- Universities with approximate weather
    SELECT
        u.university_id AS id,
        u.city,
        u.state,
        'University' AS institution_type,
        w.average_temperature_fall AS avg_fall_temp
    FROM University u
    JOIN Zip_Lat_Lon z ON u.zip_code = z.zip_code
    JOIN Weather w
      ON ABS(z.latitude  - w.latitude)  < 0.001
     AND ABS(z.longitude - w.longitude) < 0.001
) AS t
GROUP BY t.state, t.institution_type
ORDER BY t.state, institutions_count DESC
LIMIT 15;

DROP INDEX idx_highschool_zip_city_state ON High_School;
DROP INDEX idx_university_zip_city_state ON University;
DROP INDEX idx_ziplatlon_latlon ON Zip_Lat_Lon;
DROP INDEX idx_weather_latlon ON Weather;


-- Precompute materialized temp table that joins Zip_Lat_Lon → Weather and add BTREE on zip_code for fast union input
CREATE TABLE z_to_weather AS
SELECT z.zip_code, z.latitude, z.longitude, w.average_temperature_fall
FROM Zip_Lat_Lon z
JOIN Weather w
  ON w.latitude BETWEEN z.latitude - 0.001 AND z.latitude + 0.001
 AND w.longitude BETWEEN z.longitude - 0.001 AND z.longitude + 0.001;
CREATE INDEX idx_z_to_weather_zip ON z_to_weather(zip_code);

EXPLAIN ANALYZE
SELECT
    t.state,
    t.institution_type,
    COUNT(*) AS institutions_count,
    ROUND(AVG(t.avg_fall_temp), 2) AS avg_fall_temp
FROM (
    SELECT h.school_id id, h.city, h.state, 'High_School' AS institution_type, ztw.average_temperature_fall AS avg_fall_temp
    FROM High_School h
    JOIN z_to_weather ztw ON h.zip_code = ztw.zip_code

    UNION ALL

    SELECT u.university_id id, u.city, u.state, 'University' AS institution_type, ztw.average_temperature_fall AS avg_fall_temp
    FROM University u
    JOIN z_to_weather ztw ON u.zip_code = ztw.zip_code
) AS t
GROUP BY t.state, t.institution_type
ORDER BY t.state, institutions_count DESC
LIMIT 15;

DROP TABLE IF EXISTS z_to_weather;