const express = require('express');
const { z } = require('zod');
const auth = require('../middleware/auth');
const { processSync } = require('../services/syncService');

const router = express.Router();

const syncSchema = z.object({
  device_id: z.string(),
  last_sync_at: z.string().datetime().optional(),
  changes: z.array(
    z.object({
      table: z.string(),
      action: z.enum(['CREATE', 'UPDATE', 'DELETE']),
      record_id: z.string(),
      payload: z.record(z.any()),
    })
  ),
});

router.post('/', auth, async (req, res) => {
  try {
    const validatedData = syncSchema.parse(req.body);

    const serverChanges = await processSync(
      validatedData.device_id,
      validatedData.last_sync_at,
      validatedData.changes
    );

    res.status(200).json({
      success: true,
      server_changes: serverChanges,
      synced_at: new Date().toISOString(),
    });
  } catch (error) {
    if (error instanceof z.ZodError) {
      return res.status(400).json({ success: false, error: error.errors[0].message });
    }
    res.status(500).json({ success: false, error: error.message });
  }
});

module.exports = router;
