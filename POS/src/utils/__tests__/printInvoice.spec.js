import { describe, expect, it, vi } from "vitest"

vi.mock("@/utils/apiWrapper", () => ({ call: vi.fn() }))
vi.mock("@/utils/offline/offlineReceiptCache", () => ({
	getOfflineReceiptPayload: vi.fn(),
}))
vi.mock("@/utils/offline/sync", () => ({
	getOfflineInvoiceByOfflineId: vi.fn(),
}))
vi.mock("@/utils/offline/workerClient", () => ({
	offlineWorker: { markOfflineInvoicePrinted: vi.fn() },
}))
vi.mock("@/stores/posSettings", () => ({
	usePOSSettingsStore: () => ({ settings: {} }),
}))
vi.mock("@/utils/qzTray", () => ({ printHTML: vi.fn() }))

import { buildReceiptHTML } from "../printInvoice"
import { translatePrintLabel } from "../printLanguage"

describe("local receipt footer", () => {
	const invoice = {
		name: "POS-INV-001",
		company: "Example Company",
		posting_date: "2026-12-01",
		items: [],
		payments: [],
		grand_total: 0,
	}

	it("keeps the thank-you message without displaying vendor branding", () => {
		const html = buildReceiptHTML(invoice)

		expect(html).toContain(translatePrintLabel("Thank you for your business!"))
		expect(html).not.toContain("BrainWise")
		expect(html).not.toContain("nexus.brainwise.me")
	})

	it("preserves a custom invoice footer without adding vendor branding", () => {
		const html = buildReceiptHTML({ ...invoice, footer: "Visit us again" })

		expect(html).toContain("Visit us again")
		expect(html).not.toContain("BrainWise")
	})
})