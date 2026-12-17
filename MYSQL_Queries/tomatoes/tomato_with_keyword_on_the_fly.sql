
/*
To create keywords on the fly while enforcing your constraint—where a single keyword can be 
linked to many categories, but a unique keyword can only link to a 
specific category once—we can leverage MySQL's INSERT IGNORE or ON DUPLICATE KEY UPDATE syntax.
Your schema beautifully supports this because you already have a unique index on the 
categories/keywords junction table:
ADD UNIQUE KEY idx_unique_cat_kw (category_id, keyword_id)
Here is the complete transactional script. It dynamically creates any keywords 
that don't exist yet for the user, links them to the category (ensuring no duplicates), 
inserts the tomato session, and tags the session.
*/

START TRANSACTION;

-- 1. Upsert or Select Category
-- If the category name already exists for this user, we fetch its ID.
-- For this script, we assume you are creating or targeting a category.
INSERT INTO `category` (`userid`, `category_name`, `favorite`) 
VALUES (42, 'Database Design', 1)
ON DUPLICATE KEY UPDATE id=LAST_INSERT_ID(id);

SET @target_cat_id = LAST_INSERT_ID();


-- 2. Create Keywords on the fly (if they don't exist yet for this user)
-- Your unique key `idx_user_keyword` (userid, keyword) prevents duplication here.
INSERT IGNORE INTO `keywords` (`userid`, `keyword`) 
VALUES 
(42, 'SQL'), 
(42, 'Optimization'), 
(42, 'Backend');


-- 3. Link Keywords to the Category safely
-- Your unique key `idx_unique_cat_kw` ensures a keyword only links to this category ONCE.
-- If it's already linked, `INSERT IGNORE` skips it gracefully without breaking the query.
INSERT IGNORE INTO `link_category_to_keywords` (`category_id`, `keyword_id`)
SELECT @target_cat_id, id 
FROM `keywords` 
WHERE `userid` = 42 AND `keyword` IN ('SQL', 'Optimization', 'Backend');


-- 4. Create the Tomato Focus Session
INSERT INTO `tomato` (`userid`, `categoryid`, `title`, `duration_mins`, `notes`) 
VALUES (42, @target_cat_id, 'Refactoring Database Schema', 25, 'Implemented on-the-fly keyword creation script.');

SET @new_tom_id = LAST_INSERT_ID();


-- 5. Link the Tomato Session to the Keywords
INSERT IGNORE INTO `link_tom_to_keywords` (`tom_id`, `keyword_id`)
SELECT @new_tom_id, id 
FROM `keywords` 
WHERE `userid` = 42 AND `keyword` IN ('SQL', 'Optimization', 'Backend');

COMMIT;

/*

Why this approach keeps your data pristine:

• No Redundant Keywords: INSERT IGNORE on the keywords table ensures that if user 
42 already has a keyword named 'SQL', MySQL skips creating it and reuses the existing record.
• No Duplicate Category Tags: The INSERT IGNORE on link_category_to_keywords works 
perfectly alongside your unique composite index, fulfilling your requirement that a 
keyword can only belong to a specific category once.
*/
