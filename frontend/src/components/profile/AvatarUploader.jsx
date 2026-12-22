import { useEffect, useRef, useState } from "react";
import Avatar from "../ui/Avatar";
import Alert from "../ui/Alert";
import { useAuth } from "../../hooks/useAuth";
import { removeAvatar, uploadAvatar } from "../../api/profile";

const ALLOWED_TYPES = ["image/jpeg", "image/png", "image/webp"];
const MAX_SIZE = 2 * 1024 * 1024;

export default function AvatarUploader() {
  const { user, isAdmin, updateUser } = useAuth();
  const fileInputRef = useRef(null);
  const [file, setFile] = useState(null);
  const [preview, setPreview] = useState("");
  const [error, setError] = useState("");
  const [notice, setNotice] = useState("");
  const [busy, setBusy] = useState(false);

  useEffect(() => {
    return () => {
      if (preview) URL.revokeObjectURL(preview);
    };
  }, [preview]);

  function clearFile() {
    setFile(null);
    setPreview("");
    if (fileInputRef.current) {
      fileInputRef.current.value = "";
    }
  }

  function handleChoose(event) {
    const chosen = event.target.files?.[0];
    setError("");
    setNotice("");

    if (!chosen) {
      clearFile();
      return;
    }
    if (!ALLOWED_TYPES.includes(chosen.type)) {
      clearFile();
      setError("Choose a JPG, PNG, or WebP image.");
      return;
    }
    if (chosen.size > MAX_SIZE) {
      clearFile();
      setError("The image must be smaller than 2 MB.");
      return;
    }

    if (preview) URL.revokeObjectURL(preview);
    setFile(chosen);
    setPreview(URL.createObjectURL(chosen));
  }

  async function handleUpload() {
    if (!file) return;
    setBusy(true);
    setError("");
    setNotice("");

    try {
      const form = new FormData();
      form.append("avatar", file);
      const data = await uploadAvatar(form);
      updateUser(data.user);
      clearFile();
      setNotice("Profile picture updated.");
    } catch (err) {
      setError(err.message || "Could not upload profile picture.");
    } finally {
      setBusy(false);
    }
  }

  async function handleRemove() {
    setBusy(true);
    setError("");
    setNotice("");

    try {
      const data = await removeAvatar();
      updateUser(data.user);
      clearFile();
      setNotice("Profile picture removed.");
    } catch (err) {
      setError(err.message || "Could not remove profile picture.");
    } finally {
      setBusy(false);
    }
  }

  return (
    <div className="flex flex-col items-center gap-4">
      {notice && (
        <div className="w-full">
          <Alert type="success">{notice}</Alert>
        </div>
      )}
      {error && (
        <div className="w-full">
          <Alert type="error">{error}</Alert>
        </div>
      )}

      <div className="relative size-28">
        {preview ? (
          <img
            src={preview}
            alt="Preview of selected profile picture"
            className="size-28 rounded-full object-cover ring-2 ring-brand-600"
          />
        ) : (
          <Avatar user={user} size="xl" />
        )}
        <span
          className="absolute top-2 -right-0.5 flex size-8 items-center justify-center rounded-full border border-[#e9e7ef] bg-white text-[#4a3fe5] shadow-xs"
          title={isAdmin ? "Admin account" : "Verified account"}
        >
          <span className="material-icons text-[18px]" aria-hidden="true">
            verified
          </span>
        </span>
      </div>

      <p className="text-center text-xs font-medium text-[#464555]">
        {isAdmin
          ? "Optional for admin accounts. JPG, PNG, or WebP up to 2 MB."
          : "Required for member accounts. JPG, PNG, or WebP up to 2 MB."}
      </p>

      <input
        ref={fileInputRef}
        type="file"
        accept="image/jpeg,image/png,image/webp"
        onChange={handleChoose}
        aria-label="Choose a profile picture"
        className="hidden"
      />

      <div className="flex w-full flex-col gap-2.5">
        <button
          type="button"
          onClick={() => fileInputRef.current?.click()}
          disabled={busy}
          className="inline-flex h-10 w-full cursor-pointer items-center justify-center gap-2 rounded-lg border border-[#c7c4d8] bg-white px-4 text-sm font-medium text-[#4a3fe5] transition-colors hover:border-[#4a3fe5] hover:bg-[#f6f5ff] disabled:opacity-60"
        >
          <span>{file ? "Choose Different Photo" : "Change Avatar"}</span>
          <span className="material-icons text-[18px]" aria-hidden="true">
            photo_camera
          </span>
        </button>

        {file && (
          <button
            type="button"
            onClick={handleUpload}
            disabled={busy}
            className="inline-flex h-10 w-full cursor-pointer items-center justify-center gap-2 rounded-lg bg-[#645cff] px-4 text-sm font-medium text-white transition-colors hover:bg-[#4a3fe5] disabled:opacity-60"
          >
            <span>{busy ? "Uploading..." : "Upload Picture"}</span>
            <span className="material-icons text-[18px]" aria-hidden="true">
              cloud_upload
            </span>
          </button>
        )}

        {isAdmin && user?.avatar_path && (
          <button
            type="button"
            onClick={handleRemove}
            disabled={busy}
            className="inline-flex h-8 w-full cursor-pointer items-center justify-center gap-1.5 rounded-lg px-4 text-xs font-medium text-[#464555] transition-colors hover:bg-[#f3f3f7] disabled:opacity-50"
          >
            <span>Remove Photo</span>
            <span className="material-icons text-[16px]" aria-hidden="true">
              delete
            </span>
          </button>
        )}
      </div>
    </div>
  );
}
