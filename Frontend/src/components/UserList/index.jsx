import React, { useEffect, useState } from "react";
import {
  Chip,
  Box,
  Divider,
  List,
  ListItemButton,
  ListItemText,
  Typography,
} from "@mui/material";
import { Link } from "react-router-dom";
import "./styles.css";

export default function UserList() {
  const [users, setUsers] = useState([]);
  const [error, setError] = useState("");
  const [load, setLoad] = useState(true);

  useEffect(() => {
    const fetchData = async () => {
      try {
        const response = await fetch("http://localhost:8081/api/user/list", {
          credentials: "include",
        });
        if (!response.ok) {
          throw new Error("Đang bị lỗi đường dẫn API UserList");
        }
        const result = await response.json();
        setUsers(result);
      } catch (err) {
        setError(err.message);
      } finally {
        setLoad(false);
      }
    };

    fetchData();
  }, []);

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

  return (
    <div>
      <Typography variant="h6" sx={{ p: 2 }}>
        Users
      </Typography>
      <Divider />
      <List component="nav">
        {users.map((user) => (
          <React.Fragment key={user._id}>
            <ListItemButton component={Link} to={`/users/${user._id}`}>
              <ListItemText primary={`${user.first_name} ${user.last_name}`} secondary= {`${user.photo_count} ${user.comment_count}`} ></ListItemText>
            </ListItemButton>
            <Divider />
          </React.Fragment>
        ))}
      </List>
    </div>
  );
}