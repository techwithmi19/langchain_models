<template>
	<v-container fluid class="pt-0">
		<v-row>
			<v-col>
				<entity-list
					:entity-form-config-name="computedFormConfig"
					entity-type="immutable"
					permission-type="ProductCharacteristicValue"
					:parent-entity-id="parentId"
					:parent-entity-change-request-id="changeRequestId"
					parent-entity-id-key="productCharSpecId"
					:disable-router-link="true"
					allow-add-sub-entity-to-active-parent
				>
				</entity-list>
			</v-col>
		</v-row>
	</v-container>
</template>

<script>
import StoreReferenceList from '@/utils/mixins/StoreReferenceList';
import EntityList from '../../commons/EntityList';

export default {
	name: 'ProductCharacteristicValueListComponent',
	components: {
		EntityList,
	},
	mixins: [StoreReferenceList],
	props: {
		parentId: {
			type: String,
			required: true,
		},
		changeRequestId: {
			type: String,
		},
		productCharacteristic: Object,
	},
	data() {
		return {};
	},
	computed: {
		computedFormConfig() {
			if (this.productCharacteristic['valueType'] === 'number')
				return 'formProductCharacteristicNumberValue';
			else if (this.productCharacteristic['valueType'] === 'dateTime')
				return 'formProductCharacteristicDateTimeValue';
			else if (this.productCharacteristic['valueType'] === 'boolean')
				return 'formProductCharacteristicBooleanValue';
			else return 'formProductCharacteristicValue';
		},
	},
};
</script>

<style scoped></style>
