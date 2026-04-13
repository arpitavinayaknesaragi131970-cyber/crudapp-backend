import express from "express";
import mongoose from "mongoose";
import cors from "cors";
import http from "http";
import { Server } from "socket.io";
import dotenv from "dotenv";


dotenv.config();

const app = express();
app.use(cors());
app.use(express.json());

const server = http.createServer(app);
const io = new Server(server, {
  cors: { origin: "*" },
});

// DB
mongoose.connect(process.env.MONGO_URI)
  .then(() => console.log("DB Connected"))
  .catch(err => console.log(err));

const port = process.env.port || 5000;
// Schema
const postSchema = new mongoose.Schema({
  title: String,
});
const Post = mongoose.model("Post", postSchema);

// Routes
app.get("/posts", async (req, res) => {
  res.json(await Post.find());
});

app.post("/posts", async (req, res) => {
  if (!req.body.title) return res.status(400).json({ msg: "Empty" });

  const post = await Post.create(req.body);
  io.emit("update");
  res.json(post);
});

app.delete("/posts/:id", async (req, res) => {
  await Post.findByIdAndDelete(req.params.id);
  io.emit("update");
  res.json({ msg: "Deleted" });
});

// Socket
io.on("connection", () => {
  console.log("User connected");
});

// Start
const PORT = process.env.PORT || 5000;
server.listen(PORT, () => {
  console.log("Server running on port", PORT);
});