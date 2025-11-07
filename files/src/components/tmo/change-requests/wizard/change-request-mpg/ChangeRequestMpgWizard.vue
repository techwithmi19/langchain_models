<template>
	<entity-wizard
		ref="mpgWizard"
		:steps="mpgSteps"
		:disabled-next="disableNextButton"
		@save="handleWizardSave"
		@cancelClick="closeWizard"
	>
		<template v-slot:mpgTerms="{ step }">
			<change-request-mpg-terms-modify
				ref="mpgTermsModify"
				v-if="getMPGId && getMPGStatus === tableCategories?.EXISTING"
				:step="step"
				:mpgCommitmentData="mpgCommitmentData"
				@nextStepValidationChange="setValidateNext"
				@mpgTermData="getMpgTermData"
				@actionTimeline="getTimelineAction"
			>
			</change-request-mpg-terms-modify>
			<change-request-mpg-terms
				v-else
				:step="step"
				:mpgCommitmentData="mpgCommitmentData"
				@mpgCommitmentData="getMpgCommitmentData"
				@nextStepValidationChange="setValidateNext"
				@mpgTermData="getMpgTermData"
			></change-request-mpg-terms>
		</template>
		<template v-slot:mpgCommitmentCharge="{ step }">
			<change-request-mpg-commitment-charge-period-modify
				v-if="getMPGId && getMPGStatus === tableCategories?.EXISTING"
				:step="step"
				:mpgTermData="mpgTermData"
				:handleTimeline="actionTimeline"
				@mpgCommitmentData="getMpgCommitmentData"
				entityHeaderName="headerChangeRequestCommitmentPeriodModify"
				entitySubHeaderName="headerChangeRequestChargePeriodModify"
			>
			</change-request-mpg-commitment-charge-period-modify>
			<change-request-mpg-commitment-charge-period
				v-else
				:step="step"
				:mpgTermData="mpgTermData"
				@mpgCommitmentData="getMpgCommitmentData"
				entityHeaderName="headerChangeRequestCommitmentPeriod"
				entitySubHeaderName="headerChangeRequestChargePeriod"
			></change-request-mpg-commitment-charge-period>
		</template>
		<template v-slot:mpgQualifyingRevenue="{ step }">
			<change-request-mpg-qualifying-revenue-modify
				v-if="getMPGId && getMPGStatus === tableCategories?.EXISTING"
				:step="step"
				:handleTimeline="actionTimeline"
				ref="qualifyingRevenueModify"
			>
			</change-request-mpg-qualifying-revenue-modify>
			<change-request-mpg-qualifying-revenue
				v-else
				:step="step"
				ref="qualifyingRevenue"
			></change-request-mpg-qualifying-revenue>
		</template>
	</entity-wizard>
</template>

<script>
import EntityWizard from '@/components/commons/EntityWizard';
import { mapGetters } from 'vuex';
import { TABLE_CATEGORIES } from '@/utils/mixins/enums/tmo/table-categories';
import WizardConfigurationMixin from '@/components/tmo/change-requests/mixins/WizardConfigurationMixin';
import { MPG_CONFIG } from '@/utils/mixins/enums/tmo/wizard-entity-config';
import { TAB_RESTRICTION_KEYS } from '@/utils/mixins/enums/permissions/permissionKeysEnum';

export default {
	name: 'ChangeRequestMpgWizard',
	components: {
		EntityWizard,
		ChangeRequestMpgTerms: () =>
			import(
				'@/components/tmo/change-requests/wizard/change-request-mpg/ChangeRequestMpgTerms.vue'
			),
		ChangeRequestMpgTermsModify: () =>
			import(
				'@/components/tmo/change-requests/wizard/change-request-mpg/ChangeRequestMpgTermsModify.vue'
			),
		ChangeRequestMpgCommitmentChargePeriod: () =>
			import(
				'@/components/tmo/change-requests/wizard/change-request-mpg/ChangeRequestMpgCommitmentChargePeriod.vue'
			),
		ChangeRequestMpgCommitmentChargePeriodModify: () =>
			import(
				'@/components/tmo/change-requests/wizard/change-request-mpg/ChangeRequestMpgCommitmentChargePeriodModify.vue'
			),
		ChangeRequestMpgQualifyingRevenue: () =>
			import(
				'@/components/tmo/change-requests/wizard/change-request-mpg/ChangeRequestMpgQualifyingRevenue.vue'
			),
		ChangeRequestMpgQualifyingRevenueModify: () =>
			import(
				'@/components/tmo/change-requests/wizard/change-request-mpg/ChangeRequestMpgQualifyingRevenueModify.vue'
			),
	},
	props: {
		partner: {
			type: Object,
		},
	},
	mixins: [WizardConfigurationMixin],
	data() {
		return {
			tableCategories: TABLE_CATEGORIES,
			disableNextButton: false,
			mpgTermData: null,
			actionTimeline: null,
			mpgCommitmentData: null,
			mpgSteps: [
				{
					step: 1,
					title: this.$t('app.tab.tmo.MPG_TERMS'),
					name: MPG_CONFIG.MPG_TERMS,
					tabRestriction: TAB_RESTRICTION_KEYS.MPG_TERMS,
					rules: [
						() => {
							return true;
						},
					],
				},
				{
					step: 2,
					title: this.$t('app.tab.tmo.MPG_COMMITMENT_CHARGE'),
					name: MPG_CONFIG.MPG_COMMITMENT_CHARGE,
					tabRestriction: TAB_RESTRICTION_KEYS.MPG_COMMITMENT_CHARGE,
					rules: [
						() => {
							return true;
						},
					],
				},
				{
					step: 3,
					title: this.$t('app.tab.tmo.MPG_QUALIFYING_REVENUE'),
					name: MPG_CONFIG.MPG_QR,
					tabRestriction: TAB_RESTRICTION_KEYS.MPG_QUALIFYING_REVENUE,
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
		...mapGetters('changeRequest', ['getChangeRequest', 'getChangeSetPayloadByActionAndId']),
		...mapGetters('mpg', ['getMPGId', 'getMPGStatus']),
	},
	methods: {
		handleWizardSave() {
			if (this.getMPGId && this.getMPGStatus === this.tableCategories?.EXISTING) {
				this.$refs.mpgTermsModify?.saveModifyMpg();
			} else {
				this.$refs.qualifyingRevenue?.saveQualifyingRevenue();
			}
			this.$emit('closeWizard');
			this.$emit('mpgWizardSave');
			this.$store.dispatch('mpg/removeMPGData');
		},
		closeWizard() {
			this.$emit('cancelClick');
			this.$emit('closeWizard');
			this.$store.dispatch('mpg/removeMPGData');
		},
		setValidateNext(valid) {
			this.disableNextButton = !valid;
		},
		getTimelineAction(data) {
			this.actionTimeline = data;
		},
		getMpgTermData(data) {
			this.mpgTermData = data;
		},
		getMpgCommitmentData(data) {
			this.mpgCommitmentData = data;
		},
		async postChangeRequest() {
			this.$store.dispatch('changeRequest/postChangeRequest', {
				id: this.getChangeRequest?.id,
				entity: this.getChangeRequest,
			});
		},
	},
};
</script>

<style scoped></style>
