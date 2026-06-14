const prisma = require('../config/db');

const processSync = async (deviceId, lastSyncAt, changes) => {
  const serverChanges = [];

  // Log all incoming changes to SyncLog
  for (const change of changes) {
    await prisma.syncLog.create({
      data: {
        table_name: change.table,
        record_id: change.record_id,
        action: change.action,
        payload: change.payload,
        device_id: deviceId,
      },
    });
  }

  // Fetch all records modified since last sync
  // This is a simplified version - in production, you'd fetch per-table
  const incidents = await prisma.incident.findMany({
    where: {
      updated_at: {
        gte: lastSyncAt ? new Date(lastSyncAt) : new Date(0),
      },
    },
  });

  const assignments = await prisma.assignment.findMany({
    where: {
      updated_at: {
        gte: lastSyncAt ? new Date(lastSyncAt) : new Date(0),
      },
    },
  });

  const resources = await prisma.resource.findMany({
    where: {
      updated_at: {
        gte: lastSyncAt ? new Date(lastSyncAt) : new Date(0),
      },
    },
  });

  const messages = await prisma.message.findMany({
    where: {
      created_at: {
        gte: lastSyncAt ? new Date(lastSyncAt) : new Date(0),
      },
    },
  });

  serverChanges.push(
    ...incidents.map(record => ({ table: 'incidents', record })),
    ...assignments.map(record => ({ table: 'assignments', record })),
    ...resources.map(record => ({ table: 'resources', record })),
    ...messages.map(record => ({ table: 'messages', record }))
  );

  return serverChanges;
};

module.exports = {
  processSync,
};
