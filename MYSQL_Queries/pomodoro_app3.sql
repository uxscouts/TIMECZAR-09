
-- USE THIS!!! utf8mb4_0900_ai_ci

SET SQL_MODE = "NO_AUTO_VALUE_ON_ZERO";
START TRANSACTION;
SET time_zone = "+00:00";

--
-- Database: `pomodoro_app`
--

-- --------------------------------------------------------

--
-- Table structure for table `users`
--
CREATE TABLE `users` (
  `id` int NOT NULL AUTO_INCREMENT,
  `firstname` varchar(32) NOT NULL,
  `lastname` varchar(32) DEFAULT NULL,
  `email` varchar(191) NOT NULL,
  `contact_number` varchar(64) DEFAULT NULL,
  `address` text,
  `password` varchar(255) NOT NULL,
  `user_ip` varchar(45) DEFAULT NULL,
  `country` varchar(50) DEFAULT NULL,
  `access_level` varchar(16) NOT NULL DEFAULT 'user',
  `status` tinyint NOT NULL DEFAULT '0' COMMENT '0=pending, 1=confirmed',
  `created_at` datetime DEFAULT CURRENT_TIMESTAMP,
  `updated_at` datetime DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  PRIMARY KEY (`id`),
  UNIQUE KEY `idx_unique_email` (`email`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;

-- --------------------------------------------------------

--
-- Table structure for table `category`
--
CREATE TABLE `category` (
  `id` int NOT NULL AUTO_INCREMENT,
  `userid` int NOT NULL,
  `category_name` varchar(100) NOT NULL,
  `favorite` tinyint(1) NOT NULL DEFAULT '0',
  `created_at` timestamp NULL DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY (`id`),
  KEY `idx_cat_user` (`userid`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;

-- --------------------------------------------------------

--
-- Table structure for table `goals`
-- -- FIX: Removed the redundant `userid` column to strictly respect 3NF normalization.
--
CREATE TABLE `goals` (
  `id` int NOT NULL AUTO_INCREMENT,
  `categoryid` int NOT NULL,
  `hours` int NOT NULL,
  `active` tinyint(1) NOT NULL DEFAULT '1',
  `timeperiod` enum('day','week','month') NOT NULL DEFAULT 'week',
  `created_at` timestamp NULL DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY (`id`),
  KEY `fk_goals_cat` (`categoryid`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;

-- --------------------------------------------------------

--
-- Table structure for table `keywords`
--
CREATE TABLE `keywords` (
  `id` int NOT NULL AUTO_INCREMENT,
  `userid` int NOT NULL,
  `keyword` varchar(100) NOT NULL,
  PRIMARY KEY (`id`),
  UNIQUE KEY `idx_user_keyword` (`userid`,`keyword`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;

-- --------------------------------------------------------

--
-- Table structure for table `tomato`
--
CREATE TABLE `tomato` (
  `id` int NOT NULL AUTO_INCREMENT,
  `userid` int NOT NULL,
  `categoryid` int DEFAULT NULL,
  `title` varchar(100) DEFAULT NULL,
  `duration_mins` int NOT NULL DEFAULT '25',
  `notes` text,
  `url` varchar(2083) DEFAULT NULL,
  `created_at` timestamp NOT NULL DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY (`id`),
  KEY `idx_tom_user_date` (`userid`,`created_at`),
  KEY `fk_tom_cat` (`categoryid`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;

-- --------------------------------------------------------

--
-- Table structure for table `link_tom_to_keywords`
-- -- FIX: Explicit key added for performance indexing during deep cascade deletes.
--
CREATE TABLE `link_tom_to_keywords` (
  `id` int NOT NULL AUTO_INCREMENT,
  `tom_id` int NOT NULL,
  `keyword_id` int NOT NULL,
  PRIMARY KEY (`id`),
  UNIQUE KEY `idx_unique_tom_kw` (`tom_id`,`keyword_id`),
  KEY `fk_link_tom_kw` (`keyword_id`),
  KEY `fk_link_tom_idx` (`tom_id`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;

-- --------------------------------------------------------

--
-- Table structure for table `todo`
--
CREATE TABLE `todo` (
  `id` int NOT NULL AUTO_INCREMENT,
  `userid` int NOT NULL,
  `taskstatus` enum('Done','Not Done') NOT NULL DEFAULT 'Not Done',
  `task` text NOT NULL,
  `timespent_mins` int DEFAULT '0',
  `updated_at` timestamp NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  PRIMARY KEY (`id`),
  KEY `idx_todo_user` (`userid`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;

-- --------------------------------------------------------
-- Constraints Section
-- --------------------------------------------------------

ALTER TABLE `category`
  ADD CONSTRAINT `fk_category_user` FOREIGN KEY (`userid`) REFERENCES `users` (`id`) ON DELETE CASCADE;

ALTER TABLE `goals`
  ADD CONSTRAINT `fk_goals_cat` FOREIGN KEY (`categoryid`) REFERENCES `category` (`id`) ON DELETE CASCADE;

ALTER TABLE `keywords`
  ADD CONSTRAINT `fk_keywords_user` FOREIGN KEY (`userid`) REFERENCES `users` (`id`) ON DELETE CASCADE;

ALTER TABLE `link_tom_to_keywords`
  ADD CONSTRAINT `fk_link_tom` FOREIGN KEY (`tom_id`) REFERENCES `tomato` (`id`) ON DELETE CASCADE,
  ADD CONSTRAINT `fk_link_tom_kw` FOREIGN KEY (`keyword_id`) REFERENCES `keywords` (`id`) ON DELETE CASCADE;

ALTER TABLE `todo`
  ADD CONSTRAINT `fk_todo_user` FOREIGN KEY (`userid`) REFERENCES `users` (`id`) ON DELETE CASCADE;

ALTER TABLE `tomato`
  ADD CONSTRAINT `fk_tom_cat` FOREIGN KEY (`categoryid`) REFERENCES `category` (`id`) ON DELETE SET NULL,
  ADD CONSTRAINT `fk_tom_user` FOREIGN KEY (`userid`) REFERENCES `users` (`id`) ON DELETE CASCADE;

COMMIT;
