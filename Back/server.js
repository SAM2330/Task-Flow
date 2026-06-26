require("dotenv").config();

const express = require("express");
const mongoose = require("mongoose");
const cors = require("cors");
const authRoutes = require("./routes/authRoutes");
const taskRoutes = require("./routes/taskRoutes");
const app = express();

app.use(cors({
  origin: [
    "http://localhost:5173",
    "https://task-flow1234.netlify.app"
  ]
}));
app.use(express.json());
app.use("/auth", authRoutes);
app.use("/tasks", taskRoutes);

mongoose.connect(process.env.MONGO_URI)
.then(() => {
    console.log("MongoDB connected");
})
.catch((err) => {
    console.log("Connection failed:", err.message);
});

app.get("/", (req, res) => {
    res.send("Task Manager API running");
});

app.listen(process.env.PORT, () => {
    console.log(`Server running on port ${process.env.PORT}`);
});