
    /**
     * Gets a complete list of all categories, marked with a true/false flag
     * indicating whether they are currently linked to a specific keyword.
     * Perfect for rendering dynamic checkboxes in React!
     */

SELECT c.id  AS category_id, c.category_name AS category_name,
       -- If a link exists in the bridge table, this becomes true (1), otherwise false (0)
       IF(lnk.keyword_id IS NOT NULL, true, false) AS is_linked
FROM   pomodoro_app3.category c
       LEFT JOIN `tomato220`.`link_cat_to_keywords` lnk
              ON c.id = lnk.cat_id
                 AND lnk.keyword_id = :KEYWORDID
WHERE  c.userid = :USERID
ORDER  BY c.category ASC  
