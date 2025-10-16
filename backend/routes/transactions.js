import express from "express";
import { getConnection } from "../db/config.js";

const router = express.Router();

// ✅ Get all transactions
router.get("/", async (req, res) => {
    try {
        const connection = await getConnection();
        const result = await connection.execute(
            `SELECT id, type, category, amount, note, created_at 
       FROM transactions 
       ORDER BY created_at DESC`
        );
        await connection.close();
        res.json(result.rows);
    } catch (err) {
        console.error("❌ Error fetching transactions:", err);
        res.status(500).json({ error: "Database error while fetching transactions" });
    }
});

// ✅ Add a new transaction
router.post("/", async (req, res) => {
    const { type, category, amount, note } = req.body;

    try {
        const connection = await getConnection();
        const result = await connection.execute(
            `INSERT INTO transactions (type, category, amount, note)
       VALUES (:type, :category, :amount, :note)
       RETURNING id INTO :id`,
            {
                type,
                category,
                amount,
                note,
                id: { dir: oracledb.BIND_OUT, type: oracledb.NUMBER },
            },
            { autoCommit: true }
        );

        await connection.close();
        res.json({ message: "✅ Transaction added", id: result.outBinds.id[0] });
    } catch (err) {
        console.error("❌ Error adding transaction:", err);
        res.status(500).json({ error: "Database error while adding transaction" });
    }
});

// ✅ Delete a transaction by ID
router.delete("/:id", async (req, res) => {
    const { id } = req.params;

    try {
        const connection = await getConnection();
        const result = await connection.execute(
            `DELETE FROM transactions WHERE id = :id`,
            { id },
            { autoCommit: true }
        );

        await connection.close();

        if (result.rowsAffected === 0) {
            return res.status(404).json({ message: "⚠️ Transaction not found" });
        }

        res.json({ message: "🗑️ Transaction deleted successfully" });
    } catch (err) {
        console.error("❌ Error deleting transaction:", err);
        res.status(500).json({ error: "Database error while deleting transaction" });
    }
});

export default router;
