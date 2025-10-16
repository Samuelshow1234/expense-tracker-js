import ExpenseChart from "./components/ExpenseChart";
import React from "react";
import Header from "./components/Header";
import Balance from "./components/Balance";
import IncomeExpenses from "./components/IncomeExpenses";
import TransactionList from "./components/TransactionList";
import AddTransaction from "./components/AddTransaction";
import Report from "./components/Report";

import "./App.css";

function App() {
  return (
    <div className="container">
      <Header />
      <Balance />
      <ExpenseChart />
      <IncomeExpenses />
      <TransactionList />
      <AddTransaction />
      <Report />
    </div>
  );
}

export default App;
