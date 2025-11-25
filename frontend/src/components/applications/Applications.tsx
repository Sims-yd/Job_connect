import React, { useState, useEffect } from 'react';
import {
    Container,
    Paper,
    Typography,
    Box,
    Grid,
    Chip,
    Button,
    Dialog,
    DialogTitle,
    DialogContent,
    DialogActions,
    TextField,
    CircularProgress,
    Alert,
    Card,
    CardContent,
    Tab,
    Tabs,
    Stack,
} from '@mui/material';
import { AdapterDateFns } from '@mui/x-date-pickers/AdapterDateFns';
import { LocalizationProvider, DateTimePicker } from '@mui/x-date-pickers';
import { applicationApi } from '../../services/api';
import { Application } from '../../types';
import { useAuth } from '../../context/AuthContext';

const statusColors: Record<string, 'default' | 'primary' | 'secondary' | 'error' | 'success'> = {
    pending: 'default',
    reviewed: 'primary',
    shortlisted: 'secondary',
    rejected: 'error',
    accepted: 'success',
};

const Applications: React.FC = () => {
    const { user } = useAuth();
    const [applications, setApplications] = useState<Application[]>([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState('');
    const [selectedApplication, setSelectedApplication] = useState<Application | null>(null);
    const [openInterviewDialog, setOpenInterviewDialog] = useState(false);
    const [interviewDate, setInterviewDate] = useState<Date | null>(new Date());
    const [tabValue, setTabValue] = useState(0);

    useEffect(() => {
        fetchApplications();
    }, []);

    const fetchApplications = async () => {
        try {
            setLoading(true);
            const data = await applicationApi.getApplications();
            setApplications(data);
        } catch (err: any) {
            setError(err.message || 'Failed to fetch applications');
        } finally {
            setLoading(false);
        }
    };

    const handleStatusChange = async (application: Application, newStatus: Application['status']) => {
        try {
            await applicationApi.updateApplicationStatus(application._id, newStatus);
            fetchApplications();
        } catch (err: any) {
            setError(err.message || 'Failed to update application status');
        }
    };

    const handleScheduleInterview = async () => {
        if (!selectedApplication || !interviewDate) return;

        try {
            await applicationApi.scheduleInterview(selectedApplication._id, interviewDate);
            setOpenInterviewDialog(false);
            fetchApplications();
        } catch (err: any) {
            setError(err.message || 'Failed to schedule interview');
        }
    };

    const filterApplications = (status?: Application['status']) => {
        if (!status) return applications;
        return applications.filter(app => app.status === status);
    };

    if (loading) {
        return (
            <Box sx={{ display: 'flex', justifyContent: 'center', py: 4 }}>
                <CircularProgress />
            </Box>
        );
    }

    return (
        <Container maxWidth="lg" sx={{ py: 4 }}>
            {error && (
                <Alert severity="error" sx={{ mb: 3 }}>
                    {error}
                </Alert>
            )}

            <Paper sx={{ mb: 3 }}>
                <Tabs
                    value={tabValue}
                    onChange={(_, newValue) => setTabValue(newValue)}
                    variant="scrollable"
                    scrollButtons="auto"
                >
                    <Tab label="All Applications" />
                    <Tab label="Pending" />
                    <Tab label="Reviewed" />
                    <Tab label="Shortlisted" />
                    <Tab label="Accepted" />
                    <Tab label="Rejected" />
                </Tabs>
            </Paper>

            <Grid container spacing={3}>
                {filterApplications(
                    tabValue === 0
                        ? undefined
                        : ['pending', 'reviewed', 'shortlisted', 'accepted', 'rejected'][
                              tabValue - 1
                          ] as Application['status']
                ).map((application) => (
                    <Grid item xs={12} key={application._id}>
                        <Card>
                            <CardContent>
                                <Grid container spacing={2}>
                                    <Grid item xs={12} md={8}>
                                        <Typography variant="h6" gutterBottom>
                                            {application.job.title}
                                        </Typography>
                                        <Typography color="textSecondary" gutterBottom>
                                            {user?.role === 'employer'
                                                ? `Applicant: ${application.applicant.name}`
                                                : `Company: ${application.job.company}`}
                                        </Typography>
                                        <Stack direction="row" spacing={1} sx={{ mb: 2 }}>
                                            <Chip
                                                label={application.status}
                                                color={statusColors[application.status]}
                                            />
                                            {application.interview && (
                                                <Chip
                                                    label={`Interview: ${new Date(
                                                        application.interview.scheduledDate
                                                    ).toLocaleString()}`}
                                                    color="info"
                                                />
                                            )}
                                        </Stack>
                                        {application.coverLetter && (
                                            <Typography variant="body2">
                                                Cover Letter: {application.coverLetter}
                                            </Typography>
                                        )}
                                    </Grid>
                                    <Grid
                                        item
                                        xs={12}
                                        md={4}
                                        sx={{
                                            display: 'flex',
                                            flexDirection: 'column',
                                            gap: 1,
                                            justifyContent: 'center',
                                            alignItems: { xs: 'flex-start', md: 'flex-end' },
                                        }}
                                    >
                                        {user?.role === 'employer' && (
                                            <>
                                                <Button
                                                    variant="outlined"
                                                    onClick={() => {
                                                        setSelectedApplication(application);
                                                        setOpenInterviewDialog(true);
                                                    }}
                                                    disabled={
                                                        application.status === 'rejected' ||
                                                        application.status === 'accepted'
                                                    }
                                                >
                                                    Schedule Interview
                                                </Button>
                                                <Box sx={{ display: 'flex', gap: 1 }}>
                                                    <Button
                                                        size="small"
                                                        color="success"
                                                        variant={
                                                            application.status === 'accepted'
                                                                ? 'contained'
                                                                : 'outlined'
                                                        }
                                                        onClick={() =>
                                                            handleStatusChange(
                                                                application,
                                                                'accepted'
                                                            )
                                                        }
                                                    >
                                                        Accept
                                                    </Button>
                                                    <Button
                                                        size="small"
                                                        color="error"
                                                        variant={
                                                            application.status === 'rejected'
                                                                ? 'contained'
                                                                : 'outlined'
                                                        }
                                                        onClick={() =>
                                                            handleStatusChange(
                                                                application,
                                                                'rejected'
                                                            )
                                                        }
                                                    >
                                                        Reject
                                                    </Button>
                                                </Box>
                                            </>
                                        )}
                                        <Button
                                            variant="text"
                                            href={application.resume}
                                            target="_blank"
                                            rel="noopener noreferrer"
                                        >
                                            View Resume
                                        </Button>
                                    </Grid>
                                </Grid>
                            </CardContent>
                        </Card>
                    </Grid>
                ))}
            </Grid>

            <Dialog
                open={openInterviewDialog}
                onClose={() => setOpenInterviewDialog(false)}
            >
                <DialogTitle>Schedule Interview</DialogTitle>
                <DialogContent>
                    <Box sx={{ pt: 2 }}>
                        <LocalizationProvider dateAdapter={AdapterDateFns}>
                            <DateTimePicker
                                label="Interview Date & Time"
                                value={interviewDate}
                                onChange={(newValue) => setInterviewDate(newValue)}
                            />
                        </LocalizationProvider>
                    </Box>
                </DialogContent>
                <DialogActions>
                    <Button onClick={() => setOpenInterviewDialog(false)}>Cancel</Button>
                    <Button onClick={handleScheduleInterview} variant="contained">
                        Schedule
                    </Button>
                </DialogActions>
            </Dialog>
        </Container>
    );
};

export default Applications;