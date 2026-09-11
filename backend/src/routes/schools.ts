import { Router, Request, Response } from 'express';
import School from '../models/School.js';

const router = Router();

const DEFAULT_SCHOOLS = [
  {
    name: 'Delhi Public School',
    city: 'Bokaro Steel City',
    board: 'CBSE',
    tagline: 'Service Before Self',
    logo: '/delhi-public-school-logo-compact.png',
    isDefault: true,
  },
  {
    name: 'Delhi Public School',
    city: 'Ranchi',
    board: 'CBSE',
    tagline: 'Excellence in Learning',
    logo: '/delhi-public-school-logo-compact.png',
    isDefault: true,
  },
  {
    name: 'DAV Public School',
    city: 'Dhanbad',
    board: 'CBSE',
    tagline: 'Work is Worship',
    logo: '/delhi-public-school-logo-compact.png',
    isDefault: true,
  },
];

// GET all schools (seeds defaults if none exist)
router.get('/', async (_req: Request, res: Response) => {
  try {
    let schools = await School.find().sort({ createdAt: 1 });
    if (schools.length === 0) {
      await School.insertMany(DEFAULT_SCHOOLS);
      schools = await School.find().sort({ createdAt: 1 });
    }
    res.json(schools);
  } catch (error: any) {
    console.error('Error fetching schools:', error);
    res.status(500).json({ message: 'Internal Server Error', error: error.message });
  }
});

// POST create a new school
router.post('/', async (req: Request, res: Response) => {
  try {
    const { name, city, board, tagline, logo } = req.body;
    if (!name || !city) {
      return res.status(400).json({ message: 'School name and city are required.' });
    }

    const newSchool = new School({
      name: name.trim(),
      city: city.trim(),
      board: board ? board.trim() : 'CBSE',
      tagline: tagline ? tagline.trim() : 'Excellence in Education',
      logo: logo || '/delhi-public-school-logo-compact.png',
      isDefault: false,
    });

    const saved = await newSchool.save();
    res.status(201).json(saved);
  } catch (error: any) {
    console.error('Error creating school:', error);
    res.status(500).json({ message: 'Failed to create school', error: error.message });
  }
});

// PUT update a school
router.put('/:id', async (req: Request, res: Response) => {
  try {
    const id = Array.isArray(req.params.id) ? req.params.id[0] : req.params.id;
    const { name, city, board, tagline, logo } = req.body;

    const updated = await School.findByIdAndUpdate(
      id,
      {
        ...(name && { name: name.trim() }),
        ...(city && { city: city.trim() }),
        ...(board && { board: board.trim() }),
        ...(tagline !== undefined && { tagline: tagline.trim() }),
        ...(logo && { logo }),
      },
      { new: true }
    );

    if (!updated) {
      return res.status(404).json({ message: 'School not found.' });
    }

    res.json(updated);
  } catch (error: any) {
    console.error('Error updating school:', error);
    res.status(500).json({ message: 'Failed to update school', error: error.message });
  }
});

// DELETE a school
router.delete('/:id', async (req: Request, res: Response) => {
  try {
    const id = Array.isArray(req.params.id) ? req.params.id[0] : req.params.id;
    const deleted = await School.findByIdAndDelete(id);

    if (!deleted) {
      return res.status(404).json({ message: 'School not found.' });
    }

    res.json({ message: 'School deleted successfully', id });
  } catch (error: any) {
    console.error('Error deleting school:', error);
    res.status(500).json({ message: 'Failed to delete school', error: error.message });
  }
});

export default router;
