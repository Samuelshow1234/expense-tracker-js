import React, { createContext, useReducer, useEffect } from "react";
import AppReducer from "./AppReducer";

const initialState = {
    transactions: [],
};

export const GlobalContext = createContext(initialState);

export const GlobalProvider = ({ children }) => {
    const [state, dispatch] = useReducer(AppReducer, initialState);

    // ✅ Fetch transactions from backend
    const fetchTransactions = async () => {
        try {
            const res = await fetch("http://localhost:5000/api/transactions");
            const data = await res.json();
            dispatch({ type: "SET_TRANSACTIONS", payload: data });
        } catch (err) {
            console.error("❌ Failed to fetch transactions:", err);
        }
    };

    // ✅ Add transaction
    const addTransaction = async (transaction) => {
        try {
            const res = await fetch("http://localhost:5000/api/transactions", {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify(transaction),
            });
            if (!res.ok) throw new Error("Failed to add transaction");
            await fetchTransactions(); // refresh state from backend
        } catch (err) {
            console.error("❌ Error adding transaction:", err);
        }
    };

    // ✅ Delete transaction
    const deleteTransaction = async (id) => {
        try {
            const res = await fetch(`http://localhost:5000/api/transactions/${id}`, {
                method: "DELETE",
            });
            if (!res.ok) throw new Error("Failed to delete transaction");
            await fetchTransactions(); // refresh state from backend
        } catch (err) {
            console.error("❌ Error deleting transaction:", err);
        }
    };

    useEffect(() => {
        fetchTransactions();
    }, []);

    return (
        <GlobalContext.Provider
            value={{
                transactions: state.transactions,
                fetchTransactions,
                addTransaction,
                deleteTransaction,
            }}
        >
            {children}
        </GlobalContext.Provider>
    );
};
