export default {
	entityForms: {
		formPricePlan: {
			formRows: [
				{
					formRowCols: [
						{
							formFields: [
								{
									value: 'id',
									text: 'Id',
									type: 'id-label',
								},
							],
						},
					],
				},
			],
		},
		formViewPricePlanConfigurationForm: {
			formRows: [
				{
					formRowCols: [
						{
							formFields: [
								{
									value: 'name',
									text: 'Price Plan Name',
									type: 'text',
								},
								{
									value: 'pricePlanType',
									text: 'Price Plan Type',
									type: 'text',
								},
								{
									value: 'tloNames',
									text: 'Associated TLO/TLOs',
									type: 'custom',
									vee: 'required',
								},
								{
									value: 'pricePlanDefaultedToTLOs',
									text: 'Priceplan Defaulted to TLOs',
									type: 'custom',
									vee: 'required',
								},
								{
									value: 'invoiceLineItems',
									text: 'Invoice Line Item',
									type: 'text',
									multiple: true,
									array: true,
									smallChips: true,
								},
								{
									value: 'bpfName',
									text: 'Billing Product Family',
									type: 'text',
								},
								{
									value: 'useBpfGlAccount',
									text: 'Enable BPF GL Account',
									type: 'custom',
								},
								{
									value: 'defaultPlan',
									text: 'Default Price Plan',
									type: 'text',
								},
								{
									value: 'penaltyFee',
									text: 'Penalty Fee Price Plan',
									type: 'text',
								},
							],
						},
					],
				},
			],
		},
	},
};
