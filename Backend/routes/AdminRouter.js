const express = require("express");
const User = require("../db/userModel");
const router = express.Router();


const requireAuth = (request, response, next) => {
  if (
    request.path === "/api/admin/login" ||
    request.path === "/api/admin/logout" ||
    (request.path === "/api/user" && request.method === "POST") ||
    request.path.startsWith("/images")
  ) {
    return next();
  }

  if (!request.session || !request.session.userId) {
    return response.status(401).send("Unauthorized");
  }

  next();
};

router.get("/current", async (req, res) => {
  try {
    const user = await User.findById(
      req.session.userId,
      "_id first_name last_name login_name"
    );
    if (!user) {
      return res.status(401).send("Unauthorized");
    }
    res.status(200).send(user);
  } catch (error) {
    res.status(500).send(error);
  }
});

router.post("/login", async (request, response) => {
  const { login_name, password } = request.body;

  if (!login_name || !password) {
    return response.status(400).send("Login name and password are required");
  }

  try {
    const user = await User.findOne({ login_name });
    if (!user || user.password !== password) {
      return response.status(400).send("Invalid login_name or password");
    }

    request.session.userId = user._id;
    response.status(200).send({
      _id: user._id,
      first_name: user.first_name,
      last_name: user.last_name,
      login_name: user.login_name,
    });
  } catch (error) {
    response.status(500).send(error);
  }
});

router.post("/logout", (req, res) => {
  if (!req.session.userId) {
    return res.status(400).send("No user is currently logged in");
  }

  req.session.destroy((err) => {
    if (err) {
      return res.status(500).send("Error logging out");
    }
    res.status(200).send("Logout successful");
  });
});

module.exports = { router, requireAuth };