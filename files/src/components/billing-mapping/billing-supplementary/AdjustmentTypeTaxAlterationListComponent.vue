<template>
	<entity-list
		entity-name="Adjustment Type Tax Alteration"
		entity-short-name="Adjustment Type Tax Alteration"
		entity-type="immutable"
		permission-type="AdjustmentTypeTaxAlteration"
		:parent-entity-id="parentId"
		:parent-entity-change-request-id="changeRequestId"
		parent-entity-id-key="adjustmentTypeId"
		:card-wrapper="false"
		:table-no-padding="true"
	/>
</template>

<script>
import EntityList from '../../commons/EntityList';

export default {
	name: 'AdjustmentTypeTaxAlterationListComponent',
	components: {
		EntityList,
	},
	props: {
		parentId: {
			type: String,
			required: true,
		},
		changeRequestId: {
			type: String,
		},
	},
	data() {
		return {};
	},
};
</script>
