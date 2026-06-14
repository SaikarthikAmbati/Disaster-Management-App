const { z } = require('zod');
const prisma = require('../config/db');

const incidentSchema = z.object({
  type: z.enum(['FLOOD', 'FIRE', 'MEDICAL', 'FOOD', 'RESCUE', 'SHELTER', 'ROAD', 'OTHER']),
  location_lat: z.number().min(8).max(37),
  location_lng: z.number().min(68).max(97),
  location_name: z.string().optional(),
  description: z.string().optional(),
  severity: z.enum(['LOW', 'MEDIUM', 'HIGH', 'CRITICAL']).optional(),
  photo_url: z.string().optional(),
  zone: z.string().optional(),
});

const createIncident = async (req, res) => {
  try {
    const validatedData = incidentSchema.parse(req.body);

    const incident = await prisma.incident.create({
      data: {
        type: validatedData.type,
        location_lat: validatedData.location_lat,
        location_lng: validatedData.location_lng,
        location_name: validatedData.location_name,
        description: validatedData.description,
        severity: validatedData.severity || 'MEDIUM',
        photo_url: validatedData.photo_url,
        zone: validatedData.zone,
        reported_by: req.user.id,
        source: 'APP',
      },
      include: {
        reporter: {
          select: { id: true, name: true, phone: true },
        },
      },
    });

    if (req.io) {
      req.io.emit('new_incident', incident);
    }

    res.status(201).json({ success: true, incident });
  } catch (error) {
    if (error instanceof z.ZodError) {
      return res.status(400).json({ success: false, error: error.errors[0].message });
    }
    res.status(500).json({ success: false, error: error.message });
  }
};

const createPublicIncident = async (req, res) => {
  try {
    const validatedData = incidentSchema.parse(req.body);

    const incident = await prisma.incident.create({
      data: {
        type: validatedData.type,
        location_lat: validatedData.location_lat,
        location_lng: validatedData.location_lng,
        location_name: validatedData.location_name,
        description: validatedData.description,
        severity: validatedData.severity || 'MEDIUM',
        photo_url: validatedData.photo_url,
        zone: validatedData.zone,
        source: 'PUBLIC_WEB',
      },
    });

    if (req.io) {
      req.io.emit('new_incident', incident);
    }

    res.status(201).json({ success: true, incident });
  } catch (error) {
    if (error instanceof z.ZodError) {
      return res.status(400).json({ success: false, error: error.errors[0].message });
    }
    res.status(500).json({ success: false, error: error.message });
  }
};

const getIncidents = async (req, res) => {
  try {
    const { type, status, severity, zone, from_date, to_date } = req.query;

    const where = {};

    if (type) where.type = type;
    if (status) where.status = status;
    if (severity) where.severity = severity;
    if (zone && req.user.role === 'TEHSIL_OFFICER') {
      where.zone = req.user.zone;
    } else if (zone) {
      where.zone = zone;
    } else if (req.user.role === 'TEHSIL_OFFICER') {
      where.zone = req.user.zone;
    }

    if (from_date || to_date) {
      where.created_at = {};
      if (from_date) where.created_at.gte = new Date(from_date);
      if (to_date) where.created_at.lte = new Date(to_date);
    }

    const incidents = await prisma.incident.findMany({
      where,
      include: {
        reporter: {
          select: { id: true, name: true, phone: true },
        },
        assignee: {
          select: { id: true, name: true, phone: true },
        },
      },
      orderBy: { created_at: 'desc' },
    });

    res.status(200).json({ success: true, incidents });
  } catch (error) {
    res.status(500).json({ success: false, error: error.message });
  }
};

const getIncidentById = async (req, res) => {
  try {
    const { id } = req.params;

    const incident = await prisma.incident.findUnique({
      where: { id },
      include: {
        reporter: {
          select: { id: true, name: true, phone: true },
        },
        assignee: {
          select: { id: true, name: true, phone: true },
        },
        assignments: {
          include: {
            volunteer: {
              select: { id: true, name: true, phone: true },
            },
          },
        },
        resources: true,
      },
    });

    if (!incident) {
      return res.status(404).json({ success: false, error: 'Incident not found' });
    }

    res.status(200).json({ success: true, incident });
  } catch (error) {
    res.status(500).json({ success: false, error: error.message });
  }
};

const updateIncident = async (req, res) => {
  try {
    const { id } = req.params;
    const { status, severity, assigned_to } = req.body;

    const allowedFields = { status, severity, assigned_to };
    const updateData = {};

    if (status) updateData.status = status;
    if (severity) updateData.severity = severity;
    if (assigned_to) updateData.assigned_to = assigned_to;

    const incident = await prisma.incident.update({
      where: { id },
      data: updateData,
      include: {
        reporter: {
          select: { id: true, name: true, phone: true },
        },
        assignee: {
          select: { id: true, name: true, phone: true },
        },
      },
    });

    if (req.io) {
      req.io.emit('incident_updated', incident);
    }

    res.status(200).json({ success: true, incident });
  } catch (error) {
    res.status(500).json({ success: false, error: error.message });
  }
};

const deleteIncident = async (req, res) => {
  try {
    const { id } = req.params;

    const incident = await prisma.incident.update({
      where: { id },
      data: { status: 'CLOSED' },
    });

    res.status(200).json({ success: true, message: 'Incident closed', incident });
  } catch (error) {
    res.status(500).json({ success: false, error: error.message });
  }
};

module.exports = {
  createIncident,
  createPublicIncident,
  getIncidents,
  getIncidentById,
  updateIncident,
  deleteIncident,
};
