import "./errorDisplay.css";
import Alert from "@mui/material/Alert";
import AlertTitle from "@mui/material/AlertTitle";
import Box from "@mui/material/Box";

const ErrorDisplay = ({ statusCode, message }) => {
  if (!statusCode && !message) return null;

  let severity = "error";
  let title = "Erreur";

  if (statusCode >= 500) {
    severity = "error";
    title = "Erreur Serveur";
  } else if (statusCode === 401 || statusCode === 403) {
    severity = "warning";
    title = "Accès refusé";
  } else if (statusCode === 404) {
    severity = "warning";
    title = "Ressource introuvable";
  } else if (statusCode === 400) {
    severity = "warning";
    title = "Erreur Client";
  }

  return (
    <Box sx={{ width: "100%", mb: 3 }}>
      <Alert severity={severity} variant="filled">
        <AlertTitle>{title}</AlertTitle>

        {statusCode && <strong>HTTP {statusCode} : </strong>}
        {message}
      </Alert>
    </Box>
  );
};

export default ErrorDisplay;
