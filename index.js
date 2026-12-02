require("dotenv").config();

const express = require("express");

const app = express();

app.use(express.urlencoded({ extended: true }));

app.set("view engine", "ejs");

app.get("/", (req, res) => {
    res.render("login");
});

app.post("/", (req, res) => {
    const username = req.body.username;
    const password = req.body.password;
});

const port = 3000;

app.listen(port, () => {
    console.log(`server running on port ${port}`);
});

