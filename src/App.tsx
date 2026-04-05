/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { BrowserRouter as Router, Routes, Route, Navigate } from "react-router-dom";
import { Toaster } from "sonner";
import { Welcome } from "./pages/Welcome";
import { Setup } from "./pages/Setup";
import { Home } from "./pages/Home";
import { Workout } from "./pages/Workout";
import { Food } from "./pages/Food";
import { Diamond } from "./pages/Diamond";
import { Progress } from "./pages/Progress";
import { Profile } from "./pages/Profile";
import { ProMealPlanner } from "./pages/ProMealPlanner";
import { AuthProvider } from "./contexts/AuthContext";
import { ErrorBoundary } from "./components/ErrorBoundary";

export default function App() {
  return (
    <ErrorBoundary>
      <AuthProvider>
        <Router>
          <Routes>
            <Route path="/" element={<Welcome />} />
            <Route path="/setup" element={<Setup />} />
            <Route path="/home" element={<Home />} />
            <Route path="/workout" element={<Workout />} />
            <Route path="/food" element={<Food />} />
            <Route path="/diamond" element={<Diamond />} />
            <Route path="/progress" element={<Progress />} />
            <Route path="/profile" element={<Profile />} />
            <Route path="/pro-meal-planner" element={<ProMealPlanner />} />
            <Route path="*" element={<Navigate to="/" replace />} />
          </Routes>
        </Router>
        <Toaster position="top-center" theme="dark" richColors />
      </AuthProvider>
    </ErrorBoundary>
  );
}
