const express = require("express");
const cors = require("cors");
const session = require("express-session");
const dbConnect = require("./db/dbConnect");

const { router: AdminRouter, requireAuth } = require("./routes/AdminRouter");
const UserRouter = require("./routes/UserRouter");
const PhotoRouter = require("./routes/PhotoRouter");

const app = express();
dbConnect();

app.use(cors({ origin: true, credentials: true }));
app.use(express.json());
app.use(
  session({
    secret: "your_secret_key",
    resave: false,
    saveUninitialized: false,
    cookie: { httpOnly: true, maxAge: 1000 * 60 * 60 },
  })
);
app.use("/images", express.static("images"));

app.use(requireAuth);

app.use("/api/admin", AdminRouter);
app.use("/api/user", UserRouter);
app.use("/api/photo", PhotoRouter);

app.listen(8081, () => {
  console.log("Server listening on port 8081");
});