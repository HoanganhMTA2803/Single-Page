const express = require("express");
const User = require("../db/userModel");
const Photo = require("../db/photoModel");
const router = express.Router();

router.get("/list", async (request, response) => {
  try {
    const users = await User.find(
      {},
      "_id first_name last_name location occupation description"
    ).lean();

    const allPhotos = await Photo.find({}, "user_id comments.user_id").lean();

    const result = users.map((user) => {
      const userIdStr = user._id.toString();

      const photo_count = allPhotos.filter(
        (photo) => photo.user_id && photo.user_id.toString() === userIdStr
      ).length;

      let comment_count = 0;
      for (const photo of allPhotos) {
        if (photo.comments && photo.comments.length > 0) {
          comment_count += photo.comments.filter(
            (c) => c.user_id && c.user_id.toString() === userIdStr
          ).length;
        }
      }

      return {
        ...user,
        photo_count,
        comment_count,
      };
    });

    response.status(200).send(result);
  } catch (error) {
    console.error("Error fetching user list:", error);
    response.status(500).send(error);
  }
});

router.get("/:id", async (request, response) => {
  const userId = request.params.id;

  try {
    const user = await User.findOne(
      { _id: userId },
      "_id first_name last_name location occupation description login_name"
    );
    if (!user) {
      return response.status(404).send("User not found");
    }
    response.status(200).send(user);
  } catch (error) {
    console.error("Error fetching user by ID:", error);
    response.status(400).send("Invalid user ID");
  }
});

router.post("/", async (request, response) => {
  const {
    login_name,
    password,
    first_name,
    last_name,
    location,
    description,
    occupation,
  } = request.body;

  if (!login_name || !login_name.trim()) {
    return response.status(400).send("login_name is required");
  }
  if (!password || !password.trim()) {
    return response.status(400).send("password is required");
  }
  if (!first_name || !first_name.trim()) {
    return response.status(400).send("first_name is required");
  }
  if (!last_name || !last_name.trim()) {
    return response.status(400).send("last_name is required");
  }

  try {
    const existingUser = await User.findOne({ login_name: login_name.trim() });
    if (existingUser) {
      return response.status(400).send("login_name already exists");
    }

    const newUser = new User({
      login_name: login_name.trim(),
      password: password,
      first_name: first_name.trim(),
      last_name: last_name.trim(),
      location: location || "",
      description: description || "",
      occupation: occupation || "",
    });

    await newUser.save();
    response.status(200).send({
      _id: newUser._id,
      login_name: newUser.login_name,
      first_name: newUser.first_name,
      last_name: newUser.last_name,
    });
  } catch (error) {
    console.error("Error registering user:", error);
    response.status(500).send(error);
  }
});

module.exports = router;