-- this works
SELECT c.id, c.category_name AS name, COUNT(t.id) AS total_usage
                FROM `pomodoro_app3`.`category` c
                LEFT JOIN `pomodoro_app3`.`tomato` t ON t.categoryid = c.id
                WHERE c.userid = 1001
                GROUP BY c.id
                ORDER BY c.category_name ASC;
