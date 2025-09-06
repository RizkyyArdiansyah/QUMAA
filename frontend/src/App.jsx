import { useState, useEffect } from 'react';
import { BrowserRouter as Router, Routes, Route, useNavigate } from 'react-router-dom';
import { ToastContainer } from 'react-toastify';
import 'react-toastify/dist/ReactToastify.css';
import Home from './pages/Home';
import Generate from './pages/Generate';
import Consultation from './pages/Consultation';
import Correction from './pages/Correction';
import Login from './pages/Login';
import Register from './pages/Register';
import Guide from './pages/Guide'
import CurtainLoading from './components/Loading';
import ProtectedRoute from './components/ProtectedRoute';
import { GenerateProvider } from './contexts/GenerateContext';
import { ConsultationProvider } from './contexts/ConsultationContext';
import { CorrectionProvider } from './contexts/CorrectionContext';
import { AuthProvider } from './contexts/AuthContext';
import './App.css';

function App() {
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    setTimeout(() => {
      setIsLoading(false);
    }, 1000);
  }, []);

  const AppWithProviders = () => {
    const navigate = useNavigate();
    return (
      <AuthProvider navigate={navigate}>
        <GenerateProvider>
          <ConsultationProvider>
            <CorrectionProvider>
              <Routes>
                {/* Rute publik */}
                <Route path="/" element={<Home />} />
                <Route path="/login" element={<Login />} />
                <Route path="/register" element={<Register />} />
                <Route path="/petunjuk-penggunaan" element={<Guide />} />

                {/* Rute yang dilindungi */}
                <Route path="/generate" element={<ProtectedRoute><Generate /></ProtectedRoute>} />
                <Route path="/consultation" element={<ProtectedRoute><Consultation /></ProtectedRoute>} />
                <Route path="/correction" element={<ProtectedRoute><Correction /></ProtectedRoute>} />
              </Routes>
            </CorrectionProvider>
          </ConsultationProvider>
        </GenerateProvider>
      </AuthProvider>
    );
  };

  return (
    <Router>
      <AppWithProviders />
      <CurtainLoading isLoading={isLoading} />
      <ToastContainer
        position="top-right"
        autoClose={3000}
        hideProgressBar={false}
        newestOnTop={true}
        closeOnClick
        pauseOnFocusLoss={false}
        pauseOnHover={false}
        rtl={false}
        draggable
        theme="colored"
      />
    </Router>
  );
}

export default App;
