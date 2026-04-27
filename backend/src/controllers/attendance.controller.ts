import { Response } from 'express';
import { AuthRequest } from '../middleware/auth.middleware';
import prisma from '../lib/prisma';
import { calculateDistance } from '../lib/geo';

export const logAttendance = async (req: AuthRequest, res: Response) => {
  try {
    const { type, latitude, longitude, photoUrl } = req.body;
    const userId = req.user?.userId;

    if (!userId) {
      return res.status(401).json({ message: 'User not authenticated' });
    }

    // Get all active geofences
    const geofences = await prisma.geofence.findMany({
      where: { active: true },
    });

    // Check if the user is within any geofence
    let isVerified = false;
    for (const fence of geofences) {
      const distance = calculateDistance(
        latitude,
        longitude,
        fence.latitude,
        fence.longitude
      );
      if (distance <= fence.radius) {
        isVerified = true;
        break;
      }
    }

    const log = await prisma.attendanceLog.create({
      data: {
        userId,
        type,
        latitude,
        longitude,
        photoUrl,
        isVerified,
      },
    });

    res.status(201).json({
      message: `${type === 'CLOCK_IN' ? 'Clock-in' : 'Clock-out'} successful`,
      log,
    });
  } catch (error) {
    console.error('Attendance log error:', error);
    res.status(500).json({ message: 'Internal server error' });
  }
};

export const getMyAttendance = async (req: AuthRequest, res: Response) => {
  try {
    const userId = req.user?.userId;

    const logs = await prisma.attendanceLog.findMany({
      where: { userId },
      orderBy: { timestamp: 'desc' },
      take: 50,
    });

    res.json(logs);
  } catch (error) {
    console.error('Get attendance error:', error);
    res.status(500).json({ message: 'Internal server error' });
  }
};

export const getTeamAttendance = async (req: AuthRequest, res: Response) => {
  try {
    const leaderId = req.user?.userId;

    const team = await prisma.team.findUnique({
      where: { leaderId },
      include: { members: true },
    });

    if (!team) {
      return res.status(404).json({ message: 'No team found for this leader' });
    }

    const memberIds = team.members.map((m) => m.id);

    const logs = await prisma.attendanceLog.findMany({
      where: {
        userId: { in: memberIds },
      },
      include: {
        user: {
          select: {
            name: true,
            employeeId: true,
          },
        },
      },
      orderBy: { timestamp: 'desc' },
    });

    res.json(logs);
  } catch (error) {
    console.error('Team attendance error:', error);
    res.status(500).json({ message: 'Internal server error' });
  }
};
