/*
Calculating a streak in SQL is a classic, fascinating problem! In database design, this is 
called a "Gaps and Islands" problem. Because a user might log multiple sessions on the same day, 
or skip days entirely, we have to group consecutive active days (the islands) and separate them 
when a day is skipped (the gaps).
Let's build a query that calculates a user's Current Streak and their All-Time Longest Streak based 
on the days they successfully logged at least one Pomodoro session (tomato).

The Logic Behind the Query

To figure out if days are consecutive, we:
1. Extract all unique dates a user logged a Pomodoro session.
2. Use the DENSE_RANK() window function ordered by date.
3. The Trick: Subtract the rank number of days from the session date. If the dates are consecutive, 
subtracting an incrementing rank will always yield the exact same starting base date (our "Island Group Identifier").

The Streak Calculation Query

Here is the complete query tailored to your schema. It calculates both the Current Streak 
(up to today/yesterday) and the Max Streak ever achieved by the user.
*/

WITH unique_focus_days AS (
    -- Step 1: Get every unique date the user logged a session
    SELECT DISTINCT 
        userid,
        DATE(created_at) AS focus_date
    FROM tomato
    WHERE userid = 42 -- Replace with target user ID
),
streak_groups AS (
    -- Step 2: Assign an island group identifier using DENSE_RANK
    SELECT 
        userid,
        focus_date,
        focus_date - INTERVAL DENSE_RANK() OVER (PARTITION BY userid ORDER BY focus_date) DAY AS streak_group_id
    FROM unique_focus_days
),
all_streaks AS (
    -- Step 3: Count the consecutive days in each streak group
    SELECT 
        userid,
        MIN(focus_date) AS streak_start,
        MAX(focus_date) AS streak_end,
        COUNT(*) AS streak_length
    FROM streak_groups
    GROUP BY userid, streak_group_id
)
-- Step 4: Aggregate to find the All-Time Longest vs. Current active streak
SELECT 
    MAX(streak_length) AS longest_streak_days,
    IFNULL(
        MAX(CASE 
            -- A streak is still "Current" if it ended today or yesterday
            WHEN streak_end >= CURRENT_DATE() - INTERVAL 1 DAY THEN streak_length 
            ELSE 0 
        END), 0
    ) AS current_streak_days
FROM all_streaks;
