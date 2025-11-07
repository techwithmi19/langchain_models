<template>
	<entity-wizard
		ref="slOfferingWizard"
		:steps="slOfferingSteps"
		@save="handleSloOfferingWizardSave"
		@cancelClick="closeSlOfferingWizard"
	>
		<template v-slot:sloOfferingConfiguration="{ step }">
			<change-request-slo-offering-configuration-component
				ref="sloOfferingConfiguration"
				:change-request-id="getChangeRequest.id"
				:slo-offering="sloOffering"
				:slo-offering-id="sloOfferingId"
				:step="step"
				@setSloTemplateCharacteristic="setSloTemplateCharacteristic"
				@sloId="handleSloId"
			/>
		</template>
		<template v-slot:sloCharacteristics="{ step }">
			<change-request-slo-offering-characteristics-component
				ref="sloOfferingCharacteristics"
				:template="selectedSloTemplate ? selectedSloTemplate : sloOffering"
				:slo-offering-id="sloOfferingId"
				:step="step"
			/>
		</template>
	</entity-wizard>
</template>

<script>
import EntityWizard from '@/components/commons/EntityWizard';
import { mapGetters } from 'vuex';
import WizardConfigurationMixin from '@/components/tmo/change-requests/mixins/WizardConfigurationMixin';

export default {
	name: 'ChangeRequestSloOfferingWizard',
	components: {
		EntityWizard,
		ChangeRequestSloOfferingConfigurationComponent: () =>
			import(
				'@/components/tmo/change-requests/wizard/change-request-slo/ChangeRequestSloOfferingConfigurationComponent'
			),
		ChangeRequestSloOfferingCharacteristicsComponent: () =>
			import(
				'@/components/tmo/change-requests/wizard/change-request-slo/ChangeRequestSloOfferingCharacteristicsComponent'
			),
	},
	mixins: [WizardConfigurationMixin],
	props: {
		sloOffering: {
			type: Object,
		},
		sloOfferingId: {
			type: String,
		},
	},
	data() {
		return {
			selectedSloTemplate: null,
		};
	},
	computed: {
		...mapGetters('changeRequest', ['getChangeRequest', 'getChangeSetPayloadByActionAndId']),
	},
	methods: {
		setSloTemplateCharacteristic(template) {
			this.selectedSloTemplate = template;
		},
		handleSloOfferingWizardSave() {
			this.selectedSloTemplate = null;
			this.$emit('sloOfferingWizardSave');
		},
		closeSlOfferingWizard() {
			this.$emit('cancelClick');
		},
		handleSloId(id) {
			this.$emit('sloId', id);
		},
	},
};
</script>

<style scoped></style>
