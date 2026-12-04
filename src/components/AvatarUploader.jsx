import { useRef, useState } from "react";
import toast from "react-hot-toast";
import { ImagePlus } from "lucide-react";
import { useAuth } from "../contexts/AuthContext";
import { AVATAR_ACCEPT, prepareAvatar } from "../utils/avatarImage";
import Button from "./Button";
import ErrorMessage from "./ErrorMessage";

function AvatarUploader() {
  const { user, uploadAvatar, removeAvatar } = useAuth();
  const inputRef = useRef(null);
  const [status, setStatus] = useState("idle");
  const [error, setError] = useState("");

  const hasPhoto = Boolean(user.avatarUrl);
  const isBusy = status !== "idle";

  async function handleFileChange(e) {
    const file = e.target.files[0];
    e.target.value = "";
    if (!file) return;

    setError("");
    setStatus("uploading");

    try {
      const image = await prepareAvatar(file);
      await uploadAvatar(image);
      toast.success(hasPhoto ? "Foto alterada." : "Foto adicionada.");
    } catch (err) {
      setError(err.message);
    } finally {
      setStatus("idle");
    }
  }

  async function handleRemove() {
    setError("");
    setStatus("removing");

    try {
      await removeAvatar();
      toast.success("Foto removida.");
    } catch (err) {
      setError(err.message);
    } finally {
      setStatus("idle");
    }
  }

  return (
    <div className="space-y-2">
      <div className="flex flex-wrap items-center justify-center gap-2 sm:justify-start">
        <input
          ref={inputRef}
          type="file"
          accept={AVATAR_ACCEPT}
          onChange={handleFileChange}
          hidden
        />
        <Button
          variant="secondary"
          className="px-3 py-1.5"
          onClick={() => inputRef.current.click()}
          disabled={isBusy}
        >
          <ImagePlus size={16} aria-hidden="true" />
          {status === "uploading"
            ? "A enviar..."
            : hasPhoto
              ? "Alterar foto"
              : "Adicionar foto"}
        </Button>
        {hasPhoto && (
          <Button
            variant="ghost"
            className="px-3 py-1.5"
            onClick={handleRemove}
            disabled={isBusy}
          >
            {status === "removing" ? "A remover..." : "Remover foto"}
          </Button>
        )}
      </div>
      <p className="text-xs text-muted">JPG, PNG ou WebP, até 5 MB.</p>
      {error && <ErrorMessage>{error}</ErrorMessage>}
    </div>
  );
}

export default AvatarUploader;
