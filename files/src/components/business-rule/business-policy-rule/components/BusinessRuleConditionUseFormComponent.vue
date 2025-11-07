<template>
	<entity-form
		:details-fields-name="detailsFieldsName"
		:entity-repository-name="entityRepositoryName"
		permission-type="BusinessPolicyRuleToCondition"
		:input-entity="inputEntity"
		:action-override="actionOverride"
		:parent-entity-id="parentEntityId"
		parent-entity-id-key="policyRuleId"
		:draft-values="draftValues"
		:disable-controls="disableControls"
		:entity-name-generation-fn="generateName"
		@entityCreated="entityCreated"
		@entitySaved="entitySaved"
		@actionDiscardCreateEditEntity="discard"
		@entity-updated-with-validators="handleUpdateWithValidators"
		@entity-updated="handleUpdate"
	>
		<template
			v-slot:custom.policyConditionId="{
				entity,
				label,
				disabled,
				readonly,
				errors,
				dense,
				outlined,
				filled,
				rounded,
				backgroundColor,
				fieldBlur,
			}"
		>
			<entity-reference-field-autocomplete
				v-model="entity.policyConditionId"
				:items="conditions"
				:label="label"
				:disabled="disabled"
				:readonly="readonly"
				:error-messages="errors"
				:dense="dense"
				:outlined="outlined"
				:filled="filled"
				:rounded="rounded"
				:background-color="backgroundColor"
				@handleEntityReferenceFieldLookup="fetchConditions()"
				@blur="fieldBlur($event)"
			/>
		</template>

		<template
			v-slot:custom.conditionScope="{
				entity,
				label,
				disabled,
				readonly,
				errors,
				dense,
				outlined,
				filled,
				rounded,
				backgroundColor,
				fieldBlur,
			}"
		>
			<entity-list-field
				v-model="entity.conditionScope"
				:items="getConditionScopes(entity)"
				:label="label"
				:disabled="disabled"
				:readonly="readonly"
				:error-messages="errors"
				item-value="value"
				item-text="text"
				:dense="dense"
				:outlined="outlined"
				:filled="filled"
				:rounded="rounded"
				:background-color="backgroundColor"
				@blur="fieldBlur($event)"
			/>
		</template>
		<template v-slot:pre-controls="{ entity }">
			<v-alert
				v-if="entity['calculationMode'] === 'IBS' || entity['calculationMode'] === 'ALL'"
				border="left"
				colored-border
				color="winter_sky"
				type="info"
				elevation="1"
				class="my-4 body-2"
			>
				<p v-html="$t('app.hint.POLICY_CONDITION_CALC_MODE_HINT')"></p>
			</v-alert>
		</template>
	</entity-form>
</template>
<script>
import { EventBus } from '@/plugins/event-bus';
import { mapGetters } from 'vuex';
import { RepositoryFactory } from '@/utils/repository/RepositoryFactory';
import { globalFetchMixin } from '@/utils/repository/GlobalFetchFactory';

import EntityForm from '../../../commons/EntityForm';
import EntityReferenceFieldAutocomplete from '../../../commons/EntityReferenceFieldAutocomplete';
import EntitySelectionFetchMode from '@/utils/mixins/EntitySelectionFetchMode';
import EntityListField from '@/components/commons/EntityListField';

export default {
	name: 'BusinessRuleConditionUseFormComponent',
	components: {
		EntityListField,

		EntityForm,
		EntityReferenceFieldAutocomplete,
	},
	mixins: [globalFetchMixin, EntitySelectionFetchMode],
	props: {
		disableControls: {
			type: Boolean,
			default: false,
		},
		detailsFieldsName: {
			type: String,
			default: 'formBusinessPolicyRuleToCondition',
		},
		entityRepositoryName: {
			type: String,
			default: 'repoBusinessPolicyRuleToCondition',
		},
		inputEntity: {
			type: Object,
		},
		actionOverride: {
			type: String,
			default: 'create',
		},
		draftValues: {
			type: Object,
		},

		parentEntityId: {
			type: String,
		},
	},
	data: () => ({
		conditions: [],
	}),
	computed: {
		...mapGetters('catalog', {
			getFetchMode: 'getFetchMode',
			getFetchModeId: 'getFetchModeId',
		}),
		...mapGetters('versioning', {
			getSelectedChangeRequest: 'getSelectedChangeRequest',
		}),
		...mapGetters('dictionary', {
			getDictionaryListValues: 'getDictionaryListValues',
		}),
		computedCalculationModes() {
			return this.getDictionaryListValues('BusinessPolicyConditionCalculationMode', true);
		},
		computedConditionScopes() {
			return this.getDictionaryListValues('BusinessPolicyRuleConditionScope', true);
		},
	},
	mounted() {
		this.fetchConditions();
	},
	methods: {
		fetchConditions() {
			RepositoryFactory.get('repoBusinessPolicyCondition')
				.getReferenceList()
				.then((response) => {
					this.conditions = response.data;
				})
				.catch((error) => {
					EventBus.$emit('global-error', error);
				});
		},
		generateName(conditionLink) {
			let conditionName = this.conditions.find(
				(condition) => condition.id === conditionLink.policyConditionId
			);
			let scope = conditionLink.conditionScope;
			let mode = conditionLink.calculationMode;
			return `${conditionName ? conditionName.name : ''} [${scope ? scope : ''}] [${
				mode ? mode : ''
			}]`;
		},
		entityCreated(entity) {
			this.discard();
			this.$emit('created', entity);
		},
		entitySaved(entity) {
			this.discard();
			this.$emit('saved', entity);
		},
		discard() {
			this.$emit('discard');
		},
		getCalculationModes(entity) {
			return this.computedCalculationModes;
		},
		getConditionScopes(entity) {
			if (entity.calculationMode === 'IBS' || entity.calculationMode === 'ALL') {
				return this.computedConditionScopes.filter(
					(el) => el.value === 'LOCATION' || el.value === 'CUSTOMER'
				);
			}
			return this.computedConditionScopes;
		},
		handleUpdateWithValidators(event) {
			this.$emit('update-with-validation', event);
		},
		handleUpdate(event) {
			this.$emit('update', event);
		},
	},
};
</script>
