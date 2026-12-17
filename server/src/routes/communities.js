const express = require('express');
const pool = require('../db');
const authMiddleware = require('../middleware/auth');
const { awardPoints } = require('../services/points');
const { publish } = require('../services/realtime');
const { awardMonthlyPoints } = require('../services/monthlyLeaderboard');

const router = express.Router();

// GET /api/communities (Browse communities with memberCount and isMember)
router.get('/', authMiddleware, async (req, res, next) => {
  try {
    const userId = req.user.id;
    const query = `
      SELECT c.id, c.organization_id, c.name, c.description, c.category, c.created_at,
             o.name AS org_name, o.status AS org_status,
             COUNT(cm.user_id) AS member_count,
             MAX(CASE WHEN cm.user_id = ? THEN 1 ELSE 0 END) AS is_member
      FROM communities c
      LEFT JOIN organizations o ON o.id = c.organization_id
      LEFT JOIN community_members cm ON cm.community_id = c.id
      GROUP BY c.id
      ORDER BY c.name ASC
      LIMIT 50
    `;

    const [rows] = await pool.query(query, [userId]);
    res.json(rows.map(r => ({
      ...r,
      member_count: Number(r.member_count),
      is_member: Boolean(r.is_member)
    })));
  } catch (err) {
    next(err);
  }
});

// POST /api/communities (Create community)
router.post('/', authMiddleware, async (req, res, next) => {
  try {
    if (req.user.role === 'admin') {
      return res.status(403).json({ error: 'Admins cannot create communities.' });
    }
    const userId = req.user.id;
    const { name, description, category, organization_id } = req.body;

    if (!name || !name.trim()) {
      return res.status(400).json({ error: 'Community name is required.' });
    }

    // If linking to organization, verify that user owns it and it's verified
    if (organization_id) {
      const [orgRows] = await pool.query(
        'SELECT owner_id, status FROM organizations WHERE id = ?',
        [organization_id]
      );
      if (orgRows.length === 0) {
        return res.status(404).json({ error: 'Organization not found.' });
      }
      if (orgRows[0].owner_id !== userId) {
        return res.status(403).json({ error: 'Only the organization owner can link a community to it.' });
      }
      if (orgRows[0].status !== 'verified') {
        return res.status(403).json({ error: 'Organization must be verified before creating an official community.' });
      }
    }

    const [result] = await pool.query(
      `INSERT INTO communities (organization_id, created_by, bot_user_id, name, description, category)
       VALUES (?, ?, ?, ?, ?, ?)`,
      [
        organization_id || null,
        userId,
        userId, // default persona user
        name.trim(),
        description ? description.trim() : null,
        category ? category.trim() : 'General'
      ]
    );

    const communityId = result.insertId;

    // Creator joins as admin member
    await pool.query(
      `INSERT INTO community_members (community_id, user_id, role)
       VALUES (?, ?, 'admin')`,
      [communityId, userId]
    );

    res.status(201).json({ id: communityId, message: 'Community created successfully.' });
  } catch (err) {
    next(err);
  }
});

// GET /api/communities/direct/contacts - People available for direct chat
router.get('/direct/contacts', authMiddleware, async (req, res, next) => {
  try {
    const [users] = await pool.query(
      `SELECT id, name, role, faculty, major
       FROM users
       WHERE id != ? AND role IN ('student', 'organization')
       ORDER BY name ASC
       LIMIT 100`,
      [req.user.id]
    );
    res.json(users);
  } catch (err) {
    next(err);
  }
});

// GET /api/communities/direct/:userId/messages
router.get('/direct/:userId/messages', authMiddleware, async (req, res, next) => {
  try {
    const otherUserId = Number(req.params.userId);
    if (!Number.isInteger(otherUserId) || otherUserId < 1) {
      return res.status(400).json({ error: 'User tidak valid.' });
    }

    const [[otherUser]] = await pool.query(
      'SELECT id, name, role, faculty, major FROM users WHERE id = ?',
      [otherUserId]
    );
    if (!otherUser) return res.status(404).json({ error: 'Pengguna tidak ditemukan.' });

    const [messages] = await pool.query(
      `SELECT dm.id, dm.sender_id, dm.recipient_id, dm.content, dm.created_at,
              sender.name AS sender_name
       FROM direct_messages dm
       JOIN users sender ON sender.id = dm.sender_id
       WHERE (dm.sender_id = ? AND dm.recipient_id = ?)
          OR (dm.sender_id = ? AND dm.recipient_id = ?)
       ORDER BY dm.created_at ASC, dm.id ASC
       LIMIT 100`,
      [req.user.id, otherUserId, otherUserId, req.user.id]
    );

    await pool.query(
      `UPDATE direct_messages
       SET read_at = NOW()
       WHERE sender_id = ? AND recipient_id = ? AND read_at IS NULL`,
      [otherUserId, req.user.id]
    );

    res.json({ user: otherUser, messages });
  } catch (err) {
    next(err);
  }
});

// POST /api/communities/direct/:userId/messages
router.post('/direct/:userId/messages', authMiddleware, async (req, res, next) => {
  try {
    const recipientId = Number(req.params.userId);
    const content = typeof req.body?.content === 'string' ? req.body.content.trim() : '';
    if (!Number.isInteger(recipientId) || recipientId < 1) {
      return res.status(400).json({ error: 'User tidak valid.' });
    }
    if (!content) return res.status(400).json({ error: 'Pesan tidak boleh kosong.' });
    if (recipientId === req.user.id) {
      return res.status(400).json({ error: 'Tidak bisa mengirim pesan kepada diri sendiri.' });
    }

    const [[recipient]] = await pool.query(
      'SELECT id, name, role FROM users WHERE id = ? AND role IN (\'student\', \'organization\')',
      [recipientId]
    );
    if (!recipient) return res.status(404).json({ error: 'Pengguna tidak ditemukan.' });

    const [result] = await pool.query(
      `INSERT INTO direct_messages (sender_id, recipient_id, content)
       VALUES (?, ?, ?)`,
      [req.user.id, recipientId, content.slice(0, 500)]
    );

    const message = {
      id: result.insertId,
      sender_id: req.user.id,
      recipient_id: recipientId,
      sender_name: req.user.name,
      content: content.slice(0, 500),
      created_at: new Date()
    };

    publish({ type: 'direct_message', message }, (user) => (
      Number(user.id) === req.user.id || Number(user.id) === recipientId
    ));

    res.status(201).json({ message });
  } catch (err) {
    next(err);
  }
});

// POST /api/communities/:id/join (Join community)
router.post('/:id/join', authMiddleware, async (req, res, next) => {
  try {
    if (req.user.role === 'admin') {
      return res.status(403).json({ error: 'Admins cannot join communities.' });
    }
    const communityId = req.params.id;
    const userId = req.user.id;

    // Check existing
    const [existing] = await pool.query(
      'SELECT community_id FROM community_members WHERE community_id = ? AND user_id = ?',
      [communityId, userId]
    );

    if (existing.length > 0) {
      return res.status(409).json({ error: 'You are already a member of this community.' });
    }

    await pool.query(
      `INSERT INTO community_members (community_id, user_id, role)
       VALUES (?, ?, 'member')`,
      [communityId, userId]
    );

    res.status(201).json({ message: 'Successfully joined community!' });
  } catch (err) {
    next(err);
  }
});

// GET /api/communities/:id/messages (Members only - load last messages oldest first)
router.get('/:id/messages', authMiddleware, async (req, res, next) => {
  try {
    const communityId = req.params.id;
    const userId = req.user.id;
    const limit = Math.min(100, parseInt(req.query.limit, 10) || 50);

    // Verify membership
    const [memRows] = await pool.query(
      'SELECT role FROM community_members WHERE community_id = ? AND user_id = ?',
      [communityId, userId]
    );
    if (memRows.length === 0) {
      return res.status(403).json({ error: 'Only community members can view messages.' });
    }

    const [communityRows] = await pool.query(
      `SELECT c.id, c.name, c.description, c.bot_user_id,
              o.name AS org_name, o.status AS org_status
       FROM communities c
       LEFT JOIN organizations o ON o.id = c.organization_id
       WHERE c.id = ?`,
      [communityId]
    );

    const [msgRows] = await pool.query(
      `SELECT m.id, m.community_id, m.user_id, m.content, m.is_broadcast, m.is_auto_reply, m.created_at,
              u.name AS author_name, u.role AS author_role
       FROM community_messages m
       JOIN users u ON u.id = m.user_id
       WHERE m.community_id = ? AND m.is_auto_reply = FALSE
       ORDER BY m.created_at ASC, m.id ASC
       LIMIT ?`,
      [communityId, limit]
    );

    res.json({
      community: communityRows[0],
      myRole: memRows[0].role,
      messages: msgRows
    });
  } catch (err) {
    next(err);
  }
});

// POST /api/communities/:id/messages (Human-to-human community chat)
router.post('/:id/messages', authMiddleware, async (req, res, next) => {
  const conn = await pool.getConnection();
  let committed = false;
  try {
    await conn.beginTransaction();
    const communityId = req.params.id;
    const userId = req.user.id;
    const { content, isBroadcast = false } = req.body;

    const [memRows] = await conn.query(
      'SELECT role FROM community_members WHERE community_id = ? AND user_id = ?',
      [communityId, userId]
    );
    if (memRows.length === 0) {
      await conn.rollback();
      return res.status(403).json({ error: 'Only community members can send messages.' });
    }

    const memberRole = memRows[0].role;
    if (!content || !content.trim()) {
      await conn.rollback();
      return res.status(400).json({ error: 'Message content cannot be empty.' });
    }
    if (isBroadcast && memberRole !== 'admin') {
      await conn.rollback();
      return res.status(403).json({ error: 'Only community admins can send broadcast announcements.' });
    }

    const trimmedContent = content.trim().slice(0, 500);
    const [[currentUser]] = await conn.query('SELECT id, name, role FROM users WHERE id = ?', [userId]);
    const [userMsgResult] = await conn.query(
      `INSERT INTO community_messages (community_id, user_id, content, is_broadcast, is_auto_reply)
       VALUES (?, ?, ?, ?, FALSE)`,
      [communityId, userId, trimmedContent, Boolean(isBroadcast)]
    );
    const monthly = await awardMonthlyPoints(conn, {
      userId,
      userRole: req.user.role,
      actionType: 'community_activity',
      sourceType: 'community_message',
      sourceId: userMsgResult.insertId
    });

    let pointsResult = { awarded: 0, capped: Boolean(monthly.capped), total: 0 };
    if (monthly.awarded > 0) {
      pointsResult = await awardPoints(conn, userId, 'send_message');
    } else {
      const [[userRow]] = await conn.query('SELECT total_points FROM users WHERE id = ?', [userId]);
      pointsResult = { awarded: 0, capped: Boolean(monthly.capped), total: userRow ? userRow.total_points : 0 };
    }

    await conn.commit();
    committed = true;

    const message = {
      id: userMsgResult.insertId,
      community_id: parseInt(communityId, 10),
      user_id: userId,
      author_name: currentUser.name,
      author_role: currentUser.role,
      content: trimmedContent,
      is_broadcast: Boolean(isBroadcast),
      is_auto_reply: false,
      created_at: new Date()
    };

    publish({ type: 'community_message', communityId: parseInt(communityId, 10), message });

    res.status(201).json({ message, reply: null, points: pointsResult });
  } catch (err) {
    if (!committed) await conn.rollback();
    next(err);
  } finally {
    conn.release();
  }
});

module.exports = router;
