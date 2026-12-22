import * as React from "react";
import { createPortal } from "react-dom";
import { Link, useRouterState } from "@tanstack/react-router";
import {
  ArrowRightIcon,
  ArrowUpRightIcon,
  MailIcon,
  MenuIcon,
  PhoneIcon,
  XIcon,
} from "lucide-react";
import { useAssistant } from "@/components/assistant/AssistantProvider";
import { Button } from "@/components/ui/button";
import { useActiveSection } from "@/hooks/use-active-section";
import {
  CONTACT_EMAIL,
  NAV_SECTIONS,
  PHONE_DISPLAY,
  PHONE_TEL,
  SITE_NAME,
} from "@/lib/site";
import { cn } from "@/lib/utils";
import { LogoPlaque } from "./LogoPlaque";

const SECTION_IDS = NAV_SECTIONS.map((section) => section.id);

function HeaderLogo({ className }: { className?: string }) {
  return <LogoPlaque className={className} alt="" />;
}

export function Header() {
  const [menuOpen, setMenuOpen] = React.useState(false);
  const { open } = useAssistant();
  const activeSection = useActiveSection(SECTION_IDS);
  const pathname = useRouterState({
    select: (state) => state.location.pathname,
  });
  const menuButtonRef = React.useRef<HTMLButtonElement>(null);
  const menuPanelRef = React.useRef<HTMLDivElement>(null);
  const onHome = pathname === "/";
  const activeId = onHome ? activeSection : "";

  React.useEffect(() => {
    setMenuOpen(false);
  }, [pathname]);

  React.useEffect(() => {
    if (!menuOpen) return;

    const panel = menuPanelRef.current;
    const previousOverflow = document.body.style.overflow;
    const previousFocus =
      document.activeElement instanceof HTMLElement
        ? document.activeElement
        : null;
    document.body.style.overflow = "hidden";

    const focusableSelector =
      'a[href], button:not([disabled]), input:not([disabled]), [tabindex]:not([tabindex="-1"])';
    const focusables = panel
      ? Array.from(panel.querySelectorAll<HTMLElement>(focusableSelector))
      : [];
    focusables[0]?.focus();

    function handleKeyDown(event: KeyboardEvent) {
      if (event.key === "Escape") {
        event.preventDefault();
        setMenuOpen(false);
        return;
      }
      if (event.key !== "Tab" || !panel) return;
      const items = Array.from(
        panel.querySelectorAll<HTMLElement>(focusableSelector),
      ).filter((item) => item.offsetParent !== null);
      if (items.length === 0) return;
      const first = items[0];
      const last = items[items.length - 1];
      if (event.shiftKey && document.activeElement === first) {
        event.preventDefault();
        last.focus();
      } else if (!event.shiftKey && document.activeElement === last) {
        event.preventDefault();
        first.focus();
      }
    }

    document.addEventListener("keydown", handleKeyDown);
    return () => {
      document.removeEventListener("keydown", handleKeyDown);
      document.body.style.overflow = previousOverflow;
      const fallback = menuButtonRef.current ?? previousFocus;
      fallback?.focus();
    };
  }, [menuOpen]);

  function openAssistant(trigger: HTMLElement | null) {
    setMenuOpen(false);
    open({ trigger });
  }

  return (
    <header className="sticky top-0 z-40 border-b border-ink/8 bg-ivory/88 backdrop-blur-xl">
      <div className="container-x flex h-[var(--header-h)] items-center justify-between gap-4">
        <Link
          to="/"
          className="inline-flex min-h-11 items-center gap-2.5"
          aria-label={`${SITE_NAME} — Accueil`}
          onClick={() => setMenuOpen(false)}
        >
          <HeaderLogo className="h-9 sm:h-11" />
          <span className="flex flex-col leading-none">
            <span className="text-[0.8125rem] font-semibold tracking-[0.1em] text-ink sm:text-[0.9375rem]">
              AHOTON SERVICES
            </span>
            <span className="mt-1 hidden text-[0.625rem] font-medium tracking-[0.14em] text-ink/50 uppercase sm:block">
              Gbodjè, Abomey-Calavi
            </span>
          </span>
        </Link>

        <nav aria-label="Navigation principale" className="hidden lg:block">
          <ul className="flex items-center gap-5 xl:gap-8">
            {NAV_SECTIONS.map((section) => {
              const isActive = activeId === section.id;
              return (
                <li key={section.id}>
                  <Link
                    to="/"
                    hash={section.id}
                    aria-current={isActive ? "location" : undefined}
                    className={cn(
                      "relative inline-flex min-h-11 items-center text-sm font-medium whitespace-nowrap transition-colors xl:text-[0.9375rem]",
                      isActive ? "text-ink" : "text-ink/60 hover:text-ink",
                    )}
                  >
                    {section.label}
                    <span
                      aria-hidden="true"
                      className={cn(
                        "absolute inset-x-0 bottom-1.5 mx-auto size-1.5 rounded-full bg-orange transition-transform duration-300",
                        isActive ? "scale-100" : "scale-0",
                      )}
                    />
                  </Link>
                </li>
              );
            })}
          </ul>
        </nav>

        <div className="flex items-center gap-2">
          <Button
            type="button"
            className="hidden lg:inline-flex"
            onClick={(event) => openAssistant(event.currentTarget)}
          >
            Décrire mon projet
            <ArrowRightIcon aria-hidden="true" />
          </Button>
          <button
            ref={menuButtonRef}
            type="button"
            className="inline-flex size-11 items-center justify-center rounded-full border border-ink/15 text-ink transition-colors hover:border-navy hover:bg-white lg:hidden"
            aria-expanded={menuOpen}
            aria-controls="menu-mobile"
            aria-label="Ouvrir le menu"
            onClick={() => setMenuOpen(true)}
          >
            <MenuIcon className="size-5" aria-hidden="true" />
          </button>
        </div>
      </div>

      {menuOpen &&
        createPortal(
          <div
            ref={menuPanelRef}
            id="menu-mobile"
            role="dialog"
            aria-modal="true"
            aria-labelledby="menu-mobile-titre"
            className="mobile-menu fixed inset-0 z-50 flex flex-col bg-ivory lg:hidden"
          >
            <div className="flex h-[var(--header-h)] shrink-0 items-center justify-between gap-4 border-b border-ink/8 px-5 sm:px-7">
              <h2 id="menu-mobile-titre" className="sr-only">
                Menu principal
              </h2>
              <Link
                to="/"
                className="inline-flex min-h-11 items-center gap-2.5"
                aria-label={`${SITE_NAME} — Accueil`}
                onClick={() => setMenuOpen(false)}
              >
                <HeaderLogo className="h-9" />
                <span className="text-[0.8125rem] font-semibold tracking-[0.1em] text-ink">
                  AHOTON SERVICES
                </span>
              </Link>
              <button
                type="button"
                className="inline-flex size-11 items-center justify-center rounded-full border border-ink/15 text-ink transition-colors hover:border-navy hover:bg-white"
                aria-label="Fermer le menu"
                onClick={() => setMenuOpen(false)}
              >
                <XIcon className="size-5" aria-hidden="true" />
              </button>
            </div>

            <div className="container-x flex min-h-0 flex-1 flex-col overflow-y-auto py-5">
              <nav aria-label="Navigation mobile">
                <ul className="border-t border-ink/10">
                  {NAV_SECTIONS.map((section, index) => {
                    const isActive = activeId === section.id;
                    return (
                      <li key={section.id} className="border-b border-ink/10">
                        <Link
                          to="/"
                          hash={section.id}
                          onClick={() => setMenuOpen(false)}
                          aria-current={isActive ? "location" : undefined}
                          className="group flex min-h-16 items-center gap-4 py-3"
                        >
                          <span className="type-label w-7 shrink-0 text-ink/40 tabular">
                            0{index + 1}
                          </span>
                          <span
                            className={cn(
                              "display flex-1 text-[2rem] leading-none",
                              isActive ? "text-navy" : "text-ink",
                            )}
                          >
                            {section.label}
                          </span>
                          <ArrowUpRightIcon
                            className={cn(
                              "size-5 shrink-0 transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5",
                              isActive ? "text-orange-deep" : "text-ink/35",
                            )}
                            aria-hidden="true"
                          />
                        </Link>
                      </li>
                    );
                  })}
                </ul>
              </nav>

              <div className="mt-auto pt-6">
                <Button
                  type="button"
                  size="lg"
                  className="w-full"
                  onClick={(event) => openAssistant(event.currentTarget)}
                >
                  Décrire mon projet
                  <ArrowRightIcon aria-hidden="true" />
                </Button>
                <p className="mt-3 text-center text-sm text-muted-foreground">
                  Cinq questions. Un message prêt pour WhatsApp.
                </p>

                <div className="mt-5 grid gap-1 border-t border-ink/10 pt-4 text-sm">
                  <a
                    href={`tel:${PHONE_TEL}`}
                    className="inline-flex min-h-11 items-center gap-3 font-medium text-ink hover:text-navy"
                  >
                    <PhoneIcon
                      className="size-4 shrink-0 text-navy"
                      aria-hidden="true"
                    />
                    {PHONE_DISPLAY}
                  </a>
                  <a
                    href={`mailto:${CONTACT_EMAIL}`}
                    className="inline-flex min-h-11 items-center gap-3 font-medium break-all text-ink hover:text-navy"
                  >
                    <MailIcon
                      className="size-4 shrink-0 text-navy"
                      aria-hidden="true"
                    />
                    {CONTACT_EMAIL}
                  </a>
                </div>
              </div>
            </div>
          </div>,
          document.body,
        )}
    </header>
  );
}
