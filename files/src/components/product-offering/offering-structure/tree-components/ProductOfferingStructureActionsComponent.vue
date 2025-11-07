<template>
	<div>
		<template
			v-if="
				entity.id !== rootProductOffering.id &&
				rootProductOffering.productOfferingTemplate['isSaleableStandAlone']
			"
		>
			<template
				v-if="
					entity.type === 'ProductOffering' || entity.type === 'ProductOfferingHierarchicalCategory'
				"
			>
				<div class="d-flex flex-row align-center justify-end">
					<v-menu offset-y>
						<template v-slot:activator="{ on }">
							<v-btn icon class="mr-2" v-on="on">
								<v-icon size="20">{{ globalIcons.actions.editSquare }}</v-icon>
							</v-btn>
						</template>
						<v-list>
							<template>
								<v-subheader>
									<template v-if="computedOverrideDetails">
										{{ $t('app.dynamic.types.short.ProdOfferingRelationOverride') }}
									</template>
									<template v-else>
										{{ $t('app.label.CHILD_PRODUCT_OFFERING') }}
									</template>
								</v-subheader>
								<entity-management-actions
									v-if="computedOverrideDetails"
									:entity="computedOverrideDetails"
									:permission-type="computedOverrideDetails.type"
									show-extended-params
									list-items
									@editManagedEntity="$emit('editManagedEntity', $event)"
									@deleteManagedEntity="$emit('deleteManagedEntity', $event)"
									@localizeManagedEntity="$emit('localizeManagedEntity', $event)"
									@openExtendedParams="$emit('openExtendedParams', $event)"
								/>

								<entity-creation-button
									v-else
									list
									:label="$t('app.label.OVERRIDE_RELATION_ACTION')"
									:icon="globalIcons.productOfferingRelation.field"
									color=""
									allow-add-sub-entity-to-active-parent
									:parent-entity="rootProductOffering"
									permission-type="ProdOfferingRelationOverride"
									@click="$emit('overrideProdOfferingRelation', entity['originalEntity'])"
								/>
							</template>

							<template v-if="entity.type === 'ProductOfferingHierarchicalCategory'">
								<v-subheader>
									<template v-if="computedHierarchicalCategoryOverrideDetails">
										{{ $t('app.dynamic.types.short.ProductOfferingHierarchicalCategoryOverride') }}
									</template>
									<template v-else>
										{{ $t('app.label.CHILD_HIERARCHICAL_CATEGORY') }}
									</template>
								</v-subheader>
								<entity-management-actions
									v-if="computedHierarchicalCategoryOverrideDetails"
									:entity="computedHierarchicalCategoryOverrideDetails"
									:permission-type="computedHierarchicalCategoryOverrideDetails.type"
									show-extended-params
									list-items
									@editManagedEntity="$emit('editManagedEntity', $event)"
									@deleteManagedEntity="$emit('deleteManagedEntity', $event)"
									@localizeManagedEntity="$emit('localizeManagedEntity', $event)"
									@openExtendedParams="$emit('openExtendedParams', $event)"
								/>

								<entity-creation-button
									v-else
									list
									:label="$t('app.label.OVERRIDE_HIERARCHICAL_CATEGORY_ACTION')"
									:icon="globalIcons.productOfferingHierarchicalCategory.node"
									color=""
									allow-add-sub-entity-to-active-parent
									:parent-entity="rootProductOffering"
									permission-type="ProductOfferingHierarchicalCategoryOverride"
									@click="$emit('overrideHierarchicalCategory', entity['originalEntity'])"
								/>
							</template>
						</v-list>
					</v-menu>
				</div>
			</template>
		</template>

		<template
			v-if="
				entity.id !== rootProductOffering.id &&
				entity.type === 'ProdOfferingCharInvolvement' &&
				level === 1
			"
		>
			<entity-management-actions
				v-if="computedInvolvementOverride"
				:entity="computedInvolvementOverride"
				:permission-type="computedInvolvementOverride.type"
				show-extended-params
				@editManagedEntity="$emit('editManagedEntity', $event)"
				@deleteManagedEntity="$emit('deleteManagedEntity', $event)"
				@localizeManagedEntity="$emit('localizeManagedEntity', $event)"
				@openExtendedParams="$emit('openExtendedParams', $event)"
			/>

			<entity-creation-button
				v-else
				:icon="globalIcons.actions.editSquare"
				icon-size="20"
				icon-only
				color=""
				allow-add-sub-entity-to-active-parent
				:parent-entity="rootProductOffering"
				permission-type="ProdOfferingCharInvolvementOverride"
				content-class="mr-2"
				@click="$emit('overrideProdOfferingCharInvolvement', entity['originalEntity'])"
			/>
		</template>
	</div>
</template>

<script>
import EntitySecureButton from '@/components/commons/security/access-control/EntitySecureButton';
import EntityManagementActions from '@/components/commons/EntityManagementActions';
import EntityCreationButton from '@/components/commons/EntityCreationButton';

export default {
	name: 'ProductOfferingStructureActionsComponent',
	components: { EntityCreationButton, EntityManagementActions },
	props: {
		rootProductOffering: {
			type: Object,
		},
		entity: {
			type: Object,
		},
		relationOverrides: {
			type: Array,
		},
		involvementOverrides: {
			type: Array,
		},
		hCategoryOverrides: {
			type: Array,
		},
		level: {
			type: Number,
		},
		node: {
			type: Object,
		},
	},
	computed: {
		computedOverrideDetails() {
			if (this.entity?.type === 'ProductOffering') {
				return this.relationOverrides.find((el) => {
					return el?.originalEntity?.childProductOfferingId === this.entity?.id;
				})?.originalEntity;
			} else if (this.entity?.type === 'ProductOfferingHierarchicalCategory') {
				return this.relationOverrides.find((el) => {
					return el?.originalEntity?.childProductOfferingHierarchicalCategoryId === this.entity?.id;
				})?.originalEntity;
			} else {
				return null;
			}
		},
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
		computedHierarchicalCategoryOverrideDetails() {
			if (this.entity.type === 'ProductOfferingHierarchicalCategory') {
				return this.hCategoryOverrides.find((el) => {
					return el?.originalEntity?.hierarchicalCategoryId === this.entity?.id;
				})?.originalEntity;
			} else return null;
		},
	},
};
</script>

<style scoped></style>
