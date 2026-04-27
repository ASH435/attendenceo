import { Request, Response } from 'express';
import prisma from '../lib/prisma';

export const createGeofence = async (req: Request, res: Response) => {
  try {
    const { name, latitude, longitude, radius } = req.body;

    const geofence = await prisma.geofence.create({
      data: {
        name,
        latitude,
        longitude,
        radius,
      },
    });

    res.status(201).json(geofence);
  } catch (error) {
    console.error('Create geofence error:', error);
    res.status(500).json({ message: 'Internal server error' });
  }
};

export const getGeofences = async (req: Request, res: Response) => {
  try {
    const geofences = await prisma.geofence.findMany();
    res.json(geofences);
  } catch (error) {
    console.error('Get geofences error:', error);
    res.status(500).json({ message: 'Internal server error' });
  }
};

export const updateGeofence = async (req: Request, res: Response) => {
  try {
    const { id } = req.params;
    const { name, latitude, longitude, radius, active } = req.body;

    const geofence = await prisma.geofence.update({
      where: { id },
      data: {
        name,
        latitude,
        longitude,
        radius,
        active,
      },
    });

    res.json(geofence);
  } catch (error) {
    console.error('Update geofence error:', error);
    res.status(500).json({ message: 'Internal server error' });
  }
};

export const deleteGeofence = async (req: Request, res: Response) => {
  try {
    const { id } = req.params;

    await prisma.geofence.delete({
      where: { id },
    });

    res.status(204).send();
  } catch (error) {
    console.error('Delete geofence error:', error);
    res.status(500).json({ message: 'Internal server error' });
  }
};
