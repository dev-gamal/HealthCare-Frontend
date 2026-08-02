import { useState, useEffect } from "react";
import { useAuth } from "../../context/AuthContext";
import api from "../../services/api";
import ErrorDisplay from "../../components/Errors/ErrorDisplay";
import CircularProgress from "@mui/material/CircularProgress";
import Box from "@mui/material/Box";
import "./patientDashboard.css";

export default function PatientDashboard() {
  const { user } = useAuth();
  const [medicalFile, setMedicalFile] = useState(null);
  const [appointments, setAppointments] = useState([]);
  const [loading, setLoading] = useState(true);
  const [errorData, setErrorData] = useState({ code: null, message: "" });

  useEffect(() => {
    if (!user?.id) return;

    const fetchData = async () => {
      try {
        const [fileRes, apptRes] = await Promise.allSettled([
          api.get(`/file/${user.id}`),
          api.get(`/appointment/patient/${user.id}?size=100`),
        ]);

        if (fileRes.status === "fulfilled") {
          setMedicalFile(fileRes.value.data);
        }

        if (apptRes.status === "fulfilled") {
          setAppointments(apptRes.value.data.content || []);
        }

        setErrorData({ code: null, message: "" });
      } catch (error) {
        console.error("Error loading patient data", error);
        setErrorData({
          code: error.response?.status || 503,
          message: "Error loading your data.",
        });
      } finally {
        setLoading(false);
      }
    };

    fetchData();
  }, [user]);

  const handleDownloadMedicalFile = async () => {
    try {
      const response = await api.get(`/file/${user.id}/download`, {
        responseType: "blob",
      });
      const url = window.URL.createObjectURL(new Blob([response.data]));
      const link = document.createElement("a");
      link.href = url;
      link.setAttribute("download", `medical_file_${user.id}.pdf`);
      document.body.appendChild(link);
      link.click();
      link.remove();
    } catch (error) {
      console.error("Error downloading medical file", error);
      alert("Error downloading the medical file.");
    }
  };

  const handleDownloadAppointments = async () => {
    try {
      const response = await api.get(
        `/appointment/patient/${user.id}/download`,
        {
          responseType: "blob",
        },
      );
      const url = window.URL.createObjectURL(new Blob([response.data]));
      const link = document.createElement("a");
      link.href = url;
      link.setAttribute("download", `appointments_${user.id}.pdf`);
      document.body.appendChild(link);
      link.click();
      link.remove();
    } catch (error) {
      console.error("Error downloading appointments", error);
      alert("Error downloading the appointments PDF.");
    }
  };

  if (loading) {
    return (
      <Box
        sx={{
          display: "flex",
          justifyContent: "center",
          alignItems: "center",
          height: "50vh",
        }}
      >
        <CircularProgress size={60} />
      </Box>
    );
  }

  return (
    <div className="patient-dashboard">
      <ErrorDisplay statusCode={errorData.code} message={errorData.message} />

      <h2>My Dashboard</h2>

      {/* Medical File Section */}
      <div className="dashboard-section">
        <div className="section-header">
          <h3>My Medical File</h3>
          {medicalFile && (
            <button
              className="btn-secondary"
              onClick={handleDownloadMedicalFile}
            >
              Download PDF
            </button>
          )}
        </div>

        {medicalFile ? (
          <div className="medical-file-card">
            <div className="file-info-grid">
              <div className="file-info-item">
                <span className="file-label">Diagnosis</span>
                <span className="file-value">
                  {medicalFile.diagnosis || "N/A"}
                </span>
              </div>
              <div className="file-info-item">
                <span className="file-label">Observations</span>
                <span className="file-value">
                  {medicalFile.observation || "N/A"}
                </span>
              </div>
              <div className="file-info-item">
                <span className="file-label">Created on</span>
                <span className="file-value">
                  {medicalFile.creationDate
                    ? new Date(medicalFile.creationDate).toLocaleDateString()
                    : "N/A"}
                </span>
              </div>
            </div>
          </div>
        ) : (
          <div className="empty-state">
            <p>No medical file found. Your doctor will create one for you.</p>
          </div>
        )}
      </div>

      {/* Appointments Section */}
      <div className="dashboard-section">
        <div className="section-header">
          <h3>My Appointments</h3>
          {appointments.length > 0 && (
            <button
              className="btn-secondary"
              onClick={handleDownloadAppointments}
            >
              Download PDF
            </button>
          )}
        </div>

        {appointments.length > 0 ? (
          <table className="simple-table">
            <thead>
              <tr>
                <th>Doctor</th>
                <th>Specialty</th>
                <th>Date & Time</th>
                <th>Status</th>
              </tr>
            </thead>
            <tbody>
              {appointments.map((appt) => (
                <tr key={appt.id}>
                  <td>{appt.doctorName || "N/A"}</td>
                  <td>{appt.doctorSpecialty || "N/A"}</td>
                  <td>{new Date(appt.appointmentDate).toLocaleString()}</td>
                  <td>
                    <span
                      className={`status-badge ${appt.status?.toLowerCase()}`}
                    >
                      {appt.status}
                    </span>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        ) : (
          <div className="empty-state">
            <p>No appointments scheduled yet.</p>
          </div>
        )}
      </div>
    </div>
  );
}
