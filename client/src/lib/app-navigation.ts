import type { AppOneSubappId } from "../types/app";

const VALID_SUBAPP_IDS = new Set<AppOneSubappId>([
	"github-issue-analyser",
	"expense-tracker",
	"nosql-client",
	"subapp4",
	"postman",
	"writing-agent",
	"subapp8",
	"cron-scheduler",
	"clock-calendar",
	"bookmark-manager",
	"picker-wheel",
	"json-toolkit",
	"generator-tools",
	"text-tools",
	"color-tools",
	"time-tools",
	"markdown-previewer",
	"http-status",
]);

// Legacy app numbers (pre-portal-grid) → their new subapp tile. Time & Cal used
// to be app 2, Bookmark was app 3. Old bookmarked URLs are redirected so they
// don't land on a blank screen.
const LEGACY_APP_TO_SUBAPP: Record<number, AppOneSubappId> = {
	2: "clock-calendar",
	3: "bookmark-manager",
};

export type AppNavigation = {
	activeApp: number | null;
	activeSubapp: AppOneSubappId | null;
};

function isValidSubappId(value: string): value is AppOneSubappId {
	return VALID_SUBAPP_IDS.has(value as AppOneSubappId);
}

export function parseNavigationFromPath(pathname: string): AppNavigation {
	const parts = pathname.split("/").filter(Boolean);
	const home = { activeApp: null, activeSubapp: null };
	if (parts[0] !== "app") return home;

	if (parts.length === 3 && parts[1] === "1" && isValidSubappId(parts[2])) {
		return { activeApp: 1, activeSubapp: parts[2] };
	}

	// Only bare legacy bookmarks map to a tile.
	if (parts.length === 2 && (parts[1] === "2" || parts[1] === "3")) {
		return { activeApp: 1, activeSubapp: LEGACY_APP_TO_SUBAPP[Number(parts[1])] };
	}

	return home;
}

export function navigationToPath(
	activeApp: number | null,
	activeSubapp: AppOneSubappId | null,
): string {
	if (activeApp === null || !activeSubapp) return "/";
	return `/app/${activeApp}/${activeSubapp}`;
}

export function updateNavigationPath(
	activeApp: number | null,
	activeSubapp: AppOneSubappId | null,
	replace = false,
): void {
	const next = navigationToPath(activeApp, activeSubapp);
	if (window.location.pathname === next) {
		return;
	}

	const url = `${next}${window.location.search}`;
	// A bookmark or popstate already points at this view. Rewriting the URL
	// must not add another entry or discard the browser's forward history.
	const current = parseNavigationFromPath(window.location.pathname);
	if (
		replace ||
		(current.activeApp === activeApp && current.activeSubapp === activeSubapp)
	) {
		window.history.replaceState(window.history.state, "", url);
	} else {
		window.history.pushState(null, "", url);
	}
}

export function clearNavigationPath(): void {
	const url = `${window.location.origin}/${window.location.search}`;
	window.history.replaceState(null, "", url);
}

export function readInitialNavigation(): AppNavigation {
	return parseNavigationFromPath(window.location.pathname);
}
