<template>
	<v-card :class="cardClass">
		<v-card-subtitle
			v-if="!hideControls"
			class="d-flex flex-row align-center justify-space-between ml-3"
		>
			<div>{{ $t('app.hint.FORM_DESIGNER_DND') }}</div>
			<div v-if="enableManageableEntity" class="d-flex flex-row">
				<div class="mr-2">
					<slot name="actionsPrepend" :disabled="disableControls"></slot>
				</div>
				<div class="mr-2">
					<v-btn :disabled="disableControls" color="primary" @click="addRow">
						{{ $t('app.label.ADD_ROW') }}
					</v-btn>
				</div>
				<entity-form-actions
					:entity="manageableEntity"
					:action="mode"
					:permission-type="manageableEntityPermissionType"
					@actionEditEntity="initEditForm"
					@actionDiscardCreateEditEntity="discardEditForm"
					@actionSaveEntity="saveConfiguration"
				/>
			</div>
			<div v-else class="d-flex flex-row">
				<div class="mr-2">
					<slot name="actionsPrepend"></slot>
				</div>
				<div class="mr-2">
					<v-btn color="primary" @click="addRow">{{ $t('app.label.ADD_ROW') }}</v-btn>
				</div>
				<div>
					<v-btn color="primary" @click="saveConfiguration">
						{{ $t('app.label.SAVE_CONFIG') }}
					</v-btn>
				</div>
			</div>
		</v-card-subtitle>
		<v-divider />
		<v-card-subtitle v-if="!disableParentLayoutConfig" class="mt-2 ml-3">
			<v-autocomplete
				v-model="numberOfItemsInARow"
				:label="$t('app.form_designer.NUMBER_OF_ITEMS_IN_ROW')"
				:items="[1, 2, 3, 4]"
				:disabled="disableControls"
				style="max-width: 200px"
			/>
			<v-spacer />
		</v-card-subtitle>
		<v-divider v-if="!disableParentLayoutConfig" />
		<v-card-text class="row">
			<v-container :key="renderingKey" :class="hideControls ? 'mt-2' : ''">
				<v-row
					v-for="(row, rowIdx) in formConfig.formRows"
					:key="`form_row_${rowIdx}`"
					class="pl-3"
				>
					<v-col cols="1" class="d-flex align-center justify-end">
						<v-tooltip bottom>
							<template v-slot:activator="{ on }">
								<div class="mr-3" v-on="on">
									<v-btn :disabled="disableControls" icon @click="addColumn(row)">
										<v-icon>{{ globalIcons.table.column.add }}</v-icon>
									</v-btn>
								</div>
							</template>
							<span>{{ $t('app.label.ADD_COLUMN') }}</span>
						</v-tooltip>
					</v-col>
					<v-col>
						<v-row>
							<v-col
								v-for="(col, colIdx) in row.formRowCols"
								:key="`form_col_${colIdx}`"
								class="d-flex smoke"
								:cols="computedRenderingMatrix[row.formRowCols.length - 1][colIdx]"
							>
								<div class="d-flex flex-column flex-grow-1">
									<div class="d-flex flex-row align-center justify-center">
										<tooltip-button-wrapper :message="$t('app.label.REMOVE_COLUMN')">
											<v-btn
												icon
												:disabled="removeColumnDisabled(row, colIdx) || disableControls"
												@click="removeColumn(row, colIdx)"
											>
												<v-icon>{{ globalIcons.table.column.delete }}</v-icon>
											</v-btn>
										</tooltip-button-wrapper>

										<tooltip-button-wrapper :message="$t('app.form_designer.ADD_FIELD')">
											<v-btn
												v-if="!enableManageableEntity"
												:disabled="disableControls"
												icon
												@click="initAddFormField(rowIdx, colIdx)"
											>
												<v-icon>{{ globalIcons.actions.add }}</v-icon>
											</v-btn>
										</tooltip-button-wrapper>
									</div>
									<draggable
										:list="col.formFields"
										:group="dragAndDropGroup"
										class="flex-grow-1"
										:disabled="disableControls"
									>
										<div
											v-for="(field, fieldIdx) in col.formFields"
											:key="`form_field_${fieldIdx}`"
											class="pa-3"
											@click.stop="() => {}"
										>
											<entity-form-designer-element
												:item="field"
												:disable-edit-button="
													disableControls || (enableManageableEntity && field.type !== 'list')
												"
												:hide-edit-button="hideControls"
												@editFormField="initEditFormField(field)"
											/>
										</div>
									</draggable>
								</div>
							</v-col>
						</v-row>
					</v-col>
					<v-col cols="1" class="d-flex align-center justify-space-between">
						<div>
							<v-tooltip bottom>
								<template v-slot:activator="{ on }">
									<div v-on="on">
										<v-btn
											icon
											:disabled="removeRowDisabled(row, rowIdx) || disableControls"
											@click="removeRow(row, rowIdx)"
										>
											<v-icon>{{ globalIcons.table.column.deleteRow }}</v-icon>
										</v-btn>
									</div>
								</template>
								<span>{{ $t('app.label.REMOVE_ROW') }}</span>
							</v-tooltip>
						</div>
					</v-col>
				</v-row>
			</v-container>
		</v-card-text>

		<entity-dialog
			v-model="addFormFieldDialog"
			:title="$t('app.form_designer.FIELD_PROPERTIES')"
			@close="discardAddFormField"
		>
			<entity-form-designer-field @saveFormFieldConfig="handleAddFormFieldConfig" />
		</entity-dialog>

		<entity-dialog
			v-model="editFormFieldDialog"
			:title="$t('app.form_designer.FIELD_PROPERTIES')"
			@close="discardEditFormField"
		>
			<entity-form-designer-field
				v-if="tempField"
				:input-field-config="tempField"
				@saveFormFieldConfig="handleSaveFormFieldConfig"
			/>
		</entity-dialog>
	</v-card>
</template>

<script>
import draggable from 'vuedraggable/src/vuedraggable';
import EntityFormDesignerElement from '@/components/commons/form-designer/EntityFormDesignerElement';
import { EventBus } from '@/plugins/event-bus';
import cloneDeep from 'lodash-es/cloneDeep';
import pullAt from 'lodash-es/pullAt';
import EntityDialog from '@/components/commons/EntityDialog';
import EntityFormActions from '@/components/commons/EntityFormActions';
import { mapGetters } from 'vuex';
import EntityFormDesignerField from '@/components/commons/form-designer/EntityFormDesignerField';
import TooltipButtonWrapper from '@/components/commons/utils/TooltipButtonWrapper';

export default {
	name: 'EntityFormDesigner',
	components: {
		TooltipButtonWrapper,
		EntityFormDesignerField,
		EntityFormActions,
		EntityDialog,
		EntityFormDesignerElement,
		draggable,
	},
	props: {
		id: {
			type: String,
		},
		changeRequestId: {
			type: String,
		},
		enableManageableEntity: {
			type: Boolean,
			default: true,
		},
		manageableEntity: {
			type: [Object, Array],
		},
		manageableEntityPermissionType: {
			type: String,
		},
		mapEnrichmentConfig: {
			type: Boolean,
			default: false,
		},
		inputFormConfig: {
			type: [Object, Array],
		},
		cardClass: {
			type: String,
			default: 'elevation-1',
		},
		dragAndDropGroup: {
			type: String,
			required: true,
		},
		evenRendering: {
			type: Boolean,
			default: false,
		},
		disableParentLayoutConfig: {
			type: Boolean,
			default: false,
		},
		hideControls: {
			type: Boolean,
			default: false,
		},
	},
	data() {
		return {
			formConfig: {
				formRows: [],
			},
			renderingKey: 0,
			numberOfItemsInARow: 1,
			parentLayerCols: 12,
			addFieldPropertyDialog: false,
			addFormFieldDialog: false,
			editFormFieldDialog: false,
			tempField: null,
			tempRowIdx: null,
			tempColIdx: null,
			disableControls: true,
			mode: 'view',
		};
	},
	computed: {
		computedRenderingMatrix() {
			if (this.evenRendering) {
				return [
					[12, 0, 0],
					[6, 6, 0],
					[4, 4, 4],
				];
			} else {
				return [
					[12, 0, 0],
					[4, 8, 0],
					[4, 4, 4],
				];
			}
		},
		...mapGetters('dictionary', {
			getDictionary: 'getDictionary',
		}),
	},
	watch: {
		inputFormConfig: {
			handler(newValue) {
				this.formConfig = newValue;
			},
			deep: true,
		},
		numberOfItemsInARow() {
			this.parentLayerCols = 12 / this.numberOfItemsInARow;
		},
		formConfig: {
			handler(newValue) {
				this.$emit('updateFormConfiguration', newValue);
			},
			deep: true,
		},
	},
	created() {
		if (!this.enableManageableEntity) {
			this.disableControls = false;
			this.mode = 'edit';
		}

		this.formConfig = cloneDeep(this.inputFormConfig);
		this.parentLayerCols = this.formConfig.parentLayerCols ? this.formConfig.parentLayerCols : 12;
	},
	methods: {
		initEditForm() {
			this.mode = 'edit';
			this.disableControls = false;
		},
		discardEditForm() {
			this.mode = 'view';
			this.disableControls = true;

			this.formConfig = cloneDeep(this.inputFormConfig);
			this.parentLayerCols = this.formConfig.parentLayerCols ? this.formConfig.parentLayerCols : 12;
		},
		addRow() {
			this.formConfig.formRows.push({
				formRowCols: [
					{
						formFields: [],
					},
				],
			});
		},
		removeRow(row, rowIndex) {
			if (!this.removeRowDisabled(row, rowIndex)) {
				pullAt(this.formConfig.formRows, rowIndex);
				this.renderingKey = Math.random();
			} else {
				EventBus.$emit('global-warning', this.$t('app.form_designer.HINT_ROW_REMOVAL'));
			}
		},
		removeRowDisabled(row, rowIndex) {
			if (row.formRowCols.length > 0) {
				for (let col of row.formRowCols) {
					if (col.formFields.length > 0) {
						return true;
					}
				}
			}
			return false;
		},
		addColumn(formRow) {
			if (!this.addColumnDisabled(formRow)) {
				formRow.formRowCols.push({
					formFields: [],
				});
			} else {
				EventBus.$emit('global-warning', this.$t('app.form_designer.HINT_COLS_PER_ROW'));
			}
		},
		addColumnDisabled(formRow) {
			return formRow.formRowCols.length >= 3;
		},
		removeColumn(formRow, columnIndex) {
			if (!this.removeColumnDisabled(formRow, columnIndex)) {
				pullAt(formRow.formRowCols, columnIndex);
				this.renderingKey = Math.random();
			} else {
				EventBus.$emit('global-warning', this.$t('app.form_designer.HINT_COL_REMOVAL'));
			}
		},
		removeColumnDisabled(formRow, columnIndex) {
			return (
				formRow.formRowCols[columnIndex].formFields.length > 0 || formRow.formRowCols.length <= 1
			);
		},
		saveConfiguration() {
			let config = cloneDeep(this.formConfig);
			if (!this.disableParentLayoutConfig) {
				config['parentLayerCols'] = this.parentLayerCols;
			}
			this.$emit('saveFormConfigurationDelegate', config);
			this.editFormFieldDialog = false;
			if (this.enableManageableEntity) {
				this.mode = 'view';
				this.disableControls = true;
			}
		},
		initAddFormField(rowIdx, colIdx) {
			this.tempRowIdx = rowIdx;
			this.tempColIdx = colIdx;
			this.addFormFieldDialog = true;
		},
		initEditFormField(field) {
			this.editFormFieldDialog = false;
			this.tempField = field;
			this.editFormFieldDialog = true;
		},
		discardAddFormField() {
			this.tempRowIdx = null;
			this.tempColIdx = null;
			this.addFormFieldDialog = false;
		},
		discardEditFormField() {
			this.tempField = null;
			this.editFormFieldDialog = false;
		},
		handleAddFormFieldConfig(event) {
			if (this.tempRowIdx !== null && this.tempColIdx !== null) {
				let tempFields =
					this.formConfig.formRows[this.tempRowIdx].formRowCols[this.tempColIdx].formFields;

				if (!tempFields) {
					Object.assign(tempFields, {
						formFields: [event],
					});
				} else {
					tempFields.push(event);
				}
			}
			this.saveConfiguration();
		},
		handleSaveFormFieldConfig(event) {
			Object.assign(this.tempField, cloneDeep(event));
			this.saveConfiguration();
		},
	},
};
</script>

<style scoped>
>>> .custom-flip-front .front {
	position: inherit !important;
	top: 0;
	left: 0;
	width: 100% !important;
	height: 100% !important;
}

>>> .custom-flip-back .back {
	position: inherit !important;
	top: 0;
	left: 0;
	width: 100% !important;
	height: 100% !important;
}
</style>
