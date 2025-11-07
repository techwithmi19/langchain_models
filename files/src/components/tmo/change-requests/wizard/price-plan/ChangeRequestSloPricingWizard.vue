<template>
	<entity-wizard
		ref="sloPricingWizard"
		:steps="sloPricingSteps"
		:hideHeader="true"
		:hideBack="true"
		:action-override="actionOverride"
		:disabled-create="validateCreate"
		:disabled-save="validateCreate"
		@create="handleSloPricingWizardSave"
		@save="handleSloPricingWizardSave"
		@cancelClick="closeSlOPricingWizard"
	>
		<template v-slot:sloPricingConfiguration="{ step }">
			<slo-pricing-modify-mode-component
				v-if="sloPricePlan && sloPricePlan.category === 1"
				ref="sloPricingModifyComponent"
				:sloPricePlan="sloPricePlan"
				@nextStepValidationChange="setValidateNext"
			/>
			<slo-pricing-create-mode-component
				v-else
				ref="sloPricingCreateComponent"
				:sloPricePlan="sloPricePlan"
				:slosPricePlan="slosPricePlan"
				@nextStepValidationChange="setValidateNext"
			/>
		</template>
	</entity-wizard>
</template>

<script>
import EntityWizard from '@/components/commons/EntityWizard';
import { mapGetters } from 'vuex';
import WizardConfigurationMixin from '@/components/tmo/change-requests/mixins/WizardConfigurationMixin';
import SloPricingCreateModeComponent from '@/components/tmo/change-requests/wizard/price-plan/price-plan-tables/SloPricingCreateModeComponent';
import { generateUniqueId } from '@/components/tmo/change-requests/PromiseIdsPoll';
import { isEmpty } from 'lodash-es';
import SloPricingModifyModeComponent from '@/components/tmo/change-requests/wizard/price-plan/price-plan-tables/SloPricingModifyModeComponent';

export default {
	name: 'ChangeRequestSloPricingWizard',
	components: {
		SloPricingModifyModeComponent,
		SloPricingCreateModeComponent,
		EntityWizard,
	},
	mixins: [WizardConfigurationMixin],
	props: {
		sloPricePlan: {
			type: Object,
		},
		slosPricePlan: {
			type: Array,
		},
	},
	data() {
		return {
			validateCreate: false,
		};
	},
	computed: {
		...mapGetters('changeRequest', ['getChangeRequest', 'getActionsByName']),
		actionOverride() {
			return isEmpty(this.sloPricePlan) ? 'create' : 'edit';
		},
	},
	methods: {
		setValidateNext(valid) {
			this.validateCreate = !valid;
		},
		closeSlOPricingWizard() {
			if (this.sloPricePlan && this.sloPricePlan.category === 1) {
				this.$refs.sloPricingModifyComponent.handleResetEntityDelta();
			} else {
				this.$refs.sloPricingCreateComponent.handleResetEntityDelta();
			}
			this.$emit('cancelClick');
		},
		handleSloPricingWizardSave() {
			if (this.sloPricePlan && this.sloPricePlan.category === 1) {
				this.$refs.sloPricingModifyComponent.handleUpdateSLOPricingModifiedRates();
				this.$emit('cancelClick');
			} else {
				this.handleCreateSloPricing();
			}
		},
		handleCreateSloPricing() {
			this.save();
			this.$emit('cancelClick');
		},
		async save() {
			const sloPricingEntity = this.$refs.sloPricingCreateComponent.prepareEntityFormPayload();
			if (isEmpty(sloPricingEntity)) {
				this.$refs.sloPricingCreateComponent.handleResetEntityDelta();
				return;
			}
			const actionType = sloPricingEntity?.payload?.id
				? 'changeRequest/updateChangeSetAction'
				: 'changeRequest/addToChangeSet';

			const id = sloPricingEntity?.payload?.id
				? sloPricingEntity.payload.id
				: await generateUniqueId();
			await this.$store.dispatch(actionType, {
				...sloPricingEntity,
				payload: {
					...sloPricingEntity.payload,
					id: id,
				},
			});
			await this.$store.dispatch('changeRequest/postChangeRequest', {
				id: this.getChangeRequest.id,
				entity: this.getChangeRequest,
			});
		},
	},
};
</script>

<style scoped></style>
