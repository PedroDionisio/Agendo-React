import { useState } from "react";
import { useNavigate } from "react-router-dom";
import toast from "react-hot-toast";
import { Download, LogOut, Trash2 } from "lucide-react";
import { useAuth } from "../../contexts/AuthContext";
import { exportData } from "../../utils/exportData";
import Button from "../Button";
import ChangePasswordForm from "./ChangePasswordForm";
import DeleteAccountDialog from "./DeleteAccountDialog";
import SettingsCard from "./SettingsCard";

function AccountSettings() {
  const { user, logoutEverywhere } = useAuth();
  const navigate = useNavigate();
  const [isLoggingOut, setIsLoggingOut] = useState(false);
  const [isExporting, setIsExporting] = useState(false);
  const [isDeleteOpen, setIsDeleteOpen] = useState(false);

  async function handleLogoutEverywhere() {
    setIsLoggingOut(true);
    try {
      await logoutEverywhere();
      toast.success("Sessão terminada em todos os dispositivos.");
      navigate("/login", { replace: true });
    } catch (err) {
      toast.error(err.message);
      setIsLoggingOut(false);
    }
  }

  async function handleExport() {
    setIsExporting(true);
    try {
      await exportData(user);
      toast.success("Dados exportados.");
    } catch {
      toast.error("Não foi possível exportar os dados.");
    } finally {
      setIsExporting(false);
    }
  }

  return (
    <div className="space-y-6">
      <SettingsCard
        title="Alterar palavra-passe"
        description="Por segurança, confirma primeiro a palavra-passe atual."
      >
        <ChangePasswordForm />
      </SettingsCard>

      <SettingsCard
        title="Sessões"
        description="Se entraste num computador que não é teu ou perdeste o telemóvel, termina a sessão em todo o lado. Vais ter de voltar a entrar neste dispositivo."
      >
        <Button
          variant="secondary"
          onClick={handleLogoutEverywhere}
          disabled={isLoggingOut}
        >
          <LogOut size={16} aria-hidden="true" />
          {isLoggingOut ? "A terminar..." : "Terminar todas as sessões"}
        </Button>
      </SettingsCard>

      <SettingsCard
        title="Os teus dados"
        description="Descarrega uma cópia de todas as tuas tarefas e áreas num ficheiro JSON."
      >
        <Button
          variant="secondary"
          onClick={handleExport}
          disabled={isExporting}
        >
          <Download size={16} aria-hidden="true" />
          {isExporting ? "A exportar..." : "Exportar os meus dados"}
        </Button>
      </SettingsCard>

      <SettingsCard
        tone="danger"
        title="Apagar conta"
        description="Apaga a tua conta, todas as tarefas, áreas e a foto de perfil. Não é possível desfazer."
      >
        <Button variant="danger" onClick={() => setIsDeleteOpen(true)}>
          <Trash2 size={16} aria-hidden="true" />
          Apagar conta
        </Button>
      </SettingsCard>

      <DeleteAccountDialog
        isOpen={isDeleteOpen}
        onClose={() => setIsDeleteOpen(false)}
      />
    </div>
  );
}

export default AccountSettings;
