<template>
	<div>
		<div class="py-2">
			{{
				$t('app.label.RELATION_OVERRIDE_IN_CONTEXT_OF', {
					name: contextProductOffering.name,
				})
			}}
		</div>
		<div>
			<entity-form
				v-if="relationOverride"
				:key="renderingKey"
				ref="form"
				details-fields-name="formProdOfferingRelationOverride"
				:input-entity="relationOverride.id ? relationOverride : null"
				:action-override="computedAction"
				:default-values="computedDefaultValues ? computedDefaultValues : null"
				:default-values-locked="false"
				:permission-type="permissionType"
				:dynamic-hide-function="relationOverrideHideFunction"
				@actionDiscardCreateEditEntity="discard"
				@entityCreationDelegate="createOverride"
				@entitySavingDelegate="saveOverride"
			/>
			<div v-if="relationOverride.id" class="mt-5">
				{{ $t('app.label.RELATION_OVERRIDE_PROPERTIES') }}
				<product-offering-relation-override-property-list-component
					v-if="relationOverride.id"
					:input-entity="relationOverride"
					:card-wrapper="false"
					:default-values="computedDefaultProperties"
					local-refresh
					class="mt-2"
				/>
			</div>
		</div>
	</div>
</template>
<script>
import EntityForm from '../../commons/EntityForm';
import { RepositoryFactory } from '@/utils/repository/RepositoryFactory';
import { EventBus } from '@/plugins/event-bus';
import ProductOfferingRelationOverridePropertyListComponent from '@/components/product-offering/relation-override/ProductOfferingRelationOverridePropertyListComponent';
import { v4 as uuidv4 } from 'uuid';

export default {
	name: 'ProductOfferingOverrideRelationOverrideFormComponent',
	components: {
		ProductOfferingRelationOverridePropertyListComponent,
		EntityForm,
	},
	props: {
		contextProductOffering: {
			type: Object,
			required: true,
		},
		contextKey: {
			type: Object,
		},
		relationOverride: {
			type: Object,
		},
		permissionType: {
			type: String,
		},
	},
	data() {
		return {
			renderingKey: 0,
			relationOverrideHideFunction: function (field, action, entity, entityDelta) {
				if (action !== 'create') {
					if (field.value === 'overrideProperties[0].cardinalityMin') {
						return true;
					}
					if (field.value === 'overrideProperties[0].cardinalityMax') return true;
					if (field.value === 'overrideProperties[0].cardinalityDefault') return true;
					if (field.value === 'overrideProperties[0].defaultDisplayOrder') return true;
				}
				if (field.value === 'overrideProperties[0].effectiveStartDate') return true;
				return false;
			},
		};
	},
	computed: {
		computedDefaultProperties() {
			let tempDefaultValues = {};
			if (
				this.relationOverride['cardinalityMin'] !== undefined &&
				this.relationOverride['cardinalityMin'] !== null
			) {
				tempDefaultValues['cardinalityMin'] = this.relationOverride.cardinalityMin;
			}
			if (
				this.relationOverride['cardinalityMax'] !== undefined &&
				this.relationOverride['cardinalityMax'] !== null
			) {
				tempDefaultValues['cardinalityMax'] = this.relationOverride.cardinalityMax;
			}
			if (
				this.relationOverride['cardinalityDefault'] !== undefined &&
				this.relationOverride['cardinalityDefault'] !== null
			) {
				tempDefaultValues['cardinalityDefault'] = this.relationOverride.cardinalityDefault;
			}
			return tempDefaultValues;
		},
		computedDefaultValues() {
			if (this.relationOverride.id) {
				return null;
			} else {
				let tempDefaultValues = {};
				if (this.relationOverride.parentProductOfferingId) {
					tempDefaultValues['parentProductOfferingId'] =
						this.relationOverride.parentProductOfferingId;
					if (
						this.relationOverride.childProductOfferingId &&
						!this.relationOverride.childProductOfferingHierarchicalCategoryId
					) {
						tempDefaultValues['childProductOfferingId'] =
							this.relationOverride.childProductOfferingId;
					} else if (
						!this.relationOverride.childProductOfferingId &&
						this.relationOverride.childProductOfferingHierarchicalCategoryId
					) {
						tempDefaultValues['childProductOfferingHierarchicalCategoryId'] =
							this.relationOverride.childProductOfferingHierarchicalCategoryId;
					}
					if (
						this.relationOverride['cardinalityMin'] !== undefined &&
						this.relationOverride['cardinalityMin'] !== null
					) {
						tempDefaultValues['overrideProperties[0].cardinalityMin'] =
							this.relationOverride.cardinalityMin;
					}
					if (
						this.relationOverride['cardinalityMax'] !== undefined &&
						this.relationOverride['cardinalityMax'] !== null
					) {
						tempDefaultValues['overrideProperties[0].cardinalityMax'] =
							this.relationOverride.cardinalityMax;
					}
					if (
						this.relationOverride['cardinalityDefault'] !== undefined &&
						this.relationOverride['cardinalityDefault'] !== null
					) {
						tempDefaultValues['overrideProperties[0].cardinalityDefault'] =
							this.relationOverride.cardinalityDefault;
					}
				}
				return tempDefaultValues;
			}
		},
		computedAction() {
			if (this.relationOverride && this.relationOverride.id) {
				return 'edit';
			} else {
				return 'create';
			}
		},
	},
	watch: {
		relationOverride: {
			handler: function (newValue) {
				this.renderingKey = uuidv4();
				//	this.init();
			},
			deep: true,
		},
	},
	mounted() {
		this.init();
	},
	methods: {
		init() {
			this.$refs.form.editFieldConfiguration(
				'childProductOfferingId',
				'alwaysDisabled',
				true,
				false
			);
			this.$refs.form.editFieldConfiguration(
				'childProductOfferingHierarchicalCategoryId',
				'alwaysDisabled',
				true,
				false
			);
			this.$refs.form.editFieldConfiguration('overrideContextKeyId', 'hidden', true, false);
			this.$refs.form.editFieldConfiguration(
				'parentProductOfferingId',
				'alwaysDisabled',
				true,
				false
			);
		},
		createOverride(value) {
			if (value?.overrideProperties[0]) {
				let uuid = uuidv4();
				value.overrideProperties[0]['id'] = uuid;
			}
			if (value['overrideContextKeyId']) {
				this.createProductOfferingRelationOverride(value);
			} else {
				if (this.contextKey) {
					value['overrideContextKeyId'] = this.contextKey.id;
					this.createProductOfferingRelationOverride(value);
				} else {
					let tempContextKey = {
						name: `Context Key for ${this.contextProductOffering.name}`,
						productOfferingId: this.contextProductOffering.id,
					};
					RepositoryFactory.get('repoOverrideContextKey')
						.create(tempContextKey)
						.then((responseContextKey) => {
							EventBus.$emit(
								'global-info',
								`Context Key created for Product Offering ${this.contextProductOffering.name} with ID: [${responseContextKey.data.id}]`
							);
							this.$emit('contextKeyCreated', responseContextKey.data);
							value['overrideContextKeyId'] = responseContextKey.data.id;
							this.createProductOfferingRelationOverride(value);
						})
						.catch((error) => {
							EventBus.$emit('global-error', error);
						});
				}
			}
		},
		saveOverride(value) {
			RepositoryFactory.get('repoProdOfferingRelationOverride')
				.update(value.id, value, value['parentProductOfferingId'])
				.then((response) => {
					this.$emit('overrideSaved', response.data);
				})
				.catch((error) => {
					EventBus.$emit('global-error', error);
				});
		},
		createProductOfferingRelationOverride(value) {
			RepositoryFactory.get('repoProdOfferingRelationOverride')
				.create(value, value['parentProductOfferingId'])
				.then((response) => {
					this.$emit('overrideCreated', response.data);
				})
				.catch((error) => {
					EventBus.$emit('global-error', error);
				});
		},
		discard() {
			this.$emit('discard');
		},
	},
};
</script>
