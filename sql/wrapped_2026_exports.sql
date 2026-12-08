-- Mindvalley Wrapped 2026: the 7 exports the app loads (BigQuery, project mv-etl-staging).
-- Run each query separately and save the result as CSV with the file name in its header
-- (BigQuery console: Save results -> CSV (Google Drive) for big ones).
-- Every query only reads 2026 (event_date >= '2026-01-01'; quest_event is huge) and only members
-- with 5+ active days. Output is Auth0 ids and counts: no emails, no names (except query 7).

-- ============================================================
-- 1) stats.csv : one row per member
--    user_id, active_days, longest_streak, meditations_completed, lessons_completed, quests_completed
-- ============================================================
WITH days AS (
  SELECT DISTINCT user_id, event_date
  FROM `mv-etl-staging.l2_user_behavior.app_lifecycle_event`
  WHERE event_date BETWEEN '2026-01-01' AND '2026-12-31' AND user_id IS NOT NULL AND user_id != ''
),
eligible AS (SELECT user_id, COUNT(*) AS active_days FROM days GROUP BY 1 HAVING COUNT(*) >= 5),
islands AS (
  SELECT user_id, DATE_SUB(event_date, INTERVAL ROW_NUMBER() OVER (PARTITION BY user_id ORDER BY event_date) DAY) AS grp
  FROM days WHERE user_id IN (SELECT user_id FROM eligible)
),
streaks AS (SELECT user_id, MAX(n) AS longest_streak FROM (SELECT user_id, grp, COUNT(*) AS n FROM islands GROUP BY 1, 2) GROUP BY 1),
med AS (
  SELECT user_id, COUNT(*) AS meditations_completed
  FROM `mv-etl-staging.l2_user_behavior.meditation_event`
  WHERE event_date BETWEEN '2026-01-01' AND '2026-12-31' AND event_name = 'meditation_media_completed'
  GROUP BY 1
),
quest AS (
  SELECT user_id,
    COUNTIF(event_name = 'quest_page_completed') AS lessons_completed,
    COUNT(DISTINCT IF(event_name = 'quest_completed', quest_name, NULL)) AS quests_completed
  FROM `mv-etl-staging.l2_user_behavior.quest_event`
  WHERE event_date BETWEEN '2026-01-01' AND '2026-12-31' AND quest_owned = TRUE
  GROUP BY 1
)
SELECT e.user_id, e.active_days, s.longest_streak,
  IFNULL(m.meditations_completed, 0) AS meditations_completed,
  IFNULL(q.lessons_completed, 0) AS lessons_completed,
  IFNULL(q.quests_completed, 0) AS quests_completed
FROM eligible e
LEFT JOIN streaks s USING (user_id)
LEFT JOIN med m USING (user_id)
LEFT JOIN quest q USING (user_id);

-- ============================================================
-- 2) quests.csv : user_id, quest_name, lessons   (owned quests only)
-- ============================================================
WITH eligible AS (
  SELECT user_id FROM `mv-etl-staging.l2_user_behavior.app_lifecycle_event`
  WHERE event_date BETWEEN '2026-01-01' AND '2026-12-31' AND user_id IS NOT NULL AND user_id != ''
  GROUP BY 1 HAVING COUNT(DISTINCT event_date) >= 5
)
SELECT user_id, quest_name, COUNT(*) AS lessons
FROM `mv-etl-staging.l2_user_behavior.quest_event`
WHERE event_date BETWEEN '2026-01-01' AND '2026-12-31' AND quest_owned = TRUE
  AND event_name = 'quest_page_completed' AND quest_name IS NOT NULL
  AND user_id IN (SELECT user_id FROM eligible)
GROUP BY 1, 2;

-- ============================================================
-- 3) teachers.csv : user_id, author_name, completed
-- ============================================================
WITH eligible AS (
  SELECT user_id FROM `mv-etl-staging.l2_user_behavior.app_lifecycle_event`
  WHERE event_date BETWEEN '2026-01-01' AND '2026-12-31' AND user_id IS NOT NULL AND user_id != ''
  GROUP BY 1 HAVING COUNT(DISTINCT event_date) >= 5
)
SELECT user_id, author_name, COUNT(*) AS completed
FROM `mv-etl-staging.l2_user_behavior.meditation_event`
WHERE event_date BETWEEN '2026-01-01' AND '2026-12-31' AND event_name = 'meditation_media_completed'
  AND author_name IS NOT NULL AND user_id IN (SELECT user_id FROM eligible)
GROUP BY 1, 2;

-- ============================================================
-- 4) months.csv : user_id, month, days   (days in the app per month, whole year)
-- ============================================================
WITH days AS (
  SELECT DISTINCT user_id, event_date
  FROM `mv-etl-staging.l2_user_behavior.app_lifecycle_event`
  WHERE event_date BETWEEN '2026-01-01' AND '2026-12-31' AND user_id IS NOT NULL AND user_id != ''
),
eligible AS (SELECT user_id FROM days GROUP BY 1 HAVING COUNT(*) >= 5)
SELECT user_id, FORMAT_DATE('%Y-%m', event_date) AS month, COUNT(*) AS days
FROM days WHERE user_id IN (SELECT user_id FROM eligible)
GROUP BY 1, 2;

-- ============================================================
-- 5) milestones.csv : user_id, quest_name, event_name, month, n   (when each quest started / finished)
-- ============================================================
WITH eligible AS (
  SELECT user_id FROM `mv-etl-staging.l2_user_behavior.app_lifecycle_event`
  WHERE event_date BETWEEN '2026-01-01' AND '2026-12-31' AND user_id IS NOT NULL AND user_id != ''
  GROUP BY 1 HAVING COUNT(DISTINCT event_date) >= 5
)
SELECT user_id, quest_name, event_name, FORMAT_DATE('%Y-%m', MIN(event_date)) AS month, COUNT(*) AS n
FROM `mv-etl-staging.l2_user_behavior.quest_event`
WHERE event_date BETWEEN '2026-01-01' AND '2026-12-31' AND quest_owned = TRUE
  AND event_name IN ('quest_page_completed', 'quest_completed') AND quest_name IS NOT NULL
  AND user_id IN (SELECT user_id FROM eligible)
GROUP BY 1, 2, 3;

-- ============================================================
-- 6) (no 6th file needed: months.csv covers the whole year in one file)
-- ============================================================

-- ============================================================
-- 7) names.csv : user_id, first_name   (only for the members in stats.csv)
--    Please point this at whichever user table holds first names for the Auth0 id.
-- ============================================================
-- SELECT u.user_id, u.first_name
-- FROM `<project>.<dataset>.dim_user` u
-- WHERE u.user_id IN (SELECT user_id FROM <stats.csv result / query 1>);
