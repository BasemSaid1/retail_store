const express = require("express");
const mysql2 = require("mysql2");
const app = express();
const PORT = 5000;

app.use(express.json());

const connection = mysql2.createConnection({
  host: "localhost",
  port: 3306,
  user: "root",
  password: "root",
  database: "bonus",
});

connection.connect((err) => {
  if (err) {
    console.error("Error connecting to the database:", err.message);
    return;
  }
  console.log("Connected to the MySQL database successfully.");
});

app.get("/", (req, res) => {
  const query = `
    SELECT v.customer_id,
    COUNT(v.visit_id) AS count_no_trans
    FROM Visits v
    LEFT JOIN Transactions t ON v.visit_id = t.visit_id
    WHERE t.transaction_id IS NULL
    GROUP BY v.customer_id;`;
  connection.execute(query, (err, results) => {
    if (err) {
      return res.status(500).json({ error: err.message });
    }
    return res.status(200).json({
      message: "Customer visits without transactions fetched successfully",
      success: true,
      data: results,
    });
  });
});

app.listen(PORT, () => {
  console.log(`server is running on http://127.0.0.1:${PORT}`);
});
