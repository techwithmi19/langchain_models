export default {
	entityForms: {
		formProdOfferingPriceEligibilityCondition: {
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
				{
					formRowCols: [
						{
							formFields: [
								{
									value: 'name',
									text: 'Name',
									type: 'text-input',
									vee: 'required',
								},
							],
						},
						{
							formFields: [
								{
									value: 'displayName',
									text: 'Display Name',
									type: 'text-input',
									pickFromName: true,
									editableIfActive: true,
								},
							],
						},
					],
				},
				{
					formRowCols: [
						{
							formFields: [
								{
									value: 'includedMarketIds',
									text: 'Includes Markets',
									type: 'reference',
									referenceRepositoryName: 'repoMarket',
									referenceType: 'Market',
									multiple: true,
									link: true,
								},
							],
						},
						{
							formFields: [
								{
									value: 'excludedMarketIds',
									text: 'Excludes Markets',
									type: 'reference',
									referenceRepositoryName: 'repoMarket',
									referenceType: 'Market',
									multiple: true,
									link: true,
									filterExpression: 'parentMarketId!=null',
								},
							],
						},
					],
				},
				{
					formRowCols: [
						{
							formFields: [
								{
									value: 'includedCustomerCategoryIds',
									text: 'Includes Customer Categories',
									type: 'reference',
									referenceRepositoryName: 'repoCustomerCategory',
									referenceType: 'CustomerCategory',
									multiple: true,
									link: true,
								},
							],
						},
						{
							formFields: [
								{
									value: 'excludedCustomerCategoryIds',
									text: 'Excludes Customer Categories',
									type: 'reference',
									referenceRepositoryName: 'repoCustomerCategory',
									referenceType: 'CustomerCategory',
									multiple: true,
									link: true,
									filterExpression: 'parentCustomerCategoryId!=null',
								},
							],
						},
					],
				},
				{
					collapse: true,
					title: 'Detailed Description',
					formRowCols: [
						{
							formFields: [
								{
									value: 'description',
									text: 'Description',
									type: 'text-description',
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
		headersProdOfferingPriceEligibilityCondition: {
			enableExtendedParameters: true,
			enableLocalization: true,
			headers: [
				{
					value: 'id',
					text: 'Id',
					align: 'left',
					display: false,
				},
				{
					value: 'name',
					text: 'Name',
					align: 'left',
					display: true,
					type: 'text',
					link: true,
					RouteName: 'price-eligibility-condition',
				},
				{
					value: 'displayName',
					text: 'Display Name',
					align: 'left',
					type: 'text',
					display: true,
				},
				{
					value: 'includedMarketIds',
					text: 'Includes Markets',
					type: 'reference',
					referenceRepositoryName: 'repoMarket',
					referenceType: 'Market',
					multiple: true,
					link: true,
					align: 'left',
					display: true,
				},
				{
					value: 'excludedMarketIds',
					text: 'Excludes Markets',
					type: 'reference',
					referenceRepositoryName: 'repoMarket',
					referenceType: 'Market',
					multiple: true,
					link: true,
					align: 'left',
					display: true,
				},
				{
					value: 'includedCustomerCategoryIds',
					text: 'Includes Customer Categories',
					type: 'reference',
					referenceRepositoryName: 'repoCustomerCategory',
					referenceType: 'CustomerCategory',
					multiple: true,
					link: true,
					align: 'left',
					display: true,
				},
				{
					value: 'excludedCustomerCategoryIds',
					text: 'Excludes Customer Categories',
					type: 'reference',
					referenceRepositoryName: 'repoCustomerCategory',
					referenceType: 'CustomerCategory',
					multiple: true,
					link: true,
					align: 'left',
					display: true,
				},
				{
					value: 'description',
					text: 'Description',
					align: 'left',
					type: 'text',
					display: true,
				},
			],
		},
	},
};
