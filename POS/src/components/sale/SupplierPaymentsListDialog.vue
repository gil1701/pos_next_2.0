<template>
	<Dialog v-model="open" :options="{ title: __('Supplier Payments'), size: '7xl' }">
		<template #body-content>
			<div class="supplier-payments-list-dialog flex min-w-0 flex-col gap-4">
				<div class="grid grid-cols-1 gap-3 sm:grid-cols-2">
					<div class="rounded-lg border border-orange-200 bg-orange-50 p-3">
						<p class="text-xs font-medium uppercase text-orange-700">
							{{ __("Payment Count") }}
						</p>
						<p class="mt-1 text-lg font-bold tabular-nums text-orange-900 sm:text-xl">
							{{ paymentCount }}
						</p>
					</div>
					<div class="rounded-lg border border-orange-200 bg-orange-50 p-3 text-end">
						<p class="text-xs font-medium uppercase text-orange-700">
							{{ __("Total Supplier Payments") }}
						</p>
						<p class="mt-1 whitespace-nowrap text-lg font-bold tabular-nums text-orange-900 sm:text-xl">
							{{ formatCurrency(total) }}
						</p>
					</div>
				</div>

				<div v-if="isLoading" class="py-8 text-center text-sm text-gray-500">
					{{ __("Loading supplier payments...") }}
				</div>
				<p v-else-if="errorMessage" class="rounded-lg bg-red-50 p-3 text-sm text-red-700">
					{{ errorMessage }}
				</p>
				<p v-else-if="!payments.length" class="rounded-lg bg-gray-50 p-4 text-center text-sm text-gray-500">
					{{ __("No supplier payments recorded for this shift") }}
				</p>
				<div v-else>
					<div class="grid gap-3 xl:hidden">
						<article
							v-for="(payment, index) in payments"
							:key="payment.payment_entry || index"
							class="rounded-lg border border-gray-200 bg-white p-3"
						>
							<div class="flex min-w-0 items-start justify-between gap-3">
								<div class="min-w-0">
									<p class="text-xs font-medium uppercase text-gray-500">
										{{ __("Payment Entry") }}
									</p>
									<p class="truncate text-sm font-semibold text-gray-900">
										{{ payment.payment_entry }}
									</p>
								</div>
								<p class="shrink-0 whitespace-nowrap text-end text-sm font-bold tabular-nums text-orange-800">
									{{ formatCurrency(payment.amount) }}
								</p>
							</div>
							<div class="mt-3 grid grid-cols-1 gap-2 text-sm sm:grid-cols-2">
								<div class="min-w-0">
									<p class="text-xs text-gray-500">{{ __("Purchase Invoice") }}</p>
									<p class="truncate font-medium text-gray-900">{{ payment.purchase_invoice }}</p>
								</div>
								<div class="min-w-0">
									<p class="text-xs text-gray-500">{{ __("Supplier") }}</p>
									<p class="truncate font-medium text-gray-900">{{ payment.supplier }}</p>
								</div>
								<div class="min-w-0">
									<p class="text-xs text-gray-500">{{ __("Cash Method") }}</p>
									<p class="truncate text-gray-700">{{ payment.mode_of_payment }}</p>
								</div>
								<div class="min-w-0">
									<p class="text-xs text-gray-500">{{ __("Date & Time") }}</p>
									<p class="font-medium text-gray-900">
										{{ formatDate(payment.posting_date) }}
										{{ formatTime(payment.creation) }}
									</p>
								</div>
							</div>
						</article>
					</div>

					<div class="hidden overflow-x-auto rounded-lg border border-gray-200 xl:block">
						<table class="min-w-[960px] w-full table-fixed divide-y divide-gray-200">
							<colgroup>
								<col class="w-[16%]" />
								<col class="w-[17%]" />
								<col class="w-[17%]" />
								<col class="w-[16%]" />
								<col class="w-[18%]" />
								<col class="w-[16%]" />
							</colgroup>
							<thead class="bg-gray-50">
								<tr>
									<th class="px-3 py-3 text-start text-xs font-medium uppercase text-gray-500">
										{{ __("Payment Entry") }}
									</th>
									<th class="px-3 py-3 text-start text-xs font-medium uppercase text-gray-500">
										{{ __("Purchase Invoice") }}
									</th>
									<th class="px-3 py-3 text-start text-xs font-medium uppercase text-gray-500">
										{{ __("Supplier") }}
									</th>
									<th class="px-3 py-3 text-start text-xs font-medium uppercase text-gray-500">
										{{ __("Cash Method") }}
									</th>
									<th class="px-3 py-3 text-start text-xs font-medium uppercase text-gray-500">
										{{ __("Date & Time") }}
									</th>
									<th class="px-3 py-3 text-end text-xs font-medium uppercase text-gray-500">
										{{ __("Amount") }}
									</th>
								</tr>
							</thead>
							<tbody class="divide-y divide-gray-200">
								<tr v-for="(payment, index) in payments" :key="payment.payment_entry || index">
									<td class="break-words px-3 py-3 text-sm text-gray-900">{{ payment.payment_entry }}</td>
									<td class="break-words px-3 py-3 text-sm text-gray-900">{{ payment.purchase_invoice }}</td>
									<td class="break-words px-3 py-3 text-sm text-gray-900">{{ payment.supplier }}</td>
									<td class="break-words px-3 py-3 text-sm text-gray-600">{{ payment.mode_of_payment }}</td>
									<td class="whitespace-nowrap px-3 py-3 text-sm text-gray-600">
										{{ formatDate(payment.posting_date) }}
										{{ formatTime(payment.creation) }}
									</td>
									<td class="whitespace-nowrap px-3 py-3 text-end text-sm font-semibold tabular-nums text-orange-800">
										{{ formatCurrency(payment.amount) }}
									</td>
								</tr>
							</tbody>
							<tfoot class="bg-orange-50">
								<tr>
									<td colspan="5" class="px-3 py-3 text-start text-sm font-semibold text-orange-900">
										{{ __("{0} payments, total {1}", [paymentCount, formatCurrency(total)]) }}
									</td>
									<td class="whitespace-nowrap px-3 py-3 text-end text-sm font-bold tabular-nums text-orange-900">
										{{ formatCurrency(total) }}
									</td>
								</tr>
							</tfoot>
						</table>
					</div>
				</div>

				<div class="flex justify-end border-t border-gray-100 pt-3">
					<Button variant="subtle" @click="open = false">{{ __("Close") }}</Button>
				</div>
			</div>
		</template>
	</Dialog>
</template>

<script setup>
import { computed, ref, watch } from "vue"
import { Button, Dialog } from "frappe-ui"
import { call } from "@/utils/apiWrapper"
import {
	formatCurrency as formatCurrencyUtil,
	formatDate,
	formatTime,
} from "@/utils/currency"

const props = defineProps({
	modelValue: { type: Boolean, default: false },
	posProfile: { type: String, default: "" },
	posOpeningShift: { type: String, default: "" },
	currency: { type: String, default: "DOP" },
	isOffline: { type: Boolean, default: false },
})

const emit = defineEmits(["update:modelValue"])
const open = computed({
	get: () => props.modelValue,
	set: (value) => emit("update:modelValue", value),
})
const payments = ref([])
const paymentCount = ref(0)
const total = ref(0)
const currency = ref(props.currency)
const isLoading = ref(false)
const errorMessage = ref("")

function formatCurrency(amount) {
	return formatCurrencyUtil(Number.parseFloat(amount || 0), currency.value)
}

function unwrapResponse(result) {
	if (result?.message && typeof result.message === "object")
		return result.message
	return result || {}
}

watch(
	() => props.modelValue,
	(opened) => {
		if (opened) loadPayments()
		else errorMessage.value = ""
	},
)

async function loadPayments() {
	if (props.isOffline || !props.posProfile || !props.posOpeningShift) return
	isLoading.value = true
	errorMessage.value = ""
	payments.value = []
	paymentCount.value = 0
	total.value = 0
	try {
		const result = await call(
			"pos_next.api.supplier_payments.get_supplier_payments_for_shift",
			{
				pos_profile: props.posProfile,
				pos_opening_shift: props.posOpeningShift,
			},
		)
		const data = unwrapResponse(result)
		payments.value = Array.isArray(data.payments) ? data.payments : []
		paymentCount.value = Number(data.count ?? payments.value.length)
		total.value = Number(data.total || 0)
		currency.value = data.company_currency || props.currency
	} catch (error) {
		errorMessage.value =
			error?.message || __("Could not load supplier payments")
	} finally {
		isLoading.value = false
	}
}
</script>

<style>
.dialog-overlay:has(.supplier-payments-list-dialog) {
	overflow: auto;
}

.dialog-overlay:has(.supplier-payments-list-dialog) > div {
	box-sizing: border-box;
	width: 100%;
	height: 100vh;
	height: 100dvh;
	min-height: 100vh;
	min-height: 100dvh;
	padding: 0;
}

.dialog-overlay:has(.supplier-payments-list-dialog) .dialog-content {
	box-sizing: border-box;
	display: flex;
	flex-direction: column;
	width: 100%;
	max-width: none;
	height: 100vh;
	height: 100dvh;
	max-height: 100vh;
	max-height: 100dvh;
	min-height: 0;
	margin: 0;
	border-radius: 0;
}

.dialog-overlay:has(.supplier-payments-list-dialog) .dialog-content > .bg-surface-modal {
	display: flex;
	flex: 1 1 auto;
	flex-direction: column;
	min-height: 0;
	overflow: hidden;
}

.dialog-overlay:has(.supplier-payments-list-dialog) .dialog-content > .bg-surface-modal > .flex {
	flex: 1 1 auto;
	min-height: 0;
}

.dialog-overlay:has(.supplier-payments-list-dialog) .dialog-content > .bg-surface-modal > .flex > .w-full {
	display: flex;
	flex-direction: column;
	min-width: 0;
	min-height: 0;
}

.supplier-payments-list-dialog {
	flex: 1 1 auto;
	min-width: 0;
	min-height: 0;
	overflow: auto;
	overscroll-behavior: contain;
}
</style>