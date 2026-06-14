const bcrypt = require("bcrypt");
const prisma = require("../config/db");

async function main() {
  console.log('🌱 Seeding database...');

  // Clear existing data
  await prisma.assignment.deleteMany({});
  await prisma.message.deleteMany({});
  await prisma.resource.deleteMany({});
  await prisma.incident.deleteMany({});
  await prisma.syncLog.deleteMany({});
  await prisma.user.deleteMany({});

  // Create users
  const pinHash = await bcrypt.hash('1234', 10);

  const admin = await prisma.user.create({
    data: {
      name: 'District Admin',
      phone: '+919876543210',
      pin_hash: pinHash,
      role: 'ADMIN',
      zone: 'Central',
    },
  });

  const tehsilOfficer1 = await prisma.user.create({
    data: {
      name: 'Tehsil Officer - North',
      phone: '+919876543211',
      pin_hash: pinHash,
      role: 'TEHSIL_OFFICER',
      zone: 'North',
    },
  });

  const tehsilOfficer2 = await prisma.user.create({
    data: {
      name: 'Tehsil Officer - South',
      phone: '+919876543212',
      pin_hash: pinHash,
      role: 'TEHSIL_OFFICER',
      zone: 'South',
    },
  });

  const ngoCoordinator1 = await prisma.user.create({
    data: {
      name: 'NGO Coordinator 1',
      phone: '+919876543213',
      pin_hash: pinHash,
      role: 'NGO_COORDINATOR',
      zone: 'North',
    },
  });

  const ngoCoordinator2 = await prisma.user.create({
    data: {
      name: 'NGO Coordinator 2',
      phone: '+919876543214',
      pin_hash: pinHash,
      role: 'NGO_COORDINATOR',
      zone: 'South',
    },
  });

  const volunteer1 = await prisma.user.create({
    data: {
      name: 'Volunteer 1',
      phone: '+919876543215',
      pin_hash: pinHash,
      role: 'VOLUNTEER',
      zone: 'North',
    },
  });

  const volunteer2 = await prisma.user.create({
    data: {
      name: 'Volunteer 2',
      phone: '+919876543216',
      pin_hash: pinHash,
      role: 'VOLUNTEER',
      zone: 'North',
    },
  });

  const volunteer3 = await prisma.user.create({
    data: {
      name: 'Volunteer 3',
      phone: '+919876543217',
      pin_hash: pinHash,
      role: 'VOLUNTEER',
      zone: 'South',
    },
  });

  const volunteer4 = await prisma.user.create({
    data: {
      name: 'Volunteer 4',
      phone: '+919876543218',
      pin_hash: pinHash,
      role: 'VOLUNTEER',
      zone: 'Central',
    },
  });

  const volunteer5 = await prisma.user.create({
    data: {
      name: 'Volunteer 5',
      phone: '+919876543219',
      pin_hash: pinHash,
      role: 'VOLUNTEER',
      zone: 'South',
    },
  });

  const citizen1 = await prisma.user.create({
    data: {
      name: 'Citizen 1',
      phone: '+919876543220',
      pin_hash: pinHash,
      role: 'CITIZEN',
    },
  });

  const citizen2 = await prisma.user.create({
    data: {
      name: 'Citizen 2',
      phone: '+919876543221',
      pin_hash: pinHash,
      role: 'CITIZEN',
    },
  });

  console.log('✅ Users created');

  // Create incidents
  const incidents = await Promise.all([
    prisma.incident.create({
      data: {
        type: 'FLOOD',
        location_lat: 17.36,
        location_lng: 78.47,
        location_name: 'Chandrayangutta, North',
        description: 'Heavy flooding near residential area',
        severity: 'CRITICAL',
        status: 'IN_PROGRESS',
        zone: 'North',
        reported_by: citizen1.id,
        assigned_to: volunteer1.id,
      },
    }),
    prisma.incident.create({
      data: {
        type: 'FIRE',
        location_lat: 17.38,
        location_lng: 78.45,
        location_name: 'Secunderabad Railway Station',
        description: 'Small fire in warehouse',
        severity: 'HIGH',
        status: 'ASSIGNED',
        zone: 'North',
        reported_by: citizen2.id,
        assigned_to: volunteer2.id,
      },
    }),
    prisma.incident.create({
      data: {
        type: 'MEDICAL',
        location_lat: 17.35,
        location_lng: 78.48,
        location_name: 'Abids',
        description: 'Multiple casualties from accident',
        severity: 'CRITICAL',
        status: 'RESOLVED',
        zone: 'Central',
        reported_by: admin.id,
        assigned_to: volunteer4.id,
      },
    }),
    prisma.incident.create({
      data: {
        type: 'FOOD',
        location_lat: 17.34,
        location_lng: 78.5,
        location_name: 'Ameerpet',
        description: 'Need for emergency food supplies',
        severity: 'MEDIUM',
        status: 'REPORTED',
        zone: 'South',
        reported_by: citizen1.id,
      },
    }),
    prisma.incident.create({
      data: {
        type: 'RESCUE',
        location_lat: 17.37,
        location_lng: 78.46,
        location_name: 'Banjara Hills',
        description: 'Person trapped in collapsed building',
        severity: 'CRITICAL',
        status: 'IN_PROGRESS',
        zone: 'South',
        reported_by: citizen2.id,
        assigned_to: volunteer3.id,
      },
    }),
    prisma.incident.create({
      data: {
        type: 'SHELTER',
        location_lat: 17.33,
        location_lng: 78.49,
        location_name: 'LB Nagar',
        description: 'Displaced families need shelter',
        severity: 'HIGH',
        status: 'ASSIGNED',
        zone: 'South',
        reported_by: citizen1.id,
        assigned_to: volunteer5.id,
      },
    }),
    prisma.incident.create({
      data: {
        type: 'ROAD',
        location_lat: 17.36,
        location_lng: 78.44,
        location_name: 'Hitech City Road',
        description: 'Road blockage due to debris',
        severity: 'MEDIUM',
        status: 'RESOLVED',
        zone: 'Central',
        reported_by: admin.id,
      },
    }),
    prisma.incident.create({
      data: {
        type: 'FLOOD',
        location_lat: 17.32,
        location_lng: 78.51,
        location_name: 'Kukatpally',
        description: 'Waterlogging in streets',
        severity: 'MEDIUM',
        status: 'REPORTED',
        zone: 'North',
        reported_by: citizen2.id,
      },
    }),
    prisma.incident.create({
      data: {
        type: 'MEDICAL',
        location_lat: 17.35,
        location_lng: 78.46,
        location_name: 'Dilsukhnagar',
        description: 'Medical emergency response needed',
        severity: 'HIGH',
        status: 'ASSIGNED',
        zone: 'South',
        reported_by: citizen1.id,
        assigned_to: volunteer3.id,
      },
    }),
    prisma.incident.create({
      data: {
        type: 'OTHER',
        location_lat: 17.31,
        location_lng: 78.5,
        location_name: 'Miyapur',
        description: 'General emergency',
        severity: 'LOW',
        status: 'CLOSED',
        zone: 'North',
        reported_by: citizen2.id,
      },
    }),
  ]);

  console.log('✅ Incidents created');

  // Create resources
  const resources = await Promise.all([
    prisma.resource.create({
      data: {
        type: 'Medical Supplies',
        name: 'First Aid Kits',
        quantity: 50,
        location: 'Central Warehouse',
        zone: 'Central',
        status: 'AVAILABLE',
      },
    }),
    prisma.resource.create({
      data: {
        type: 'Food',
        name: 'Rice Bags',
        quantity: 200,
        location: 'North Warehouse',
        zone: 'North',
        status: 'DEPLOYED',
        incident_id: incidents[7].id,
      },
    }),
    prisma.resource.create({
      data: {
        type: 'Shelter',
        name: 'Tents',
        quantity: 30,
        location: 'South Warehouse',
        zone: 'South',
        status: 'AVAILABLE',
      },
    }),
    prisma.resource.create({
      data: {
        type: 'Vehicles',
        name: 'Ambulances',
        quantity: 5,
        location: 'Central Garage',
        zone: 'Central',
        status: 'DEPLOYED',
        incident_id: incidents[2].id,
      },
    }),
    prisma.resource.create({
      data: {
        type: 'Water',
        name: 'Bottled Water (Liters)',
        quantity: 1000,
        location: 'North Warehouse',
        zone: 'North',
        status: 'AVAILABLE',
      },
    }),
    prisma.resource.create({
      data: {
        type: 'Equipment',
        name: 'Rescue Equipment',
        quantity: 10,
        location: 'Central Warehouse',
        zone: 'Central',
        status: 'DEPLOYED',
        incident_id: incidents[4].id,
      },
    }),
    prisma.resource.create({
      data: {
        type: 'Blankets',
        name: 'Thermal Blankets',
        quantity: 100,
        location: 'South Warehouse',
        zone: 'South',
        status: 'AVAILABLE',
      },
    }),
    prisma.resource.create({
      data: {
        type: 'Food',
        name: 'Biscuits and Energy Bars',
        quantity: 500,
        location: 'Central Warehouse',
        zone: 'Central',
        status: 'AVAILABLE',
      },
    }),
    prisma.resource.create({
      data: {
        type: 'Sanitation',
        name: 'Hand Sanitizers',
        quantity: 200,
        location: 'North Warehouse',
        zone: 'North',
        status: 'DEPLETED',
      },
    }),
    prisma.resource.create({
      data: {
        type: 'Medical Supplies',
        name: 'Oxygen Cylinders',
        quantity: 20,
        location: 'Central Warehouse',
        zone: 'Central',
        status: 'AVAILABLE',
      },
    }),
    prisma.resource.create({
      data: {
        type: 'Communication',
        name: 'Walkie Talkies',
        quantity: 25,
        location: 'Central Warehouse',
        zone: 'Central',
        status: 'AVAILABLE',
      },
    }),
    prisma.resource.create({
      data: {
        type: 'Clothing',
        name: 'Emergency Clothing Kits',
        quantity: 75,
        location: 'South Warehouse',
        zone: 'South',
        status: 'AVAILABLE',
      },
    }),
    prisma.resource.create({
      data: {
        type: 'Tools',
        name: 'Digging Equipment',
        quantity: 15,
        location: 'Central Garage',
        zone: 'Central',
        status: 'DAMAGED',
      },
    }),
    prisma.resource.create({
      data: {
        type: 'Shelter',
        name: 'Emergency Shelters',
        quantity: 20,
        location: 'North Warehouse',
        zone: 'North',
        status: 'AVAILABLE',
      },
    }),
    prisma.resource.create({
      data: {
        type: 'Medical Supplies',
        name: 'Pain Relievers and Antibiotics',
        quantity: 1000,
        location: 'South Warehouse',
        zone: 'South',
        status: 'AVAILABLE',
      },
    }),
  ]);

  console.log('✅ Resources created');

  // Create assignments
  const assignments = await Promise.all([
    prisma.assignment.create({
      data: {
        incident_id: incidents[0].id,
        volunteer_id: volunteer1.id,
        status: 'ON_SITE',
        accepted_at: new Date(Date.now() - 3600000),
      },
    }),
    prisma.assignment.create({
      data: {
        incident_id: incidents[1].id,
        volunteer_id: volunteer2.id,
        status: 'ACCEPTED',
        accepted_at: new Date(Date.now() - 1800000),
      },
    }),
    prisma.assignment.create({
      data: {
        incident_id: incidents[2].id,
        volunteer_id: volunteer4.id,
        status: 'RESOLVED',
        accepted_at: new Date(Date.now() - 7200000),
        resolved_at: new Date(Date.now() - 1800000),
        notes: 'Successfully coordinated medical response. All patients treated.',
      },
    }),
    prisma.assignment.create({
      data: {
        incident_id: incidents[4].id,
        volunteer_id: volunteer3.id,
        status: 'EN_ROUTE',
        accepted_at: new Date(Date.now() - 600000),
      },
    }),
    prisma.assignment.create({
      data: {
        incident_id: incidents[5].id,
        volunteer_id: volunteer5.id,
        status: 'ACCEPTED',
        accepted_at: new Date(Date.now() - 900000),
      },
    }),
  ]);

  console.log('✅ Assignments created');

  // Create messages
  await Promise.all([
    prisma.message.create({
      data: {
        content: 'Emergency in North zone, mobilizing resources',
        sender_id: tehsilOfficer1.id,
        receiver_id: admin.id,
        is_broadcast: false,
      },
    }),
    prisma.message.create({
      data: {
        content: 'All volunteers in South zone, report to shelter point',
        sender_id: tehsilOfficer2.id,
        is_broadcast: true,
        zone: 'South',
      },
    }),
    prisma.message.create({
      data: {
        content: 'Request for additional medical supplies at Abids',
        sender_id: ngoCoordinator1.id,
        receiver_id: admin.id,
        is_broadcast: false,
      },
    }),
  ]);

  console.log('✅ Messages created');

  console.log('🎉 Database seeded successfully!');
  console.log('\n📝 Test Credentials:');
  console.log('   Phone: +919876543210 (Admin)');
  console.log('   PIN: 1234');
  console.log('\n   Phone: +919876543215 (Volunteer)');
  console.log('   PIN: 1234');
}

main()
  .catch(e => {
    console.error(e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
