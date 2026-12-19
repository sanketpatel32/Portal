import { expect, test } from "bun:test";
import {
	navigationToPath,
	parseNavigationFromPath,
	updateNavigationPath,
} from "../client/src/lib/app-navigation";

test("current tile paths round-trip", () => {
	const path = navigationToPath(1, "markdown-previewer");
	expect(parseNavigationFromPath(path)).toEqual({
		activeApp: 1,
		activeSubapp: "markdown-previewer",
	});
});

test("old bookmarks resolve to the clock and bookmark tiles", () => {
	expect(parseNavigationFromPath("/app/2")).toEqual({
		activeApp: 1,
		activeSubapp: "clock-calendar",
	});
	expect(parseNavigationFromPath("/app/3/")).toEqual({
		activeApp: 1,
		activeSubapp: "bookmark-manager",
	});
});

test("incomplete or unknown routes return to the grid", () => {
	for (const path of ["/app/1", "/app/4", "/app/1/missing", "/app/2/missing"]) {
		expect(parseNavigationFromPath(path)).toEqual({
			activeApp: null,
			activeSubapp: null,
		});
	}
});

test("normalizing a legacy URL replaces it but opening a new tile pushes", () => {
	const previous = Object.getOwnPropertyDescriptor(globalThis, "window");
	const calls: string[] = [];
	const location = new URL("https://portal.example/app/2?mode=test");
	const history = {
		replaceState(_: unknown, _title: string, url: string) {
			calls.push("replace " + url);
			location.href = new URL(url, location).href;
		},
		pushState(_: unknown, _title: string, url: string) {
			calls.push("push " + url);
			location.href = new URL(url, location).href;
		},
	};
	Object.defineProperty(globalThis, "window", {
		configurable: true,
		value: { location, history },
	});
	try {
		updateNavigationPath(1, "clock-calendar");
		updateNavigationPath(1, "clock-calendar");
		updateNavigationPath(1, "bookmark-manager");
		location.pathname = "/app/1/missing";
		updateNavigationPath(null, null);
		expect(calls).toEqual([
			"replace /app/1/clock-calendar?mode=test",
			"push /app/1/bookmark-manager?mode=test",
			"replace /?mode=test",
		]);
	} finally {
		if (previous) Object.defineProperty(globalThis, "window", previous);
		else Reflect.deleteProperty(globalThis, "window");
	}
});
