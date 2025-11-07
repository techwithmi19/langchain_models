export default {
	entityForms: {
		formPromotion: {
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
									notEditable: false,
									vee: 'required|max:100',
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
									value: 'availableFrom',
									text: 'Available From',
									type: 'date-input',
									vee: 'required',
									editableIfActive: true,
								},
							],
						},
						{
							formFields: [
								{
									value: 'availableTo',
									text: 'Available To',
									type: 'date-input',
									vee: 'dateToValidation:@availableFrom',
									editableIfActive: true,
									bulkEdit: true,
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
									value: 'promotionPriority',
									text: 'Priority',
									type: 'number-input',
									defaultValue: 0,
									editableIfActive: true,
									vee: 'required|min_value:0|integer',
									bulkEdit: true,
									bulkVee: 'min_value:0|integer',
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
									value: 'isAutoApplied',
									text: 'Auto Applied',
									type: 'checkbox',
									defaultValue: false,
									editableIfActive: true,
								},
							],
						},
						{
							formFields: [
								{
									value: 'isBundleOnly',
									text: 'Bundle Only',
									type: 'checkbox',
									defaultValue: false,
									editableIfActive: false,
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
									value: 'isEnabled',
									text: 'Active',
									type: 'checkbox',
									defaultValue: true,
									editableIfActive: true,
									bulkEdit: true,
								},
							],
						},
						{
							formFields: [
								{
									value: 'tags',
									text: 'Tags',
									type: 'tags',
									editableIfActive: true,
									bulkEdit: true,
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
		formPromotionGroup: {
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
									notEditable: false,
									vee: 'required|max:100',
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
									value: 'parentPromotionGroupId',
									text: 'Parent Promotion Group',
									//type: 'reference',
									//referenceRepositoryName: 'repoPromotionGroupRootRepository',
									type: 'custom',
									tooltipMessageCode: 'formPromotionGroup.parentPromotionGroupId',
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
		formPromotionToPromotionGroup: {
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
									value: 'promotionGroupId',
									text: 'Promotion Group',
									type: 'reference',
									referenceRepositoryName: 'repoPromotionGroupLeavesRepository',
									editableIfActive: true,
									link: true,
									linkRouteName: 'promotion-group',
									vee: 'required',
								},
							],
						},
						{
							formFields: [
								{
									value: 'promotionId',
									text: 'Promotion',
									type: 'reference',
									referenceRepositoryName: 'repoPromotion',
									referenceType: 'Promotion',
								},
							],
						},
					],
				},
			],
		},
		formPromotionPattern: {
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
									notEditable: false,
									vee: 'required|max:100',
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
									value: 'promotionId',
									text: 'Promotion',
									referenceRepositoryName: 'repoPromotion',
									referenceType: 'Promotion',
									type: 'reference',
									notEditable: true,
									link: true,
								},
							],
						},
						{
							formFields: [
								{
									value: 'eligibilityConditionId',
									text: 'Eligibility Condition',
									type: 'reference',
									referenceRepositoryName: 'repoEligibilityCondition',
									referenceType: 'EligibilityCondition',
									link: true,
									vee: 'required',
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
									value: 'availableFrom',
									text: 'Available From',
									type: 'date-input',
									vee: 'required',
									editableIfActive: true,
									tooltipMessageCode: 'formPromotionPattern.availableFrom',
								},
							],
						},
						{
							formFields: [
								{
									value: 'availableTo',
									text: 'Available To',
									type: 'date-input',
									vee: 'dateToValidation:@availableFrom',
									editableIfActive: true,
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
		formPromotionAction: {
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
									value: 'promotionPatternId',
									text: 'Promotion Pattern',
									referenceRepositoryName: 'repoPromotionPatternNonParent',
									type: 'reference',
									notEditable: true,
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
									value: 'name',
									text: 'Name',
									type: 'text-input',
									notEditable: false,
									vee: 'required|max:100',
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
									value: 'awardType',
									text: 'Award Type',
									type: 'custom',
									vee: 'required',
								},
							],
						},
						{
							formFields: [
								{
									value: 'awardId',
									text: 'Award',
									type: 'custom',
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
									value: 'durationUnits',
									text: 'Duration Units',
									type: 'list',
									listName: 'chargePeriodUnitType',
								},
							],
						},
						{
							formFields: [
								{
									value: 'duration',
									text: 'Duration',
									type: 'number-input',
									vee: 'min_value:0',
									disableIf: '!durationUnits',
									nullifyIf: '!durationUnits',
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
									value: 'isDurationOverridable',
									text: 'Duration Overridable',
									type: 'checkbox',
									defaultValue: false,
									editableIfActive: true,
									disableIf: '!durationUnits',
									nullifyIf: '!durationUnits',
								},
							],
						},
						{
							formFields: [
								{
									value: 'isStartDateOverridable',
									text: 'Start Date Overridable',
									type: 'checkbox',
									defaultValue: false,
									editableIfActive: true,
								},
							],
						},
					],
				},
				{
					title: 'Targets',
					formRowCols: [
						{
							formFields: [
								{
									value: 'targetProductOfferingIds',
									text: 'Product Offerings',
									type: 'reference',
									referenceRepositoryName: 'repoProductOffering',
									referenceName: 'productOffering',
									referenceType: 'ProductOffering',
									multiple: true,
									validateIfEmpty: true,
									link: true,
									linkRouteName: 'product-offering',
									vee: 'atLeastOneValidation:@targetTechnicalCategoryIds,@targetProductCatalogIds,@targetHCategoryIds',
									disableIf: 'awardType != ProdOfferingPriceAlterationDiscount',
									nullifyIf: 'awardType != ProdOfferingPriceAlterationDiscount',
								},
								{
									value: 'targetTechnicalCategoryIds',
									text: 'Technical Categories',
									type: 'reference',
									referenceRepositoryName: 'repoProductOfferingTechnicalCategory',
									referenceType: 'ProductOfferingTechnicalCategory',
									multiple: true,
									validateIfEmpty: true,
									link: true,
									linkRouteName: 'technical-category',
									vee: 'atLeastOneValidation:@targetProductOfferingIds,@targetProductCatalogIds,@targetHCategoryIds',
									disableIf: 'awardType != ProdOfferingPriceAlterationDiscount',
									nullifyIf: 'awardType != ProdOfferingPriceAlterationDiscount',
								},
							],
						},
						{
							formFields: [
								{
									value: 'targetProductCatalogIds',
									text: 'Product Catalogs',
									type: 'reference',
									referenceType: 'ProductCatalog',
									referenceRepositoryName: 'repoProductCatalog',
									multiple: true,
									validateIfEmpty: true,
									link: true,
									linkRouteName: 'product-catalog',
									vee: 'atLeastOneValidation:@targetProductOfferingIds,@targetTechnicalCategoryIds,@targetHCategoryIds',
									disableIf: 'awardType != ProdOfferingPriceAlterationDiscount',
									nullifyIf: 'awardType != ProdOfferingPriceAlterationDiscount',
								},
								{
									value: 'targetHCategoryIds',
									text: 'Hierarchical Categories',
									type: 'reference',
									referenceType: 'ProductOfferingHierarchicalCategory',
									referenceRepositoryName: 'repoProductOfferingHierarchicalCategory',
									multiple: true,
									validateIfEmpty: true,
									link: true,
									linkRouteName: 'product-offering-hierarchical-category',
									vee: 'atLeastOneValidation:@targetProductOfferingIds,@targetTechnicalCategoryIds,@targetProductCatalogIds',
									disableIf: 'awardType != ProdOfferingPriceAlterationDiscount',
									nullifyIf: 'awardType != ProdOfferingPriceAlterationDiscount',
								},
							],
						},
					],
				},
			],
		},
		formPromotionGroupConstraint: {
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
									value: 'scope',
									text: 'Constraint Scope',
									type: 'list',
									listName: 'PromotionGroupConstraintScope',
									defaultValue: 'ROOT_QUOTE_ITEM',
									notEditable: false,
									vee: 'required',
								},
								{
									value: 'promotionGroupId',
									text: 'Promotion Group Id',
									type: 'text-input',
									vee: 'required',
									notEditable: true,
									hidden: true,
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
									value: 'maxAppliedPromotionGroups',
									text: 'Max Applied Promotion Groups',
									type: 'number-input',
									editableIfActive: true,
									validateIfEmpty: true,
									vee: 'atLeastOneValidation:@maxAppliedPromotions|min_or_null:1',
								},
							],
						},
						{
							formFields: [
								{
									value: 'maxAppliedPromotions',
									text: 'Max Applied Promotions',
									type: 'number-input',
									editableIfActive: true,
									validateIfEmpty: true,
									vee: 'atLeastOneValidation:@maxAppliedPromotionGroups|min_or_null:1',
								},
							],
						},
					],
				},
			],
		},
		formPromotionFilter: {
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
							formFields: [
								{
									value: 'promotionPatternId',
									text: 'Promotion Pattern',
									type: 'reference',
									referenceRepositoryName: 'repoPromotionPatternNonParent',
									notEditable: true,
								},
							],
						},
					],
				},
				{
					name: 'Row 2 (Reference Type Selector)',
					rowGroupSelector: true,
					rowGroup: 'referenceType',
					rowGroupName: 'Reference type:',
					rowGroupItemDefault: 'productOfferingId',
					rowGroupItems: [
						{
							value: 'productOfferingId',
							text: 'Product Offering',
						},
						{
							value: 'productCatalogId',
							text: 'Product Catalog',
						},
						{
							value: 'productOfferingTechnicalCategoryId',
							text: 'Technical Category',
						},
					],
					formRowCols: [],
				},
				{
					name: 'Row 3.1 (prodOffering)',
					rowGroup: 'referenceType',
					rowGroupItem: 'productOfferingId',
					formRowCols: [
						{
							formFields: [
								{
									value: 'productOfferingId',
									text: 'Saleable Standalone Product Offering',
									type: 'reference',
									referenceRepositoryName: 'repoProductOfferingTLO',
									validateIfEmpty: true,
									vee: 'oneOfValidation:@productCatalogId,@productOfferingTechnicalCategoryId',
								},
							],
						},
					],
				},
				{
					name: 'Row 3.2 (prodCat)',
					rowGroup: 'referenceType',
					rowGroupItem: 'productCatalogId',
					formRowCols: [
						{
							formFields: [
								{
									value: 'productCatalogId',
									text: 'Product Catalog',
									type: 'reference',
									referenceType: 'ProductCatalog',
									referenceRepositoryName: 'repoProductCatalog',
									validateIfEmpty: true,
									vee: 'oneOfValidation:@productOfferingId,@productOfferingTechnicalCategoryId',
									tooltipMessageCode: 'formPromotionFilter.productCatalogId',
								},
							],
						},
					],
				},
				{
					name: 'Row 3.3 (productOfferingTechnicalCategoryId)',
					rowGroup: 'referenceType',
					rowGroupItem: 'productOfferingTechnicalCategoryId',
					formRowCols: [
						{
							formFields: [
								{
									value: 'productOfferingTechnicalCategoryId',
									text: 'Product Offering Technical Category',
									type: 'reference',
									referenceRepositoryName: 'repoProductOfferingTechnicalCategory',
									referenceType: 'ProductOfferingTechnicalCategory',
									validateIfEmpty: true,
									vee: 'oneOfValidation:@productCatalogId,@productOfferingId',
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
									value: 'isIgnoreSubCategories',
									text: 'Ignore Sub Categories',
									type: 'checkbox',
									defaultValue: false,
									disableIf: '!productOfferingTechnicalCategoryId && !productCatalogId',
									nullifyIf: '!productOfferingTechnicalCategoryId && !productCatalogId',
								},
							],
						},
					],
				},
			],
		},
		formPromotionMonetaryFilter: {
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
									value: 'promotionPatternId',
									text: 'Promotion Pattern',
									type: 'reference',
									referenceRepositoryName: 'repoPromotionPatternNonParent',
									vee: 'required',
								},
							],
						},
						{
							formFields: [
								{
									value: 'currencyId',
									text: 'Currency',
									type: 'reference',
									referenceType: 'Currency',
									referenceRepositoryName: 'repoCurrency',
									editableIfActive: true,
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
									value: 'priceSpecificationId',
									text: 'Price Specification',
									type: 'reference',
									referenceType: 'ProdOfferingPriceSpecification',
									referenceRepositoryName: 'repoProdOfferingPriceSpecification',
									vee: 'required',
									filterExpression:
										'staticConfiguration!="USAGE_FEE";staticConfiguration!="DEACTIVATION_FEE";staticConfiguration!="SUSPEND_RECURRENT_CHARGE";priceType!="Usage"',
									editableIfActive: true,
								},
							],
						},
						{
							formFields: [
								{
									value: 'calculatedPriceType',
									text: 'Calculated Price Type',
									type: 'list',
									listName: 'PromotionMonetaryFilterCalculatedPriceType',
									editableIfActive: true,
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
									value: 'operator',
									text: 'Monetary Filter Operator',
									type: 'list',
									listName: 'promotionMonetaryFilterOperator',
									editableIfActive: true,
									vee: 'required',
								},
							],
						},
						{
							formFields: [
								{
									value: 'amount',
									text: 'Amount',
									type: 'number-input',
									vee: 'min_value:0',
									disableIf: 'operator != equals && operator != notEquals',
									nullifyIf: 'operator != equals && operator != notEquals',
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
									value: 'minAmount',
									text: 'Min Amount',
									type: 'number-input',
									vee: 'min_value:0',
									disableIf: 'operator == equals || operator == notEquals',
									nullifyIf: 'operator == equals || operator == notEquals',
									editableIfActive: true,
								},
							],
						},
						{
							formFields: [
								{
									value: 'maxAmount',
									text: 'Max Amount',
									type: 'number-input',
									vee: 'min_value:@minAmount',
									disableIf: 'operator == equals || operator == notEquals',
									nullifyIf: 'operator == equals || operator == notEquals',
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
									value: 'isTaxInclusive',
									text: 'Tax Inclusive',
									type: 'checkbox',
									defaultValue: false,
									editableIfActive: true,
									vee: 'required',
								},
							],
						},
					],
				},
				{
					title: 'Filters for SUBTOTAL',
					collapse: false,
					alwaysExpanded: true,
					formRowCols: [],
				},
				{
					formRowCols: [
						{
							formFields: [
								{
									value: 'filterScope',
									text: 'Filter Scope',
									type: 'list',
									listName: 'PromotionMonetaryFilterScope',
									validateIfEmpty: true,
									vee: 'atLeastOneValidation:@filterProductOfferingIds,@filterTechnicalCategoryIds,@filterProductCatalogIds,@filterHCategoryIds',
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
									value: 'filterProductOfferingIds',
									text: 'Filter Product Offerings',
									type: 'reference',
									referenceRepositoryName: 'repoProductOffering',
									referenceType: 'ProductOffering',
									validateIfEmpty: true,
									multiple: true,
									vee: 'atLeastOneValidation:@filterTechnicalCategoryIds,@filterScope,@filterProductCatalogIds,@filterHCategoryIds',
									editableIfActive: true,
								},
								{
									value: 'filterTechnicalCategoryIds',
									text: 'Filter Technical Categories',
									type: 'reference',
									referenceRepositoryName: 'repoProductOfferingTechnicalCategory',
									referenceType: 'ProductOfferingTechnicalCategory',
									validateIfEmpty: true,
									multiple: true,
									vee: 'atLeastOneValidation:@filterProductOfferingIds,@filterScope,@filterProductCatalogIds,@filterHCategoryIds',
									editableIfActive: true,
								},
							],
						},
						{
							formFields: [
								{
									value: 'filterProductCatalogIds',
									text: 'Filter Product Catalogs',
									type: 'reference',
									referenceType: 'ProductCatalog',
									referenceRepositoryName: 'repoProductCatalog',
									validateIfEmpty: true,
									multiple: true,
									vee: 'atLeastOneValidation:@filterProductOfferingIds,@filterTechnicalCategoryIds,@filterScope,@filterHCategoryIds',
									editableIfActive: true,
								},
								{
									value: 'filterHCategoryIds',
									text: 'Filter Hierarchical Categories',
									type: 'reference',
									referenceType: 'ProductOfferingHierarchicalCategory',
									referenceRepositoryName: 'repoProductOfferingHierarchicalCategory',
									validateIfEmpty: true,
									multiple: true,
									vee: 'atLeastOneValidation:@filterProductOfferingIds,@filterTechnicalCategoryIds,@filterScope,@filterProductCatalogIds',
									editableIfActive: true,
								},
							],
						},
					],
				},
			],
		},
		formPromotionPatternToBusinessPolicyRule: {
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
								{
									value: 'promotionPatternId',
									text: 'Promotion Pattern',
									type: 'reference',
									referenceRepositoryName: 'repoPromotionPatternNonParent',
									notEditable: true,
								},
								{
									value: 'businessPolicyRuleId',
									text: 'Discount Business Rule',
									type: 'reference',
									referenceRepositoryName: 'repoBusinessPolicyRule',
									referenceType: 'BusinessPolicyRule',
									filterExpression: 'policyAction.policyActionType=="DISCOUNT_RULE"',
									vee: 'required',
									tooltipMessageCode:
										'formPromotionPatternToBusinessPolicyRule.businessPolicyRuleId',
								},
								{
									value: 'businessPolicyRuleBehaviour',
									text: 'Business Rule Behavior',
									type: 'list',
									listName: 'businessPolicyRuleBehaviour',
									vee: 'required',
								},
							],
						},
					],
				},
			],
		},
	},
	entityTableHeaders: {
		headersPromotion: {
			enableInlineEditing: true,
			enableBulkEditing: true,
			enableExtendedParameters: true,
			enableLocalization: true,
			enableServerPagination: true,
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
					linkRouteName: 'promotion',
				},
				{
					value: 'displayName',
					text: 'Display Name',
					align: 'left',
					type: 'text',
					display: true,
				},
				{
					value: 'isEnabled',
					text: 'Active',
					type: 'bool',
					display: true,
					align: 'left',
				},
				{
					value: 'availableFrom',
					text: 'Available From',
					align: 'left',
					display: true,
					type: 'datetime',
				},
				{
					value: 'availableTo',
					text: 'Available To',
					align: 'left',
					display: true,
					type: 'datetime',
				},
				{
					value: 'isAutoApplied',
					text: 'Auto Applied',
					type: 'bool',
					display: true,
					align: 'left',
				},
				{
					value: 'promotionPriority',
					text: 'Priority',
					type: 'number',
					align: 'left',
					display: true,
					isInlineEdit: true,
					vee: 'min_value:0',
				},
				{
					value: 'promotionGroups',
					text: 'Promotion Groups',
					multiple: true,
					link: true,
					type: 'object',
					display: true,
					align: 'left',
				},
				{
					value: 'isBundleOnly',
					text: 'Bundle Only',
					type: 'bool',
					display: true,
					align: 'left',
				},
				{
					value: 'tags',
					text: 'Tags',
					align: 'left',
					type: 'tags',
					display: true,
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
		headersPromotionFilter: [
			{
				value: 'id',
				text: 'Id',
				align: 'left',
				display: false,
			},
			{
				value: 'promotionPatternId',
				text: 'Promotion Pattern Id',
				align: 'left',
				display: false,
			},
			{
				value: 'productCatalogId',
				text: 'Product Catalog Id',
				align: 'left',
				display: false,
			},
			{
				value: 'productOfferingId',
				text: 'Product Offering Id',
				align: 'left',
				display: false,
			},
			{
				value: 'productOfferingTechnicalCategoryId',
				text: 'Product Offering Technical Category Id',
				align: 'left',
				display: false,
			},
			{
				value: 'isIgnoreSubCategories',
				text: 'Ignore Sub Categories',
				type: 'bool',
				align: 'left',
				display: true,
			},
		],
		headersPromotionMonetaryFilter: [
			{
				value: 'id',
				text: 'Id',
				align: 'left',
				display: false,
			},
			{
				value: 'promotionPatternId',
				text: 'Promotion Pattern Id',
				align: 'left',
				display: false,
			},

			{
				value: 'currencyId',
				text: 'Currency',
				type: 'reference',
				referenceType: 'Currency',
				referenceRepositoryName: 'repoCurrency',
				align: 'left',
				display: true,
				link: true,
				linkRouteName: 'currency',
			},
			{
				value: 'isTaxInclusive',
				text: 'Tax Inclusive',
				type: 'bool',
				align: 'left',
				display: true,
			},

			{
				value: 'priceSpecificationId',
				text: 'Price Specification',
				type: 'reference',
				referenceType: 'ProdOfferingPriceSpecification',
				referenceRepositoryName: 'repoProdOfferingPriceSpecification',
				align: 'left',
				display: true,
				link: true,
				linkRouteName: 'price-specification',
			},
			{
				value: 'calculatedPriceType',
				text: 'Calculated Price Type',
				type: 'list',
				listName: 'PromotionMonetaryFilterCalculatedPriceType',
				align: 'left',
				display: true,
			},
			{
				value: 'operator',
				text: 'Monetary Filter Operator',
				type: 'list',
				listName: 'promotionMonetaryFilterOperator',
				align: 'left',
				display: true,
			},
			{
				value: 'amount',
				text: 'Amount',
				type: 'number',
				align: 'left',
				display: true,
			},
			{
				value: 'minAmount',
				text: 'Min Amount',
				type: 'number',
				align: 'left',
				display: true,
			},
			{
				value: 'maxAmount',
				text: 'Max Amount',
				type: 'number',
				align: 'left',
				display: true,
			},
			{
				value: 'filterScope',
				text: 'Filter Scope',
				type: 'list',
				listName: 'PromotionMonetaryFilterScope',
				align: 'left',
				display: true,
			},
			{
				value: 'filterProductOfferingIds',
				text: 'Filter Product Offerings',
				type: 'reference',
				referenceRepositoryName: 'repoProductOffering',
				referenceType: 'ProductOffering',
				link: true,
				multiple: true,
				align: 'left',
				display: true,
			},
			{
				value: 'filterProductCatalogIds',
				text: 'Filter Product Catalogs',
				type: 'reference',
				referenceType: 'ProductCatalog',
				referenceRepositoryName: 'repoProductCatalog',
				link: true,
				multiple: true,
				align: 'left',
				display: true,
			},
			{
				value: 'filterTechnicalCategoryIds',
				text: 'Filter Technical Categories',
				type: 'reference',
				referenceRepositoryName: 'repoProductOfferingTechnicalCategory',
				referenceType: 'ProductOfferingTechnicalCategory',
				link: true,
				multiple: true,
				align: 'left',
				display: true,
			},
			{
				value: 'filterHCategoryIds',
				text: 'Filter Hierarchical Categories',
				type: 'reference',
				referenceType: 'ProductOfferingHierarchicalCategory',
				referenceRepositoryName: 'repoProductOfferingHierarchicalCategory',
				link: true,
				multiple: true,
				align: 'left',
				display: true,
			},
		],
		headersPromotionPattern: [
			{
				value: 'id',
				text: 'Id',
				align: 'left',
				hideInFilter: true,
				display: false,
			},
			{
				value: 'name',
				text: 'Name',
				align: 'left',
				type: 'text',
				display: true,
			},
			{
				value: 'displayName',
				text: 'Display Name',
				align: 'left',
				type: 'text',
				display: true,
			},
			{
				value: 'promotionId',
				text: 'Promotion Id',

				hideInFilter: true,
				type: 'text',
				align: 'left',
				display: false,
			},
			{
				value: 'eligibilityConditionId',
				text: 'Eligibility Condition',
				type: 'reference',
				referenceRepositoryName: 'repoEligibilityCondition',
				referenceType: 'EligibilityCondition',
				align: 'left',
				display: true,
			},
			{
				value: 'description',
				text: 'Description',
				type: 'text',
				align: 'left',
				display: true,
			},
			{
				value: 'availableFrom',
				text: 'Available From',
				type: 'datetime',
				align: 'left',
				display: true,
			},
			{
				value: 'availableTo',
				text: 'Available To',
				type: 'datetime',
				align: 'left',
				display: true,
			},
		],
		headersPromotionAction: [
			{
				value: 'id',
				text: 'Id',
				align: 'left',
				display: false,
			},
			{
				value: 'name',
				text: 'Name',
				type: 'text',
				align: 'left',
				display: true,
			},
			{
				value: 'promotionPatternId',
				text: 'Promotion Pattern Id',
				type: 'text',
				align: 'left',
				hideInFilter: true,
				display: false,
			},
			{
				value: 'awardType',
				text: 'Award Type',
				type: 'list',
				listName: 'PromotionActionAwardType',
				align: 'left',
				display: true,
			},
			{
				value: 'awardId',
				text: 'Award',
				type: 'reference',
				align: 'left',
				referenceRepositoryName: 'repoEntity',
				linkTypeFromEntityField: 'type',
				display: true,
				link: true,
			},
			/*{
				value: 'targetType',
				text: 'Target Type',
				type: 'list',
				listName: 'promotion_action_target_type',
				align: 'left',
				display: true,
			},
			{
				value: 'targetId',
				text: 'Target',
				type: 'reference',
				align: 'left',
				referenceRepositoryName: 'repoEntity',
				linkTypeFromEntityField: 'type',
				link: true,
				display: true,
			},*/
			{
				value: 'targetProductOfferingIds',
				text: 'Product Offerings',
				type: 'reference',
				align: 'left',
				referenceRepositoryName: 'repoProductOffering',
				multiple: true,
				link: true,
				display: true,
			},
			{
				value: 'targetProductCatalogIds',
				text: 'Product Catalogs',
				type: 'reference',
				align: 'left',
				referenceRepositoryName: 'repoProductCatalog',
				multiple: true,
				link: true,
				display: true,
			},
			{
				value: 'targetTechnicalCategoryIds',
				text: 'Technical Categories',
				type: 'reference',
				align: 'left',
				referenceRepositoryName: 'repoProductOfferingTechnicalCategory',
				multiple: true,
				link: true,
				display: true,
			},
			{
				value: 'targetHCategoryIds',
				text: 'Hierarchical Categories',
				type: 'reference',
				align: 'left',
				referenceRepositoryName: 'repoProductOfferingHierarchicalCategory',
				multiple: true,
				link: true,
				display: true,
			},
			{
				value: 'durationUnits',
				text: 'Duration Units',
				type: 'list',
				listName: 'chargePeriodUnitType',
				align: 'left',
				display: true,
			},
			{
				value: 'duration',
				text: 'Duration',
				type: 'number-input',
				align: 'left',
				display: true,
			},
			{
				value: 'isDurationOverridable',
				text: 'Duration Overridable',
				type: 'bool',
				align: 'left',
				display: true,
			},
			{
				value: 'isStartDateOverridable',
				text: 'Start Date Overridable',
				type: 'bool',
				align: 'left',
				display: true,
			},
		],
		headersPromotionGroup: [
			{
				value: 'id',
				text: 'Id',
				align: 'left',
				display: false,
			},
			{
				value: 'name',
				text: 'Name',
				type: 'text',
				align: 'left',
				display: false,
			},
			{
				value: 'displayName',
				text: 'Display Name',
				align: 'left',
				display: false,
			},
			{
				value: 'description',
				text: 'Description',
				type: 'text',
				align: 'left',
				display: false,
			},
			{
				value: 'parentPromotionGroupId',
				text: 'Parent Promotion Group Id',
				type: 'text',
				align: 'left',
				display: false,
			},
		],
		headersPromotionGroupConstraint: [
			{
				value: 'id',
				text: 'Id',
				align: 'left',
				display: false,
			},
			{
				value: 'promotionGroupId',
				text: 'Promotion Group Id',
				type: 'text',
				align: 'left',
				display: false,
			},
			{
				value: 'scope',
				text: 'Constraint Scope',
				type: 'list',
				listName: 'PromotionGroupConstraintScope',
				align: 'left',
				display: true,
			},
			{
				value: 'maxAppliedPromotionGroups',
				text: 'Max Applied Promotion Groups',
				align: 'left',
				display: true,
			},
			{
				value: 'maxAppliedPromotions',
				text: 'Max Applied Promotions',
				align: 'left',
				display: true,
			},
		],
		headersPromotionPatternToBusinessPolicyRule: [
			{
				value: 'id',
				text: 'Id',
				align: 'left',
				display: false,
			},
			{
				value: 'promotionPatternId',
				text: 'Promotion Pattern Id',
				type: 'text',
				align: 'left',
				display: false,
			},
			{
				value: 'businessPolicyRuleId',
				text: 'Business Rule Id',
				align: 'left',
				display: false,
				type: 'text',
			},
			{
				value: 'businessPolicyRuleBehaviour',
				text: 'Business Rule Behavior',
				align: 'left',
				display: true,
				type: 'list',
				listName: 'businessPolicyRuleBehaviour',
			},
		],
		headersPromotionToPromotionGroup: {
			enableInlineEditing: false,
			enableBulkEditing: false,
			enableExtendedParameters: true,
			enableLocalization: false,
			headers: [
				{
					value: 'id',
					text: 'Id',
					align: 'left',
					display: false,
				},
				{
					value: 'promotion.name',
					text: 'Promotion',
					type: 'text',
					display: true,
					align: 'left',
					link: true,
				},
				{
					value: 'promotionGroup.name',
					text: 'Promotion Group',
					type: 'text',
					display: true,
					align: 'left',
					link: true,
				},
			],
		},
	},
	entityListConfiguration: {
		listPromotionFilter: {
			query: {
				entityQuery: 'promotionFilter',
				entityHeaders: 'headersPromotionFilter',
				hasParent: true,
				children: [
					{
						entityQuery: 'productCatalog',
						entityHeaders: 'headersProductCatalog',
						entityHeadersPrefix: 'Product Catalog',
						showFields: ['name'],
						filterFields: ['name'],
						hasParent: false,
					},
					{
						entityQuery: 'productOffering',
						entityHeaders: 'headersProductOffering',
						entityHeadersPrefix: 'Product Offering',
						showFields: ['name'],
						filterFields: ['name'],
						hasParent: false,
					},
					{
						entityQuery: 'productOfferingTechnicalCategory',
						entityHeaders: 'headersProductOfferingTechnicalCategory',
						entityHeadersPrefix: 'Product Offering Technical Category',
						showFields: ['name'],
						filterFields: ['name'],
						hasParent: false,
					},
				],
			},
		},
		listPromotionBusinessRule: {
			query: {
				entityQuery: 'promotionPatternToBusinessPolicyRule',
				entityHeaders: 'headersPromotionPatternToBusinessPolicyRule',
				hasParent: true,
				children: [
					{
						entityQuery: 'businessPolicyRule',
						entityHeaders: 'headersBusinessPolicyRule',
						entityHeadersPrefix: 'Business Policy Rule',
						showFields: ['name'],
						filterFields: ['name'],
						hasParent: false,
					},
				],
			},
		},
		listPromotionGroups: {
			query: {
				entityQuery: 'promotionGroup',
				entityHeaders: 'headersPromotionGroup',
				children: [
					{
						entityQuery: 'promotionToPromotionGroup',
						entityHeaders: 'headersPromotion',
						entityHeadersPrefix: 'Promotion',
						showFields: ['name'],
						filterFields: ['name'],
						hasParent: false,
					},
				],
			},
		},
	},
};
