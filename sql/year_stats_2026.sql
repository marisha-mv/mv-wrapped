-- Mindvalley Wrapped 2026: full-year stats per customer, from the app events in the warehouse
-- (MV DE Layer, l2_user_behavior). The CRM only keeps a 90-day count, so the Wrapped reads the year from here.
-- Run once in BigQuery (Data team), export as CSV, give the file to the Wrapped app (YEAR_STATS_CSV).
-- No names, no emails: one row per user_id. Only people who owned what they used (quest_owned) or meditated.
-- Event names checked on 7 Dec 2026: meditation_media_completed, quest_page_completed, quest_completed.

DECLARE y_start DATE DEFAULT '2026-01-01';
DECLARE y_end   DATE DEFAULT '2026-12-31';

WITH ev AS (
  SELECT user_id, event_date, 'meditation' AS kind, event_name, author_name AS teacher, CAST(NULL AS STRING) AS quest
  FROM l2_user_behavior.meditation_event
  WHERE event_date BETWEEN y_start AND y_end AND user_id IS NOT NULL AND user_id != ''
  UNION ALL
  SELECT user_id, event_date, 'quest', event_name, CAST(NULL AS STRING), quest_name
  FROM l2_user_behavior.quest_event
  WHERE event_date BETWEEN y_start AND y_end AND user_id IS NOT NULL AND user_id != '' AND quest_owned
),
days AS (SELECT DISTINCT user_id, event_date FROM ev),
islands AS (  -- gaps and islands: consecutive days share the same grp
  SELECT user_id, DATE_SUB(event_date, INTERVAL ROW_NUMBER() OVER (PARTITION BY user_id ORDER BY event_date) DAY) AS grp
  FROM days
),
streaks AS (SELECT user_id, MAX(n) AS longest_streak FROM (SELECT user_id, grp, COUNT(*) n FROM islands GROUP BY 1, 2) GROUP BY 1),
totals AS (
  SELECT user_id,
    COUNT(DISTINCT event_date) AS active_days,
    COUNTIF(event_name = 'meditation_media_completed') AS meditations_completed,
    COUNTIF(event_name = 'quest_page_completed') AS lessons_completed,
    COUNTIF(event_name = 'quest_completed') AS quests_completed
  FROM ev GROUP BY 1
),
teacher AS (
  SELECT user_id, ARRAY_AGG(teacher ORDER BY n DESC LIMIT 1)[OFFSET(0)] AS top_teacher
  FROM (SELECT user_id, teacher, COUNT(*) n FROM ev WHERE event_name = 'meditation_media_completed' AND teacher IS NOT NULL GROUP BY 1, 2)
  GROUP BY 1
),
quests AS (
  SELECT user_id, STRING_AGG(quest, ' | ' ORDER BY n DESC LIMIT 3) AS top_quests
  FROM (SELECT user_id, quest, COUNT(*) n FROM ev WHERE event_name = 'quest_page_completed' AND quest IS NOT NULL GROUP BY 1, 2)
  GROUP BY 1
)
SELECT t.user_id, t.active_days, s.longest_streak, t.meditations_completed, t.lessons_completed, t.quests_completed,
       te.top_teacher, q.top_quests
FROM totals t
JOIN streaks s USING (user_id)
LEFT JOIN teacher te USING (user_id)
LEFT JOIN quests q USING (user_id)
WHERE t.active_days >= 5
ORDER BY t.user_id;
