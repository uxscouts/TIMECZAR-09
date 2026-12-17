
/*
this works
*/
SELECT COUNT(*) FROM pomodoro_app3.tomato WHERE categoryid = 1 AND userid = 1001;

      
    /**
     * Gets a list of all categories along with the count of how many tomatoes use them.
     * Perfect for feeding a clean React dropdown or list layout.
     */
SELECT c.id, c.category_name AS name, COUNT(t.id) AS total_usage
                FROM pomodoro_app3.category c
                LEFT JOIN pomodoro_app3.tomato t ON t.categoryid = c.id
                WHERE c.userid = 1001
                GROUP BY c.id
                ORDER BY c.category_name ASC


    /**
     * Helper to find exactly how many times a single category is being used.
     */
SELECT COUNT(*) FROM pomodoro_app3.tomato  WHERE categoryid = 1 AND userid = 1001


    /**
     * Step 1: Reassign tomatoes belonging to a category about to be deleted.
     * Defaults to category ID 22 (your fallback category).
     */
UPDATE pomodoro_app3.tomato
                SET categoryid = 22 
                WHERE categoryid = 27 AND userid = 1001 LIMIT 1



    /**
     * Step 2: Delete the category record itself, along with its weekly target goals.
     */

      -- Delete the companion category goals
      DELETE FROM pomodoro_app3.goals WHERE categoryid = 27 LIMIT 1

      --  Delete the actual category profile
      DELETE FROM pomodoro_app3.category WHERE id = 27 LIMIT 1
        
