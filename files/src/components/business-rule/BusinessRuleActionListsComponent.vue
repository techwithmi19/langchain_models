<template>
	<div :elevation="1" class="d-flex flex-column pa-2 v-card v-sheet theme--light elevation-1">
		<entity-list
			permission-type="BusinessPolicyAction"
			:card-wrapper="false"
			item-no-edit
			item-no-delete
			entity-type="immutable"
		>
			<template v-slot:customCreationHeader>
				<div class="d-flex">
					<entity-creation-button
						permission-type="BusinessPolicyAction"
						entity-type-name="BusinessPolicyAction"
						@create="createNewEntity"
					/>

					<!--					<entity-creation-button-->
					<!--						permission-type="BusinessPolicyAction"-->
					<!--						entity-type-name="BusinessPolicyAction"-->
					<!--					>-->
					<!--						<template v-slot:entityCreationButton="{ buttonDisabled, allowed }">-->
					<!--							<slot-->
					<!--								name="draftTabCreationButton"-->
					<!--								:buttonDisabled="buttonDisabled"-->
					<!--								:allowed="allowed"-->
					<!--							>-->
					<!--								<v-menu offset-y nudge-bottom="5">-->
					<!--									<template v-slot:activator="{ on }">-->
					<!--										<v-btn-->
					<!--											color="primary"-->
					<!--											class="ml-2 append-menu-button"-->
					<!--											:disabled="buttonDisabled || !allowed"-->
					<!--											v-on="on"-->
					<!--										>-->
					<!--											<v-icon>{{ globalIcons.joystick.down }}</v-icon>-->
					<!--										</v-btn>-->
					<!--									</template>-->
					<!--									<v-list>-->
					<!--										<v-list-item :disabled="buttonDisabled || !allowed" @click="createInNewSubTab">-->
					<!--											<v-list-item-title>-->
					<!--												{{ $t('app.label.CREATE_IN_NEW_SUB_TAB') }}-->
					<!--											</v-list-item-title>-->
					<!--										</v-list-item>-->
					<!--									</v-list>-->
					<!--								</v-menu>-->
					<!--							</slot>-->
					<!--						</template>-->
					<!--					</entity-creation-button>-->
				</div>
			</template>
			<template v-slot:customTableCol="{ entity, customHeader }">
				<template v-if="customHeader.value === 'actionMessageName'">
					<span class="d-flex flex-column">
						<entity-router-link :entity="entity['actionMessage']" />
					</span>
				</template>
				<template v-else-if="customHeader.value === 'action'">
					<span v-if="isCustomOrNotPredefinedActionType(entity)">
						<span v-if="isMaxLengthNotExceeded(entity['customAction'])">
							{{ entity['customAction'] }}
						</span>
						<span v-else>
							<entity-truncated-field :field-text="entity['customAction']" />
						</span>
					</span>
					<span v-if="isRequireAction(entity)">
						<entity-value-render
							:entity="entity"
							:definition="resolveActionParamDefinition(entity)"
							fetch-reference
						/>
						<span>
							{{ `(${resolveActionParamDefinition(entity).text})` }}
						</span>
					</span>
					<span
						v-if="isSetCharacteristicValueAction(entity)"
						class="d-flex"
						style="white-space: nowrap"
					>
						<!--            show characteristic-->
						<entity-value-render
							:entity="entity"
							:definition="resolveActionParamDefinition(entity)"
							fetch-reference
						/>
						->
						<entity-value-render
							:entity="entity"
							:definition="resolveCharacteristicValueDefinition(entity)"
							fetch-reference
						/>
					</span>
				</template>
				<template
					v-else-if="
						customHeader.value === 'characteristicValueText' && entity['characteristicValueText']
					"
				>
					<span>
						<entity-value-render
							:entity="entity"
							:definition="resolveCharacteristicValueDefinition(entity)"
							fetch-reference
						/>
					</span>
				</template>
			</template>
			<template v-slot:entityManagementActionsPrepend="{ entity }">
				<entity-management-actions
					permission-type="BusinessPolicyAction"
					:entity="entity"
					@editManagedEntity="initEditingOfEntity(entity)"
					@deleteManagedEntity="initRemovalOfEntity(entity)"
				/>
			</template>
		</entity-list>

		<entity-dialog
			v-model="dialog"
			:width="800"
			entity-type="BusinessPolicyAction"
			action="new"
			content-class="px-4 pt-1 pb-3"
			@close="dialog = false"
		>
			<template v-slot:default="{ requestClosureConfirmation }">
				<business-rule-action-management-component
					v-if="dialog"
					@entityCreated="entityCreated"
					@discard="dialog = false"
					@update="requestClosureConfirmation(true)"
				/>
			</template>
		</entity-dialog>

		<entity-dialog
			v-if="editEntity"
			v-model="dialogEdit"
			:width="800"
			entity-type="BusinessPolicyAction"
			action="edit"
			@close="cancelEdit"
		>
			<template v-slot:default="{ requestClosureConfirmation }">
				<business-rule-action-management-component
					v-if="dialogEdit"
					:input-entity="editEntity"
					action-override="edit"
					@entitySaved="entitySaved"
					@discard="cancelEdit"
					@update="requestClosureConfirmation(true)"
				/>
			</template>
		</entity-dialog>

		<entity-delete
			:entity-delete-dialog="entityDeleteDialog"
			:entity="tempDeleteEntity"
			entity-short-name="Action"
			entity-repository-name="repoBusinessPolicyAction"
			:card-wrapper="false"
			:show-title="false"
			@disapprove-deletion="discardRemovalOfEntity"
			@entityDeleted="entityDeleted"
		/>
	</div>
</template>

<script>
import { EventBus } from '@/plugins/event-bus';
import { mapGetters } from 'vuex';
import GlobalTabsMixin from '@/layout/mixin/GlobalTabsMixin';
import { EntityRouteResolver } from '@/utils/TypeRouteList';

import EntityDelete from '../commons/EntityDelete';
import EntityDialog from '@/components/commons/EntityDialog';
import EntityRouterLink from '@/components/commons/EntityRouterLink';
import EntityCreationButton from '@/components/commons/EntityCreationButton';
import EntityTruncatedField from '@/components/commons/EntityTruncatedField';
import EntityList from '@/components/commons/EntityList';
import EntityManagementActions from '@/components/commons/EntityManagementActions';
import EntityValueRender from '@/components/commons/EntityValueRender';
import BusinessRuleActionManagementComponent from '@/components/business-rule/business-policy-action/BusinessRuleActionManagementComponent';

export default {
	name: 'BusinessRuleActionsListComponent',
	components: {
		BusinessRuleActionManagementComponent,
		EntityValueRender,
		EntityManagementActions,
		EntityList,
		EntityDelete,
		EntityDialog,
		EntityRouterLink,
		EntityCreationButton,
		EntityTruncatedField,
	},
	mixins: [GlobalTabsMixin],
	data: () => ({
		search: null,
		loading: false,
		entities: [],
		dialog: false,
		dialogEdit: false,
		editEntity: null,
		messageDialog: false,
		actionOverride: 'create',
		tempDeleteEntity: null,
		entityDeleteDialog: false,
	}),
	computed: {
		...mapGetters('catalog', {
			getFetchMode: 'getFetchMode',
			getFetchModeId: 'getFetchModeId',
			getStoreReferenceValue: 'getStoreReferenceValue',
		}),
		...mapGetters('applicationState', {
			getTextMaxLength: 'getTextMaxLength',
		}),
		computedActionTypeValues() {
			return Object.values(this.enums.ACTION_TYPE);
		},
	},
	activated() {
		this.dialog = false;
		this.dialogEdit = false;
		this.entityDeleteDialog = false;
	},
	methods: {
		isCustomOrNotPredefinedActionType(entity) {
			return (
				entity.policyActionType === this.computedActionTypeValues.CUSTOM ||
				this.computedActionTypeValues.every((el) => el !== entity.policyActionType)
			);
		},
		isMaxLengthNotExceeded(value) {
			return value?.length <= this.getTextMaxLength;
		},
		isRequireAction(entity) {
			let type = entity.policyActionType;
			return (
				type === this.enums.ACTION_TYPE.REQUIRES_RULE ||
				type === this.enums.ACTION_TYPE.AUTO_APPLIED_REQUIRES_RULE ||
				type === this.enums.ACTION_TYPE.AUTO_APPLIED_REQUIRES_RULE_WITH_REMOVE ||
				type === this.enums.ACTION_TYPE.AUTO_APPLIED_REQUIRES_RULE_WITH_MANUAL_REMOVE ||
				type === this.enums.ACTION_TYPE.REQUIRES_CHARACTERISTIC_RULE
			);
		},
		isSetCharacteristicValueAction(entity) {
			return entity.policyActionType === this.enums.ACTION_TYPE.SET_CHARACTERISTIC_VALUE;
		},
		resolveActionParamDefinition(entity) {
			let def = {
				type: 'text',
				link: true,
			};

			if (entity['technicalCategoryId']) {
				def['value'] = 'technicalCategoryId';
				def['type'] = 'reference';
				def['referenceRepositoryName'] = 'repoProductOfferingTechnicalCategory';
				def['referenceType'] = 'ProductOfferingTechnicalCategory';
			} else if (entity['characteristicId']) {
				def['value'] = 'characteristicId';
				def['type'] = 'storeReference';
				def['storeReferenceName'] = 'productOfferingCharacteristics';
				def['referenceType'] = 'ProductOfferingCharacteristic';
			} else if (entity['productCatalogId']) {
				def['value'] = 'productCatalogId';
				def['type'] = 'reference';
				def['referenceRepositoryName'] = 'repoProductCatalog';
				def['referenceType'] = 'ProductCatalog';
			} else if (entity['hierarchicalCategoryId']) {
				def['value'] = 'hierarchicalCategoryId';
				def['type'] = 'reference';
				def['referenceRepositoryName'] = 'repoProductOfferingHierarchicalCategory';
				def['referenceType'] = 'ProductOfferingHierarchicalCategory';
			} else if (entity['productOfferingIds']) {
				def['value'] = 'productOfferingIds';
				def['type'] = 'reference';
				def['referenceRepositoryName'] = 'repoProductOffering';
				def['referenceType'] = 'ProductOffering';
				def['multiple'] = true;
			}

			def['text'] = this.$t(`app.dynamic.types.short.${def.referenceType}`);

			return def;
		},
		resolveCharacteristicValueDefinition(entity) {
			let isList = entity['characteristicValueId'];
			let def;
			if (isList) {
				def = {
					value: 'characteristicValueId',
					text: 'Characteristic Value',
					type: 'storeReference',
					storeReferenceName: 'productOfferingCharacteristicValues',
					referenceType: 'ProductOfferingCharacteristicValue',
					link: true,
				};
			} else {
				def = {
					value: 'characteristicValueText',
				};
				if (entity['characteristicValueText']) {
					let char = this.getStoreReferenceValue(
						'ProductOfferingCharacteristic',
						entity['characteristicId']
					);
					switch (char.valueType?.toLowerCase()) {
						case 'boolean':
							def['type'] = 'bool';
							break;
						case 'decimal':
							def['type'] = 'number';
							break;
						default:
							def['type'] = char.valueType?.toLowerCase();
					}
				}
				def['text'] = this.$t(`app.dynamic.types.short.${def.referenceType}`);
			}
			return def;
		},
		createNewEntity() {
			this.actionOverride = 'create';
			this.dialog = true;
		},
		initEditingOfEntity(entity) {
			this.editEntity = Object.assign({}, entity);
			this.cleanTempEntity();
			this.dialogEdit = true;
		},
		initRemovalOfEntity(value) {
			this.tempDeleteEntity = Object.assign({}, value);
			this.entityDeleteDialog = true;
		},
		discardRemovalOfEntity() {
			this.entityDeleteDialog = false;
			this.tempDeleteEntity = null;
		},
		entityDeleted() {
			this.entityDeleteDialog = false;
			this.tempDeleteEntity = null;
			this.fetch();
		},
		entityCreated(entity) {
			if (entity && EntityRouteResolver.hasOwnComponentRoute(entity)) {
				this.handleEntityCreateForGlobalTabs(entity);
			}
			this.fetch();
			this.dialog = false;
		},
		entitySaved() {
			this.fetch();
			this.cancelEdit();
		},
		cancelEdit() {
			this.dialogEdit = false;
			this.editEntity = null;
		},
		actionMessageCreated(entity) {
			this.messageDialog = false;
			this.$refs.editForm.setActionMessage(entity);
		},
		createActionMessage() {
			this.messageDialog = true;
		},
		cleanTempEntity() {
			if (this.editEntity['__typename']) {
				delete this.editEntity['__typename'];
			}
			if (this.editEntity.value && this.editEntity.value['__typename']) {
				delete this.editEntity.value['__typename'];
			}
		},
		fetch() {
			EventBus.$emit('refreshEntityList', 'BusinessPolicyAction');
		},
	},
};
</script>

<style scoped></style>
