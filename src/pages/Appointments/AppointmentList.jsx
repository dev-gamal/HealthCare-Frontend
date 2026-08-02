import { useState, useEffect } from "react";
import { useAuth } from "../../context/AuthContext";
import api from "../../services/api";
import AppointmentForm from "./AppointmentForm";
import ErrorDisplay from "../../components/Errors/ErrorDisplay";
import "./appointments.css";

import { toast } from "react-toastify";

import Dialog from "@mui/material/Dialog";
import DialogTitle from "@mui/material/DialogTitle";
import DialogContent from "@mui/material/DialogContent";
import DialogContentText from "@mui/material/DialogContentText";
import DialogActions from "@mui/material/DialogActions";
import Button from "@mui/material/Button";

import CircularProgress from "@mui/material/CircularProgress";
import Box from "@mui/material/Box";

export default function AppointmentList() {
  const { user } = useAuth();
  const [appointments, setAppointments] = useState([]);
  const [loading, setLoading] = useState(true);
  const [errorData, setErrorData] = useState({ code: null, message: "" });

  const [isFormVisible, setIsFormVisible] = useState(false);
  const [appointmentToEdit, setAppointmentToEdit] = useState(null);

  const [isDeleteDialogOpen, setIsDeleteDialogOpen] = useState(false);
  const [appointmentToDelete, setAppointmentToDelete] = useState(null);

  const getAppointmentsEndpoint = () => {
    if (user?.role === "DOCTOR") {
      return `/appointment/doctor/${user.id}?size=100`;
    }
    return "/appointment?size=100";
  };

  const handleApiError = (error, defaultMessage) => {
    console.error("API Error:", error);
    const errorMessage = error.response?.data?.message || defaultMessage;

    if (error.response) {
      setErrorData({
        code: error.response.status,
        message: errorMessage,
      });
    } else {
      setErrorData({ code: 503, message: "Cannot connect to the server." });
    }

    toast.error(errorMessage);
  };

  useEffect(() => {
    const loadInitialAppointments = async () => {
      try {
        const response = await api.get(getAppointmentsEndpoint());
        setAppointments(response.data.content);
        setErrorData({ code: null, message: "" });
      } catch (error) {
        handleApiError(error, "Error while fetching appointments");
      } finally {
        setLoading(false);
      }
    };

    loadInitialAppointments();
  }, [user]);

  const refreshAppointments = async () => {
    try {
      const response = await api.get(getAppointmentsEndpoint());
      setAppointments(response.data.content);
      setErrorData({ code: null, message: "" });
    } catch (error) {
      handleApiError(error, "Error while updating the list");
    }
  };

  const handleDeleteClick = (id) => {
    setAppointmentToDelete(id);
    setIsDeleteDialogOpen(true);
  };

  const handleCancelDelete = () => {
    setIsDeleteDialogOpen(false);
    setAppointmentToDelete(null);
  };

  const handleConfirmDelete = async () => {
    if (!appointmentToDelete) return;

    try {
      await api.delete(`/appointment/${appointmentToDelete}`);
      setAppointments(appointments.filter((a) => a.id !== appointmentToDelete));
      setErrorData({ code: null, message: "" });

      toast.success("Appointment deleted successfully.");
    } catch (error) {
      handleApiError(error, "Error while deleting appointment.");
    } finally {
      setIsDeleteDialogOpen(false);
      setAppointmentToDelete(null);
    }
  };

  const handleAddClick = () => {
    setErrorData({ code: null, message: "" });
    setAppointmentToEdit(null);
    setIsFormVisible(true);
  };

  const handleEditClick = (appointment) => {
    setErrorData({ code: null, message: "" });
    setAppointmentToEdit(appointment);
    setIsFormVisible(true);
  };

  const handleFormSuccess = () => {
    setIsFormVisible(false);
    refreshAppointments();

    if (appointmentToEdit) {
      toast.success("Appointment updated successfully.");
    } else {
      toast.success("Appointment added successfully.");
    }
  };

  if (loading && appointments.length === 0) {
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
    <div className="crud-container">
      <ErrorDisplay statusCode={errorData.code} message={errorData.message} />

      {isFormVisible ? (
        <AppointmentForm
          appointment={appointmentToEdit}
          onSuccess={handleFormSuccess}
          onCancel={() => setIsFormVisible(false)}
        />
      ) : (
        <>
          <div className="crud-header">
            <h2>
              {user?.role === "DOCTOR"
                ? "My Appointments"
                : "Appointments Management"}
            </h2>
            <button className="btn-primary" onClick={handleAddClick}>
              + New Appointment
            </button>
          </div>

          <table className="simple-table">
            <thead>
              <tr>
                <th>ID</th>
                <th>Patient</th>
                <th>Doctor</th>
                <th>Date & Time</th>
                <th>Status</th>
                <th>Actions</th>
              </tr>
            </thead>
            <tbody>
              {appointments.length > 0 ? (
                appointments.map((appointment) => (
                  <tr key={appointment.id}>
                    <td>{appointment.id}</td>
                    <td>{appointment.patientCompleteName || "N/A"}</td>
                    <td>{appointment.doctorName || "N/A"}</td>
                    <td>
                      {new Date(appointment.appointmentDate).toLocaleString()}
                    </td>
                    <td>
                      <span
                        className={`status-badge ${appointment.status?.toLowerCase()}`}
                      >
                        {appointment.status}
                      </span>
                    </td>
                    <td>
                      <button
                        className="btn-edit"
                        onClick={() => handleEditClick(appointment)}
                      >
                        Edit
                      </button>
                      {user?.role === "ADMIN" && (
                        <button
                          className="btn-delete"
                          onClick={() => handleDeleteClick(appointment.id)}
                        >
                          Delete
                        </button>
                      )}
                    </td>
                  </tr>
                ))
              ) : (
                <tr>
                  <td colSpan="6" style={{ textAlign: "center" }}>
                    No appointments found.
                  </td>
                </tr>
              )}
            </tbody>
          </table>

          <Dialog open={isDeleteDialogOpen} onClose={handleCancelDelete}>
            <DialogTitle>Cancel and Delete</DialogTitle>
            <DialogContent>
              <DialogContentText>
                Are you sure you want to cancel and delete this appointment?
                This action cannot be undone.
              </DialogContentText>
            </DialogContent>
            <DialogActions>
              <Button onClick={handleCancelDelete} color="primary">
                Cancel
              </Button>
              <Button
                onClick={handleConfirmDelete}
                color="error"
                variant="contained"
                autoFocus
              >
                Delete
              </Button>
            </DialogActions>
          </Dialog>
        </>
      )}
    </div>
  );
}
