import { expect, mock, test } from "bun:test";
import { cronMatches } from "../server/cron-utils";

const settings: { MONGODB_URI?: string } = {};
mock.module("../server/env", () => ({ env: settings }));
const { resolveMongoUriRequest } = await import("../server/nosql-mongo");

test("the MongoDB tool also works with SQLite-only app storage", () => {
	const uri = "mongodb://localhost/example";
	const request = new Request("http://localhost/", {
		headers: { "X-MongoDB-URI": uri },
	});
	expect(resolveMongoUriRequest(request)).toEqual({ ok: true, uri });
	settings.MONGODB_URI = `${uri}/`;
	try {
		expect(resolveMongoUriRequest(request)).toEqual({
			ok: false,
			reason: "app_database",
		});
	} finally {
		delete settings.MONGODB_URI;
	}
});

test("cron applies step intervals inside ranges", () => {
	const at = new Date(2026, 0, 5, 12, 15);
	expect(cronMatches("5-25/10 * * * *", at)).toBe(true);
	expect(cronMatches("5-25/6 * * * *", at)).toBe(false);
	expect(cronMatches("30-5 * * * *", at)).toBe(false);
});
