<template>
	<entity-list
		ref="list"
		entity-name="Product Offering Characteristic Override"
		entity-short-name="Characteristic Override"
		entity-type-name="ProdOfferingCharInvolvementOverride"
		entity-type="temporal"
		:parent-entity-id="productOffering.id"
		:parent-entity="productOffering"
		:parent-entity-change-request-id="productOffering.changeRequestId"
		permission-type="ProdOfferingCharInvolvementOverride"
		parent-entity-id-key="productOfferingId"
		:card-wrapper="false"
		disable-router-link
		allow-add-sub-entity-to-active-parent
		temporal-entity-check-parent-lock-on-create
		:enable-draft-tabs="false"
		:enable-advanced-filters="false"
		@entitySaved="notifyChange"
		@entityDeleted="notifyChange"
	>
		<template v-slot:entity-form="{ formEntity, action, destroyForm }">
			<product-offering-characteristic-override-main-form-component
				v-if="!destroyForm"
				:input-entity="formEntity"
				:product-offering="productOffering"
				:action-override="action"
				:current-overrides="getCurrentValues()"
				@entityCreated="entityChanged"
				@entitySaved="entityChanged"
				@actionDiscardCreateEditEntity="discard"
			/>
		</template>
	</entity-list>
</template>

<script>
import EntityList from '../../commons/EntityList';
import ProductOfferingCharacteristicOverrideMainFormComponent from '@/components/product-offering/involvement-override/ProductOfferingCharacteristicOverrideMainFormComponent';

export default {
	name: 'ProductOfferingCharacteristicOverrideListComponent',
	components: { ProductOfferingCharacteristicOverrideMainFormComponent, EntityList },
	props: {
		productOffering: {
			type: Object,
			required: true,
		},
	},
	watch: {
		productOffering: {
			handler(value) {
				if (value) {
					this.fetchOverrides();
				}
			},
			deep: true,
		},
	},
	methods: {
		getCurrentValues() {
			return this.$refs.list?.entityCollection;
		},
		fetchOverrides() {
			this.$refs.list.fetch();
		},
		notifyChange() {
			this.$emit('product-offering-configuration-changed');
		},
		entityChanged() {
			this.fetchOverrides();
			this.notifyChange();
			this.discard();
		},
		discard() {
			this.$refs.list.discardEntityDetailsDialog();
		},
	},
};
</script>

<style scoped></style>
