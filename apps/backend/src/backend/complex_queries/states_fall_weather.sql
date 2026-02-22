-- A) Average fall temperature & humidity per state for universities (approximate lat/lon join)

-- Baseline
EXPLAIN ANALYZE
SELECT
    u.state,
    ROUND(AVG(w.average_temperature_fall), 2) AS avg_fall_temp,
    ROUND(AVG(w.average_humidity_fall), 2) AS avg_fall_humidity,
    COUNT(DISTINCT u.university_id) AS num_universities
FROM University u
JOIN Zip_Lat_Lon z ON u.zip_code = z.zip_code
JOIN Weather w
  ON ABS(z.latitude  - w.latitude)  < 0.001
 AND ABS(z.longitude - w.longitude) < 0.001
GROUP BY u.state
HAVING num_universities > 0
ORDER BY avg_fall_temp DESC
LIMIT 15;

-- BTree on JOIN attribute (Zip_Lat_Lon.zip_code)
CREATE INDEX idx_ziplatlon_zip ON Zip_Lat_Lon(zip_code);
EXPLAIN ANALYZE
SELECT
    u.state,
    ROUND(AVG(w.average_temperature_fall), 2) AS avg_fall_temp,
    ROUND(AVG(w.average_humidity_fall), 2) AS avg_fall_humidity,
    COUNT(DISTINCT u.university_id) AS num_universities
FROM University u
JOIN Zip_Lat_Lon z ON u.zip_code = z.zip_code
JOIN Weather w
  ON ABS(z.latitude  - w.latitude)  < 0.001
 AND ABS(z.longitude - w.longitude) < 0.001
GROUP BY u.state
HAVING num_universities > 0
ORDER BY avg_fall_temp DESC
LIMIT 15;
DROP INDEX idx_ziplatlon_zip ON Zip_Lat_Lon;

-- Composite BTREE index on (zip_code, latitude, longitude) in Zip_Lat_Lon
CREATE INDEX idx_ziplatlon_zip_lat_lon ON Zip_Lat_Lon(zip_code, latitude, longitude);
EXPLAIN ANALYZE
SELECT
    u.state,
    ROUND(AVG(w.average_temperature_fall), 2) AS avg_fall_temp,
    ROUND(AVG(w.average_humidity_fall), 2) AS avg_fall_humidity,
    COUNT(DISTINCT u.university_id) AS num_universities
FROM University u
JOIN Zip_Lat_Lon z ON u.zip_code = z.zip_code
JOIN Weather w
  ON ABS(z.latitude  - w.latitude)  < 0.001
 AND ABS(z.longitude - w.longitude) < 0.001
GROUP BY u.state
HAVING num_universities > 0
ORDER BY avg_fall_temp DESC
LIMIT 15;
DROP INDEX idx_ziplatlon_zip_lat_lon ON Zip_Lat_Lon;

-- Spatial Index On Bounded box
CREATE SPATIAL INDEX idx_ziplatlon_latlon_spatial ON Zip_Lat_Lon(latlon);

EXPLAIN ANALYZE
SELECT
    u.state,
    ROUND(AVG(w.average_temperature_fall), 2) AS avg_fall_temp,
    ROUND(AVG(w.average_humidity_fall), 2) AS avg_fall_humidity,
    COUNT(DISTINCT u.university_id) AS num_universities
FROM University u
JOIN Zip_Lat_Lon z ON u.zip_code = z.zip_code
JOIN Weather w
  ON w.latitude BETWEEN z.latitude - 0.001 AND z.latitude + 0.001
 AND w.longitude BETWEEN z.longitude - 0.001 AND z.longitude + 0.001
GROUP BY u.state
HAVING num_universities > 0
ORDER BY avg_fall_temp DESC
LIMIT 15;

DROP INDEX idx_ziplatlon_latlon_spatial ON Zip_Lat_Lon;