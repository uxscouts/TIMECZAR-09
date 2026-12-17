
/**
fetch the keywords for a category
*/

SELECT k.id, k.keyword 
FROM keywords k
JOIN link_category_to_keywords l ON k.id = l.keyword_id
WHERE l.category_id = 5; -- Replace 5 with your dynamic category ID


/**
Here is the SQL query to insert new relationships safely
Because we built the table with a UNIQUE KEY constraint, you can utilize MySQL's INSERT IGNORE syntax. T
his ensures that if an app user attempts to link "PHP" to "CODING" a second time, MySQL will silently 
skip it without throwing an error or breaking your code.
*/
-- insert 

INSERT IGNORE INTO link_category_to_keywords (category_id, keyword_id) 
VALUES (:category_id, :keyword_id);

/**
Hey, the above code will work fine but if you want to try a fancy SQL store procedure (SQL function) 
try the below code and notice how you use it in the application
//////////////
 The Stored Procedure (Automated Solution)
If you prefer handling this entirely inside the database, you can create a Stored Procedure. This procedure allows 
your application to pass the Category ID and the raw text of the keyword. It will automatically check if the 
keyword exists for that user, create it if it doesn't, 
and then link it to the category safely.
*/

DELIMITER //

CREATE PROCEDURE `AddKeywordToCategory`(
    IN p_userid INT,
    IN p_category_id INT,
    IN p_keyword_text VARCHAR(100)
)
BEGIN
    DECLARE v_keyword_id INT;

    -- 1. Insert the keyword into the master keywords table if it doesn't exist for this user
    INSERT IGNORE INTO keywords (userid, keyword) 
    VALUES (p_userid, p_keyword_text);

    -- 2. Fetch the ID of that keyword
    SELECT id INTO v_keyword_id 
    FROM keywords 
    WHERE userid = p_userid AND keyword = p_keyword_text;

    -- 3. Safely link it to the category (INSERT IGNORE prevents duplicates)
    INSERT IGNORE INTO link_category_to_keywords (category_id, keyword_id) 
    VALUES (p_category_id, v_keyword_id);
    
END //

DELIMITER ;

/**
//////////
here is how you call the stored procedure
*/
CALL AddKeywordToCategory(1002, 5, 'PHP'); 
-- Format: CALL AddKeywordToCategory(userid, category_id, 'keyword_text');


/**
see all categories and their associated keywords
*/

SELECT 
    c.id AS category_id,
    c.category_name,
    c.favorite,
    GROUP_CONCAT(k.keyword ORDER BY k.keyword ASC SEPARATOR ', ') AS associated_keywords
FROM category c
LEFT JOIN link_category_to_keywords l ON c.id = l.category_id
LEFT JOIN keywords k ON l.keyword_id = k.id
GROUP BY c.id, c.category_name, c.favorite
ORDER BY c.favorite DESC, c.category_name ASC;

/**
select the categories and their associated keywords by a specific user
*/

SELECT 
    c.id AS category_id,
    c.category_name,
    GROUP_CONCAT(k.keyword ORDER BY k.keyword ASC SEPARATOR ', ') AS associated_keywords
FROM category c
LEFT JOIN link_category_to_keywords l ON c.id = l.category_id
LEFT JOIN keywords k ON l.keyword_id = k.id
WHERE c.userid = 1001  -- Securely filter by the active user
GROUP BY c.id, c.category_name, c.favorite
ORDER BY c.favorite DESC, c.category_name ASC;


