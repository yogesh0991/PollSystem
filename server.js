const express = require("express");
const mysql = require("mysql2");

const db = mysql.createConnection({
    host: "localhost",
    user: "root",
    password: "YYY#04#ccc",
    database: "company_db",
});

db.connect((err) => {
    if (err) {
        console.log("DB connection failed", err);
    } else {
        console.log("MySQL connected");
    }
});

const app = express();
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// GET all polls
app.get("/polls", (req, res) => {
    const query = "SELECT * FROM poll"; 
    db.query(query, (err, results) => {
        if (err) return res.status(500).json({ error: err.message });
        res.json(results);
    });
});

app.post("/polls", (req, res) => {
    let { description, options, title, votes } = req.body;

    if (!description || !title || !options) {
        return res.status(400).json({ error: "description, title, and options are required" });
    }

    if (!votes) votes = 0;
   
    if (Array.isArray(options)) options = JSON.stringify(options);

    const query = "INSERT INTO poll (description, options, title, votes) VALUES (?, ?, ?, ?)";
    db.query(query, [description, options, title, votes], (err, results) => {
        if (err) return res.status(500).json({ error: err.message });
        res.json({ message: "Record added", id: results.insertId });
    });
});

app.put("/polls/:id/vote", (req, res) => {
    const { id } = req.params;
    let { votes } = req.body;

    if (votes === undefined) {
        return res.status(400).json({ error: "votes field is required" });
    }

    const query = "UPDATE poll SET votes = ? WHERE id = ?";
    db.query(query, [votes, id], (err, results) => {
        if (err) return res.status(500).json({ error: err.message });
        res.json({ message: "Votes updated" });
    });
});

app.delete("/polls/:id", (req, res) => {
    const { id } = req.params;
    const query = "DELETE FROM poll WHERE id = ?";
    db.query(query, [id], (err, results) => {
        if (err) return res.status(500).json({ error: err.message });
        res.json({ message: "Record deleted" });
    });
});

app.listen(3000, () => {
    console.log("Server running on port 3000");
});
