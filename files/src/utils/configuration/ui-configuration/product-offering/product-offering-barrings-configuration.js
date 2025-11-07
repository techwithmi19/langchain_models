export default {
	entityForms: {
		formProductOfferingAllowedBarringOverride: {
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
						{
							formFields: [],
						},
					],
				},
				{
					formRowCols: [
						{
							formFields: [
								{
									value: 'productOfferingId',
									text: 'Product Offering',
									type: 'reference',
									referenceRepositoryName: 'repoProductOffering',
									referenceType: 'ProductOffering',
									referenceName: 'productOffering',
									vee: 'required',
								},
							],
						},
						{
							formFields: [
								{
									value: 'businessBarringSpecId',
									text: 'Business Barring Specification',
									type: 'reference',
									referenceName: 'businessBarringSpecification',
									referenceRepositoryName: 'repoBusinessBarringSpecification',
									referenceType: 'BusinessBarringSpecification',
									vee: 'required',
									editableIfActive: true,
								},
							],
						},
					],
				},
			],
		},
	},
	entityTableHeaders: {
		headersProductOfferingAllowedBarringOverride: {
			headers: [
				{
					value: 'id',
					text: 'Id',
					align: 'left',
					display: false,
				},
				{
					value: 'productOfferingId',
					text: 'Product Offering',
					type: 'reference',
					link: true,
					referenceName: 'productOffering',
					referenceRepositoryName: 'repoProductOffering',
					referenceType: 'ProductOffering',
					display: true,
					hideInFilter: true,
				},
				{
					value: 'businessBarringSpecId',
					text: 'Business Barring Specification',
					type: 'reference',
					referenceName: 'businessBarringSpecification',
					referenceRepositoryName: 'repoBusinessBarringSpecification',
					referenceType: 'BusinessBarringSpecification',
					link: true,
					align: 'left',
					display: true,
				},
			],
		},
	},
};
