const express = require('express');
const pool = require('../db');

const router = express.Router();

// Lightweight per-IP rate limiter (no external dependency required).
const WINDOW_MS = 60 * 1000;
const MAX_REQUESTS = 60;
const ipHits = new Map();

function publicRateLimit(req, res, next) {
  const ip = req.ip || req.socket?.remoteAddress || 'unknown';
  const now = Date.now();
  const entry = ipHits.get(ip);
  if (!entry || now - entry.start > WINDOW_MS) {
    ipHits.set(ip, { start: now, count: 1 });
    return next();
  }
  entry.count += 1;
  if (entry.count > MAX_REQUESTS) {
    return res.status(429).json({ error: 'Terlalu banyak permintaan. Coba lagi sebentar lagi.' });
  }
  return next();
}

router.use(publicRateLimit);

// GET /api/public/landing-summary
// Returns aggregate public counts only.
router.get('/landing-summary', async (req, res, next) => {
  try {
    const [[spotsRow]] = await pool.query(
      'SELECT COUNT(*) AS count FROM locations WHERE is_active = TRUE'
    );
    const [[groupsRow]] = await pool.query(
      "SELECT COUNT(*) AS count FROM study_groups WHERE status = 'open'"
    );
    const [[eventCheckInsRow]] = await pool.query(
      'SELECT COUNT(*) AS count FROM event_applications WHERE checked_in_at IS NOT NULL'
    );
    const [[groupCheckInsRow]] = await pool.query(
      'SELECT COUNT(*) AS count FROM study_group_members WHERE checked_in_at IS NOT NULL'
    );
    const [[studentsRow]] = await pool.query(
      "SELECT COUNT(*) AS count FROM users WHERE role = 'student'"
    );

    res.json({
      activeSpots: Number(spotsRow.count || 0),
      openGroups: Number(groupsRow.count || 0),
      totalCheckIns: Number(eventCheckInsRow.count || 0) + Number(groupCheckInsRow.count || 0),
      totalStudents: Number(studentsRow.count || 0)
    });
  } catch (err) {
    next(err);
  }
});

// GET /api/public/radar-preview
// Returns up to 6 active campus study spots with no reporter/user_id fields.
router.get('/radar-preview', async (req, res, next) => {
  try {
    const [rows] = await pool.query(
      `SELECT l.id,
              l.name,
              l.address AS area,
              l.type,
              COALESCE(ROUND(AVG(r.rating), 1), 0) AS rating,
              MAX(r.updated_at) AS updated_at
       FROM locations l
       LEFT JOIN location_ratings r ON r.location_id = l.id
       WHERE l.is_active = TRUE
       GROUP BY l.id, l.name, l.address, l.type
       ORDER BY l.name ASC
       LIMIT 6`
    );

    res.json(rows.map((row) => ({
      id: row.id,
      name: row.name,
      area: row.area || 'Kampus IPB',
      status: row.type === 'study_spot' ? 'Lega' : row.type === 'meeting_room' ? 'Sedang' : 'Padat',
      rating: Number(row.rating || 0),
      updated_at: row.updated_at || null
    })));
  } catch (err) {
    next(err);
  }
});

// GET /api/public/groups-preview
// Returns up to 3 open study groups with no member list or owner identity.
router.get('/groups-preview', async (req, res, next) => {
  try {
    const [rows] = await pool.query(
      `SELECT g.id,
              g.title,
              g.subject,
              g.scheduled_at,
              g.max_members,
              l.name AS location_name,
              COUNT(m.user_id) AS member_count
       FROM study_groups g
       LEFT JOIN locations l ON l.id = g.location_id
       LEFT JOIN study_group_members m ON m.group_id = g.id
       WHERE g.status = 'open'
       GROUP BY g.id, g.title, g.subject, g.scheduled_at, g.max_members, l.name
       ORDER BY g.scheduled_at ASC
       LIMIT 3`
    );

    res.json(rows.map((row) => ({
      id: row.id,
      title: row.title,
      course: row.subject,
      location: row.location_name || 'Kampus IPB',
      scheduled_at: row.scheduled_at,
      current: Number(row.member_count || 0),
      max: Number(row.max_members || 4)
    })));
  } catch (err) {
    next(err);
  }
});

module.exports = router;
