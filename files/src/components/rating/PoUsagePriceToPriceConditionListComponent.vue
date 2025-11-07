<template>
	<entity-list
		v-if="poUsagePrice.id"
		ref="list"
		entity-name="Price Policy Condition Link"
		entity-short-name="Price Policy Condition Link"
		entity-repository-name="repoProductOfferingUsagePriceToPolicyCondition"
		entity-form-config-name="formProductOfferingUsagePriceToPolicyCondition"
		entity-table-config-name="headersProductOfferingUsagePriceToPolicyCondition"
		entity-list-config-name="listPoUsagePriceToPriceCondition"
		permission-type="ProductOfferingUsagePriceToPolicyCondition"
		disable-router-link
		:parent-entity-id="poUsagePrice.id"
		:parent-entity-change-request-id="poUsagePrice.changeRequestId"
		parent-entity-id-key="productOfferingUsagePriceId"
		:parent-entity="poUsagePrice"
		create-button-name="Add"
		:table-no-padding="true"
		:card-wrapper="false"
		entity-type="immutable"
		create-dialog-title-localization-key="app.label.Add"
	>
		<template v-slot:entity-form="{ formEntity, action, parentEntityId, parentEntityIdKey }">
			<entity-form
				details-fields-name="formProductOfferingUsagePriceToPolicyCondition"
				entity-repository-name="repoProductOfferingUsagePriceToPolicyCondition"
				permission-type="ProductOfferingUsagePriceToPolicyCondition"
				:input-entity="formEntity"
				:parent-entity-id="parentEntityId"
				:parent-entity-id-key="parentEntityIdKey"
				:action-override="action"
				@entityCreated="entityCreated"
				@entitySaved="entitySaved"
				@actionDiscardCreateEditEntity="discard"
			>
				<template
					v-slot:custom.prodOfferingPriceConditionId="{
						entity,
						label,
						errors,
						disabled,
						readonly,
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
						v-model="entity['prodOfferingPriceConditionId']"
						:label="label"
						:items="computePriceConditions(entity)"
						:disabled="disabled"
						:readonly="readonly"
						:error-messages="errors"
						:dense="dense"
						:outlined="outlined"
						:filled="filled"
						:rounded="rounded"
						:background-color="backgroundColor"
						@handleEntityReferenceFieldLookup="lookupAvailableConditions"
						@input="setter({ value: 'prodOfferingPriceConditionId' }, $event)"
						@blur="fieldBlur($event)"
					/>
				</template>
			</entity-form>
		</template>
	</entity-list>
</template>

<script>
import EntityList from '../commons/EntityList';
import EntityForm from '../commons/EntityForm';
import { EventBus } from '../../plugins/event-bus';
import { mapGetters } from 'vuex';
import EntityReferenceFieldAutocomplete from '@/components/commons/EntityReferenceFieldAutocomplete';

export default {
	name: 'PoUsagePriceToPriceConditionListComponent',
	components: {
		EntityReferenceFieldAutocomplete,
		EntityList,
		EntityForm,
	},
	props: {
		poUsagePrice: {
			type: Object,
			required: true,
		},
		availablePricePolicyConditions: {
			type: Array,
			required: true,
		},
		hideTitle: Boolean,
	},
	computed: {
		...mapGetters('versioning', {
			getChangeRequestById: 'getChangeRequestById',
		}),
	},
	methods: {
		allowNewLink() {
			if (!this.$refs.list) return true;
			//Allow to add new proce policy condition only to not activated price
			return (
				this.poUsagePrice.version === 1 &&
				!this.getChangeRequestById(this.poUsagePrice.changeRequestId).branch.isActive
			);
		},
		computePriceConditions(entity) {
			let items = this.$refs.list.entityCollection;
			return this.availablePricePolicyConditions.filter(
				(el) =>
					!items.some(
						(item) =>
							item.prodOfferingPriceConditionId === el.id &&
							item.prodOfferingPriceConditionId !== entity.prodOfferingPriceConditionId
					)
			);
		},
		entityCreated(entity) {
			this.$refs.list.entityCreated(entity);
		},
		entitySaved() {
			this.$refs.list.entitySaved();
		},
		discard() {
			this.$refs.list.discardEntityDetailsDialog();
		},
		createLinkEntityDialog() {
			if (!this.allowNewLink()) {
				EventBus.$emit(
					'global-error',
					this.$t('app.notification.USAGE_PRICE_ALLOW_ADD_LINK_ONLY_TO_NOT_ACTIVATED_PRICE')
				);
			} else {
				this.$refs.list.createNewEntity();
			}
		},
		lookupAvailableConditions() {
			this.$emit('lookupAvailableConditions');
		},
	},
};
</script>

<style scoped></style>
