/**
 * @vitest-environment jsdom
 */
import { mount, flushPromises } from "@vue/test-utils"
import { beforeEach, describe, expect, it, vi } from "vitest"

const callMock = vi.hoisted(() => vi.fn())
const t = (source, values) =>
	values
		? source.replace(/\{(\d+)\}/g, (_, index) => values[index] ?? "")
		: source
globalThis.__ = t

vi.mock("frappe-ui", () => ({
	Button: { template: "<button><slot /></button>" },
	Dialog: {
		template: "<div v-if='modelValue' :data-size='options.size'><slot name='body-content' /></div>",
		props: ["modelValue", "options"],
	},
}))
vi.mock("@/utils/apiWrapper", () => ({ call: (...args) => callMock(...args) }))

import SupplierPaymentsListDialog from "../SupplierPaymentsListDialog.vue"
import { formatDate, formatTime } from "@/utils/currency"

describe("SupplierPaymentsListDialog", () => {
	beforeEach(() => callMock.mockReset())

	it("loads payments for the active shift and presents the count and total", async () => {
		callMock.mockResolvedValue({
			message: {
				payments: [
					{
						payment_entry: "ACC-PAY-001",
						purchase_invoice: "ACC-PINV-001",
						supplier: "Supplier A",
						mode_of_payment: "Cash",
						amount: 125.5,
						posting_date: "2026-12-04",
						creation: "2026-12-04 10:30:00",
					},
					{
						payment_entry: "ACC-PAY-002",
						purchase_invoice: "ACC-PINV-002",
						supplier: "Supplier B",
						mode_of_payment: "Cash",
						amount: 74.5,
					},
				],
				count: 2,
				total: 200,
				company_currency: "DOP",
			},
		})
		const wrapper = mount(SupplierPaymentsListDialog, {
			props: {
				modelValue: false,
				posProfile: "POSNEXT",
				posOpeningShift: "POS-OPEN-001",
				currency: "DOP",
				isOffline: false,
			},
			global: { mocks: { __: t } },
		})

		await wrapper.setProps({ modelValue: true })
		await flushPromises()

		expect(callMock).toHaveBeenCalledWith(
			"pos_next.api.supplier_payments.get_supplier_payments_for_shift",
			{ pos_profile: "POSNEXT", pos_opening_shift: "POS-OPEN-001" },
		)
		expect(wrapper.text()).toContain("ACC-PAY-001")
		expect(wrapper.text()).toContain("ACC-PINV-002")
		expect(wrapper.text()).toContain(formatDate("2026-12-04"))
		expect(wrapper.text()).toContain(formatTime("2026-12-04 10:30:00"))
		expect(wrapper.find(".supplier-payments-list-dialog").exists()).toBe(true)
		expect(wrapper.find("[data-size='7xl']").exists()).toBe(true)
		expect(wrapper.find("article").exists()).toBe(true)
		expect(wrapper.find("article p.whitespace-nowrap").exists()).toBe(true)
		expect(wrapper.text()).toContain("2")
		expect(wrapper.text()).toContain("200")
		wrapper.unmount()
	})

	it("does not request shift payments while offline", async () => {
		const wrapper = mount(SupplierPaymentsListDialog, {
			props: {
				modelValue: true,
				posProfile: "POSNEXT",
				posOpeningShift: "POS-OPEN-001",
				isOffline: true,
			},
			global: { mocks: { __: t } },
		})

		await flushPromises()
		expect(callMock).not.toHaveBeenCalled()
		wrapper.unmount()
	})
})
