import express from 'express';
import { Request, Response } from 'express';
import Application from '../models/Application';
import Job from '../models/Job';
import { protect, authorize } from '../middleware/auth';

const router = express.Router();

// @route   POST /api/applications
// @desc    Submit a job application
router.post('/', protect, authorize('jobseeker'), async (req: Request, res: Response) => {
    try {
        const { jobId, resume, coverLetter } = req.body;

        // Check if job exists
        const job = await Job.findById(jobId);
        if (!job) {
            return res.status(404).json({ message: 'Job not found' });
        }

        // Check if user has already applied
        const existingApplication = await Application.findOne({
            job: jobId,
            applicant: req.user._id
        });

        if (existingApplication) {
            return res.status(400).json({ message: 'You have already applied for this job' });
        }

        const application = await Application.create({
            job: jobId,
            applicant: req.user._id,
            resume,
            coverLetter
        });

        // Add application to job's applications array
        job.applications.push(application._id);
        await job.save();

        res.status(201).json(application);
    } catch (error: any) {
        res.status(500).json({ message: error.message });
    }
});

// @route   GET /api/applications
// @desc    Get all applications (for employer: their job applications, for jobseeker: their applications)
router.get('/', protect, async (req: Request, res: Response) => {
    try {
        let applications;
        
        if (req.user.role === 'employer') {
            // Get all jobs posted by the employer
            const jobs = await Job.find({ employer: req.user._id });
            const jobIds = jobs.map(job => job._id);
            
            // Get all applications for these jobs
            applications = await Application.find({ job: { $in: jobIds } })
                .populate('job')
                .populate('applicant', '-password');
        } else {
            // Get all applications made by the jobseeker
            applications = await Application.find({ applicant: req.user._id })
                .populate('job')
                .populate('applicant', '-password');
        }

        res.json(applications);
    } catch (error: any) {
        res.status(500).json({ message: error.message });
    }
});

// @route   PUT /api/applications/:id
// @desc    Update application status (employer only)
router.put('/:id', protect, authorize('employer', 'admin'), async (req: Request, res: Response) => {
    try {
        const application = await Application.findById(req.params.id);

        if (!application) {
            return res.status(404).json({ message: 'Application not found' });
        }

        // Verify employer owns the job
        const job = await Job.findById(application.job);
        if (!job || (job.employer.toString() !== req.user._id.toString() && req.user.role !== 'admin')) {
            return res.status(403).json({ message: 'Not authorized to update this application' });
        }

        const updatedApplication = await Application.findByIdAndUpdate(
            req.params.id,
            req.body,
            { new: true }
        ).populate('job').populate('applicant', '-password');

        res.json(updatedApplication);
    } catch (error: any) {
        res.status(500).json({ message: error.message });
    }
});

// @route   PUT /api/applications/:id/schedule-interview
// @desc    Schedule an interview for an application
router.put('/:id/schedule-interview', protect, authorize('employer', 'admin'), async (req: Request, res: Response) => {
    try {
        const { scheduledDate } = req.body;
        const application = await Application.findById(req.params.id);

        if (!application) {
            return res.status(404).json({ message: 'Application not found' });
        }

        // Verify employer owns the job
        const job = await Job.findById(application.job);
        if (!job || (job.employer.toString() !== req.user._id.toString() && req.user.role !== 'admin')) {
            return res.status(403).json({ message: 'Not authorized to schedule interview' });
        }

        application.interview = {
            scheduledDate: new Date(scheduledDate),
            status: 'scheduled'
        };
        application.status = 'shortlisted';

        await application.save();

        // Here you would typically send a notification to the applicant
        // using the WebSocket connection

        res.json(application);
    } catch (error: any) {
        res.status(500).json({ message: error.message });
    }
});

export default router;