// Sidebar collapse toggle + active-link highlighting.
// Keeps the DOM stable, only toggles classes and aria.

const COLLAPSED_CLASSES = [
  "w-sidebar", "w-16", "px-5", "px-2", "text-body"
];

export function initSidebar(): void {
  const sidebar = document.getElementById("sidebar");
  const collapseBtn = document.getElementById("sidebar-collapse");
  const wordmark = document.getElementById("brand-wordmark");
  if (!sidebar || !collapseBtn) return;

  const STORAGE_KEY = "kanolodge.sidebar.collapsed";
  const apply = (collapsed: boolean): void => {
    sidebar.classList.toggle("w-16", collapsed);
    sidebar.classList.toggle("w-sidebar", !collapsed);
    if (wordmark) wordmark.classList.toggle("hidden", collapsed);
    collapseBtn.setAttribute("aria-label", collapsed ? "Expand sidebar" : "Collapse sidebar");
  };

  // Restore from storage
  const stored = localStorage.getItem(STORAGE_KEY) === "1";
  if (stored) apply(true);

  collapseBtn.addEventListener("click", () => {
    const next = !sidebar.classList.contains("w-16");
    apply(next);
    localStorage.setItem(STORAGE_KEY, next ? "1" : "0");
  });

  // Active link — match current path
  const path = window.location.pathname;
  const items = sidebar.querySelectorAll<HTMLAnchorElement>("a[data-nav-item]");
  items.forEach((a) => {
    const href = a.getAttribute("href") ?? "";
    const isActive = href !== "/" ? path.startsWith(href) : path === "/";
    a.classList.toggle("bg-white", isActive);
    a.classList.toggle("border", isActive);
    a.classList.toggle("border-border", isActive);
    a.classList.toggle("font-medium", isActive);
  });

  // Placeholder icons — replace data-icon spans with inline SVGs from the shared map.
  const iconMap: Record<string, string> = {
    overview:   '<circle cx="12" cy="12" r="9"/><path d="M12 3v18M3 12h18"/>',
    portfolio:  '<rect x="3" y="7" width="18" height="14" rx="2"/><path d="M3 7l3-3h12l3 3"/>',
    users:      '<circle cx="9" cy="8" r="4"/><path d="M2 21a7 7 0 0 1 14 0"/>',
    wallet:     '<path d="M3 7h18v12H3z"/><path d="M3 7l3-3h12l3 3"/>',
    calendar:   '<rect x="3" y="5" width="18" height="16" rx="2"/><path d="M16 3v4M8 3v4M3 11h18"/>',
    file:       '<path d="M14 3H6a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V9z"/><path d="M14 3v6h6"/>',
    wrench:     '<path d="M14.7 6.3a4 4 0 1 0 5 5L21 21l-2 2-9-9a4 4 0 0 1-5-5z"/>',
    chart:      '<path d="M3 3v18h18"/><path d="M7 14v4M12 9v9M17 5v13"/>',
    help:       '<circle cx="12" cy="12" r="9"/><path d="M9.5 9a2.5 2.5 0 1 1 3.5 2.3c-.6.3-1 .8-1 1.4V13"/><circle cx="12" cy="17" r=".6" fill="currentColor"/>',
    settings:   '<circle cx="12" cy="12" r="3"/><path d="M19 12a7 7 0 0 0-.1-1.2l2-1.5-2-3.4-2.3.9a7 7 0 0 0-2.1-1.2L14 3h-4l-.5 2.6a7 7 0 0 0-2.1 1.2L5.1 5.9 3.1 9.3l2 1.5A7 7 0 0 0 5 12c0 .4 0 .8.1 1.2l-2 1.5 2 3.4 2.3-.9a7 7 0 0 0 2.1 1.2L10 21h4l.5-2.6a7 7 0 0 0 2.1-1.2l2.3.9 2-3.4-2-1.5c.1-.4.1-.8.1-1.2z"/>'
  };

  document.querySelectorAll<HTMLElement>("[data-icon]").forEach((span) => {
    const name = span.dataset.icon ?? "";
    const path = iconMap[name];
    if (!path) return;
    span.innerHTML =
      `<svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round">${path}</svg>`;
  });
}
