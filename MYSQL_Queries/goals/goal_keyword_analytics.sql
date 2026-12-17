/*

2. Keyword Analytics (Most Focused Tags)

This query identifies which keywords are receiving the most focus time. Because you 
have a many-to-many relationship using link_tom_to_keywords, 
individual focus sessions can have multiple keywords attached. 
This query ranks them by total minutes logged.
*/

SELECT 
    k.keyword,
    COUNT(t.id) AS total_pomodoros_logged,
    SUM(t.duration_mins) AS total_focus_minutes,
    ROUND(SUM(t.duration_mins) / 60.0, 2) AS total_focus_hours
FROM keywords k
INNER JOIN link_tom_to_keywords ltk ON k.id = ltk.keyword_id
INNER JOIN tomato t ON ltk.tom_id = t.id
WHERE k.userid = 42 -- Replace with target user ID
GROUP BY k.id, k.keyword
ORDER BY total_focus_minutes DESC;
