import { describe, expect, it } from "vitest";
import {
	buildDgiiIssuerSection,
	buildDgiiReceiptQr,
	buildDgiiReceiptSection,
} from "../dgiiEcfReceipt";

const spanishLabels = {
	"Electronic fiscal receipt": "Comprobante fiscal electrónico",
	"e-NCF:": "e-NCF:",
	"Legal name:": "Razón social:",
	"Tax ID:": "RNC/Cédula:",
	"Modified invoice:": "Factura modificada:",
	"Modified e-NCF:": "e-NCF modificado:",
};

const translateToSpanish = (label) => spanishLabels[label] || label;

describe("e-CF receipt details", () => {
	it("prints the issuer tax ID in the header only for e-CF invoices", () => {
		expect(buildDgiiIssuerSection({ dgii_ecf_type: "31", company_tax_id: "101010101" })).toContain(
			"<strong>RNC emisor:</strong> 101010101"
		);
		expect(buildDgiiIssuerSection({ dgii_ecf_type: "31", company_tax_id: "101<010101" })).toContain(
			"101&lt;010101"
		);
		expect(buildDgiiIssuerSection({ company_tax_id: "101010101" })).toBe("");
		expect(buildDgiiIssuerSection({ dgii_ecf_type: "31" })).toBe("");
	});

	it("prints the complete official consumer receipt name in bold without buyer details for type 32", () => {
		const html = buildDgiiReceiptSection(
			{
				dgii_ecf_type: "32",
				dgii_encf: "E320000000001",
				sequence_expiry_date: "31-12-2028",
				customer_name: "Walk-in Customer",
				tax_id: "101010101",
			},
			translateToSpanish
		);

		expect(html).not.toContain("Comprobante fiscal electrónico:");
		expect(html).toContain("<strong>Factura de Consumo Electrónica</strong>");
		expect(html).toContain("E320000000001");
		expect(html.indexOf("Vencimiento de secuencia:")).toBeGreaterThan(html.indexOf("E320000000001"));
		expect(html).toContain("31-12-2028");
		expect(html).not.toContain("Walk-in Customer");
		expect(html).not.toContain("101010101");
		expect(html).not.toContain("Razón social:");
	});

	it("prints the complete official type 44 name, legal name and tax ID", () => {
		const html = buildDgiiReceiptSection(
			{
				dgii_ecf_type: "44",
				dgii_encf: "E440000000001",
				customer_name: "Compañía de Prueba",
				tax_id: "101010101",
			},
			translateToSpanish
		);

		expect(html).toContain("<strong>Comprobante Electrónico para Regímenes Especiales</strong>");
		expect(html).toContain("Razón social:");
		expect(html).toContain("Compañía de Prueba");
		expect(html).toContain("RNC/Cédula:");
		expect(html).toContain("101010101");
		expect(html.indexOf("Vencimiento de secuencia:")).toBe(-1);
	});

	it("uses the complete DGII names for credit fiscal and governmental e-CF", () => {
		expect(
			buildDgiiReceiptSection({ dgii_ecf_type: "31" })
		).toContain("<strong>Factura de Crédito Fiscal Electrónica</strong>");
		expect(
			buildDgiiReceiptSection({ dgii_ecf_type: "45" })
		).toContain("<strong>Comprobante Electrónico Gubernamental</strong>");
	});

	it("prints the type 34 credit note and its modified invoice/e-NCF references safely", () => {
		const html = buildDgiiReceiptSection(
			{
				dgii_ecf_type: "34",
				dgii_encf: "E340000000001",
				dgii_modified_invoice: "ACC-SINV-<001>",
				dgii_modified_ecf_encf: "E310000000001&",
				customer_name: "Cliente",
				tax_id: "101010101",
			},
			translateToSpanish
		);

		expect(html).toContain("<strong>Nota de Crédito Electrónica</strong>");
		expect(html).toContain("Factura modificada:");
		expect(html).toContain("ACC-SINV-&lt;001&gt;");
		expect(html).toContain("e-NCF modificado:");
		expect(html).toContain("E310000000001&amp;");
	});

	it("escapes taxpayer values and returns no section for invoices without an e-CF type", () => {
		const html = buildDgiiReceiptSection({
			dgii_ecf_type: "31",
			customer_name: "ACME <SRL>",
			tax_id: "101&010101",
		});

		expect(html).toContain("ACME &lt;SRL&gt;");
		expect(html).toContain("101&amp;010101");
		expect(buildDgiiReceiptSection({ customer_name: "Walk-in" })).toBe("");
	});

	it("prints the validated SVG QR with DGII minimum dimensions and rejects arbitrary image URLs", () => {
		const html = buildDgiiReceiptQr({
			dgii_qr: {
				qr_data_uri: "data:image/svg+xml;base64,PHN2Zz48L3N2Zz4=",
				security_code: "ABC123",
				signature_datetime: "01-12-2026 19:50:00",
			},
		});

		expect(html).toContain("width:22mm; height:22mm");
		expect(html).toContain("padding:3mm");
		expect(html).toContain("margin-bottom:20mm");
		expect(html).toContain("Código de seguridad: ABC123");
		expect(buildDgiiReceiptQr({ dgii_qr: { qr_data_uri: "https://example.org/qr.svg" } })).toBe("");
	});
});