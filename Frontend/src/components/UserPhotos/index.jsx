import React, { useEffect, useState } from "react";
import {
  Box,
  Button,
  Card,
  CardContent,
  CardMedia,
  Divider,
  Link,
  TextField,
  Typography,
} from "@mui/material";
import { Link as RouterLink, useParams } from "react-router-dom";
import "./styles.css";

export default function UserPhotos({ photoRefreshKey }) {
  const { userId } = useParams();
  const [photos, setPhotos] = useState([]);
  const [commentInputs, setCommentInputs] = useState({});
  const [error, setError] = useState("");
  const [load, setLoad] = useState(true);

  const fetchPhotos = async () => {
    try {
      const response = await fetch(
        `http://localhost:8081/api/photo/photosOfUser/${userId}`,
        {
          credentials: "include",
        }
      );
      if (!response.ok) {
        throw new Error("Đang bị lỗi đường dẫn API UserPhotos");
      }
      const result = await response.json();
      setPhotos(result);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoad(false);
    }
  };

  useEffect(() => {
    setLoad(true);
    setError("");
    fetchPhotos();
  }, [userId, photoRefreshKey]);

  const handleAddComment = async (photoId) => {
    const text = (commentInputs[photoId] || "").trim();
    if (!text) return;

    try {
      const response = await fetch(
        `http://localhost:8081/api/photo/commentsOfPhoto/${photoId}`,
        {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          credentials: "include",
          body: JSON.stringify({ comment: text }),
        }
      );

      if (response.ok) {
        setCommentInputs((prev) => ({ ...prev, [photoId]: "" }));
        await fetchPhotos();
      }
    } catch (err) {
      console.error("Failed to add comment:", err);
    }
  };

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
    <Box sx={{ p: 2, display: "flex", flexDirection: "column", gap: 3 }}>
      {photos.length === 0 ? (
        <Typography>This user has no photos yet.</Typography>
      ) : (
        photos.map((photo) => (
          <Card key={photo._id} sx={{ maxWidth: 700, mx: "auto", width: "100%" }}>
            <CardMedia
              component="img"
              image={`http://localhost:8081/images/${photo.file_name}`}
              alt={photo.file_name}
              sx={{ maxHeight: 500, objectFit: "contain", bgcolor: "#f5f5f5" }}
            />

            <CardContent>
              <Typography variant="caption" color="text.secondary">
                Posted on: {new Date(photo.date_time).toLocaleString()}
              </Typography>

              <Divider sx={{ my: 2 }} />

              <Typography variant="subtitle1" sx={{ mb: 1 }}>
                Comments ({(photo.comments || []).length})
              </Typography>

              {(photo.comments || []).length === 0 ? (
                <Typography variant="body2" color="text.secondary" sx={{ mb: 2 }}>
                  No comments yet.
                </Typography>
              ) : (
                photo.comments.map((comment) => (
                  <Box
                    key={comment._id}
                    sx={{ mb: 1.5, pl: 1, borderLeft: "2px solid #ddd" }}
                  >
                    <Typography variant="body2">
                      <Link
                        component={RouterLink}
                        to={`/users/${comment.user?._id}`}
                        underline="hover"
                      >
                        <strong>
                          {comment.user?.first_name} {comment.user?.last_name}
                        </strong>
                      </Link>{" "}
                      <Typography
                        component="span"
                        variant="caption"
                        color="text.secondary"
                      >
                        ({new Date(comment.date_time).toLocaleString()})
                      </Typography>
                    </Typography>
                    <Typography variant="body2">{comment.comment}</Typography>
                  </Box>
                ))
              )}

              <Box sx={{ display: "flex", gap: 1, mt: 2 }}>
                <TextField
                  size="small"
                  fullWidth
                  placeholder="Write a comment..."
                  value={commentInputs[photo._id] || ""}
                  onChange={(e) =>
                    setCommentInputs((prev) => ({
                      ...prev,
                      [photo._id]: e.target.value,
                    }))
                  }
                />
                <Button
                  variant="contained"
                  onClick={() => handleAddComment(photo._id)}
                >
                  Post
                </Button>
              </Box>
            </CardContent>
          </Card>
        ))
      )}
    </Box>
  );
}
 