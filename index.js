require("dotenv").config();

const products = require("./products");

const session = require("express-session");

const express = require("express");

const app = express();

app.use(session({
    secret: process.env.SESSION_SECRET,
    resave: false,
    saveUninitialized: false
}));

app.use(express.urlencoded({ extended: true }));

function checkAuth(req, res, next) {
    if (req.session.admin) {
        next();   
    } else {
        res.redirect("/");
    }
}

app.set("view engine", "ejs");

app.get("/", (req, res) => {
    res.render("login");
});

app.post("/login", (req, res) => {
    const username = req.body.username;
    const password = req.body.password;

    if(username === process.env.ADMIN_USERNAME && password === process.env.ADMIN_PASSWORD) {
        req.session.admin = username;
        res.redirect("/dashboard");
    } else {
        res.send("Invalid username or password");
    }
});

app.post("/logout", (req, res) => {
    req.session.destroy((err) => {
        if (err) {
            return res.status(500).send("Unable to log out");
        }

        res.redirect("/");
    });
});

app.get("/dashboard", checkAuth, (req, res) => {
    res.render("dashboard");
});

app.get("/products", checkAuth, (req , res) => {
    res.render("products", { products: products });
});

const port = 3000;

app.listen(port, () => {
    console.log(`server running on port ${port}`);
});

