# Delete Tweets on X (Twitter) for Free – Bulk Tweet Deleter

A free, browser-based X (Twitter) bulk tweet deleter that runs directly in your browser console (`F12`). **No Chrome extension download, no software installation, and no API key required** — paste one self-contained script on your own `x.com` profile to preview and delete tweets, replies, and reposts.

- **Zero install:** No browser extension, ZIP file, app, or extra permissions needed
- **Quick links:** [Live Copy Page](https://nguyenbaat.github.io/x-twitter-bulk-tweet-deleter/) · [Raw `x-f12.js`](https://raw.githubusercontent.com/nguyenbaat/x-twitter-bulk-tweet-deleter/main/x-f12.js) · [MIT License](./LICENSE)
- **Languages:** English default with live `EN / VI` toggle · supports English and Vietnamese `x.com` UIs

| Preview & speed controls | Custom confirmation dialog | Running state |
| :---: | :---: | :---: |
| ![X-F12 preview panel with speed presets and redacted handle](./assets/panel-preview.png) | ![X-F12 dark confirmation modal with redacted handle](./assets/confirm-modal.png) | ![X-F12 running state with redacted handle](./assets/panel-running-v2.png) |

---

## ✨ Features

- **No extension or installation:** Runs directly in Chrome, Edge, or Firefox DevTools Console — nothing to download, unpack, or install.
- **Account-ownership check:** Runs only on your own `x.com/<handle>`, `/with_replies`, or `/reposts` tab.
- **Preview first:** Pasting the script only opens the panel; nothing is deleted automatically.
- **Scoped cleanup:** Toggle **posts/quotes/replies** and **reposts** independently.
- **Speed & delay controls:** Switch between `Safe` (~2.5s), `Balanced` (~1.3s), `Fast` (~0.7s), or `Custom` millisecond delays.
- **Custom dark modal:** Replaces native browser `prompt()` and requires typing `@<your-handle>` before running.
- **Fail-closed guards:** Skips quote tweets and nested cards, verifies delete modals, and halts on rate-limit notices.
- **Instant stop:** Press `Esc`, click outside the panel, hide the tab, or navigate away.

---

## 🚀 How to Delete Tweets on X for Free

1. **Back up your X archive** in **Settings → Your account → Download an archive of your data**.
2. **Copy [`x-f12.js`](./x-f12.js)** from the [Live Copy Page](https://nguyenbaat.github.io/x-twitter-bulk-tweet-deleter/) (**Copy script**), or open [raw `x-f12.js`](https://raw.githubusercontent.com/nguyenbaat/x-twitter-bulk-tweet-deleter/main/x-f12.js) and press `Ctrl+A` → `Ctrl+C` (`Cmd+A` → `Cmd+C` on macOS).
3. **Open your profile** at `https://x.com/<your-handle>` and wait for posts to load.
4. **Open DevTools → Console** with `F12` or `Ctrl+Shift+I` on Windows & Linux (`Cmd+Option+I` on macOS).
5. **Allow pasting (first time only):** if Chrome or Edge shows *"Don't paste code..."*, type the command below and press `Enter`:

   ```text
   allow pasting
   ```

6. **Paste and run:** click after `>`, press `Ctrl+V` (`Cmd+V` on macOS), and press `Enter` *(seeing `undefined` is normal)*.
7. **Preview, test 1, and confirm:** verify the detected count, click **Run 1** first, then type `@<your-handle>` in the dialog to start.

**Tip (reuse offline):** Save [`x-f12.js`](./x-f12.js) once in **Sources → Snippets → + New snippet** to run it anytime without copying again.

> **Note:** `x.com` may block remote `fetch()` / `eval()` calls via CSP. Copy-pasting or using a DevTools Snippet always works.

---

## How to Bulk Delete Tweets and Retweets

| Tab | URL | Default checkboxes |
| --- | --- | --- |
| **Posts** | `https://x.com/<your-handle>` | Both enabled (**Delete my posts...** & **Undo my reposts**) |
| **Reposts** | `https://x.com/<your-handle>/reposts` | **Undo my reposts** only |

1. Open your target tab from the table above and run [`x-f12.js`](./x-f12.js).
2. Pick a speed preset *(start with **Safe** for large accounts)*.
3. Click **Preview** to inspect the detected counts and first matched item.
4. Click **Run all** and type `@<your-handle>` to confirm. The panel scrolls automatically to load older items.

---

## How to Delete Tweet Replies

1. Open `https://x.com/<your-handle>/with_replies`.
2. Close any panel left open from another tab, then run [`x-f12.js`](./x-f12.js) again.
3. Keep **Delete my posts, quotes, and replies** checked *(optionally uncheck **Undo my reposts**)*.
4. Test with **Run 1**, then click **Run all** and confirm with `@<your-handle>`.

Only replies authored by your verified handle are targeted; other users' posts in the thread are ignored.

---

## How to Clear Your Tweet History

1. Run on **Posts** (`https://x.com/<your-handle>`) until no matches remain, then reload to verify.
2. Repeat on **Replies** (`https://x.com/<your-handle>/with_replies`).
3. Repeat on **Reposts** (`https://x.com/<your-handle>/reposts`).
4. Scroll manually if X pauses lazy loading, then click **Preview** to resume.

---

## How It Works

Runs locally inside a Shadow DOM overlay (`#x-f12-review-local`) so styles stay isolated from `x.com`:

- **Selects outermost posts:** Ignores `quoteTweet`, `card.wrapper`, and nested dialogs.
- **Verifies ownership:** Matches post ID and author handle against the signed-in profile link.
- **Executes standard UI clicks:** Uses **Undo repost** for reposts, or **More → Delete → Confirm** for your own posts.
- **Confirms removal:** Waits for modals to close and the target item to disappear before incrementing counters.
- **Monitors warnings:** Stops immediately on `rate limit`, `too many`, `try again`, `locked`, or `suspended` notices (EN & VI).

---

## 🔒 Privacy and Security

### What data does this script collect?

**None.** Everything runs strictly inside your active browser tab:

- No external server communication or `fetch()` requests
- No cookies, auth tokens, or API keys read
- No analytics, telemetry, or `localStorage` writes
- No build step or third-party dependencies — audit the full source in [`x-f12.js`](./x-f12.js)
- Typing `@<your-handle>` in the confirmation dialog stops key events from triggering `x.com` shortcuts

---

## ⚠️ Limitations and Account Risks

- **Session-dependent:** Requires an active signed-in `x.com` session in your browser.
- **Timeline pagination:** Can only process items X actually loads while scrolling (not hidden archive entries).
- **Rate limits:** Faster presets (`Fast` or low custom delays) increase the chance of rate limits or account locks.
- **Layout volatility:** Relies on current `x.com` DOM selectors and EN/VI button labels; stops safely if X changes them.
- **No undo:** Deleted posts are permanent and cannot be recovered by this script.
- **Tab visibility:** Keep the tab open and active; switching or hiding the tab stops execution immediately.

---

## ❓ Frequently Asked Questions

<details>
<summary><strong>Do I need to download an extension or install anything?</strong></summary>

No. There is no Chrome extension, desktop app, ZIP file, or npm package to install. Just paste [`x-f12.js`](./x-f12.js) into your browser's DevTools Console (`F12`) and remove tweets directly from `x.com`.

</details>

<details>
<summary><strong>Can I delete all my tweets for free?</strong></summary>

Yes. The script is open source and runs in your browser DevTools with no sign-up, subscription, or paid tier. It can only remove posts that X loads on your live profile timeline.

</details>

<details>
<summary><strong>How do I delete tweets without an API key?</strong></summary>

Instead of calling the X API, [`x-f12.js`](./x-f12.js) inspects the visible page DOM and clicks the same menus and confirmation buttons you would click manually. No developer account or API key is needed.

</details>

<details>
<summary><strong>Can I delete tweets older than 3,200 posts?</strong></summary>

It depends on what X loads in your browser. X's web profile timeline typically stops showing older posts beyond its pagination limit (historically around 3,200 items per tab). Older posts hidden from your profile timeline will not be detected.

</details>

<details>
<summary><strong>Can I delete my tweet archive?</strong></summary>

No. This script does not read, parse, or upload X archive `.zip` files. Download your archive as a backup first; removing posts missing from your live profile timeline requires a separate archive-based tool.

</details>

<details>
<summary><strong>Is it safe to bulk delete tweets on X?</strong></summary>

The script makes no external requests and verifies profile ownership, nested quotes, and delete dialogs before clicking. The main risk comes from **X's automation and rate-limit policies** — deleting hundreds of posts quickly can trigger temporary limits or suspension. Start on **Safe** speed and test **Run 1** first.

</details>

---

## 📄 License

Released under the [MIT License](./LICENSE).

Created by [nguyenbaat](https://github.com/nguyenbaat/x-twitter-bulk-tweet-deleter).
