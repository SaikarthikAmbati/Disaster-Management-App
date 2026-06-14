const { z } = require('zod');
const prisma = require('../config/db');

const resourceSchema = z.object({
  type: z.string().min(1),
  name: z.string().min(1),
  quantity: z.number().int().positive(),
  location: z.string().min(1),
  zone: z.string().optional(),
});

const createResource = async (req, res) => {
  try {
    const validatedData = resourceSchema.parse(req.body);

    const resource = await prisma.resource.create({
      data: {
        type: validatedData.type,
        name: validatedData.name,
        quantity: validatedData.quantity,
        location: validatedData.location,
        zone: validatedData.zone,
      },
    });

    res.status(201).json({ success: true, resource });
  } catch (error) {
    if (error instanceof z.ZodError) {
      return res.status(400).json({ success: false, error: error.errors[0].message });
    }
    res.status(500).json({ success: false, error: error.message });
  }
};

const getResources = async (req, res) => {
  try {
    const { type, status, zone } = req.query;

    const where = {};

    if (type) where.type = type;
    if (status) where.status = status;

    if (zone && req.user.role === 'TEHSIL_OFFICER') {
      where.zone = req.user.zone;
    } else if (zone) {
      where.zone = zone;
    } else if (req.user.role === 'TEHSIL_OFFICER') {
      where.zone = req.user.zone;
    }

    if (req.user.role === 'NGO_COORDINATOR') {
      where.status = 'AVAILABLE';
    }

    const resources = await prisma.resource.findMany({
      where,
      orderBy: { created_at: 'desc' },
    });

    res.status(200).json({ success: true, resources });
  } catch (error) {
    res.status(500).json({ success: false, error: error.message });
  }
};

const updateResource = async (req, res) => {
  try {
    const { id } = req.params;
    const { status, quantity, incident_id } = req.body;

    const updateData = {};

    if (status) updateData.status = status;
    if (quantity !== undefined) updateData.quantity = quantity;
    if (incident_id) updateData.incident_id = incident_id;

    const resource = await prisma.resource.update({
      where: { id },
      data: updateData,
    });

    res.status(200).json({ success: true, resource });
  } catch (error) {
    res.status(500).json({ success: false, error: error.message });
  }
};

const deleteResource = async (req, res) => {
  try {
    const { id } = req.params;

    const resource = await prisma.resource.delete({
      where: { id },
    });

    res.status(200).json({ success: true, message: 'Resource deleted', resource });
  } catch (error) {
    res.status(500).json({ success: false, error: error.message });
  }
};

module.exports = {
  createResource,
  getResources,
  updateResource,
  deleteResource,
};
