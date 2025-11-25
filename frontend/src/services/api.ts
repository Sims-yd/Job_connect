import { Job, Application } from '../types';

const API_URL = 'http://localhost:5000/api';

const getAuthHeaders = () => {
    const user = localStorage.getItem('user');
    const token = user ? JSON.parse(user).token : null;
    return {
        'Content-Type': 'application/json',
        ...(token && { Authorization: `Bearer ${token}` }),
    };
};

// Helper function for handling responses
const handleResponse = async (response: Response) => {
    if (!response.ok) {
        const errorData = await response.json().catch(() => null);
        throw new Error(errorData?.message || `HTTP error! status: ${response.status}`);
    }
    return response.json();
};

// Job APIs
export const jobApi = {
    getJobs: async (filters?: Record<string, string>) => {
        const queryString = filters ? `?${new URLSearchParams(filters)}` : '';
        const response = await fetch(`${API_URL}/jobs${queryString}`, {
            headers: getAuthHeaders(),
        });
        return handleResponse(response);
    },

    getJobById: async (id: string) => {
        const response = await fetch(`${API_URL}/jobs/${id}`, {
            headers: getAuthHeaders(),
        });
        return handleResponse(response);
    },

    createJob: async (jobData: Partial<Job>) => {
        const response = await fetch(`${API_URL}/jobs`, {
            method: 'POST',
            headers: getAuthHeaders(),
            body: JSON.stringify(jobData),
        });
        return handleResponse(response);
    },

    updateJob: async (id: string, jobData: Partial<Job>) => {
        const response = await fetch(`${API_URL}/jobs/${id}`, {
            method: 'PUT',
            headers: getAuthHeaders(),
            body: JSON.stringify(jobData),
        });
        return handleResponse(response);
    },

    deleteJob: async (id: string) => {
        const response = await fetch(`${API_URL}/jobs/${id}`, {
            method: 'DELETE',
            headers: getAuthHeaders(),
        });
        return handleResponse(response);
    },
};

// Application APIs
export const applicationApi = {
    getApplications: async () => {
        const response = await fetch(`${API_URL}/applications`, {
            headers: getAuthHeaders(),
        });
        return handleResponse(response);
    },

    applyForJob: async (jobId: string, applicationData: Partial<Application>) => {
        const response = await fetch(`${API_URL}/applications`, {
            method: 'POST',
            headers: getAuthHeaders(),
            body: JSON.stringify({ jobId, ...applicationData }),
        });
        return handleResponse(response);
    },

    updateApplicationStatus: async (id: string, status: Application['status']) => {
        const response = await fetch(`${API_URL}/applications/${id}`, {
            method: 'PUT',
            headers: getAuthHeaders(),
            body: JSON.stringify({ status }),
        });
        return handleResponse(response);
    },

    scheduleInterview: async (id: string, scheduledDate: Date) => {
        const response = await fetch(`${API_URL}/applications/${id}/schedule-interview`, {
            method: 'PUT',
            headers: getAuthHeaders(),
            body: JSON.stringify({ scheduledDate }),
        });
        return handleResponse(response);
    },
};

// File Upload API
export const uploadApi = {
    uploadFile: async (file: File) => {
        const formData = new FormData();
        formData.append('file', file);
        
        const response = await fetch(`${API_URL}/upload`, {
            method: 'POST',
            headers: {
                Authorization: getAuthHeaders().Authorization,
            },
            body: formData,
        });
        return handleResponse(response);
    },
};