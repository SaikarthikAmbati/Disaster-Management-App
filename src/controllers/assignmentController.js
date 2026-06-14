const { z } = require('zod');
const prisma = require('../config/db');

const assignmentSchema = z.object({
  incident_id: z.string().uuid(),
  volunteer_id: z.string().uuid(),
});

const updateStatusSchema = z.object({
  status: z.enum(['PENDING', 'ACCEPTED', 'EN_ROUTE', 'ON_SITE', 'RESOLVED', 'DECLINED']),
  notes: z.string().optional(),
});

const createAssignment = async (req, res) => {
  try {
    const validatedData = assignmentSchema.parse(req.body);

    const existingAssignment = await prisma.assignment.findFirst({
      where: {
        volunteer_id: validatedData.volunteer_id,
        status: {
          in: ['PENDING', 'ACCEPTED', 'EN_ROUTE', 'ON_SITE'],
        },
      },
    });

    if (existingAssignment) {
      return res.status(400).json({ success: false, error: 'Volunteer has active assignment' });
    }

    const assignment = await prisma.assignment.create({
      data: {
        incident_id: validatedData.incident_id,
        volunteer_id: validatedData.volunteer_id,
      },
      include: {
        volunteer: {
          select: { id: true, name: true, phone: true },
        },
        incident: {
          select: { id: true, type: true, location_name: true },
        },
      },
    });

    console.log(`[NOTIFICATION] Assignment ${assignment.id} created for volunteer ${assignment.volunteer.phone}`);

    if (req.io) {
      req.io.to(validatedData.volunteer_id).emit('new_assignment', assignment);
    }

    res.status(201).json({ success: true, assignment });
  } catch (error) {
    if (error instanceof z.ZodError) {
      return res.status(400).json({ success: false, error: error.errors[0].message });
    }
    res.status(500).json({ success: false, error: error.message });
  }
};

const updateAssignmentStatus = async (req, res) => {
  try {
    const { id } = req.params;
    const validatedData = updateStatusSchema.parse(req.body);

    const assignment = await prisma.assignment.findUnique({
      where: { id },
    });

    if (!assignment) {
      return res.status(404).json({ success: false, error: 'Assignment not found' });
    }

    if (req.user.role === 'VOLUNTEER' && assignment.volunteer_id !== req.user.id) {
      return res.status(403).json({ success: false, error: 'Can only update own assignment' });
    }

    const allowedTransitions = {
      PENDING: ['ACCEPTED', 'DECLINED'],
      ACCEPTED: ['EN_ROUTE', 'DECLINED'],
      EN_ROUTE: ['ON_SITE', 'DECLINED'],
      ON_SITE: ['RESOLVED', 'DECLINED'],
      RESOLVED: [],
      DECLINED: [],
    };

    if (!allowedTransitions[assignment.status].includes(validatedData.status)) {
      return res.status(400).json({
        success: false,
        error: `Cannot transition from ${assignment.status} to ${validatedData.status}`,
      });
    }

    if (validatedData.status === 'RESOLVED' && !validatedData.notes) {
      return res.status(400).json({ success: false, error: 'Notes required when resolving' });
    }

    const updateData = { status: validatedData.status };

    if (validatedData.status === 'ACCEPTED') {
      updateData.accepted_at = new Date();
    } else if (validatedData.status === 'RESOLVED') {
      updateData.resolved_at = new Date();
      updateData.notes = validatedData.notes;
    }

    const updatedAssignment = await prisma.assignment.update({
      where: { id },
      data: updateData,
      include: {
        volunteer: {
          select: { id: true, name: true, phone: true },
        },
        incident: {
          select: { id: true, type: true, location_name: true },
        },
      },
    });

    if (req.io) {
      req.io.emit('assignment_updated', updatedAssignment);
    }

    res.status(200).json({ success: true, assignment: updatedAssignment });
  } catch (error) {
    if (error instanceof z.ZodError) {
      return res.status(400).json({ success: false, error: error.errors[0].message });
    }
    res.status(500).json({ success: false, error: error.message });
  }
};

const getAssignments = async (req, res) => {
  try {
    const where = {};

    if (req.user.role === 'VOLUNTEER') {
      where.volunteer_id = req.user.id;
    }

    const assignments = await prisma.assignment.findMany({
      where,
      include: {
        volunteer: {
          select: { id: true, name: true, phone: true },
        },
        incident: {
          select: { id: true, type: true, location_name: true, severity: true },
        },
      },
      orderBy: { created_at: 'desc' },
    });

    res.status(200).json({ success: true, assignments });
  } catch (error) {
    res.status(500).json({ success: false, error: error.message });
  }
};

module.exports = {
  createAssignment,
  updateAssignmentStatus,
  getAssignments,
};
