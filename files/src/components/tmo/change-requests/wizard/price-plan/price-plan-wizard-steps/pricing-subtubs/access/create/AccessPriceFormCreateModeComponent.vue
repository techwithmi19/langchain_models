<template>
	<div>
		<tmo-price-type-wrapper :show-chip="false" :show-delete-action="true" @delete="onDelete" />
		<entity-form
			ref="entityForm"
			:details-fields-name="detailsFieldsName"
			:input-entity="inputEntity"
			:action-override="actionOverride"
			:dynamic-hide-and-nullify-config="hideNullifyConfig"
			:tab-restriction="TAB_RESTRICTION_ACCESS"
			disable-controls
			@entity-updated-delta="handleEntityDelta"
			@entity-updated="handleEntityUpdated"
		/>
	</div>
</template>

<script>
import EntityForm from '@/components/commons/EntityForm';
import TmoPriceTypeWrapper from '@/components/tmo/change-requests/wizard/price-plan/price-plan-wizard-steps/components/PriceTypeWrapper.vue';
import { cloneDeep, isEmpty } from 'lodash-es';
import { PRICE_PLAN_TYPE } from '@/utils/mixins/enums/price/pricePlansEnum';
import { TAB_RESTRICTION_KEYS } from '@/utils/mixins/enums/permissions/permissionKeysEnum';
import { mapGetters } from 'vuex';

export default {
	name: 'AccessPriceFormCreateModeComponent',
	components: {
		EntityForm,
		TmoPriceTypeWrapper,
	},
	props: {
		inputEntity: {
			type: Object,
		},
		detailsFieldsName: {
			type: String,
		},
	},
	data() {
		return {
			TAB_RESTRICTION_ACCESS: TAB_RESTRICTION_KEYS.ACCESS,
			payload: null,
		};
	},
	computed: {
		...mapGetters('pricing', ['getPricePlanId']),
		actionOverride() {
			return isEmpty(this.inputEntity) ? 'create' : 'edit';
		},
		hideNullifyConfig() {
			return {
				validFrom: (_) => false,
			};
		},
	},

	methods: {
		handleEntityDelta({ entityDelta, formFieldValue }) {
			if (
				entityDelta !== undefined &&
				this.inputEntity !== null &&
				entityDelta[formFieldValue] !== this.inputEntity[formFieldValue]
			) {
				if (
					this.inputEntity[formFieldValue] === undefined &&
					entityDelta[formFieldValue] === null
				) {
					return;
				}
				this.payload = cloneDeep(entityDelta);
			}
		},
		handleEntityUpdated(entity) {
			this.entity = entity;
		},
		handleResetEntities() {
			this.$refs.entityForm.handleResetEntityDelta();
			this.payload = null;
		},
		prepareEntityFormPayload() {
			const entityFormPayload = this.actionOverride === 'create' ? this.entity : this.payload;
			let result = {};

			if (isEmpty(entityFormPayload)) {
				return result;
			}
			if (!isEmpty(entityFormPayload)) {
				result = {
					...this.inputEntity,
					...entityFormPayload,
				};
			} else {
				result = {
					...this.inputEntity,
				};
			}

			return result;
		},
		onDelete() {
			this.entity = null;
			this.payload = null;
			this.$emit('delete');
			this.$store.dispatch('changeRequest/deletePricePlanType', {
				type: PRICE_PLAN_TYPE.ACCESS,
				id: this.getPricePlanId,
			});
		},
	},
};
</script>

<style scoped></style>
