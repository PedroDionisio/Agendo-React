import { render } from "@testing-library/react";
import { MemoryRouter, Route, Routes, useLocation } from "react-router-dom";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { Toaster } from "react-hot-toast";
import { AuthProvider } from "../contexts/AuthContext";
import { DarkModeProvider } from "../contexts/DarkModeContext";
import ProtectedRoute from "../components/ProtectedRoute";
import { supabase } from "../services/supabase";
import { db, PASSWORD } from "./db";

function CurrentPage() {
  const location = useLocation();
  return <p data-testid="pagina-atual">{location.pathname}</p>;
}

export async function loginAs(email = "ana@x.pt") {
  const { error } = await supabase.auth.signInWithPassword({
    email,
    password: db.passwords[email] ?? PASSWORD,
  });
  if (error) throw error;
}

export async function renderWithProviders(
  ui,
  { route = "/", path = "/", user = "ana@x.pt", isProtected = true } = {},
) {
  await supabase.auth.signOut({ scope: "local" });
  if (user) await loginAs(user);

  const queryClient = new QueryClient({
    defaultOptions: { queries: { retry: false }, mutations: { retry: false } },
  });

  const element = isProtected ? <ProtectedRoute>{ui}</ProtectedRoute> : ui;

  return render(
    <QueryClientProvider client={queryClient}>
      <DarkModeProvider>
        <AuthProvider>
          <MemoryRouter initialEntries={[route]}>
            <Routes>
              <Route path={path} element={element} />
              <Route path="*" element={null} />
            </Routes>
            <CurrentPage />
          </MemoryRouter>
          <Toaster />
        </AuthProvider>
      </DarkModeProvider>
    </QueryClientProvider>,
  );
}
