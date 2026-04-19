const express = require("express");
const mysql2 = require("mysql2");
const app = express();
const PORT = 3000;

app.use(express.json());

const connection = mysql2.createConnection({
  host: "localhost",
  port: 3306,
  user: "root",
  password: "root",
  database: "retail_store",
});

connection.connect((err) => {
  if (err) {
    console.error("Error connecting to the database:", err.message);
    return;
  }
  console.log("Connected to the MySQL database successfully.");
});
//2-
app.post("/add-category", (req, res) => {
  const query = "ALTER TABLE products ADD COLUMN Category VARCHAR(100)";
  connection.execute(query, (err, results) => {
    if (err) {
      return res.status(500).json({ error: "Internal Server Error" });
    }
    return res.status(201).json({
      message: "Category column added successfully",
      success: true,
      data: results,
    });
  });
});
//3-
app.delete("/remove-category", (req, res) => {
  const query = "ALTER TABLE products DROP COLUMN Category";
  connection.execute(query, (err, results) => {
    if (err) {
      return res.status(500).json({ error: "Internal Server Error" });
    }
    return res.status(201).json({
      message: "Category column deleted successfully",
      success: true,
      data: results,
    });
  });
});
//4-
app.post("/Change-contactNumber", (req, res) => {
  const query = "ALTER TABLE suppliers MODIFY ContactNumber VARCHAR(15)";
  connection.execute(query, (err, results) => {
    if (err) {
      return res.status(500).json({ error: "Internal Server Error" });
    }
    return res.status(201).json({
      message: "ContactNumber column updated successfully",
      success: true,
      data: results,
    });
  });
});
//5-
app.post("/add-not-null", (req, res) => {
  const query = "ALTER TABLE products MODIFY ProductName TEXT NOT NULL";
  connection.execute(query, (err, results) => {
    if (err) {
      return res.status(500).json({ error: "Internal Server Error" });
    }
    return res.status(201).json({
      message: "ProductName updated successfully",
      success: true,
      data: results,
    });
  });
});
//6-a
app.post("/add-suppliers", (req, res) => {
  const { SupplierName, ContactNumber } = req.body;
  const query =
    "INSERT INTO suppliers(`SupplierName`, `ContactNumber`) VALUES (?,?)";
  connection.execute(query, [SupplierName, ContactNumber], (err, results) => {
    if (err) {
      return res.status(500).json({ error: "Internal Server Error" });
    }
    return res.status(201).json({
      message: "Supplier added successfully",
      success: true,
      data: results,
    });
  });
});
//6-b
app.post("/add-to-products", (req, res) => {
  const { ProductName, price, StockQuantity, SupplierID } = req.body;
  const query =
    "INSERT INTO products(ProductName, price, StockQuantity, SupplierID) VALUES (?,?,?,?)";
  connection.execute(
    query,
    [ProductName, price, StockQuantity, SupplierID],
    (err, results) => {
      if (err) {
        return res.status(500).json({ error: "Internal Server Error" });
      }
      return res.status(201).json({
        message: "Product added successfully",
        success: true,
        data: results,
      });
    },
  );
});
//6-c
app.post("/add-to-sales", (req, res) => {
  const { ProductID, QuantitySold, SaleDate } = req.body;
  const query =
    "INSERT INTO Sales (ProductID, QuantitySold, SaleDate) VALUES (?,?,?)";
  connection.execute(
    query,
    [ProductID, QuantitySold, SaleDate],
    (err, results) => {
      if (err) {
        return res.status(500).json({ error: "Internal Server Error" });
      }
      return res.status(201).json({
        message: "Sale added successfully",
        success: true,
        data: results,
      });
    },
  );
});
//7-
app.patch("/update-price", (req, res) => {
  const { price } = req.body;

  const query = "UPDATE products SET price = ? WHERE ProductName = ?";

  connection.execute(query, [price, "Bread"], (err, results) => {
    if (err) {
      return res.status(500).json({ error: err.message });
    }

    if (results.affectedRows === 0) {
      return res.status(404).json({
        message: "product not found",
        success: false,
      });
    }

    return res.status(200).json({
      message: "product updated successfully",
      success: true,
    });
  });
});
//8-
app.delete("/delete-product/:ProductID", (req, res) => {
  const { ProductID } = req.params;
  const query = "DELETE FROM products WHERE ProductID = ?";

  connection.execute(query, [ProductID], (err, results) => {
    if (err) {
      return res.status(500).json({ error: err.message });
    }

    if (results.affectedRows === 0) {
      return res.status(404).json({
        message: "product not found",
        success: false,
      });
    }

    return res.status(200).json({
      message: "product deleted successfully",
      success: true,
    });
  });
});
//9-
app.get("/total-quantity-sold/:ProductID", (req, res) => {
  const { ProductID } = req.params;

  const query = `
    SELECT SUM(QuantitySold) AS totalSold
    FROM Sales
    WHERE ProductID = ?
  `;

  connection.execute(query, [ProductID], (err, results) => {
    if (err) {
      return res.status(500).json({ error: err.message });
    }

    return res.status(200).json({
      message: "Total quantity fetched successfully",
      success: true,
      data: results,
    });
  });
});
//10-
app.get("/highest-stock", (req, res) => {
  const query = `
    SELECT * 
    FROM products
    ORDER BY StockQuantity DESC
    LIMIT 1
  `;

  connection.execute(query, (err, results) => {
    if (err) {
      return res.status(500).json({ error: err.message });
    }

    return res.status(200).json({
      message: "Product with highest stock fetched successfully",
      success: true,
      data: results,
    });
  });
});
//11-
app.get("/suppliers/search", (req, res) => {
  const { SupplierName } = req.query;
  const query = "SELECT * FROM suppliers WHERE SupplierName LIKE ?";
  connection.execute(query, [`${SupplierName}%`], (err, results) => {
    if (err) {
      return res.status(500).json({ error: "Internal Server Error" });
    }
    return res.status(200).json({
      massage: "Suppliers fetched successfully",
      success: true,
      data: results,
    });
  });
});
//12-
app.get("/allProductsNotSold", (req, res) => {
  const query = `
    SELECT p.*
    FROM products p
    LEFT JOIN Sales s ON p.ProductID = s.ProductID
    WHERE s.ProductID IS NULL
  `;

  connection.execute(query, (err, results) => {
    if (err) {
      return res.status(500).json({ error: err.message });
    }

    return res.status(200).json({
      message: "Products not sold fetched successfully",
      success: true,
      data: results,
    });
  });
});
//13-
app.get("/total-sales", (req, res) => {
  const query = `
    SELECT s.SaleID, s.SaleDate, p.ProductName
    FROM Sales s
    JOIN products p ON s.ProductID = p.ProductID
  `;
  connection.execute(query, (err, results) => {
    if (err) {
      return res.status(500).json({ error: err.message });
    }

    return res.status(200).json({
      message: "Total sales fetched successfully",
      success: true,
      data: results,
    });
  });
});

app.listen(PORT, () => {
  console.log(`server is running on http://127.0.0.1:${PORT}`);
});
