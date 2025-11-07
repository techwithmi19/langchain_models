<template>
	<entity-item-list
		ref="list"
		style="width: 100%"
		entity-repository-name="repoProductOfferingCharacteristicInvolvementToRatingEventType"
		entity-form-config-name="formProductOfferingCharacteristicInvolvementToRatingEventType"
		:entity-name="$t('app.label.EVENT_TYPE')"
		no-edit
		:entity-change-request-id="characteristicInvolvement.changeRequestId"
		:parent-entity="characteristicInvolvement"
		parent-entity-id-key="productOfferingCharacteristicInvolvementId"
		permission-type="ProductOfferingCharacteristicInvolvementToRatingEventType"
	>
		<template v-slot:itemTitle="{ item }">
			<span>{{ resolveName(item) }} </span>
		</template>
		<template v-slot:entity-form="{ action, permissionType, parentEntityId, parentEntityIdKey }">
			<entity-form
				ref="form"
				details-fields-name="formProductOfferingCharacteristicInvolvementToRatingEventType"
				entity-repository-name="repoProductOfferingCharacteristicInvolvementToRatingEventType"
				:parent-entity-id-key="parentEntityIdKey"
				:parent-entity-id="parentEntityId"
				:action-override="action"
				:permission-type="permissionType"
				@entityCreated="eventTypeCreated"
				@actionDiscardCreateEditEntity="actionDiscardCreateEditEntity"
			>
				<template
					v-slot:custom.externalRatingEventTypeId="{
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
					}"
				>
					<entity-reference-field-autocomplete
						:value="entity.externalRatingEventTypeId"
						:items="computedExternalRatingEventTypesForCreate"
						:label="label"
						:error-messages="errors"
						:disabled="disabled"
						:readonly="readonly"
						:dense="dense"
						:outlined="outlined"
						:filled="filled"
						:rounded="rounded"
						:background-color="backgroundColor"
						@handleEntityReferenceFieldLookup="refreshEventTypes"
						@input="setter({ value: 'externalRatingEventTypeId' }, $event)"
						@blur="fieldBlur"
					/>
				</template>
			</entity-form>
		</template>
	</entity-item-list>
</template>
<script>
import { mapGetters } from 'vuex';
import StoreReferenceList from '@/utils/mixins/StoreReferenceList';

import EntityForm from '@/components/commons/EntityForm';
import EntityItemList from '@/components/commons/EntityItemList';
import EntityReferenceFieldAutocomplete from '@/components/commons/EntityReferenceFieldAutocomplete';

export default {
	name: 'ExternalEventItemList',
	components: {
		EntityForm,
		EntityItemList,
		EntityReferenceFieldAutocomplete,
	},
	mixins: [StoreReferenceList],
	props: {
		characteristicInvolvement: {
			type: Object,
			required: true,
		},
	},
	computed: {
		...mapGetters('versioning', {
			getSelectedChangeRequest: 'getSelectedChangeRequest',
		}),
		...mapGetters('catalog', {
			getStoreReferenceValue: 'getStoreReferenceValue',
		}),
		computedExternalRatingEventTypes() {
			return this.getStoreReferenceList('externalRatingEventTypes', this.getSelectedChangeRequest);
		},
		computedExternalRatingEventTypesForCreate() {
			let items = this.$refs.list?.entityItems;
			if (!items) {
				return [];
			}
			return this.computedExternalRatingEventTypes.filter(
				(el) => !items.some((item) => item.externalRatingEventTypeId === el.id)
			);
		},
	},
	methods: {
		resolveName(item) {
			return this.getStoreReferenceValue(
				'ExternalRatingEventType',
				item['externalRatingEventTypeId']
			)['name'];
		},
		eventTypeCreated() {
			this.$refs.list.handleItemAdded();
		},
		actionDiscardCreateEditEntity() {
			this.$refs.list.discardAddModifyItem();
		},
		refreshEventTypes() {
			this.$store.dispatch('catalog/refreshReferenceByType', 'ExternalRatingEventType');
		},
	},
};
</script>

<style scoped></style>
