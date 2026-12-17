/*
1. Unified Goal Tracking (Handles Day, Week, and Month)

This upgraded query automatically detects the timeperiod for each active goal 
and matches it against the correct date filtering criteria using a CASE statement. This allows you to track daily, 
weekly, and monthly goals simultaneously in a single view.
*/



SELECT 
    c.category_name,
    g.timeperiod,
    g.hours AS target_hours,
    ROUND(SUM(IFNULL(t.duration_mins, 0)) / 60.0, 2) AS hours_completed,
    ROUND(g.hours - (SUM(IFNULL(t.duration_mins, 0)) / 60.0), 2) AS hours_remaining
FROM goals g
INNER JOIN category c ON g.categoryid = c.id
LEFT JOIN tomato t ON c.id = t.categoryid 
    AND (
        CASE g.timeperiod
            WHEN 'day'   THEN DATE(t.created_at) = CURRENT_DATE()
            WHEN 'week'  THEN YEARWEEK(t.created_at, 1) = YEARWEEK(CURRENT_DATE(), 1)
            WHEN 'month' THEN YEAR(t.created_at) = YEAR(CURRENT_DATE()) AND MONTH(t.created_at) = MONTH(CURRENT_DATE())
        END
    )
WHERE c.userid = 42 -- Replace with target user ID
  AND g.active = 1
GROUP BY g.id, c.category_name, g.timeperiod, g.hours;
