import React from "react";
import { Routes, Route } from "react-router-dom";
import HomePage from "./components/HomePage";
import FundraisersPage from "./components/FundraisersPage";
import FundraiserDetail from "./components/FundraiserDetail";
import FundraiserEdit from "./components/FundraiserEdit";
import "./App.css";

function App() {
  return (
    <Routes>
      <Route path="/" element={<HomePage />} />
      <Route path="/fundraisers" element={<FundraisersPage />} />
      <Route path="/fundraiser/:id" element={<FundraiserDetail />} />
      <Route path="/fundraiser/:id/edit" element={<FundraiserEdit />} />
    </Routes>
  );
}

export default App;
