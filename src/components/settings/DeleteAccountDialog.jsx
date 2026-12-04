import { useState } from "react";
import { useNavigate } from "react-router-dom";
import toast from "react-hot-toast";
import { useAuth } from "../../contexts/AuthContext";
import { inputClass } from "../../utils/styles";
import ConfirmDialog from "../ConfirmDialog";
import ErrorMessage from "../ErrorMessage";

function DeleteAccountDialog({ isOpen, onClose }) {
  const { user, deleteAccount } = useAuth();
  const navigate = useNavigate();
  const [typedEmail, setTypedEmail] = useState("");
  const [error, setError] = useState("");
  const [isDeleting, setIsDeleting] = useState(false);

  const matches = typedEmail.trim().toLowerCase() === user.email.toLowerCase();

  function handleClose() {
    setTypedEmail("");
    setError("");
    onClose();
  }

  async function handleConfirm() {
    setError("");
    setIsDeleting(true);
    try {
      await deleteAccount();
      toast.success("A tua conta foi apagada.");
      navigate("/login", { replace: true });
    } catch (err) {
      setError(err.message);
      setIsDeleting(false);
    }
  }

  return (
    <ConfirmDialog
      isOpen={isOpen}
      title="Apagar a tua conta?"
      confirmLabel={isDeleting ? "A apagar..." : "Apagar conta definitivamente"}
      isLoading={isDeleting}
      isConfirmDisabled={!matches}
      onConfirm={handleConfirm}
      onCancel={handleClose}
    >
      <p>
        Vais perder todas as tarefas, áreas e a foto de perfil. Esta ação não
        pode ser desfeita.
      </p>
      <p>Se quiseres guardar uma cópia, exporta primeiro os teus dados.</p>
      <div className="space-y-1.5">
        <label htmlFor="confirm-email" className="block font-medium text-ink">
          Para confirmar, escreve o teu email:{" "}
          <span className="font-semibold">{user.email}</span>
        </label>
        <input
          id="confirm-email"
          type="email"
          autoComplete="off"
          value={typedEmail}
          onChange={(e) => setTypedEmail(e.target.value)}
          className={inputClass}
        />
      </div>
      {error && <ErrorMessage>{error}</ErrorMessage>}
    </ConfirmDialog>
  );
}

export default DeleteAccountDialog;
