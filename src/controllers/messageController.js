const { z } = require('zod');
const prisma = require('../config/db');

const messageSchema = z.object({
  content: z.string().min(1),
  receiver_id: z.string().uuid().optional(),
  is_broadcast: z.boolean().optional(),
  zone: z.string().optional(),
});

const createMessage = async (req, res) => {
  try {
    const validatedData = messageSchema.parse(req.body);

    const message = await prisma.message.create({
      data: {
        content: validatedData.content,
        sender_id: req.user.id,
        receiver_id: validatedData.receiver_id,
        is_broadcast: validatedData.is_broadcast || false,
        zone: validatedData.zone,
      },
      include: {
        sender: {
          select: { id: true, name: true, phone: true },
        },
        receiver: {
          select: { id: true, name: true, phone: true },
        },
      },
    });

    if (req.io) {
      if (validatedData.is_broadcast && validatedData.zone) {
        req.io.emit(`zone_message_${validatedData.zone}`, message);
      } else if (validatedData.receiver_id) {
        req.io.to(validatedData.receiver_id).emit('new_message', message);
      }
    }

    res.status(201).json({ success: true, message });
  } catch (error) {
    if (error instanceof z.ZodError) {
      return res.status(400).json({ success: false, error: error.errors[0].message });
    }
    res.status(500).json({ success: false, error: error.message });
  }
};

const getMessages = async (req, res) => {
  try {
    const { user_id } = req.query;

    const where = {
      OR: [
        { sender_id: req.user.id },
        { receiver_id: req.user.id },
      ],
    };

    if (user_id) {
      where.OR = [
        { sender_id: req.user.id, receiver_id: user_id },
        { sender_id: user_id, receiver_id: req.user.id },
      ];
    }

    const messages = await prisma.message.findMany({
      where,
      include: {
        sender: {
          select: { id: true, name: true, phone: true },
        },
        receiver: {
          select: { id: true, name: true, phone: true },
        },
      },
      orderBy: { created_at: 'asc' },
    });

    res.status(200).json({ success: true, messages });
  } catch (error) {
    res.status(500).json({ success: false, error: error.message });
  }
};

module.exports = {
  createMessage,
  getMessages,
};
