import { initSidebar } from "./shell/sidebar";
import { initPortfolio } from "./pages/landlord/portfolio";
import { initStudentBrowse } from "./pages/student/browse";

document.addEventListener("DOMContentLoaded", () => {
  initSidebar();
  const page = document.body.dataset.page ?? "home";

  if (page === "portfolio") void initPortfolio();
  if (page === "student_browse") void initStudentBrowse();

  console.info(`[KanoLodge] page=${page}`);
});
