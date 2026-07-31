import { useState, useEffect } from "react";
import { useParams, useNavigate } from "react-router-dom";
import api from "../../services/api";
import ErrorDisplay from "../../components/Errors/ErrorDisplay";

import Card from "@mui/material/Card";
import CardContent from "@mui/material/CardContent";
import Grid from "@mui/material/Grid";
import Typography from "@mui/material/Typography";
import Divider from "@mui/material/Divider";
import Button from "@mui/material/Button";
import Box from "@mui/material/Box";
import ArrowBackIcon from "@mui/icons-material/ArrowBack";

export default function PatientDetails() {
  const { id } = useParams();
  const navigate = useNavigate();

  const [patient, setPatient] = useState(null);
  const [loading, setLoading] = useState(true);
  const [errorData, setErrorData] = useState({ code: null, message: "" });

  useEffect(() => {
    const fetchPatientDetails = async () => {
      try {
        const response = await api.get(`/patient/${id}`);
        setPatient(response.data);
      } catch (error) {
        console.error("API Error:", error);
        setErrorData({
          code: error.response?.status || 500,
          message:
            error.response?.data?.message ||
            "Cannot fetch patient details. Please try again later.",
        });
      } finally {
        setLoading(false);
      }
    };

    fetchPatientDetails();
  }, [id]);

  if (loading) return <p>Loading details...</p>;
  if (errorData.code)
    return (
      <ErrorDisplay statusCode={errorData.code} message={errorData.message} />
    );
  if (!patient) return <p>No patient found.</p>;

  return (
    <Box sx={{ padding: 3, maxWidth: 900, margin: "0 auto" }}>
      <Button
        startIcon={<ArrowBackIcon />}
        onClick={() => navigate("/patients")}
        sx={{ marginBottom: 3 }}
      >
        Back to List
      </Button>

      <Typography variant="h4" gutterBottom color="primary">
        Patient File : {patient.firstName} {patient.lastName}
      </Typography>

      <Grid container spacing={3}>
        <Grid item xs={12} md={6}>
          <Card elevation={3}>
            <CardContent>
              <Typography variant="h6" gutterBottom>
                Personal Information
              </Typography>
              <Divider sx={{ marginBottom: 2 }} />

              <Typography variant="body1" sx={{ marginBottom: 1 }}>
                <strong>Last Name :</strong> {patient.lastName}
              </Typography>
              <Typography variant="body1" sx={{ marginBottom: 1 }}>
                <strong>First Name :</strong> {patient.firstName}
              </Typography>

              <Box sx={{ marginTop: 3 }}>
                <Typography variant="h6" gutterBottom>
                  Contact Information
                </Typography>
                <Divider sx={{ marginBottom: 2 }} />
                <Typography variant="body1" sx={{ marginBottom: 1 }}>
                  <strong>Email :</strong> {patient.email || "Not provided"}
                </Typography>
                <Typography variant="body1" sx={{ marginBottom: 1 }}>
                  <strong>Phone :</strong> {patient.phone || "Not provided"}
                </Typography>
              </Box>
            </CardContent>
          </Card>
        </Grid>

        <Grid item xs={12} md={6}>
          <Card elevation={3} sx={{ height: "100%" }}>
            <CardContent>
              <Typography variant="h6" gutterBottom>
                Medical Information
              </Typography>
              <Divider sx={{ marginBottom: 2 }} />

              <Typography variant="body1" sx={{ marginBottom: 1 }}>
                <strong>Blood Type :</strong>{" "}
                {patient.bloodType || "Not specified"}
              </Typography>
              <Typography variant="body1" sx={{ marginBottom: 1 }}>
                <strong>Allergies :</strong> {patient.allergies || "None known"}
              </Typography>
              <Typography variant="body1" sx={{ marginBottom: 1 }}>
                <strong>Medical History :</strong>{" "}
                {patient.medicalHistory || "None recorded"}
              </Typography>
            </CardContent>
          </Card>
        </Grid>
      </Grid>
    </Box>
  );
}
