/*

2. Custom Date Range Productivity Summary

Instead of a fixed 7-day window, this version uses variables to represent a custom 
date range (e.g., a specific calendar month, a custom billing period, or a yearly review). 
It returns performance statistics only for the days inside that range.
*/

SET @start_date = '2026-10-01'; -- Define your range start here
SET @end_date   = '2026-10-31'; -- Define your range end here

SELECT 
    DATE(t.created_at) AS focus_date,
    SUM(t.duration_mins) AS total_minutes_focused,
    IFNULL(todo_counts.tasks_completed, 0) AS tasks_completed
FROM tomato t
LEFT JOIN (
    SELECT 
        DATE(updated_at) AS done_date, 
        COUNT(*) AS tasks_completed
    FROM todo
    WHERE userid = 42 
      AND taskstatus = 'Done'
      AND DATE(updated_at) BETWEEN @start_date AND @end_date
    GROUP BY DATE(updated_at)
) todo_counts ON DATE(t.created_at) = todo_counts.done_date
WHERE t.userid = 42 
  AND DATE(t.created_at) BETWEEN @start_date AND @end_date
GROUP BY DATE(t.created_at), todo_counts.tasks_completed
ORDER BY focus_date DESC;

