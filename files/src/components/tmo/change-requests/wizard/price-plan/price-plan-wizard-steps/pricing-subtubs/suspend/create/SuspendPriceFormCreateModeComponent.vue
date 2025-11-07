<template>
	<div>
		<tmo-price-type-wrapper
			:show-chip="false"
			:tab-restriction="TAB_RESTRICTION_SUSPEND"
			:show-delete-action="true"
			@delete="onDelete"
		/>
		<entity-form
			ref="entityForm"
			:details-fields-name="detailsFieldsName"
			:input-entity="inputEntity"
			:tab-restriction="TAB_RESTRICTION_SUSPEND"
			:action-override="actionOverride"
			:dynamic-hide-and-nullify-config="hideNullifyConfig"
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
import {
	PRICE_PLAN_CONFIGURATION_TYPE,
	PRICE_PLAN_TYPE,
} from '@/utils/mixins/enums/price/pricePlansEnum';
import { mapGetters } from 'vuex';
import { TAB_RESTRICTION_KEYS } from '@/utils/mixins/enums/permissions/permissionKeysEnum';

export default {
	name: 'SuspendPriceFormCreateModeComponent',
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
			payload: null,
			TAB_RESTRICTION_SUSPEND: TAB_RESTRICTION_KEYS.SUSPEND,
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
			this.$emit('delete');
			this.$store.dispatch('changeRequest/deletePricePlanType', {
				type: PRICE_PLAN_TYPE.SUSPEND,
				id: this.getPricePlanId,
			});
		},
	},
};
</script>

<style scoped></style>
