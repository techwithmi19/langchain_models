<template>
	<versioning-change-request-chips
		v-if="computedInvolvementOverride"
		:entity="computedInvolvementOverride"
		:change-request-id="computedInvolvementOverride.changeRequestId"
		display-change-request
		display-branch
	/>
	<versioning-change-request-chips
		v-else-if="computedRelationOverrideDetails"
		:entity="computedRelationOverrideDetails"
		:change-request-id="computedRelationOverrideDetails.changeRequestId"
		display-change-request
		display-branch
	/>
	<versioning-change-request-chips
		v-else
		:entity="entity"
		:change-request-id="entity.changeRequestId"
		display-change-request
		display-branch
	/>
</template>

<script>
import VersioningChangeRequestChips from '@/components/commons/VersioningChangeRequestChips';
export default {
	name: 'ProductOfferingStructureVersioningComponent',
	components: { VersioningChangeRequestChips },
	props: {
		entity: {
			type: Object,
		},
		involvementOverrides: {
			type: Array,
		},
		relationOverrides: {
			type: Array,
		},
		hCategoryOverrides: {
			type: Array,
		},
	},
	computed: {
		computedInvolvementOverride() {
			if (this.entity.type === 'ProdOfferingCharInvolvement') {
				return this.involvementOverrides.find(
					(el) => el['productOfferingCharacteristicInvolvementId'] === this.entity.id
				);
			} else if (this.entity.type === 'ProdOfferingCharInvolvementAvailableValue') {
				return this.involvementOverrides.find(
					(el) =>
						el['productOfferingCharacteristicInvolvementId'] ===
						this.entity?.originalEntity?.['prodOfferingCharInvolvementId']
				);
			} else {
				return null;
			}
		},
		computedRelationOverrideDetails() {
			if (this.entity?.type === 'ProductOffering') {
				return this.relationOverrides.find((el) => {
					return el?.originalEntity?.childProductOfferingId === this.entity?.id;
				})?.originalEntity;
			} else if (this.entity?.type === 'ProductOfferingHierarchicalCategory') {
				return this.relationOverrides.find((el) => {
					return el?.originalEntity?.childProductOfferingHierarchicalCategoryId === this.entity?.id;
				})?.originalEntity;
			} else if (this.entity?.type === 'ProductOfferingRelation') {
				if (this.entity?.originalEntity?.productOfferingRelationType === 'O2C') {
					return this.relationOverrides.find((el) => {
						return (
							el?.originalEntity?.childProductOfferingHierarchicalCategoryId ===
							this.entity?.originalEntity?.hierarchicalCategoryId
						);
					})?.originalEntity;
				}
				return null;
			} else {
				return null;
			}
		},
	},
};
</script>

<style scoped></style>
