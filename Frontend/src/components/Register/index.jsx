import React, { useState } from "react";
import {
  Box,
  Button,
  Divider,
  Grid,
  Link,
  Paper,
  TextField,
  Typography,
} from "@mui/material";
import { Link as RouterLink } from "react-router-dom";

function Register() {
  const initialState = {
    login_name: "",
    password: "",
    confirm_password: "",
    first_name: "",
    last_name: "",
    location: "",
    description: "",
    occupation: "",
  };

  const [registerData, setRegisterData] = useState(initialState);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  const handleChange = (event) => {
    const { name, value } = event.target;
    setRegisterData((prev) => ({ ...prev, [name]: value }));
  };

  const handleSubmit = async (event) => {
    event.preventDefault();
    setError("");
    setSuccess("");

    if (registerData.password !== registerData.confirm_password) {
      setError("Passwords do not match!");
      return;
    }

    try {
      const { confirm_password, ...payload } = registerData;
      const response = await fetch("http://localhost:8081/api/user", {
        method: "POST",
        headers: {
          Accept: "application/json",
          "Content-Type": "application/json",
        },
        credentials: "include",
        body: JSON.stringify(payload),
      });

      if (response.ok) {
        setSuccess("Registration successful! You can now log in.");
        setRegisterData(initialState);
      } else {
        const errText = await response.text();
        setError(errText || "Registration failed!");
      }
    } catch (err) {
      console.error("Register error:", err);
      setError("Unable to connect to server.");
    }
  };

  return (
    <Box sx={{ p: 2, maxWidth: 600, mx: "auto" }}>
      <Paper sx={{ p: 3 }}>
        <Typography variant="h5" gutterBottom>
          Register New Account
        </Typography>
        <Divider sx={{ mb: 2 }} />

        <form onSubmit={handleSubmit}>
          <TextField
            fullWidth
            margin="dense"
            label="Login Name *"
            name="login_name"
            value={registerData.login_name}
            onChange={handleChange}
          />
          <Grid container spacing={2}>
            <Grid item xs={6}>
              <TextField
                fullWidth
                margin="dense"
                label="Password *"
                name="password"
                type="password"
                value={registerData.password}
                onChange={handleChange}
              />
            </Grid>
            <Grid item xs={6}>
              <TextField
                fullWidth
                margin="dense"
                label="Confirm Password *"
                name="confirm_password"
                type="password"
                value={registerData.confirm_password}
                onChange={handleChange}
              />
            </Grid>
          </Grid>
          <Grid container spacing={2}>
            <Grid item xs={6}>
              <TextField
                fullWidth
                margin="dense"
                label="First Name *"
                name="first_name"
                value={registerData.first_name}
                onChange={handleChange}
              />
            </Grid>
            <Grid item xs={6}>
              <TextField
                fullWidth
                margin="dense"
                label="Last Name *"
                name="last_name"
                value={registerData.last_name}
                onChange={handleChange}
              />
            </Grid>
          </Grid>
          <TextField
            fullWidth
            margin="dense"
            label="Location"
            name="location"
            value={registerData.location}
            onChange={handleChange}
          />
          <TextField
            fullWidth
            margin="dense"
            label="Occupation"
            name="occupation"
            value={registerData.occupation}
            onChange={handleChange}
          />
          <TextField
            fullWidth
            margin="dense"
            label="Description"
            name="description"
            multiline
            rows={2}
            value={registerData.description}
            onChange={handleChange}
          />

          {error && (
            <Typography color="error" sx={{ mt: 1 }}>
              {error}
            </Typography>
          )}
          {success && (
            <Typography color="success.main" sx={{ mt: 1 }}>
              {success}
            </Typography>
          )}

          <Button
            type="submit"
            variant="contained"
            color="secondary"
            fullWidth
            sx={{ mt: 2 }}
          >
            Register Me
          </Button>
        </form>

        <Typography variant="body2" sx={{ mt: 2, textAlign: "center" }}>
          Already have an account?{" "}
          <Link component={RouterLink} to="/login" underline="hover">
            Login here
          </Link>
        </Typography>
      </Paper>
    </Box>
  );
}

export default Register;