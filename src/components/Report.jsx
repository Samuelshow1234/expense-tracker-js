import React from "react";

function Report() {
    const generateReport = async () => {
        try {
            const res = await fetch("http://localhost:5000/api/transactions/report");
            const blob = await res.blob();
            const url = window.URL.createObjectURL(blob);
            const link = document.createElement("a");
            link.href = url;
            link.download = "transactions_report.csv";
            document.body.appendChild(link);
            link.click();
            link.remove();
        } catch (err) {
            console.error("❌ Failed to download report:", err);
        }
    };

    return (
        <button onClick={generateReport} className="btn">
            Generate Report
        </button>
    );
}

export default Report;
