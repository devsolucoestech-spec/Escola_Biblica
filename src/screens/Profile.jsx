import { useRef, useState } from "react";
import { BadgeCheck, Camera, ChevronLeft, Expand, ImagePlus, KeyRound, Mail, ShieldCheck, Trash2 } from "lucide-react";
import { AvatarFace } from "../shell";

const PASSWORD_KEY = "sas.password";
const INITIAL_PASSWORD = "escola123";

function readStoredPassword() {
  return localStorage.getItem(PASSWORD_KEY) || INITIAL_PASSWORD;
}

function passwordError(next, confirm) {
  if (next.length < 8) return "A nova senha deve ter pelo menos 8 caracteres.";
  if (!/[A-Za-z]/.test(next) || !/\d/.test(next)) return "Use letras e números na nova senha.";
  if (next !== confirm) return "A confirmação não confere com a nova senha.";
  return "";
}

function readPhoto(file) {
  if (!file) return Promise.resolve(null);
  if (!["image/png", "image/jpeg", "image/webp"].includes(file.type)) {
    return Promise.reject(new Error("Use JPG, PNG ou WEBP."));
  }
  if (file.size > 4 * 1024 * 1024) {
    return Promise.reject(new Error("A imagem deve ter até 4 MB."));
  }
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => resolve(String(reader.result));
    reader.onerror = () => reject(new Error("Não foi possível ler a imagem."));
    reader.readAsDataURL(file);
  });
}

export function ProfileScreen({ viewer, onChange, onBack, onToast }) {
  const inputRef = useRef(null);
  const [viewingPhoto, setViewingPhoto] = useState(false);
  const [emailDraft, setEmailDraft] = useState(null);
  const [currentPassword, setCurrentPassword] = useState("");
  const [nextPassword, setNextPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");

  const email = emailDraft ?? viewer.email;

  async function onPickPhoto(file) {
    try {
      const photoUrl = await readPhoto(file);
      if (!photoUrl) return;
      onChange({ photoUrl });
      onToast("Foto de perfil atualizada.");
    } catch (error) {
      onToast(error instanceof Error ? error.message : "Não foi possível atualizar a foto.");
    }
  }

  function saveEmail(event) {
    event.preventDefault();
    const value = email.trim().toLowerCase();
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value)) {
      onToast("Informe um e-mail válido.");
      return;
    }
    onChange({ email: value });
    setEmailDraft(null);
    onToast("E-mail atualizado.");
  }

  function savePassword(event) {
    event.preventDefault();
    const error = passwordError(nextPassword, confirmPassword);
    if (error) {
      onToast(error);
      return;
    }
    if (!currentPassword) {
      onToast("Informe a senha atual.");
      return;
    }
    if (currentPassword !== readStoredPassword()) {
      onToast("A senha atual não confere.");
      return;
    }
    localStorage.setItem(PASSWORD_KEY, nextPassword);
    setCurrentPassword("");
    setNextPassword("");
    setConfirmPassword("");
    onToast("Senha atualizada.");
  }

  return (
    <div className="profile-page page-enter">
      {onBack && (
        <button type="button" className="page-back profile-back" onClick={onBack}>
          <ChevronLeft size={16} />
          Voltar
        </button>
      )}
      <section className="profile-hero">
        <div className="soaco-profile-banner" aria-hidden="true">
          <svg viewBox="0 0 400 400">
            <polygon points="200,30 350,115 350,285 200,370 50,285 50,115" />
            <polygon points="200,70 310,135 310,265 200,330 90,265 90,135" />
          </svg>
        </div>
        <div className="profile-hero-body">
          <div className="profile-identity">
            <div className="profile-photo">
              <button
                type="button"
                className="profile-photo-hit"
                aria-label={viewer.photoUrl ? "Ampliar foto de perfil" : "Adicionar foto de perfil"}
                onClick={() => setViewingPhoto(true)}
              >
                <AvatarFace viewer={viewer} large />
                <span className="profile-photo-hover">{viewer.photoUrl ? <Expand size={22} /> : <Camera size={22} />}</span>
              </button>
              <button type="button" className="profile-camera" aria-label="Foto de perfil" onClick={() => setViewingPhoto(true)}>
                <Camera size={14} />
              </button>
              <input
                ref={inputRef}
                type="file"
                accept="image/png,image/jpeg,image/webp"
                hidden
                onChange={(event) => {
                  const file = event.target.files?.[0];
                  event.target.value = "";
                  if (file) onPickPhoto(file);
                }}
              />
            </div>
            <div>
              <div className="profile-name">
                <h1>{viewer.name}</h1>
                <BadgeCheck size={18} />
              </div>
              <p className="profile-role">{[viewer.jobTitle, viewer.groupName].filter(Boolean).join(" · ")}</p>
            </div>
          </div>
        </div>
      </section>

      <article className="panel profile-card profile-account">
        <div className="profile-card-title">
          <ShieldCheck size={18} />
          <h2>Conta e segurança</h2>
        </div>
        <form onSubmit={saveEmail}>
          <p className="profile-label"><Mail size={15} /> E-mail de acesso</p>
          <div className="profile-email-row">
            <input type="email" value={email} onChange={(event) => setEmailDraft(event.target.value)} aria-label="E-mail de acesso" />
            <button type="submit" className="outline-button" disabled={email.trim().toLowerCase() === viewer.email}>Salvar</button>
          </div>
        </form>
        <form onSubmit={savePassword}>
          <p className="profile-label"><KeyRound size={15} /> Trocar senha</p>
          <input type="password" autoComplete="current-password" placeholder="Senha atual" aria-label="Senha atual" value={currentPassword} onChange={(event) => setCurrentPassword(event.target.value)} />
          <input type="password" autoComplete="new-password" placeholder="Nova senha" aria-label="Nova senha" value={nextPassword} onChange={(event) => setNextPassword(event.target.value)} />
          <input type="password" autoComplete="new-password" placeholder="Confirmar nova senha" aria-label="Confirmar nova senha" value={confirmPassword} onChange={(event) => setConfirmPassword(event.target.value)} />
          <button type="submit" className="primary-button">Atualizar senha</button>
          <p className="profile-hint">Senha inicial deste protótipo: escola123</p>
        </form>
      </article>

      {viewingPhoto && (
        <div className="modal-backdrop" onMouseDown={() => setViewingPhoto(false)}>
          <div className="profile-modal" onMouseDown={(event) => event.stopPropagation()}>
            <div className="modal-head">
              <div><p className="d-eyebrow">Conta</p><h2>Foto de perfil</h2></div>
              <button type="button" onClick={() => setViewingPhoto(false)} aria-label="Fechar">×</button>
            </div>
            {viewer.photoUrl ? (
              <img className="profile-photo-large" src={viewer.photoUrl} alt={`Foto de ${viewer.name}`} />
            ) : (
              <div className="profile-photo-empty"><AvatarFace viewer={viewer} large /></div>
            )}
            <p className="profile-hint">JPG, PNG ou WEBP até 4 MB. A imagem é mostrada em quadrado.</p>
            <div className="profile-modal-actions">
              {viewer.photoUrl && (
                <button
                  type="button"
                  className="soft-danger"
                  onClick={() => {
                    onChange({ photoUrl: null });
                    setViewingPhoto(false);
                    onToast("Foto removida.");
                  }}
                >
                  <Trash2 size={16} /> Remover foto
                </button>
              )}
              <button type="button" className="primary-button" onClick={() => inputRef.current?.click()}>
                <ImagePlus size={16} /> {viewer.photoUrl ? "Substituir foto" : "Enviar foto"}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
