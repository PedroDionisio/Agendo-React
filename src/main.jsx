import { lazy, StrictMode, Suspense } from "react";
import { createRoot } from "react-dom/client";
import {
  createBrowserRouter,
  Navigate,
  RouterProvider,
} from "react-router-dom";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { ReactQueryDevtools } from "@tanstack/react-query-devtools";
import { Toaster } from "react-hot-toast";
import "./index.css";

import { AuthProvider } from "./contexts/AuthContext";
import { DarkModeProvider } from "./contexts/DarkModeContext";
import ProtectedRoute from "./components/ProtectedRoute";
import AppLayout from "./components/AppLayout";
import Login from "./pages/Login";
import Signup from "./pages/Signup";
import ForgotPassword from "./pages/ForgotPassword";
import ResetPassword from "./pages/ResetPassword";

import TasksPage from "./pages/TasksPage";
import ArchivePage from "./pages/ArchivePage";
import TaskDetails from "./pages/TaskDetails";
import Loader from "./components/Loader";
import Settings from "./pages/Settings";
import NotFound from "./pages/NotFound";

const CalendarPage = lazy(() => import("./pages/CalendarPage"));
const HomePage = lazy(() => import("./pages/HomePage"));

const router = createBrowserRouter([
  { path: "/login", element: <Login /> },
  { path: "/registo", element: <Signup /> },
  { path: "/recuperar-password", element: <ForgotPassword /> },
  { path: "/nova-password", element: <ResetPassword /> },
  {
    element: (
      <ProtectedRoute>
        <AppLayout />
      </ProtectedRoute>
    ),
    children: [
      {
        path: "/",
        element: (
          <Suspense fallback={<Loader />}>
            <HomePage />
          </Suspense>
        ),
      },
      { path: "/tarefas", element: <TasksPage /> },
      { path: "/tarefas/arquivo", element: <ArchivePage /> },
      { path: "/tarefas/:taskSlug", element: <TaskDetails /> },
      {
        path: "/calendario",
        element: (
          <Suspense fallback={<Loader />}>
            <CalendarPage />
          </Suspense>
        ),
      },
      { path: "/definicoes/:section?", element: <Settings /> },
      { path: "/perfil", element: <Navigate to="/definicoes" replace /> },
    ],
  },
  { path: "*", element: <NotFound /> },
]);

const queryClient = new QueryClient({
  defaultOptions: {
    queries: { staleTime: 60 * 1000 },
  },
});

createRoot(document.getElementById("root")).render(
  <StrictMode>
    <DarkModeProvider>
      <QueryClientProvider client={queryClient}>
        <ReactQueryDevtools initialIsOpen={false} />
        <AuthProvider>
          <RouterProvider router={router} />
        </AuthProvider>
        <Toaster
          position="top-center"
          gutter={8}
          toastOptions={{
            duration: 3000,
            style: {
              fontSize: "14px",
              color: "rgb(var(--color-ink))",
              background: "rgb(var(--color-surface))",
              border: "1px solid rgb(var(--color-line))",
              padding: "10px 14px",
            },
          }}
        />
      </QueryClientProvider>
    </DarkModeProvider>
  </StrictMode>,
);
