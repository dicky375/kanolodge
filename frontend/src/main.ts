import { initSidebar } from "./shell/sidebar";
import { initPortfolio } from "./pages/portfolio";

document.addEventListener("DOMContentLoaded", () => {
  initSidebar();
  const page = document.body.dataset.page ?? "home";
  if (page === "portfolio") void initPortfolio();
  console.info(`[KanoLodge] page=${page}`);
});
