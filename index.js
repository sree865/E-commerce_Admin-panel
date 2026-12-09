const express = require("express");

const app = express();

const path = require("path");

app.use(express.static(path.join(__dirname, "public")));

require("dotenv").config();

const session = require("express-session");

const fs = require("fs");
let products = [];

fs.readFile("./data/product.json", "utf8", (err, data) => {
    if(err) {
        console.log(err);
    } else {
        products = JSON.parse(data);
        console.log(products);
    }
});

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
    if (req.session.admin) {
        return res.redirect("/dashboard");
    }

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

app.get("/add-product", checkAuth, (req, res) => {
    res.render("add-product");
});

app.post("/add-product", checkAuth, (req, res) => {
    const productName = req.body.productName;
    const price = Number(req.body.price);
    const category = req.body.category;
    const quantity = Number(req.body.quantity);

    if (!productName.trim() || !category) {
        return res.status(400).send("Product name and category are required");
    }

    if (!Number.isFinite(price) || price <= 0) {
        return res.status(400).send("Enter a valid price");
    }

    if (!Number.isInteger(quantity) || quantity < 0) {
        return res.status(400).send("Enter a valid quantity");
    }

    const newproduct = {
        id: Math.max(...products.map(product => product.id)) + 1,
        name: productName,
        price: price,
        category: category,
        quantity: quantity
    };

    products.push(newproduct);
    
    fs.writeFile("./data/product.json", JSON.stringify(products, null, 2), "utf8", (err, data) => {
        if(err) {
            console.log(err);
            return res.status(500).send("Unable to save product");
        }
        res.redirect("/products");
    });
});

app.get("/edit-product/:id", checkAuth, (req, res) => {
    const id = Number(req.params.id);
    console.log(id)

    const product = products.find((p) => p.id === id);

    if (!product) {
        return res.status(404).send("Product not found");
    } 
    console.log(product);

    res.render("edit-product", { product: product });
});


app.post("/edit-product/:id", checkAuth, (req, res) => {
    const id = Number(req.params.id);
    console.log(id)
    const product = products.find((p) => p.id === id);

    if (!product) {
        return res.status(404).send("Product not found");
    }

    const productName = req.body.productName;
    const price = Number(req.body.price);
    const category = req.body.category;
    const quantity = Number(req.body.quantity);

    if (!productName || !productName.trim() || !category) {
        return res.status(400).send("Product name and category are required");
    }

    if (!Number.isFinite(price) || price <= 0) {
        return res.status(400).send("Enter a valid price");
    }

    if (!Number.isInteger(quantity) || quantity < 0) {
        return res.status(400).send("Enter a valid quantity");
    }

    product.name = productName;
    product.price = price;
    product.category = category;
    product.quantity = quantity;

    fs.writeFile("./data/product.json", JSON.stringify(products, null, 2), "utf8", (err) => {
        if(err) {
            console.log(err);
            return res.status(500).send("Unable to edit product");
        }
        res.redirect("/products");
    });
});


app.post("/delete-product/:id", checkAuth, (req, res) => {
    const id = Number(req.params.id);

    const productIndex = products.findIndex((p) => p.id === id);

    if (productIndex === -1) {
        return res.status(404).send("Product not found");
    }

    products.splice(productIndex, 1);

    fs.writeFile("./data/product.json", JSON.stringify(products, null, 2), "utf8", (err) => {
        if(err) {
            console.log(err);
            return res.status(500).send("Unable to delete product");
        }
        res.redirect("/products");
    });
});

app.get("/test-css", (req, res) => {
    res.sendFile(path.join(__dirname, "public", "css", "style.css"));
});

const port = process.env.PORT;

app.listen(port, () => {
    console.log(`server running on port ${port}`);
});

