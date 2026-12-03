require("dotenv").config();

const session = require("express-session");

const express = require("express");

const app = express();

app.use(session({
    secret: process.env.SESSION_SECRET,
    resave: false,
    saveUninitialized: false
}));

app.use(express.urlencoded({ extended: true }));

app.set("view engine", "ejs");

app.get("/", (req, res) => {
    res.render("login");
});

app.post("/login", (req, res) => {
    const username = req.body.username;
    const password = req.body.password;

    if(username === process.env.ADMIN_USERNAME && password === process.env.ADMIN_PASSWORD) {
        req.session.admin = username;
        res.send("Login successful");
    } else {
        res.send("Invalid username or password");
    }
});

app.get("/dashboard", (req, res) => {
    res.render("dashboard");
});

const port = 3000;

app.listen(port, () => {
    console.log(`server running on port ${port}`);
});

