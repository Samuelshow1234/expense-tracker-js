import React, { useContext } from "react";
import Transaction from "./Transaction";
import { GlobalContext } from "../context/GlobalState";

function TransactionList() {
    const { transactions } = useContext(GlobalContext);

    // Calculate totals
    const income = transactions
        .filter(t => t.transaction_type === "income")
        .reduce((acc, t) => acc + t.amount, 0);

    const expense = transactions
        .filter(t => t.transaction_type === "expense")
        .reduce((acc, t) => acc + t.amount, 0);

    const balance = income - expense;

    return (
        <>
            <h3>Balance</h3>
            <h2>${balance}</h2>
            <div className="inc-exp-container">
                <div>
                    <h4>Income</h4>
                    <p className="money plus">+${income}</p>
                </div>
                <div>
                    <h4>Expense</h4>
                    <p className="money minus">-${expense}</p>
                </div>
            </div>

            <h3>History</h3>
            <ul className="list">
                {transactions.length === 0 ? (
                    <p>No transactions yet.</p>
                ) : (
                    transactions.map(t => (
                        <Transaction key={t.id} transaction={t} />
                    ))
                )}
            </ul>
        </>
    );
}

export default TransactionList;
