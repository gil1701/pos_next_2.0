frappe.ui.form.on("POS Settings", {
	setup(frm) {
		frm.set_query("language", "allowed_locales", () => ({
			filters: {
				name: ["in", ["en", "es"]],
			},
		}))
	},
})
