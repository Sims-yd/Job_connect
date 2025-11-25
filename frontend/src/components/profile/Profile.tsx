import React, { useState } from 'react';
import {
    Container,
    Paper,
    Typography,
    TextField,
    Button,
    Box,
    Grid,
    Chip,
    Alert,
    InputAdornment,
} from '@mui/material';
import { Person, Work, School } from '@mui/icons-material';
import { useAuth } from '../../context/AuthContext';
import { uploadApi } from '../../services/api';

const Profile: React.FC = () => {
    const { user } = useAuth();
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState('');
    const [success, setSuccess] = useState('');
    const [skill, setSkill] = useState('');
    const [formData, setFormData] = useState({
        name: user?.name || '',
        email: user?.email || '',
        company: user?.company || '',
        experience: user?.experience || 0,
        skills: user?.skills || [],
        resume: user?.resume || '',
    });

    const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
        const { name, value } = e.target;
        setFormData(prev => ({
            ...prev,
            [name]: value
        }));
    };

    const handleAddSkill = (e: React.KeyboardEvent<HTMLInputElement>) => {
        if (e.key === 'Enter' && skill.trim()) {
            e.preventDefault();
            setFormData(prev => ({
                ...prev,
                skills: [...prev.skills, skill.trim()]
            }));
            setSkill('');
        }
    };

    const handleRemoveSkill = (skillToRemove: string) => {
        setFormData(prev => ({
            ...prev,
            skills: prev.skills.filter(s => s !== skillToRemove)
        }));
    };

    const handleResumeUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
        const file = e.target.files?.[0];
        if (!file) return;

        try {
            setLoading(true);
            setError('');
            const result = await uploadApi.uploadFile(file);
            setFormData(prev => ({
                ...prev,
                resume: result.url
            }));
            setSuccess('Resume uploaded successfully');
        } catch (err: any) {
            setError(err.message || 'Failed to upload resume');
        } finally {
            setLoading(false);
        }
    };

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        // TODO: Implement profile update logic
        // This would typically connect to a user update API endpoint
    };

    return (
        <Container maxWidth="md" sx={{ py: 4 }}>
            <Paper sx={{ p: 3 }}>
                <Typography variant="h5" gutterBottom>
                    Profile Settings
                </Typography>

                {error && (
                    <Alert severity="error" sx={{ mb: 3 }}>
                        {error}
                    </Alert>
                )}

                {success && (
                    <Alert severity="success" sx={{ mb: 3 }}>
                        {success}
                    </Alert>
                )}

                <Box component="form" onSubmit={handleSubmit}>
                    <Grid container spacing={3}>
                        <Grid item xs={12}>
                            <TextField
                                required
                                fullWidth
                                label="Full Name"
                                name="name"
                                value={formData.name}
                                onChange={handleChange}
                                InputProps={{
                                    startAdornment: (
                                        <InputAdornment position="start">
                                            <Person />
                                        </InputAdornment>
                                    ),
                                }}
                            />
                        </Grid>

                        <Grid item xs={12}>
                            <TextField
                                required
                                fullWidth
                                label="Email"
                                name="email"
                                type="email"
                                value={formData.email}
                                onChange={handleChange}
                                disabled
                            />
                        </Grid>

                        {user?.role === 'employer' && (
                            <Grid item xs={12}>
                                <TextField
                                    required
                                    fullWidth
                                    label="Company Name"
                                    name="company"
                                    value={formData.company}
                                    onChange={handleChange}
                                    InputProps={{
                                        startAdornment: (
                                            <InputAdornment position="start">
                                                <Work />
                                            </InputAdornment>
                                        ),
                                    }}
                                />
                            </Grid>
                        )}

                        {user?.role === 'jobseeker' && (
                            <>
                                <Grid item xs={12}>
                                    <TextField
                                        fullWidth
                                        type="number"
                                        label="Years of Experience"
                                        name="experience"
                                        value={formData.experience}
                                        onChange={handleChange}
                                        InputProps={{
                                            startAdornment: (
                                                <InputAdornment position="start">
                                                    <Work />
                                                </InputAdornment>
                                            ),
                                        }}
                                    />
                                </Grid>

                                <Grid item xs={12}>
                                    <TextField
                                        fullWidth
                                        label="Add Skills (Press Enter)"
                                        value={skill}
                                        onChange={(e) => setSkill(e.target.value)}
                                        onKeyDown={handleAddSkill}
                                        InputProps={{
                                            startAdornment: (
                                                <InputAdornment position="start">
                                                    <School />
                                                </InputAdornment>
                                            ),
                                        }}
                                    />
                                    <Box sx={{ mt: 2, display: 'flex', flexWrap: 'wrap', gap: 1 }}>
                                        {formData.skills.map((s, index) => (
                                            <Chip
                                                key={index}
                                                label={s}
                                                onDelete={() => handleRemoveSkill(s)}
                                            />
                                        ))}
                                    </Box>
                                </Grid>

                                <Grid item xs={12}>
                                    <input
                                        accept="application/pdf"
                                        style={{ display: 'none' }}
                                        id="resume-upload"
                                        type="file"
                                        onChange={handleResumeUpload}
                                    />
                                    <label htmlFor="resume-upload">
                                        <Button
                                            variant="outlined"
                                            component="span"
                                            fullWidth
                                            disabled={loading}
                                        >
                                            {loading ? 'Uploading...' : 'Upload Resume (PDF)'}
                                        </Button>
                                    </label>
                                    {formData.resume && (
                                        <Box sx={{ mt: 2 }}>
                                            <Button
                                                variant="text"
                                                href={formData.resume}
                                                target="_blank"
                                                rel="noopener noreferrer"
                                            >
                                                View Current Resume
                                            </Button>
                                        </Box>
                                    )}
                                </Grid>
                            </>
                        )}

                        <Grid item xs={12}>
                            <Button
                                type="submit"
                                variant="contained"
                                fullWidth
                                size="large"
                                disabled={loading}
                            >
                                Save Changes
                            </Button>
                        </Grid>
                    </Grid>
                </Box>
            </Paper>
        </Container>
    );
};

export default Profile;