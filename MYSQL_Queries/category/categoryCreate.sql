/*
(1) first check is category already exists
*/

-- this works
SELECT 1 FROM `pomodoro_app3`.`category` 
WHERE `category_name` LIKE 'Study' AND `userid` = 1001 LIMIT 1


/*
(2) insert a new category
*/

  -- this works
INSERT INTO `pomodoro_app3`.`category` 
(`userid`, `category_name`, `favorite`, `created_at`) 
VALUES (1001, 'Prof. Elarth', 1, CURRENT_TIMESTAMP)


/*
(3) create default goal of 0 value for newly created category
*/

/*
NOTES: Even though this is hard to imagine, you do not need or want the user_id in your goals. You  link the goal
back to a user by the category_id. Users do not have categories with the sane id. A cetegory is unique to each user.
*/

 -- this works
INSERT INTO `pomodoro_app3`.`goals` 
(`categoryid`, `hours`, `active`, `timeperiod`, `created_at`) 
VALUES (27, '0', '1', 'week', CURRENT_TIMESTAMP)


