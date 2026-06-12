import { BrowserRouter as Router, Route, Routes } from "react-router-dom";
import Home from "./pages/home/Home";
import { AuthProvider } from "./contexts/AuthContext";
import Inventory from "./pages/inventory/Inventory";
import ProtectedRoute from "./contexts/ProtectedRoute";
import AuthCallback from "./pages/authCallback/AuthCallback";
import QuestsPage from "./pages/quests/QuestsPage";

import { Toaster } from "react-hot-toast";
import Maintenance from "./pages/store/Maintenance";


function App() {


    return (
      
         <Router>
          <Toaster 
        position="bottom-right" // Fica no cantinho igual notificação da Steam
        toastOptions={{
          duration: 8000,
          style: {
            background: '#09090b', // bg-zinc-950
            color: '#e4e4e7', // text-zinc-200
            border: '1px solid #27272a', // border-zinc-800
            borderRadius: '0px', // Cantos retos bem pegada CS:GO
            fontSize: '16px',
            fontWeight: 'bold',
            boxShadow: '0 4px 20px rgba(0, 0, 0, 0.5)',
          },
          success: {
            style: {
              borderLeft: '4px solid #22c55e', // Detalhe verde do lado
            },
            iconTheme: {
              primary: '#22c55e',
              secondary: '#09090b',
            },
          },
          error: {
            style: {
              borderLeft: '4px solid #ef4444', // Detalhe vermelho do lado
            },
            iconTheme: {
              primary: '#ef4444',
              secondary: '#09090b',
            },
          },
        }}
      />
          <AuthProvider>
          <Routes>
            <Route path="/store" element={<Maintenance />} />
            <Route path="/home" element={<Home />} />
            <Route 
        path="/inventory" 
        element={
          <ProtectedRoute>
            <Inventory />
          </ProtectedRoute>
        } 
      />
      <Route path="/quests" element={
        <ProtectedRoute>
          <QuestsPage />
        </ProtectedRoute>
      }
      />
      <Route path="/auth/callback" element={<AuthCallback />} />
            <Route path="*" element={<Home />} />
          </Routes>
           </AuthProvider>
        </Router>
     
  );
}

export default App;