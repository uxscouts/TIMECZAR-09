
-- --------------------------------------------------------
-- Table structure for table `link_category_to_keywords`
-- --------------------------------------------------------

CREATE TABLE `link_category_to_keywords` (
  `id` int NOT NULL AUTO_INCREMENT,
  `category_id` int NOT NULL,
  `keyword_id` int NOT NULL,
  PRIMARY KEY (`id`),
  
  -- Enforces that a keyword can only be linked to a specific category once
  UNIQUE KEY `idx_unique_cat_kw` (`category_id`, `keyword_id`),
  
  -- Performance indexes for quick searching/filtering
  KEY `fk_link_cat_idx` (`category_id`),
  KEY `fk_link_kw_idx` (`keyword_id`),
  
  -- Foreign Key constraints (with CASCADE delete so cleaning up a category or keyword cleans up the links)
  CONSTRAINT `fk_link_cat` FOREIGN KEY (`category_id`) REFERENCES `category` (`id`) ON DELETE CASCADE,
  CONSTRAINT `fk_link_kw` FOREIGN KEY (`keyword_id`) REFERENCES `keywords` (`id`) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;
