<template>
	<v-container fluid class="pt-0">
		<v-row>
			<v-col>
				<entity-list
					ref="list"
					entity-repository-name="repoProductOfferingCharacteristicValue"
					:entity-form-config-name="computedFormConfig"
					:entity-table-config-name="computedTableHeadersConfig"
					:parent-entity-id="productOfferingCharacteristic.id"
					:parent-entity-change-request-id="productOfferingCharacteristic.changeRequestId"
					parent-entity-id-key="productOfferingCharacteristicId"
					entity-type="immutable"
					:disable-router-link="true"
					entity-name="Characteristic Value"
					entity-short-name="Characteristic Value"
					:dialog-max-width="500"
					permission-type="ProductOfferingCharacteristicValue"
					allow-add-sub-entity-to-active-parent
					@refreshDataTableData="refreshStore"
					@entityListEntityDeleted="refreshStore"
				>
					<template v-slot:entity-form="{ formEntity, action, parentEntityId, parentEntityIdKey }">
						<entity-form
							:details-fields-name="computedFormConfig"
							entity-repository-name="repoProductOfferingCharacteristicValue"
							:input-entity="formEntity"
							:parent-entity-id="parentEntityId"
							:parent-entity-id-key="parentEntityIdKey"
							:action-override="action"
							:default-values="{ productOfferingCharacteristicId: parentEntityId }"
							permission-type="ProductOfferingCharacteristicValue"
							@entityCreated="entityCreated"
							@entitySaved="entitySaved"
							@actionDiscardCreateEditEntity="discard"
						>
							<template
								v-if="computedCharacteristicSaleType"
								v-slot:custom.tangibleProductSaleTypeId="{
									entity,
									label,
									disabled,
									readonly,
									dense,
									outlined,
									filled,
									rounded,
									backgroundColor,
									errors,
									setter,
									fieldBlur,
								}"
							>
								<entity-reference-field-autocomplete
									v-model="entity['tangibleProductSaleTypeId']"
									:items="getSaleType(entity)"
									:label="label"
									:disabled="disabled"
									:readonly="readonly"
									:error-messages="errors"
									:dense="dense"
									:outlined="outlined"
									:filled="filled"
									:rounded="rounded"
									:background-color="backgroundColor"
									@input="changeSaleType($event, entity, setter)"
									@handleEntityReferenceFieldLookup="lookupSaleTypes"
									@blur="fieldBlur($event)"
								/>
							</template>
						</entity-form>
					</template>
				</entity-list>
			</v-col>
		</v-row>
	</v-container>
</template>

<script>
import { mapGetters } from 'vuex';
import StoreReferenceList from '@/utils/mixins/StoreReferenceList';

import EntityForm from '../../commons/EntityForm';
import EntityList from '../../commons/EntityList';
import EntityReferenceFieldAutocomplete from '../../commons/EntityReferenceFieldAutocomplete';

export default {
	name: 'ProductOfferingCharacteristicValueListComponent',
	components: {
		EntityForm,
		EntityList,
		EntityReferenceFieldAutocomplete,
	},
	mixins: [StoreReferenceList],
	props: {
		productOfferingCharacteristic: Object,
	},
	computed: {
		...mapGetters('versioning', {
			getSelectedChangeRequest: 'getSelectedChangeRequest',
		}),
		computedCharacteristicSaleType() {
			return (
				this.productOfferingCharacteristic['businessType'] === this.enums.BUSINESS_TYPE.SALE_TYPE
			);
		},
		computedTableHeadersConfig() {
			if (this.computedCharacteristicSaleType)
				return 'headersProductOfferingCharacteristicValueSaleType';
			else return 'headersProductOfferingCharacteristicValue';
		},
		computedFormConfig() {
			if (this.computedCharacteristicSaleType)
				return 'formProductOfferingCharacteristicValueSaleType';
			else if (
				this.productOfferingCharacteristic['valueType'] === this.enums.VALUE_TYPE.DECIMAL ||
				this.productOfferingCharacteristic['businessType'] === this.enums.BUSINESS_TYPE.ALLOWANCE
			)
				return 'formProductOfferingCharacteristicNumericValue';
			else if (this.productOfferingCharacteristic['valueType'] === this.enums.VALUE_TYPE.NUMBER)
				return 'formProductOfferingCharacteristicNumericValueInteger';
			else return 'formProductOfferingCharacteristicValue';
		},
	},
	methods: {
		getSaleType(entity) {
			let ref = this.$refs.list;
			if (!ref || !ref.entityCollection) {
				return [];
			}
			let entitiesSaleTypes = ref.entityCollection.map(
				(entity) => entity.tangibleProductSaleTypeId
			);
			return this.getStoreReferenceList(
				'tangibleProductSaleTypes',
				this.getSelectedChangeRequest,
				entity,
				this.productOfferingCharacteristic.id,
				'productOfferingCharacteristicId'
			).filter((saleType) => !entitiesSaleTypes.includes(saleType.id));
		},
		changeSaleType(typeId, entity, setter) {
			setter({ value: 'tangibleProductSaleTypeId' }, typeId);
			if (!typeId) {
				setter({ value: 'name' }, null);
				setter({ value: 'displayName' }, null);
				return;
			}
			setter(
				{ value: 'name' },
				this.getSaleType(entity).find((saleType) => saleType.id === typeId).name
			);
			setter({ value: 'displayName' }, entity.name);
		},
		refreshStore() {
			this.$store.dispatch('catalog/refreshReferenceByType', 'ProductOfferingCharacteristic');
			this.$store.dispatch('catalog/refreshReferenceByType', 'ProductOfferingCharacteristicValue');
		},
		entityCreated(entity) {
			this.refreshStore();
			this.$refs.list.entityCreated(entity);
		},
		entitySaved() {
			this.refreshStore();
			this.$refs.list.entitySaved();
		},
		lookupSaleTypes() {
			this.$store.dispatch('catalog/refreshReferenceByType', 'TangibleProductSaleType');
		},
		discard() {
			this.$refs.list.discardEntityDetailsDialog();
		},
	},
};
</script>

<style scoped></style>
