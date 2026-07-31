import { useState, useEffect } from "react";
import api from "../../services/api";
import MedicalFileForm from "./MedicalFileForm";
import ErrorDisplay from "../../components/Errors/ErrorDisplay";
import "./medicalFiles.css";

import { toast } from "react-toastify";

import Dialog from "@mui/material/Dialog";
import DialogTitle from "@mui/material/DialogTitle";
import DialogContent from "@mui/material/DialogContent";
import DialogContentText from "@mui/material/DialogContentText";
import DialogActions from "@mui/material/DialogActions";
import Button from "@mui/material/Button";

import CircularProgress from "@mui/material/CircularProgress";
import Box from "@mui/material/Box";

export default function MedicalFileList() {
  const [medicalFiles, setMedicalFiles] = useState([]);
  const [loading, setLoading] = useState(true);
  const [errorData, setErrorData] = useState({ code: null, message: "" });

  const [isFormVisible, setIsFormVisible] = useState(false);
  const [fileToEdit, setFileToEdit] = useState(null);

  const [isDeleteDialogOpen, setIsDeleteDialogOpen] = useState(false);
  const [fileToDelete, setFileToDelete] = useState(null);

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
    const loadInitialFiles = async () => {
      try {
        const response = await api.get("/file?size=100");
        setMedicalFiles(response.data.content);
        setErrorData({ code: null, message: "" });
      } catch (error) {
        handleApiError(error, "Error while fetching medical files");
      } finally {
        setLoading(false);
      }
    };

    loadInitialFiles();
  }, []);

  const refreshFiles = async () => {
    try {
      const response = await api.get("/file?size=100");
      setMedicalFiles(response.data.content);
      setErrorData({ code: null, message: "" });
    } catch (error) {
      handleApiError(error, "Error while updating the list");
    }
  };

  const handleDeleteClick = (id) => {
    setFileToDelete(id);
    setIsDeleteDialogOpen(true);
  };

  const handleCancelDelete = () => {
    setIsDeleteDialogOpen(false);
    setFileToDelete(null);
  };

  const handleConfirmDelete = async () => {
    if (!fileToDelete) return;

    try {
      await api.delete(`/file/${fileToDelete}`);
      setMedicalFiles(medicalFiles.filter((file) => file.id !== fileToDelete));
      setErrorData({ code: null, message: "" });

      toast.success("Medical file deleted successfully.");
    } catch (error) {
      handleApiError(error, "Error while deleting the medical file.");
    } finally {
      setIsDeleteDialogOpen(false);
      setFileToDelete(null);
    }
  };

  const handleAddClick = () => {
    setErrorData({ code: null, message: "" });
    setFileToEdit(null);
    setIsFormVisible(true);
  };

  const handleEditClick = (file) => {
    setErrorData({ code: null, message: "" });
    setFileToEdit(file);
    setIsFormVisible(true);
  };

  const handleFormSuccess = () => {
    setIsFormVisible(false);
    refreshFiles();

    if (fileToEdit) {
      toast.success("Medical file updated successfully.");
    } else {
      toast.success("Medical file added successfully.");
    }
  };

  if (loading && medicalFiles.length === 0) {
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
        <MedicalFileForm
          medicalFile={fileToEdit}
          onSuccess={handleFormSuccess}
          onCancel={() => setIsFormVisible(false)}
        />
      ) : (
        <>
          <div className="crud-header">
            <h2>Medical File Management</h2>
            <button className="btn-primary" onClick={handleAddClick}>
              + New Medical File
            </button>
          </div>

          <table className="simple-table">
            <thead>
              <tr>
                <th>ID</th>
                <th>Patient</th>
                <th>Diagnosis</th>
                <th>Observation</th>
                <th>Created</th>
                <th>Actions</th>
              </tr>
            </thead>
            <tbody>
              {medicalFiles.length > 0 ? (
                medicalFiles.map((file) => (
                  <tr key={file.id}>
                    <td>{file.id}</td>
                    <td>
                      {file.patientCompleteName || `Patient #${file.patientId}`}
                    </td>
                    <td>{file.diagnosis}</td>
                    <td>{file.observation}</td>
                    <td>{file.creationDate}</td>
                    <td>
                      <button
                        className="btn-edit"
                        onClick={() => handleEditClick(file)}
                      >
                        Edit
                      </button>
                      <button
                        className="btn-delete"
                        onClick={() => handleDeleteClick(file.id)}
                      >
                        Delete
                      </button>
                    </td>
                  </tr>
                ))
              ) : (
                <tr>
                  <td colSpan="6" style={{ textAlign: "center" }}>
                    No medical file found.
                  </td>
                </tr>
              )}
            </tbody>
          </table>

          <Dialog open={isDeleteDialogOpen} onClose={handleCancelDelete}>
            <DialogTitle>Confirm Deletion</DialogTitle>
            <DialogContent>
              <DialogContentText>
                Are you sure you want to delete this medical file? This action
                is permanent and cannot be undone.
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
