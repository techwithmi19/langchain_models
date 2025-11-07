<template>
	<entity-form
		details-fields-name="formEntityTest"
		entity-repository-name="repoEntityTest"
		:action-override="action"
		actions-no-disable
		:input-entity="inputEntity"
		entity-id-key="entityId"
		permission-type="EntityTest"
		:draft-values="formDraftValues"
		@entity-updated="entityUpdated"
		@entityCreated="entityCreated"
		@entitySaved="entitySaved"
		@actionDiscardCreateEditEntity="discard"
	>
		<template
			v-slot:custom.entityId="{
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
				setter,
				fieldBlur,
				simpleGetter,
				formField,
			}"
		>
			<entity-reference-field-autocomplete
				:value="simpleGetter('entityId')"
				:items="getItems(entity.entityType)"
				:label="label"
				:disabled="disabled"
				:readonly="readonly"
				:error-messages="errors"
				:dense="dense"
				:outlined="outlined"
				:filled="filled"
				:rounded="rounded"
				:background-color="backgroundColor"
				:refresh-back-string="entity.entityType"
				@input="setter(formField, $event)"
				@blur="fieldBlur"
				@handleEntityReferenceFieldLookup="lookupItems"
			/>
		</template>
	</entity-form>
</template>
<script>
import { EventBus } from '@/plugins/event-bus';
import { RepositoryFactory } from '@/utils/repository/RepositoryFactory';

import EntityForm from '@/components/commons/EntityForm';
import EntityReferenceFieldAutocomplete from '@/components/commons/EntityReferenceFieldAutocomplete';

export default {
	name: 'EntityTestFormComponent',
	components: {
		EntityForm,
		EntityReferenceFieldAutocomplete,
	},
	props: {
		inputEntity: {
			type: Object,
		},
		action: {
			type: String,
		},
		draftData: {
			type: [Object, Array],
		},
	},
	data: () => ({
		promotions: [],
		softBundles: [],
		productOfferings: [],
		draftCollection: {},
		formDraftValues: null,
	}),
	created() {
		if (this.draftData) {
			this.initDraftData();
		}
	},
	mounted() {
		this.fetchItems();
	},
	methods: {
		getItems(type) {
			if (type === this.enums.ENTITY_TYPE.PRODUCT_OFFERING) {
				return this.productOfferings;
			} else if (type === this.enums.ENTITY_TYPE.PROMOTION) {
				return this.promotions;
			} else if (type === this.enums.ENTITY_TYPE.SOFT_BUNDLED_OFFERING) {
				return this.softBundles;
			}
			return [];
		},
		fetchItems() {
			this.fetchProductOfferings();
			this.fetchPromotions();
			this.fetchSoftBundles();
		},
		lookupItems(type) {
			if (type === this.enums.ENTITY_TYPE.PRODUCT_OFFERING) {
				return this.fetchProductOfferings();
			} else if (type === this.enums.ENTITY_TYPE.PROMOTION) {
				return this.fetchPromotions();
			} else if (type === this.enums.ENTITY_TYPE.SOFT_BUNDLED_OFFERING) {
				return this.fetchSoftBundles();
			}
		},
		fetchProductOfferings() {
			RepositoryFactory.get('repoProductOffering')
				.getReferenceList()
				.then((response) => {
					this.productOfferings = response.data;
				})
				.catch((error) => {
					EventBus.$emit('global-error', error);
				});
		},
		fetchPromotions() {
			RepositoryFactory.get('repoPromotion')
				.getReferenceList()
				.then((response) => {
					this.promotions = response.data;
				})
				.catch((error) => {
					EventBus.$emit('global-error', error);
				});
		},
		fetchSoftBundles() {
			RepositoryFactory.get('repoSoftBundledOffering')
				.getReferenceList()
				.then((response) => {
					this.softBundles = response.data;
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
		discard() {
			this.$emit('discard');
		},

		entityUpdated(entity) {
			this.$emit('update');
			this.draftCollection['0'] = entity;
			this.updateDraft();
		},
		updateDraft() {
			this.$emit('draftUpdated', this.draftCollection);
		},
		initDraftData() {
			if (this.draftData) {
				if (this.draftData['0']) {
					this.formDraftValues = this.draftData['0'];
				}
			}
		},
	},
};
</script>
