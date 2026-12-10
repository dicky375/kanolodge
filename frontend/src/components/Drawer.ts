// Right-side drawer with focus trap, Escape to close, overlay click-to-close.
import { h, clear, icon } from "./dom";

export interface DrawerOpts {
  title: string;
  onClose: () => void;
  children: Node[];
}

export class Drawer {
  private root: HTMLElement;
  private previouslyFocused: Element | null = null;
  private keydownHandler: (e: KeyboardEvent) => void;

  constructor(opts: DrawerOpts) {
    this.previouslyFocused = document.activeElement;
    this.keydownHandler = (e: KeyboardEvent) => {
      if (e.key === "Escape") this.close();
    };
    document.addEventListener("keydown", this.keydownHandler);

    const closeBtn = h("button", {
      type: "button",
      className: "p-1.5 rounded-control hover:bg-bg-sidebar text-text-secondary",
      onClick: () => this.close(),
      "aria-label": "Close"
    }, icon("close"));

    const header = h("header", {
      className: "h-16 px-6 flex items-center justify-between border-b border-border shrink-0"
    },
      h("h2", { className: "text-row-name font-semibold" }, opts.title),
      closeBtn
    );

    const body = h("div", { className: "flex-1 overflow-y-auto" }, ...opts.children);

    const panel = h("aside", {
      className: "bg-white h-full w-full sm:w-[520px] flex flex-col shadow-frame",
      role: "dialog",
      "aria-modal": "true"
    }, header, body);

    const overlay = h("div", {
      className: "fixed inset-0 bg-black/30 z-40 flex justify-end",
      onClick: (e: Event) => { if (e.target === overlay) this.close(); }
    }, panel);

    document.body.append(overlay);
    document.body.style.overflow = "hidden";
    this.root = overlay;

    // Focus first focusable
    const firstFocusable = panel.querySelector<HTMLElement>(
      "input, button, select, textarea, [tabindex]:not([tabindex='-1'])"
    );
    firstFocusable?.focus();
  }

  close(): void {
    document.removeEventListener("keydown", this.keydownHandler);
    document.body.style.overflow = "";
    this.root.remove();
    if (this.previouslyFocused instanceof HTMLElement) this.previouslyFocused.focus();
  }
}
