import React, { useEffect, useState } from "react";
import { Box, Button, Paper, Typography } from "@mui/material";
import { Link, useParams } from "react-router-dom";
import "./styles.css";

export default function UserDetail() {
  const { userId } = useParams();
  const [user, setUser] = useState(null);
  const [error, setError] = useState("");
  const [load, setLoad] = useState(true);

  useEffect(() => {
    const fetchDetail = async () => {
      setLoad(true);
      setError("");
      try {
        const response = await fetch(`http://localhost:8081/api/user/${userId}`, {
          credentials: "include",
        });
        if (!response.ok) {
          throw new Error("Đang bị lỗi đường dẫn API UserDetail");
        }
        const result = await response.json();
        setUser(result);
      } catch (err) {
        setError(err.message);
      } finally {
        setLoad(false);
      }
    };

    fetchDetail();
  }, [userId]);

  if (load) {
    return <Typography sx={{ p: 2 }}>Loading...</Typography>;
  }

  if (error) {
    return (
      <Typography color="error" sx={{ p: 2 }}>
        {error}
      </Typography>
    );
  }

  if (!user) {
    return <Typography sx={{ p: 2 }}>User not found!</Typography>;
  }

  return (
    <Box sx={{ p: 2 }}>
      <Paper sx={{ p: 3 }}>
        <Typography variant="h4" gutterBottom>
          {user.first_name} {user.last_name}
        </Typography>
        <Typography variant="body1" gutterBottom>
          <strong>Occupation:</strong> {user.occupation}
        </Typography>
        <Typography variant="body1" gutterBottom>
          <strong>Location:</strong> {user.location}
        </Typography>
        <Typography variant="body1" sx={{ mb: 2 }}>
          <strong>Description:</strong> {user.description}
        </Typography>

        <Button variant="contained" component={Link} to={`/photos/${user._id}`}>
          View Photos of {user.first_name}
        </Button>
      </Paper>
    </Box>
  );
}