<template>
	<entity-list
		ref="list"
		entity-type="temporal"
		entity-name="Business Policy Rule"
		entity-short-name="Rule"
		:hide-title="hideTitle"
		custom-creation-button
		permission-type="BusinessPolicyRule"
		temporal-entity-allow-delete-only-first-version
		custom-draft-tab
		:pre-filter-query="computedDefaultFilter"
	>
		<template v-slot:customCreationHeader>
			<entity-creation-button permission-type="BusinessPolicyRule" @click="handleInitCreate" />
		</template>

		<template v-if="computedDefaultPromoPolicyAction" v-slot:tableHeaderActionsPrepend>
			<tooltip-button-wrapper :message="$t('app.label.HIDE_PROMO_RULES')">
				<entity-data-table-search-chip
					:icon="globalIcons.actions.hideOutlined"
					:active="!showPromoRules"
					@click="showPromoRules = !showPromoRules"
				/>
			</tooltip-button-wrapper>
		</template>

		<template v-slot:entityListAppend>
			<entity-dialog
				v-model="wizardDialog"
				:width="900"
				entity-type="BusinessPolicyRule"
				action="new"
				content-class="pa-0"
				@close="wizardDialog = false"
			>
				<template v-slot:default="{ requestClosureConfirmation }">
					<business-rule-wizard-component
						v-if="wizardDialog"
						@created="created"
						@closeWizard="wizardDialog = false"
						@update="requestClosureConfirmation(true)"
					/>
				</template>
			</entity-dialog>
		</template>
	</entity-list>
</template>
<script>
import EntityList from '../commons/EntityList';
import BusinessRuleWizardComponent from './business-policy-rule/BusinessRuleWizardComponent';
import EntityDialog from '@/components/commons/EntityDialog';
import { v4 as uuidv4 } from 'uuid';
import EntityCreationButton from '@/components/commons/EntityCreationButton';
import { EventBus } from '@/plugins/event-bus';
import { mapGetters } from 'vuex';
import TooltipButtonWrapper from '@/components/commons/utils/TooltipButtonWrapper';
import EntityDataTableSearchChip from '@/components/commons/EntityDataTableSearchChip';

export default {
	name: 'BusinessRuleListComponent',
	components: {
		EntityDataTableSearchChip,
		TooltipButtonWrapper,
		EntityCreationButton,
		EntityDialog,
		EntityList,
		BusinessRuleWizardComponent,
	},
	props: {
		hideTitle: Boolean,
	},
	data: () => ({
		wizardDialog: false,
		showPromoRules: false,
	}),
	computed: {
		...mapGetters('config', {
			getDefaultConfigurationValueByName: 'getDefaultConfigurationValueByName',
		}),
		computedDefaultPromoPolicyAction() {
			return this.getDefaultConfigurationValueByName('promotionPolicyAction') ?? null;
		},
		computedDefaultFilter() {
			return this.computedDefaultPromoPolicyAction && !this.showPromoRules
				? `policyActionId!=${this.computedDefaultPromoPolicyAction}`
				: null;
		},
	},
	activated() {
		this.wizardDialog = false;
	},
	methods: {
		created(rule) {
			this.$refs.list.entityCreated(rule);
			this.wizardDialog = false;
		},
		handleInitCreate() {
			let uuid = uuidv4();

			let events = {
				created: 'handleComplete',
				actionDiscardCreateEditEntity: 'handleCancel',
			};

			this.$store
				.dispatch('applicationState/addGlobalSubTab', {
					routeName: 'new-entity',
					entityType: 'BusinessPolicyRule',
					action: 'create',
					actionNameLocalizationKey: 'app.label.CREATION',
					componentName: 'BusinessRuleWizardComponent',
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
