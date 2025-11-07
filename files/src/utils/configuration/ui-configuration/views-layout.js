import { i18n } from '@/plugins/vuetify';
import { SUB_MODULES } from '../../mixins/enums/sub-modules/subModulesEnum';

export default {
	menu: {
		productOfferingView: [
			{
				id: 0,
				text: i18n.t('app.label.DETAILS'),
				localizationKey: 'app.label.DETAILS',
				value: 'details',
			},
			{
				id: 1,
				text: i18n.t('app.label.STRUCTURE'),
				localizationKey: 'app.label.STRUCTURE',
				value: 'structure',
			},
			{
				id: 2,
				text: i18n.t('app.tab.PRICE_PLANS'),
				localizationKey: 'app.tab.PRICE_PLANS',
				value: 'pricePlans',
			},
			{
				id: 3,
				text: i18n.t('app.tab.PRICES'),
				localizationKey: 'app.tab.PRICES',
				value: 'prices',
			},
			{
				id: 4,
				text: i18n.t('app.tab.MARKETING_ENRICHMENT'),
				localizationKey: 'app.tab.MARKETING_ENRICHMENT',
				value: 'marketingEnrichment',
				subModule: SUB_MODULES.marketing,
			},
			{
				id: 5,
				text: i18n.t('app.tab.RATING'),
				localizationKey: 'app.tab.RATING',
				value: 'rating',
			},
			{
				id: 6,
				text: i18n.t('app.tab.ASSOCIATIONS'),
				localizationKey: 'app.tab.ASSOCIATIONS',
				value: 'associations',
				subModule: SUB_MODULES.marketing,
			},
			{
				id: 7,
				text: i18n.t('app.tab.UP_DOWNGRADES'),
				localizationKey: 'app.tab.UP_DOWNGRADES',
				value: 'upDowngrades',
			},
			{
				id: 8,
				text: i18n.t('app.tab.PROMOTIONS'),
				localizationKey: 'app.tab.PROMOTIONS',
				value: 'promotions',
			},
			{
				id: 9,
				text: i18n.t('app.tab.TECHNICAL_CATEGORIES'),
				localizationKey: 'app.tab.TECHNICAL_CATEGORIES',
				value: 'techCategories',
			},
			{
				id: 10,
				text: i18n.t('app.tab.EXTENSIONS'),
				localizationKey: 'app.tab.EXTENSIONS',
				value: 'extensions',
			},
			{
				id: 11,
				text: i18n.t('app.label.GRAPH'),
				localizationKey: 'app.label.GRAPH',
				value: 'graph',
			},
			{
				id: 12,
				text: i18n.t('app.tab.PO_BUNDLING_BEHAVIOR'),
				localizationKey: 'app.tab.PO_BUNDLING_BEHAVIOR',
				value: 'bundlingBehavior',
				beta: true,
			},
			{
				id: 13,
				text: i18n.t('app.tab.BARRINGS'),
				localizationKey: 'app.tab.BARRINGS',
				value: 'barrings',
			},
			{
				id: 14,
				text: i18n.t('app.tab.PRODUCTION_TEST'),
				localizationKey: 'app.tab.PRODUCTION_TEST',
				value: 'productionTest',
				advanced: true,
			},
			{
				id: 15,
				text: i18n.t('app.tab.OVERRIDES'),
				localizationKey: 'app.tab.OVERRIDES',
				value: 'overrides',
				advanced: true,
			},
		],
	},
};
