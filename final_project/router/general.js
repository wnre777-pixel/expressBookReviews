const express = require('express');
const axios = require('axios');
let books = require("./booksdb.js");
let isValid = require("./auth_users.js").isValid;
let users = require("./auth_users.js").users;
const public_users = express.Router();

// Register a new user
public_users.post("/register", (req, res) => {
  const { username, password } = req.body;
  if (!username || !password) {
    return res.status(400).json({ message: "Username and password are required" });
  }
  if (!isValid(username)) {
    return res.status(409).json({ message: "User already exists!" });
  }
  users.push({ username: username, password: password });
  return res.status(200).json({ message: "User successfully registered. Now you can login" });
});

// Get the book list available in the shop
public_users.get('/', function (req, res) {
  return res.send(JSON.stringify(books, null, 4));
});

// Get book details based on ISBN
public_users.get('/isbn/:isbn', function (req, res) {
  const isbn = req.params.isbn;
  if (books[isbn]) {
    return res.send(JSON.stringify(books[isbn], null, 4));
  }
  return res.status(404).json({ message: "Book not found" });
});

// Get book details based on author
public_users.get('/author/:author', function (req, res) {
  const author = req.params.author;
  const result = {};
  Object.keys(books).forEach(key => {
    if (books[key].author === author) result[key] = books[key];
  });
  if (Object.keys(result).length > 0) {
    return res.send(JSON.stringify(result, null, 4));
  }
  return res.status(404).json({ message: "No books found for this author" });
});

// Get all books based on title
public_users.get('/title/:title', function (req, res) {
  const title = req.params.title;
  const result = {};
  Object.keys(books).forEach(key => {
    if (books[key].title === title) result[key] = books[key];
  });
  if (Object.keys(result).length > 0) {
    return res.send(JSON.stringify(result, null, 4));
  }
  return res.status(404).json({ message: "No books found with this title" });
});

// Get book review
public_users.get('/review/:isbn', function (req, res) {
  const isbn = req.params.isbn;
  if (books[isbn]) {
    return res.send(JSON.stringify(books[isbn].reviews, null, 4));
  }
  return res.status(404).json({ message: "Book not found" });
});

// ---------- Tasks 10-13: Using Axios with async/await and Promises ----------
const BASE_URL = "http://localhost:5000";

// Task 10: Get all books using async/await with Axios
public_users.get('/async/books', async (req, res) => {
  try {
    const response = await axios.get(`${BASE_URL}/`);
    return res.send(JSON.stringify(response.data, null, 4));
  } catch (error) {
    return res.status(404).json({ message: "Error fetching books", error: error.message });
  }
});

// Task 11: Get book details by ISBN using Promise callbacks with Axios
public_users.get('/async/isbn/:isbn', (req, res) => {
  const isbn = req.params.isbn;
  axios.get(`${BASE_URL}/isbn/${isbn}`)
    .then(response => res.send(JSON.stringify(response.data, null, 4)))
    .catch(error => res.status(404).json({ message: "Book not found", error: error.message }));
});

// Task 12: Get book details by author using async/await with Axios
public_users.get('/async/author/:author', async (req, res) => {
  try {
    const author = req.params.author;
    const response = await axios.get(`${BASE_URL}/author/${encodeURIComponent(author)}`);
    return res.send(JSON.stringify(response.data, null, 4));
  } catch (error) {
    return res.status(404).json({ message: "No books found for this author", error: error.message });
  }
});

// Task 13: Get book details by title using async/await with Axios
public_users.get('/async/title/:title', async (req, res) => {
  try {
    const title = req.params.title;
    const response = await axios.get(`${BASE_URL}/title/${encodeURIComponent(title)}`);
    return res.send(JSON.stringify(response.data, null, 4));
  } catch (error) {
    return res.status(404).json({ message: "No books found with this title", error: error.message });
  }
});

module.exports.general = public_users;
