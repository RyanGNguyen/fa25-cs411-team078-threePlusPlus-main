-- =========================================
-- Transaction: Submit Application to Program
-- =========================================
-- Purpose: User submits application after verifying they meet requirements
-- Why Transaction: We read user stats and program requirements, then write
--   the status change — these must be consistent (no one changes requirements
--   or user stats between the check and the insert)
-- Isolation Level: REPEATABLE READ
-- =========================================

START TRANSACTION;
SET TRANSACTION ISOLATION LEVEL REPEATABLE READ;

-- =========================================
-- ADVANCED QUERY 1: Eligibility Check with Percentile Comparison
-- =========================================
-- Advanced SQL Concepts:
--   1. Multiple Joins (App_User → Academic_Program → User_Program_Status → University)
--   2. Aggregation via GROUP BY (computing applicant pool statistics)
--   3. Subquery that cannot be replaced by join (scalar subquery for user's own stats
--      compared against aggregate pool statistics)
-- =========================================

WITH Program_Applicant_Stats AS (
    -- Aggregate statistics of admitted students to this program
    SELECT 
        ap.program_id,
        ap.program_name,
        ap.degree_type,
        ap.GPA AS required_gpa,
        ap.SAT AS required_sat,
        ap.ACT AS required_act,
        AVG(au.GPA) AS avg_admitted_gpa,
        AVG(au.SAT) AS avg_admitted_sat,
        AVG(au.ACT) AS avg_admitted_act,
        COUNT(*) AS total_admitted
    FROM Academic_Program ap
    INNER JOIN User_Program_Status ups ON ap.program_id = ups.program_id
    INNER JOIN App_User au ON ups.user_id = au.user_id
    WHERE ups.status IN ('admitted', 'committed')
      AND ap.program_id = ?  -- Parameter: program_id
    GROUP BY ap.program_id, ap.program_name, ap.degree_type, 
             ap.GPA, ap.SAT, ap.ACT
),

User_Stats AS (
    -- Subquery for requesting user's stats (cannot be a simple join because
    -- we need to compare scalar values against aggregated pool data)
    SELECT 
        user_id,
        GPA,
        SAT,
        ACT,
        first_name,
        last_name
    FROM App_User
    WHERE user_id = ?  -- Parameter: user_id
)

SELECT 
    us.user_id,
    us.first_name,
    us.last_name,
    pas.program_name,
    pas.degree_type,
    
    -- User's stats
    us.GPA AS user_gpa,
    us.SAT AS user_sat,
    us.ACT AS user_act,
    
    -- Program requirements
    pas.required_gpa,
    pas.required_sat,
    pas.required_act,
    
    -- Admitted pool comparison
    ROUND(pas.avg_admitted_gpa, 2) AS avg_admitted_gpa,
    ROUND(pas.avg_admitted_sat, 0) AS avg_admitted_sat,
    ROUND(pas.avg_admitted_act, 0) AS avg_admitted_act,
    pas.total_admitted,
    
    -- Eligibility flags
    CASE WHEN us.GPA >= COALESCE(pas.required_gpa, 0) THEN 'MEETS' ELSE 'BELOW' END AS gpa_status,
    CASE WHEN us.SAT >= COALESCE(pas.required_sat, 0) THEN 'MEETS' ELSE 'BELOW' END AS sat_status,
    CASE WHEN us.ACT >= COALESCE(pas.required_act, 0) THEN 'MEETS' ELSE 'BELOW' END AS act_status,
    
    -- Overall eligibility
    CASE 
        WHEN us.GPA >= COALESCE(pas.required_gpa, 0)
         AND (us.SAT >= COALESCE(pas.required_sat, 0) OR us.ACT >= COALESCE(pas.required_act, 0))
        THEN 'ELIGIBLE'
        ELSE 'REQUIREMENTS_NOT_MET'
    END AS eligibility
FROM User_Stats us
CROSS JOIN Program_Applicant_Stats pas;


-- =========================================
-- ADVANCED QUERY 2: User's Application Portfolio with Program Comparison
-- =========================================
-- Advanced SQL Concepts:
--   1. SET Operator (UNION to show current application alongside other programs at same university)
--   2. Multiple Joins (University → Academic_Program → User_Program_Status)
--   3. Aggregation (COUNT of competing applicants per program)
--   4. Subquery (NOT EXISTS to identify unapplied sibling programs)
-- =========================================

WITH Target_University AS (
    SELECT u.university_id, u.university_name, u.city, u.state
    FROM Academic_Program ap
    INNER JOIN University u ON ap.university_id = u.university_id
    WHERE ap.program_id = ?  -- Parameter: program_id
)

-- Programs user has already applied to at this university
SELECT 
    'EXISTING_APPLICATION' AS category,
    tu.university_name,
    ap.program_name,
    ap.degree_type,
    ups.status,
    ups.updated_at,
    applicant_counts.num_applicants
FROM Target_University tu
INNER JOIN Academic_Program ap ON tu.university_id = ap.university_id
INNER JOIN User_Program_Status ups ON ap.program_id = ups.program_id
LEFT JOIN (
    SELECT program_id, COUNT(*) AS num_applicants
    FROM User_Program_Status
    WHERE status NOT IN ('interested', 'withdrawn')
    GROUP BY program_id
) applicant_counts ON ap.program_id = applicant_counts.program_id
WHERE ups.user_id = ?  -- Parameter: user_id

UNION

-- Other programs at same university user hasn't applied to
SELECT 
    'OTHER_PROGRAM' AS category,
    tu.university_name,
    ap.program_name,
    ap.degree_type,
    NULL AS status,
    NULL AS updated_at,
    applicant_counts.num_applicants
FROM Target_University tu
INNER JOIN Academic_Program ap ON tu.university_id = ap.university_id
LEFT JOIN (
    SELECT program_id, COUNT(*) AS num_applicants
    FROM User_Program_Status
    WHERE status NOT IN ('interested', 'withdrawn')
    GROUP BY program_id
) applicant_counts ON ap.program_id = applicant_counts.program_id
WHERE NOT EXISTS (
    SELECT 1 FROM User_Program_Status ups
    WHERE ups.user_id = ?  -- Parameter: user_id
      AND ups.program_id = ap.program_id
)

ORDER BY category, program_name;


-- =========================================
-- DML: Create or Update Application Status
-- =========================================
-- This is why we need the transaction: the eligibility check above must be
-- consistent with this write. If program requirements changed between
-- the SELECT and this INSERT, we could record an invalid application.

INSERT INTO User_Program_Status (user_id, program_id, status)
VALUES (?, ?, 'interested')  -- Parameters: user_id, program_id
ON DUPLICATE KEY UPDATE 
    status = CASE 
        WHEN status = 'interested' THEN 'pending'  -- Valid: interested → pending
        ELSE status  -- Don't change if already past 'interested'
    END,
    updated_at = CASE
        WHEN status = 'interested' THEN NOW()
        ELSE updated_at
    END;

COMMIT;