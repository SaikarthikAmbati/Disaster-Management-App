const express = require('express');
const prisma = require('../config/db');
const auth = require('../middleware/auth');
const rbac = require('../middleware/rbac');

const router = express.Router();

router.get('/summary', auth, rbac(['ADMIN']), async (req, res) => {
  try {
    const total_incidents = await prisma.incident.count();
    const total_resources = await prisma.resource.count();
    const resources_deployed = await prisma.resource.count({
      where: { status: 'DEPLOYED' },
    });
    const active_volunteers = await prisma.user.count({
      where: {
        role: 'VOLUNTEER',
        is_active: true,
      },
    });

    const incidents_by_status = await prisma.incident.groupBy({
      by: ['status'],
      _count: true,
    });

    const incidents_by_type = await prisma.incident.groupBy({
      by: ['type'],
      _count: true,
    });

    const incidents_by_severity = await prisma.incident.groupBy({
      by: ['severity'],
      _count: true,
    });

    const by_status = {};
    incidents_by_status.forEach(item => {
      by_status[item.status] = item._count;
    });

    const by_type = {};
    incidents_by_type.forEach(item => {
      by_type[item.type] = item._count;
    });

    const by_severity = {};
    incidents_by_severity.forEach(item => {
      by_severity[item.severity] = item._count;
    });

    const resolvedIncidents = await prisma.incident.findMany({
      where: { status: 'RESOLVED' },
      select: { created_at: true, updated_at: true },
    });

    let avg_resolution_time_hours = 0;
    if (resolvedIncidents.length > 0) {
      const totalTime = resolvedIncidents.reduce((sum, incident) => {
        const time = new Date(incident.updated_at) - new Date(incident.created_at);
        return sum + time;
      }, 0);
      avg_resolution_time_hours = (totalTime / resolvedIncidents.length / (1000 * 60 * 60)).toFixed(2);
    }

    res.status(200).json({
      success: true,
      analytics: {
        total_incidents,
        by_status,
        by_type,
        by_severity,
        total_resources,
        resources_deployed,
        active_volunteers,
        avg_resolution_time_hours: parseFloat(avg_resolution_time_hours),
      },
    });
  } catch (error) {
    res.status(500).json({ success: false, error: error.message });
  }
});

router.get('/zone/:zone', auth, async (req, res) => {
  try {
    const { zone } = req.params;

    // Check if user has access to this zone
    if (req.user.role === 'TEHSIL_OFFICER' && req.user.zone !== zone) {
      return res.status(403).json({ success: false, error: 'Access denied for this zone' });
    }

    const total_incidents = await prisma.incident.count({
      where: { zone },
    });

    const total_resources = await prisma.resource.count({
      where: { zone },
    });

    const resources_deployed = await prisma.resource.count({
      where: { zone, status: 'DEPLOYED' },
    });

    const incidents_by_status = await prisma.incident.groupBy({
      by: ['status'],
      where: { zone },
      _count: true,
    });

    const by_status = {};
    incidents_by_status.forEach(item => {
      by_status[item.status] = item._count;
    });

    res.status(200).json({
      success: true,
      analytics: {
        zone,
        total_incidents,
        by_status,
        total_resources,
        resources_deployed,
      },
    });
  } catch (error) {
    res.status(500).json({ success: false, error: error.message });
  }
});

module.exports = router;
