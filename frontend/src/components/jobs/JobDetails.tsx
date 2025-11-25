import React, { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import {
    Container,
    Grid,
    Paper,
    Typography,
    Box,
    Button,
    Chip,
    Divider,
    Dialog,
    DialogTitle,
    DialogContent,
    DialogActions,
    TextField,
    CircularProgress,
    List,
    ListItem,
    ListItemText,
    Alert,
} from '@mui/material';
import {
    LocationOn,
    Work,
    AttachMoney,
    Business,
    Timer,
    Description,
} from '@mui/icons-material';
import { jobApi, applicationApi, uploadApi } from '../../services/api';
import { Job } from '../../types';
import { useAuth } from '../../context/AuthContext';

const JobDetails: React.FC = () => {
    const { id } = useParams<{ id: string }>();
    const navigate = useNavigate();
    const { user } = useAuth();
    const [job, setJob] = useState<Job | null>(null);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState('');
    const [openApplyDialog, setOpenApplyDialog] = useState(false);
    const [applicationData, setApplicationData] = useState({
        coverLetter: '',
        resume: null as File | null,
    });
    const [applying, setApplying] = useState(false);

    useEffect(() => {
        const fetchJobDetails = async () => {
            try {
                if (!id) return;
                const jobData = await jobApi.getJobById(id);
                setJob(jobData);
            } catch (err: any) {
                setError(err.message || 'Failed to fetch job details');
            } finally {
                setLoading(false);
            }
        };

        fetchJobDetails();
    }, [id]);

    const handleApply = async () => {
        if (!job || !user) return;

        try {
            setApplying(true);
            let resumeUrl = '';

            if (applicationData.resume) {
                const uploadResult = await uploadApi.uploadFile(applicationData.resume);
                resumeUrl = uploadResult.url;
            }

            await applicationApi.applyForJob(job._id, {
                coverLetter: applicationData.coverLetter,
                resume: resumeUrl,
            });

            setOpenApplyDialog(false);
            navigate('/applications');
        } catch (err: any) {
            setError(err.message || 'Failed to submit application');
        } finally {
            setApplying(false);
        }
    };

    if (loading) {
        return (
            <Box sx={{ display: 'flex', justifyContent: 'center', py: 4 }}>
                <CircularProgress />
            </Box>
        );
    }

    if (error || !job) {
        return (
            <Container maxWidth="lg" sx={{ py: 4 }}>
                <Alert severity="error">{error || 'Job not found'}</Alert>
            </Container>
        );
    }

    return (
        <Container maxWidth="lg" sx={{ py: 4 }}>
            <Grid container spacing={3}>
                <Grid item xs={12} md={8}>
                    <Paper sx={{ p: 3 }}>
                        <Box sx={{ mb: 3 }}>
                            <Typography variant="h4" gutterBottom>
                                {job.title}
                            </Typography>
                            <Typography variant="h6" color="textSecondary" gutterBottom>
                                {job.company}
                            </Typography>
                            <Box sx={{ display: 'flex', gap: 1, flexWrap: 'wrap', mb: 2 }}>
                                <Chip
                                    icon={<LocationOn />}
                                    label={job.location}
                                    variant="outlined"
                                />
                                <Chip
                                    icon={<Work />}
                                    label={job.type}
                                    variant="outlined"
                                />
                                <Chip
                                    icon={<AttachMoney />}
                                    label={`${job.salary.min} - ${job.salary.max} ${job.salary.currency}`}
                                    variant="outlined"
                                />
                                <Chip
                                    icon={<Timer />}
                                    label={`${job.experience.min}${job.experience.max ? '-' + job.experience.max : '+'} years`}
                                    variant="outlined"
                                />
                            </Box>
                        </Box>

                        <Divider sx={{ my: 3 }} />

                        <Box sx={{ mb: 3 }}>
                            <Typography variant="h6" gutterBottom>
                                Job Description
                            </Typography>
                            <Typography paragraph>
                                {job.description}
                            </Typography>
                        </Box>

                        <Box sx={{ mb: 3 }}>
                            <Typography variant="h6" gutterBottom>
                                Requirements
                            </Typography>
                            <List>
                                {job.requirements.map((req, index) => (
                                    <ListItem key={index}>
                                        <ListItemText primary={req} />
                                    </ListItem>
                                ))}
                            </List>
                        </Box>

                        {user?.role === 'jobseeker' && (
                            <Button
                                variant="contained"
                                size="large"
                                fullWidth
                                onClick={() => setOpenApplyDialog(true)}
                            >
                                Apply Now
                            </Button>
                        )}
                    </Paper>
                </Grid>

                <Grid item xs={12} md={4}>
                    <Paper sx={{ p: 3, mb: 3 }}>
                        <Typography variant="h6" gutterBottom>
                            Company Information
                        </Typography>
                        <Box sx={{ display: 'flex', alignItems: 'center', mb: 2 }}>
                            <Business sx={{ mr: 1 }} />
                            <Typography>{job.company}</Typography>
                        </Box>
                        <Typography variant="body2" color="textSecondary" paragraph>
                            Posted on: {new Date(job.createdAt).toLocaleDateString()}
                        </Typography>
                    </Paper>
                </Grid>
            </Grid>

            {/* Apply Dialog */}
            <Dialog
                open={openApplyDialog}
                onClose={() => setOpenApplyDialog(false)}
                maxWidth="sm"
                fullWidth
            >
                <DialogTitle>Apply for {job.title}</DialogTitle>
                <DialogContent>
                    <Box sx={{ pt: 1 }}>
                        <TextField
                            fullWidth
                            multiline
                            rows={4}
                            label="Cover Letter"
                            value={applicationData.coverLetter}
                            onChange={(e) =>
                                setApplicationData((prev) => ({
                                    ...prev,
                                    coverLetter: e.target.value,
                                }))
                            }
                            sx={{ mb: 2 }}
                        />
                        <input
                            accept="application/pdf"
                            style={{ display: 'none' }}
                            id="resume-file"
                            type="file"
                            onChange={(e) =>
                                setApplicationData((prev) => ({
                                    ...prev,
                                    resume: e.target.files ? e.target.files[0] : null,
                                }))
                            }
                        />
                        <label htmlFor="resume-file">
                            <Button variant="outlined" component="span" fullWidth>
                                Upload Resume (PDF)
                            </Button>
                        </label>
                        {applicationData.resume && (
                            <Typography variant="body2" sx={{ mt: 1 }}>
                                Selected file: {applicationData.resume.name}
                            </Typography>
                        )}
                    </Box>
                </DialogContent>
                <DialogActions>
                    <Button onClick={() => setOpenApplyDialog(false)}>Cancel</Button>
                    <Button
                        onClick={handleApply}
                        variant="contained"
                        disabled={applying || !applicationData.resume}
                    >
                        {applying ? 'Submitting...' : 'Submit Application'}
                    </Button>
                </DialogActions>
            </Dialog>
        </Container>
    );
};

export default JobDetails;