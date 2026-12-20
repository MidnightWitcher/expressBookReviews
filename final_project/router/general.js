const express = require('express');
let books = require("./booksdb.js");
let isValid = require("./auth_users.js").isValid;
let users = require("./auth_users.js").users;
const public_users = express.Router();
const axios = require('axios').default;

public_users.post("/register", (req, res) => {
  const username = req.body.username;
  const password = req.body.password;

  // Check if both username and password are provided
  if (username && password) {
    // Check if the user does not already exist
    if (!isValid(username)) {
      // Add the new user to the users array
      users.push({ "username": username, "password": password });
      return res.status(200).json({ message: "User successfully registered. Now you can login" });
    } else {
      return res.status(404).json({ message: "User already exists!" });
    }
  }
  // Return error if username or password is missing
  return res.status(404).json({ message: "Unable to register user." });
});

// Get the book list available in the shop
public_users.get('/', function (req, res) {
  // Send JSON response with formatted books data
  res.send(JSON.stringify(books, null, 4));
});

// Get book details based on ISBN
public_users.get('/isbn/:isbn', function (req, res) {
  // Retrieve the isbn parameter from the request URL and send the corresponding friend's details
  const isbn = req.params.isbn;
  res.send(books[isbn]);
});

// Get book details based on author
public_users.get('/author/:author', function (req, res) {
  const author = req.params.author;
  let booksFound = [];

  Object.keys(books).forEach(key => {
    //console.log(`${key}: ${books[key]}`);
    if (books[key].author === author) {
      booksFound.push(books[key]);
    }
  });
  if (booksFound.length === 0) {
    res.send("Author not found");
    return;
  }
  res.send(booksFound);
});

// Get all books based on title
public_users.get('/title/:title', function (req, res) {
  const title = req.params.title;
  let booksFound = [];

  Object.keys(books).forEach(key => {
    //console.log(`${key}: ${books[key]}`);
    if (books[key].title === title) {
      booksFound.push(books[key]);
    }
  });
  if (booksFound.length === 0) {
    res.send("Title not found");
    return;
  }
  res.send(booksFound);
});

//  Get book review
public_users.get('/review/:isbn', function (req, res) {
  // Retrieve the isbn parameter from the request URL and send the corresponding friend's details
  const isbn = req.params.isbn;

  res.send(books[isbn].reviews);
});

// Async function for Task 10
async function getAllBooks(baseUrl) {
  await axios.get(baseUrl) // Must end with / like: 'http://localhost:5000/'
    .then(response => {
      return response.data;
    })
    .catch(error => {
      console.error('Error fetching data:', error);
    });
}

// Async function for Task 11
async function getBook(baseUrl, isbn) {
  await axios.get(baseUrl + 'isbn/' + isbn) // Format example: 'http://localhost:5000/isbn/5'
    .then(response => {
      // The response object contains the data returned from the server.
      return response.data;
    })
    .catch(error => {
      console.error('Error fetching data:', error);
    });
}

// Async function for Task 12
async function getAuthorsBooks(baseUrl, author) {
  await axios.get(baseUrl + 'author/' + encodeURIComponent(author)) // Format example: 'http://localhost:5000/author/Sam%20Beckett'
    .then(response => {
      // The response object contains the data returned from the server.
      return response.data;
    })
    .catch(error => {
      console.error('Error fetching data:', error);
    });
}

// Async function for Task 13
async function getTitle(baseUrl, title) {
  await axios.get(baseUrl + 'title/' + encodeURIComponent(title)) // Format example: 'http://localhost:5000/title/AnyRandom%20Title'
    .then(response => {
      // The response object contains the data returned from the server.
      return response.data;
    })
    .catch(error => {
      console.error('Error fetching data:', error);
    });
}

module.exports.general = public_users;
module.exports.getAllBooks = getAllBooks;
module.exports.getBook = getBook;
module.exports.getAuthorsBooks = getAuthorsBooks;
module.exports.getTitle = getTitle;
