import { PrismaClient, Role } from '@prisma/client';
import bcrypt from 'bcryptjs';

const prisma = new PrismaClient();

async function main() {
  // Create Admin
  const adminPin = await bcrypt.hash('1234', 10);
  const admin = await prisma.user.upsert({
    where: { employeeId: 'ADMIN01' },
    update: {},
    create: {
      employeeId: 'ADMIN01',
      pin: adminPin,
      name: 'System Admin',
      role: Role.ADMIN,
    },
  });

  // Create TL
  const tlPin = await bcrypt.hash('1111', 10);
  const tl = await prisma.user.upsert({
    where: { employeeId: 'TL01' },
    update: {},
    create: {
      employeeId: 'TL01',
      pin: tlPin,
      name: 'Team Leader 1',
      role: Role.TEAM_LEADER,
    },
  });

  // Create Employee
  const empPin = await bcrypt.hash('0000', 10);
  const employee = await prisma.user.upsert({
    where: { employeeId: 'EMP01' },
    update: {},
    create: {
      employeeId: 'EMP01',
      pin: empPin,
      name: 'Employee 1',
      role: Role.EMPLOYEE,
    },
  });

  // Create Team
  const team = await prisma.team.upsert({
    where: { leaderId: tl.id },
    update: {
      members: {
        connect: [{ id: employee.id }],
      },
    },
    create: {
      name: 'Team Kripa 1',
      leaderId: tl.id,
      members: {
        connect: [{ id: employee.id }],
      },
    },
  });

  // Create Geofence
  const geofence = await prisma.geofence.create({
    data: {
      name: 'Kripa Main Office',
      latitude: 12.9716, // Sample Bangalore lat
      longitude: 77.5946, // Sample Bangalore lng
      radius: 100, // 100 meters
    },
  });

  console.log('Seed data created successfully');
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
