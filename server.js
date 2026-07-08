
const express = require("express");
const app = express();
const path = require("path");
const methodOverride = require("method-override");
const mongoose = require("mongoose");

const Comment = require("./models/comments");

app.set("view engine", "ejs");
app.set("views", path.join(__dirname, "view"));

// Middleware
app.use(express.urlencoded({ extended: true }));
app.use(methodOverride("_method"));
app.use(express.static(path.join(__dirname, "public")));

// MongoDB Connection
mongoose
  .connect("mongodb://127.0.0.1:27017/comment_lpu")
  .then(() => {
    console.log("Connected to MongoDB");
  })
  .catch((err) => {
    console.log(err);
  });

// Home Page
app.get("/", (req, res) => {
  res.render("dash");
});


app.get("/comments", async (req, res) => {
  try {
    const comments = await Comment.find();
    res.render("index", { comments });
  } catch (err) {
    res.status(500).send(err.message);
  }
});


app.get("/comments/new", (req, res) => {
  res.render("new");
});


app.post("/comments/new", async (req, res) => {
  try {
    const { user, text } = req.body;

    await Comment.create({
      user,
      text,
    });

    res.redirect("/comments");
  } catch (err) {
    res.status(500).send(err.message);
  }
});


app.get("/comments/:id", async (req, res) => {
  try {
    const { id } = req.params;

    const comment = await Comment.findById(id);

    if (!comment) {
      return res.status(404).render("error", {
        message: "Comment not found",
      });
    }

    res.render("show", { comment });
  } catch (err) {
    res.status(500).send(err.message);
  }
});

app.get("/comments/:id/edit", async (req, res) => {
  try {
    const { id } = req.params;

    const comment = await Comment.findById(id);

    if (!comment) {
      return res.status(404).render("error", {
        message: "Comment not found",
      });
    }

    res.render("edit", { comment });
  } catch (err) {
    res.status(500).send(err.message);
  }
});


app.patch("/comments/:id", async (req, res) => {
  try {
    const { id } = req.params;
    const { user, text } = req.body;

    await Comment.findByIdAndUpdate(id, {
      user,
      text,
    });

    res.redirect("/comments");
  } catch (err) {
    res.status(500).send(err.message);
  }
});

// Delete comment
app.delete("/comments/:id", async (req, res) => {
  try {
    const { id } = req.params;

    await Comment.findByIdAndDelete(id);

    res.redirect("/comments");
  } catch (err) {
    res.status(500).send(err.message);
  }
});

app.post("/comments/:id/like", async (req, res) => {
  try {
    const { id } = req.params;

    await Comment.findByIdAndUpdate(id, {
      $inc: { likes: 1 }
    });

    res.redirect("/comments");
  } catch (err) {
    res.status(500).send(err.message);
  }
});
app.post("/comments/:id/like", async (req, res) => {
  try {
    const { id } = req.params;

    await Comment.findByIdAndUpdate(id, {
      $inc: { likes: 1 },
    });

    res.redirect("/comments");
  } catch (err) {
    res.status(500).send(err.message);
  }
});

app.post("/comments/:id/unlike", async (req, res) => {
  try {
    const { id } = req.params;

    const comment = await Comment.findById(id);

    if (!comment) {
      return res.status(404).render("error", {
        message: "Comment not found",
      });
    }

    if (comment.likes > 0) {
      await Comment.findByIdAndUpdate(id, {
        $inc: { likes: -1 },
      });
    }

    res.redirect("/comments");
  } catch (err) {
    res.status(500).send(err.message);
  }
});

// 404 Route
app.use((req, res) => {
  res.status(404).render("error", {
    message: "Page not found",
  });
});

// Start Server
app.listen(4500, () => {
  console.log("Server is running at port 4500");
});

