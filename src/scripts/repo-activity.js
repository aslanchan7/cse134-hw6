// <repo-activity repo="owner/name" count="5"></repo-activity>
//
// Shows the newest commits of a public GitHub repository, fetched in the browser.
// The page can change the observed `count` attribute (see the <select> in
// RepoActivitySection.astro); the choice is remembered in localStorage.

const API_ROOT = "https://api.github.com";
const FETCH_LIMIT = 10; // fetched once; `count` only changes how many are shown
const TIMEOUT_MS = 8000;
const ALLOWED_COUNTS = [3, 5, 10];
const DEFAULT_COUNT = 5;
const STORAGE_KEY = "repo-activity-count";
const REPO_PATTERN = /^[\w.-]+\/[\w.-]+$/;

// One error type so the catch block can turn every failure into plain language.
class FetchProblem extends Error {
    constructor(kind, status) {
        super(`${kind}${status ? ` (${status})` : ""}`);
        this.kind = kind;
        this.status = status;
    }
}

function describeProblem(error) {
    if (error instanceof FetchProblem) {
        switch (error.kind) {
            case "rate-limit":
                return "GitHub has temporarily limited requests from this connection.";
            case "not-found":
                return "GitHub couldn't find this repository.";
            case "format":
                return "GitHub sent data in a format this page didn't expect.";
            case "config":
                return "This component needs a repository like owner/name.";
            default:
                return `GitHub returned an error (status ${error.status}).`;
        }
    }
    if (error instanceof SyntaxError) {
        return "GitHub sent data in a format this page didn't expect.";
    }
    if (error?.name === "TimeoutError" || error?.name === "AbortError") {
        return "GitHub took too long to respond.";
    }
    return "Couldn't reach GitHub. Check your internet connection.";
}

// Keep only well-formed commits so one odd entry can't break the whole list.
function parseCommits(data) {
    if (!Array.isArray(data)) throw new FetchProblem("format");

    const commits = [];
    for (const item of data) {
        const message = item?.commit?.message;
        const url = item?.html_url;
        const date = new Date(item?.commit?.author?.date ?? item?.commit?.committer?.date);

        if (
            typeof item?.sha !== "string" ||
            typeof message !== "string" ||
            typeof url !== "string" ||
            !url.startsWith("https://github.com/") ||
            Number.isNaN(date.getTime())
        ) {
            continue;
        }

        const firstLine = message.split("\n")[0].trim() || "(no commit message)";
        commits.push({
            sha: item.sha.slice(0, 7),
            title: firstLine.length > 90 ? `${firstLine.slice(0, 89)}…` : firstLine,
            url,
            author: typeof item.commit?.author?.name === "string" ? item.commit.author.name : "Unknown author",
            date,
        });
    }

    if (data.length > 0 && commits.length === 0) throw new FetchProblem("format");
    return commits;
}

const relativeFormat = new Intl.RelativeTimeFormat("en", { numeric: "auto" });
const TIME_UNITS = [
    ["year", 31536000],
    ["month", 2592000],
    ["week", 604800],
    ["day", 86400],
    ["hour", 3600],
    ["minute", 60],
];

function relativeTime(date) {
    const seconds = Math.round((date.getTime() - Date.now()) / 1000);
    for (const [unit, size] of TIME_UNITS) {
        if (Math.abs(seconds) >= size) return relativeFormat.format(Math.round(seconds / size), unit);
    }
    return "just now";
}

function clockTime(date) {
    return date.toLocaleTimeString([], { hour: "numeric", minute: "2-digit" });
}

class RepoActivity extends HTMLElement {
    static get observedAttributes() {
        return ["count"];
    }

    get repo() {
        return this.getAttribute("repo") ?? "";
    }

    get count() {
        const value = Number(this.getAttribute("count"));
        return ALLOWED_COUNTS.includes(value) ? value : DEFAULT_COUNT;
    }

    connectedCallback() {
        if (this.list) return; // already built (e.g. element was moved)

        const saved = this.readSavedCount();
        if (saved) this.setAttribute("count", String(saved));

        this.build();
        this.load();
    }

    attributeChangedCallback() {
        // Runs before build() when the attribute is first parsed; only re-render once data exists.
        if (this.commits) this.render();
    }

    build() {
        this.headline = document.createElement("p");
        this.headline.className = "repo-activity__headline";

        this.list = document.createElement("ol");
        this.list.className = "repo-activity__list";

        this.refresh = document.createElement("button");
        this.refresh.type = "button";
        this.refresh.className = "custom-button-style";
        this.refresh.addEventListener("click", () => {
            if (this.dataset.state !== "loading") this.load(); // ignore clicks while a request is running
        });

        // role="status" is a polite live region: screen readers announce each change.
        this.status = document.createElement("p");
        this.status.className = "repo-activity__status";
        this.status.setAttribute("role", "status");

        const footer = document.createElement("div");
        footer.className = "repo-activity__footer";
        footer.append(this.refresh, this.status);

        this.more = document.createElement("a");
        this.more.className = "repo-activity__more";
        this.more.href = `https://github.com/${this.repo}/commits`;
        this.more.textContent = "See every commit on GitHub";

        this.replaceChildren(this.headline, this.list, footer, this.more);
    }

    async load() {
        if (!REPO_PATTERN.test(this.repo)) {
            this.setState("error", describeProblem(new FetchProblem("config")));
            return;
        }

        this.setState("loading");

        try {
            const response = await fetch(
                `${API_ROOT}/repos/${this.repo}/commits?per_page=${FETCH_LIMIT}`,
                { signal: AbortSignal.timeout?.(TIMEOUT_MS) },
            );

            // fetch() only rejects on network failure; an HTTP 404 or 500 still "succeeds",
            // so the status has to be checked by hand.
            if (!response.ok) {
                if (response.status === 403 || response.status === 429) throw new FetchProblem("rate-limit", response.status);
                if (response.status === 404) throw new FetchProblem("not-found", 404);
                throw new FetchProblem("http", response.status);
            }

            this.commits = parseCommits(await response.json());
            this.loadedAt = new Date();
            this.render();
            this.setState("success");
        } catch (error) {
            console.error("Could not load commits.", error);
            this.setState("error", describeProblem(error));
        }
    }

    render() {
        const shown = this.commits.slice(0, this.count);
        this.list.replaceChildren(...shown.map((commit) => this.commitItem(commit)));

        if (this.commits.length === 0) {
            this.headline.textContent = "This repository has no commits yet.";
        } else {
            const latest = this.commits[0];
            this.headline.textContent = `Latest commit ${relativeTime(latest.date)}, by ${latest.author}.`;
        }

        if (this.dataset.state === "success") this.showSuccessStatus();
    }

    commitItem(commit) {
        const item = document.createElement("li");

        const link = document.createElement("a");
        link.href = commit.url;
        link.textContent = commit.title; // textContent, never innerHTML: commit text is untrusted

        const meta = document.createElement("span");
        meta.className = "repo-activity__meta";

        const sha = document.createElement("code");
        sha.textContent = commit.sha;

        const time = document.createElement("time");
        time.dateTime = commit.date.toISOString();
        time.title = commit.date.toLocaleString();
        time.textContent = relativeTime(commit.date);

        meta.append(sha, " · ", commit.author, " · ", time);
        item.append(link, meta);
        return item;
    }

    showSuccessStatus() {
        const shown = Math.min(this.count, this.commits.length);
        this.status.textContent = this.commits.length === 0
            ? "Loaded from GitHub."
            : `Showing the ${shown} newest ${shown === 1 ? "commit" : "commits"}. Loaded from GitHub at ${clockTime(this.loadedAt)}.`;
    }

    setState(state, message = "") {
        this.dataset.state = state; // CSS hook: loading | success | error
        // aria-disabled (not the disabled attribute) so a focused button keeps keyboard focus while loading
        this.refresh.setAttribute("aria-disabled", String(state === "loading"));

        if (state === "loading") {
            this.refresh.textContent = "Loading…";
            this.status.textContent = "Loading the newest commits from GitHub…";
        } else if (state === "success") {
            this.refresh.textContent = "Refresh";
            this.showSuccessStatus();
        } else {
            this.refresh.textContent = "Try again";
            const stale = this.commits
                ? ` The commits shown are from ${clockTime(this.loadedAt)}, so they may be out of date.`
                : "";
            this.status.textContent = `${message} Select “Try again” to retry.${stale}`;
            if (!this.commits) this.headline.textContent = "Recent commits aren't available right now.";
        }
    }

    // ----- the page's <select> calls this (HW5 pattern: control changes an observed attribute) -----

    setCount(value) {
        const number = Number(value);
        if (!ALLOWED_COUNTS.includes(number)) return;
        this.setAttribute("count", String(number));
        this.saveCount(number);
    }

    readSavedCount() {
        try {
            const value = Number(localStorage.getItem(STORAGE_KEY));
            return ALLOWED_COUNTS.includes(value) ? value : null;
        } catch {
            return null; // storage blocked: fall back to the default
        }
    }

    saveCount(value) {
        try {
            localStorage.setItem(STORAGE_KEY, String(value));
        } catch {
            // Not saving is fine; the choice still applies for this visit.
        }
    }
}

customElements.define("repo-activity", RepoActivity);

// Wire up the surrounding page's control. It starts hidden in the HTML because
// it does nothing without JavaScript, so it is revealed here.
const select = document.querySelector("#commit-count");
const widget = document.querySelector("repo-activity");

if (select && widget) {
    select.value = String(widget.count);
    select.closest(".repo-controls").hidden = false;
    select.addEventListener("change", () => widget.setCount(select.value));
}
