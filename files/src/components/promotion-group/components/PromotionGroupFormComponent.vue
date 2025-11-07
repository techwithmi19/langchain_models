<template>
	<entity-form
		v-if="!deleteForm"
		details-fields-name="formPromotionGroup"
		entity-repository-name="repoPromotionGroup"
		permission-type="PromotionGroup"
		:input-entity="inputEntity"
		:action-override="actionOverride"
		@actionDiscardCreateEditEntity="actionDiscardCreateEditEntity"
		@entityCreated="entityCreated"
		@entitySaved="entitySaved"
	>
		<template
			v-slot:custom.parentPromotionGroupId="{
				label,
				disabled,
				readonly,
				errors,
				dense,
				outlined,
				filled,
				rounded,
				backgroundColor,
				setter,
				fieldBlur,
				formField,
				simpleGetter,
			}"
		>
			<entity-reference-field-autocomplete
				:value="simpleGetter('parentPromotionGroupId')"
				:items="promotionsGroups"
				:label="label"
				:disabled="disabled"
				:readonly="readonly"
				:dense="dense"
				:outlined="outlined"
				:filled="filled"
				:rounded="rounded"
				:background-color="backgroundColor"
				:error-messages="errors"
				@input="setter(formField, $event)"
				@blur="fieldBlur"
				@handleEntityReferenceFieldLookup="fetchPromotionGroups"
			/>
		</template>
		<template v-slot:custom.view.parentPromotionGroupId="{ entityToView, formField }">
			<entity-value-render
				:entity="entityToView"
				:definition="{
					value: formField.value,
					text: formField.text,
					type: 'reference',
					referenceRepositoryName: 'repoPromotionGroup',
					link: true,
				}"
				render-null-value
				fetch-reference
			/>
		</template>
	</entity-form>
</template>

<script>
import { EventBus } from '@/plugins/event-bus';
import { mapGetters } from 'vuex';
import { ConfigurationFactory } from '@/utils/configuration/ConfigurationFactory';
import { prepareAndExecuteGraphQLQuery } from '@/utils/graphql/GraphQLQueryGeneration';

import EntityForm from '@/components/commons/EntityForm';
import EntityReferenceFieldAutocomplete from '@/components/commons/EntityReferenceFieldAutocomplete';
import EntityValueRender from '@/components/commons/EntityValueRender';

export default {
	name: 'PromotionGroupFormComponent',
	components: {
		EntityValueRender,
		EntityForm,
		EntityReferenceFieldAutocomplete,
	},
	props: {
		actionOverride: {
			type: String,
			default: 'view',
		},
		inputEntity: {
			type: Object,
		},
		deleteForm: {
			type: Boolean,
			default: false,
		},
	},
	data: () => ({
		promotionsGroups: [],
		isAllowMultiLevelPromoGroupHierarchy: false,
	}),
	computed: {
		...mapGetters('applicationState', {
			getFeatureState: 'getFeatureState',
		}),
		...mapGetters('versioning', {
			getSelectedChangeRequestId: 'getSelectedChangeRequestId',
		}),
	},
	mounted() {
		this.isAllowMultiLevelPromoGroupHierarchy = this.getFeatureState(
			'isAllowMultiLevelPromoGroupHierarchy'
		);
		this.fetchPromotionGroups();
	},
	methods: {
		fetchPromotionGroups() {
			prepareAndExecuteGraphQLQuery(
				ConfigurationFactory.get('listPromotionGroups', 'ui')['query'],
				'temporal',
				null,
				'mergedChangeRequest',
				this.getSelectedChangeRequestId,
				true
			)
				.then((response) => {
					let promotionGroups = response.data;
					if (this.isAllowMultiLevelPromoGroupHierarchy) {
						promotionGroups = promotionGroups.filter((el) => !el.promotionToPromotionGroup?.length);
					} else {
						promotionGroups = promotionGroups.filter(
							(el) => !el['parentPromotionGroupId'] && !el.promotionToPromotionGroup?.length
						);
					}
					this.promotionsGroups = promotionGroups;
				})
				.catch((error) => {
					EventBus.$emit('global-error', error);
				});
		},
		entityCreated(entity) {
			this.$emit('entityCreated', entity);
		},
		entitySaved(entity) {
			this.$emit('entitySaved', entity);
		},
		actionDiscardCreateEditEntity() {
			this.$emit('actionDiscardCreateEditEntity');
		},
	},
};
</script>
