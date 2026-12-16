
import { Routes, Route, Navigate } from "react-router-dom";

import { AuthProvider } from "./context/AuthContext";
import { useAuth } from "./context/AuthContext";

import ProtectedRoute from "./components/ProtectedRoute";
import Navbar from "./components/Navbar";

import Login from "./pages/Login";
import Register from "./pages/Register";
import Books from "./pages/Books";
import BookDetails from "./pages/BookDetails";
import Cart from "./pages/Cart";
import Orders from "./pages/Orders";

const Placeholder = ({ title }) => <h1>{title} – Coming Soon</h1>;

const AppContent = () => {
  const { loading } = useAuth();

  if (loading) {
    return <p>Loading application...</p>;
  }

  return (
    <>
      <Navbar />

      <Routes>
        <Route path="/" element={<Navigate to="/books" replace />} />

        <Route path="/login" element={<Login />} />
        <Route path="/register" element={<Register />} />

        {/* Public book catalog */}
        <Route path="/books" element={<Books />} />

        <Route path="/books/:id" element={<BookDetails />} />
        <Route path="/cart" element={<Cart />} />

        {/* Protected pages – we'll implement these later */}
        <Route element={<ProtectedRoute />}>

          <Route path="/orders" element={<Orders />} />
        </Route>

        <Route
          path="*"
          element={<h1>404 - Page Not Found</h1>}
        />
      </Routes>
    </>
  );
};

function App() {
  return (
    <AuthProvider>
      <AppContent />
    </AuthProvider>
  );
}

export default App;
