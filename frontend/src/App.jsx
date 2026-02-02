import { Routes, Route } from "react-router-dom";
import { lazy, Suspense } from "react";
import ErrorBoundary from "./components/ErrorBoundary";

const Home = lazy(() => import("./pages/Home"));
const Login = lazy(() => import("./components/login"));
const Register = lazy(() => import("./components/Register"));
const Dashboard = lazy(() => import("./pages/Dashboard"));
const AdminPanel = lazy(() => import("./components/AdminPanel"));
const TripResults = lazy(() => import("./pages/TripResults"));
const MyTrips = lazy(() => import("./components/MyTrips"));

const Loading = () => (
  <div className="min-h-screen flex items-center justify-center bg-slate-900">
    <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-500"></div>
  </div>
);

function App() {
  return (
    <ErrorBoundary>
      <Suspense fallback={<Loading />}>
        <Routes>
          <Route path="/" element={<Home />} />
          <Route path="/register" element={<Register />} />
          <Route path="/login" element={<Login />} />
          <Route path="/dashboard" element={<Dashboard />} />
          <Route path="/admin" element={<AdminPanel />} />
          <Route path="/trip-result" element={<TripResults />} />
          <Route path="/my-trips" element={<MyTrips />} />
        </Routes>
      </Suspense>
    </ErrorBoundary>
  );
}

export default App;