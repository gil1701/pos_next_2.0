function escapeHtml(value) {
	return String(value ?? "").replace(/[&<>"']/g, (character) => {
		const entities = {
			"&": "&amp;",
			"<": "&lt;",
			">": "&gt;",
			'"': "&quot;",
			"'": "&#39;",
		};
		return entities[character];
	});
}

function getTaxLabel(tax, translate) {
	const label = tax?.description || tax?.account_head || translate("Tax");
	const rate = Number.parseFloat(tax?.rate);
	const suffix = Number.isFinite(rate) && rate !== 0 && tax?.charge_type !== "Actual" ? ` (${rate}%)` : "";
	return `${label}${suffix}`;
}

/** Build the receipt's per-tax lines from ERPNext tax rows, retaining a combined total. */
export function buildReceiptTaxBreakdown(invoiceData, translate, formatCurrency) {
	const totalTaxes = Number.parseFloat(
		invoiceData?.total_taxes_and_charges ?? invoiceData?.total_tax
	) || 0;
	if (!totalTaxes) return "";

	const taxes = Array.isArray(invoiceData?.taxes) ? invoiceData.taxes : [];
	const rowsWithAmounts = taxes.filter((tax) => Number.parseFloat(tax?.tax_amount));
	const taxLines = rowsWithAmounts
		.map(
			(tax) =>
				`<div class="total-row"><span>${escapeHtml(getTaxLabel(tax, translate))}:</span><span>${formatCurrency(
					Number.parseFloat(tax.tax_amount)
				)}</span></div>`
		)
		.join("");

	const configuredTaxTypes = taxes
		.map((tax) => getTaxLabel(tax, translate))
		.filter((label) => label && label !== translate("Tax"));
	const taxTypesLine =
		rowsWithAmounts.length === 0 && configuredTaxTypes.length > 0
			? `<div class="total-row"><span>${translate("Tax types:")}</span><span>${configuredTaxTypes
					.map(escapeHtml)
					.join(", ")}</span></div>`
			: "";

	const subtotal = (Number.parseFloat(invoiceData?.grand_total) || 0) - totalTaxes;
	return `<div class="total-row"><span>${translate("Subtotal:")}</span><span>${formatCurrency(
		subtotal
	)}</span></div>${taxLines}${taxTypesLine}<div class="total-row"><span>${translate(
		"Total taxes:"
	)}</span><span>${formatCurrency(totalTaxes)}</span></div>`;
}