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

	it("prints e-CF credit-note monetary values as positive without changing invoice data", () => {
		const creditNote = {
			...invoice,
			is_return: 1,
			dgii_ecf_type: "34",
			items: [{ item_name: "Returned item", qty: -1, rate: 1350, discount_amount: -100 }],
			grand_total: -1593,
			total_taxes_and_charges: -243,
			taxes: [{ description: "ITBIS", rate: 18, tax_amount: -243 }],
			discount_amount: -100,
			payments: [{ mode_of_payment: "Cash", amount: -1593 }],
			paid_amount: -1593,
			outstanding_amount: -1593,
		}
		const html = buildReceiptHTML(creditNote)

		expect(html).toContain("1 × 1,350.00")
		expect(html).toContain("1,350.00</strong>")
		expect(html).toContain("ITBIS (18%):</span><span>243.00")
		expect(html).toContain("1,593.00")
		expect(html).not.toContain("-1,350.00")
		expect(html).not.toContain("-1,593.00")
		expect(creditNote.grand_total).toBe(-1593)
		expect(creditNote.items[0].qty).toBe(-1)
	})
})