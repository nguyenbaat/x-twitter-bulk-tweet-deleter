# Delete Tweets on X (Twitter) for Free – Bulk Tweet Deleter

A free, self-contained browser console script that opens a floating Shadow DOM control panel on your own `x.com` profile to preview and bulk delete posts, replies, and reposts with no API key required.

- **English by default** with a live `EN / VI` toggle inside the panel.
- **Pure DOM automation** — no cookies, auth tokens, hidden APIs, or external servers.
- **Custom dark confirmation modal** (replaces native browser `prompt()`), handle verification, and instant `Esc` stop.
- **Adjustable speed presets** (`Safe`, `Balanced`, `Fast`, and `Custom` millisecond delays).
- **Works on both English and Vietnamese `x.com` interfaces.**

| Preview & speed controls | Custom confirmation dialog | Running state |
| :---: | :---: | :---: |
| ![X-F12 preview panel with speed presets and redacted handle](./assets/panel-preview.png) | ![X-F12 dark confirmation modal with redacted handle](./assets/confirm-modal.png) | ![X-F12 running state with redacted handle](./assets/panel-running.png) |

> Live page & one-click copy: [nguyenbaat.github.io/x-twitter-bulk-tweet-deleter](https://nguyenbaat.github.io/x-twitter-bulk-tweet-deleter/) · Source: [`x-f12.js`](./x-f12.js)

## Features

- **Account-ownership check:** Runs only when the URL matches your signed-in profile link on `x.com/<handle>`, `/with_replies`, or `/reposts`.
- **Preview before deleting:** Pasting the script only opens the panel. Review detected counts and inspect the next item before taking action.
- **Scoped cleanup:** Toggle posts/quotes/replies and reposts independently.
- **Test single items first:** Use **Run 1** to verify behavior on one item before choosing **Run all**.
- **Speed and delay controls:** Switch between `Safe` (~2.5s fixed wait), `Balanced` (~1.3s), `Fast` (~0.7s), or `Custom` delay and scroll wait values.
- **Fail-closed safety guards:** Ignores quote tweets and nested cards, verifies delete confirmation dialogs, and stops automatically on rate-limit warnings or DOM mismatches.
- **Emergency stop triggers:** Press `Esc`, click anywhere outside the panel, switch/hide the tab, or navigate away.

## How to Delete Tweets on X for Free

1. Request and download your X archive first as a backup (**Settings → Your account → Download an archive of your data**).
2. Open your own profile on `https://x.com/<your-handle>` (or `/with_replies` / `/reposts`) and wait for items to finish loading.
3. Copy the script from the [GitHub Pages site](https://nguyenbaat.github.io/x-twitter-bulk-tweet-deleter/) or open [raw `x-f12.js`](https://raw.githubusercontent.com/nguyenbaat/x-twitter-bulk-tweet-deleter/main/x-f12.js) and press `Ctrl+A` then `Ctrl+C`.
4. Open DevTools and run the script:
   - **Windows / Linux:** Press `F12` (or `Ctrl+Shift+I`), then select the **Console** tab.
   - **macOS:** Press `Cmd+Option+I`, then select the **Console** tab.
   - If Chrome or Edge blocks pasting with a warning (*"Don't paste code into the DevTools Console..."*), type `allow pasting` in the Console and press `Enter` first.
   - Click after the `>` prompt, press `Ctrl+V` (`Cmd+V` on macOS), and press `Enter`.
   - You will see `undefined` printed in the Console — that is normal, and the dark floating panel will appear in the bottom-right corner.
   - **Optional (reuse offline without re-pasting):** In DevTools go to **Sources → Snippets → + New snippet**, name it `x-f12`, paste `x-f12.js`, press `Ctrl+S` to save, then right-click → **Run** (or `Ctrl+Enter`) whenever you open your profile.
5. Confirm the detected counts in the floating panel and click **Run 1** to test on your first item.
6. Type `@<your-handle>` in the confirmation dialog to execute.

> **Note:** `x.com` may block remote `fetch()` and `eval()` calls via Content Security Policy (CSP). Copy-pasting directly from the [GitHub Pages site](https://nguyenbaat.github.io/x-twitter-bulk-tweet-deleter/) or saving a DevTools Snippet avoids CSP issues reliably.

## How to Bulk Delete Tweets and Retweets

1. Open either:
   - **Posts tab** (`https://x.com/<your-handle>`) — both checkboxes start enabled (**Delete my posts, quotes, and replies** and **Undo my reposts**).
   - **Reposts tab** (`https://x.com/<your-handle>/reposts`) — only **Undo my reposts** starts enabled by default for safety.
2. Choose a speed preset. Start with **Safe** for large accounts to reduce rate-limit pressure.
3. Click **Preview** to verify the first matched item and total count currently in view.
4. Click **Run all** and type `@<your-handle>` to confirm. The panel automatically scrolls to load and process older items visible on the timeline.

## How to Delete Tweet Replies

1. Switch to your **Replies** tab at `https://x.com/<your-handle>/with_replies`.
2. Run [`x-f12.js`](./x-f12.js) in DevTools Console (if already open on **Posts**, close the panel first and run again on `/with_replies`).
3. Keep **Delete my posts, quotes, and replies** checked, and optionally uncheck **Undo my reposts**.
4. Test with **Run 1**, then click **Run all** and confirm with `@<your-handle>`.

Only replies authored by your verified handle are targeted; other users' posts shown in the same thread are ignored.

## How to Clear Your Tweet History

1. Run the script on **Posts** (`https://x.com/<your-handle>`) until no more items appear, then reload the page to verify.
2. Repeat on **Replies** (`https://x.com/<your-handle>/with_replies`).
3. Repeat on **Reposts** (`https://x.com/<your-handle>/reposts`) to clear remaining reposts.
4. Scroll down manually if X temporarily pauses lazy loading, then click **Preview** again to resume.

## How It Works

The script runs locally inside a Shadow DOM overlay (`#x-f12-review-local`) so its styles do not clash with `x.com` and its confirmation dialog does not interfere with X's modal checks:

1. Matches outermost `article` elements in the timeline while excluding `quoteTweet`, `card.wrapper`, and nested dialogs.
2. Verifies the post ID and author handle against the signed-in profile link on the navigation bar.
3. For reposts, clicks the active **Undo repost** action and confirms inside the menu.
4. For your own posts, opens the **More** menu, finds the exact **Delete** option, verifies the confirmation modal text, and clicks confirm.
5. Waits until the menu/dialog closes and the target item disappears from the DOM before counting it as processed.
6. Watches for toast/alert warnings (`rate limit`, `too many`, `try again`, `locked`, `suspended`, and Vietnamese equivalents) and stops immediately if any appear.

## Privacy and Security

- **Zero network requests:** No `fetch`, `XMLHttpRequest`, analytics, telemetry, or external servers.
- **No credentials touched:** Does not read cookies, local storage, session tokens, or API keys.
- **No build step or dependencies:** One plain, auditable JavaScript file ([`x-f12.js`](./x-f12.js)).
- **Handle-gated confirmation:** Nothing is deleted until you manually type `@<your-handle>` into the custom dialog. Typing inside the input also stops key events from propagating to `x.com` keyboard shortcuts.

## Limitations and Account Risks

- **Deletion is permanent:** Deleted posts cannot be restored. Always download your X archive first.
- **Automation policy risk:** Even though the script clicks the standard UI with delays, X may rate-limit, temporarily lock, or suspend accounts that perform bulk automated actions. Faster presets (`Fast` / low custom delays) raise this risk.
- **Layout dependency:** Selectors rely on X's current web DOM (`data-testid`, `aria-label`, and EN/VI button text). If X updates its UI, the script stops instead of clicking blindly.
- **Browser visibility:** Keep the tab open and active while running; hiding or switching tabs triggers an automatic stop.

## Frequently Asked Questions

### Can I delete all my tweets for free?

Yes. The script is open source and runs entirely in your browser DevTools with no subscription, account sign-up, or paid tier. However, it can only remove posts that X actually loads on your profile timeline.

### How do I delete tweets without an API key?

Instead of calling the X API, [`x-f12.js`](./x-f12.js) reads the visible timeline DOM and clicks the same menus and confirmation buttons you would click manually. No developer account or API key is needed.

### Can I delete tweets older than 3,200 posts?

It depends on what X loads in your browser. X's web profile timeline typically stops surfacing older posts beyond its pagination limit (historically around 3,200 items per tab). This script only processes posts that appear while scrolling on `x.com`; older posts hidden from your profile timeline will not be detected.

### Can I delete my tweet archive?

No. This script does not upload, read, or parse X archive `.zip` files. Download your archive as a backup before running bulk cleanup; deleting posts that are missing from your live profile timeline requires a separate archive-based tool.

### Is it safe to bulk delete tweets on X?

The script itself makes no external requests and checks profile ownership, nested quotes, and delete dialogs before every click. The main risk comes from **X's automation and rate-limit policies** — running hundreds of deletions rapidly can trigger temporary limits or account suspension. Start with **Safe** speed, test **Run 1** first, and pause if any warning appears.

## License

Released under the [MIT License](./LICENSE).

Created by [nguyenbaat](https://github.com/nguyenbaat/x-twitter-bulk-tweet-deleter).
