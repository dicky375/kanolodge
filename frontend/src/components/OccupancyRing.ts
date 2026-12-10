import { h } from "./dom";

export function OccupancyRing(percent: number): HTMLElement {
  const size = 20;
  const stroke = 3;
  const r = (size - stroke) / 2;
  const c = 2 * Math.PI * r;
  const offset = c - (Math.max(0, Math.min(100, percent)) / 100) * c;

  const svg = document.createElementNS("http://www.w3.org/2000/svg", "svg");
  svg.setAttribute("viewBox", `0 0 ${size} ${size}`);
  svg.setAttribute("width", String(size));
  svg.setAttribute("height", String(size));

  const track = document.createElementNS("http://www.w3.org/2000/svg", "circle");
  track.setAttribute("cx", String(size / 2));
  track.setAttribute("cy", String(size / 2));
  track.setAttribute("r", String(r));
  track.setAttribute("fill", "none");
  track.setAttribute("stroke", "#E5E7EB");
  track.setAttribute("stroke-width", String(stroke));

  const progress = document.createElementNS("http://www.w3.org/2000/svg", "circle");
  progress.setAttribute("cx", String(size / 2));
  progress.setAttribute("cy", String(size / 2));
  progress.setAttribute("r", String(r));
  progress.setAttribute("fill", "none");
  progress.setAttribute("stroke", "#2E9E52");
  progress.setAttribute("stroke-width", String(stroke));
  progress.setAttribute("stroke-dasharray", String(c));
  progress.setAttribute("stroke-dashoffset", String(offset));
  progress.setAttribute("stroke-linecap", "round");
  progress.setAttribute("transform", `rotate(-90 ${size / 2} ${size / 2})`);

  svg.append(track, progress);
  return h("div", { className: "flex items-center gap-2" }, svg,
    h("span", { className: "text-body text-text-secondary" }, `${Math.round(percent)}%`));
}
