import React, { useState, useContext } from "react";
import { GlobalContext } from "../context/GlobalState";

function AddTransaction() {
    const { addTransaction } = useContext(GlobalContext);

    const [text, setText] = useState("");
    const [amount, setAmount] = useState(0);

    const onSubmit = async (e) => {
        e.preventDefault();

        if (!text || amount === 0) {
            alert("Please enter a valid description and amount");
            return;
        }

        // Prepare payload for backend
        const transaction = {
            type: amount > 0 ? "income" : "expense",
            category: "general",
            amount: Number(amount),
            note: text,
            date: new Date().toISOString().split("T")[0], // today's date
        };

        await addTransaction(transaction);

        // Clear form
        setText("");
        setAmount(0);
    };

    return (
        <>
            <h3>Add new transaction</h3>
            <form onSubmit={onSubmit}>
                <div className="form-control">
                    <label htmlFor="text">Text</label>
                    <input
                        type="text"
                        value={text}
                        onChange={(e) => setText(e.target.value)}
                        placeholder="Enter description..."
                    />
                </div>
                <div className="form-control">
                    <label htmlFor="amount">
                        Amount <br />
                        (negative = expense, positive = income)
                    </label>
                    <input
                        type="number"
                        value={amount}
                        onChange={(e) => setAmount(e.target.value)}
                        placeholder="0"
                    />
                </div>
                <button className="btn">Add transaction</button>
            </form>
        </>
    );
}

export default AddTransaction;
