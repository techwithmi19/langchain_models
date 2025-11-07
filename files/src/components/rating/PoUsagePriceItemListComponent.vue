<template>
	<entity-list
		v-if="poUsagePrice && poUsagePrice.id"
		ref="list"
		entity-name="Rating Plan Link"
		entity-short-name="Rating Plan Link"
		entity-repository-name="repoProductOfferingUsagePriceItem"
		entity-form-config-name="formProductOfferingUsagePriceItem"
		entity-table-config-name="headersProductOfferingUsagePriceItem"
		entity-list-config-name="listPoUsagePriceItem"
		permission-type="ProductOfferingUsagePriceItem"
		disable-router-link
		:parent-entity-id="poUsagePrice.id"
		:parent-entity-change-request-id="poUsagePrice.changeRequestId"
		parent-entity-id-key="productOfferingUsagePriceId"
		entity-type="immutable"
		create-button-name="Add"
		:table-no-padding="true"
		:card-wrapper="false"
		:restrict-removal-on-count="1"
		custom-creation-button
		create-dialog-title-localization-key="app.label.Add"
	>
		<template v-slot:entityCreationButton="{ buttonDisabled, allowed }">
			<v-btn color="primary" :disabled="buttonDisabled || !allowed" @click="createLinkEntityDialog">
				Add Rating Plan Link
			</v-btn>
		</template>
		<template v-slot:entity-form="{ formEntity, action, parentEntityId, parentEntityIdKey }">
			<entity-form
				details-fields-name="formProductOfferingUsagePriceItem"
				entity-repository-name="repoProductOfferingUsagePriceItem"
				permission-type="ProductOfferingUsagePriceItem"
				:input-entity="formEntity"
				:parent-entity-id="parentEntityId"
				:parent-entity-id-key="parentEntityIdKey"
				:action-override="action"
				@entityCreated="entityCreated"
				@entitySaved="entitySaved(formEntity)"
				@actionDiscardCreateEditEntity="discard"
			>
				<template
					v-slot:custom.externalRatingEventTypeId="{
						entity,
						label,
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
					<v-autocomplete
						:value="entity['externalRatingEventTypeId']"
						:label="label"
						:dense="dense"
						:filled="filled"
						:outlined="outlined"
						:rounded="rounded"
						:background-color="backgroundColor"
						:items="availableEventTypes"
						:error-messages="errors"
						item-value="id"
						item-text="name"
						clearable
						@input="setter({ value: 'externalRatingEventTypeId' }, $event)"
						@blur="fieldBlur"
					/>
				</template>
				<template
					v-slot:custom.externalRatingPlanId="{
						entity,
						label,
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
					<v-autocomplete
						:value="entity['externalRatingPlanId']"
						:label="label"
						:dense="dense"
						:filled="filled"
						:outlined="outlined"
						:rounded="rounded"
						:background-color="backgroundColor"
						:items="availableRatingPlans"
						:error-messages="errors"
						item-value="id"
						item-text="name"
						clearable
						@input="setter({ value: 'externalRatingPlanId' }, $event)"
						@blur="fieldBlur"
					/>
				</template>
			</entity-form>
		</template>
	</entity-list>
</template>

<script>
import EntityList from '../commons/EntityList';
import EntityForm from '../commons/EntityForm';
import { mapGetters } from 'vuex';
import { EventBus } from '@/plugins/event-bus';

export default {
	name: 'PoUsagePriceItemListComponent',
	components: {
		EntityList,
		EntityForm,
	},
	props: {
		poUsagePrice: {
			type: Object,
			required: true,
		},
		availableEventTypes: {
			type: Array,
			required: true,
		},
		availableRatingPlans: {
			type: Array,
			required: true,
		},
	},
	computed: {
		...mapGetters('versioning', {
			getChangeRequestById: 'getChangeRequestById',
		}),
	},
	methods: {
		entityCreated(entity) {
			this.$refs.list.entityCreated(entity);
		},
		entitySaved() {
			this.$refs.list.entitySaved();
		},
		discard() {
			this.$refs.list.discardEntityDetailsDialog();
		},
		allowNewLink() {
			if (!this.$refs.list) return true;
			return (
				this.poUsagePrice.version === 1 &&
				!this.getChangeRequestById(this.poUsagePrice.changeRequestId).branch.isActive
			);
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
	},
};
</script>

<style scoped></style>
