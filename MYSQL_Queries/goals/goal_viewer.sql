SELECT 
    g.id AS goal_id,
    c.category_name,
    g.hours AS target_hours,
    g.timeperiod,
    g.active
FROM goals g
INNER JOIN category c ON g.categoryid = c.id
WHERE c.userid = 42 AND g.active = 1;
