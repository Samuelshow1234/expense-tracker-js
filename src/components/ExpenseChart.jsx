import React, { useContext } from "react";
import { Pie } from "react-chartjs-2";
import { Chart as ChartJS, ArcElement, Tooltip, Legend } from "chart.js";
import { GlobalContext } from "../context/GlobalState";

ChartJS.register(ArcElement, Tooltip, Legend);

const ExpenseChart = () => {
    const { transactions } = useContext(GlobalContext);

    const income = transactions
        .filter((t) => t.amount > 0)
        .reduce((acc, t) => acc + t.amount, 0);

    const expense = transactions
        .filter((t) => t.amount < 0)
        .reduce((acc, t) => acc + Math.abs(t.amount), 0);

    const data = {
        labels: ["Income", "Expense"],
        datasets: [
            {
                label: "Amount",
                data: [income, expense],
                backgroundColor: ["#36A2EB", "#FF6384"],
                borderColor: ["#fff", "#fff"],
                borderWidth: 1,
            },
        ],
    };

    const options = {
        plugins: {
            legend: { position: "bottom" },
        },
    };

    return (
        <div style={{ width: "300px", margin: "auto" }}>
            <h3 style={{ textAlign: "center" }}>Income vs Expense</h3>
            <Pie data={data} options={options} />
        </div>
    );
};

export default ExpenseChart;
