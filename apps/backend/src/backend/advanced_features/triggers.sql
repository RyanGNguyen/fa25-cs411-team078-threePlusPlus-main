-- =========================================
-- Database Triggers for Application Status Management
-- =========================================
-- Purpose: Enforce business rules and maintain data integrity
-- for the User_Program_Status table
-- =========================================

-- =========================================
-- TRIGGER 1: Validate Status Transitions
-- =========================================
-- Purpose: Enforces valid application status workflow transitions
-- Prevents invalid status changes and regressions
-- Valid transitions:
--   interested → pending
--   pending → admitted, deferred, waitlisted, rejected, withdrawn
--   deferred → admitted, withdrawn
--   waitlisted → admitted, withdrawn
--   admitted → committed, withdrawn
-- =========================================

DROP TRIGGER IF EXISTS trg_validate_status_transitions;

CREATE TRIGGER trg_validate_status_transitions
BEFORE UPDATE ON User_Program_Status
FOR EACH ROW
BEGIN
    DECLARE allowed BOOLEAN;

    SET allowed = CASE
        WHEN OLD.status = 'interested' AND NEW.status = 'pending' THEN TRUE
        WHEN OLD.status = 'pending' AND NEW.status IN ('admitted','deferred','waitlisted','rejected','withdrawn') THEN TRUE
        WHEN OLD.status = 'deferred' AND NEW.status IN ('admitted','withdrawn') THEN TRUE
        WHEN OLD.status = 'waitlisted' AND NEW.status IN ('admitted','withdrawn') THEN TRUE
        WHEN OLD.status = 'admitted' AND NEW.status IN ('committed','withdrawn') THEN TRUE
        ELSE FALSE
    END;

    -- Disallow regressions or invalid transitions
    IF allowed = FALSE THEN
        SIGNAL SQLSTATE '45000' SET MESSAGE_TEXT = 'Invalid status transition';
    END IF;
END;

-- =========================================
-- TRIGGER 2: Auto-Withdraw Competing Applications
-- =========================================
-- Purpose: When a user commits to one program, automatically withdraw
-- all other active applications for that user
-- Reflects real-world scenario: can only attend one program
-- =========================================

DROP TRIGGER IF EXISTS trg_post_committed_withdraw_others;

CREATE TRIGGER trg_post_committed_withdraw_others
AFTER UPDATE ON User_Program_Status
FOR EACH ROW
BEGIN
    IF NEW.status = 'committed' THEN
        UPDATE User_Program_Status
        SET status = 'withdrawn'
        WHERE user_id = NEW.user_id
          AND program_id <> NEW.program_id
          AND status IN ('pending', 'admitted', 'deferred', 'waitlisted');  
    END IF;
END;

-- =========================================
-- TRIGGER 3: Validate Application Deletion
-- =========================================
-- Purpose: Prevent deletion of applications that have progressed
-- beyond the 'interested' stage
-- Only allows deletion of applications in 'interested' status
-- Protects submitted applications from accidental deletion
-- =========================================

DROP TRIGGER IF EXISTS trg_validate_delete_application;

CREATE TRIGGER trg_validate_delete_application
BEFORE DELETE ON User_Program_Status
FOR EACH ROW
BEGIN
    IF OLD.status <> 'interested' THEN
        SIGNAL SQLSTATE '45000' SET MESSAGE_TEXT = 'Cannot delete active application';
    END IF;
END;

DELIMITER ;
