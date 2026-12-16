import "./App.css";
import React, { useEffect, useState } from "react";
import { Grid, Paper, Typography } from "@mui/material";
import {
  BrowserRouter as Router,
  Navigate,
  Route,
  Routes,
} from "react-router-dom";

import TopBar from "./components/TopBar";
import UserDetail from "./components/UserDetail";
import UserList from "./components/UserList";
import UserPhotos from "./components/UserPhotos";
import Login from "./components/Login";
import Register from "./components/Register";

export default function App() {
  const [currentUser, setCurrentUser] = useState(null);
  const [load, setLoad] = useState(true);
  const [photoRefreshKey, setPhotoRefreshKey] = useState(0);

  useEffect(() => {
    const checkCurrentUser = async () => {
      try {
        const response = await fetch("http://localhost:8081/api/admin/current", {
          credentials: "include",
        });
        if (response.ok) {
          const result = await response.json();
          setCurrentUser(result);
        } else {
          setCurrentUser(null);
        }
      } catch (err) {
        setCurrentUser(null);
      } finally {
        setLoad(false);
      }
    };

    checkCurrentUser();
  }, []);

  if (load) {
    return <Typography sx={{ p: 3 }}>Loading...</Typography>;
  }

  return (
    <Router>
      <div>
        <Grid container spacing={2}>
          <Grid item xs={12}>
            <TopBar
              user={currentUser}
              onLogout={() => setCurrentUser(null)}
              onPhotoUploaded={() => setPhotoRefreshKey((prev) => prev + 1)}
            />
          </Grid>
          <div className="main-topbar-buffer" />

          {currentUser ? (
            <>
              <Grid item sm={3}>
                <Paper className="main-grid-item">
                  <UserList />
                </Paper>
              </Grid>

              <Grid item sm={9}>
                <Paper className="main-grid-item">
                  <Routes>
                    <Route path="/users/:userId" element={<UserDetail />} />
                    <Route
                      path="/photos/:userId"
                      element={<UserPhotos photoRefreshKey={photoRefreshKey} />}
                    />
                    <Route path="/users" element={<UserList />} />
                    <Route
                      path="*"
                      element={
                        <Navigate to={`/users/${currentUser._id}`} replace />
                      }
                    />
                  </Routes>
                </Paper>
              </Grid>
            </>
          ) : (
            <Grid item xs={12}>
              <Routes>
                <Route
                  path="/login"
                  element={<Login onLogin={setCurrentUser} />}
                />
                <Route path="/register" element={<Register />} />
                <Route path="*" element={<Navigate to="/login" replace />} />
              </Routes>
            </Grid>
          )}
        </Grid>
      </div>
    </Router>
  );
}