const express = require('express');
const jwt = require('jsonwebtoken');
let books = require("./booksdb.js");
const regd_users = express.Router();

let users = [];

const isValid = (username)=>{ //returns boolean
//write code to check is the username is valid
    // Filter the users array for any user with the same username
    let userswithsamename = users.filter((user) => {
        return user.username === username;
    });
    // Return true if any user with the same username is found, otherwise false
    if (userswithsamename.length > 0) {
        return true;
    } else {
        return false;
    }
}

const authenticatedUser = (username,password)=>{ //returns boolean
//write code to check if username and password match the one we have in records.
    // Filter the users array for any user with the same username and password
    let validusers = users.filter((user) => {
        return (user.username === username && user.password === password);
    });
    // Return true if any valid user is found, otherwise false
    if (validusers.length > 0) {
        return true;
    } else {
        return false;
    }
}

//only registered users can login
regd_users.post("/login", (req,res) => {
    const username = req.body.username;
    const password = req.body.password;

    // Check if username or password is missing
    if (!username || !password) {
        return res.status(404).json({ message: "Error logging in" });
    }

    // Authenticate user
    if (authenticatedUser(username, password)) {
        // Generate JWT access token
        let accessToken = jwt.sign({
            data: username
        }, 'access', { expiresIn: 60 * 60 });

        // Store access token and username in session
        req.session.authorization = {
            accessToken, username
        }
        return res.status(200).send("User successfully logged in");
    } else {
        return res.status(208).json({ message: "Invalid Login. Check username and password" });
    }
});

// Add a book review
regd_users.put("/auth/review/:isbn", (req, res) => {
    // Check if user is logged in and has valid access token
    if (req.session.authorization) {
        let token = req.session.authorization['accessToken'];

        // Verify JWT token
        jwt.verify(token, "access", (err, user) => {
            if (!err) {
                req.user = user.data;
            } else {
                return res.status(403).json({ message: "User not authenticated" });
            }
        });
    } else {
        return res.status(403).json({ message: "User not logged in" });
    }

    //On reaching here, the request object definitely holds the ready-to-use user

    //Securing an existent book
    const isbn = req.params.isbn;
    if (!books[isbn]) {
        return res.status(404).json({ message: "Book not found" });
    }

    //Retrieve a review recorded only by the user
    const userReview = books[isbn].reviews[req.user];
    console.log(req.user, userReview);
    //review added if the user has not recorded a review / updated if already did
    books[isbn].reviews = {...books[isbn].reviews, [req.user]: req.query.review };

    // Send response indicating user operation
    if (userReview) {
        res.send("Your review has been updated!");
    }
    else {
        res.send("Your review has been added!");
    }
});


// DELETE a book review
regd_users.delete("/auth/review/:isbn", (req, res) => {
    // Check if user is logged in and has valid access token
    if (req.session.authorization) {
        let token = req.session.authorization['accessToken'];

        // Verify JWT token
        jwt.verify(token, "access", (err, user) => {
            if (!err) {
                req.user = user.data;
            } else {
                return res.status(403).json({ message: "User not authenticated" });
            }
        });
    } else {
        return res.status(403).json({ message: "User not logged in" });
    }

    //On reaching here, the request object definitely holds the ready-to-use user

    //Securing an existent book
    const isbn = req.params.isbn;
    if (!books[isbn]) {
        return res.status(404).json({ message: "Book not found" });
    }

    //Retrieve a review recorded only by the user
    const userReview = books[isbn].reviews[req.user];
    console.log(req.user, 'Deleting...', userReview);
    //Process only if found
    if (userReview) {
        //books[isbn].reviews = books[isbn].reviews.filter(key => reviews[key] != req.user);
        books[isbn].reviews = Object.fromEntries(Object.entries(books[isbn].reviews).filter(([key]) => key !== req.user));
    }

    res.send("Your review was successfully eliminated");

});

module.exports.authenticated = regd_users;
module.exports.isValid = isValid;
module.exports.users = users;
