const bcrypt = require('bcrypt');
const jwt = require('jsonwebtoken');
const { z } = require('zod');

const env = require('../config/env');
const prisma = require('../config/db');

const phoneRegex = /^\+91\d{10}$/;
const pinRegex = /^\d{4}$/;

const registerSchema = z.object({
  name: z.string().min(2, 'Name must be at least 2 characters'),
  phone: z.string().regex(phoneRegex, 'Invalid Indian phone number. Use +91XXXXXXXXXX format'),
  pin: z.string().regex(pinRegex, 'PIN must be exactly 4 digits'),
  role: z.enum(['ADMIN', 'TEHSIL_OFFICER', 'NGO_COORDINATOR', 'VOLUNTEER', 'CITIZEN']),
  zone: z.string().optional(),
});

const loginSchema = z.object({
  phone: z.string().regex(phoneRegex, 'Invalid phone format'),
  pin: z.string().regex(pinRegex, 'PIN must be exactly 4 digits'),
});

const register = async (req, res) => {
  try {
    const validatedData = registerSchema.parse(req.body);

    const existingUser = await prisma.user.findUnique({
      where: { phone: validatedData.phone },
    });

    if (existingUser) {
      return res.status(400).json({ success: false, error: 'Phone number already registered' });
    }

    const pin_hash = await bcrypt.hash(validatedData.pin, 10);

    const user = await prisma.user.create({
      data: {
        name: validatedData.name,
        phone: validatedData.phone,
        pin_hash,
        role: validatedData.role,
        zone: validatedData.zone,
      },
    });

    const token = jwt.sign(
      { id: user.id, phone: user.phone, role: user.role, zone: user.zone },
      env.JWT_SECRET,
      { expiresIn: env.JWT_EXPIRES_IN }
    );

    res.status(201).json({
      success: true,
      token,
      user: {
        id: user.id,
        name: user.name,
        phone: user.phone,
        role: user.role,
        zone: user.zone,
      },
    });
  } catch (error) {
    if (error instanceof z.ZodError) {
      return res.status(400).json({ success: false, error: error.errors[0].message });
    }
    res.status(500).json({ success: false, error: error.message });
  }
};

const login = async (req, res) => {
  try {
    const validatedData = loginSchema.parse(req.body);

    const user = await prisma.user.findUnique({
      where: { phone: validatedData.phone },
    });

    if (!user || !user.is_active) {
      return res.status(401).json({ success: false, error: 'Invalid credentials or account inactive' });
    }

    const pinMatch = await bcrypt.compare(validatedData.pin, user.pin_hash);

    if (!pinMatch) {
      return res.status(401).json({ success: false, error: 'Invalid credentials' });
    }

    const token = jwt.sign(
      { id: user.id, phone: user.phone, role: user.role, zone: user.zone },
      env.JWT_SECRET,
      { expiresIn: env.JWT_EXPIRES_IN }
    );

    res.status(200).json({
      success: true,
      token,
      user: {
        id: user.id,
        name: user.name,
        phone: user.phone,
        role: user.role,
        zone: user.zone,
      },
    });
  } catch (error) {
    if (error instanceof z.ZodError) {
      return res.status(400).json({ success: false, error: error.errors[0].message });
    }
    res.status(500).json({ success: false, error: error.message });
  }
};

const getMe = async (req, res) => {
  try {
    const user = await prisma.user.findUnique({
      where: { id: req.user.id },
      select: {
        id: true,
        name: true,
        phone: true,
        role: true,
        zone: true,
        is_active: true,
        created_at: true,
      },
    });

    if (!user) {
      return res.status(404).json({ success: false, error: 'User not found' });
    }

    res.status(200).json({ success: true, user });
  } catch (error) {
    res.status(500).json({ success: false, error: error.message });
  }
};

module.exports = {
  register,
  login,
  getMe,
};
