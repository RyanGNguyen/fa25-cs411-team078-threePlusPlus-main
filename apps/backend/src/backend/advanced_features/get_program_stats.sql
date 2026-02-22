-- =========================================
-- Stored Procedure: get_program_stats
-- =========================================
-- MySQL-compatible version
-- Returns program statistics and numeric metrics for admitted students
-- Lookback period defaults to 24 months
-- 
-- Advanced SQL Concepts:
--   1. Multiple Joins (App_User → User_Program_Status, Academic_Program → User_Program_Status)
--   2. Aggregation via GROUP BY with conditional SUM for status counts
--   3. SET Operator (UNION ALL to combine metrics for different columns)
--   4. Subqueries that cannot be replaced by joins (scalar subqueries computing
--      percentiles using row numbering against the same base data)
-- =========================================

DROP PROCEDURE IF EXISTS get_program_stats;

CREATE PROCEDURE get_program_stats(
    IN p_program_id INT,
    IN p_lookback_months INT,
    IN p_numeric_cols VARCHAR(255)
)
BEGIN
    DECLARE cutoff_date DATETIME;
    DECLARE v_lookback_months INT;

    -- Set default if NULL is passed
    SET v_lookback_months = IFNULL(p_lookback_months, 24);

    -- Calculate cutoff date (default 24 months for typical application cycles)
    SET cutoff_date = DATE_SUB(NOW(), INTERVAL v_lookback_months MONTH);

    -- =========================================
    -- RESULT SET 1: Main Program Statistics
    -- =========================================
    -- Advanced Concepts: Multiple Joins, GROUP BY Aggregation, Subquery (derived table)
    -- =========================================
    SELECT 
        ap.program_id,
        ap.program_name,
        COALESCE(status_counts.num_considering, 0) AS num_considering,
        COALESCE(status_counts.num_applied, 0) AS num_applied,
        COALESCE(status_counts.num_admitted, 0) AS num_admitted,
        COALESCE(status_counts.num_committed, 0) AS num_committed,
        ROUND(
            COALESCE(status_counts.num_admitted, 0) / 
            NULLIF(COALESCE(status_counts.num_applied, 0), 0), 
            4
        ) AS acceptance_rate,
        ROUND(
            COALESCE(status_counts.num_committed, 0) / 
            NULLIF(COALESCE(status_counts.num_admitted, 0), 0), 
            4
        ) AS yield_rate
    FROM Academic_Program ap
    LEFT JOIN (
        SELECT 
            ups.program_id,
            SUM(CASE WHEN ups.status = 'interested' THEN 1 ELSE 0 END) AS num_considering,
            SUM(CASE WHEN ups.status NOT IN ('interested', 'withdrawn') THEN 1 ELSE 0 END) AS num_applied,
            SUM(CASE WHEN ups.status = 'admitted' THEN 1 ELSE 0 END) AS num_admitted,
            SUM(CASE WHEN ups.status = 'committed' THEN 1 ELSE 0 END) AS num_committed
        FROM User_Program_Status ups
        WHERE ups.created_at >= cutoff_date
        GROUP BY ups.program_id
    ) AS status_counts ON ap.program_id = status_counts.program_id
    WHERE ap.program_id = p_program_id;

    -- =========================================
    -- RESULT SET 2: Numeric Metrics Statistics
    -- =========================================
    -- Advanced Concepts: UNION ALL (SET operator), Multiple Joins, 
    --                    Scalar Subqueries for percentile calculation
    -- =========================================
    
    -- GPA Statistics
    SELECT 
        p_program_id AS program_id,
        'GPA' AS metric_name,
        ROUND(AVG(au.GPA), 2) AS avg_val,
        ROUND(STDDEV_POP(au.GPA), 2) AS stddev_val,
        ROUND(MIN(au.GPA), 2) AS min_val,
        ROUND((
            SELECT AVG(val) 
            FROM (
                SELECT @row := @row + 1 AS row_id, au2.GPA AS val
                FROM (SELECT @row := 0) r, App_User au2
                INNER JOIN User_Program_Status ups2 ON au2.user_id = ups2.user_id
                WHERE ups2.program_id = p_program_id
                  AND ups2.status IN ('admitted', 'committed')
                  AND ups2.created_at >= cutoff_date
                  AND au2.GPA IS NOT NULL
                ORDER BY au2.GPA
            ) ranked
            WHERE row_id IN (FLOOR((@row) * 0.25), CEIL((@row) * 0.25))
        ), 2) AS q1_val,
        ROUND((
            SELECT AVG(val) 
            FROM (
                SELECT @row2 := @row2 + 1 AS row_id, au2.GPA AS val
                FROM (SELECT @row2 := 0) r, App_User au2
                INNER JOIN User_Program_Status ups2 ON au2.user_id = ups2.user_id
                WHERE ups2.program_id = p_program_id
                  AND ups2.status IN ('admitted', 'committed')
                  AND ups2.created_at >= cutoff_date
                  AND au2.GPA IS NOT NULL
                ORDER BY au2.GPA
            ) ranked
            WHERE row_id IN (FLOOR((@row2 + 1) / 2), CEIL((@row2 + 1) / 2))
        ), 2) AS median_val,
        ROUND((
            SELECT AVG(val) 
            FROM (
                SELECT @row3 := @row3 + 1 AS row_id, au2.GPA AS val
                FROM (SELECT @row3 := 0) r, App_User au2
                INNER JOIN User_Program_Status ups2 ON au2.user_id = ups2.user_id
                WHERE ups2.program_id = p_program_id
                  AND ups2.status IN ('admitted', 'committed')
                  AND ups2.created_at >= cutoff_date
                  AND au2.GPA IS NOT NULL
                ORDER BY au2.GPA
            ) ranked
            WHERE row_id IN (FLOOR((@row3) * 0.75), CEIL((@row3) * 0.75))
        ), 2) AS q3_val,
        ROUND(MAX(au.GPA), 2) AS max_val
    FROM App_User au
    INNER JOIN User_Program_Status ups ON au.user_id = ups.user_id
    WHERE ups.program_id = p_program_id
      AND ups.status IN ('admitted', 'committed')
      AND ups.created_at >= cutoff_date
      AND au.GPA IS NOT NULL
      AND FIND_IN_SET('GPA', p_numeric_cols) > 0
    
    UNION ALL
    
    -- SAT Statistics
    SELECT 
        p_program_id AS program_id,
        'SAT' AS metric_name,
        ROUND(AVG(au.SAT), 2) AS avg_val,
        ROUND(STDDEV_POP(au.SAT), 2) AS stddev_val,
        ROUND(MIN(au.SAT), 2) AS min_val,
        ROUND((
            SELECT AVG(val) 
            FROM (
                SELECT @row4 := @row4 + 1 AS row_id, au2.SAT AS val
                FROM (SELECT @row4 := 0) r, App_User au2
                INNER JOIN User_Program_Status ups2 ON au2.user_id = ups2.user_id
                WHERE ups2.program_id = p_program_id
                  AND ups2.status IN ('admitted', 'committed')
                  AND ups2.created_at >= cutoff_date
                  AND au2.SAT IS NOT NULL
                ORDER BY au2.SAT
            ) ranked
            WHERE row_id IN (FLOOR((@row4) * 0.25), CEIL((@row4) * 0.25))
        ), 2) AS q1_val,
        ROUND((
            SELECT AVG(val) 
            FROM (
                SELECT @row5 := @row5 + 1 AS row_id, au2.SAT AS val
                FROM (SELECT @row5 := 0) r, App_User au2
                INNER JOIN User_Program_Status ups2 ON au2.user_id = ups2.user_id
                WHERE ups2.program_id = p_program_id
                  AND ups2.status IN ('admitted', 'committed')
                  AND ups2.created_at >= cutoff_date
                  AND au2.SAT IS NOT NULL
                ORDER BY au2.SAT
            ) ranked
            WHERE row_id IN (FLOOR((@row5 + 1) / 2), CEIL((@row5 + 1) / 2))
        ), 2) AS median_val,
        ROUND((
            SELECT AVG(val) 
            FROM (
                SELECT @row6 := @row6 + 1 AS row_id, au2.SAT AS val
                FROM (SELECT @row6 := 0) r, App_User au2
                INNER JOIN User_Program_Status ups2 ON au2.user_id = ups2.user_id
                WHERE ups2.program_id = p_program_id
                  AND ups2.status IN ('admitted', 'committed')
                  AND ups2.created_at >= cutoff_date
                  AND au2.SAT IS NOT NULL
                ORDER BY au2.SAT
            ) ranked
            WHERE row_id IN (FLOOR((@row6) * 0.75), CEIL((@row6) * 0.75))
        ), 2) AS q3_val,
        ROUND(MAX(au.SAT), 2) AS max_val
    FROM App_User au
    INNER JOIN User_Program_Status ups ON au.user_id = ups.user_id
    WHERE ups.program_id = p_program_id
      AND ups.status IN ('admitted', 'committed')
      AND ups.created_at >= cutoff_date
      AND au.SAT IS NOT NULL
      AND FIND_IN_SET('SAT', p_numeric_cols) > 0
    
    UNION ALL
    
    -- ACT Statistics
    SELECT 
        p_program_id AS program_id,
        'ACT' AS metric_name,
        ROUND(AVG(au.ACT), 2) AS avg_val,
        ROUND(STDDEV_POP(au.ACT), 2) AS stddev_val,
        ROUND(MIN(au.ACT), 2) AS min_val,
        ROUND((
            SELECT AVG(val) 
            FROM (
                SELECT @row7 := @row7 + 1 AS row_id, au2.ACT AS val
                FROM (SELECT @row7 := 0) r, App_User au2
                INNER JOIN User_Program_Status ups2 ON au2.user_id = ups2.user_id
                WHERE ups2.program_id = p_program_id
                  AND ups2.status IN ('admitted', 'committed')
                  AND ups2.created_at >= cutoff_date
                  AND au2.ACT IS NOT NULL
                ORDER BY au2.ACT
            ) ranked
            WHERE row_id IN (FLOOR((@row7) * 0.25), CEIL((@row7) * 0.25))
        ), 2) AS q1_val,
        ROUND((
            SELECT AVG(val) 
            FROM (
                SELECT @row8 := @row8 + 1 AS row_id, au2.ACT AS val
                FROM (SELECT @row8 := 0) r, App_User au2
                INNER JOIN User_Program_Status ups2 ON au2.user_id = ups2.user_id
                WHERE ups2.program_id = p_program_id
                  AND ups2.status IN ('admitted', 'committed')
                  AND ups2.created_at >= cutoff_date
                  AND au2.ACT IS NOT NULL
                ORDER BY au2.ACT
            ) ranked
            WHERE row_id IN (FLOOR((@row8 + 1) / 2), CEIL((@row8 + 1) / 2))
        ), 2) AS median_val,
        ROUND((
            SELECT AVG(val) 
            FROM (
                SELECT @row9 := @row9 + 1 AS row_id, au2.ACT AS val
                FROM (SELECT @row9 := 0) r, App_User au2
                INNER JOIN User_Program_Status ups2 ON au2.user_id = ups2.user_id
                WHERE ups2.program_id = p_program_id
                  AND ups2.status IN ('admitted', 'committed')
                  AND ups2.created_at >= cutoff_date
                  AND au2.ACT IS NOT NULL
                ORDER BY au2.ACT
            ) ranked
            WHERE row_id IN (FLOOR((@row9) * 0.75), CEIL((@row9) * 0.75))
        ), 2) AS q3_val,
        ROUND(MAX(au.ACT), 2) AS max_val
    FROM App_User au
    INNER JOIN User_Program_Status ups ON au.user_id = ups.user_id
    WHERE ups.program_id = p_program_id
      AND ups.status IN ('admitted', 'committed')
      AND ups.created_at >= cutoff_date
      AND au.ACT IS NOT NULL
      AND FIND_IN_SET('ACT', p_numeric_cols) > 0;

END;