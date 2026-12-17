
-- we do this join because we no longer have user id in the goals table
-- having user id in the goals table violate normal rule because the user id then 
-- would exist in redundancy as it is easy to simply join by category - that has user id!

SELECT 
    u.firstname, 
    c.category_name, 
    g.hours, 
    g.timeperiod
FROM goals g
JOIN category c ON g.categoryid = c.id
JOIN users u ON c.userid = u.id
WHERE u.id = :target_user_id;
