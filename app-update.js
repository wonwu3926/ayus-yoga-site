(() => {
  "use strict";

  const meta = document.querySelector('meta[name="app-release"]');
  const valid = id => typeof id === "string" && /^(?:[0-9a-f]{16}|[0-9a-f]{24})$/.test(id);
  if (!meta || !valid(meta.content) || !/^https?:$/.test(location.protocol)) return;

  let checking = false;
  let navigating = false;
  let pending;
  let notice;

  function reload(id) {
    const target = new URL(location.href);
    target.searchParams.set("release", id);
    target.searchParams.set("_app_ts", String(Date.now()));
    navigating = true;
    location.replace(target.href);
  }

  function canReload(id) {
    const active = document.activeElement;
    return meta.dataset.publicHome === "true" &&
      document.body.dataset.page === "index" &&
      /\/(?:index\.html)?$/.test(location.pathname) &&
      new URLSearchParams(location.search).get("release") !== id &&
      !document.querySelector('form, dialog, [role="dialog"], [role="alertdialog"], [aria-modal="true"]') &&
      !(active && (active.isContentEditable || active.matches('input, textarea, select, [role="textbox"]')));
  }

  function offer(id) {
    pending = id;
    if (notice) return;
    notice = document.createElement("div");
    notice.className = "app-update-notice";
    const message = document.createElement("span");
    message.setAttribute("role", "status");
    const button = document.createElement("button");
    button.type = "button";
    button.textContent = "업데이트";
    button.addEventListener("click", () => {
      if (window.confirm("저장하지 않은 변경 사항은 사라질 수 있습니다. 먼저 저장해 주세요. 지금 업데이트할까요?")) {
        reload(pending);
      }
    });
    notice.append(message, button);
    const header = document.querySelector("body > header");
    if (header) header.after(notice);
    else document.body.prepend(notice);
    message.textContent = "새 버전이 있습니다.";
  }

  async function check() {
    if (checking || navigating || document.visibilityState !== "visible") return;
    checking = true;
    const controller = new AbortController();
    const timeout = setTimeout(() => controller.abort(), 20000);
    try {
      const url = new URL("./release.json", location.href);
      url.searchParams.set("t", String(Date.now()));
      const response = await fetch(url, {
        cache: "no-store", credentials: "omit", referrerPolicy: "no-referrer",
        mode: "same-origin", redirect: "error", signal: controller.signal
      });
      if (!response.ok) return;
      const data = await response.json();
      if (!data || !valid(data.release) || Object.keys(data).length !== 1 ||
          document.visibilityState !== "visible" || navigating) return;
      if (data.release === meta.content) {
        if (notice) notice.remove();
        notice = null;
        return;
      }
      if (canReload(data.release)) reload(data.release);
      else offer(data.release);
    } catch {
      // A failed check leaves the current page usable.
    } finally {
      clearTimeout(timeout);
      checking = false;
    }
  }

  for (const event of ["load", "pageshow", "online"]) window.addEventListener(event, check);
  document.addEventListener("visibilitychange", check);
  setInterval(check, 120000);
})();
