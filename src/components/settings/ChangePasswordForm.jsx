import { useState } from "react";
import toast from "react-hot-toast";
import { useAuth } from "../../contexts/AuthContext";
import {
  MIN_PASSWORD_LENGTH,
  validatePassword,
} from "../../utils/validatePassword";
import Button from "../Button";
import ErrorMessage from "../ErrorMessage";
import FormField from "../FormField";

function ChangePasswordForm() {
  const { changePassword } = useAuth();
  const [currentPassword, setCurrentPassword] = useState("");
  const [newPassword, setNewPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [error, setError] = useState("");
  const [isSaving, setIsSaving] = useState(false);

  async function handleSubmit(e) {
    e.preventDefault();

    if (!currentPassword) {
      setError("Escreve a palavra-passe atual.");
      return;
    }
    const validationError = validatePassword(newPassword, confirmPassword);
    if (validationError) {
      setError(validationError);
      return;
    }
    if (newPassword === currentPassword) {
      setError("A nova palavra-passe tem de ser diferente da atual.");
      return;
    }

    setError("");
    setIsSaving(true);
    try {
      await changePassword({ currentPassword, newPassword });
      toast.success("Palavra-passe alterada.");
      setCurrentPassword("");
      setNewPassword("");
      setConfirmPassword("");
    } catch (err) {
      setError(err.message);
    } finally {
      setIsSaving(false);
    }
  }

  return (
    <form onSubmit={handleSubmit} noValidate className="space-y-4">
      <FormField
        label="Palavra-passe atual"
        id="current-password"
        type="password"
        autoComplete="current-password"
        value={currentPassword}
        onChange={(e) => setCurrentPassword(e.target.value)}
      />
      <div className="space-y-1.5">
        <FormField
          label="Nova palavra-passe"
          id="new-password"
          type="password"
          autoComplete="new-password"
          aria-describedby="new-password-hint"
          value={newPassword}
          onChange={(e) => setNewPassword(e.target.value)}
        />
        <p id="new-password-hint" className="text-xs text-muted">
          Mínimo de {MIN_PASSWORD_LENGTH} caracteres.
        </p>
      </div>
      <FormField
        label="Confirmar nova palavra-passe"
        id="confirm-new-password"
        type="password"
        autoComplete="new-password"
        value={confirmPassword}
        onChange={(e) => setConfirmPassword(e.target.value)}
      />

      {error && <ErrorMessage>{error}</ErrorMessage>}

      <div className="flex justify-end">
        <Button disabled={isSaving} className="w-full sm:w-auto">
          {isSaving ? "A alterar..." : "Alterar palavra-passe"}
        </Button>
      </div>
    </form>
  );
}

export default ChangePasswordForm;
