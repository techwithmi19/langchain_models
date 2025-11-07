<template>
	<v-container fluid class="pa-0 ma-0">
		<v-row
			v-for="(formRow, rowIdx) in computedRows"
			:key="'form_row_' + rowIdx + formRow.name"
			:class="formRow.hidden ? 'd-none' : 'ma-0 pa-0'"
		>
			<slot :name="[`row.${formRow.name}`]" :row="formRow">
				<v-col
					v-if="formRow.title && isRowColsNotEmpty(formRow.formRowCols, formRow.hideIfEmpty)"
					cols="12"
					class="px-0 d-flex align-center"
				>
					<span class="text-subtitle-2 black--text mr-2">
						{{ $t(`app.dynamic.sections.${formRow.title}`) }}
					</span>
					<span class="tooltip" v-if="formRow.tooltipMessageCode">
						<entity-form-field-hint
							:formField="{
								tooltipMessageCode: formRow.tooltipMessageCode,
							}"
						></entity-form-field-hint>
					</span>
					<!--					<v-divider />-->
				</v-col>
				<v-col
					v-for="(formCol, tempIdx) in formRow.formRowCols"
					:key="'form_col_' + tempIdx"
					class="px-0 py-0 overflow-hidden"
					:class="
						useRenderingMatrix
							? ''
							: borderForms && tempIdx + 1 != formRow.formRowCols.length
							? 'borderForms layer-right-border-bulk  mr-5 pr-5'
							: 'mr-2'
					"
					:cols="useRenderingMatrix ? getNumberOfCols(formRow, formCol, tempIdx) : false"
				>
					<template
						v-if="
							formRow.formRowCols[tempIdx] &&
							isRowColsNotEmpty(formRow.formRowCols, formRow.hideIfEmpty)
						"
					>
						<template v-if="formRow.formRowCols[tempIdx]?.title"
							><span class="text-subtitle-2 black--text mr-2">
								{{ $t(`app.dynamic.sections.${formRow.formRowCols[tempIdx]?.title}`) }}
							</span></template
						>
						<template v-for="(formField, fieldIdx) in formRow.formRowCols[tempIdx].formFields">
							<template
								v-if="
									(!formField.referenceGroupItem ||
										(formField.referenceGroupItem &&
											formField.referenceGroupItem === entity[formField.referenceGroup])) &&
									!formField.hidden &&
									!formField.hiddenViewMode &&
									!isDynamicHide(formField) &&
									!isFormFieldHidden(formField)
								"
							>
								<text-value-pair
									v-if="formField.type === 'id-label'"
									:key="`form_field_pair_${fieldIdx}`"
									:formField="formField"
								>
									<template v-slot:text>
										{{ $t(`app.dynamic.fields.${formField.text}`) }}
									</template>
									<template v-slot:value>
										<entity-id-field :entity-id="entity[formField.value]" hide-full-id />
									</template>
								</text-value-pair>

								<text-value-pair
									v-else
									:is-description="formField.descriptionTextSize"
									:is-fixed="formField.fixedLeftSize"
									:key="`form_field_pair_${fieldIdx}`"
									:align="alignText(formField)"
									:formField="formField"
									:hide-text-name="formField.hideText"
								>
									<template v-if="!formField.hideText" v-slot:text>
										<span :class="formField.isOverride ? 'text-override' : ''">
											{{ $t(`app.dynamic.fields.${formField.text}`) }}
										</span>
									</template>
									<template v-slot:value>
										<!--									v-if="!formField.hidden"-->
										<template
											v-if="
												getFieldValue(formField) === null && getFieldValue(formField) === undefined
											"
										>
											<!-- eslint-disable-next-line -->
											<span>&mdash;</span>
										</template>

										<template v-else-if="formField.type === 'id-label'"></template>

										<template v-else-if="['custom', 'customNotValidated'].includes(formField.type)">
											<slot
												:name="[`custom.${formField.value}`]"
												:entityToView="entity"
												:formField="formField"
												:className="formField.className"
											></slot>
										</template>

										<template v-else>
											<entity-value-render
												:class="selectDynamicClass(formField)"
												:entity="entity"
												:definition="formField"
												render-null-value
												:render-full-timestamp="isRenderFullTimestamp(formField)"
												:value-text-truncate-length="
													formField.type === 'text-description' ? 1000 : undefined
												"
												:no-text-truncate="formField.noTextTruncate"
												:isTextTruncate="isTextTruncate"
												fetch-reference
											/>
										</template>
									</template>
								</text-value-pair>
							</template>
						</template>
					</template>
				</v-col>
			</slot>
		</v-row>
	</v-container>
</template>

<script>
import EntityIdField from '@/components/commons/EntityIdField';
import { mapGetters } from 'vuex';
import EntityValueRender from '@/components/commons/EntityValueRender';
import EntityFormFieldHint from '@/components/commons/EntityFormFieldHint';
import get from 'lodash-es/get';
import TextValuePair from '@/components/commons/utils/TextValuePair';
import matchme from 'matchme';

export default {
	name: 'EntityFormView',
	components: {
		TextValuePair,
		EntityValueRender,
		// EntityRouterLink,
		EntityIdField,
		EntityFormFieldHint,
	},
	props: {
		fields: {
			type: Object,
		},
		entity: {
			type: Object,
		},
		getEntityReferenceValue: {
			type: Function,
			default: function () {
				return null;
			},
		},
		lookupKey: {
			type: Number,
		},
		borderForms: {
			type: Boolean,
		},
		cols: {
			type: Number,
			default: 3,
		},
		hideUnmodifiedFields: {
			type: Boolean,
			default: false,
		},
		dynamicHideConfig: {
			type: Object,
		},
		deletedForm: {
			type: Boolean,
			default: false,
		},
		renderingMatrix: {
			type: String,
			default: 'stretch',
		},
		useRenderingMatrix: {
			type: Boolean,
			default: false,
		},
		isTextTruncate: {
			type: Boolean,
			default: false,
		},
	},
	data() {
		return {
			internalCols: null,
		};
	},
	watch: {
		entity: {
			handler(newValue) {
				if (this.hideUnmodifiedFields) {
					this.filterFields();
				}
			},
		},
	},
	computed: {
		...mapGetters('dictionary', {
			getDictionaryListValues: 'getDictionaryListValues',
			getDictionaryListValueText: 'getDictionaryListValueText',
		}),
		computedCols() {
			let result = [];
			for (let idx = 0; idx < this.internalCols; idx++) {
				result.push(idx);
			}

			return result;
		},
		computedMaxNumberOfCols() {
			let maxNumberOfCols = 0;

			for (let row of this.fields.formRows) {
				let tempNumberOfCols = row?.formRowCols.length;
				if (tempNumberOfCols > maxNumberOfCols) {
					maxNumberOfCols = tempNumberOfCols;
				}
			}

			return maxNumberOfCols;
		},
		computedRows() {
			if (this.fields && this.fields.formRows) {
				return this.fields.formRows.filter((el) => {
					if (el.rowGroupItem) {
						if (get(this.entity, el.rowGroupItem)) {
							return true;
						} else {
							return false;
						}
					}

					return true;
				});
			} else {
				return [];
			}
		},
	},
	created() {
		this.internalCols = this.cols;
		let configTemp = this.computedCols;
		if (this.hideUnmodifiedFields) {
			this.filterFields();
		}
	},
	methods: {
		filterFields() {
			this.fields.formRows.forEach((row) => {
				row.formRowCols.forEach((col) => {
					col.formFields = col.formFields.filter((field) => {
						const fieldName = field?.value?.split('.')?.[0];
						return this.entity[fieldName] != null;
					});
				});
				row.formRowCols = row.formRowCols.filter((col) => col.formFields.length);
			});

			this.fields.formRows = this.fields.formRows.filter((row) => row.formRowCols.length);
		},
		isRenderFullTimestamp(formField) {
			if (formField.renderFullTimestamp === undefined) {
				return true;
			}
			return formField.renderFullTimestamp;
		},
		alignText(formField) {
			const formValue = this.getFieldValue(formField);
			return Array.isArray(formValue) && formValue?.length > 1 ? 'start' : 'center';
		},

		getFieldValue(formField) {
			if (formField?.value?.startsWith('extendedParameters.')) {
				return get(this.entity, formField.value)?.[0];
			} else {
				return get(this.entity, formField.value);
			}
		},
		isFormFieldHidden(detailsField) {
			if (detailsField['hideIf']) {
				const matchExpression = detailsField['hideIf'];

				return matchme(this.entity, matchExpression);
			}
		},
		selectDynamicClass(formField) {
			if (this.deletedForm) {
				return 'text-deleted';
			}
			if (formField.isOverride) {
				return 'text-override';
			}
			return '';
		},
		isDynamicHide(detailsField) {
			let hideField = false;
			if (
				typeof this.dynamicHideConfig?.[detailsField?.value] === 'function' &&
				!this.dynamicHideConfig[detailsField.value]() &&
				['Yes', 'No'].includes(this.entity?.[detailsField.value])
			) {
				hideField = true;
			}
			let dynamicHide = get(this.dynamicHideConfig, detailsField.value);
			if (!hideField && dynamicHide !== null && dynamicHide !== undefined) {
				let dynamicHideResult = !dynamicHide(this.entity);
				return dynamicHideResult;
			}
		},
		isRowColsNotEmpty(formRowCols, hideIfEmpty) {
			return hideIfEmpty
				? formRowCols.some((formCol) =>
						formCol.formFields.some(
							(formField) => !formField.hidden && !this.isFormFieldHidden(formField)
						)
				  )
				: true;
		},
		getNumberOfCols(row, col, colIndex) {
			let renderingMatrix4DStretch = [
				[12, 0, 0, 0],
				[6, 6, 0, 0],
				[4, 4, 4, 0],
				[3, 3, 3, 3],
			];
			let renderingMatrix4DBaseline = [
				[3, 3, 3, 3],
				[3, 3, 3, 3],
				[3, 3, 3, 3],
				[3, 3, 3, 3],
			];
			let renderingMatrix3DStretch = [
				[12, 0, 0],
				[4, 8, 0],
				[4, 4, 4],
			];
			let renderingMatrix3DBaseline = [
				[4, 4, 4],
				[4, 4, 4],
				[4, 4, 4],
			];
			let renderingMatrix2DStretch = [
				[12, 0],
				[6, 6],
			];
			let renderingMatrix2DBaseline = [
				[6, 6],
				[6, 6],
			];
			let renderingMatrix2DAsymmetric = [
				[12, 0],
				[4, 8],
			];

			if (row.formRowCols) {
				if (row.formRowCols.length === 1) {
					return 12;
				} else if (row.formRowCols.length === 2) {
					if (this.renderingMatrix === 'baseline') {
						return renderingMatrix2DBaseline[row.formRowCols.length - 1][colIndex];
					} else if (this.renderingMatrix === 'asymmetric') {
						return renderingMatrix2DAsymmetric[row.formRowCols.length - 1][colIndex];
					} else if (this.renderingMatrix === 'stretch') {
						return renderingMatrix2DStretch[row.formRowCols.length - 1][colIndex];
					}
				} else if (row.formRowCols.length === 3) {
					if (this.renderingMatrix === 'baseline') {
						return renderingMatrix3DBaseline[row.formRowCols.length - 1][colIndex];
					} else if (this.renderingMatrix === 'stretch') {
						return renderingMatrix3DStretch[row.formRowCols.length - 1][colIndex];
					} else if (this.renderingMatrix === 'asymmetric') {
						return renderingMatrix3DStretch[row.formRowCols.length - 1][colIndex];
					}
				} else if (row.formRowCols.length === 4) {
					if (this.renderingMatrix === 'baseline') {
						return renderingMatrix4DBaseline[row.formRowCols.length - 1][colIndex];
					} else if (this.renderingMatrix === 'stretch') {
						return renderingMatrix4DStretch[row.formRowCols.length - 1][colIndex];
					} else if (this.renderingMatrix === 'asymmetric') {
						return renderingMatrix4DStretch[row.formRowCols.length - 1][colIndex];
					}
				} else if (
					row.formRowCols.length === 5 &&
					col?.formFields?.length &&
					col.formFields[0]?.cols === 2
				) {
					return 2;
				}
			}
			return 4;
		},
	},
};
</script>

<style scoped>
.text-deleted {
	text-decoration: line-through;
}
.borderForms {
	width: 400px;
}
.text-override {
	color: #546e7a;
}
</style>
