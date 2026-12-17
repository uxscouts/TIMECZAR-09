SELECT 
                    c.id AS category_id, 
                    c.category AS category_name,
                    -- Magic happens here: group all attached tags into a clean JSON list
                    IFNULL(
                        JSON_ARRAYAGG(
                            JSON_OBJECT('id', k.id, 'word', k.keyword)
                        ), 
                        JSON_ARRAY()
                    ) AS tags
                FROM `tomato220`.`category` c
                LEFT JOIN `tomato220`.`link_cat_to_keywords` lnk ON lnk.cat_id = c.id
                LEFT JOIN `tomato220`.`keywords` k ON lnk.keyword_id = k.id
                WHERE c.userid = :USERID
                GROUP BY c.id
                ORDER BY c.category ASC, k.keyword ASC"
