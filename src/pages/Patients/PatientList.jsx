import { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { useAuth } from "../../context/AuthContext";
import api from "../../services/api";
import PatientForm from "./PatientForm";
import ErrorDisplay from "../../components/Errors/ErrorDisplay";
import "./patients.css";

import { toast } from "react-toastify";

import TextField from "@mui/material/TextField";
import InputAdornment from "@mui/material/InputAdornment";
import SearchIcon from "@mui/icons-material/Search";
import Typography from "@mui/material/Typography";
import FormControl from "@mui/material/FormControl";
import InputLabel from "@mui/material/InputLabel";
import Select from "@mui/material/Select";
import MenuItem from "@mui/material/MenuItem";

import Dialog from "@mui/material/Dialog";
import DialogTitle from "@mui/material/DialogTitle";
import DialogContent from "@mui/material/DialogContent";
import DialogContentText from "@mui/material/DialogContentText";
import DialogActions from "@mui/material/DialogActions";
import Button from "@mui/material/Button";

import CircularProgress from "@mui/material/CircularProgress";
import Box from "@mui/material/Box";

export default function PatientList() {
  const { user } = useAuth();
  const [patients, setPatients] = useState([]);
  const [loading, setLoading] = useState(true);
  const [errorData, setErrorData] = useState({ code: null, message: "" });

  const [isFormVisible, setIsFormVisible] = useState(false);
  const [patientToEdit, setPatientToEdit] = useState(null);

  const [searchTerm, setSearchTerm] = useState("");
  const [sortOrder, setSortOrder] = useState("");

  const [isDeleteDialogOpen, setIsDeleteDialogOpen] = useState(false);
  const [patientToDelete, setPatientToDelete] = useState(null);

  const navigate = useNavigate();

  const getPatientsEndpoint = () => {
    if (user?.role === "DOCTOR") {
      return `/patient/doctor/${user.id}?size=100`;
    }
    return "/patient?size=100";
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

  const filteredPatients = patients.filter((patient) => {
    const fullName =
      `${patient.lastName || ""} ${patient.firstName || ""}`.toLowerCase();
    return fullName.includes(searchTerm.toLowerCase());
  });

  const sortedAndFilteredPatients = [...filteredPatients].sort((a, b) => {
    if (sortOrder === "asc") {
      return (a.lastName || "").localeCompare(b.lastName || "");
    } else if (sortOrder === "desc") {
      return (b.lastName || "").localeCompare(a.lastName || "");
    }
    return 0;
  });

  useEffect(() => {
    const loadInitialPatients = async () => {
      try {
        const response = await api.get(getPatientsEndpoint());
        setPatients(response.data.content);
        setErrorData({ code: null, message: "" });
      } catch (error) {
        handleApiError(error, "Impossible to load patients.");
      } finally {
        setLoading(false);
      }
    };

    loadInitialPatients();
  }, [user]);

  const refreshPatients = async () => {
    try {
      const response = await api.get(getPatientsEndpoint());
      setPatients(response.data.content);
      setErrorData({ code: null, message: "" });
    } catch (error) {
      handleApiError(error, "Error updating patients list");
    }
  };

  const handleDeleteClick = (id) => {
    setPatientToDelete(id);
    setIsDeleteDialogOpen(true);
  };

  const handleCancelDelete = () => {
    setIsDeleteDialogOpen(false);
    setPatientToDelete(null);
  };

  const handleConfirmDelete = async () => {
    if (!patientToDelete) return;

    try {
      await api.delete(`/patient/${patientToDelete}`);
      setPatients(patients.filter((p) => p.id !== patientToDelete));
      setErrorData({ code: null, message: "" });

      toast.success("Patient deleted successfully.");
    } catch (error) {
      handleApiError(error, "Error occurred while deleting the patient.");
    } finally {
      setIsDeleteDialogOpen(false);
      setPatientToDelete(null);
    }
  };

  const handleAddClick = () => {
    setErrorData({ code: null, message: "" });
    setPatientToEdit(null);
    setIsFormVisible(true);
  };

  const handleEditClick = (patient) => {
    setErrorData({ code: null, message: "" });
    setPatientToEdit(patient);
    setIsFormVisible(true);
  };

  const handleFormSuccess = () => {
    setIsFormVisible(false);
    refreshPatients();

    if (patientToEdit) {
      toast.success("Patient updated successfully.");
    } else {
      toast.success("Patient added successfully.");
    }
  };

  if (loading && patients.length === 0) {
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
        <PatientForm
          patient={patientToEdit}
          onSuccess={handleFormSuccess}
          onCancel={() => setIsFormVisible(false)}
        />
      ) : (
        <>
          <div className="crud-header">
            <h2>
              {user?.role === "DOCTOR" ? "My Patients" : "Patient Management"}
            </h2>
            {user?.role === "ADMIN" && (
              <button className="btn-primary" onClick={handleAddClick}>
                + Add Patient
              </button>
            )}
          </div>

          <div className="controls-container">
            <div className="search-container">
              <TextField
                fullWidth
                variant="outlined"
                placeholder="Search for a patient by name..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                InputProps={{
                  startAdornment: (
                    <InputAdornment position="start">
                      <SearchIcon color="action" />
                    </InputAdornment>
                  ),
                }}
              />
            </div>

            <div className="sort-container">
              <FormControl fullWidth variant="outlined">
                <InputLabel id="sort-select-label">Sort by</InputLabel>
                <Select
                  labelId="sort-select-label"
                  value={sortOrder}
                  onChange={(e) => setSortOrder(e.target.value)}
                  label="Sort by"
                >
                  <MenuItem value="">
                    <em>Default</em>
                  </MenuItem>
                  <MenuItem value="asc">Name (A → Z)</MenuItem>
                  <MenuItem value="desc">Name (Z → A)</MenuItem>
                </Select>
              </FormControl>
            </div>
          </div>

          <table className="simple-table">
            <thead>
              <tr>
                <th>ID</th>
                <th>Last Name</th>
                <th>First Name</th>
                <th>Email</th>
                <th>Phone</th>
                <th>Actions</th>
              </tr>
            </thead>
            <tbody>
              {sortedAndFilteredPatients.length > 0 ? (
                sortedAndFilteredPatients.map((patient) => (
                  <tr key={patient.id}>
                    <td>{patient.id}</td>
                    <td>{patient.lastName}</td>
                    <td>{patient.firstName}</td>
                    <td>{patient.email}</td>
                    <td>{patient.phone}</td>
                    <td>
                      <button
                        className="btn-primary"
                        onClick={() => navigate(`/patients/${patient.id}`)}
                      >
                        View
                      </button>
                      <button
                        className="btn-edit"
                        onClick={() => handleEditClick(patient)}
                      >
                        Edit
                      </button>
                      {user?.role === "ADMIN" && (
                        <button
                          className="btn-delete"
                          onClick={() => handleDeleteClick(patient.id)}
                        >
                          Delete
                        </button>
                      )}
                    </td>
                  </tr>
                ))
              ) : (
                <tr>
                  <td colSpan="6" className="empty-message-cell">
                    <Typography variant="body1" color="textSecondary">
                      {searchTerm
                        ? `No patient found for "${searchTerm}".`
                        : "No patients available."}
                    </Typography>
                  </td>
                </tr>
              )}
            </tbody>
          </table>

          <Dialog
            open={isDeleteDialogOpen}
            onClose={handleCancelDelete}
            aria-labelledby="alert-dialog-title"
            aria-describedby="alert-dialog-description"
          >
            <DialogTitle id="alert-dialog-title">Confirm Deletion</DialogTitle>
            <DialogContent>
              <DialogContentText id="alert-dialog-description">
                Are you sure you want to delete this patient? This action is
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
