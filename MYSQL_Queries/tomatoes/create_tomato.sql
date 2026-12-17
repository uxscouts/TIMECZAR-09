
/*
Inserting a new Pomodoro session along with its category and associated keywords is a 
multi-step operation. Since these tables rely on auto-incrementing primary keys (id), 
we need to insert the data in a specific order and use MySQL's LAST_INSERT_ID() function 
to link them together properly.
Because a single SQL statement cannot safely insert into multiple unrelated tables at once, 
this is best handled using a SQL Transaction. This ensures that either everything saves 
perfectly, or nothing does (preventing orphaned records if an error occurs).
Here is the transactional script to add a category, a tomato session, and link 
keywords to that session:
*/

START TRANSACTION;

-- 1. Insert the Category (Skip this step if the category already exists)
-- Replace userid and category details with your actual values
INSERT INTO `category` (`userid`, `category_name`, `favorite`) 
VALUES (42, 'Software Engineering', 1);

-- Save the newly created category ID into a variable
SET @new_category_id = LAST_INSERT_ID();


-- 2. Insert the Tomato focus session, linking it to the category variable
INSERT INTO `tomato` (`userid`, `categoryid`, `title`, `duration_mins`, `notes`) 
VALUES (42, @new_category_id, 'Refactoring Database Layer', 25, 'Cleaned up redundant user IDs');

-- Save the newly created tomato ID into a variable
SET @new_tom_id = LAST_INSERT_ID();


-- 3. Find or Insert Keywords (Assuming the user already has these keywords created)
-- Note: If keywords don't exist yet, you would INSERT them into the `keywords` table first.
-- Here, we fetch the IDs of existing user keywords ('SQL', 'Database', 'Optimization')
-- and insert them directly into the junction table for this tomato session.
INSERT INTO `link_tom_to_keywords` (`tom_id`, `keyword_id`)
SELECT @new_tom_id, id 
FROM `keywords` 
WHERE `userid` = 42 AND `keyword` IN ('SQL', 'Database', 'Optimization');


/*

How this works dynamically in a real application:

In your backend code (Node.js, PHP, Python, etc.), you will usually split this into separate prepared statements:
1. You look up or insert the category to get its ID.
2. You insert the tomato using that category ID, and your database driver will return the new session ID.
3. You loop through your array of tags to find their keyword_ids, then run a batch insert into link_tom_to_keywords.
*/

COMMIT;
