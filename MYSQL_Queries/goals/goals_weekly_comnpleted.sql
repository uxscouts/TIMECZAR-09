
/*

1. Goal Progress Tracking (Current Week)

This query calculates how much time a user has spent focusing on a category during the current 
calendar week and compares it against their active weekly goal.

Since tomato.duration_mins is stored in minutes and goals.hours is stored in hours, 
we divide the total minutes by 60.0 to get a direct comparison.
*/

SELECT 
    c.category_name,
    g.hours AS target_hours,
    ROUND(SUM(IFNULL(t.duration_mins, 0)) / 60.0, 2) AS hours_completed,
    ROUND(g.hours - (SUM(IFNULL(t.duration_mins, 0)) / 60.0), 2) AS hours_remaining
FROM goals g
INNER JOIN category c ON g.categoryid = c.id
-- Left join tomatoes so we still see goals even if 0 minutes have been logged this week
LEFT JOIN tomato t ON c.id = t.categoryid 
    AND YEARWEEK(t.created_at, 1) = YEARWEEK(CURRENT_DATE(), 1) -- Only current week (Monday-based)
WHERE c.userid = 42 -- Replace with target user ID
  AND g.active = 1
  AND g.timeperiod = 'week'
GROUP BY g.id, c.category_name, g.hours;
