
/*
This report gives you a clean view of day-by-day output for the past 7 days. 
It shows total focused minutes alongside the number of tasks marked "Done" 
on that exact day.
Note: Since your todo table utilizes updated_at for status changes, this 
query assumes a task is considered completed on the date it was last 
updated to 'Done'.
*/

SELECT 
    past_days.date_axis AS focus_date,
    IFNULL(SUM(t.duration_mins), 0) AS total_minutes_focused,
    IFNULL(todo_counts.tasks_completed, 0) AS tasks_completed
FROM (
    -- Generates a 7-day date range looking backward from today
    SELECT CURRENT_DATE() AS date_axis UNION ALL
    SELECT CURRENT_DATE() - INTERVAL 1 DAY UNION ALL
    SELECT CURRENT_DATE() - INTERVAL 2 DAY UNION ALL
    SELECT CURRENT_DATE() - INTERVAL 3 DAY UNION ALL
    SELECT CURRENT_DATE() - INTERVAL 4 DAY UNION ALL
    SELECT CURRENT_DATE() - INTERVAL 5 DAY UNION ALL
    SELECT CURRENT_DATE() - INTERVAL 6 DAY
) past_days
-- Join pomodoros logged on each specific day
LEFT JOIN tomato t ON DATE(t.created_at) = past_days.date_axis AND t.userid = 42
-- Join a pre-aggregated subquery of completed tasks per day to prevent row-duplication inflation
LEFT JOIN (
    SELECT 
        DATE(updated_at) AS done_date, 
        COUNT(*) AS tasks_completed
    FROM todo
    WHERE userid = 42 
      AND taskstatus = 'Done'
    GROUP BY DATE(updated_at)
) todo_counts ON past_days.date_axis = todo_counts.done_date
GROUP BY past_days.date_axis, todo_counts.tasks_completed
ORDER BY focus_date DESC;
