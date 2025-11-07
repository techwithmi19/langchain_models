<template>
	<div>
		<entity-list
			permission-type="BusinessPolicyCondition"
			entity-type="temporal"
			temporal-entity-allow-delete-only-first-version
		>
			<template v-slot:customCreationHeader>
				<entity-creation-button
					permission-type="BusinessPolicyCondition"
					@click="handleInitCreate"
				/>
			</template>
		</entity-list>
	</div>
</template>

<script>
import EntityList from '@/components/commons/EntityList';
import EntityCreationButton from '@/components/commons/EntityCreationButton';
import BusinessRuleConditionCreationWizard from '@/components/business-rule/business-policy-condition/BusinessRuleConditionCreationWizard';
import { EventBus } from '@/plugins/event-bus';
import { v4 as uuidv4 } from 'uuid';

export default {
	name: 'BusinessRuleConditionListComponent',
	components: {
		EntityCreationButton,
		EntityList,
	},
	data() {
		return {
			dialog: false,
		};
	},
	methods: {
		handleInitCreate() {
			let uuid = uuidv4();

			let events = {
				entityCreated: 'handleComplete',
				actionDiscardCreateEditEntity: 'handleCancel',
				// 'entity-updated': 'handleUpdate',
			};

			this.$store
				.dispatch('applicationState/addGlobalSubTab', {
					routeName: 'new-entity',
					entityType: 'BusinessPolicyCondition',
					action: 'create',
					actionNameLocalizationKey: 'app.label.CREATION',
					componentName: 'BusinessRuleConditionCreationWizard',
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
	},
};
</script>

<style scoped></style>
