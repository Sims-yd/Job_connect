import mongoose from 'mongoose';

export interface IApplication extends mongoose.Document {
    job: mongoose.Types.ObjectId;
    applicant: mongoose.Types.ObjectId;
    status: 'pending' | 'reviewed' | 'shortlisted' | 'rejected' | 'accepted';
    resume: string;
    coverLetter?: string;
    interview?: {
        scheduledDate?: Date;
        status: 'scheduled' | 'completed' | 'cancelled';
        notes?: string;
    };
}

const applicationSchema = new mongoose.Schema({
    job: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'Job',
        required: true
    },
    applicant: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'User',
        required: true
    },
    status: {
        type: String,
        enum: ['pending', 'reviewed', 'shortlisted', 'rejected', 'accepted'],
        default: 'pending'
    },
    resume: {
        type: String,
        required: true
    },
    coverLetter: String,
    interview: {
        scheduledDate: Date,
        status: {
            type: String,
            enum: ['scheduled', 'completed', 'cancelled']
        },
        notes: String
    }
}, {
    timestamps: true
});

// Ensure one user can only apply once to a job
applicationSchema.index({ job: 1, applicant: 1 }, { unique: true });

export default mongoose.model<IApplication>('Application', applicationSchema);