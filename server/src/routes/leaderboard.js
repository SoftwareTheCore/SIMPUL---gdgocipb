const express = require('express');
const pool = require('../db');
const authMiddleware = require('../middleware/auth');
const { getMonthlyLeaderboard, finalizeMonthlyLeaderboard } = require('../services/monthlyLeaderboard');

const router = express.Router();

// GET /api/leaderboard (Auth - monthly top 20 students plus caller's row)
router.get('/', authMiddleware, async (req, res, next) => {
  try {
    const userId = req.user.id;
    await finalizeMonthlyLeaderboard(pool).catch((err) => {
      // non-blocking; table may not exist before migration
      console.error('monthly finalize skipped:', err.message);
    });

    const data = await getMonthlyLeaderboard(pool, { limit: 20, userId });
    res.json({
      periodYm: data.periodYm,
      monthStart: data.monthStart,
      leaderboard: data.leaderboard,
      me: data.me,
      awards: data.awards
    });
  } catch (err) {
    next(err);
  }
});

module.exports = router;
