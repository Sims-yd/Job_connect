import mongoose from 'mongoose';

export interface IJob extends mongoose.Document {
    title: string;
    company: string;
    location: string;
    description: string;
    requirements: string[];
    type: 'full-time' | 'part-time' | 'contract' | 'internship';
    experience: {
        min: number;
        max?: number;
    };
    salary: {
        min: number;
        max?: number;
        currency: string;
    };
    employer: mongoose.Types.ObjectId;
    applications: mongoose.Types.ObjectId[];
    createdAt: Date;
    updatedAt: Date;
}

const jobSchema = new mongoose.Schema({
    title: {
        type: String,
        required: true
    },
    company: {
        type: String,
        required: true
    },
    location: {
        type: String,
        required: true
    },
    description: {
        type: String,
        required: true
    },
    requirements: [{
        type: String
    }],
    type: {
        type: String,
        required: true,
        enum: ['full-time', 'part-time', 'contract', 'internship']
    },
    experience: {
        min: {
            type: Number,
            required: true
        },
        max: Number
    },
    salary: {
        min: {
            type: Number,
            required: true
        },
        max: Number,
        currency: {
            type: String,
            default: 'USD'
        }
    },
    employer: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'User',
        required: true
    },
    applications: [{
        type: mongoose.Schema.Types.ObjectId,
        ref: 'Application'
    }]
}, {
    timestamps: true
});

// Create text index for search functionality
jobSchema.index({
    title: 'text',
    description: 'text',
    company: 'text',
    location: 'text'
});

export default mongoose.model<IJob>('Job', jobSchema);