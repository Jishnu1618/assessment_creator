import { Router, Request, Response } from 'express';
import UserProfile from '../models/UserProfile.js';

const router = Router();

const DEFAULT_PROFILE = {
  name: 'John Doe',
  email: 'john.doe@dps.edu.in',
  role: 'Senior Teacher',
  avatar: '/avatar-monkey-large.jpg',
  department: 'Science & Mathematics',
  bio: 'Passionate STEM educator focused on interactive assessments.',
};

// GET current profile (seeds default if none exists)
router.get('/', async (_req: Request, res: Response) => {
  try {
    let profile = await UserProfile.findOne().sort({ createdAt: -1 });
    if (!profile) {
      profile = await UserProfile.create(DEFAULT_PROFILE);
    }
    res.json(profile);
  } catch (error: any) {
    console.error('Error fetching profile:', error);
    res.status(500).json({ message: 'Internal Server Error', error: error.message });
  }
});

// POST create or initialize a new profile
router.post('/', async (req: Request, res: Response) => {
  try {
    const { name, email, role, avatar, department, bio, schoolId } = req.body;
    if (!name || !email) {
      return res.status(400).json({ message: 'Name and email are required.' });
    }

    const newProfile = new UserProfile({
      name: name.trim(),
      email: email.trim(),
      role: role || 'Senior Teacher',
      avatar: avatar || '/avatar-monkey-large.jpg',
      department: department || 'General Studies',
      bio: bio || '',
      schoolId,
    });

    const saved = await newProfile.save();
    res.status(201).json(saved);
  } catch (error: any) {
    console.error('Error creating profile:', error);
    res.status(500).json({ message: 'Failed to create profile', error: error.message });
  }
});

// PUT update profile
router.put('/', async (req: Request, res: Response) => {
  try {
    const updates = req.body;
    let profile = await UserProfile.findOne().sort({ createdAt: -1 });

    if (!profile) {
      profile = await UserProfile.create({ ...DEFAULT_PROFILE, ...updates });
    } else {
      if (updates.name) profile.name = updates.name.trim();
      if (updates.email) profile.email = updates.email.trim();
      if (updates.role) profile.role = updates.role;
      if (updates.avatar) profile.avatar = updates.avatar;
      if (updates.department !== undefined) profile.department = updates.department.trim();
      if (updates.bio !== undefined) profile.bio = updates.bio.trim();
      if (updates.schoolId !== undefined) profile.schoolId = updates.schoolId;
      await profile.save();
    }

    res.json(profile);
  } catch (error: any) {
    console.error('Error updating profile:', error);
    res.status(500).json({ message: 'Failed to update profile', error: error.message });
  }
});

export default router;
