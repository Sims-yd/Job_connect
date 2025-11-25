import React, { useState, useEffect } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import {
    Container,
    Grid,
    Card,
    CardContent,
    Typography,
    Button,
    Box,
    TextField,
    MenuItem,
    Slider,
    Paper,
    Chip,
    InputAdornment,
    CircularProgress,
} from '@mui/material';
import { LocationOn, Work, Search as SearchIcon, AttachMoney } from '@mui/icons-material';
import { jobApi } from '../../services/api';
import { Job } from '../../types';
import { useAuth } from '../../context/AuthContext';

const jobTypes = ['full-time', 'part-time', 'contract', 'internship'];

const JobList: React.FC = () => {
    const location = useLocation();
    const navigate = useNavigate();
    const { user } = useAuth();
    const [jobs, setJobs] = useState<Job[]>([]);
    const [loading, setLoading] = useState(true);
    const [filters, setFilters] = useState({
        search: '',
        location: '',
        type: '',
        experience: [0, 10],
        salary: [0, 200000],
    });

    // Parse query parameters on mount
    useEffect(() => {
        const params = new URLSearchParams(location.search);
        setFilters(prev => ({
            ...prev,
            search: params.get('search') || '',
            location: params.get('location') || '',
            type: params.get('type') || '',
        }));
    }, [location.search]);

    // Fetch jobs when filters change
    useEffect(() => {
        const fetchJobs = async () => {
            setLoading(true);
            try {
                const queryParams: Record<string, string> = {};
                if (filters.search) queryParams.search = filters.search;
                if (filters.location) queryParams.location = filters.location;
                if (filters.type) queryParams.type = filters.type;
                if (filters.experience[0] > 0 || filters.experience[1] < 10) {
                    queryParams.experience = `${filters.experience[0]}-${filters.experience[1]}`;
                }
                if (filters.salary[0] > 0 || filters.salary[1] < 200000) {
                    queryParams.salary = `${filters.salary[0]}-${filters.salary[1]}`;
                }

                const jobsData = await jobApi.getJobs(queryParams);
                setJobs(jobsData);
            } catch (error) {
                console.error('Error fetching jobs:', error);
            } finally {
                setLoading(false);
            }
        };

        fetchJobs();
    }, [filters]);

    const handleFilterChange = (field: string, value: any) => {
        setFilters(prev => ({ ...prev, [field]: value }));
    };

    return (
        <Container maxWidth="lg" sx={{ py: 4 }}>
            <Grid container spacing={3}>
                {/* Filters Section */}
                <Grid item xs={12} md={3}>
                    <Paper sx={{ p: 2 }}>
                        <Typography variant="h6" gutterBottom>
                            Filters
                        </Typography>

                        <Box sx={{ mb: 3 }}>
                            <TextField
                                fullWidth
                                label="Search"
                                value={filters.search}
                                onChange={(e) => handleFilterChange('search', e.target.value)}
                                InputProps={{
                                    startAdornment: (
                                        <InputAdornment position="start">
                                            <SearchIcon />
                                        </InputAdornment>
                                    ),
                                }}
                            />
                        </Box>

                        <Box sx={{ mb: 3 }}>
                            <TextField
                                fullWidth
                                label="Location"
                                value={filters.location}
                                onChange={(e) => handleFilterChange('location', e.target.value)}
                                InputProps={{
                                    startAdornment: (
                                        <InputAdornment position="start">
                                            <LocationOn />
                                        </InputAdornment>
                                    ),
                                }}
                            />
                        </Box>

                        <Box sx={{ mb: 3 }}>
                            <TextField
                                select
                                fullWidth
                                label="Job Type"
                                value={filters.type}
                                onChange={(e) => handleFilterChange('type', e.target.value)}
                            >
                                <MenuItem value="">All Types</MenuItem>
                                {jobTypes.map((type) => (
                                    <MenuItem key={type} value={type}>
                                        {type.charAt(0).toUpperCase() + type.slice(1)}
                                    </MenuItem>
                                ))}
                            </TextField>
                        </Box>

                        <Box sx={{ mb: 3 }}>
                            <Typography gutterBottom>Experience (years)</Typography>
                            <Slider
                                value={filters.experience}
                                onChange={(_, value) => handleFilterChange('experience', value)}
                                valueLabelDisplay="auto"
                                min={0}
                                max={10}
                            />
                        </Box>

                        <Box sx={{ mb: 3 }}>
                            <Typography gutterBottom>Salary Range ($)</Typography>
                            <Slider
                                value={filters.salary}
                                onChange={(_, value) => handleFilterChange('salary', value)}
                                valueLabelDisplay="auto"
                                min={0}
                                max={200000}
                                step={10000}
                            />
                        </Box>
                    </Paper>
                </Grid>

                {/* Jobs List Section */}
                <Grid item xs={12} md={9}>
                    {loading ? (
                        <Box sx={{ display: 'flex', justifyContent: 'center', py: 4 }}>
                            <CircularProgress />
                        </Box>
                    ) : (
                        <>
                            <Box sx={{ mb: 3, display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                                <Typography variant="h5">
                                    {jobs.length} Jobs Found
                                </Typography>
                                {user?.role === 'employer' && (
                                    <Button
                                        variant="contained"
                                        onClick={() => navigate('/jobs/create')}
                                    >
                                        Post a Job
                                    </Button>
                                )}
                            </Box>

                            <Grid container spacing={2}>
                                {jobs.map((job) => (
                                    <Grid item xs={12} key={job._id}>
                                        <Card>
                                            <CardContent>
                                                <Grid container spacing={2}>
                                                    <Grid item xs={12} sm={8}>
                                                        <Typography variant="h6" gutterBottom>
                                                            {job.title}
                                                        </Typography>
                                                        <Typography color="textSecondary" gutterBottom>
                                                            {job.company}
                                                        </Typography>
                                                        <Box sx={{ display: 'flex', gap: 1, mb: 2 }}>
                                                            <Chip
                                                                icon={<LocationOn />}
                                                                label={job.location}
                                                                size="small"
                                                            />
                                                            <Chip
                                                                icon={<Work />}
                                                                label={job.type}
                                                                size="small"
                                                            />
                                                            <Chip
                                                                icon={<AttachMoney />}
                                                                label={`${job.salary.min} - ${job.salary.max}`}
                                                                size="small"
                                                            />
                                                        </Box>
                                                        <Typography
                                                            variant="body2"
                                                            color="textSecondary"
                                                            sx={{
                                                                display: '-webkit-box',
                                                                overflow: 'hidden',
                                                                WebkitBoxOrient: 'vertical',
                                                                WebkitLineClamp: 2,
                                                            }}
                                                        >
                                                            {job.description}
                                                        </Typography>
                                                    </Grid>
                                                    <Grid
                                                        item
                                                        xs={12}
                                                        sm={4}
                                                        sx={{
                                                            display: 'flex',
                                                            flexDirection: 'column',
                                                            justifyContent: 'center',
                                                            alignItems: { xs: 'flex-start', sm: 'flex-end' },
                                                            gap: 1,
                                                        }}
                                                    >
                                                        <Button
                                                            variant="outlined"
                                                            onClick={() => navigate(`/jobs/${job._id}`)}
                                                        >
                                                            View Details
                                                        </Button>
                                                        {user?.role === 'jobseeker' && (
                                                            <Button
                                                                variant="contained"
                                                                onClick={() => navigate(`/jobs/${job._id}`)}
                                                            >
                                                                Apply Now
                                                            </Button>
                                                        )}
                                                    </Grid>
                                                </Grid>
                                            </CardContent>
                                        </Card>
                                    </Grid>
                                ))}
                            </Grid>
                        </>
                    )}
                </Grid>
            </Grid>
        </Container>
    );
};

export default JobList;