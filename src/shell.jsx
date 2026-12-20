import { useEffect, useRef, useState } from "react";
import { createPortal } from "react-dom";
import { ChevronDown, LogOut, Menu, Moon, PanelLeftClose, PanelLeftOpen, ShieldCheck, Sun, UserRound } from "lucide-react";
import { firstTwoNames, initialsFrom } from "./data";
import { avatarSrc } from "./avatars";
import { FloatingDockVertical } from "./floatingDock";

export function useIsMobile(query = "(max-width: 900px)") {
  const [mobile, setMobile] = useState(() => window.matchMedia(query).matches);
  useEffect(() => {
    const media = window.matchMedia(query);
    const onChange = () => setMobile(media.matches);
    media.addEventListener("change", onChange);
    return () => media.removeEventListener("change", onChange);
  }, [query]);
  return mobile;
}

// Marca: Bíblia fechada (cruz vazada na capa, bloco de páginas embaixo) usando um capelo com pingente.
// O livro usa currentColor; o capelo usa --brand-mark-cap (cai em currentColor se não for definida).
export function BootScreen({ leaving = false }) {
  return createPortal(
    <div className={leaving ? "boot-screen is-leaving" : "boot-screen"} role="status" aria-live="polite" aria-label="Carregando">
      <div className="boot-scene">
        <div className="boot-spin">
          <div className="boot-face">
            <BrandMark className="boot-mark" />
          </div>
          <div className="boot-face boot-face-back">
            <BrandMark className="boot-mark" />
          </div>
          <span className="boot-edge" />
        </div>
      </div>
    </div>,
    document.body,
  );
}

export function BrandMark({ label, className = "brand-mark" }) {
  const a11y = label ? { role: "img", "aria-label": label } : { "aria-hidden": true };
  const cap = "var(--brand-mark-cap, currentColor)";
  return (
    <svg className={className} viewBox="0 0 32 32" width="32" height="32" fill="none" focusable="false" {...a11y}>
      <path
        fill="currentColor"
        fillRule="evenodd"
        d="M7.5 10.65 16 13.5l8.5-2.85V26.2H10.6a1.1 1.1 0 0 0 0 2.2h13.9v1.1a1 1 0 0 1-1 1H10.3a2.8 2.8 0 0 1-2.8-2.8ZM14.9 15.6h2.2v2.3h2.5v2.2h-2.5v4.3h-2.2v-4.3h-2.5v-2.2h2.5Z"
      />
      <g stroke={cap} strokeLinecap="round" strokeLinejoin="round">
        <path fill={cap} strokeWidth="1.6" d="M16 2.9 28.5 7.1 16 11.3 3.5 7.1Z" />
        <path strokeWidth="1.4" d="M28.5 7.1V14" />
        <path strokeWidth="2.8" d="M28.5 15.4v2" />
      </g>
    </svg>
  );
}

export function Sidebar({
  active,
  onNavigate,
  platformItems,
  governanceItems,
  collapsed,
  onToggleCollapsed,
  mobileOpen,
  onCloseMobile,
  schoolName,
}) {
  const mobile = useIsMobile();
  const expanded = mobile ? true : !collapsed;
  const churchName = String(schoolName || "").trim() || "Painel";

  useEffect(() => {
    if (!mobile || !mobileOpen) return undefined;
    const previous = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    const onKey = (event) => {
      if (event.key === "Escape") onCloseMobile();
    };
    document.addEventListener("keydown", onKey);
    return () => {
      document.body.style.overflow = previous;
      document.removeEventListener("keydown", onKey);
    };
  }, [mobile, mobileOpen, onCloseMobile]);

  function go(id) {
    onNavigate(id);
    if (mobile) onCloseMobile();
  }

  const dockItems = [
    ...platformItems.map(([id, title, Icon]) => ({ id, title, Icon })),
    ...(platformItems.length && governanceItems.length ? [{ separator: true, title: "Governança" }] : []),
    ...governanceItems.map(([id, title, Icon]) => ({ id, title, Icon })),
  ];

  return (
    <>
      <button
        type="button"
        className={mobileOpen ? "drawer-scrim is-open" : "drawer-scrim"}
        aria-label="Fechar menu"
        tabIndex={mobileOpen ? 0 : -1}
        onClick={onCloseMobile}
      />
      <aside className={`sidebar${expanded ? "" : " is-collapsed"}${mobileOpen ? " is-open" : ""}`} data-expanded={expanded}>
        <div className="soaco-brand-slot">
          <button type="button" className="brand-lockup" onClick={() => go("home")} aria-label="Início">
            <BrandMark label={expanded ? undefined : "Escola"} />
            <span className="brand-word">
              <strong>Escola</strong>
              <small title={churchName}>{churchName}</small>
            </span>
          </button>
        </div>

        {expanded ? (
        <nav className="soaco-nav-scroll">
          {platformItems.length > 0 && (
            <>
              <p className="soaco-section-title">Plataforma</p>
              <div className="soaco-nav-group">
                {platformItems.map(([id, label, Icon]) => (
                  <button
                    key={id}
                    type="button"
                    title={label}
                    className={active === id ? "soaco-nav-item is-active" : "soaco-nav-item"}
                    onClick={() => go(id)}
                  >
                    <Icon size={20} strokeWidth={1.7} className="soaco-nav-glyph" />
                    <span className="soaco-nav-label">{label}</span>
                  </button>
                ))}
              </div>
            </>
          )}

          {governanceItems.length > 0 && (
            <div className="soaco-admin-block">
              <p className="soaco-section-title">Governança</p>
              <div className="soaco-nav-group">
                {governanceItems.map(([id, label, Icon]) => (
                  <button
                    key={id}
                    type="button"
                    title={label}
                    className={active === id ? "soaco-nav-item is-active" : "soaco-nav-item"}
                    onClick={() => go(id)}
                  >
                    <Icon size={20} strokeWidth={1.7} className="soaco-nav-glyph" />
                    <span className="soaco-nav-label">{label}</span>
                  </button>
                ))}
              </div>
              <p className="soaco-admin-note">
                <ShieldCheck size={12} /> Acesso de gestão
              </p>
            </div>
          )}
        </nav>
        ) : (
          <nav className="menu-dock-slot" aria-label="Menu recolhido">
            <FloatingDockVertical items={dockItems} active={active} onSelect={go} />
          </nav>
        )}

        <div className="sidebar-collapse">
          <button
            type="button"
            className="soaco-nav-item"
            onClick={onToggleCollapsed}
            title={expanded ? "Recolher menu" : "Expandir menu"}
            aria-label={expanded ? "Recolher menu" : "Expandir menu"}
          >
            {expanded ? <PanelLeftClose size={20} strokeWidth={1.7} /> : <PanelLeftOpen size={20} strokeWidth={1.7} />}
            <span className="soaco-nav-label">Recolher menu</span>
          </button>
        </div>
      </aside>
    </>
  );
}

export function AppHeader({ schoolName, viewer, theme, onToggleTheme, onOpenMenu, onOpenProfile, onLogout }) {
  const [open, setOpen] = useState(false);
  const box = useRef(null);

  useEffect(() => {
    if (!open) return undefined;
    const onPointer = (event) => {
      if (!box.current?.contains(event.target)) setOpen(false);
    };
    const onKey = (event) => {
      if (event.key === "Escape") setOpen(false);
    };
    document.addEventListener("pointerdown", onPointer);
    document.addEventListener("keydown", onKey);
    return () => {
      document.removeEventListener("pointerdown", onPointer);
      document.removeEventListener("keydown", onKey);
    };
  }, [open]);

  return (
    <header className="soaco-header-glass">
      <div className="app-header-row">
        <button type="button" className="header-icon mobile-only" aria-label="Abrir menu" onClick={onOpenMenu}>
          <Menu size={18} />
        </button>
        <p className="header-school">{schoolName}</p>
        <div className="header-tools">
          <button
            type="button"
            className={theme === "black" ? "theme-toggle is-black" : "theme-toggle"}
            aria-pressed={theme === "black"}
            aria-label={theme === "black" ? "Usar tema claro" : "Usar tema black"}
            onClick={onToggleTheme}
          >
            {theme === "black" ? <Sun size={16} /> : <Moon size={16} />}
            <span>{theme === "black" ? "Claro" : "Black"}</span>
          </button>
          <div className="header-account" ref={box}>
          <button
            type="button"
            className={open ? "account-trigger is-open" : "account-trigger"}
            aria-label="Menu da conta"
            aria-expanded={open}
            onClick={() => setOpen((value) => !value)}
          >
            <span className="account-copy">
              <strong>{firstTwoNames(viewer.name)}</strong>
              <small>{viewer.jobTitle}</small>
            </span>
            <AvatarFace viewer={viewer} />
            <ChevronDown size={16} className={open ? "chevron is-open" : "chevron"} />
          </button>
          {open && (
            <div className="account-menu" role="menu">
              <div className="account-menu-head">
                <p>{viewer.name}</p>
                <small>{viewer.groupName} · {viewer.jobTitle}</small>
              </div>
              <button
                type="button"
                role="menuitem"
                onClick={() => {
                  setOpen(false);
                  onOpenProfile();
                }}
              >
                <UserRound size={16} /> Meu perfil
              </button>
              <button
                type="button"
                role="menuitem"
                className="danger"
                onClick={() => {
                  setOpen(false);
                  onLogout();
                }}
              >
                <LogOut size={16} /> Sair
              </button>
            </div>
          )}
          </div>
        </div>
      </div>
    </header>
  );
}

function AvatarFace({ viewer, large = false }) {
  const base = large ? "avatar-face xl" : "avatar-face";
  const src = viewer.photoUrl || avatarSrc(viewer.avatar);
  if (src) {
    return <img className={base} src={src} alt="" />;
  }
  return <span className={`${base} letters`}>{viewer.initials || initialsFrom(viewer.name ?? "")}</span>;
}

export { AvatarFace };
