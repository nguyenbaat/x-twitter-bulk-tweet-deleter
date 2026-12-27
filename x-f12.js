// X-F12 — Local DOM cleanup panel for your own x.com profile.
// Run in DevTools Console (or Sources -> Snippets) on https://x.com/<your-handle>.
// Pasting this script only opens the preview panel; nothing is deleted automatically.
// Deletion is permanent, including single-item runs. Back up your X archive first.
// X may limit or suspend accounts using automation. Use at your own risk.
// Local DOM interaction only: no cookies, tokens, hidden APIs, or external servers.
(() => {
  "use strict";
  const panelId = "x-f12-review-local";
  if (document.getElementById(panelId)) {
    console.warn("[X-F12] Preview panel is already open.");
    return;
  }

  const startPath = location.pathname;
  const path = startPath.match(/^\/([a-z0-9_]{1,15})(\/(with_replies|reposts))?\/?$/i);
  const me = path?.[1].toLowerCase();
  const subTab = (path?.[3] || "").toLowerCase();
  const isReplies = subTab === "with_replies";
  const isReposts = subTab === "reposts";

  const all = (s, parent = document) => Array.from(parent.querySelectorAll(s));
  const visible = el => el?.isConnected && el.getClientRects().length > 0
    && getComputedStyle(el).visibility !== "hidden";
  const norm = str => (str || "").normalize("NFD").replace(/[\u0300-\u036f]/g, "")
    .replace(/[đĐ]/g, "d").replace(/\s+/g, " ").trim().toLowerCase();
  const label = el => norm(el.getAttribute("aria-label") || el.innerText);
  const unique = nodes => nodes.length === 1 ? nodes[0] : null;
  const wait = ms => new Promise(resolve => setTimeout(resolve, ms));
  const fail = (key, args) => {
    const err = new Error(key);
    err.i18nKey = key;
    err.i18nArgs = args;
    throw err;
  };

  // --- Translations (EN default, live toggle to VI) ---
  const COPY = {
    en: {
      panelLabel: "X profile cleanup panel",
      tabPosts: "Posts",
      tabReplies: "Replies",
      tabReposts: "Reposts",
      statusReady: "Ready",
      statusEmpty: "No match",
      statusRunning: "Running",
      statusDone: "Done",
      statusStopped: "Stopped",
      statusError: "Alert",
      close: "Close panel",
      switchLang: "Switch to Vietnamese",
      scopePosts: "Delete my posts, quotes, and replies",
      scopeReposts: "Undo my reposts",
      speedLabel: "Speed",
      speedSafe: "Safe",
      speedBalanced: "Balanced",
      speedFast: "Fast",
      speedCustom: "Custom",
      speedDelay: "Item delay (ms)",
      speedScroll: "Scroll wait (ms)",
      speedWaitFmt: sec => `~${sec}s / item`,
      speedNote: (name, sec) => `Speed: ${name} (~${sec}s fixed wait)`,
      statPosts: "Posts",
      statReposts: "Reposts",
      statDeleted: "Deleted",
      statUndone: "Undone",
      metaDetected: "Detected on screen",
      metaProcessed: "Processed (UI)",
      sessionNote: (d, u) => `This session: ${d} deleted, ${u} undone`,
      nextDelete: "Next · Delete post",
      nextUndo: "Next · Undo repost",
      activeDelete: "Deleting post",
      activeUndo: "Undoing repost",
      activeHint: "Keep this tab open. Click outside or Esc to stop.",
      scrollHint: "Run all scrolls automatically to load older items.",
      searching: "Scanning timeline for older items...",
      noItems: "No matching items in view. Check your profile, scroll to target items, then click Preview.",
      preview: "Preview",
      runOne: "Run 1",
      runAll: "Run all",
      stop: "Stop",
      disclaimer: "Permanent deletion. X may suspend accounts using automation. Back up your archive first.",
      wrongPage: "Could not verify your account. Open your own Profile on x.com, select Posts, Replies, or Reposts, wait for it to load, then run again. If this persists, your current X layout is unsupported.",
      confirmTitleOne: "Confirm single item",
      confirmTitleAll: "Confirm full run",
      confirmDescOne: "Only the first matching item will be processed.",
      confirmDescAll: "All matching items from here onward will be processed, including older items loaded while scrolling.",
      confirmScopeLabel: "Selected scope",
      confirmScopePosts: "Posts, quotes, replies (and pinned if shown)",
      confirmScopeReposts: "Undo reposts",
      confirmWarning: "Deletion is permanent. X may suspend accounts using automation. Back up your archive first.",
      confirmInputLabel: handle => `Type @${handle} to confirm`,
      confirmCancel: "Cancel",
      confirmOkOne: "Confirm 1 item",
      confirmOkAll: "Confirm & run",
      confirmClose: "Close confirmation dialog",
      doneSingle: "Processed 1 item. Click Preview to inspect the next one.",
      doneAll: "No more matching items found. Reload the page to double-check older posts.",
      errWithCheck: msg => `${msg} If confirmation was already clicked, check the last item manually.`,
      errStopped: "Stopped by user.",
      errNav: "Page, account, or tab visibility changed.",
      errRateLimit: "X displayed an error or rate-limit notice. Check the alert on X.",
      errChanged: "The target post changed in the DOM. Run Preview again.",
      errDisabled: "Target action button is no longer available.",
      errOpenOverlay: "Close any open menu or dialog before running.",
      errUndoBtn: "Could not identify the Undo repost button.",
      errOtherDialog: "An unexpected dialog appeared.",
      errNotOwn: "Skipped because this item does not belong to your account.",
      errNoDelete: "Could not find the exact Delete action in the menu.",
      errNoConfirm: "Could not verify the delete confirmation dialog. Stopped before confirming.",
      errUnconfirmed: "The interface did not confirm the change in time. Reload and check manually.",
      errReappeared: "A previously processed item appeared again. Check your profile on X.",
      errFirstChanged: "The first matching item changed. Click Preview again."
    },
    vi: {
      panelLabel: "Bảng dọn bài hồ sơ X",
      tabPosts: "Bài đăng",
      tabReplies: "Câu trả lời",
      tabReposts: "Đăng lại",
      statusReady: "Sẵn sàng",
      statusEmpty: "Trống",
      statusRunning: "Đang chạy",
      statusDone: "Xong",
      statusStopped: "Đã dừng",
      statusError: "Lỗi",
      close: "Đóng bảng",
      switchLang: "Chuyển sang tiếng Anh",
      scopePosts: "Xoá bài của tôi, trích dẫn và trả lời",
      scopeReposts: "Gỡ lượt đăng lại của tôi",
      speedLabel: "Tốc độ",
      speedSafe: "An toàn",
      speedBalanced: "Cân bằng",
      speedFast: "Nhanh",
      speedCustom: "Tuỳ chỉnh",
      speedDelay: "Nghỉ giữa bài (ms)",
      speedScroll: "Chờ cuộn (ms)",
      speedWaitFmt: sec => `~${sec}s / mục`,
      speedNote: (name, sec) => `Tốc độ: ${name} (~${sec}s chờ cố định)`,
      statPosts: "Bài viết",
      statReposts: "Đăng lại",
      statDeleted: "Đã xoá",
      statUndone: "Đã gỡ",
      metaDetected: "Đang hiện trên màn hình",
      metaProcessed: "Theo giao diện",
      sessionNote: (d, u) => `Phiên này: xoá ${d} bài, gỡ ${u} lượt`,
      nextDelete: "Tiếp theo · Xoá bài",
      nextUndo: "Tiếp theo · Gỡ đăng lại",
      activeDelete: "Đang xoá bài",
      activeUndo: "Đang gỡ đăng lại",
      activeHint: "Giữ tab mở. Bấm ra ngoài hoặc Esc để dừng.",
      scrollHint: "Chạy hết sẽ tự cuộn để tải và xử lý các mục cũ hơn.",
      searching: "Đang cuộn tìm thêm bài trên trang...",
      noItems: "Chưa thấy mục phù hợp. Kiểm tra hồ sơ, cuộn tới bài cần xử lý rồi bấm Xem lại.",
      preview: "Xem lại",
      runOne: "1 mục",
      runAll: "Chạy hết",
      stop: "Dừng",
      disclaimer: "Xoá là vĩnh viễn. X có thể đình chỉ tài khoản dùng tự động hoá. Nên sao lưu trước.",
      wrongPage: "Chưa xác minh được tài khoản. Mở Hồ sơ của chính bạn trên x.com, chọn Bài đăng, Câu trả lời hoặc Bài đăng lại, chờ tải xong rồi chạy lại.",
      confirmTitleOne: "Xác nhận xử lý 1 mục",
      confirmTitleAll: "Xác nhận chạy toàn bộ",
      confirmDescOne: "Chỉ xử lý mục phù hợp đầu tiên.",
      confirmDescAll: "Xử lý TẤT CẢ mục phù hợp từ đây trở đi, kể cả các mục tải thêm khi cuộn.",
      confirmScopeLabel: "Phạm vi đã chọn",
      confirmScopePosts: "Bài viết, trích dẫn, trả lời (và bài ghim nếu có)",
      confirmScopeReposts: "Gỡ lượt đăng lại",
      confirmWarning: "Xoá là vĩnh viễn. X có thể đình chỉ tài khoản dùng tự động hoá. Nên sao lưu trước.",
      confirmInputLabel: handle => `Gõ @${handle} để xác nhận`,
      confirmCancel: "Huỷ",
      confirmOkOne: "Xác nhận 1 mục",
      confirmOkAll: "Xác nhận & chạy",
      confirmClose: "Đóng hộp thoại xác nhận",
      doneSingle: "Đã xử lý 1 mục. Bấm Xem lại để kiểm tra mục tiếp theo.",
      doneAll: "Không thấy thêm mục phù hợp. Tải lại trang để kiểm tra bài cũ.",
      errWithCheck: msg => `${msg} Nếu vừa bấm xác nhận, hãy kiểm tra lại mục cuối.`,
      errStopped: "Đã dừng theo yêu cầu.",
      errNav: "Đã đổi trang, tài khoản hoặc ẩn tab.",
      errRateLimit: "X báo lỗi hoặc giới hạn tốc độ. Hãy kiểm tra thông báo trên X.",
      errChanged: "Bài đang xem đã thay đổi. Hãy kiểm tra lại.",
      errDisabled: "Nút thao tác không còn khả dụng.",
      errOpenOverlay: "Hãy đóng menu hoặc hộp thoại đang mở trước khi chạy.",
      errUndoBtn: "Chưa nhận diện được nút gỡ đăng lại.",
      errOtherDialog: "Có hộp thoại khác xuất hiện bất ngờ.",
      errNotOwn: "Không phải bài của tài khoản này.",
      errNoDelete: "Không tìm thấy đúng lệnh Xoá trong menu.",
      errNoConfirm: "Không xác minh được hộp thoại xác nhận xoá. Đã dừng trước khi bấm.",
      errUnconfirmed: "Giao diện chưa xác nhận thay đổi. Hãy tải lại và kiểm tra thủ công.",
      errReappeared: "Một mục đã xử lý xuất hiện lại. Hãy kiểm tra trên X.",
      errFirstChanged: "Mục đầu tiên đã thay đổi. Hãy bấm Xem lại."
    }
  };

  let lang = "en";
  const t = () => COPY[lang];

  function ownPage() {
    if (location.origin !== "https://x.com" || !me || location.pathname !== startPath) return false;
    const profiles = all('a[data-testid="AppTabBar_Profile_Link"], header nav a[href], nav[role="navigation"] a[href]')
      .filter(a => a.dataset.testid === "AppTabBar_Profile_Link"
        || /^(profile|ho so|trang ca nhan)$/.test(label(a)));
    return profiles.length > 0 && profiles.every(a => a.origin === location.origin
      && a.pathname.replace(/\/$/, "").toLowerCase() === "/" + me);
  }
  if (!ownPage()) {
    alert(t().wrongPage);
    return;
  }

  // Only inspect outermost article elements; ignore quote tweets and embedded cards.
  const articles = () => all('main article, [data-testid="primaryColumn"] article')
    .filter(a => visible(a) && !a.parentElement.closest('article, aside, [role="dialog"]'));
  const inside = (a, s) => all(s, a).filter(n => n.closest("article") === a
    && !n.closest('[data-testid="quoteTweet"], [data-testid="card.wrapper"], div[role="link"]') && visible(n));

  function identify(a) {
    const links = inside(a, 'a[href*="/status/"]').filter(n => n.origin === location.origin
      && /^\/[a-z0-9_]{1,15}\/status\/\d+\/?$/i.test(n.pathname));
    const link = links.find(n => n.querySelector("time")) || links[0];
    if (!link) return null;
    const [, author, , id] = link.pathname.split("/");
    const names = inside(a, '[data-testid="User-Name"] a[href]');
    if (names.length && names[0].pathname.toLowerCase() !== "/" + author.toLowerCase()) return null;
    return { id, author: author.toLowerCase() };
  }

  function undo(a) {
    return unique(inside(a, 'button, [role="button"], [data-testid="unretweet"]').filter(b =>
      b.dataset.testid === "unretweet"
      || /\b(undo (repost|retweet)|hoan tac (bai )?dang lai|huy (bai )?dang lai)\b/.test(norm(b.getAttribute("aria-label")))
      || (b.getAttribute("aria-pressed") === "true" && ["repost", "retweet"].includes(b.dataset.engagementAction))));
  }

  function more(a) {
    const exact = unique(inside(a, '[data-testid="caret"]'));
    return exact || unique(inside(a, 'button[aria-label], [role="button"][aria-label]')
      .filter(b => /^(more|more options|more actions|them|xem them|tuy chon khac|them tuy chon)$/.test(label(b))));
  }

  // --- Floating Shadow DOM Panel ---
  const host = document.createElement("div");
  host.id = panelId;
  const root = host.attachShadow({ mode: "open" });

  const svgIcon = (pathD, size = 16) => {
    const svg = document.createElementNS("http://www.w3.org/2000/svg", "svg");
    svg.setAttribute("viewBox", "0 0 24 24");
    svg.setAttribute("width", String(size));
    svg.setAttribute("height", String(size));
    svg.setAttribute("fill", "none");
    svg.setAttribute("stroke", "currentColor");
    svg.setAttribute("stroke-width", "1.5");
    svg.setAttribute("stroke-linecap", "round");
    svg.setAttribute("stroke-linejoin", "round");
    svg.setAttribute("aria-hidden", "true");
    pathD.forEach(d => {
      const p = document.createElementNS("http://www.w3.org/2000/svg", "path");
      p.setAttribute("d", d);
      svg.append(p);
    });
    return svg;
  };

  const el = (tag, attrs = {}, ...children) => {
    const n = document.createElement(tag);
    for (const [k, v] of Object.entries(attrs)) {
      if (k === "class") n.className = v;
      else if (k === "text") n.textContent = v;
      else n.setAttribute(k, v);
    }
    if (children.length) n.append(...children);
    return n;
  };

  const style = el("style", {
    text: `
      :host {
        all: initial;
        position: fixed;
        z-index: 2147483647;
        right: 16px;
        bottom: 16px;
        display: block;
        width: min(348px, calc(100vw - 32px));
        font-family: -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, Helvetica, Arial, sans-serif;
        color-scheme: dark;
        -webkit-font-smoothing: antialiased;
      }
      @keyframes xf12-in {
        from { opacity: 0; transform: translateY(8px); }
        to { opacity: 1; transform: translateY(0); }
      }
      *, *::before, *::after { box-sizing: border-box; }
      .panel {
        background: #0f1114;
        color: #eef1f4;
        border: 1px solid rgba(255, 255, 255, 0.11);
        border-radius: 16px;
        box-shadow: 0 12px 36px rgba(0, 0, 0, 0.52);
        max-height: calc(100vh - 32px);
        overflow: auto;
        animation: xf12-in 180ms cubic-bezier(0.2, 0, 0, 1);
      }
      .header {
        display: flex;
        align-items: center;
        justify-content: space-between;
        gap: 8px;
        padding: 12px 12px 12px 16px;
        border-bottom: 1px solid rgba(255, 255, 255, 0.08);
      }
      .identity {
        display: flex;
        align-items: center;
        gap: 8px;
        min-width: 0;
      }
      .dot {
        width: 8px;
        height: 8px;
        border-radius: 4px;
        flex: none;
        background: #6f7782;
        transition: background-color 160ms ease;
      }
      .panel[data-state="ready"] .dot { background: #4fa87c; }
      .panel[data-state="running"] .dot { background: #d8a24a; }
      .panel[data-state="done"] .dot { background: #4fa87c; }
      .panel[data-state="stopped"] .dot { background: #b48a46; }
      .panel[data-state="error"] .dot { background: #d95a69; }
      .handle {
        font-size: 14px;
        font-weight: 500;
        color: #eef1f4;
        white-space: nowrap;
        overflow: hidden;
        text-overflow: ellipsis;
      }
      .tab {
        font-size: 12px;
        color: #8b949e;
        white-space: nowrap;
        flex: none;
      }
      .tab::before {
        content: "·";
        margin-right: 6px;
        color: #555d66;
      }
      .header-actions {
        display: flex;
        align-items: center;
        gap: 4px;
        flex: none;
      }
      .lang-btn, .icon-btn {
        appearance: none;
        border: 1px solid transparent;
        background: transparent;
        color: #9ba3ad;
        border-radius: 8px;
        cursor: pointer;
        display: inline-flex;
        align-items: center;
        justify-content: center;
        transition: background-color 140ms ease, color 140ms ease, border-color 140ms ease;
      }
      .lang-btn {
        height: 28px;
        padding: 0 8px;
        font: 500 11px/1 ui-monospace, SFMono-Regular, Menlo, Monaco, Consolas, monospace;
        border-color: rgba(255, 255, 255, 0.1);
        color: #b7bec6;
      }
      .icon-btn {
        width: 28px;
        height: 28px;
      }
      .lang-btn:hover:not(:disabled), .icon-btn:hover:not(:disabled) {
        background: rgba(255, 255, 255, 0.08);
        color: #eef1f4;
      }
      .lang-btn:disabled, .icon-btn:disabled {
        opacity: 0.4;
        cursor: default;
      }
      .body {
        padding: 16px;
        display: flex;
        flex-direction: column;
        gap: 12px;
      }
      .scope {
        display: flex;
        flex-direction: column;
        gap: 4px;
      }
      .check-row {
        display: flex;
        align-items: center;
        gap: 10px;
        min-height: 32px;
        padding: 4px 8px;
        margin: 0 -8px;
        border-radius: 8px;
        cursor: pointer;
        font-size: 13px;
        line-height: 1.35;
        color: #d0d7de;
        transition: background-color 140ms ease;
        user-select: none;
      }
      .check-row:hover { background: rgba(255, 255, 255, 0.04); }
      .check-row.disabled { opacity: 0.5; cursor: default; }
      .check-row input {
        appearance: none;
        flex: none;
        width: 16px;
        height: 16px;
        margin: 0;
        border-radius: 4px;
        border: 1px solid rgba(255, 255, 255, 0.24);
        background: #16191e;
        position: relative;
        cursor: inherit;
        transition: background-color 120ms ease, border-color 120ms ease;
      }
      .check-row input:checked {
        background: #eef1f4;
        border-color: #eef1f4;
      }
      .check-row input:checked::after {
        content: "";
        position: absolute;
        left: 4.5px;
        top: 1.5px;
        width: 4.5px;
        height: 8.5px;
        border: solid #0f1114;
        border-width: 0 2px 2px 0;
        transform: rotate(45deg);
      }
      .speed-block {
        display: flex;
        flex-direction: column;
        gap: 6px;
      }
      .speed-meta {
        display: flex;
        align-items: center;
        justify-content: space-between;
        gap: 8px;
        font-size: 12px;
        color: #8b949e;
      }
      .speed-est {
        font: 400 11px/1 ui-monospace, SFMono-Regular, Menlo, Monaco, Consolas, monospace;
        font-variant-numeric: tabular-nums;
        color: #8b949e;
      }
      .seg {
        display: grid;
        grid-template-columns: repeat(4, minmax(0, 1fr));
        gap: 2px;
        padding: 2px;
        border-radius: 8px;
        background: #16191e;
        border: 1px solid rgba(255, 255, 255, 0.07);
      }
      .seg-btn {
        appearance: none;
        height: 26px;
        padding: 0 4px;
        border: 1px solid transparent;
        border-radius: 6px;
        background: transparent;
        color: #8b949e;
        font: 500 11.5px/1 -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, Helvetica, Arial, sans-serif;
        cursor: pointer;
        white-space: nowrap;
        overflow: hidden;
        text-overflow: ellipsis;
        transition: background-color 120ms ease, color 120ms ease, border-color 120ms ease;
      }
      .seg-btn:hover:not(:disabled):not([aria-pressed="true"]) {
        color: #d0d7de;
      }
      .seg-btn[aria-pressed="true"] {
        background: #252b34;
        border-color: rgba(255, 255, 255, 0.12);
        color: #eef1f4;
      }
      .seg-btn:disabled {
        opacity: 0.45;
        cursor: default;
      }
      .custom-grid {
        display: grid;
        grid-template-columns: 1fr 1fr;
        gap: 8px;
      }
      .custom-grid[hidden] { display: none; }
      .num-field {
        display: flex;
        flex-direction: column;
        gap: 4px;
      }
      .num-field label {
        font-size: 11px;
        color: #8b949e;
      }
      .num-input {
        width: 100%;
        height: 30px;
        padding: 0 8px;
        border-radius: 6px;
        border: 1px solid rgba(255, 255, 255, 0.12);
        background: #16191e;
        color: #eef1f4;
        font: 500 12px/1 ui-monospace, SFMono-Regular, Menlo, Monaco, Consolas, monospace;
        font-variant-numeric: tabular-nums;
        outline: none;
        transition: border-color 120ms ease;
      }
      .num-input:focus { border-color: rgba(255, 255, 255, 0.35); }
      .num-input:disabled { opacity: 0.45; cursor: default; }
      .stats-block {
        display: flex;
        flex-direction: column;
        gap: 8px;
      }
      .stats-meta {
        display: flex;
        align-items: center;
        justify-content: space-between;
        gap: 8px;
        font-size: 12px;
        color: #8b949e;
      }
      .stats-badge {
        font: 400 11px/1 ui-monospace, SFMono-Regular, Menlo, Monaco, Consolas, monospace;
        color: #8b949e;
      }
      .stats-grid {
        display: grid;
        grid-template-columns: 1fr 1fr;
        gap: 8px;
      }
      .stat {
        padding: 12px;
        border-radius: 10px;
        background: #16191e;
        border: 1px solid rgba(255, 255, 255, 0.07);
        display: flex;
        flex-direction: column;
        gap: 4px;
      }
      .stat-val {
        font: 500 22px/1.1 ui-monospace, SFMono-Regular, Menlo, Monaco, Consolas, monospace;
        font-variant-numeric: tabular-nums;
        color: #eef1f4;
      }
      .stat-label {
        font-size: 12px;
        color: #8b949e;
      }
      .card {
        padding: 12px;
        border-radius: 10px;
        background: #16191e;
        border: 1px solid rgba(255, 255, 255, 0.07);
        display: flex;
        flex-direction: column;
        gap: 6px;
        min-height: 76px;
        transition: border-color 160ms ease;
      }
      .panel[data-state="error"] .card {
        border-color: rgba(217, 90, 105, 0.35);
      }
      .panel[data-state="running"] .card {
        border-color: rgba(216, 162, 74, 0.32);
      }
      .card-top {
        display: flex;
        align-items: center;
        justify-content: space-between;
        gap: 8px;
        font-size: 12px;
      }
      .card-kind {
        font-weight: 500;
        color: #d0d7de;
      }
      .card-author {
        font: 400 12px/1.2 ui-monospace, SFMono-Regular, Menlo, Monaco, Consolas, monospace;
        color: #8b949e;
        white-space: nowrap;
        overflow: hidden;
        text-overflow: ellipsis;
      }
      .card-text {
        margin: 0;
        font-size: 13px;
        line-height: 1.45;
        color: #c9d1d9;
        overflow-wrap: anywhere;
        display: -webkit-box;
        -webkit-line-clamp: 3;
        -webkit-box-orient: vertical;
        overflow: hidden;
      }
      .card-hint {
        margin: 0;
        font-size: 12px;
        line-height: 1.4;
        color: #7c8590;
      }
      .session-line {
        font: 400 11px/1.3 ui-monospace, SFMono-Regular, Menlo, Monaco, Consolas, monospace;
        color: #8b949e;
        font-variant-numeric: tabular-nums;
      }
      .session-line[hidden], .card-top[hidden], .card-hint[hidden] { display: none; }
      .actions {
        display: grid;
        grid-template-columns: auto 1fr 1fr;
        gap: 8px;
      }
      .actions[hidden], .stop-btn[hidden] { display: none; }
      .btn {
        appearance: none;
        height: 36px;
        padding: 0 12px;
        border-radius: 8px;
        border: 1px solid rgba(255, 255, 255, 0.12);
        background: #1b1f26;
        color: #eef1f4;
        font: 500 13px/1 -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, Helvetica, Arial, sans-serif;
        display: inline-flex;
        align-items: center;
        justify-content: center;
        gap: 6px;
        cursor: pointer;
        white-space: nowrap;
        transition: background-color 140ms ease, border-color 140ms ease, color 140ms ease, opacity 140ms ease, transform 80ms ease;
      }
      .btn:hover:not(:disabled) {
        background: #252b34;
        border-color: rgba(255, 255, 255, 0.2);
      }
      .btn:active:not(:disabled) { transform: scale(0.98); }
      .btn:disabled {
        opacity: 0.38;
        cursor: default;
      }
      .btn-danger {
        background: #b42338;
        border-color: #c23146;
        color: #ffffff;
      }
      .btn-danger:hover:not(:disabled) {
        background: #c82c42;
        border-color: #d63d52;
      }
      .stop-btn {
        width: 100%;
        background: #f0d08a;
        border-color: #e0be72;
        color: #261b04;
      }
      .stop-btn:hover:not(:disabled) {
        background: #f6dc9f;
        border-color: #ebd08c;
      }
      kbd {
        font: 500 11px/1 ui-monospace, SFMono-Regular, Menlo, Monaco, Consolas, monospace;
        padding: 3px 6px;
        border-radius: 4px;
        background: rgba(38, 27, 4, 0.12);
        border: 1px solid rgba(38, 27, 4, 0.24);
        color: #261b04;
      }
      .footnote {
        display: flex;
        align-items: flex-start;
        gap: 8px;
        padding: 10px 16px 8px;
        border-top: 1px solid rgba(255, 255, 255, 0.06);
        font-size: 11px;
        line-height: 1.45;
        color: #7c8590;
      }
      .footnote svg {
        flex: none;
        margin-top: 1px;
        color: #8b949e;
      }
      .author-row {
        display: flex;
        align-items: center;
        justify-content: space-between;
        gap: 8px;
        padding: 0 16px 12px 38px;
        font: 400 11px/1.2 ui-monospace, SFMono-Regular, Menlo, Monaco, Consolas, monospace;
        color: #6f7782;
      }
      .author-link {
        color: #9ba3ad;
        text-decoration: none;
        transition: color 140ms ease;
      }
      .author-link:hover {
        color: #eef1f4;
        text-decoration: underline;
        text-underline-offset: 2px;
      }
      .panel :focus-visible, .modal :focus-visible {
        outline: 2px solid #eef1f4;
        outline-offset: 2px;
      }
      @keyframes xf12-fade {
        from { opacity: 0; }
        to { opacity: 1; }
      }
      @keyframes xf12-modal-in {
        from { opacity: 0; transform: translateY(8px) scale(0.985); }
        to { opacity: 1; transform: translateY(0) scale(1); }
      }
      .modal-backdrop {
        position: fixed;
        inset: 0;
        z-index: 2;
        display: flex;
        align-items: center;
        justify-content: center;
        padding: 16px;
        background: rgba(0, 0, 0, 0.64);
        backdrop-filter: blur(4px);
        -webkit-backdrop-filter: blur(4px);
        animation: xf12-fade 150ms ease;
      }
      .modal-backdrop[hidden] { display: none; }
      .modal {
        width: min(392px, 100%);
        background: #0f1114;
        color: #eef1f4;
        border: 1px solid rgba(255, 255, 255, 0.12);
        border-radius: 16px;
        box-shadow: 0 20px 56px rgba(0, 0, 0, 0.68);
        overflow: hidden;
        animation: xf12-modal-in 180ms cubic-bezier(0.2, 0, 0, 1);
      }
      .modal-header {
        display: flex;
        align-items: center;
        justify-content: space-between;
        gap: 12px;
        padding: 14px 12px 14px 16px;
        border-bottom: 1px solid rgba(255, 255, 255, 0.08);
      }
      .modal-title-row {
        display: flex;
        align-items: center;
        gap: 8px;
        min-width: 0;
      }
      .modal-title-row svg {
        flex: none;
        color: #d95a69;
      }
      .modal-title {
        margin: 0;
        font-size: 15px;
        font-weight: 500;
        color: #eef1f4;
      }
      .modal-body {
        padding: 16px;
        display: flex;
        flex-direction: column;
        gap: 12px;
      }
      .modal-desc {
        margin: 0;
        font-size: 13px;
        line-height: 1.5;
        color: #b7bec6;
      }
      .modal-scope {
        padding: 10px 12px;
        border-radius: 10px;
        background: #16191e;
        border: 1px solid rgba(255, 255, 255, 0.07);
        display: flex;
        flex-direction: column;
        gap: 6px;
      }
      .modal-scope-label {
        font-size: 11px;
        color: #7c8590;
      }
      .modal-scope-list {
        margin: 0;
        padding: 0;
        list-style: none;
        display: flex;
        flex-direction: column;
        gap: 4px;
        font-size: 13px;
        color: #e6eaee;
      }
      .modal-scope-list li {
        display: flex;
        align-items: center;
        gap: 8px;
      }
      .modal-scope-list li::before {
        content: "";
        width: 5px;
        height: 5px;
        border-radius: 3px;
        background: #8b949e;
        flex: none;
      }
      .modal-warn {
        margin: 0;
        font-size: 12px;
        line-height: 1.45;
        color: #d99aa3;
      }
      .modal-field {
        display: flex;
        flex-direction: column;
        gap: 6px;
      }
      .modal-field label {
        font-size: 12px;
        color: #c9d1d9;
      }
      .modal-input {
        width: 100%;
        height: 38px;
        padding: 0 12px;
        border-radius: 8px;
        border: 1px solid rgba(255, 255, 255, 0.16);
        background: #16191e;
        color: #eef1f4;
        font: 500 13px/1 ui-monospace, SFMono-Regular, Menlo, Monaco, Consolas, monospace;
        outline: none;
        transition: border-color 140ms ease, background-color 140ms ease;
      }
      .modal-input::placeholder { color: #5e6670; font-weight: 400; }
      .modal-input:focus { border-color: rgba(255, 255, 255, 0.42); background: #191d23; }
      .modal-input[data-match="true"] { border-color: rgba(79, 168, 124, 0.65); }
      .modal-footer {
        display: grid;
        grid-template-columns: 1fr 1fr;
        gap: 8px;
        padding: 12px 16px 16px;
      }
      @media (prefers-reduced-motion: reduce) {
        .panel, .modal-backdrop, .modal { animation: none; }
        .dot, .lang-btn, .icon-btn, .check-row, .check-row input, .seg-btn, .num-input, .card, .btn, .modal-input { transition: none; }
      }
    `
  });

  // Build DOM structure
  const panel = el("div", { class: "panel", role: "region", "data-state": "ready" });

  const statusDot = el("span", { class: "dot", "aria-hidden": "true" });
  const handleEl = el("span", { class: "handle", text: "@" + me });
  const tabEl = el("span", { class: "tab" });
  const langBtn = el("button", { class: "lang-btn", type: "button", text: "EN" });
  const closeBtn = el("button", { class: "icon-btn", type: "button" }, svgIcon(["M18 6 6 18", "M6 6l12 12"], 16));

  const header = el("div", { class: "header" },
    el("div", { class: "identity" }, statusDot, handleEl, tabEl),
    el("div", { class: "header-actions" }, langBtn, closeBtn)
  );

  const postsBox = el("input", { type: "checkbox" });
  postsBox.checked = !isReposts;
  const postsText = el("span");
  const postsLabel = el("label", { class: "check-row" }, postsBox, postsText);

  const repostsBox = el("input", { type: "checkbox" });
  repostsBox.checked = true;
  const repostsText = el("span");
  const repostsLabel = el("label", { class: "check-row" }, repostsBox, repostsText);

  const scope = el("div", { class: "scope" }, postsLabel, repostsLabel);

  const SPEED_PRESETS = {
    safe: { scroll: 380, confirm: 1000, gap: 1100, load: 1450 },
    balanced: { scroll: 220, confirm: 550, gap: 550, load: 1000 },
    fast: { scroll: 120, confirm: 350, gap: 250, load: 800 }
  };
  let speedMode = "safe";

  const speedLabelEl = el("span");
  const speedEstEl = el("span", { class: "speed-est" });
  const speedBtns = {
    safe: el("button", { class: "seg-btn", type: "button", "aria-pressed": "true" }),
    balanced: el("button", { class: "seg-btn", type: "button", "aria-pressed": "false" }),
    fast: el("button", { class: "seg-btn", type: "button", "aria-pressed": "false" }),
    custom: el("button", { class: "seg-btn", type: "button", "aria-pressed": "false" })
  };
  const customDelayLabel = el("label", { for: "xf12-delay-ms" });
  const customDelayInput = el("input", {
    class: "num-input", id: "xf12-delay-ms", type: "number", min: "0", max: "30000", step: "50", value: "550"
  });
  const customScrollLabel = el("label", { for: "xf12-scroll-ms" });
  const customScrollInput = el("input", {
    class: "num-input", id: "xf12-scroll-ms", type: "number", min: "200", max: "30000", step: "50", value: "1000"
  });
  const customGrid = el("div", { class: "custom-grid", hidden: "" },
    el("div", { class: "num-field" }, customDelayLabel, customDelayInput),
    el("div", { class: "num-field" }, customScrollLabel, customScrollInput)
  );
  const speedBlock = el("div", { class: "speed-block" },
    el("div", { class: "speed-meta" }, speedLabelEl, speedEstEl),
    el("div", { class: "seg", role: "group" }, speedBtns.safe, speedBtns.balanced, speedBtns.fast, speedBtns.custom),
    customGrid
  );

  const clampMs = (raw, min, max, fallback) => {
    const n = Number(raw);
    return Number.isFinite(n) ? Math.max(min, Math.min(max, Math.round(n))) : fallback;
  };
  const getTimings = () => {
    if (speedMode === "custom") {
      return {
        scroll: 180,
        confirm: 450,
        gap: clampMs(customDelayInput.value, 0, 30000, 550),
        load: clampMs(customScrollInput.value, 200, 30000, 1000)
      };
    }
    return SPEED_PRESETS[speedMode] || SPEED_PRESETS.safe;
  };
  const formatEstSec = tm => ((tm.scroll + tm.confirm + tm.gap) / 1000).toFixed(1);

  const statsMetaLabel = el("span");
  const statsStatusBadge = el("span", { class: "stats-badge" });
  const stat1Val = el("span", { class: "stat-val", text: "0" });
  const stat1Label = el("span", { class: "stat-label" });
  const stat2Val = el("span", { class: "stat-val", text: "0" });
  const stat2Label = el("span", { class: "stat-label" });
  const sessionLine = el("div", { class: "session-line", hidden: "" });

  const statsBlock = el("div", { class: "stats-block" },
    el("div", { class: "stats-meta" }, statsMetaLabel, statsStatusBadge),
    el("div", { class: "stats-grid" },
      el("div", { class: "stat" }, stat1Val, stat1Label),
      el("div", { class: "stat" }, stat2Val, stat2Label)
    ),
    sessionLine
  );

  const cardTop = el("div", { class: "card-top", hidden: "" });
  const cardKind = el("span", { class: "card-kind" });
  const cardAuthor = el("span", { class: "card-author" });
  cardTop.append(cardKind, cardAuthor);
  const cardText = el("p", { class: "card-text" });
  const cardHint = el("p", { class: "card-hint", hidden: "" });
  const card = el("div", { class: "card", "aria-live": "polite" }, cardTop, cardText, cardHint);

  const previewText = el("span");
  const previewBtn = el("button", { class: "btn", type: "button" },
    svgIcon(["M21 12a9 9 0 1 1-2.64-6.36", "M21 3v6h-6"], 14),
    previewText
  );
  const oneBtn = el("button", { class: "btn", type: "button" });
  const runBtn = el("button", { class: "btn btn-danger", type: "button" });
  const actions = el("div", { class: "actions" }, previewBtn, oneBtn, runBtn);

  const stopText = el("span");
  const stopBtn = el("button", { class: "btn stop-btn", type: "button", hidden: "" },
    svgIcon(["M6 6h12v12H6z"], 12),
    stopText,
    el("kbd", { text: "Esc" })
  );

  const footText = el("span");
  const footnote = el("div", { class: "footnote" },
    svgIcon(["M12 9v4", "M12 17h.01", "M10.29 3.86 1.82 18a2 2 0 0 0 1.71 3h16.94a2 2 0 0 0 1.71-3L13.71 3.86a2 2 0 0 0-3.42 0z"], 14),
    footText
  );
  const authorLink = el("a", {
    class: "author-link",
    href: "https://github.com/nguyenbaat/x-twitter-bulk-tweet-deleter",
    target: "_blank",
    rel: "noopener noreferrer",
    text: "nguyenbaat"
  });
  const repoLink = el("a", {
    class: "author-link",
    href: "https://github.com/nguyenbaat/x-twitter-bulk-tweet-deleter",
    target: "_blank",
    rel: "noopener noreferrer",
    text: "GitHub ↗"
  });
  const authorRow = el("div", { class: "author-row" },
    el("span", {}, "by ", authorLink),
    repoLink
  );

  panel.append(header, el("div", { class: "body" }, scope, speedBlock, statsBlock, card, actions, stopBtn), footnote, authorRow);

  // Custom Shadow DOM confirmation dialog (avoids native window.prompt and X's modal checks).
  const modalTitle = el("h2", { class: "modal-title", id: "xf12-confirm-title" });
  const modalCloseBtn = el("button", { class: "icon-btn", type: "button" }, svgIcon(["M18 6 6 18", "M6 6l12 12"], 16));
  const modalDesc = el("p", { class: "modal-desc" });
  const modalScopeLabel = el("span", { class: "modal-scope-label" });
  const modalScopeList = el("ul", { class: "modal-scope-list" });
  const modalWarn = el("p", { class: "modal-warn" });
  const modalInputLabel = el("label", { for: "xf12-confirm-input" });
  const modalInput = el("input", {
    class: "modal-input",
    id: "xf12-confirm-input",
    type: "text",
    autocomplete: "off",
    autocapitalize: "off",
    spellcheck: "false",
    placeholder: "@" + me
  });
  const modalCancelBtn = el("button", { class: "btn", type: "button" });
  const modalOkBtn = el("button", { class: "btn btn-danger", type: "button", disabled: "" });
  const modalBox = el("div", {
    class: "modal",
    role: "dialog",
    "aria-modal": "true",
    "aria-labelledby": "xf12-confirm-title"
  },
    el("div", { class: "modal-header" },
      el("div", { class: "modal-title-row" },
        svgIcon(["M12 9v4", "M12 17h.01", "M10.29 3.86 1.82 18a2 2 0 0 0 1.71 3h16.94a2 2 0 0 0 1.71-3L13.71 3.86a2 2 0 0 0-3.42 0z"], 16),
        modalTitle
      ),
      modalCloseBtn
    ),
    el("div", { class: "modal-body" },
      modalDesc,
      el("div", { class: "modal-scope" }, modalScopeLabel, modalScopeList),
      modalWarn,
      el("div", { class: "modal-field" }, modalInputLabel, modalInput)
    ),
    el("div", { class: "modal-footer" }, modalCancelBtn, modalOkBtn)
  );
  const modalBackdrop = el("div", { class: "modal-backdrop", hidden: "" }, modalBox);

  root.append(style, panel, modalBackdrop);
  document.body.append(host);

  let activeModalClose = null;
  function confirmRun(single, includePosts, includeReposts) {
    if (activeModalClose) return Promise.resolve(false);
    const s = t();
    const expected = "@" + me;
    modalTitle.textContent = single ? s.confirmTitleOne : s.confirmTitleAll;
    modalDesc.textContent = single ? s.confirmDescOne : s.confirmDescAll;
    modalScopeLabel.textContent = s.confirmScopeLabel;
    modalScopeList.replaceChildren();
    if (includePosts) modalScopeList.append(el("li", { text: s.confirmScopePosts }));
    if (includeReposts) modalScopeList.append(el("li", { text: s.confirmScopeReposts }));
    const modeNames = { safe: s.speedSafe, balanced: s.speedBalanced, fast: s.speedFast, custom: s.speedCustom };
    modalScopeList.append(el("li", { text: s.speedNote(modeNames[speedMode], formatEstSec(getTimings())) }));
    modalWarn.textContent = s.confirmWarning;
    modalInputLabel.textContent = s.confirmInputLabel(me);
    modalCancelBtn.textContent = s.confirmCancel;
    modalOkBtn.textContent = single ? s.confirmOkOne : s.confirmOkAll;
    modalCloseBtn.title = s.confirmClose;
    modalCloseBtn.setAttribute("aria-label", s.confirmClose);

    modalInput.value = "";
    modalInput.dataset.match = "false";
    modalOkBtn.disabled = true;
    modalBackdrop.hidden = false;

    const triggerEl = single ? oneBtn : runBtn;
    return new Promise(resolve => {
      const isMatch = () => modalInput.value.trim().toLowerCase() === expected;
      const done = ok => {
        if (!activeModalClose) return;
        activeModalClose = null;
        modalBackdrop.hidden = true;
        modalInput.oninput = null;
        modalInput.onkeydown = null;
        modalInput.onkeyup = null;
        modalInput.onkeypress = null;
        modalOkBtn.onclick = null;
        modalCancelBtn.onclick = null;
        modalCloseBtn.onclick = null;
        modalBackdrop.onclick = null;
        window.removeEventListener("keydown", onEsc, true);
        if (!ok && triggerEl && !triggerEl.disabled) triggerEl.focus();
        resolve(ok);
      };
      const onEsc = e => {
        if (e.key === "Escape") {
          e.preventDefault();
          e.stopPropagation();
          done(false);
        }
      };
      const stopKey = e => {
        // Prevent x.com global shortcuts (j/k/l/r/etc.) while typing the confirmation handle.
        e.stopPropagation();
      };
      activeModalClose = done;
      modalInput.oninput = () => {
        const matched = isMatch();
        modalInput.dataset.match = matched ? "true" : "false";
        modalOkBtn.disabled = !matched;
      };
      modalInput.onkeydown = e => {
        e.stopPropagation();
        if (e.key === "Enter" && isMatch()) {
          e.preventDefault();
          done(true);
        } else if (e.key === "Escape") {
          e.preventDefault();
          done(false);
        }
      };
      modalInput.onkeyup = stopKey;
      modalInput.onkeypress = stopKey;
      modalOkBtn.onclick = () => { if (isMatch()) done(true); };
      modalCancelBtn.onclick = () => done(false);
      modalCloseBtn.onclick = () => done(false);
      modalBackdrop.onclick = e => { if (e.target === modalBackdrop) done(false); };
      window.addEventListener("keydown", onEsc, true);
      requestAnimationFrame(() => modalInput.focus());
    });
  }

  // --- Runtime State ---
  let running = false;
  let stopped = false;
  let firstKey = "";
  let deleted = 0;
  let undone = 0;
  let detectedPosts = 0;
  let detectedReposts = 0;
  const seen = new Set();

  // Structured UI state so toggling EN/VI updates live without altering automation state.
  let view = {
    state: "ready",
    mode: "detected", // "detected" | "processed"
    cardType: "empty", // "preview" | "empty" | "active" | "searching" | "result"
    item: null, // { rt, author, snippet }
    resultKey: "",
    resultWrapCheck: false
  };

  function render() {
    const s = t();
    panel.setAttribute("aria-label", s.panelLabel);
    panel.dataset.state = view.state;
    tabEl.textContent = isReposts ? s.tabReposts : (isReplies ? s.tabReplies : s.tabPosts);
    langBtn.textContent = lang.toUpperCase();
    langBtn.title = s.switchLang;
    langBtn.setAttribute("aria-label", s.switchLang);
    closeBtn.title = s.close;
    closeBtn.setAttribute("aria-label", s.close);
    postsText.textContent = s.scopePosts;
    repostsText.textContent = s.scopeReposts;
    postsLabel.classList.toggle("disabled", running);
    repostsLabel.classList.toggle("disabled", running);
    speedLabelEl.textContent = s.speedLabel;
    speedBtns.safe.textContent = s.speedSafe;
    speedBtns.balanced.textContent = s.speedBalanced;
    speedBtns.fast.textContent = s.speedFast;
    speedBtns.custom.textContent = s.speedCustom;
    for (const key of Object.keys(speedBtns)) {
      speedBtns[key].setAttribute("aria-pressed", key === speedMode ? "true" : "false");
      speedBtns[key].disabled = running;
    }
    customGrid.hidden = speedMode !== "custom";
    customDelayLabel.textContent = s.speedDelay;
    customScrollLabel.textContent = s.speedScroll;
    customDelayInput.disabled = running;
    customScrollInput.disabled = running;
    speedEstEl.textContent = s.speedWaitFmt(formatEstSec(getTimings()));
    previewText.textContent = s.preview;
    oneBtn.textContent = s.runOne;
    runBtn.textContent = s.runAll;
    stopText.textContent = s.stop;
    footText.textContent = s.disclaimer;

    const statusMap = {
      ready: s.statusReady,
      empty: s.statusEmpty,
      running: s.statusRunning,
      done: s.statusDone,
      stopped: s.statusStopped,
      error: s.statusError
    };
    statsStatusBadge.textContent = statusMap[view.state] || s.statusReady;

    if (view.mode === "processed") {
      statsMetaLabel.textContent = s.metaProcessed;
      stat1Val.textContent = String(deleted);
      stat1Label.textContent = s.statDeleted;
      stat2Val.textContent = String(undone);
      stat2Label.textContent = s.statUndone;
      sessionLine.hidden = true;
    } else {
      statsMetaLabel.textContent = s.metaDetected;
      stat1Val.textContent = String(detectedPosts);
      stat1Label.textContent = s.statPosts;
      stat2Val.textContent = String(detectedReposts);
      stat2Label.textContent = s.statReposts;
      if (deleted > 0 || undone > 0) {
        sessionLine.textContent = s.sessionNote(deleted, undone);
        sessionLine.hidden = false;
      } else {
        sessionLine.hidden = true;
      }
    }

    if (view.cardType === "preview" && view.item) {
      cardTop.hidden = false;
      cardKind.textContent = view.item.rt ? s.nextUndo : s.nextDelete;
      cardAuthor.textContent = "@" + view.item.author;
      cardText.textContent = view.item.snippet;
      cardHint.textContent = s.scrollHint;
      cardHint.hidden = false;
    } else if (view.cardType === "active" && view.item) {
      cardTop.hidden = false;
      cardKind.textContent = view.item.rt ? s.activeUndo : s.activeDelete;
      cardAuthor.textContent = "@" + view.item.author;
      cardText.textContent = s.activeHint;
      cardHint.hidden = true;
    } else if (view.cardType === "searching") {
      cardTop.hidden = true;
      cardText.textContent = s.searching;
      cardHint.hidden = true;
    } else if (view.cardType === "result") {
      cardTop.hidden = true;
      const base = s[view.resultKey] || view.resultKey;
      cardText.textContent = view.resultWrapCheck ? s.errWithCheck(base) : base;
      cardHint.hidden = true;
    } else {
      cardTop.hidden = true;
      cardText.textContent = s.noItems;
      cardHint.hidden = true;
    }
  }

  function candidates() {
    const result = [];
    const local = new Set();
    for (const a of articles()) {
      const item = identify(a);
      if (!item) continue;
      const rt = repostsBox.checked && undo(a);
      if (!rt && !(postsBox.checked && item.author === me && more(a))) continue;
      const key = (rt ? "R" : "P") + item.id;
      if (!local.has(key)) result.push({ ...item, a, key, rt: Boolean(rt) });
      local.add(key);
    }
    return result;
  }

  function review() {
    if (running) return;
    const items = ownPage() ? candidates() : [];
    detectedReposts = items.filter(i => i.rt).length;
    detectedPosts = items.length - detectedReposts;
    const target = items[0];
    firstKey = target?.key || "";
    oneBtn.disabled = !target;
    runBtn.disabled = !target;
    if (!target) {
      view = { state: "empty", mode: "detected", cardType: "empty", item: null, resultKey: "", resultWrapCheck: false };
      render();
      return;
    }
    const snippet = (inside(target.a, '[data-testid="tweetText"]')[0]?.innerText || target.a.innerText)
      .replace(/\s+/g, " ").trim().slice(0, 120);
    view = {
      state: "ready",
      mode: "detected",
      cardType: "preview",
      item: { rt: target.rt, author: target.author, snippet },
      resultKey: "",
      resultWrapCheck: false
    };
    render();
  }

  const cancel = () => { stopped = true; };
  const keydown = e => { if (e.key === "Escape") cancel(); };
  const pointer = e => { if (e.isTrusted && !e.composedPath().includes(host)) cancel(); };
  const menu = '[role="menu"], [role="menuitem"], [data-testid="Dropdown"], [data-testid="unretweetConfirm"]';
  const modal = '[role="dialog"], [role="alertdialog"], [data-testid="confirmationSheetConfirm"], dialog[open]';
  const any = selector => all(selector).some(visible);
  const isDelete = n => /^(delete|delete (this )?(post|tweet)|xoa|xoa (bai dang|bai viet|tweet)( nay)?)$/.test(norm(n.innerText));

  function guard() {
    if (stopped || !host.isConnected) fail("errStopped");
    if (!ownPage() || document.hidden) fail("errNav");
    const warning = all('[data-testid="toast"], [role="alert"], [role="status"]').some(n =>
      visible(n) && !n.closest("article")
      && /rate limit|too many|try again|failed|went wrong|error|locked|suspended|gioi han|thu lai|da xay ra loi|khong the|tam khoa|dinh chi/.test(norm(n.innerText)));
    if (warning) fail("errRateLimit");
  }

  async function until(test, reasonKey) {
    for (let i = 0; i < 45; i++) {
      guard();
      const value = test();
      if (value) return value;
      await wait(120);
    }
    fail(reasonKey);
  }

  function same(item) {
    const current = identify(item.a);
    if (!item.a.isConnected || current?.id !== item.id || current?.author !== item.author) {
      fail("errChanged");
    }
  }

  function press(item, button) {
    guard();
    same(item);
    if (!visible(button) || button.disabled || button.getAttribute("aria-disabled") === "true") {
      fail("errDisabled");
    }
    button.click();
  }

  async function processItem(item, tm) {
    item.a.scrollIntoView({ block: "center", behavior: "instant" });
    await wait(tm.scroll);
    if (any(menu + ", " + modal)) fail("errOpenOverlay");
    if (item.rt) {
      press(item, undo(item.a));
      const choice = await until(() => unique(all('[data-testid="unretweetConfirm"], [role="menuitem"], [role="menu"] button')
        .filter(n => visible(n) && (n.dataset.testid === "unretweetConfirm"
          || /^(undo (repost|retweet)|hoan tac (bai )?dang lai|huy (bai )?dang lai)$/.test(norm(n.innerText))))),
        "errUndoBtn");
      if (any(modal) && !choice.closest('[role="dialog"]')) fail("errOtherDialog");
      press(item, choice);
    } else {
      if (item.author !== me) fail("errNotOwn");
      press(item, more(item.a));
      const del = await until(() => unique(all('[role="menuitem"], [role="menu"] button, [data-testid="Dropdown"] button')
        .filter(n => visible(n) && isDelete(n))), "errNoDelete");
      press(item, del);
      const confirmDelete = await until(() => {
        const options = all('[data-testid="confirmationSheetConfirm"], [role="alertdialog"] button, [role="dialog"] button, dialog[open] button, [role="alertdialog"] [role="button"], [role="dialog"] [role="button"]');
        return unique(options.filter(b => {
          if (!visible(b) || !isDelete(b)) return false;
          const d = b.closest('[role="alertdialog"], [role="dialog"], dialog[open], [data-testid="confirmationSheetDialog"]');
          return d && /\b(delete (this )?(post|tweet)|xoa (bai dang|bai viet|tweet))\b/.test(norm(d.innerText));
        }));
      }, "errNoConfirm");
      press(item, confirmDelete);
    }
    await wait(tm.confirm);
    await until(() => !any(modal + ", " + menu) && !articles().some(a =>
      identify(a)?.id === item.id && (!item.rt || undo(a))), "errUnconfirmed");
    seen.add(item.key);
    if (item.rt) undone++; else deleted++;
    view.mode = "processed";
    render();
  }

  async function start(single) {
    if (running || !firstKey) return;
    if (!ownPage() || candidates()[0]?.key !== firstKey) {
      review();
      return;
    }
    const includePosts = postsBox.checked;
    const includeReposts = repostsBox.checked;
    const confirmed = await confirmRun(single, includePosts, includeReposts);
    if (!confirmed) return;
    if (running || !host.isConnected || !ownPage() || candidates()[0]?.key !== firstKey) {
      review();
      return;
    }

    const tm = getTimings();
    running = true;
    stopped = false;
    actions.hidden = true;
    stopBtn.hidden = false;
    const controls = [
      oneBtn, runBtn, postsBox, repostsBox, previewBtn, closeBtn, langBtn,
      speedBtns.safe, speedBtns.balanced, speedBtns.fast, speedBtns.custom,
      customDelayInput, customScrollInput
    ];
    controls.forEach(node => { node.disabled = true; });
    render();
    window.addEventListener("keydown", keydown, true);
    window.addEventListener("pointerdown", pointer, true);
    document.addEventListener("visibilitychange", cancel);

    let resultKey = "doneAll";
    let resultState = "done";
    let wrapCheck = false;
    try {
      let idle = 0;
      let unchanged = 0;
      let previous = "";
      let initial = true;
      while (idle < 4 && unchanged < 7) {
        guard();
        if (any(modal + ", " + menu)) fail("errOpenOverlay");
        const items = candidates();
        if (items.some(item => seen.has(item.key))) fail("errReappeared");
        if (initial && items[0]?.key !== firstKey) fail("errFirstChanged");
        initial = false;
        const target = items[0];
        if (target) {
          idle = 0;
          unchanged = 0;
          view = {
            state: "running",
            mode: "processed",
            cardType: "active",
            item: { rt: target.rt, author: target.author, snippet: "" },
            resultKey: "",
            resultWrapCheck: false
          };
          render();
          await processItem(target, tm);
          if (single) {
            resultKey = "doneSingle";
            resultState = "done";
            break;
          }
          if (tm.gap > 0) await wait(tm.gap);
        } else {
          view = { state: "running", mode: "processed", cardType: "searching", item: null, resultKey: "", resultWrapCheck: false };
          render();
          const ids = articles().map(a => identify(a)?.id).join(",");
          unchanged = ids === previous ? unchanged + 1 : 0;
          previous = ids;
          const y = window.scrollY;
          window.scrollBy({ top: Math.max(250, Math.floor(innerHeight * 0.75)), behavior: "instant" });
          await wait(tm.load);
          idle = Math.abs(window.scrollY - y) < 3 ? idle + 1 : 0;
        }
      }
    } catch (error) {
      resultKey = error.i18nKey || error.message || "errUnconfirmed";
      resultState = resultKey === "errStopped" ? "stopped" : "error";
      wrapCheck = true;
    } finally {
      window.removeEventListener("keydown", keydown, true);
      window.removeEventListener("pointerdown", pointer, true);
      document.removeEventListener("visibilitychange", cancel);
      running = false;
      firstKey = "";
      actions.hidden = false;
      stopBtn.hidden = true;
      controls.forEach(node => { node.disabled = false; });
      oneBtn.disabled = true;
      runBtn.disabled = true;
      view = { state: resultState, mode: "processed", cardType: "result", item: null, resultKey, resultWrapCheck: wrapCheck };
      render();
    }
  }

  for (const key of Object.keys(speedBtns)) {
    speedBtns[key].onclick = () => {
      if (running) return;
      speedMode = key;
      render();
    };
  }
  const updateCustomSpeed = e => {
    e.stopPropagation();
    speedEstEl.textContent = t().speedWaitFmt(formatEstSec(getTimings()));
  };
  customDelayInput.oninput = updateCustomSpeed;
  customScrollInput.oninput = updateCustomSpeed;
  [customDelayInput, customScrollInput].forEach(inp => {
    inp.onkeydown = e => e.stopPropagation();
    inp.onkeyup = e => e.stopPropagation();
    inp.onkeypress = e => e.stopPropagation();
  });

  postsBox.onchange = review;
  repostsBox.onchange = review;
  previewBtn.onclick = review;
  oneBtn.onclick = () => start(true);
  runBtn.onclick = () => start(false);
  stopBtn.onclick = cancel;
  closeBtn.onclick = () => { if (!running) host.remove(); };
  langBtn.onclick = () => {
    lang = lang === "en" ? "vi" : "en";
    render();
  };

  review();
})();
