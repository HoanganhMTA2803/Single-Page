const express = require("express");
const multer = require("multer");
const Photo = require("../db/photoModel");
const User = require("../db/userModel");
const router = express.Router();

const upload = multer({ dest: "images/" });

router.get("/photosOfUser/:id", async (request, response) => {
  const userId = request.params.id;

  try {
    const user = await User.findById(userId);
    if (!user) {
      return response.status(400).send("User not found");
    }

    const photos = await Photo.find({ user_id: userId }).lean();

    for (const photo of photos) {
      for (const comment of photo.comments) {
        const commentUser = await User.findById(
          comment.user_id,
          "_id first_name last_name"
        );
        comment.user = commentUser;
        delete comment.user_id;
      }
    }

    response.status(200).send(photos);
  } catch (error) {
    response.status(400).send("Invalid user id");
  }
});

router.post("/commentsOfPhoto/:photo_id", async (request, response) => {
  const photoId = request.params.photo_id;
  const { comment } = request.body;

  if (!comment || !comment.trim()) {
    return response.status(400).send("Comment cannot be empty");
  }

  try {
    const photo = await Photo.findById(photoId);
    if (!photo) {
      return response.status(400).send("Photo not found");
    }

    const newComment = {
      comment: comment.trim(),
      date_time: new Date(),
      user_id: request.session.userId,
    };

    photo.comments.push(newComment);
    await photo.save();
    response.status(200).send(newComment);
  } catch (error) {
    response.status(400).send("Invalid photo id");
  }
});

router.post("/photos/new", upload.single("photo"), async (request, response) => {
  if (!request.file) {
    return response.status(400).send("No file uploaded");
  }

  try {
    const newPhoto = new Photo({
      file_name: request.file.filename,
      date_time: new Date(),
      user_id: request.session.userId,
      comments: [],
    });

    await newPhoto.save();
    response.status(200).send(newPhoto);
  } catch (error) {
    response.status(500).send(error);
  }
});

module.exports = router;