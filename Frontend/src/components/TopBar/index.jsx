import React, { useEffect, useRef, useState } from "react";
import { AppBar, Box, Button, Toolbar, Typography } from "@mui/material";
import { useLocation, useNavigate } from "react-router-dom";
import "./styles.css";

export default function TopBar({ user, onLogout, onPhotoUploaded }) {
  const location = useLocation();
  const navigate = useNavigate();
  const fileInputRef = useRef(null);
  const [contextTitle, setContextTitle] = useState("");

  useEffect(() => {
    if (!user) {
      setContextTitle("");
      return;
    }

    const pathParts = location.pathname.split("/").filter(Boolean);

    const fetchContext = async () => {
      try {
        if (
          (pathParts[0] === "users" || pathParts[0] === "photos") &&
          pathParts[1]
        ) {
          const response = await fetch(
            `http://localhost:8081/api/user/${pathParts[1]}`,
            {
              credentials: "include",
            }
          );
          if (response.ok) {
            const targetUser = await response.json();
            if (pathParts[0] === "users") {
              setContextTitle(
                `${targetUser.first_name} ${targetUser.last_name}`
              );
            } else {
              setContextTitle(
                `Photos of ${targetUser.first_name} ${targetUser.last_name}`
              );
            }
          }
        } else {
          setContextTitle("User List");
        }
      } catch (error) {
        console.error("Error fetching TopBar context:", error);
      }
    };

    fetchContext();
  }, [location.pathname, user]);

  const handleLogout = async () => {
    try {
      const response = await fetch("http://localhost:8081/api/admin/logout", {
        method: "POST",
        credentials: "include",
      });
      if (response.ok) {
        onLogout();
        navigate("/login");
      }
    } catch (error) {
      console.error("Logout error:", error);
    }
  };

  const handleFileChange = async (event) => {
    const file = event.target.files[0];
    if (!file) return;

    const formData = new FormData();
    formData.append("photo", file);

    try {
      const response = await fetch(
        "http://localhost:8081/api/photo/photos/new",
        {
          method: "POST",
          credentials: "include",
          body: formData,
        }
      );

      if (response.ok) {
        event.target.value = "";
        if (onPhotoUploaded) {
          onPhotoUploaded();
        }
        navigate(`/photos/${user._id}`);
      } else {
        const errText = await response.text();
        alert("Upload failed: " + errText);
      }
    } catch (error) {
      console.error("Upload photo error:", error);
    }
  };

  return (
    <AppBar className="topbar-appBar" position="fixed">
      <Toolbar sx={{ justifyContent: "space-between" }}>
        <Typography variant="h6" color="inherit">
          Hoàng Mạc Tài Anh - B23DCAT008
        </Typography>

        <Box sx={{ display: "flex", alignItems: "center", gap: 2 }}>
          {user ? (
            <>
              <Typography variant="subtitle1" color="inherit">
                Hi {user.first_name}
              </Typography>

              <input
                type="file"
                accept="image/*"
                ref={fileInputRef}
                style={{ display: "none" }}
                onChange={handleFileChange}
              />
              <Button
                variant="contained"
                color="secondary"
                size="small"
                onClick={() => fileInputRef.current.click()}
              >
                Add Photo
              </Button>

              <Button
                variant="outlined"
                color="inherit"
                size="small"
                onClick={handleLogout}
              >
                Logout
              </Button>

              <Typography variant="h6" color="inherit" sx={{ ml: 2 }}>
                {contextTitle}
              </Typography>
            </>
          ) : (
            <Typography variant="h6" color="inherit">
              Please Login
            </Typography>
          )}
        </Box>
      </Toolbar>
    </AppBar>
  );
}