import { describe, expect, it } from "vitest";
import { SUPPORTED_LOCALES } from "../useLocale";

describe("POS language switcher locales", () => {
	it("supports Spanish when it is allowed by the POS profile", () => {
		expect(SUPPORTED_LOCALES.es).toMatchObject({
			name: "Spanish",
			nativeName: "Español",
			countryCode: "do",
			dir: "ltr",
		});
	});
});