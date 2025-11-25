export interface User {
    _id: string;
    name: string;
    email: string;
    role: 'jobseeker' | 'employer' | 'admin';
    company?: string;
    resume?: string;
    skills?: string[];
    experience?: number;
    token?: string;
}

export interface Job {
    _id: string;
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
    employer: User;
    applications: Application[];
    createdAt: string;
    updatedAt: string;
}

export interface Application {
    _id: string;
    job: Job;
    applicant: User;
    status: 'pending' | 'reviewed' | 'shortlisted' | 'rejected' | 'accepted';
    resume: string;
    coverLetter?: string;
    interview?: {
        scheduledDate: Date;
        status: 'scheduled' | 'completed' | 'cancelled';
        notes?: string;
    };
    createdAt: string;
    updatedAt: string;
}