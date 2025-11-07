<template>
	<entity-wizard
		ref="brpsWizard"
		:steps="brpsSteps"
		:disabled-next="disableNextButton"
		@save="handleWizardSave"
		@cancelClick="closeWizard"
	>
		<template v-slot:brpsTerms="{ step }">
			<change-request-brps-terms-modify
				ref="brpsTermsModify"
				v-if="getBrpsId && getBrpsStatus === tableCategories?.EXISTING"
				:step="step"
				@actionTimeline="getTimelineAction"
			></change-request-brps-terms-modify>
			<change-request-brps-terms v-else :step="step"></change-request-brps-terms>
		</template>
		<template v-slot:brpsRevenue="{ step }">
			<change-request-brps-revenue-modify
				ref="brpsRevenueModify"
				v-if="getBrpsId && getBrpsStatus === tableCategories?.EXISTING"
				:step="step"
				:handleTimeline="actionTimeline"
			></change-request-brps-revenue-modify>
			<change-request-brps-revenue ref="revenue" v-else :step="step"></change-request-brps-revenue>
		</template>
	</entity-wizard>
</template>

<script>
import EntityWizard from '@/components/commons/EntityWizard';
import { BRPS_CONFIG } from '@/utils/mixins/enums/tmo/wizard-entity-config';
import { mapGetters } from 'vuex';
import { TABLE_CATEGORIES } from '@/utils/mixins/enums/tmo/table-categories';
import { TAB_RESTRICTION_KEYS } from '@/utils/mixins/enums/permissions/permissionKeysEnum';

export default {
	name: 'ChangeRequestBrpsWizard',
	components: {
		EntityWizard,
		ChangeRequestBrpsTerms: () =>
			import(
				'@/components/tmo/change-requests/wizard/change-request-brps/ChangeRequestBrpsTerms.vue'
			),
		ChangeRequestBrpsRevenue: () =>
			import(
				'@/components/tmo/change-requests/wizard/change-request-brps/ChangeRequestBrpsRevenue.vue'
			),
		ChangeRequestBrpsTermsModify: () =>
			import(
				'@/components/tmo/change-requests/wizard/change-request-brps/ChangeRequestBrpsTermsModify.vue'
			),
		ChangeRequestBrpsRevenueModify: () =>
			import(
				'@/components/tmo/change-requests/wizard/change-request-brps/ChangeRequestBrpsRevenueModify.vue'
			),
	},
	props: {
		partner: {
			type: Object,
		},
	},
	data() {
		return {
			tableCategories: TABLE_CATEGORIES,
			disableNextButton: false,
			actionTimeline: null,
			brpsSteps: [
				{
					step: 1,
					title: this.$t('app.tab.tmo.BRPS_TERMS'),
					name: BRPS_CONFIG.BRPS_TERMS,
					tabRestriction: TAB_RESTRICTION_KEYS.BRPS_TERMS,
					rules: [
						() => {
							return true;
						},
					],
				},
				{
					step: 2,
					title: this.$t('app.tab.tmo.BRPS_REVENUE'),
					name: BRPS_CONFIG.BRPS_REVENUE,
					tabRestriction: TAB_RESTRICTION_KEYS.BRPS_REVENUE,
					rules: [
						() => {
							return true;
						},
					],
				},
			],
		};
	},
	computed: {
		...mapGetters('brps', ['getBrpsId', 'getBrpsStatus']),
	},
	methods: {
		getTimelineAction(data) {
			this.actionTimeline = data;
		},
		handleWizardSave() {
			if (this.getBrpsId && this.getBrpsStatus === this.tableCategories?.EXISTING) {
				this.$refs.brpsTermsModify?.saveModifyBrps();
			} else {
				this.$refs.revenue?.saveRevenue();
			}

			this.$emit('closeWizard');
			this.$emit('brpsWizardSave');
			this.$store.dispatch('brps/removeBrpsData');
			this.$store.dispatch('brps/removeBrpsStatus');
		},
		closeWizard() {
			this.$emit('cancelClick');
			this.$emit('closeWizard');
			this.$store.dispatch('brps/removeBrpsData');
			this.$store.dispatch('brps/removeBrpsStatus');
		},
	},
};
</script>

<style scoped></style>
