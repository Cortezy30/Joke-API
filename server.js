const express = require("express");
const jokes = require("./jokes");

const app = express();
const PORT = process.env.PORT || 3000;

app.get("/", (req, res) => {
  res.json({ status: "ok", message: "Joke API is running. Try GET /joke" });
});

app.get("/health", (req, res) => {
  res.status(200).json({ status: "healthy" });
});

app.get("/joke", (req, res) => {
  const randomIndex = Math.floor(Math.random() * jokes.length);
  res.json(jokes[randomIndex]);
});

app.get("/joke/:id", (req, res) => {
  const id = parseInt(req.params.id, 10);
  const joke = jokes.find((j) => j.id === id);
  if (!joke) {
    return res.status(404).json({ error: `No joke found with id ${id}` });
  }
  res.json(joke);
});

app.get("/jokes", (req, res) => {
  res.json(jokes);
});

app.use((req, res) => {
  res.status(404).json({ error: "Not found" });
});

// Only start listening when run directly (node server.js) —
// keeps the app importable in tests without opening a real port.
if (require.main === module) {
  app.listen(PORT, () => {
    console.log(`Joke API listening on port ${PORT}`);
  });
}

module.exports = app;
