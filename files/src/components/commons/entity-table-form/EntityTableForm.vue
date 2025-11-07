<template>
	<div class="entity-table-form">
		<validation-observer>
			<entity-data-table
				:entity-headers-name="entityHeadersName"
				:entities="tableEntities"
				:show-header="false"
				:hide-column-headers="hideColumnHeaders"
				:auto-inject-actions="autoInjectActions"
				:show-select="showSelect"
				:selected-items="selectedItems"
				:loading="loading"
				:hide-pagination="hidePagination"
				:tab-restriction="tabRestriction"
				disable-search
				hide-refresh-button
				hide-column-filtering
				disable-internal-search
				item-no-edit
				item-no-delete
				hide-entity-data-table-search
				no-padding
				:custom-disable-rules="customDisableRules"
				:show-data-table-select-item-tooltip="false"
				:layout-fixed="false"
				@entityDataTableRowSelected="handleEntityDataTableRowSelected"
			>
				<template v-slot:entityManagementActionsPrepend="{ entity, index }">
					<entity-secure-button
						v-if="!hideDeleteBtn(entity, index, indexArrayform) && mode !== 'view' && !disabled"
						:disabled="!isUserAllowedToClickDeleteButton"
						small
						hide-tooltip
						content-class="delete-button"
						:icon-size="'16'"
						:icon="globalIcons.actions.delete"
						@click="removeRowEntity(entity, index)"
					></entity-secure-button>
				</template>

				<template
					v-for="cell in tableConfiguration"
					v-slot:[`custom.${cell.id}`]="{ entity, index }"
				>
					<div :key="cell.id + 'div'" :class="!!formFieldData ? 'flex-line' : ''">
						<div v-if="cell.inputType === 'custom'" :key="cell.id" class="entity-table-cell">
							<slot :name="`custom.${cell.id}`" :entity="entity" :index="index"></slot>
						</div>
						<entity-table-form-cell
							v-else
							:ref="cell.id"
							:key="cell.id"
							:cell-data="cell"
							:entity="entity"
							:entity-name="cell.name"
							:input-prefix="cell.prefix"
							:input-suffix="cell.suffix"
							:entity-id="cell.id"
							:input-type="cell.inputType"
							:readonly="mode === 'view' || cell.readonly"
							:disabled="
								disabled ||
								isTableCellDisabled(cell, entity, index) ||
								!isUserAllowedToChangeTableFormCell(tableFormPermissionKey, cell.id)
							"
							:store-reference-name="cell.storeReferenceName"
							:prefix-store-getter="cell.prefixStoreGetter"
							:suffix-store-getter="cell.suffixStoreGetter"
							:vee="isTableCellDisabled(cell, entity, index) ? '' : cell.vee"
							:item-value="cell.itemValue"
							:custom-items-list="computedCustomItemsList(entity, cell.id)"
							:reference-repository-name="cell.referenceRepositoryName"
							:reference-query-filter="getFilter(cell.id)"
							:custom-error="getCustomError(cell, entity, index)"
							filled
							@value-changed="cellValueChange($event, index)"
						></entity-table-form-cell>
						<entity-form-field-hint
							v-if="!!formFieldData"
							:form-field="formFieldData[cell.id]"
							:key="cell.id + 'hint'"
							:style="'margin-bottom: 26px'"
						></entity-form-field-hint>
					</div>
				</template>
			</entity-data-table>
		</validation-observer>

		<v-btn
			v-if="mode !== 'view'"
			class="entity-table-form tmo-typography-13px-medium mt-2 d-block mx-auto"
			text
			color="primary"
			:disabled="disabled || disableAddButton || !isUserAllowedToClickAddButton"
			@click="handleEntityDataTableRowAdded"
		>
			<v-icon>mdi-plus</v-icon>
			{{ buttonLabel }}
		</v-btn>
	</div>
</template>

<script>
import EntityDataTable from '@/components/commons/EntityDataTable';
import EntitySecureButton from '@/components/commons/security/access-control/EntitySecureButton';
import EntityTableFormCell from '@/components/commons/entity-table-form/EntityTableFormCell';
import EntityFormFieldHint from '@/components/commons/EntityFormFieldHint';
import { ConfigurationFactory } from '@/utils/configuration/ConfigurationFactory';
import { cloneDeep, get } from 'lodash-es';
import { ValidationObserver } from 'vee-validate';
import { mapGetters } from 'vuex';

export default {
	name: 'EntityTableForm',
	components: {
		EntitySecureButton,
		EntityFormFieldHint,
		EntityDataTable,
		EntityTableFormCell,
		ValidationObserver,
	},
	props: {
		entityHeadersName: {
			type: String,
			required: true,
		},
		entities: {
			type: Array,
			required: true,
		},
		showSelect: {
			type: Boolean,
		},
		autoInjectActions: {
			type: Boolean,
			default: true,
		},
		hidePagination: {
			type: Boolean,
			default: true,
		},
		indexArrayform: {
			type: String,
		},
		tabRestriction: {
			type: String,
		},
		hideDescription: {
			type: Boolean,
		},
		hideDeleteBtn: {
			type: Function,
			default: () => false,
		},
		loading: {
			type: Boolean,
		},
		customDisableRules: {
			type: Object,
		},
		buttonLabel: {
			type: String,
		},
		permissionType: {
			type: String,
		},
		buttonDisable: {
			type: Boolean,
		},
		dynamicDisabledConfig: {
			type: Object,
		},
		dynamicDisableAndNullifyConfig: {
			type: Object,
		},
		referenceQueryFilters: {
			type: Object,
		},
		customItemsList: {
			type: Object,
		},
		customRowAdded: {
			type: Boolean,
			default: false,
		},
		mode: {
			type: String,
			default: 'edit',
		},
		disabled: {
			type: Boolean,
			default: false,
		},
		customValidation: {
			type: Function,
		},
		tableFormPermissionKey: {
			type: String,
		},
		addButtonPermissionKey: {
			type: String,
		},
		deleteButtonPermissionKey: {
			type: String,
		},
		formFieldData: {
			type: Object,
		},
		hideColumnHeaders: {
			type: Boolean,
		},
		disabledAdd: {
			type: Boolean,
			default: false,
		},
	},
	data() {
		return {
			tableConfiguration: null,
			tableEntities: [{}],
			updatedObject: {},
			selectedItems: [],
		};
	},
	computed: {
		...mapGetters('versioning', ['getSelectedChangeRequestId']),
		...mapGetters('permission', ['isUserAllowedToChangeField']),
		...mapGetters('permission', ['isUserAllowedToClickButton']),
		computedButtonDisabled() {
			return (
				!this.getSelectedChangeRequestId ||
				this.buttonDisable ||
				this.tableEntities.some((item) => !item.id)
			);
		},
		computedUpdatedObject() {
			return ({ id }) => this.updatedObject[id];
		},
		selectedItemsLength() {
			return this.selectedItems.length;
		},
		selectedChipsText() {
			return this.$t('rating_catalog.label.ItemsSelect', {
				count: this.selectedItemsLength,
			});
		},
		disableAddButton() {
			if (this.disabledAdd) return true;
			if (this.customRowAdded) {
				if (this.tableEntities.length === 10) {
					return true;
				}
				return this.tableEntities.filter((el) => el.to === undefined || el.to === null).length >= 1;
			} else {
				return false;
			}
		},
		isUserAllowedToClickAddButton() {
			if (this.addButtonPermissionKey) {
				return this.isUserAllowedToClickButton(this.addButtonPermissionKey);
			}
			return this.$can(this.action, this.permissionType);
		},
		isUserAllowedToClickDeleteButton() {
			if (this.disabledAdd) return false;
			if (this.deleteButtonPermissionKey) {
				return this.isUserAllowedToClickButton(
					this.deleteButtonPermissionKey,
					null,
					this.tabRestriction
				);
			}
			return this.$can(this.action, this.permissionType);
		},
	},
	watch: {
		entities: {
			handler(newValue) {
				this.tableEntities = newValue.length ? cloneDeep(newValue) : [];
				this.tableEntities.forEach(({ id }) => (this.updatedObject[id] = false));
			},
			immediate: true,
			deep: true,
		},
	},
	created() {
		const uiTableConfiguration = ConfigurationFactory.get(this.entityHeadersName, 'ui');
		this.tableConfiguration =
			uiTableConfiguration
				?.filter((tableCell) => tableCell.type === 'custom')
				.map((filteredCell) => ({
					id: filteredCell.value,
					name: filteredCell.text,
					type: filteredCell.inputType,
					...filteredCell,
				})) ?? [];
	},
	methods: {
		handleEntityDataTableRowAdded() {
			if (this.customRowAdded) {
				const lastIndex = this.tableEntities?.length - 1;
				const tier = this.tableEntities?.length + 1;
				this.tableEntities = [
					...this.tableEntities,
					{
						name: `Tier ${tier}`,
						from: this.tableEntities[lastIndex] ? this.tableEntities[lastIndex].to : 0,
					},
				];
			} else {
				this.tableEntities = [...this.tableEntities, {}];
				this.$emit('cellValueChange', this.tableEntities, this.tableEntities.length - 1);
			}
		},
		handleEntityDataTableRowSelected(value) {
			if (value.length !== this.selectedItems.length) {
				this.selectedItems = value;
				this.$emit('entityDataTableRowSelected', this.selectedItems);
			}
		},
		clearSelectedItems() {
			this.selectedItems = [];
		},
		cellValueChange(updatedValue, index) {
			const { parameter, value } = updatedValue;
			if (this.tableEntities[index]) {
				const newValue = {
					...this.tableEntities[index],
					[parameter]: value,
				};
				this.$set(this.tableEntities, index, newValue);
				this.$set(this.updatedObject, newValue.id, true);
				this.$emit('cellValueChange', this.tableEntities, index);
				this.validateRow(newValue, index);
			}
		},
		resetChanges(entity, index) {
			if (this.tableEntities[index]) {
				const newValue = { ...this.entities[index] };
				this.$set(this.tableEntities, index, newValue);
				this.$set(this.updatedObject, newValue.id, false);
				this.validateRow(newValue, index);
			}
		},
		submitRowEntity(entity, index) {
			if (entity.uniqueId) {
				delete entity.uniqueId;
			}
			this.validateRow(entity, index).then((validationResult) => {
				if (validationResult) {
					this.clearSelectedItems();
					if (entity.id) {
						this.$emit('entitySavingDelegate', entity);
					} else {
						this.$emit('entityCreationDelegate', entity);
					}
				}
			});
		},
		removeRowEntity(entity, index) {
			if (entity?.id) {
				this.$emit('initRemovalOfEntity', entity);
			} else {
				this.tableEntities.splice(index, 1);
				this.$emit('cellValueChange', this.tableEntities, index);
			}
		},
		validateRow(entity, index) {
			const promise = Object.keys(this.$refs).map((key) =>
				this.$refs[key][index]?.$refs[key]?.validate(entity[key])
			);

			return Promise.all(promise).then((values) => {
				return values?.every((value) => value?.valid);
			});
		},
		getFilter(cellId) {
			return this.referenceQueryFilters ? this.referenceQueryFilters[cellId] : '';
		},
		getCustomError(cell, entity, index) {
			if (this.customValidation) {
				return this.customValidation(cell, entity, index, this.indexArrayform);
			}
		},
		isTableCellDisabled(cell, entity, index) {
			if (cell.disabled) return true;

			let dynamicDisable = get(this.dynamicDisabledConfig, cell.id);
			if (dynamicDisable !== null && dynamicDisable !== undefined) {
				return !dynamicDisable(entity);
			}

			let dynamicDisableAndNullify = get(this.dynamicDisableAndNullifyConfig, cell.id);
			if (dynamicDisableAndNullify !== null && dynamicDisableAndNullify !== undefined) {
				let dynamicDisableAndNullifyResult = !dynamicDisableAndNullify(entity);

				if (dynamicDisableAndNullifyResult === true) {
					this.tableEntities[index][cell.id] = null;
					this.validateRow(this.tableEntities[index], index);
				}

				return dynamicDisableAndNullifyResult;
			}
		},
		computedCustomItemsList(entity, id) {
			if (this.customItemsList && this.customItemsList[id]) {
				return this.customItemsList[id](entity);
			}
		},
		isUserAllowedToChangeTableFormCell(tableFormPermissionKey, cellId) {
			if (tableFormPermissionKey) {
				return this.isUserAllowedToChangeField(tableFormPermissionKey, cellId);
			}
			return this.$can(this.action, tableFormPermissionKey);
		},
		editTableConfiguration(fieldName, updateProperty, updateValue) {
			this.tableConfiguration.forEach((eachField) => {
				if (eachField.value === fieldName) {
					eachField[updateProperty] = updateValue;
				}
			});
		},
	},
};
</script>

<style lang="scss">
.entity-table-form {
	padding-top: 0 !important;
	max-width: 66.6%;

	&__actions {
		width: 32px;
		height: 32px;
		background: #ffffff;
		border: 1px solid #d5dce3;
		box-sizing: border-box;
		box-shadow: 0 2px 4px rgba(0, 0, 0, 0.05);
		border-radius: 6px;
	}

	.text-left,
	.text-right,
	.text-start {
		border-bottom: none !important;
	}

	& .table-business-cell {
		padding: 12px 4px 0 4px !important;
	}

	& .table-business-header {
		padding: 0 4px !important;
	}

	.v-data-table {
		.v-data-table__wrapper {
			table {
				border-collapse: collapse;

				tbody tr:hover {
					background-color: unset !important;
				}
			}
		}
	}

	.v-data-table-header {
		.text-right {
			display: none;
		}
	}

	.v-input--selection-controls__input {
		margin-right: 0 !important;
	}

	.v-input--selection-controls__ripple {
		margin: 0 !important;
		height: 27px !important;
		width: 27px !important;
		left: -2px !important;
		top: calc(50% - 14px) !important;
	}

	&__add-button {
		display: flex;
		margin: 0 auto;
	}

	.flex-line {
		display: flex;
		align-items: center;
		flex-direction: row;

		.entity-table-cell {
			min-width: 382px;
		}
	}
}
</style>
