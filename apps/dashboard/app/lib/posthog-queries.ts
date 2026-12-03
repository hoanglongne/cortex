/**
 * HogQL for the live numbers. Product events carry `app` (packages/events), and
 * the dashboard's owner/testers can be left out with POSTHOG_EXCLUDE_IDS.
 * Values are passed as HogQL placeholders, never pasted into the query text.
 * Dates use the PostHog project's time zone.
 */

const base = `properties.app = {app} AND distinct_id NOT IN {exclude}`;

/** People who started a session (all time). */
export const STARTED = `
SELECT count(DISTINCT person_id) FROM events
WHERE event = 'today_start' AND ${base}`;

/** People who finished a session on 3 or more different days. */
export const ACTIVE_3PLUS = `
SELECT count() FROM (
  SELECT person_id FROM events
  WHERE event = 'today_complete' AND ${base}
  GROUP BY person_id
  HAVING count(DISTINCT toDate(timestamp)) >= 3
)`;

/**
 * Day-N return: of people whose first session day is at least N days ago,
 * how many started a session exactly N days after that first day.
 * Returns [cohort, back].
 */
export const dayN = (n: 1 | 7) => `
SELECT count(), countIf(back) FROM (
  SELECT
    person_id,
    min(toDate(timestamp)) AS first_day,
    has(groupUniqArray(toDate(timestamp)), addDays(min(toDate(timestamp)), ${n})) AS back
  FROM events
  WHERE event = 'today_start' AND ${base}
  GROUP BY person_id
)
WHERE first_day <= addDays(today(), -${n})`;
