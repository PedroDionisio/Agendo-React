import { Navigate, NavLink, useParams } from "react-router-dom";
import { KeyRound, SlidersHorizontal, Tags, User } from "lucide-react";
import MyAreas from "../components/MyAreas";
import Title from "../components/Title";
import AccountSettings from "../components/settings/AccountSettings";
import PreferencesSettings from "../components/settings/PreferencesSettings";
import Profile from "./Profile";

const SECTIONS = [
  {
    id: "perfil",
    path: "/definicoes",
    label: "Perfil",
    icon: User,
    element: <Profile />,
  },
  {
    id: "preferencias",
    path: "/definicoes/preferencias",
    label: "Preferências",
    icon: SlidersHorizontal,
    hasHeading: true,
    element: <PreferencesSettings />,
  },
  {
    id: "areas",
    path: "/definicoes/areas",
    label: "Áreas",
    icon: Tags,
    hasHeading: true,
    element: <MyAreas />,
  },
  {
    id: "conta",
    path: "/definicoes/conta",
    label: "Conta e segurança",
    icon: KeyRound,
    element: <AccountSettings />,
  },
];

function Settings() {
  const { section = "perfil" } = useParams();
  const current = SECTIONS.find((item) => item.id === section);

  if (!current) return <Navigate to="/definicoes" replace />;

  return (
    <div className="space-y-6">
      <Title>Definições</Title>

      <div className="flex flex-col gap-6 md:flex-row md:items-start">
        <nav
          aria-label="Secções das definições"
          className="md:w-52 md:shrink-0"
        >
          <ul className="grid grid-cols-2 gap-1 md:flex md:flex-col">
            {SECTIONS.map(({ id, path, label, icon: Icon }) => (
              <li key={id}>
                <NavLink
                  to={path}
                  end
                  className={({ isActive }) =>
                    `flex min-h-[40px] items-center gap-2 rounded-md px-3 text-sm font-medium transition-colors ${
                      isActive
                        ? "bg-line/70 text-ink"
                        : "text-muted hover:bg-line/50 hover:text-ink"
                    }`
                  }
                >
                  <Icon size={16} aria-hidden="true" className="shrink-0" />
                  {label}
                </NavLink>
              </li>
            ))}
          </ul>
        </nav>

        <div className="min-w-0 flex-1">
          {!current.hasHeading && (
            <h2 className="sr-only">{current.label}</h2>
          )}
          {current.element}
        </div>
      </div>
    </div>
  );
}

export default Settings;
