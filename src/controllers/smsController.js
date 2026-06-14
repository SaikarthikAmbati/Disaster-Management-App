const prisma = require('../config/db');
const smsService = require('../services/smsService');

const levenshteinDistance = (str1, str2) => {
  const len1 = str1.length;
  const len2 = str2.length;
  const matrix = [];

  for (let i = 0; i <= len2; i++) {
    matrix[i] = [i];
  }

  for (let j = 0; j <= len1; j++) {
    matrix[0][j] = j;
  }

  for (let i = 1; i <= len2; i++) {
    for (let j = 1; j <= len1; j++) {
      if (str2.charAt(i - 1) === str1.charAt(j - 1)) {
        matrix[i][j] = matrix[i - 1][j - 1];
      } else {
        matrix[i][j] = Math.min(
          matrix[i - 1][j - 1] + 1,
          matrix[i][j - 1] + 1,
          matrix[i - 1][j] + 1
        );
      }
    }
  }

  return matrix[len2][len1];
};

const fuzzyMatchIncidentType = (input) => {
  const types = ['FLOOD', 'FIRE', 'MEDICAL', 'FOOD', 'RESCUE', 'SHELTER', 'ROAD', 'OTHER'];
  const distances = types.map(type => ({
    type,
    distance: levenshteinDistance(input.toUpperCase(), type),
  }));

  distances.sort((a, b) => a.distance - b.distance);

  if (distances[0].distance <= 2) {
    return distances[0].type;
  }

  return null;
};

const handleIncomingSMS = async (req, res) => {
  try {
    const { Body } = req.body;
    const From = req.body.From
      ?.trim()
      ?.replace(/\s+/g, "");

    if (!From || !Body) {
      return res.status(400).json({ success: false, error: 'Missing From or Body' });
    }

    const parts = Body.trim().split(/\s+/);

    if (parts[0].toUpperCase() !== 'HELP') {
      return smsService.sendSMS(
        From,
        'Send: HELP [location] [type]. Types: FLOOD FIRE MEDICAL FOOD RESCUE SHELTER ROAD'
      );
    }

    if (parts.length < 3) {
      return smsService.sendSMS(
        From,
        'Send: HELP [location] [type]. Types: FLOOD FIRE MEDICAL FOOD RESCUE SHELTER ROAD'
      );
    }

    const location = parts[1];
    const typeInput = parts[2];

    const matchedType = fuzzyMatchIncidentType(typeInput);

    if (!matchedType) {
      return smsService.sendSMS(
        From,
        'Invalid type. Send: HELP [location] [type]. Types: FLOOD FIRE MEDICAL FOOD RESCUE SHELTER ROAD'
      );
    }

    const incident = await prisma.incident.create({
      data: {
        type: matchedType,
        location_lat: 17.36, // Default Hyderabad coordinates
        location_lng: 78.47,
        location_name: location,
        severity: 'MEDIUM',
        source: 'SMS',
        sms_phone: From,
      },
    });

    const shortId = incident.id.substring(0, 8).toUpperCase();

    await smsService.sendSMS(
      From,
      `Request #${shortId} registered in ${location}. Help is being arranged. Stay safe.`
    );

    if (req.io) {
      req.io.emit('new_incident', incident);
    }

    res.status(200).json({ success: true, incident });
  } catch (error) {
    console.error('SMS error:', error);
    res.status(500).json({ success: false, error: error.message });
  }
};

module.exports = {
  handleIncomingSMS,
};
