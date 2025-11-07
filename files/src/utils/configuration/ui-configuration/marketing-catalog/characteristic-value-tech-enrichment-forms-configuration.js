export default {
	entityForms: {
		formMarketingEnrichmentCharacteristicValueTechEnrichment: {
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
									value: 'characteristicId',
									text: 'Product Offering Characteristic',
									type: 'reference',
									referenceType: 'ProductOfferingCharacteristic',
									referenceRepositoryName: 'repoProductOfferingCharacteristic',
									vee: 'required',
									link: true,
									filterExpression: 'isList==true',
									linkRouteName: 'product-offering-characteristic',
								},
							],
						},
						{
							formFields: [
								{
									value: 'charValueIds',
									text: 'Characteristic Values',
									type: 'storeReference',
									storeReferenceName: 'productOfferingCharacteristicValues', // todo tricky case
									referenceType: 'ProductOfferingCharacteristicValue',
									storeReferenceParentKey: 'characteristicId',
									storeReferenceChildKey: 'productOfferingCharacteristicId',
									multiple: true,
									vee: 'required',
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
									value: 'distributionChannelIds',
									text: 'Distribution Channels',
									type: 'reference',
									referenceRepositoryName: 'repoDistributionChannel',
									referenceType: 'DistributionChannel',
									multiple: true,
									vee: 'required',
								},
							],
						},
					],
				},
				{
					title: 'Detailed Description',
					collapse: true,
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
		headersMarketingEnrichmentCharacteristicValueTechEnrichment: {
			headers: [
				{
					value: 'id',
					text: 'Id',
					align: 'left',
					display: false,
				},
				{
					value: 'characteristicId',
					text: 'Product Offering Characteristic',
					type: 'reference',
					referenceType: 'ProductOfferingCharacteristic',
					referenceRepositoryName: 'repoProductOfferingCharacteristic',
					align: 'left',
					display: true,
					link: true,
				},
				{
					value: 'charValueIds',
					text: 'Characteristic Values',
					type: 'reference',
					referenceType: 'ProductOfferingCharacteristicValue',
					referenceRepositoryName: 'repoProductOfferingCharacteristicValue',
					align: 'left',
					multiple: true,
					display: true,
				},
				{
					value: 'distributionChannelIds',
					text: 'Distribution Channels',
					type: 'reference',
					referenceRepositoryName: 'repoDistributionChannel',
					referenceType: 'DistributionChannel',
					multiple: true,
					align: 'left',
					display: true,
					link: true,
				},

				{
					value: 'description',
					text: 'Description',
					align: 'left',
					type: 'text',
					display: false,
				},
			],
		},
	},
};
