import React, { useEffect, useState } from 'react';
import { useParams } from 'react-router-dom';
import {
  Container,
  Paper,
  Typography,
  Grid,
  CircularProgress,
  Alert,
  TextField,
  Button,
  Box,
} from '@mui/material';
import { patientService } from '../../services/patient.service';
import { useAuth } from '../../contexts/AuthContext';

const DoctorPatientRecord = () => {
  const { patientId } = useParams();
  const { user } = useAuth();
  const [record, setRecord] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');
  const [editMode, setEditMode] = useState(false);
  const [formData, setFormData] = useState({
    blood_group: '',
    allergies: '',
    medical_history: '',
    current_medications: '',
    symptoms: '',
    diagnoses: ''
  });

  useEffect(() => {
    if (user?.role === 'DOCTOR') {
      fetchRecord();
    }
  }, [user, patientId]);

  const fetchRecord = async () => {
    try {
      setLoading(true);
      setError('');
      const data = await patientService.getPatientRecordById(patientId);
      setRecord(data);
      setFormData({
        blood_group: data.blood_group || '',
        allergies: data.allergies || '',
        medical_history: data.medical_history || '',
        current_medications: data.current_medications || '',
        symptoms: data.symptoms || '',
        diagnoses: data.diagnoses || ''
      });
    } catch (err) {
      setError('Failed to load patient record');
    } finally {
      setLoading(false);
    }
  };

  const handleSave = async () => {
    try {
      setLoading(true);
      setError('');
      setSuccess('');
      await patientService.updatePatientRecord(patientId, formData);
      setSuccess('Patient record updated successfully');
      setEditMode(false);
      fetchRecord();
    } catch (err) {
      setError('Failed to update record. Check validation or permissions.');
      setLoading(false);
    }
  };

  const handleChange = (e) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
  };

  if (user?.role !== 'DOCTOR') {
    return <Alert severity="error">Access denied. Only doctors can view this page.</Alert>;
  }

  if (loading) return <CircularProgress />;
  if (error) return <Alert severity="error">{error}</Alert>;
  if (!record) return <Typography>No record found.</Typography>;

  return (
    <Container maxWidth="md" sx={{ mt: 4 }}>
      {success && <Alert severity="success" sx={{ mb: 2 }}>{success}</Alert>}
      <Paper elevation={3} sx={{ p: 3 }}>
        <Box display="flex" justifyContent="space-between" alignItems="center" mb={2}>
          <Typography variant="h4">
            Patient Medical Record
          </Typography>
          {!editMode ? (
            <Button variant="contained" onClick={() => setEditMode(true)}>
              Edit Record
            </Button>
          ) : (
            <Box>
              <Button variant="outlined" sx={{ mr: 1 }} onClick={() => {
                setEditMode(false);
                fetchRecord(); // reset formData
              }}>
                Cancel
              </Button>
              <Button variant="contained" color="primary" onClick={handleSave}>
                Save Changes
              </Button>
            </Box>
          )}
        </Box>
        <Grid container spacing={3}>
          {['blood_group', 'allergies', 'medical_history', 'current_medications', 'symptoms', 'diagnoses'].map((field) => (
            <Grid item xs={12} key={field}>
              <Typography variant="h6" sx={{ textTransform: 'capitalize' }}>
                {field.replace('_', ' ')}
              </Typography>
              {editMode ? (
                <TextField
                  fullWidth
                  multiline={field !== 'blood_group'}
                  rows={field !== 'blood_group' ? 3 : 1}
                  name={field}
                  value={formData[field]}
                  onChange={handleChange}
                />
              ) : (
                <Typography>{record[field] || 'Not specified'}</Typography>
              )}
            </Grid>
          ))}
        </Grid>
      </Paper>
    </Container>
  );
};

export default DoctorPatientRecord;
