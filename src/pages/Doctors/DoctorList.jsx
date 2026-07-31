import { useState, useEffect } from "react";
import api from "../../services/api";
import DoctorForm from "./DoctorForm";
import ErrorDisplay from "../../components/Errors/ErrorDisplay";
import "./doctors.css";

import { toast } from "react-toastify";

import FormControl from "@mui/material/FormControl";
import InputLabel from "@mui/material/InputLabel";
import Select from "@mui/material/Select";
import MenuItem from "@mui/material/MenuItem";
import Box from "@mui/material/Box";

import Dialog from "@mui/material/Dialog";
import DialogTitle from "@mui/material/DialogTitle";
import DialogContent from "@mui/material/DialogContent";
import DialogContentText from "@mui/material/DialogContentText";
import DialogActions from "@mui/material/DialogActions";
import Button from "@mui/material/Button";

import CircularProgress from "@mui/material/CircularProgress";

export default function DoctorList() {
  const [doctors, setDoctors] = useState([]);
  const [loading, setLoading] = useState(true);
  const [errorData, setErrorData] = useState({ code: null, message: "" });

  const [isFormVisible, setIsFormVisible] = useState(false);
  const [doctorToEdit, setDoctorToEdit] = useState(null);

  const [isDeleteDialogOpen, setIsDeleteDialogOpen] = useState(false);
  const [doctorToDelete, setDoctorToDelete] = useState(null);

  const [selectedSpecialty, setSelectedSpecialty] = useState("");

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
    const loadInitialDoctors = async () => {
      try {
        const response = await api.get("/doctor?size=100");
        setDoctors(response.data.content);
        setErrorData({ code: null, message: "" });
      } catch (error) {
        handleApiError(error, "Cannot load doctors. Please try again later.");
      } finally {
        setLoading(false);
      }
    };

    loadInitialDoctors();
  }, []);

  const refreshDoctors = async () => {
    try {
      const response = await api.get("/doctor?size=100");
      setDoctors(response.data.content);
      setErrorData({ code: null, message: "" });
    } catch (error) {
      handleApiError(error, "Error refreshing doctors list");
    }
  };

  const handleDeleteClick = (id) => {
    setDoctorToDelete(id);
    setIsDeleteDialogOpen(true);
  };

  const handleCancelDelete = () => {
    setIsDeleteDialogOpen(false);
    setDoctorToDelete(null);
  };

  const handleConfirmDelete = async () => {
    if (!doctorToDelete) return;

    try {
      await api.delete(`/doctor/${doctorToDelete}`);
      setDoctors(doctors.filter((d) => d.id !== doctorToDelete));
      setErrorData({ code: null, message: "" });

      toast.success("Doctor deleted successfully.");
    } catch (error) {
      handleApiError(error, "Error occurred while deleting the doctor.");
    } finally {
      setIsDeleteDialogOpen(false);
      setDoctorToDelete(null);
    }
  };

  const handleAddClick = () => {
    setErrorData({ code: null, message: "" });
    setDoctorToEdit(null);
    setIsFormVisible(true);
  };

  const handleEditClick = (doctor) => {
    setErrorData({ code: null, message: "" });
    setDoctorToEdit(doctor);
    setIsFormVisible(true);
  };

  const handleFormSuccess = () => {
    setIsFormVisible(false);
    refreshDoctors();

    if (doctorToEdit) {
      toast.success("Doctor updated successfully.");
    } else {
      toast.success("Doctor added successfully.");
    }
  };

  const uniqueSpecialties = [
    ...new Set(doctors.map((d) => d.specialty).filter(Boolean)),
  ];

  const filteredDoctors = doctors.filter((doctor) => {
    if (!selectedSpecialty) return true;
    return doctor.specialty === selectedSpecialty;
  });

  if (loading && doctors.length === 0) {
    return (
      <Box sx={{ display: "flex", justifyContent: "center", alignItems: "center", height: "50vh" }}>
        <CircularProgress size={60} />
      </Box>
    );
  }

  return (
    <div className="crud-container">
      <ErrorDisplay statusCode={errorData.code} message={errorData.message} />

      {isFormVisible ? (
        <DoctorForm
          doctor={doctorToEdit}
          onSuccess={handleFormSuccess}
          onCancel={() => setIsFormVisible(false)}
        />
      ) : (
        <>
          <div className="crud-header">
            <h2>Doctor Management</h2>
            <button className="btn-primary" onClick={handleAddClick}>
              + Add Doctor
            </button>
          </div>

          <Box sx={{ marginBottom: 3, maxWidth: 300 }}>
            <FormControl fullWidth variant="outlined">
              <InputLabel id="specialty-filter-label">
                Filter by Specialty
              </InputLabel>
              <Select
                labelId="specialty-filter-label"
                value={selectedSpecialty}
                onChange={(e) => setSelectedSpecialty(e.target.value)}
                label="Filter by Specialty"
              >
                <MenuItem value="">
                  <em>All Specialties</em>
                </MenuItem>
                {uniqueSpecialties.map((specialty) => (
                  <MenuItem key={specialty} value={specialty}>
                    {specialty}
                  </MenuItem>
                ))}
              </Select>
            </FormControl>
          </Box>

          <table className="simple-table">
            <thead>
              <tr>
                <th>ID</th>
                <th>Name</th>
                <th>Specialty</th>
                <th>Email</th>
                <th>Phone</th>
                <th>Actions</th>
              </tr>
            </thead>
            <tbody>
              {filteredDoctors.length > 0 ? (
                filteredDoctors.map((doctor) => (
                  <tr key={doctor.id}>
                    <td>{doctor.id}</td>
                    <td>{doctor.name}</td>
                    <td>{doctor.specialty}</td>
                    <td>{doctor.email}</td>
                    <td>{doctor.phone}</td>
                    <td>
                      <button
                        className="btn-edit"
                        onClick={() => handleEditClick(doctor)}
                      >
                        Edit
                      </button>
                      <button
                        className="btn-delete"
                        onClick={() => handleDeleteClick(doctor.id)}
                      >
                        Delete
                      </button>
                    </td>
                  </tr>
                ))
              ) : (
                <tr>
                  <td
                    colSpan="6"
                    style={{ textAlign: "center", padding: "20px" }}
                  >
                    No doctor found for this specialty.
                  </td>
                </tr>
              )}
            </tbody>
          </table>

          <Dialog open={isDeleteDialogOpen} onClose={handleCancelDelete}>
            <DialogTitle>Confirm Deletion</DialogTitle>
            <DialogContent>
              <DialogContentText>
                Are you sure you want to delete this doctor? This action is
                permanent and cannot be undone.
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
