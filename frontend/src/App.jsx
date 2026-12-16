import { Routes, Route, Navigate } from "react-router-dom";
import Navbar from "./components/Navbar.jsx";
import Footer from "./components/Footer.jsx";
import ProtectedRoute from "./components/ProtectedRoute.jsx";
import HomePage from "./pages/HomePage.jsx";
import AllItemsPage from "./pages/AllItemsPage.jsx";
import LostItemsPage from "./pages/LostItemsPage.jsx";
import FoundItemsPage from "./pages/FoundItemsPage.jsx";
import ReportItemPage from "./pages/ReportItemPage.jsx";
import ItemDetailsPage from "./pages/ItemDetailsPage.jsx";
import LoginPage from "./pages/LoginPage.jsx";
import RegisterPage from "./pages/RegisterPage.jsx";

function App() {
  return (
    <div className="page">
      <Navbar />
      <main className="main-wrapper">
        <Routes>
          <Route path="/" element={<HomePage />} />
          <Route path="/items" element={<AllItemsPage />} />
          <Route path="/lost" element={<LostItemsPage />} />
          <Route path="/found" element={<FoundItemsPage />} />
          <Route
            path="/report"
            element={
              <ProtectedRoute>
                <ReportItemPage />
              </ProtectedRoute>
            }
          />
          <Route path="/items/:id" element={<ItemDetailsPage />} />
          <Route path="/login" element={<LoginPage />} />
          <Route path="/register" element={<RegisterPage />} />
          <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
      </main>
      <Footer />
    </div>
  );
}

export default App;
