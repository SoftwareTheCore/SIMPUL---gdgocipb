/**
 * Monthly leaderboard (Asia/Jakarta) - separate from users.total_points.
 * Actions:
 * - create_party / create_event: +3
 * - join_party / join_event: +1 (awarded on accepted join; no daily cap)
 * - group_activity / community_activity: +1 (daily cap 5 total across these two)
 */
const JAKARTA_TZ = 'Asia/Jakarta';

const ACTION_POINTS = {
  create_party: 3,
  create_event: 3,
  join_party: 1,
  join_event: 1,
  group_activity: 1,
  community_activity: 1,
};

const ACTIVITY_ACTIONS = new Set(['group_activity', 'community_activity']);
const ACTIVITY_DAILY_CAP = 5;

function jakartaDateParts(date = new Date()) {
  const fmt = new Intl.DateTimeFormat('en-CA', {
    timeZone: JAKARTA_TZ,
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
  });
  const parts = fmt.formatToParts(date);
  const map = {};
  for (const p of parts) map[p.type] = p.value;
  return { year: map.year, month: map.month, day: map.day };
}

function getJakartaPeriod(date = new Date()) {
  const { year, month } = jakartaDateParts(date);
  const periodYm = `${year}-${month}`;
  const monthStart = `${periodYm}-01`;
  // next month start
  const y = Number(year);
  const m = Number(month);
  const nextY = m === 12 ? y + 1 : y;
  const nextM = m === 12 ? 1 : m + 1;
  const nextMonthStart = `${nextY}-${String(nextM).padStart(2, '0')}-01`;
  return { periodYm, monthStart, nextMonthStart };
}

function getJakartaActivityDate(date = new Date()) {
  const { year, month, day } = jakartaDateParts(date);
  return `${year}-${month}-${day}`;
}

function isStudentRole(role) {
  return role === 'student';
}

async function awardMonthlyPoints(conn, { userId, userRole, actionType, sourceType, sourceId }) {
  if (!isStudentRole(userRole)) return { awarded: 0, skipped: 'not_student' };
  const points = ACTION_POINTS[actionType];
  if (!points) return { awarded: 0, skipped: 'unknown_action' };
  if (!Number.isInteger(sourceId) || sourceId <= 0) return { awarded: 0, skipped: 'invalid_source' };

  const activityDate = getJakartaActivityDate(new Date());

  if (ACTIVITY_ACTIONS.has(actionType)) {
    const [[sumRow]] = await conn.query(
      `SELECT COALESCE(SUM(points), 0) AS dayTotal
       FROM monthly_point_transactions
       WHERE user_id = ? AND activity_date = ? AND action_type IN ('group_activity', 'community_activity')`,
      [userId, activityDate]
    );
    if (Number(sumRow.dayTotal) >= ACTIVITY_DAILY_CAP) {
      return { awarded: 0, capped: true };
    }
  }

  try {
    await conn.query(
      `INSERT INTO monthly_point_transactions
       (user_id, action_type, points, source_type, source_id, activity_date, created_at)
       VALUES (?, ?, ?, ?, ?, ?, CONVERT_TZ(UTC_TIMESTAMP(), '+00:00', '+07:00'))`,
      [userId, actionType, points, sourceType, sourceId, activityDate]
    );
  } catch (err) {
    // duplicate action/source -> no double award
    if (err && err.code === 'ER_DUP_ENTRY') {
      return { awarded: 0, duplicate: true };
    }
    throw err;
  }

  return { awarded: points, capped: false };
}

const MONTHLY_RANKED_CTE = `
  WITH valid_tx AS (
    SELECT t.id, t.user_id, t.points, t.created_at
    FROM monthly_point_transactions t
    JOIN users u ON u.id = t.user_id
    LEFT JOIN events e ON t.source_type = 'event' AND e.id = t.source_id
    WHERE t.activity_date >= ? AND t.activity_date < ?
      AND u.role = 'student'
      AND NOT (t.source_type = 'event' AND e.status = 'cancelled')
  ),
  tx_running AS (
    SELECT user_id, points, created_at,
           SUM(points) OVER (PARTITION BY user_id ORDER BY created_at ASC, id ASC) AS running_points,
           SUM(points) OVER (PARTITION BY user_id) AS total_points,
           MIN(created_at) OVER (PARTITION BY user_id) AS first_tx_at
    FROM valid_tx
  ),
  user_scores AS (
    SELECT user_id,
           MAX(total_points) AS points,
           MIN(CASE WHEN running_points >= total_points THEN created_at END) AS first_reached_at,
           MAX(first_tx_at) AS first_tx_at
    FROM tx_running
    GROUP BY user_id
  ),
  ranked AS (
    SELECT s.user_id, u.name, u.faculty, s.points, s.first_reached_at,
           RANK() OVER (
             ORDER BY s.points DESC, s.first_reached_at ASC, s.first_tx_at ASC, s.user_id ASC
           ) AS rank_no
    FROM user_scores s
    JOIN users u ON u.id = s.user_id
  )
`;

async function getMonthlyLeaderboard(pool, { date = new Date(), limit = 20, userId = null }) {
  const { periodYm, monthStart, nextMonthStart } = getJakartaPeriod(date);

  const [rows] = await pool.query(
    `${MONTHLY_RANKED_CTE}
     SELECT ranked.user_id, ranked.name, ranked.faculty, ranked.points, ranked.rank_no, ranked.first_reached_at
     FROM ranked
     ORDER BY ranked.rank_no ASC, ranked.user_id ASC
     LIMIT ?`,
    [monthStart, nextMonthStart, limit]
  );

  let me = null;
  if (userId) {
    const [meRows] = await pool.query(
      `${MONTHLY_RANKED_CTE}
       SELECT ranked.user_id, ranked.name, ranked.faculty, ranked.points, ranked.rank_no
       FROM ranked
       WHERE ranked.user_id = ?`,
      [monthStart, nextMonthStart, userId]
    );
    me = meRows[0] || null;
  }

  const [awardRows] = await pool.query(
    `SELECT a.period_ym, a.rank_no, a.user_id, u.name, a.points, a.prize_note, a.awarded_at
     FROM monthly_leaderboard_awards a
     JOIN users u ON u.id = a.user_id
     WHERE a.period_ym = ?
     ORDER BY a.rank_no ASC`,
    [periodYm]
  );

  return { periodYm, monthStart, nextMonthStart, leaderboard: rows, me, awards: awardRows };
}

async function finalizeMonthlyLeaderboard(pool, { date = new Date() } = {}) {
  // finalize previous month only (idempotent)
  const { year, month } = jakartaDateParts(date);
  const y = Number(year);
  const m = Number(month);
  const prevY = m === 1 ? y - 1 : y;
  const prevM = m === 1 ? 12 : m - 1;
  const periodYm = `${prevY}-${String(prevM).padStart(2, '0')}`;
  const monthStart = `${periodYm}-01`;
  const nextMonthStart = `${year}-${month}-01`;

  const [candidates] = await pool.query(
    `${MONTHLY_RANKED_CTE}
     SELECT ranked.user_id, ranked.points, ranked.rank_no
     FROM ranked
     WHERE ranked.rank_no <= 3 AND ranked.points >= 10
     ORDER BY ranked.rank_no ASC`,
    [monthStart, nextMonthStart]
  );

  let inserted = 0;
  for (const row of candidates) {
    const [result] = await pool.query(
      `INSERT IGNORE INTO monthly_leaderboard_awards (period_ym, rank_no, user_id, points)
       VALUES (?, ?, ?, ?)`,
      [periodYm, row.rank_no, row.user_id, row.points]
    );
    inserted += result.affectedRows || 0;
  }
  return { periodYm, candidates: candidates.length, inserted };
}

async function getUserMonthlyAwards(pool, userId) {
  const [rows] = await pool.query(
    `SELECT period_ym, rank_no, points, prize_note, awarded_at
     FROM monthly_leaderboard_awards
     WHERE user_id = ?
     ORDER BY period_ym DESC, rank_no ASC`,
    [userId]
  );
  return rows;
}

module.exports = {
  ACTION_POINTS,
  ACTIVITY_DAILY_CAP,
  getJakartaPeriod,
  getJakartaActivityDate,
  awardMonthlyPoints,
  getMonthlyLeaderboard,
  finalizeMonthlyLeaderboard,
  getUserMonthlyAwards,
};
