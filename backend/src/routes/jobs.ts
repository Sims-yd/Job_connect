import express from 'express';
import { Request, Response } from 'express';
import Job from '../models/Job';
import { protect, authorize } from '../middleware/auth';

const router = express.Router();

// @route   POST /api/jobs
// @desc    Create a new job
router.post('/', protect, authorize('employer', 'admin'), async (req: Request, res: Response) => {
    try {
        const job = await Job.create({
            ...req.body,
            employer: req.user._id
        });
        res.status(201).json(job);
    } catch (error: any) {
        res.status(500).json({ message: error.message });
    }
});

// @route   GET /api/jobs
// @desc    Get all jobs with filters
router.get('/', async (req: Request, res: Response) => {
    try {
        const { search, location, type, experience, salary } = req.query;
        const queryObject: any = {};

        // Search in title, description, and company
        if (search) {
            queryObject.$text = { $search: search as string };
        }

        if (location) {
            queryObject.location = { $regex: location, $options: 'i' };
        }

        if (type) {
            queryObject.type = type;
        }

        if (experience) {
            const [min, max] = (experience as string).split('-').map(Number);
            queryObject['experience.min'] = { $gte: min };
            if (max) {
                queryObject['experience.max'] = { $lte: max };
            }
        }

        if (salary) {
            const [min, max] = (salary as string).split('-').map(Number);
            queryObject['salary.min'] = { $gte: min };
            if (max) {
                queryObject['salary.max'] = { $lte: max };
            }
        }

        const jobs = await Job.find(queryObject)
            .populate('employer', 'name company')
            .sort('-createdAt');

        res.json(jobs);
    } catch (error: any) {
        res.status(500).json({ message: error.message });
    }
});

// @route   GET /api/jobs/:id
// @desc    Get job by ID
router.get('/:id', async (req: Request, res: Response) => {
    try {
        const job = await Job.findById(req.params.id)
            .populate('employer', 'name company')
            .populate('applications');

        if (!job) {
            return res.status(404).json({ message: 'Job not found' });
        }

        res.json(job);
    } catch (error: any) {
        res.status(500).json({ message: error.message });
    }
});

// @route   PUT /api/jobs/:id
// @desc    Update job
router.put('/:id', protect, authorize('employer', 'admin'), async (req: Request, res: Response) => {
    try {
        const job = await Job.findById(req.params.id);

        if (!job) {
            return res.status(404).json({ message: 'Job not found' });
        }

        // Check if user is the employer
        if (job.employer.toString() !== req.user._id.toString() && req.user.role !== 'admin') {
            return res.status(403).json({ message: 'Not authorized to update this job' });
        }

        const updatedJob = await Job.findByIdAndUpdate(
            req.params.id,
            req.body,
            { new: true }
        );

        res.json(updatedJob);
    } catch (error: any) {
        res.status(500).json({ message: error.message });
    }
});

// @route   DELETE /api/jobs/:id
// @desc    Delete job
router.delete('/:id', protect, authorize('employer', 'admin'), async (req: Request, res: Response) => {
    try {
        const job = await Job.findById(req.params.id);

        if (!job) {
            return res.status(404).json({ message: 'Job not found' });
        }

        if (job.employer.toString() !== req.user._id.toString() && req.user.role !== 'admin') {
            return res.status(403).json({ message: 'Not authorized to delete this job' });
        }

        await job.remove();
        res.json({ message: 'Job removed' });
    } catch (error: any) {
        res.status(500).json({ message: error.message });
    }
});

export default router;