import { BrowserRouter, Navigate, Route, Routes } from 'react-router-dom';
import { Header } from './components/layout/Header';
import { APP_ROUTES } from './constants/routes';
import { AuthProvider } from './features/auth/shared/AuthProvider';
import { LoginPage } from './features/auth/login/LoginPage';
import { SignupPage } from './features/auth/signup/SignupPage';
import { BouquetsPage } from './features/catalog/BouquetsPage';

export function App() {
  return (
    <AuthProvider>
      <BrowserRouter>
        <Header />
        <Routes>
          {/* The catalog is the start page until the guided questionnaire has a landing page. */}
          <Route path={APP_ROUTES.home} element={<Navigate to={APP_ROUTES.bouquets} replace />} />
          <Route path={APP_ROUTES.bouquets} element={<BouquetsPage />} />
          <Route path={APP_ROUTES.signup} element={<SignupPage />} />
          <Route path={APP_ROUTES.login} element={<LoginPage />} />
        </Routes>
      </BrowserRouter>
    </AuthProvider>
  );
}
