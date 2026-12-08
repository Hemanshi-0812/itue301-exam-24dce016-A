import React, { Suspense } from "react";
import { BrowserRouter, Navigate, Route, Routes } from "react-router-dom";
import "./App.css";
import NavBar from "./components/NavBar";
import ProtectedRoute from "./components/ProtectedRoute";
import BookParcelPage from "./pages/BookParcelPage";
import LoginPage from "./pages/LoginPage";
import MyParcelsPage from "./pages/MyParcelsPage";

const AgentPanel = React.lazy(() => import("./pages/AgentPanel"));
const AdminPanel = React.lazy(() => import("./pages/AdminPanel"));

const App = () => (
  <BrowserRouter>
    <NavBar />
    <Routes>
      <Route path="/" element={<LoginPage />} />
      <Route
        path="/book"
        element={<ProtectedRoute role="customer"><BookParcelPage /></ProtectedRoute>}
      />
      <Route
        path="/my-parcels"
        element={<ProtectedRoute role="customer"><MyParcelsPage /></ProtectedRoute>}
      />
      <Route
        path="/agent"
        element={
          <ProtectedRoute role="agent">
            <Suspense fallback="Loading agent tools…">
              <AgentPanel />
            </Suspense>
          </ProtectedRoute>
        }
      />
      <Route
        path="/admin"
        element={
          <ProtectedRoute role="admin">
            <Suspense fallback="Loading admin tools…">
              <AdminPanel />
            </Suspense>
          </ProtectedRoute>
        }
      />
      <Route path="*" element={<Navigate to="/" replace />} />
    </Routes>
  </BrowserRouter>
);

export default App;
