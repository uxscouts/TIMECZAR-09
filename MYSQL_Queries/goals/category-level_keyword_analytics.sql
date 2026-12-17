/*

3. Category-Level Keyword Analytics

This query links your tags to specific category buckets. This lets you drill down and 
see exactly where keywords are generating focus within a parent category. For example, 
if you have a "Work" category, you can see how much time went to the "Coding" tag vs 
the "Meetings" tag.

*/

SELECT 
    c.category_name,
    k.keyword,
    COUNT(t.id) AS total_pomodoros,
    SUM(t.duration_mins) AS total_focus_minutes,
    ROUND(SUM(t.duration_mins) / 60.0, 2) AS total_focus_hours
FROM category c
INNER JOIN tomato t ON c.id = t.categoryid
INNER JOIN link_tom_to_keywords ltk ON t.id = ltk.tom_id
INNER JOIN keywords k ON ltk.keyword_id = k.id
WHERE c.userid = 42 -- Replace with target user ID
GROUP BY c.id, c.category_name, k.id, k.keyword
ORDER BY c.category_name ASC, total_focus_minutes DESC;
