<template>
	<entity-list
		ref="priceEligibilityConditionList"
		permission-type="ProdOfferingPriceEligibilityCondition"
		entity-type="temporal"
		custom-creation-button
		temporal-entity-allow-delete-only-first-version
		:enable-draft-tabs="false"
	>
		<template v-slot:entityCreationButton="{ buttonDisabled, allowed }">
			<v-btn color="primary" :disabled="buttonDisabled || !allowed" @click="handleInitCreate">
				{{ $t('app.label.NEW_PRICE_ELIGIBILITY_CONDITION') }}
			</v-btn>
		</template>

		<template v-slot:entityListAppend>
			<entity-dialog
				v-model="dialogWizard"
				width="50vw"
				entity-type="ProdOfferingPriceEligibilityCondition"
				action="new"
				content-class="px-0"
				@close="dialogWizard = false"
			>
				<template v-slot:default="{ requestClosureConfirmation }">
					<eligibility-condition-creation-wizard
						v-if="dialogWizard"
						condition-type="price"
						@entityCreated="entityCreated"
						@closeWizard="dialogWizard = false"
						@update="requestClosureConfirmation(true)"
					/>
				</template>
			</entity-dialog>
		</template>
	</entity-list>
</template>
<script>
import { mapState } from 'vuex';
import EntityList from '../../commons/EntityList';
import EntityDialog from '@/components/commons/EntityDialog';
import EligibilityConditionCreationWizard from '@/components/eligibility/conditions/wizard/EligibilityConditionCreationWizard';
import { v4 as uuidv4 } from 'uuid';
import { EventBus } from '@/plugins/event-bus';

export default {
	name: 'PriceEligibilityConditionList',
	components: {
		EligibilityConditionCreationWizard,
		EntityDialog,
		EntityList,
	},
	props: {
		hideTitle: Boolean,
	},
	data: () => ({
		dialogWizard: false,
	}),
	computed: {
		...mapState('versioning', {
			selectedChangeRequest: 'selectedChangeRequest',
		}),
	},
	activated() {
		this.dialogWizard = false;
	},
	methods: {
		handleInitCreate() {
			let uuid = uuidv4();

			let events = {
				entityCreated: 'handleComplete',
				actionDiscardCreateEditEntity: 'handleCancel',
			};

			this.$store
				.dispatch('applicationState/addGlobalSubTab', {
					routeName: 'new-entity',
					entityType: 'ProdOfferingPriceEligibilityCondition',
					action: 'create',
					actionNameLocalizationKey: 'app.label.CREATION',
					componentName: 'EligibilityConditionCreationWizard',
					componentKey: uuid,
					componentEvents: events,
					componentProps: { conditionType: 'price' },
				})
				.then((_) => {
					this.$router.push({
						name: 'new-entity',
						params: {
							id: uuid,
						},
					});
				})
				.catch((error) => {
					EventBus.$emit('global-error', error);
				});
		},
		createNew() {
			this.dialogWizard = true;
		},
		entityCreated(el) {
			this.dialogWizard = false;
			this.$refs.priceEligibilityConditionList.entityCreated(el);
		},
	},
};
</script>
