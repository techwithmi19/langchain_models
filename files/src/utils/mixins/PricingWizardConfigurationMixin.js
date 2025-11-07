import { PRICE_PLAN_CONFIG } from '@/utils/mixins/enums/tmo/wizard-entity-config';
import { TAB_RESTRICTION_KEYS } from '@/utils/mixins/enums/permissions/permissionKeysEnum';
export default {
	data() {
		return {
			steps: [
				{
					step: 1,
					title: this.$t('app.tab.tmo.PRICE_PLAN_CONFIGURATION'),
					name: PRICE_PLAN_CONFIG.PRICE_PLAN_CONFIGURATION,
					tabRestriction: TAB_RESTRICTION_KEYS.PRICE_PLAN_CONFIGURATION,
					rules: [
						() => {
							return true;
						},
					],
				},
				{
					step: 2,
					title: this.$t('app.tab.tmo.BILLING_PRICING'),
					name: PRICE_PLAN_CONFIG.BILLING_PRICING,
					rules: [
						() => {
							return true;
						},
					],
				},
				{
					step: 3,
					title: this.$t('app.tab.tmo.DAILY_RATING_PRICES'),
					name: PRICE_PLAN_CONFIG.DAILY_RATING_PRICES,
					rules: [
						() => {
							return true;
						},
					],
				},
			],
		};
	},
};
