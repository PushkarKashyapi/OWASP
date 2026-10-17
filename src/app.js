// src/app.js
import express from "express";

const app = express();

app.use(express.json({ limit: "1mb" }));

app.get("/health", (req, res) => {
  res.status(200).json({ status: "ok" });
});

app.get("/api/v1", (req, res) => {
  res.status(200).json({
    name: "VibeShield",
    version: "0.1.0",
    message: "Backend is running"
  });
});

app.post("/api/v1/example", (req, res) => {
  res.status(201).json({
    message: "Example resource created"
  });
});

app.use((req, res) => {
  res.status(404).json({ error: "Not found" });
});

export default app;