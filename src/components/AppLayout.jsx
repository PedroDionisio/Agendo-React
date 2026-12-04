import { Outlet, useLocation } from "react-router-dom";
import Header from "./Header";

function AppLayout() {
  const { pathname } = useLocation();
  const width = pathname.startsWith("/definicoes") ? "max-w-4xl" : "max-w-2xl";

  return (
    <div className="min-h-screen bg-canvas">
      <Header />
      <main className={`mx-auto w-full ${width} px-4 py-8 sm:px-6 sm:py-12`}>
        <Outlet />
      </main>
    </div>
  );
}

export default AppLayout;
