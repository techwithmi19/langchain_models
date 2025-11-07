<template>
	<div>
		<entity-list
			ref="eligibilityConditionList"
			entity-short-name="Eligibility Condition"
			entity-name="Eligibility Condition"
			entity-type="temporal"
			custom-creation-button
			permission-type="EligibilityCondition"
			:enable-draft-tabs="false"
			temporal-entity-allow-delete-only-first-version
			@entitySaved="entitySaved"
			@entityListEntityDeleted="entityDeleted"
		>
			<template v-slot:entityCreationButton="{ buttonDisabled, allowed }">
				<v-btn color="primary" :disabled="buttonDisabled || !allowed" @click="handleInitCreate">
					{{ $t('app.label.NEW_ACTION') }} {{ $t('app.entity.ELIGIBILITY_CONDITION') }}
				</v-btn>
			</template>
		</entity-list>

		<entity-dialog
			v-model="dialogWizard"
			scrollable
			:width="900"
			:title="`${$t('app.label.NEW_ACTION')} ${$t('app.entity.ELIGIBILITY_CONDITION')}`"
			content-class="px-0"
			@close="dialogWizard = false"
		>
			<template v-slot:default="{ requestClosureConfirmation }">
				<eligibility-condition-creation-wizard
					v-if="dialogWizard"
					@entityCreated="entityCreated"
					@closeWizard="dialogWizard = false"
					@update="requestClosureConfirmation(true)"
				/>
			</template>
		</entity-dialog>
	</div>
</template>

<script>
import { mapState } from 'vuex';
import EligibilityConditionCreationWizard from './wizard/EligibilityConditionCreationWizard';
import EntityList from '../../commons/EntityList';
import EntityDialog from '@/components/commons/EntityDialog';
import { v4 as uuidv4 } from 'uuid';
import { EventBus } from '@/plugins/event-bus';

export default {
	name: 'EligibilityConditionListComponent',
	components: {
		EntityDialog,
		EntityList,
		EligibilityConditionCreationWizard,
	},
	props: {
		hideTitle: Boolean,
	},
	data() {
		return {
			dialogWizard: false,
		};
	},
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
					entityType: 'EligibilityCondition',
					action: 'create',
					actionNameLocalizationKey: 'app.label.CREATION',
					componentName: 'EligibilityConditionCreationWizard',
					componentKey: uuid,
					componentEvents: events,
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
			this.$refs.eligibilityConditionList.entityCreated(el);
			this.$store.dispatch('catalog/refreshEligibilityConditions');
		},
		entitySaved() {
			this.$store.dispatch('catalog/refreshEligibilityConditions');
		},
		entityDeleted() {
			this.$store.dispatch('catalog/refreshEligibilityConditions');
		},
	},
};
</script>

<style scoped></style>
