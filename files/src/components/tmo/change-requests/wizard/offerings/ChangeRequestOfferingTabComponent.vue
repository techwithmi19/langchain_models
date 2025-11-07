<template>
	<entity-banner
		v-if="isITAPartner"
		class="mb-2"
		:banner-text="$t('app.error.OFFERING_NOT_APPLICABLE_ITA')"
		:icon="globalIcons.result.alert"
		banner-width="100%"
	/>

	<div v-else class="offering-tab-form">
		<tmo-progress-linear :loading="stepLoading"></tmo-progress-linear>

		<v-tabs v-model="currentTab" class="elevation-0" color="primary">
			<v-tabs-slider color="primary" />

			<v-tab>{{ $t('app.tab.tmo.TLO_OFFERINGS') }}</v-tab>
			<v-tab>{{ $t('app.tab.tmo.SLO_OFFERINGS') }}</v-tab>

			<v-tabs-items v-model="currentTab">
				<v-tab-item>
					<change-request-offering-list-component
						ref="offer"
						:step="step"
						:row-errors="errorArray"
						@openOfferingWizard="handleOpenOfferingWizard"
					/>
				</v-tab-item>
				<v-tab-item>
					<ChangeRequestSecondLevelOfferingComponent
						ref="sloOffer"
						:change-request="getChangeRequest"
						:partner="partner"
						:step="step"
						:row-errors="errorArray"
						@openSloOfferingWizard="handleOpenSloOfferingWizard"
					/>
				</v-tab-item>
			</v-tabs-items>
		</v-tabs>
	</div>
</template>

<script>
import { mapGetters } from 'vuex';
import { isEqual } from 'lodash-es';
import { WIZARD_ACTIONS } from '@/utils/mixins/enums/tmo/wizard-actions';
import EntityBanner from '@/components/commons/EntityBanner';
import TmoProgressLinear from '@/components/commons/tmo/TmoProgressLinear.vue';
import { TAB_RESTRICTION_KEYS } from '@/utils/mixins/enums/permissions/permissionKeysEnum';

export default {
	name: 'ChangeRequestOfferingTabComponent',
	components: {
		TmoProgressLinear,
		EntityBanner,
		ChangeRequestSecondLevelOfferingComponent: () =>
			import(
				'@/components/tmo/change-requests/wizard/offerings/ChangeRequestSecondLevelOfferingComponent'
			),
		ChangeRequestOfferingListComponent: () =>
			import(
				'@/components/tmo/change-requests/wizard/offerings/ChangeRequestOfferingListComponent'
			),
	},
	props: {
		partner: {
			type: Object,
		},
		step: {
			type: Number,
		},
	},
	data() {
		return {
			unchangedOffering: null,
			currentTab: 0,
		};
	},
	computed: {
		...mapGetters('changeRequest', [
			'getChangeRequest',
			'getChangeSetPayloadByAction',
			'getCurrentPartner',
			'getChangeRequestLoading',
			'getCurrentStep',
		]),
		...mapGetters('wizardState', ['getOfferingsErrors']),
		errorArray() {
			const errors = Array.from(this.getOfferingsErrors);
			this.$emit('validateEntityForm', !errors.length);
			return errors;
		},
		stepLoading() {
			return this.getCurrentStep === 4 && this.getChangeRequestLoading;
		},
		isITAPartner() {
			const partnerInfo = this.getChangeSetPayloadByAction(WIZARD_ACTIONS.UPSERT_PARTNER) ?? {};
			return partnerInfo?.itaPartner || this.getCurrentPartner?.itaPartner;
		},
	},

	watch: {
		step: {
			handler(nextStep, prevStep) {
				if (this.isITAPartner) {
					return;
				}
				if (nextStep === 4) this.setCustomTabName(this.currentTab);
				if (prevStep === 4) this.setCustomTabName(null);
				if (
					prevStep === 4 &&
					this.getChangeRequest.changeSet.length &&
					!isEqual(this.unchangedOffering, this.getChangeRequest.changeSet)
				) {
					this.$store.dispatch('changeRequest/postChangeRequest', {
						id: this.getChangeRequest.id,
						entity: this.getChangeRequest,
					});
					this.$store.dispatch('wizardState/fetchChangeRequestErrors', this.getChangeRequest.id);
				}
				this.unchangedOffering = this.getChangeRequest?.changeSet;
			},
		},
		currentTab: {
			async handler(nextStep) {
				this.setCustomTabName(nextStep);
			},
		},
	},
	mounted() {
		this.unchangedOffering = this.getChangeRequest?.changeSet;
	},
	methods: {
		handleOpenOfferingWizard(id, tloCopyId, defaultOffering) {
			this.$emit('openOfferingWizard', id, tloCopyId, defaultOffering);
		},
		handleOpenSloOfferingWizard(id) {
			this.$emit('openSloOfferingWizard', id);
		},
		setCustomTabName(step) {
			switch (step) {
				case 0:
					this.$emit('setCustomTabName', TAB_RESTRICTION_KEYS.TLO_OFFERINGS);
					break;
				case 1:
					this.$emit('setCustomTabName', TAB_RESTRICTION_KEYS.SLO_OFFERINGS);
					break;
				default:
					this.$emit('setCustomTabName', null);
					break;
			}
		},
	},
};
</script>

<style scoped></style>
