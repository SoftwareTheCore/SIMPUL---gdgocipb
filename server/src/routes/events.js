const express = require('express');
const crypto = require('crypto');
const pool = require('../db');
const authMiddleware = require('../middleware/auth');
const { awardPoints } = require('../services/points');
const { awardMonthlyPoints } = require('../services/monthlyLeaderboard');

const router = express.Router();

function toJakartaDateTime(value) {
  if (typeof value !== 'string') return null;
  const match = value.match(/^([0-9]{4})-([0-9]{2})-([0-9]{2})T([0-9]{2}):([0-9]{2})(?:([0-9]{2}))?/);
  if (!match) return null;
  const [, year, month, day, hour, minute, second = '00'] = match;
  const date = new Date(Date.UTC(Number(year), Number(month) - 1, Number(day), Number(hour), Number(minute), Number(second)));
  if (Number.isNaN(date.getTime()) || date.getUTCFullYear() !== Number(year) || date.getUTCMonth() + 1 !== Number(month) || date.getUTCDate() !== Number(day)) return null;
  return `${year}-${month}-${day} ${hour}:${minute}:${second}`;
}

function eventCloseAtSql(alias = 'e') {
  return `${alias}.registration_close_at`;
}

function eventIsHiddenSql(alias = 'e') {
  return `(DATE_ADD(${alias}.registration_close_at, INTERVAL 1 HOUR) <= CONVERT_TZ(UTC_TIMESTAMP(), '+00:00', '+07:00'))`;
}

// GET /api/events/featured (Public landing and student Home feed)
router.get('/featured', async (req, res, next) => {
  try {
    const [rows] = await pool.query(`
      SELECT e.id, e.title, e.description, e.start_at, e.registration_close_at, e.end_at,
             e.capacity, e.status, e.status_changed_at, e.is_recruitment, e.view_count, o.name AS org_name,
             l.name AS location_name,
             COUNT(DISTINCT ea.id) AS application_count,
             COUNT(DISTINCT CASE WHEN ea.status = 'accepted' THEN ea.id END) AS accepted_count,
             pp.status AS promotion_status, pp.payment_status, pp.price,
             (e.view_count + COUNT(DISTINCT ea.id) * 3) AS hot_score
      FROM events e
      JOIN organizations o ON o.id = e.organization_id
      LEFT JOIN locations l ON l.id = e.location_id
      LEFT JOIN event_applications ea ON ea.event_id = e.id
      LEFT JOIN paid_promotions pp ON pp.event_id = e.id
      WHERE e.status = 'published'
        AND NOT (
          DATE_ADD(e.registration_close_at, INTERVAL 1 HOUR) <= CONVERT_TZ(UTC_TIMESTAMP(), '+00:00', '+07:00')
          OR (e.status_changed_at IS NOT NULL AND DATE_ADD(e.status_changed_at, INTERVAL 1 HOUR) <= CONVERT_TZ(UTC_TIMESTAMP(), '+00:00', '+07:00'))
        )
      GROUP BY e.id, e.title, e.description, e.start_at, e.registration_close_at, e.end_at,
               e.capacity, e.status, e.status_changed_at, e.is_recruitment, e.view_count, o.name, l.name,
               pp.status, pp.payment_status, pp.price
      ORDER BY
        CASE WHEN pp.status = 'approved' AND pp.payment_status = 'paid' THEN 0 ELSE 1 END,
        CASE
          WHEN e.registration_close_at > CONVERT_TZ(UTC_TIMESTAMP(), '+00:00', '+07:00')
           AND (e.capacity IS NULL OR COUNT(DISTINCT CASE WHEN ea.status = 'accepted' THEN ea.id END) < e.capacity)
           AND (
             e.registration_close_at <= DATE_ADD(CONVERT_TZ(UTC_TIMESTAMP(), '+00:00', '+07:00'), INTERVAL 24 HOUR)
             OR (e.capacity IS NOT NULL AND (e.capacity - COUNT(DISTINCT CASE WHEN ea.status = 'accepted' THEN ea.id END)) <= 2)
           )
          THEN 0 ELSE 1
        END ASC,
        e.registration_close_at ASC,
        hot_score DESC,
        e.start_at ASC
      LIMIT 12
    `);

    res.json(rows.map(row => {
      const acceptedCount = Number(row.accepted_count);
      const capacity = row.capacity == null ? null : Number(row.capacity);
      return {
        ...row,
        is_recruitment: Boolean(row.is_recruitment),
        view_count: Number(row.view_count),
        application_count: Number(row.application_count),
        accepted_count: acceptedCount,
        hot_score: Number(row.hot_score),
        is_promoted: row.promotion_status === 'approved' && row.payment_status === 'paid',
        is_full: capacity != null && acceptedCount >= capacity,
        is_closed: new Date(row.registration_close_at).getTime() <= Date.now() || row.status === 'cancelled'
      };
    }));
  } catch (err) {
    next(err);
  }
});

// GET /api/events (Browse published upcoming events)
router.get('/', authMiddleware, async (req, res, next) => {
  try {
    const userId = req.user.id;
    const query = `
      SELECT e.id, e.organization_id, e.title, e.description, e.location_id,
             e.start_at, e.registration_close_at, e.end_at, e.capacity, e.status, e.status_changed_at, e.created_at,
             o.name AS org_name, o.status AS org_status, o.owner_id AS org_owner_id,
             l.name AS location_name,
             ea.status AS my_status,
             (SELECT COUNT(*) FROM event_applications WHERE event_id = e.id AND status = 'accepted') AS accepted_count
      FROM events e
      JOIN organizations o ON o.id = e.organization_id
      LEFT JOIN locations l ON l.id = e.location_id
      LEFT JOIN event_applications ea ON ea.event_id = e.id AND ea.user_id = ?
      WHERE e.status = 'published'
        AND NOT (
          (
            DATE_ADD(e.registration_close_at, INTERVAL 1 HOUR) <= CONVERT_TZ(UTC_TIMESTAMP(), '+00:00', '+07:00')
            OR (e.status_changed_at IS NOT NULL AND DATE_ADD(e.status_changed_at, INTERVAL 1 HOUR) <= CONVERT_TZ(UTC_TIMESTAMP(), '+00:00', '+07:00'))
          )
          AND o.owner_id <> ?
          AND (ea.id IS NULL OR ea.status NOT IN ('pending', 'accepted'))
        )
      ORDER BY
        CASE
          WHEN e.registration_close_at > CONVERT_TZ(UTC_TIMESTAMP(), '+00:00', '+07:00')
           AND (e.capacity IS NULL OR (SELECT COUNT(*) FROM event_applications x WHERE x.event_id = e.id AND x.status = 'accepted') < e.capacity)
           AND (
             e.registration_close_at <= DATE_ADD(CONVERT_TZ(UTC_TIMESTAMP(), '+00:00', '+07:00'), INTERVAL 24 HOUR)
             OR (e.capacity IS NOT NULL AND (e.capacity - (SELECT COUNT(*) FROM event_applications x2 WHERE x2.event_id = e.id AND x2.status = 'accepted')) <= 2)
           )
          THEN 0 ELSE 1
        END ASC,
        e.registration_close_at ASC,
        e.start_at ASC
      LIMIT 50
    `;

    const [rows] = await pool.query(query, [userId, userId]);
    res.json(rows.map(r => {
      const acceptedCount = Number(r.accepted_count);
      const capacity = r.capacity == null ? null : Number(r.capacity);
      const isFull = capacity != null && acceptedCount >= capacity;
      const isClosed = new Date(r.registration_close_at).getTime() <= Date.now() || r.status === 'cancelled';
      return {
        ...r,
        accepted_count: acceptedCount,
        is_full: isFull,
        is_closed: isClosed
      };
    }));
  } catch (err) {
    next(err);
  }
});

// GET /api/events/public/:id (Public read-only detail for landing event cards)
router.get('/public/:id', async (req, res, next) => {
  try {
    const [eventRows] = await pool.query(
      `SELECT e.id, e.organization_id, e.title, e.description, e.location_id,
              e.start_at, e.registration_close_at, e.end_at, e.capacity, e.status, e.status_changed_at, e.created_at,
              o.name AS org_name, o.status AS org_status,
              l.name AS location_name, l.address AS location_address,
              CAST(l.latitude AS DOUBLE) AS latitude,
              CAST(l.longitude AS DOUBLE) AS longitude,
              (DATE_ADD(e.registration_close_at, INTERVAL 1 HOUR) <= CONVERT_TZ(UTC_TIMESTAMP(), '+00:00', '+07:00')
                OR (e.status_changed_at IS NOT NULL AND DATE_ADD(e.status_changed_at, INTERVAL 1 HOUR) <= CONVERT_TZ(UTC_TIMESTAMP(), '+00:00', '+07:00'))) AS is_hidden
       FROM events e
       JOIN organizations o ON o.id = e.organization_id
       LEFT JOIN locations l ON l.id = e.location_id
       WHERE e.id = ? AND e.status = 'published'`,
      [req.params.id]
    );

    if (eventRows.length === 0) {
      return res.status(404).json({ error: 'Event not found.' });
    }
    if (Boolean(eventRows[0].is_hidden)) {
      return res.status(404).json({ error: 'Event not found.' });
    }

    await pool.query('UPDATE events SET view_count = view_count + 1 WHERE id = ?', [req.params.id]);
    const [[countRow]] = await pool.query(
      "SELECT COUNT(*) AS accepted_count FROM event_applications WHERE event_id = ? AND status = 'accepted'",
      [req.params.id]
    );

    res.json({
      event: eventRows[0],
      myApplication: null,
      acceptedCount: Number(countRow.accepted_count),
      isOwner: false
    });
  } catch (err) {
    next(err);
  }
});

// GET /api/events/:id (Detail + myApplication + counts)
router.get('/:id', authMiddleware, async (req, res, next) => {
  try {
    const eventId = req.params.id;
    const userId = req.user.id;

    const [eventRows] = await pool.query(
      `SELECT e.id, e.organization_id, e.title, e.description, e.location_id,
              e.start_at, e.registration_close_at, e.end_at, e.capacity, e.status, e.status_changed_at, e.created_at,
              o.name AS org_name, o.owner_id AS org_owner_id, o.status AS org_status,
              l.name AS location_name, l.address AS location_address,
              CAST(l.latitude AS DOUBLE) AS latitude,
              CAST(l.longitude AS DOUBLE) AS longitude,
              (DATE_ADD(e.registration_close_at, INTERVAL 1 HOUR) <= CONVERT_TZ(UTC_TIMESTAMP(), '+00:00', '+07:00')
                OR (e.status_changed_at IS NOT NULL AND DATE_ADD(e.status_changed_at, INTERVAL 1 HOUR) <= CONVERT_TZ(UTC_TIMESTAMP(), '+00:00', '+07:00'))) AS is_hidden
       FROM events e
       JOIN organizations o ON o.id = e.organization_id
       LEFT JOIN locations l ON l.id = e.location_id
       WHERE e.id = ?`,
      [eventId]
    );

    if (eventRows.length === 0) {
      return res.status(404).json({ error: 'Event not found.' });
    }

    const event = eventRows[0];
    const [appRows] = await pool.query(
      'SELECT id, message, status, applied_at, checked_in_at FROM event_applications WHERE event_id = ? AND user_id = ?',
      [eventId, userId]
    );
    const isOwner = event.org_owner_id === userId;
    const isAllowedApplicant = appRows.length > 0 && ['pending', 'accepted'].includes(appRows[0].status);
    if (Boolean(event.is_hidden) && !isOwner && !isAllowedApplicant) {
      return res.status(404).json({ error: 'Event not found.' });
    }

    await pool.query('UPDATE events SET view_count = view_count + 1 WHERE id = ?', [eventId]);

    const [[countRow]] = await pool.query(
      "SELECT COUNT(*) AS accepted_count FROM event_applications WHERE event_id = ? AND status = 'accepted'",
      [eventId]
    );
    const acceptedCount = Number(countRow.accepted_count);
    const capacity = event.capacity == null ? null : Number(event.capacity);

    res.json({
      event: { ...event, is_full: capacity != null && acceptedCount >= capacity, is_closed: new Date(event.registration_close_at).getTime() <= Date.now() || event.status === 'cancelled' },
      myApplication: appRows[0] || null,
      acceptedCount,
      isOwner
    });
  } catch (err) {
    next(err);
  }
});

// GET /api/events/:id/ticket (Accepted student retrieves their event QR ticket)
router.get('/:id/ticket', authMiddleware, async (req, res, next) => {
  let conn;
  let transactionStarted = false;
  try {
    if (req.user.role !== 'student') {
      return res.status(403).json({ error: 'Hanya peserta yang dapat mengambil tiket event.' });
    }

    conn = await pool.getConnection();
    await conn.beginTransaction();
    transactionStarted = true;
    const [applicationRows] = await conn.query(
      `SELECT ea.id, ea.status, ea.ticket_code, e.status AS event_status
       FROM event_applications ea
       JOIN events e ON e.id = ea.event_id
       WHERE ea.event_id = ? AND ea.user_id = ?
       FOR UPDATE`,
      [req.params.id, req.user.id]
    );

    if (applicationRows.length === 0) {
      await conn.rollback();
      transactionStarted = false;
      return res.status(404).json({ error: 'Pendaftaran event tidak ditemukan.' });
    }

    const application = applicationRows[0];
    if (application.status !== 'accepted' || application.event_status !== 'published') {
      await conn.rollback();
      transactionStarted = false;
      return res.status(409).json({ error: 'Tiket QR tersedia setelah pendaftaran diterima.' });
    }

    const ticketCode = application.ticket_code || crypto.randomBytes(32).toString('hex');
    if (!application.ticket_code) {
      await conn.query(
        'UPDATE event_applications SET ticket_code = ? WHERE id = ?',
        [ticketCode, application.id]
      );
    }

    await conn.commit();
    transactionStarted = false;
    res.json({ ticketCode });
  } catch (err) {
    if (conn && transactionStarted) await conn.rollback();
    next(err);
  } finally {
    if (conn) conn.release();
  }
});

// POST /api/events (Verified org owner only)
router.post('/', authMiddleware, async (req, res, next) => {
  let conn;
  let transactionStarted = false;
  try {
    if (req.user.role !== 'organization') {
      return res.status(403).json({ error: 'Only organization accounts can publish events.' });
    }
    const userId = req.user.id;
    const {
      organization_id, title, description, location_id, start_at, end_at, capacity,
      registration_close_at, is_recruitment, promote, payment_reference
    } = req.body;

    if (!organization_id || !title || !start_at || !registration_close_at) {
      return res.status(400).json({ error: 'Organization, title, start time, dan waktu penutupan wajib diisi.' });
    }

    const closeAt = new Date(registration_close_at);
    const startAt = new Date(start_at);
    if (Number.isNaN(closeAt.getTime()) || Number.isNaN(startAt.getTime())) {
      return res.status(400).json({ error: 'Format waktu tidak valid.' });
    }
    if (closeAt.getTime() <= Date.now()) {
      return res.status(400).json({ error: 'Waktu penutupan harus di masa depan.' });
    }
    if (closeAt.getTime() < startAt.getTime()) {
      return res.status(400).json({ error: 'Waktu penutupan harus sama dengan atau setelah waktu mulai.' });
    }

    const startAtDb = toJakartaDateTime(start_at);
    const registrationCloseAtDb = toJakartaDateTime(registration_close_at);
    const endAtDb = end_at ? toJakartaDateTime(end_at) : null;
    if (!startAtDb || !registrationCloseAtDb || (end_at && !endAtDb)) {
      return res.status(400).json({ error: 'Format waktu tidak valid.' });
    }

    conn = await pool.getConnection();
    await conn.beginTransaction();
    transactionStarted = true;
    const [orgRows] = await conn.query(
      'SELECT owner_id, status FROM organizations WHERE id = ? FOR UPDATE',
      [organization_id]
    );

    if (orgRows.length === 0) {
      await conn.rollback();
      transactionStarted = false;
      return res.status(404).json({ error: 'Organization not found.' });
    }

    const org = orgRows[0];
    if (org.owner_id !== userId) {
      await conn.rollback();
      transactionStarted = false;
      return res.status(403).json({ error: 'Only the organization owner can publish events.' });
    }

    if (org.status !== 'verified') {
      await conn.rollback();
      transactionStarted = false;
      return res.status(403).json({ error: 'Cannot publish event: organization is pending admin verification.' });
    }

    if (location_id) {
      const [locations] = await conn.query(
        'SELECT id FROM locations WHERE id = ? FOR UPDATE',
        [location_id]
      );
      if (locations.length === 0) {
        await conn.rollback();
        transactionStarted = false;
        return res.status(400).json({ error: 'Selected event location does not exist.' });
      }

      const eventEnd = endAtDb || null;
      const [meetingConflicts] = await conn.query(
        `SELECT id FROM organization_meetings
         WHERE location_id = ? AND status = 'scheduled'
           AND start_at < COALESCE(?, DATE_ADD(?, INTERVAL 1 HOUR))
           AND end_at > ?
         LIMIT 1`,
        [location_id, eventEnd, startAtDb, startAtDb]
      );
      if (meetingConflicts.length > 0) {
        await conn.rollback();
        transactionStarted = false;
        return res.status(409).json({ error: 'Ruangan sudah digunakan untuk meeting pada waktu tersebut.' });
      }
    }

    const [result] = await conn.query(
      `INSERT INTO events (organization_id, title, description, location_id, start_at, registration_close_at, end_at, capacity, is_recruitment, status)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, 'published')`,
      [
        organization_id,
        title.trim(),
        description ? description.trim() : null,
        location_id || null,
        startAtDb,
        registrationCloseAtDb,
        endAtDb,
        capacity ? parseInt(capacity, 10) : null,
        is_recruitment === true || is_recruitment === 'true' ? 1 : 0
      ]
    );

    if (promote === true || promote === 'true') {
      await conn.query(
        `INSERT INTO paid_promotions
         (event_id, organization_id, purpose, package_name, price, status, payment_status, payment_reference, requested_by)
         VALUES (?, ?, ?, 'Paket Promosi Event', 150000, 'pending', 'paid', ?, ?)`,
        [
          result.insertId,
          organization_id,
          is_recruitment === true || is_recruitment === 'true' ? 'recruitment' : 'event',
          payment_reference ? payment_reference.trim().slice(0, 150) : null,
          userId
        ]
      );
    }

    await awardMonthlyPoints(conn, {
      userId,
      userRole: req.user.role,
      actionType: 'create_event',
      sourceType: 'event',
      sourceId: result.insertId
    });

    await conn.commit();
    transactionStarted = false;
    res.status(201).json({
      id: result.insertId,
      promotionRequested: promote === true || promote === 'true',
      message: (promote === true || promote === 'true')
        ? 'Event dipublikasikan. Permintaan promosi berbayar menunggu persetujuan admin.'
        : 'Event published successfully.'
    });
  } catch (err) {
    if (conn && transactionStarted) await conn.rollback();
    next(err);
  } finally {
    if (conn) conn.release();
  }
});

// POST /api/events/:id/apply (Student apply to event)
router.post('/:id/apply', authMiddleware, async (req, res, next) => {
  const conn = await pool.getConnection();
  try {
    if (req.user.role !== 'student') {
      conn.release();
      return res.status(403).json({ error: 'Only students can apply to events.' });
    }
    const eventId = Number(req.params.id);
    const userId = req.user.id;
    const { message } = req.body;

    await conn.beginTransaction();
    const [eventRows] = await conn.query(
      `SELECT e.id, e.status, e.capacity, e.registration_close_at, o.owner_id AS org_owner_id
       FROM events e
       JOIN organizations o ON o.id = e.organization_id
       WHERE e.id = ?
       FOR UPDATE`,
      [eventId]
    );

    if (eventRows.length === 0) {
      await conn.rollback();
      return res.status(404).json({ error: 'Event not found.' });
    }

    const event = eventRows[0];

    if (event.status !== 'published') {
      await conn.rollback();
      return res.status(409).json({ error: 'This event is not open for applications.' });
    }
    if (new Date(event.registration_close_at).getTime() <= Date.now()) {
      await conn.rollback();
      return res.status(409).json({ error: 'Pendaftaran event sudah ditutup.' });
    }

    // Cannot apply to own organization's event
    if (event.org_owner_id === userId) {
      await conn.rollback();
      return res.status(403).json({ error: 'Cannot apply to an event hosted by your own organization.' });
    }

    // Check duplicate
    const [existing] = await conn.query(
      'SELECT id FROM event_applications WHERE event_id = ? AND user_id = ?',
      [eventId, userId]
    );
    if (existing.length > 0) {
      await conn.rollback();
      return res.status(409).json({ error: 'You have already applied to this event.' });
    }

    // Capacity is counted from accepted participants only.
    if (event.capacity != null) {
      const [[countRow]] = await conn.query(
        "SELECT COUNT(*) AS accepted_count FROM event_applications WHERE event_id = ? AND status = 'accepted'",
        [eventId]
      );
      if (Number(countRow.accepted_count) >= Number(event.capacity)) {
        await conn.rollback();
        return res.status(409).json({ error: 'Event sudah penuh.' });
      }
    }

    const [result] = await conn.query(
      `INSERT INTO event_applications (event_id, user_id, message, status)
       VALUES (?, ?, ?, 'pending')`,
      [eventId, userId, message ? message.trim() : null]
    );

    await conn.commit();
    res.status(201).json({ id: result.insertId, message: 'Application submitted successfully.' });
  } catch (err) {
    try { await conn.rollback(); } catch (_) { /* ignore */ }
    if (err && err.code === 'ER_DUP_ENTRY') {
      return res.status(409).json({ error: 'You have already applied to this event.' });
    }
    next(err);
  } finally {
    conn.release();
  }
});

// GET /api/events/:id/applications (Event owner review applicants)
router.get('/:id/applications', authMiddleware, async (req, res, next) => {
  try {
    const eventId = req.params.id;
    const userId = req.user.id;

    // Verify owner
    const [eventRows] = await pool.query(
      `SELECT e.id, o.owner_id
       FROM events e
       JOIN organizations o ON o.id = e.organization_id
       WHERE e.id = ?`,
      [eventId]
    );

    if (eventRows.length === 0) {
      return res.status(404).json({ error: 'Event not found.' });
    }

    if (eventRows[0].owner_id !== userId) {
      return res.status(403).json({ error: 'Only event owners can view applicants.' });
    }

    const [applicants] = await pool.query(
      `SELECT ea.id, ea.user_id, ea.message, ea.status, ea.applied_at, ea.checked_in_at,
              u.name, u.faculty, u.major
       FROM event_applications ea
       JOIN users u ON u.id = ea.user_id
       WHERE ea.event_id = ?
       ORDER BY ea.applied_at ASC`,
      [eventId]
    );

    res.json(applicants);
  } catch (err) {
    next(err);
  }
});

// POST /api/events/:id/check-ins (Event owner checks in an accepted ticket)
router.post('/:id/check-ins', authMiddleware, async (req, res, next) => {
  let conn;
  let transactionStarted = false;
  try {
    if (req.user.role !== 'organization') {
      return res.status(403).json({ error: 'Hanya organisasi yang dapat memvalidasi tiket.' });
    }
    const ticketCode = typeof req.body.ticket_code === 'string'
      ? req.body.ticket_code.trim()
      : '';
    if (!/^[a-f0-9]{64}$/i.test(ticketCode)) {
      return res.status(400).json({ error: 'Kode tiket QR tidak valid.' });
    }

    conn = await pool.getConnection();
    await conn.beginTransaction();
    transactionStarted = true;
    const [ticketRows] = await conn.query(
      `SELECT ea.id, ea.status, ea.checked_in_at, u.name, u.faculty, u.major,
              e.title AS event_title, e.status AS event_status, o.owner_id
       FROM event_applications ea
       JOIN events e ON e.id = ea.event_id
       JOIN organizations o ON o.id = e.organization_id
       JOIN users u ON u.id = ea.user_id
       WHERE ea.event_id = ? AND ea.ticket_code = ?
       FOR UPDATE`,
      [req.params.id, ticketCode]
    );

    if (ticketRows.length === 0) {
      await conn.rollback();
      transactionStarted = false;
      return res.status(404).json({ error: 'Tiket tidak ditemukan untuk event ini.' });
    }

    const ticket = ticketRows[0];
    if (ticket.owner_id !== req.user.id) {
      await conn.rollback();
      transactionStarted = false;
      return res.status(403).json({ error: 'Hanya pemilik event yang dapat melakukan check-in.' });
    }
    if (ticket.event_status !== 'published') {
      await conn.rollback();
      transactionStarted = false;
      return res.status(409).json({ error: 'Check-in hanya tersedia untuk event yang dipublikasikan.' });
    }
    if (ticket.status !== 'accepted') {
      await conn.rollback();
      transactionStarted = false;
      return res.status(409).json({ error: 'Hanya peserta yang diterima dapat melakukan check-in.' });
    }
    if (ticket.checked_in_at) {
      await conn.rollback();
      transactionStarted = false;
      return res.status(409).json({
        error: 'Tiket ini sudah digunakan untuk check-in.',
        attendee: {
          name: ticket.name,
          checked_in_at: ticket.checked_in_at
        }
      });
    }

    await conn.query(
      'UPDATE event_applications SET checked_in_at = NOW(), checked_in_by = ? WHERE id = ?',
      [req.user.id, ticket.id]
    );
    const [[checkedIn]] = await conn.query(
      'SELECT checked_in_at FROM event_applications WHERE id = ?',
      [ticket.id]
    );
    await conn.commit();
    transactionStarted = false;
    res.json({
      message: 'Check-in berhasil.',
      attendee: {
        name: ticket.name,
        faculty: ticket.faculty,
        major: ticket.major,
        event_title: ticket.event_title,
        checked_in_at: checkedIn.checked_in_at
      }
    });
  } catch (err) {
    if (conn && transactionStarted) await conn.rollback();
    next(err);
  } finally {
    if (conn) conn.release();
  }
});

// PATCH /api/events/applications/:id (Accept/reject applicant with capacity check & points)
router.patch('/applications/:id', authMiddleware, async (req, res, next) => {
  const conn = await pool.getConnection();
  try {
    await conn.beginTransaction();
    const appId = req.params.id;
    const userId = req.user.id;
    const { action } = req.body; // 'accept' or 'reject'

    if (action !== 'accept' && action !== 'reject') {
      await conn.rollback();
      return res.status(400).json({ error: "Action must be 'accept' or 'reject'." });
    }

    // Find application & verify event owner
    const [appRows] = await conn.query(
      `SELECT ea.id, ea.event_id, ea.user_id, ea.status,
              e.capacity, e.registration_close_at, e.status AS event_status, e.status_changed_at, o.owner_id
       FROM event_applications ea
       JOIN events e ON e.id = ea.event_id
       JOIN organizations o ON o.id = e.organization_id
       WHERE ea.id = ? FOR UPDATE`,
      [appId]
    );

    if (appRows.length === 0) {
      await conn.rollback();
      return res.status(404).json({ error: 'Application not found.' });
    }

    const app = appRows[0];
    if (app.owner_id !== userId) {
      await conn.rollback();
      return res.status(403).json({ error: 'Only event owners can manage applications.' });
    }

    if (app.status !== 'pending') {
      await conn.rollback();
      return res.status(409).json({ error: 'Only pending applications can be reviewed.' });
    }

    const newStatus = action === 'accept' ? 'accepted' : 'rejected';

    if (newStatus === 'accepted') {
      if (app.event_status !== 'published') {
        await conn.rollback();
        return res.status(409).json({ error: 'Event tidak menerima pendaftar.' });
      }
      if (new Date(app.registration_close_at).getTime() <= Date.now()) {
        await conn.rollback();
        return res.status(409).json({ error: 'Pendaftaran event sudah ditutup.' });
      }

      const [[eventRow]] = await conn.query(
        'SELECT capacity, status_changed_at FROM events WHERE id = ? FOR UPDATE',
        [app.event_id]
      );

      // Check event capacity
      if (eventRow.capacity !== null) {
        const [[countRow]] = await conn.query(
          "SELECT COUNT(*) AS accepted_count FROM event_applications WHERE event_id = ? AND status = 'accepted'",
          [app.event_id]
        );
        if (Number(countRow.accepted_count) >= Number(eventRow.capacity)) {
          await conn.rollback();
          return res.status(409).json({ error: 'Event capacity reached. Cannot accept more applicants.' });
        }
      }

      // Update status
      await conn.query(
        `UPDATE event_applications
         SET status = 'accepted', ticket_code = COALESCE(ticket_code, ?)
         WHERE id = ?`,
        [crypto.randomBytes(32).toString('hex'), appId]
      );

      // Award points to applicant: attend_event (+20 points) - existing total_points
      await awardPoints(conn, app.user_id, 'attend_event');
      // Monthly leaderboard: ikut event dihitung saat accepted (student only)
      await awardMonthlyPoints(conn, {
        userId: app.user_id,
        userRole: 'student',
        actionType: 'join_event',
        sourceType: 'event',
        sourceId: Number(app.event_id)
      });

      // mark full timestamp when capacity reached
      if (eventRow.capacity !== null) {
        const [[afterCount]] = await conn.query(
          "SELECT COUNT(*) AS accepted_count FROM event_applications WHERE event_id = ? AND status = 'accepted'",
          [app.event_id]
        );
        if (Number(afterCount.accepted_count) >= Number(eventRow.capacity) && !eventRow.status_changed_at) {
          await conn.query("UPDATE events SET status_changed_at = CONVERT_TZ(UTC_TIMESTAMP(), '+00:00', '+07:00') WHERE id = ? AND status_changed_at IS NULL", [app.event_id]);
        }
      }
    } else {
      await conn.query("UPDATE event_applications SET status = 'rejected' WHERE id = ?", [appId]);
    }

    await conn.commit();
    res.json({ message: `Applicant ${newStatus} successfully.` });
  } catch (err) {
    await conn.rollback();
    next(err);
  } finally {
    conn.release();
  }
});

module.exports = router;
