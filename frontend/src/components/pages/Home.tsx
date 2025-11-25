import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import {
    Container,
    Typography,
    Box,
    Button,
    TextField,
    Grid,
    Card,
    CardContent,
    CardActions,
    Chip,
    InputAdornment,
    Paper,
} from '@mui/material';
import { Search as SearchIcon, LocationOn, Work } from '@mui/icons-material';
import { jobApi } from '../../services/api';
import { Job } from '../../types';
import { useAuth } from '../../context/AuthContext';

const Home: React.FC = () => {
    const navigate = useNavigate();
    const { user } = useAuth();
    const [featuredJobs, setFeaturedJobs] = useState<Job[]>([]);
    const [searchQuery, setSearchQuery] = useState('');
    const [location, setLocation] = useState('');

    useEffect(() => {
        const fetchFeaturedJobs = async () => {
            try {
                const jobs = await jobApi.getJobs();
                setFeaturedJobs(jobs.slice(0, 6)); // Show only 6 featured jobs
            } catch (error) {
                console.error('Error fetching featured jobs:', error);
            }
        };
        fetchFeaturedJobs();
    }, []);

    const handleSearch = () => {
        const queryParams = new URLSearchParams();
        if (searchQuery) queryParams.append('search', searchQuery);
        if (location) queryParams.append('location', location);
        navigate(`/jobs?${queryParams.toString()}`);
    };

    return (
        <Box sx={{ bgcolor: 'background.default', minHeight: '100vh' }}>
            {/* Hero Section */}
            <Box
                sx={{
                    bgcolor: 'primary.main',
                    color: 'white',
                    py: 8,
                    mb: 6,
                }}
            >
                <Container maxWidth="lg">
                    <Typography variant="h2" component="h1" gutterBottom>
                        Find Your Dream Job
                    </Typography>
                    <Typography variant="h5" component="h2" sx={{ mb: 4 }}>
                        Thousands of jobs in the computer science and technology industry
                    </Typography>

                    {/* Search Box */}
                    <Paper
                        component="form"
                        sx={{
                            p: 2,
                            display: 'flex',
                            gap: 2,
                            flexWrap: 'wrap',
                            maxWidth: 800,
                        }}
                        onSubmit={(e) => {
                            e.preventDefault();
                            handleSearch();
                        }}
                    >
                        <TextField
                            placeholder="Job title, keywords, or company"
                            variant="outlined"
                            fullWidth
                            value={searchQuery}
                            onChange={(e) => setSearchQuery(e.target.value)}
                            sx={{ flexGrow: 1, minWidth: 200 }}
                            InputProps={{
                                startAdornment: (
                                    <InputAdornment position="start">
                                        <SearchIcon />
                                    </InputAdornment>
                                ),
                            }}
                        />
                        <TextField
                            placeholder="Location"
                            variant="outlined"
                            value={location}
                            onChange={(e) => setLocation(e.target.value)}
                            sx={{ flexGrow: 1, minWidth: 200 }}
                            InputProps={{
                                startAdornment: (
                                    <InputAdornment position="start">
                                        <LocationOn />
                                    </InputAdornment>
                                ),
                            }}
                        />
                        <Button
                            variant="contained"
                            color="secondary"
                            size="large"
                            onClick={handleSearch}
                            sx={{ px: 4 }}
                        >
                            Search Jobs
                        </Button>
                    </Paper>
                </Container>
            </Box>

            {/* Featured Jobs Section */}
            <Container maxWidth="lg">
                <Typography variant="h4" component="h2" gutterBottom>
                    Featured Jobs
                </Typography>
                <Grid container spacing={3} sx={{ mb: 6 }}>
                    {featuredJobs.map((job) => (
                        <Grid item xs={12} sm={6} md={4} key={job._id}>
                            <Card>
                                <CardContent>
                                    <Typography variant="h6" gutterBottom>
                                        {job.title}
                                    </Typography>
                                    <Typography
                                        variant="subtitle1"
                                        color="text.secondary"
                                        gutterBottom
                                    >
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
                                    </Box>
                                    <Typography
                                        variant="body2"
                                        color="text.secondary"
                                        sx={{
                                            display: '-webkit-box',
                                            overflow: 'hidden',
                                            WebkitBoxOrient: 'vertical',
                                            WebkitLineClamp: 3,
                                        }}
                                    >
                                        {job.description}
                                    </Typography>
                                </CardContent>
                                <CardActions>
                                    <Button
                                        size="small"
                                        onClick={() => navigate(`/jobs/${job._id}`)}
                                    >
                                        View Details
                                    </Button>
                                    {user?.role === 'jobseeker' && (
                                        <Button
                                            size="small"
                                            variant="contained"
                                            onClick={() => navigate(`/jobs/${job._id}`)}
                                        >
                                            Apply Now
                                        </Button>
                                    )}
                                </CardActions>
                            </Card>
                        </Grid>
                    ))}
                </Grid>

                <Box sx={{ textAlign: 'center', mb: 6 }}>
                    <Button
                        variant="contained"
                        size="large"
                        onClick={() => navigate('/jobs')}
                    >
                        View All Jobs
                    </Button>
                </Box>
            </Container>
        </Box>
    );
};

export default Home;