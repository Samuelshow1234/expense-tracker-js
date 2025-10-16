// server.js
import express from "express";
import cors from "cors";
import oracledb from "oracledb";
import dotenv from "dotenv";

dotenv.config();

const app = express();

// ✅ Middleware
app.use(cors({ origin: "http://localhost:5173" }));
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// ✅ Oracle Setup
try {
    oracledb.initOracleClient({ libDir: "C:\\oracle\\instantclient_23_9" }); // update path if needed
    console.log("✅ Oracle Thick Mode enabled");
} catch (err) {
    console.error("⚠️ Could not initialize Oracle client:", err);
}

let connection;
(async () => {
    try {
        connection = await oracledb.getConnection({
            user: process.env.DB_USER,
            password: process.env.DB_PASSWORD,
            connectString: process.env.DB_CONNECT,
        });
        console.log("✅ Successfully connected to Oracle Database!");
    } catch (err) {
        console.error("❌ Database connection failed:", err);
    }
})();

// ✅ POST transaction
app.post("/api/transactions", async (req, res) => {
    try {
        console.log("🟢 Incoming request body:", req.body);

        // Map frontend keys to database columns
        const transaction_type = req.body.type;
        const category = req.body.category || "general";
        const amount = req.body.amount;
        const description = req.body.note || "";
        const transaction_date = req.body.date || new Date().toISOString().split('T')[0]; // default today

        if (!transaction_type || !amount) {
            return res.status(400).json({ error: "Missing required fields" });
        }

        await connection.execute(
            `INSERT INTO transactions
             (transaction_type, category, amount, description, created_at)
             VALUES (:transaction_type, :category, :amount, :description, TO_DATE(:transaction_date, 'YYYY-MM-DD'))`,
            { transaction_type, category, amount, description, transaction_date },
            { autoCommit: true }
        );

        res.status(201).json({ message: "Transaction added successfully" });
    } catch (err) {
        console.error("❌ Database insert failed:", err);
        res.status(500).json({ error: "Database insert failed", details: err.message });
    }
});

// ✅ GET all transactions
app.get("/api/transactions", async (req, res) => {
    try {
        const result = await connection.execute(
            "SELECT id, transaction_type, category, amount, description, TO_CHAR(created_at, 'YYYY-MM-DD') AS created_at FROM transactions ORDER BY created_at DESC"
        );
        // Convert rows to array of objects
        const keys = result.metaData.map(col => col.name.toLowerCase());
        const transactions = result.rows.map(row =>
            row.reduce((acc, val, idx) => ({ ...acc, [keys[idx]]: val }), {})
        );
        res.json(transactions);
    } catch (err) {
        console.error("❌ Database fetch failed:", err);
        res.status(500).json({ error: "Database fetch failed", details: err.message });
    }
});

// ✅ DELETE transaction by ID
app.delete("/api/transactions/:id", async (req, res) => {
    try {
        const id = req.params.id;

        if (!id) {
            return res.status(400).json({ error: "Transaction ID is required" });
        }

        const result = await connection.execute(
            `DELETE FROM transactions WHERE id = :id`,
            { id },
            { autoCommit: true }
        );

        if (result.rowsAffected === 0) {
            return res.status(404).json({ error: "Transaction not found" });
        }

        res.json({ message: "Transaction deleted successfully" });
    } catch (err) {
        console.error("❌ Database delete failed:", err);
        res.status(500).json({ error: "Database delete failed", details: err.message });
    }
});

import { Parser } from "json2csv"; // npm install json2csv

// ✅ GET /api/transactions/report
app.get("/api/transactions/report", async (req, res) => {
    try {
        const result = await connection.execute(
            "SELECT id, transaction_type, category, amount, description, TO_CHAR(created_at, 'YYYY-MM-DD') AS created_at FROM transactions",
            [],
            { outFormat: oracledb.OUT_FORMAT_OBJECT }
        );

        const transactions = result.rows;

        // Convert JSON to CSV
        const fields = ["ID", "TRANSACTION_TYPE", "CATEGORY", "AMOUNT", "DESCRIPTION", "CREATED_AT"];
        const json2csvParser = new Parser({ fields });
        const csv = json2csvParser.parse(transactions);

        // Set headers to download
        res.header("Content-Type", "text/csv");
        res.attachment("transactions_report.csv");
        return res.send(csv);
    } catch (err) {
        console.error("❌ Failed to generate report:", err);
        res.status(500).json({ error: "Failed to generate report" });
    }
});


// ✅ Start server
const PORT = process.env.PORT || 5000;
app.listen(PORT, () => console.log(`🚀 Server running on http://localhost:${PORT}`));
