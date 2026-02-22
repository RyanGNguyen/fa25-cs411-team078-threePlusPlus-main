-- B) Cities that have BOTH at least one high school and one university (join + aggregation)

-- Baseline
EXPLAIN ANALYZE
SELECT
    h.city,
    h.state,
    COUNT(DISTINCT h.school_id)     AS num_high_schools,
    COUNT(DISTINCT u.university_id) AS num_universities
FROM High_School h
JOIN University u
  ON h.city = u.city AND h.state = u.state
GROUP BY h.city, h.state
ORDER BY num_universities DESC, num_high_schools DESC
LIMIT 15;

-- Composite BTREE index on (city, state)
CREATE INDEX idx_highschool_city_state ON High_School(city, state);
CREATE INDEX idx_university_city_state ON University(city, state);
EXPLAIN ANALYZE
SELECT
    h.city,
    h.state,
    COUNT(DISTINCT h.school_id)     AS num_high_schools,
    COUNT(DISTINCT u.university_id) AS num_universities
FROM High_School h
JOIN University u
  ON h.city = u.city AND h.state = u.state
GROUP BY h.city, h.state
ORDER BY num_universities DESC, num_high_schools DESC
LIMIT 15;
DROP INDEX idx_highschool_city_state ON High_School;
DROP INDEX idx_university_city_state ON University;

-- Approximate Hash Index on (city, state)
CREATE TABLE mem_university ENGINE=MEMORY
AS SELECT university_id, city, state FROM University;
ALTER TABLE mem_university ADD INDEX idx_mem_univ_city_state (city, state);

EXPLAIN ANALYZE
SELECT
    h.city, h.state,
    COUNT(DISTINCT h.school_id) AS num_high_schools,
    COUNT(DISTINCT m.university_id) AS num_universities
FROM High_School h
JOIN mem_university m ON h.city = m.city AND h.state = m.state
GROUP BY h.city, h.state
ORDER BY num_universities DESC, num_high_schools DESC
LIMIT 15;

DROP TABLE IF EXISTS mem_university;

-- BTree Indices on city, state, school_id
CREATE INDEX idx_highschool_city_state_schoolid ON High_School(city, state, school_id);
CREATE INDEX idx_university_city_state ON University(city, state);

EXPLAIN ANALYZE
SELECT
    h.city,
    h.state,
    COUNT(DISTINCT h.school_id)     AS num_high_schools,
    COUNT(DISTINCT u.university_id) AS num_universities
FROM High_School h
JOIN University u
  ON h.city = u.city AND h.state = u.state
GROUP BY h.city, h.state
ORDER BY num_universities DESC, num_high_schools DESC
LIMIT 15;

DROP INDEX idx_highschool_city_state_schoolid ON High_School;
DROP INDEX idx_university_city_state ON University;