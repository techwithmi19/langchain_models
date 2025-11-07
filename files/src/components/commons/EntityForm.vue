<template>
	<div v-frag>
		<template v-if="action === 'view' && !nonFlatOnViewOverride && nonFlatOnView !== 'Enabled'">
			<slot name="entityView" :entity="entity" :formFields="fields" :formFieldsArray="cellsArray">
				<entity-form-view
					:entity="entity"
					:fields="fields"
					:lookup-key="lookupKey"
					:deleted-form="deletedForm"
					:cols="readOnlyCols"
					:hide-unmodified-fields="hideUnmodifiedFields"
					:dynamic-hide-config="dynamicHideConfig"
					:use-rendering-matrix="useRenderingMatrix"
					:border-forms="borderForms"
					:isTextTruncate="isTextTruncate"
				>
					<template v-for="rowElement of computedCustomViewRows" v-slot:[`row.${rowElement.name}`]>
						<slot :name="[`custom.view.row.${rowElement.name}`]" :row="rowElement"></slot>
					</template>

					<template
						v-for="field of computedCustomRows"
						v-slot:[`custom.${field.value}`]="{ entityToView, formField, className }"
					>
						<div :key="field.value">
							<slot
								:name="[`custom.view.${field.value}`]"
								:entityToView="entityToView"
								:formField="formField"
								:className="className"
								:simpleSetter="simpleSetter"
								:simpleGetter="simpleGetter"
								:setter="setEntityValue"
							></slot>
						</div>
					</template>
				</entity-form-view>
				<entity-form-actions
					v-if="!wizardMode && !disableActions && !disableControls"
					class="mt-5"
					action="view"
					:change-request-id="entity.changeRequestId"
					:small-buttons="smallButtons"
					:actions-no-disable="actionsNoDisable"
					:entity="entity"
					:permission-type="permissionType"
					:custom-disable-rules="customDisableRules"
					@actionEditEntity="actionEditEntity"
					@actionDiscardCreateEditEntity="actionDiscardCreateEditEntity"
				/>
			</slot>
		</template>

		<validation-observer v-else ref="observer" v-slot="{ valid }">
			<v-form>
				<v-container fluid class="my-0 pa-0" style="margin-left: -7px !important">
					<slot name="entityFormPrepend"></slot>
					<v-row
						v-for="(formRow, rowIdx) in fields.formRows"
						:key="'form_row_' + rowIdx + formRow.name"
						:dense="dense"
						class="pa-0 ma-0"
						:class="formRow.hidden ? 'd-none' : ''"
					>
						<template
							v-if="
								!(
									formRow.rowGroup &&
									formRow.rowGroupItem !== rowGroups[formRow.rowGroup] &&
									!formRow.rowGroupSelector
								)
							"
						>
							<v-col
								v-if="formRow.title && isRowColsNotEmpty(formRow.formRowCols, formRow.hideIfEmpty)"
								cols="12"
							>
								<!--                        {{ rowIdx }}-->
								<slot name="formRowTitle" :formRow="formRow">
									<v-card
										class="d-flex flex-row align-center"
										elevation="0"
										@click="
											() => {
												formRow['collapse']
													? !formRow.alwaysExpanded
														? expandRow(rowIdx)
														: null
													: !formRow.alwaysExpanded
													? collapseRow(rowIdx)
													: null;
											}
										"
									>
										<template v-if="!formRow.alwaysExpanded">
											<v-icon v-if="formRow['collapse']" color="blue-gray">
												{{ globalIcons.joystick.right }}
											</v-icon>
											<v-icon v-else color="blue-gray">{{ globalIcons.joystick.down }}</v-icon>
										</template>
										<slot name="formRowTitleText" :formRow="formRow">
											<span class="overline ml-1 mr-3">
												{{ $t(`app.dynamic.sections.${formRow.title}`) }}
											</span>
											<span class="tooltip" v-if="formRow.tooltipMessageCode">
												<entity-form-field-hint
													:formField="{
														tooltipMessageCode: formRow.tooltipMessageCode,
													}"
												></entity-form-field-hint>
											</span>
										</slot>
										<slot name="formRowTitleTextAppend" :formRow="formRow"></slot>
										<v-divider></v-divider>
									</v-card>
								</slot>
							</v-col>

							<v-col
								v-if="formRow.rowGroupSelector === true"
								:class="formRow['collapse'] ? 'd-none' : ''"
							>
								<v-radio-group
									:value="rowGroups[formRow.rowGroup]"
									row
									dense
									hide-details="auto"
									:disabled="isRowGroupDisabled(formRow)"
									:label="formRow.rowGroupName ? formRow.rowGroupName : ''"
									@change="handleRowGroupChange(formRow, $event)"
								>
									<template v-for="rowGroupSelectorItem in formRow.rowGroupItems">
										<v-radio
											v-if="!isRowGroupItemHidden(rowGroupSelectorItem)"
											:key="rowGroupSelectorItem.value"
											:label="$t(`app.dynamic.fields.${rowGroupSelectorItem.text}`)"
											:value="rowGroupSelectorItem.value"
											:disabled="
												rowGroupSelectorItem.disabled ? rowGroupSelectorItem.disabled : false
											"
										/>
									</template>
									<template v-if="formRow && formRow.tooltipMessageCode">
										<entity-form-field-hint :form-field="formRow" />
									</template>
								</v-radio-group>
							</v-col>

							<v-col
								v-for="(formCol, colIdx) in formRow.formRowCols"
								:key="'form_col_' + colIdx + formCol.name"
								:class="
									formRow['collapse']
										? `d-none ${formCol['renderAsRow'] ? 'row pa-0 ma-0' : ''}`
										: `${formCol['renderAsRow'] ? 'row pa-0 ma-0' : ''}`
								"
								:cols="getNumberOfCols(formRow, formCol, colIdx)"
								class="pa-0 ma-0"
							>
								<div
									v-for="(formField, fieldIdx) in formCol.formFields"
									:key="'__form_field_' + fieldIdx"
									:class="formCol['renderAsRow'] ? 'col pa-0 ma-0' : ''"
								>
									<!--								class="d-flex flex-row justify-space-between align-center"-->
									<slot
										name="formFieldLabel"
										:formField="formField"
										:entity="entity"
										:simpleGetter="simpleGetter"
									></slot>
									<div
										:key="'form_field_' + fieldIdx"
										class="d-flex flex-row align-center justify-space-between"
										:class="!isFormFieldHidden(formField) ? 'px-2 py-1' : ''"
									>
										<template v-if="formField.type === 'id-label'">
											<template v-if="actionOverride !== 'create' && entity[formField.value]">
												<slot name="customIdLabel" :formField="formField" :entity="entity">
													<!--											:class="formCol.formFields && formCol.formFields.length > 1 ? 'pb-2' : ''"-->
													<div class="body-2 text--secondary mt-2 mb-2">
														<entity-id-field :entity-id="entity[formField.value]" />
													</div>
												</slot>
											</template>
										</template>

										<template
											v-else-if="
												(action !== 'create' || !formField.hideOnCreate) &&
												!formField.hidden &&
												!isFormFieldHidden(formField) &&
												!(
													hiddenReferenceGroupItems[formField.referenceGroup] &&
													hiddenReferenceGroupItems[formField.referenceGroup][
														formField.referenceGroupItem
													]
												)
											"
										>
											<!--										:class="formCol.formFields && formCol.formFields.length > 1 ? 'pb-2' : ''"-->
											<template v-if="formField.isCustom === true">
												<validation-provider
													v-slot="{ errors }"
													:name="formField.text"
													:vid="formField.value"
													:rules="!isDetailsFieldDisabled(formField) ? formField.vee : ''"
													:skip-if-empty="!formField.validateIfEmpty"
												>
													<slot
														:name="[`customDynamic.${formField.value}`]"
														:entity="entity"
														:errors="errors"
														:label="computedFieldName(formField)"
														:disabled="isDetailsFieldDisabled(formField)"
														:readonly="isDetailsFieldReadOnly(formField)"
														:formField="formField"
														:locales="getLocaleConfigurationArray"
														:primaryLocale="getPrimaryLocale"
														:selectedLocale="selectedLocale"
														:outlined="outlinedInputs"
														:backgroundColor="computedInputBackgroundColor(formField)"
														:dense="computedDense"
														:filled="filledInputs"
														:rounded="filledInputs"
														:fieldLengthOverride="
															getFieldLengthOverride(formField, formRow.formRowCols.length)
														"
														:setter="setEntityValue"
														:getter="getEntityValue"
														:simpleSetter="simpleSetter"
														:simpleGetter="simpleGetter"
														:fieldBlur="handleEntityChange"
														:pickNameFromReferenceHandler="pickNameFromReferenceHandler"
													></slot>
												</validation-provider>
											</template>

											<div v-else-if="formField.type === 'custom'" class="flex-grow-1">
												<validation-provider
													v-slot="{ errors }"
													:name="formField.text"
													:vid="formField.value"
													:rules="!isDetailsFieldDisabled(formField) ? formField.vee : ''"
													:skip-if-empty="!formField.validateIfEmpty"
												>
													<slot
														:name="[`custom.${formField.value}`]"
														:entity="entity"
														:errors="errors"
														:label="computedFieldName(formField)"
														:disabled="isDetailsFieldDisabled(formField)"
														:readonly="isDetailsFieldReadOnly(formField)"
														:formField="formField"
														:locales="getLocaleConfigurationArray"
														:primaryLocale="getPrimaryLocale"
														:selectedLocale="selectedLocale"
														:outlined="outlinedInputs"
														:backgroundColor="computedInputBackgroundColor(formField)"
														:dense="computedDense"
														:filled="filledInputs"
														:rounded="filledInputs"
														:fieldLengthOverride="
															getFieldLengthOverride(formField, formRow.formRowCols.length)
														"
														:setter="setEntityValue"
														:getter="getEntityValue"
														:simpleSetter="simpleSetter"
														:simpleGetter="simpleGetter"
														:fieldBlur="handleEntityChange"
														:pickNameFromReferenceHandler="pickNameFromReferenceHandler"
													></slot>
												</validation-provider>
											</div>

											<div v-else-if="formField.type === 'customNotValidated'" class="flex-grow-1">
												<slot
													:name="[`customNotValidated.${formField.value}`]"
													:entity="entity"
													:formField="formField"
													:disabled="isDetailsFieldDisabled(formField)"
													:readonly="isDetailsFieldReadOnly(formField)"
													:label="computedFieldName(formField)"
													:locales="getLocaleConfigurationArray"
													:primaryLocale="getPrimaryLocale"
													:selectedLocale="selectedLocale"
													:outlined="outlinedInputs"
													:backgroundColor="inputsBackgroundColor"
													:dense="computedDense"
													:filled="filledInputs"
													:rounded="filledInputs"
													:fieldLengthOverride="
														getFieldLengthOverride(formField, formRow.formRowCols.length)
													"
													:setter="setEntityValue"
													:getter="getEntityValue"
													:simpleSetter="simpleSetter"
													:simpleGetter="simpleGetter"
													:fieldBlur="handleEntityChange"
													:pickNameFromReferenceHandler="pickNameFromReferenceHandler"
												></slot>
											</div>

											<div v-else-if="formField.type === 'image'" class="flex-grow-1">
												<validation-provider
													v-slot="{ errors }"
													:name="formField.text"
													:vid="formField.value"
													:rules="!isDetailsFieldDisabled(formField) ? formField.vee : ''"
													:skip-if-empty="!formField.validateIfEmpty"
												>
													<slot
														name="image"
														:entity="entity"
														:errors="errors"
														:disabled="isDetailsFieldDisabled(formField)"
														:readonly="isDetailsFieldReadOnly(formField)"
														:formField="formField"
														:locales="getLocaleConfigurationArray"
														:primaryLocale="getPrimaryLocale"
														:selectedLocale="selectedLocale"
														:outlined="outlinedInputs"
														:backgroundColor="inputsBackgroundColor"
														:dense="computedDense"
														:filled="filledInputs"
														:rounded="filledInputs"
														:setter="setEntityValue"
														:getter="getEntityValue"
														:simpleSetter="simpleSetter"
														:simpleGetter="simpleGetter"
														:fieldBlur="handleEntityChange"
													></slot>
												</validation-provider>
											</div>

											<div v-else-if="formField.type === 'json'" class="flex-grow-1">
												<!--                      hide JSON in edit/create form-->
											</div>

											<template v-else>
												<entity-form-field
													:ref="formField.value"
													:value="getEntityValue(formField)"
													:entity="entity"
													:form-field="formField"
													:action="action"
													:outlined="outlinedInputs"
													:background-color="computedInputBackgroundColor(formField)"
													:filled="filledInputs"
													:rounded="filledInputs"
													:dense="computedDense"
													:prefix="computedPrefixValue(formField)"
													:suffix="computedSuffixValue(formField)"
													:disabled="isDetailsFieldDisabled(formField)"
													:read-only="isDetailsFieldReadOnly(formField)"
													:tid="tid"
													:parent-entity-id="parentEntityId"
													:parent-entity-id-key="parentEntityIdKey"
													:lazy-references="lazyReferences"
													:color="``"
													:allow-reference-creation="allowReferenceCreation"
													:selected-locale="selectedLocale"
													:reference-query-filters="referenceQueryFilters"
													:wrap-multiple-input="wrapMultipleAutocompleteInput"
													:dynamic-disabled-form-field-item="dynamicDisabledFormFieldItem"
													:min-date="minDate"
													:max-date="maxDate"
													:is-mid-cycle-rerates="isMidCycleRerates"
													@input="setEntityValue(formField, $event)"
													@inputEnriched="pickNameFromReferenceHandler(formField, $event)"
													@blur="handleEntityChange(formField)"
													@focus="handleReadOnlyWarning(formField, $event)"
													@create-reference-entity="handleCreateReferenceEntity"
													@set="simpleSetter($event.path, $event.value)"
												>
													<template
														v-if="formField.value === 'name' && entityNameGenerationFn"
														v-slot:appendInner
													>
														<tooltip-button-wrapper :message="$t('app.label.GENEREATE_NAME')">
															<v-icon
																@click.stop="
																	setterPostProcessorNameGeneration(formField, handleEntityChange)
																"
															>
																{{ globalIcons.actions.generateName }}
															</v-icon>
														</tooltip-button-wrapper>
													</template>
												</entity-form-field>
											</template>
										</template>

										<template
											v-if="
												formField.info ||
												(formField['tooltipMessageCode'] && !isFormFieldHidden(formField))
											"
										>
											<entity-form-field-hint
												:form-field="formField"
												:class="{ radio_tooltip: isRadioTooltip }"
												:style="
													formField.type === 'checkbox'
														? 'padding-top: 0px !important; padding-right: 5px !important'
														: 'padding-bottom: 25px !important; padding-right: 5px !important'
												"
											/>
										</template>
									</div>
								</div>
							</v-col>
						</template>
					</v-row>
				</v-container>

				<slot name="controls">
					<v-container
						v-if="!disableControls"
						fluid
						class="px-0 py-3"
						:class="resizeTextArea ? 'mt-0' : 'mt-6'"
					>
						<v-row v-if="callbackError">
							<v-col>
								<v-alert color="amaranth" dark dismissible class="body-2">
									<div v-if="callbackErrorMessage">
										<div>{{ callbackErrorMessage }}</div>
										<v-btn small icon @click="callbackErrorDetails = !callbackErrorDetails">
											<v-icon color="white">
												{{
													callbackErrorDetails
														? globalIcons.label.menuDown
														: globalIcons.label.menuRight
												}}
											</v-icon>
										</v-btn>
										<span>{{ $t('app.label.DETAILS') }}</span>
										<v-divider></v-divider>
										<div v-if="callbackErrorDetails" class="mt-2">
											{{ callbackError }}
										</div>
									</div>
									<div v-else>
										<div>{{ callbackError }}</div>
									</div>
								</v-alert>
							</v-col>
						</v-row>
						<v-row v-if="!resizeTextArea">
							<v-col>
								<slot
									name="pre-controls"
									:entity="entity"
									:simpleGetter="simpleGetter"
									:action="action"
								></slot>
							</v-col>
						</v-row>
						<v-row v-if="!wizardMode && !disableActions">
							<v-col class="pt-2 pb-1 d-flex flex-row justify-space-between align-center">
								<div class="d-flex flex-row align-center">
									<entity-form-actions
										:action="action"
										:action-progress="actionProgress"
										:change-request-id="entity.changeRequestId"
										:create-button-name="createButtonName"
										:save-button-name="saveButtonName"
										:save-button-disabled="disableSave || saveButtonDisabled"
										:cancel-button-name="cancelButtonName"
										:small-buttons="smallButtons"
										:actions-no-disable="actionsNoDisable"
										:entity="entity"
										:form-valid="valid"
										:permission-type="permissionType ? permissionType : recognizedType"
										:custom-disable-rules="customDisableRules"
										@actionEditEntity="actionEditEntity"
										@actionCreateEntity="actionCreateEntity"
										@actionSaveEntity="actionSaveEntity"
										@actionDiscardCreateEditEntity="actionDiscardCreateEditEntity"
									>
										<template
											v-if="action === 'create' && duplicateCheckFields.length > 0"
											v-slot:append
										>
											<v-btn
												color="primary"
												:loading="loadingDuplicates"
												class="ml-2"
												text
												@click="actionDuplicateCheck"
											>
												{{ $t('app.label.CHECK_FOR_DUPLICATES') }}
											</v-btn>
										</template>
									</entity-form-actions>
									<div v-if="computedParallelModification && action === 'edit'" class="mx-2">
										<tooltip-button-wrapper :message="computedParallelModificationMessage">
											<v-chip label small color="red darken-1" dark class="font-weight-bold">
												<v-icon size="16" class="mr-2">{{ globalIcons.label.alert }}</v-icon>
												{{ $t('app.label.PARALLEL_MODIFICATION') }}
											</v-chip>
										</tooltip-button-wrapper>
									</div>
								</div>
								<div v-if="!wizardMode && action === 'edit'">
									<v-btn color="green" dark text @click="handleResetChanges">
										{{ $t('app.label.RESET_CHANGES') }}
									</v-btn>
								</div>
							</v-col>
						</v-row>
						<v-row v-if="action === 'create' && duplicateCheckFields.length > 0">
							<v-col>
								<slot name="duplicateCheckResult">
									<div class="px-1">
										<entity-duplicates-render
											:duplicate-check-performed="duplicateCheckPerformed"
											:duplicates="duplicates"
										/>
									</div>
								</slot>
							</v-col>
						</v-row>
					</v-container>
				</slot>
			</v-form>
		</validation-observer>

		<user-interface-debug>
			<div>{{ `Permission type: ${permissionType}` }}</div>
			<div>{{ `Form config: ${detailsFieldsName}` }}</div>
		</user-interface-debug>
	</div>
</template>

<script>
import { mapGetters, mapState } from 'vuex';
import EntityFormActions from './EntityFormActions';
import EntityIdField from './EntityIdField';
import { EventBus } from '@/plugins/event-bus';
import { RepositoryFactory } from '@/utils/repository/RepositoryFactory';
import { ConfigurationFactory } from '@/utils/configuration/ConfigurationFactory';
import cloneDeep from 'lodash-es/cloneDeep';
import find from 'lodash-es/find';
import get from 'lodash-es/get';
import set from 'lodash-es/set';
import filter from 'lodash-es/filter';
import isEqual from 'lodash-es/isEqual';
import isEmpty from 'lodash-es/isEmpty';
import { FormConfigurationFilterParser } from '@/utils/FormConfigurationFilterParser';
import { v4 as uuidv4 } from 'uuid';
import { ValidationObserver, ValidationProvider, validate } from 'vee-validate';
import StoreReferenceList from '../../utils/mixins/StoreReferenceList';
import ComputedItem from '../../utils/mixins/ComputedItem';
import store from '@/store/store';
import EntityFormView from '@/components/commons/EntityFormView';
import EntityFormField from '@/components/commons/EntityFormField';
import Formatters from '@/utils/Formatters';
import EntityFormFieldHint from '@/components/commons/EntityFormFieldHint';
import UserInterfaceDebug from '@/components/commons/utils/UserInterfaceDebug';
import isObject from 'lodash-es/isObject';
import matchme from 'matchme';
import TooltipButtonWrapper from '@/components/commons/utils/TooltipButtonWrapper';
import { generateFilterQueryFromEntity } from '@/components/commons/_CommonsHelpers';
import EntityDuplicatesRender from '@/components/commons/utils/EntityDuplicatesRender';
import { TypeMetaFactory } from '@/utils/TypeMetaFactory';

export default {
	name: 'EntityForm',
	components: {
		EntityDuplicatesRender,
		TooltipButtonWrapper,
		UserInterfaceDebug,
		EntityFormFieldHint,
		EntityFormField,
		EntityFormView,
		EntityIdField,
		EntityFormActions,
		ValidationObserver,
		ValidationProvider,
	},
	mixins: [StoreReferenceList, ComputedItem],
	props: {
		detailsFieldsName: {
			type: String,
		},
		scenario: {
			type: String,
		},
		entityRepositoryName: {
			type: String,
		},
		inputEntity: {
			type: [Object, Array],
		},
		actionOverride: {
			type: String,
		},
		parentEntityIdKey: {
			type: String,
		},
		parentEntityId: {
			type: String,
		},
		defaultValues: {
			type: Object,
		},
		defaultValuesLocked: {
			type: Boolean,
			default: true,
		},
		dense: {
			type: Boolean,
		},
		resetWatcher: {
			type: Boolean,
			default: false,
		},
		createButtonName: {
			type: String,
		},
		saveButtonName: {
			type: String,
		},
		cancelButtonName: {
			type: String,
		},
		wizardMode: {
			type: Boolean,
		},
		smallButtons: {
			type: Boolean,
		},
		actionsNoDisable: {
			type: Boolean,
		},
		disableActions: {
			type: Boolean,
		},
		allowReferenceCreation: {
			type: Boolean,
			default: false,
		},
		resetOnCreated: {
			type: Boolean,
			default: true,
		},
		permissionType: {
			type: String,
		},
		dynamicDisabledConfig: {
			type: Object,
		},
		disableSave: {
			type: Boolean,
			default: false,
		},
		dynamicDisableAndNullifyConfig: {
			type: Object,
		},
		dynamicHideConfig: {
			type: Object,
		},
		dynamicHideAndNullifyConfig: {
			type: Object,
		},
		noExtendedParameters: {
			type: Boolean,
			default: false,
		},
		customDisableRules: {
			type: Array,
		},
		readOnlyCols: {
			type: Number,
		},
		highlightedFields: {
			type: Object,
		},
		nonFlatOnViewOverride: {
			type: Boolean,
			default: false, //Todo: temporary
		},
		renderingMatrix: {
			type: String,
			default: 'stretch',
		},
		detailsFieldsOverride: {
			type: Object,
		},
		disableControls: {
			type: Boolean,
			default: false,
		},
		outlinedInputs: {
			type: Boolean,
			default: () => {
				return store.getters['applicationState/getFormGlobalInputsStyleConfig'].outlined;
			},
		},
		filledInputs: {
			type: Boolean,
			default: () => {
				return store.getters['applicationState/getFormGlobalInputsStyleConfig'].filled;
			},
		},
		inputsBackgroundColor: {
			type: String,
			default: () => {
				return store.getters['applicationState/getFormGlobalInputsStyleConfig'].backgroundColor;
			},
		},
		entityIdKey: {
			type: String,
			default: 'id',
		},
		validateEntityCreation: {
			type: Function,
			default: (entity) => {
				return {
					valid: true,
				};
			},
		},
		validateEntityUpdate: {
			type: Function,
			default: (entity) => {
				return {
					valid: true,
				};
			},
		},
		enableHandleEntityChangeNotification: {
			type: Boolean,
			default: false,
		},
		draftValues: {
			type: Object,
		},
		dynamicDisableFunction: {
			type: Function,
			default: function (field, action, entity, entityDelta) {
				return false;
			},
		},
		dynamicHideFunction: {
			type: Function,
			default: function (field, action, entity, entityDelta) {
				return false;
			},
		},
		dynamicNullifyFunction: {
			type: Function,
			default: function (field, action, entity, entityDelta, setter) {},
		},
		bulkEditingMode: {
			type: Boolean,
			default: false,
		},
		lazyReferences: {
			type: Boolean,
			default: true,
		},
		selectedLocale: {
			type: String,
		},
		referenceQueryFilters: {
			type: Object,
		},
		borderForms: {
			type: Boolean,
		},
		wrapMultipleAutocompleteInput: {
			type: Boolean,
			default: false,
		},
		entityNameGenerationFn: {
			type: Function,
		},
		highlightFormFieldEntity: {
			type: Object,
		},
		dynamicDisabledFormFieldItem: {
			type: Object,
		},
		hideUnmodifiedFields: {
			type: Boolean,
			default: false,
		},
		useRenderingMatrix: {
			type: Boolean,
			default: false,
		},
		deletedForm: {
			type: Boolean,
			default: false,
		},
		tabRestriction: {
			type: String,
		},
		minDate: {
			type: String,
		},
		maxDate: {
			type: String,
		},
		isMidCycleRerates: {
			type: Boolean,
			default: false,
		},
		isTextTruncate: {
			type: Boolean,
			default: false,
		},
		isRadioTooltip: {
			type: Boolean,
			default: false,
		},
		resizeTextArea: {
			type: Boolean,
			default: false,
		},
		hasOverrideField: {
			type: Boolean,
			default: false,
		},
		updatedFieldsName: {
			type: [Object, Array],
		},
	},
	data() {
		return {
			tid: null,
			fields: {},
			entity: {},
			entityDelta: {},
			// refs: {},
			// refsChangeRequestId: null,
			// errorMessages: {},
			// textFieldProps: {
			// 	appendIcon: 'mdi-calendar-clock',
			// 	dense: this.dense,
			// },
			callbackError: null,
			callbackErrorMessage: null,
			callbackErrorDetails: false,
			action: 'view',
			actionProgress: false,
			cellsArray: [],
			cellsArrayServerValidationCheck: [],
			// lookups: {},
			lookupKey: Math.random(),
			pickFromNameFields: [],
			pickNameFromReferenceMap: {},
			rowGroups: {},
			rowGroupsDetails: {},
			subResourceParentKeyMap: {},
			// alertMap: {},
			saveButtonDisabled: true,
			// originalEntity: null,
			nonFlatOnView: 'Disabled',
			referenceGroups: {},
			hiddenReferenceGroupItems: {},
			recognizedType: null,
			duplicateCheckFields: [],
			duplicates: [],
			loadingDuplicates: false,
			duplicateCheckPerformed: false,
			maxNumberOfCols: 1,
			fieldViewPortWidth: 350,
			minFormWidth: 350,
		};
	},
	computed: {
		computedCustomRows() {
			return this.cellsArray.filter((el) => ['custom', 'customNotValidated'].includes(el.type));
		},
		computedCustomViewRows() {
			return this.fields.formRows.filter((el) => {
				return el.type === 'custom';
			});
		},
		computedDense() {
			return this.dense || this.filledInputs;
		},
		computedParallelModification() {
			return (
				this?.inputEntity?.['lockedByChangeRequestId'] &&
				this.getSelectedChangeRequestId !== this?.inputEntity?.['lockedByChangeRequestId']
			);
		},
		computedParallelModificationMessage() {
			return this.$t('app.notification.PARALLEL_MODIFICATION', {
				entityName: this.inputEntity.name,
				entityType: this.inputEntity.type,
				crName: this.getChangeRequestById(this.inputEntity['lockedByChangeRequestId'])?.name,
			});
		},
		...mapGetters('applicationState', {
			getTextMaxLength: 'getTextMaxLength',
			getSubModule: 'getSubModule',
		}),
		...mapState('versioning', ['selectedChangeRequest']),
		...mapState('config', {
			defaultConfiguration: 'defaultConfiguration',
		}),
		...mapGetters('config', {
			getDefaultConfigurationValueByName: 'getDefaultConfigurationValueByName',
			getLocaleConfiguration: 'getLocaleConfiguration',
			getLocaleConfigurationArray: 'getLocaleConfigurationArray',
			getPrimaryLocale: 'getPrimaryLocale',
		}),
		...mapGetters('versioning', {
			getChangeRequestById: 'getChangeRequestById',
			getSelectedChangeRequest: 'getSelectedChangeRequest',
			getSelectedChangeRequestId: 'getSelectedChangeRequestId',
		}),
		...mapGetters('dictionary', {
			getDictionaryListValues: 'getDictionaryListValues',
			getDictionaryListValueText: 'getDictionaryListValueText',
		}),
		...mapGetters('permission', ['isUserAllowedToChangeField', 'isUserAllowedToChangeForm']),
		...mapGetters('changeRequest', ['getChangeRequest']),
	},
	watch: {
		actionOverride() {
			this.action = this.actionOverride;
		},
		detailsFieldsName() {
			this.initFormConfiguration();
			this.initEntity();
		},
		inputEntity() {
			if (this.action === 'view') {
				this.initFormConfiguration();
			}
			this.initEntity();
		},
		defaultValues: {
			handler() {
				this.initEntityDefaultValuesPostProcessor();
			},
			deep: true,
		},
		draftValues: {
			handler() {
				this.initDraftValuesPostProcessor();
			},
			deep: true,
		},
		rowGroups: {
			handler(newValue, oldValue) {
				this.$emit('row-groups-changed', newValue, oldValue);
			},
			deep: true,
			immediate: true,
		},
	},
	created() {
		this.tid = uuidv4();
		this.initFormConfiguration();
		this.initEntity();
	},
	beforeDestroy() {
		EventBus.$off('reference-updated', () => {});
	},
	methods: {
		getEntityValue(formField, restrictedValues) {
			if (isEmpty(formField)) return null;
			let result;

			let tempPath;
			if (this.isFormFieldExtended(formField)) {
				tempPath = `${formField.value}[0]`;
			} else {
				tempPath = formField.value;
			}

			if (['localized-text-input', 'localized-text-description'].includes(formField.type)) {
				tempPath = `${tempPath}.${this.selectedLocale}`;
			}

			result = get(this.entity, tempPath);

			if (restrictedValues && result) {
				let found = restrictedValues.some((val) => {
					return val.id === result.id;
				});
				if (!found) result = undefined;
			}

			return result;
		},
		setEntityValue(formField, value) {
			let tempPath;
			if (this.isFormFieldExtended(formField)) {
				tempPath = `${formField.value}[0]`;
			} else {
				tempPath = formField.value;
			}

			let tempVal;
			if (formField.type === 'number-input' || formField.type === 'number') {
				tempVal = value !== null && value !== undefined && value !== '' ? Number(value) : null;
			} else {
				tempVal = value;
			}

			if (['localized-text-input', 'localized-text-description'].includes(formField.type)) {
				tempVal = value;
				tempPath = `${tempPath}.${this.selectedLocale}`;
			}

			set(this.entity, tempPath, tempVal);

			if (this.action === 'edit') {
				if (this.isFormFieldExtended(formField)) {
					set(this.entityDelta, 'extendedParameters', {
						...this.simpleGetter('extendedParameters'),
					});
					set(this.entityDelta, tempPath, tempVal);
				} else if (formField.value.includes('.')) {
					let objectPath = formField.value.split('.')[0];
					let object = this.simpleGetter(objectPath);
					set(this.entityDelta, objectPath, object);
				} else {
					set(this.entityDelta, tempPath, tempVal);
				}

				// Todo: Right approach is to re-check reference type here.

				let checkReferenceGroup = find(this.cellsArray, ['value', formField.value]);

				if (checkReferenceGroup?.pickTypeFrom && value !== null && value !== undefined) {
					if (!this.getEntityValue(checkReferenceGroup?.pickTypeFrom)) {
						this.simpleSetter(
							checkReferenceGroup.pickTypeFrom,
							this.referenceGroups[checkReferenceGroup.pickTypeFrom]
						);
					}
				}
			}

			if (this.action === 'create') {
				if (formField.value === 'name') {
					if (this.pickFromNameFields && this.pickFromNameFields.length > 0) {
						for (const el of this.pickFromNameFields) {
							let tempPickPath;
							if (this.isFormFieldExtended(el)) {
								tempPickPath = `${el.value}[0]`;
							} else {
								tempPickPath = el.value;
							}
							set(this.entity, tempPickPath, tempVal);
						}
					}
				}
			}

			this.$emit('input', {
				[formField.value]: value,
			});

			this.setterPostProcessor(formField, value);
		},
		deleteEntityValue(formField, rowChanged = false) {
			if (formField.defaultValue && rowChanged) {
				if (formField.changeRowDefaultValue) {
					this.simpleSetter(formField.value, formField.defaultValue);
				}
				this.setterPostProcessor(formField, this.entity[formField.value]);
			} else {
				delete this.entity[formField.value];
				this.setterPostProcessor(formField, null);
			}
		},
		simpleGetter(path, limitValues) {
			return this.getEntityValue({ value: path }, limitValues);
		},
		simpleSetter(path, value) {
			let temp = find(this.cellsArray, ['value', path]);
			this.setEntityValue(temp ? temp : { value: path }, value);
		},
		simpleDeleter(path) {
			this.deleteEntityValue({ value: path });
		},
		setterPostProcessor(formField, value) {
			// Handle reference group selector change
			if (formField.referenceGroupSelector) {
				if (
					this.defaultValues &&
					this.defaultValues[formField.referenceGroup] &&
					this.defaultValues[formField.referenceGroup] === value
				) {
				} else {
					if (formField.referenceGroupSelectorValue) {
						this.simpleSetter(formField.referenceGroupSelectorValue, null);
					} else if (formField.referenceGroupSelectorValues) {
						for (let val of formField.referenceGroupSelectorValues) {
							this.simpleSetter(val, null);
						}
					}
				}

				let tempReferencesToHide = {};
				formField.values
					.filter((el) => el.value !== value)
					.forEach((el) => {
						tempReferencesToHide[el.value] = true;
					});

				this.hiddenReferenceGroupItems = cloneDeep({
					...this.hiddenReferenceGroupItems,
					[formField.referenceGroup]: cloneDeep(tempReferencesToHide),
				});
			}

			if (formField['nullifyIfTrue'] && value === true) {
				for (let key of formField['nullifyIfTrue']) {
					if (this.action === 'create') {
						this.simpleDeleter(key);
					} else if (this.action === 'edit') {
						this.simpleSetter(key, null);
					}
				}
			}

			if (formField['nullifyIfFalse'] && value === false) {
				for (let key of formField['nullifyIfFalse']) {
					if (this.action === 'create') {
						this.simpleDeleter(key);
					} else if (this.action === 'edit') {
						this.simpleSetter(key, null);
					}
				}
			}

			if (
				formField['nullifyIfValueIs'] &&
				formField['nullifyIfValueIs']?.['targets'] &&
				(formField['nullifyIfValueIs']?.['value'] === value ||
					formField['nullifyIfValueIs']?.['values'])
			) {
				let nullify = false;
				if (formField['nullifyIfValueIs']?.['value'] === value) {
					nullify = true;
				}
				for (let key of formField['nullifyIfValueIs']['values']) {
					if (key === value) {
						nullify = true;
						break;
					}
				}
				if (nullify) {
					for (let key of formField['nullifyIfValueIs']['targets']) {
						if (this.action === 'create') {
							this.simpleDeleter(key);
						} else if (this.action === 'edit') {
							this.simpleSetter(key, null);
						}
					}
				}
			}

			this.setterPostProcessorNullification(formField);

			this.dynamicNullifyFunction(
				formField,
				this.action,
				this.entity,
				this.entityDelta,
				this.simpleSetter
			);

			if (
				this.duplicateCheckFields?.length > 0 &&
				!!this.duplicateCheckFields.find((el) => el.value === formField.value)
			) {
				this.duplicateCheckPerformed = false;
			}
		},
		setterPostProcessorNullification(formField) {
			let cells = this.cellsArray.filter(
				(el) => !!el['nullifyIf'] && el['value'] !== formField['value']
			);
			for (let field of cells) {
				if (field['nullifyIf'].includes(formField.value)) {
					let res = this.entityMatcher(field['nullifyIf']);

					if (res) {
						let currentValue = get(this.entity, field.value);
						if (currentValue !== null && currentValue !== undefined) {
							if (this.action === 'create') {
								if (field.defaultValue !== null && field.defaultValue !== undefined) {
									this.simpleSetter(field.value, field.defaultValue);
								} else {
									this.simpleDeleter(field.value);
								}
							} else if (this.action === 'edit') {
								if (field.defaultValue !== null && field.defaultValue !== undefined) {
									this.simpleSetter(field.value, field.defaultValue);
								} else {
									this.simpleSetter(field.value, null);
								}
							}
						}
					}
				}
			}
		},
		setterPostProcessorNameGeneration(formField, blurFn) {
			if (this.action === 'create' && this.entityNameGenerationFn) {
				let name = this.entityNameGenerationFn(this.entity, this.entityDelta);
				this.simpleSetter('name', name);
				blurFn && blurFn();
			}
		},
		entityMatcher(expression) {
			let temptEntity = this.entity;

			if (expression?.includes('__ACTION__')) {
				temptEntity = {
					...temptEntity,
					__ACTION__: this.action,
				};
			}

			let res = matchme(temptEntity, expression);
			return res;
		},
		initFormConfiguration(changeAction) {
			let tempMaxNumberOfCols = 1;
			this.cellsArray = cloneDeep([]);
			this.cellsArrayServerValidationCheck = cloneDeep([]);
			this.duplicateCheckFields = cloneDeep([]);

			if (this.actionOverride && !changeAction) {
				this.action = this.actionOverride;
			}

			const fieldList = this.hasOverrideField
				? this.updatedFieldsName
				: cloneDeep(ConfigurationFactory.get(this.detailsFieldsName, 'ui'));
			this.fields = this.detailsFieldsOverride ? this.detailsFieldsOverride : fieldList;

			for (const formRow of this.fields.formRows) {
				if (formRow?.formRowCols?.length > tempMaxNumberOfCols) {
					tempMaxNumberOfCols = formRow.formRowCols.length;
				}

				for (const formCol of formRow.formRowCols) {
					for (const formField of formCol.formFields) {
						this.cellsArray.push({
							...formField,
							_row: formRow,
							_col: formCol,
						});
						if (formField?.serverValidationAction) {
							this.cellsArrayServerValidationCheck.push({
								formFieldName: formField.value,
								currentValue: null,
								valid: true,
								cellsArrayIdx: this.cellsArray.length - 1,
							});
						}

						this.initFormConfigurationReferenceGroupPostProcessor(formField);
						this.initFormConfigurationDuplicateCheckFields(formField);
					}
				}

				this.initFormConfigurationRowGroupPostProcessor(formRow);
			}

			this.maxNumberOfCols = tempMaxNumberOfCols;

			switch (this.maxNumberOfCols) {
				case 1:
					this.minFormWidth = this.maxNumberOfCols * (this.fieldViewPortWidth + 150);
					break;
				case 2:
					this.minFormWidth = this.maxNumberOfCols * (this.fieldViewPortWidth + 50);
					break;
				default:
					this.minFormWidth = this.maxNumberOfCols * this.fieldViewPortWidth;
					break;
			}

			this.initFormConfigurationBulkEditingModePostProcessor();
		},
		initFormConfigurationBulkEditingModePostProcessor() {
			if (this.bulkEditingMode) {
				this.fields = cloneDeep([]);
				let bulkEditFields = this.cellsArray
					.filter((el) => el['bulkEdit'] === true)
					.filter((el) => !el['subResourceParentKey'])
					.map((el) => {
						delete el['vee'];
						if (el['bulkVee']) {
							el['vee'] = el['bulkVee'];
						}

						return el;
					});
				this.fields = {
					formRows: [
						{
							formRowCols: [
								{
									formFields: bulkEditFields,
								},
							],
						},
					],
				};
			}
		},
		initFormConfigurationRowGroupPostProcessor(formRow) {
			if (formRow.rowGroupItem !== null && formRow.rowGroupItem !== undefined) {
				let rowGroupContent = [];
				for (let col of formRow.formRowCols) {
					for (let field of col.formFields) {
						rowGroupContent.push(field.value);
					}
				}

				let path = `${formRow.rowGroup}.${formRow.rowGroupItem}`;

				set(this.rowGroupsDetails, path, rowGroupContent);
			}

			if (formRow.rowGroupSelector) {
				if (this.action === 'create') {
					set(this.rowGroups, formRow.rowGroup, formRow.rowGroupItemDefault);
					this.rowGroups = cloneDeep(this.rowGroups);
				} else {
					this.supplementaryRowGroupResetHandler(formRow);
				}
			}
		},
		initFormConfigurationReferenceGroupPostProcessor(formField) {
			if ((this.action === 'edit' || this.action === 'view') && formField.referenceGroupSelector) {
				this.supplementaryReferenceGroupResetHandler(formField);
			}
		},
		initFormConfigurationDuplicateCheckFields(formField) {
			if (formField['isDuplicateCheck']) {
				this.duplicateCheckFields.push(formField);
			}
		},
		initEntity() {
			if (this.action === 'create') {
				this.entity = cloneDeep({});

				// Inject parent entity data
				if (this.parentEntityIdKey && this.parentEntityId) {
					this.simpleSetter(this.parentEntityIdKey, this.parentEntityId);
				}

				// Process fields
				for (let field of this.cellsArray) {
					// Verifies if the form has different rows and if the current field is part of the first form row group. If yes, it skips the current for iteration from cellsArray, preventing the field from being initialized.
					// This is required to not apply the incorrect default values from other rows on the first row
					if (
						field?._row &&
						field._row.rowGroup === Object.keys(this.rowGroups)[0] &&
						field._row.rowGroupItem !== this.rowGroups[Object.keys(this.rowGroups)[0]]
					) {
						continue;
					}
					this.initEntityFieldPostProcessor(field);
				}

				// Set up default values
				this.initDraftValuesPostProcessor();
				this.initEntityDefaultValuesPostProcessor();
				this.initEntityReplaceUndefinedOnNullInEntityFieldsPostProcessor();
				this.$emit('entity-initiated', this.entity);
			} else if (this.action === 'edit') {
				this.recognizedType = cloneDeep(this.inputEntity?.type);
				this.entity = cloneDeep(this.inputEntity);
				this.initEntityReplaceUndefinedOnNullInEntityFieldsPostProcessor();
			} else if (this.action === 'view') {
				this.recognizedType = cloneDeep(this.inputEntity?.type);
				this.entity = cloneDeep(this.inputEntity);

				if (this.defaultValues?.length) {
					for (let key of Object.keys(this.defaultValues)) {
						if (this.entity[key] === null || this.entity[key] === undefined) {
							this.entity[key] = this.defaultValues[key];
						}
					}
				}
			}
		},
		initEntityFieldPostProcessor(formField) {
			if (this.action === 'create') {
				// Init global default values
				if (formField.defaultConfigurationKey) {
					let globalDefaultValue = this.getDefaultConfigurationValueByName(
						formField.defaultConfigurationKey
					);
					if (globalDefaultValue) {
						this.setEntityValue(formField, globalDefaultValue);
					}
				}

				// Init default values
				if (formField.defaultValue !== null && formField.defaultValue !== undefined) {
					if (['dateTime-input', 'date-input', 'time-input'].includes(formField.type)) {
						if (formField.defaultValue === '@current') {
							switch (formField.type) {
								case 'dateTime-input':
									this.setEntityValue(formField, this.$moment().format());
									break;
								case 'date-input':
									this.setEntityValue(formField, this.$moment().format(Formatters.DATE_FORMAT));
									break;
								case 'time-input':
									this.setEntityValue(formField, this.$moment().format(Formatters.TIME_FORMAT));
							}
						} else {
							if (this.$moment(formField.defaultValue, Formatters.DATE_TIME_FORMAT).isValid()) {
								const defaultTimezone = this.getDefaultConfigurationValueByName('defaultTimezone');

								if (defaultTimezone) {
									this.setEntityValue(
										formField,
										this.$moment(formField.defaultValue)
											.tz(defaultTimezone)
											.format(Formatters.DATE_FORMAT)
									);
								} else {
									this.setEntityValue(formField, formField.defaultValue);
								}
							} else {
								console.error('Cannot set default timestamp value', formField);
							}
						}
					} else {
						this.setEntityValue(formField, formField.defaultValue);
					}
				}

				// Add field with pick from name value
				if (formField.pickFromName) {
					this.pickFromNameFields.push(formField);
				}
			}
		},
		initEntityDefaultValuesPostProcessor() {
			if (this.defaultValues) {
				for (let key of Object.keys(this.defaultValues)) {
					if (this.simpleGetter(key) == null) this.simpleSetter(key, this.defaultValues[key]);
				}
			}
		},
		initDraftValuesPostProcessor() {
			if (this.draftValues) {
				for (let key of Object.keys(this.draftValues)) {
					this.simpleSetter(key, this.draftValues[key]);
				}
			}
		},
		initEntityReplaceUndefinedOnNullInEntityFieldsPostProcessor() {
			for (const [key, value] of Object.entries(this.entity)) {
				if (isObject(value) && key !== 'changeSet') {
					//todo: temporary solution, when we change CR model, we shouldn't use it in  entity
					continue;
				}

				if (value === undefined) {
					this.simpleSetter(key, null);
				}

				if (!find(this.cellsArray, ['value', key]) && key !== 'extendedParameters') {
					this.simpleDeleter(key);
				}
			}
		},
		reInitEntity() {
			if (this.inputEntity) {
				this.recognizedType = cloneDeep(this.inputEntity?.type);
				this.entity = cloneDeep(this.inputEntity);
			}
		},
		isFormFieldHidden(detailsField) {
			if (detailsField['showIfSubModule']) {
				if (!this.getSubModule(detailsField['showIfSubModule'])) return true;
			}
			if (detailsField['hideIfSubModule']) {
				if (this.getSubModule(detailsField['hideIfSubModule'])) return true;
			}

			if (detailsField['hideIf']) {
				let res = this.entityMatcher(detailsField['hideIf']);
				return res;
			}

			// Dynamic
			let dynamicHide = get(this.dynamicHideConfig, detailsField.value);
			if (dynamicHide !== null && dynamicHide !== undefined) {
				const dynamicHideResult = !dynamicHide(this.entity);
				return dynamicHideResult;
			}

			let dynamicHideAndNullify = get(this.dynamicHideAndNullifyConfig, detailsField.value);
			if (dynamicHideAndNullify !== null && dynamicHideAndNullify !== undefined) {
				let dynamicHideAndNullifyResult = !dynamicHideAndNullify(this.entity);

				if (dynamicHideAndNullifyResult === true) {
					if (this.action === 'create') {
						if (detailsField.vee && detailsField.vee.includes('required')) {
							if (detailsField.defaultValue !== null && detailsField.defaultValue !== undefined) {
								this.setEntityValue(detailsField, detailsField.defaultValue);
							}
						} else {
							this.deleteEntityValue(detailsField);
						}
					} else if (this.action === 'edit') {
						if (detailsField.vee && detailsField.vee.includes('required')) {
							if (detailsField.defaultValue !== null && detailsField.defaultValue !== undefined) {
								this.setEntityValue(detailsField, detailsField.defaultValue);
							}
						} else {
							this.setEntityValue(detailsField, null);
						}
					}
				}

				return dynamicHideAndNullifyResult;
			}

			return this.dynamicHideFunction(detailsField, this.action, this.entity, this.entityDelta);
		},
		isRowColsNotEmpty(formRowCols, hideIfEmpty) {
			return hideIfEmpty
				? formRowCols.some((formCol) =>
						formCol.formFields.some(
							(formField) =>
								(this.action !== 'create' || !formField.hideOnCreate) &&
								!formField.hidden &&
								!this.isFormFieldHidden(formField)
						)
				  )
				: true;
		},
		/**
		@Deprecated - readonly feature is not going to be used due to overlap with disabled
		 **/
		isDetailsFieldReadOnly(detailsField) {
			return false;
		},
		isDetailsFieldDisabled(detailsField) {
			if (this.getChangeRequest?.isValidUser !== undefined && !this.getChangeRequest?.isValidUser)
				return true;

			// Moved from R/O
			if (this.action === 'view') {
				return true;
			}

			// Scenario: parent entity can be neither selected on create nor edited
			if (detailsField.value === this.parentEntityIdKey) {
				return true;
			}

			// Scenario: field can never be edited (e.g. unchangeable default value)
			if (detailsField.alwaysDisabled) return true;

			// Scenario: field is PK or part or PK and can't be edited (e.g. dictionary value, product specification id)
			if (detailsField.notEditable && this.action !== 'create') return true;

			// Scenario: field can't be changed according to user permission
			if (
				!detailsField.dynamic &&
				!this.isUserAllowedToChangeField(
					this.detailsFieldsName,
					detailsField.value,
					this.scenario,
					this.tabRestriction
				)
			) {
				return true;
			}

			if (detailsField.dynamic && !this.isUserAllowedToChangeForm(this.detailsFieldsName)) {
				return true;
			}

			if (
				this.action === 'edit' &&
				!detailsField.editableIfActive &&
				this.inputEntity?.changeRequestId
			) {
				let tempChangeRequest = this.getChangeRequestById(this.inputEntity.changeRequestId);
				if (tempChangeRequest.branch.isActive) {
					return true;
				}
				if (this.inputEntity?.version && this.inputEntity?.version !== 1) {
					return true;
				}
			}

			// Scenario: default values cannot be edited Todo: double-check where and why this is used
			if (this.defaultValues && this.defaultValuesLocked) {
				if (
					this.defaultValues[detailsField.value] !== null &&
					this.defaultValues[detailsField.value] !== undefined
				) {
					return true;
				}
			}

			if (detailsField['disableIf']) {
				const res = this.entityMatcher(detailsField['disableIf']);
				return res;
			}

			if (detailsField['disableIfSubModule']) {
				if (this.getSubModule(detailsField['disableIfSubModule'])) return true;
			}

			let dynamicDisable = get(this.dynamicDisabledConfig, detailsField.value);

			if (dynamicDisable !== null && dynamicDisable !== undefined) {
				let dynamicDisableResult = !dynamicDisable(this.entity);
				return dynamicDisableResult;
			}

			let dynamicDisableAndNullify = get(this.dynamicDisableAndNullifyConfig, detailsField.value);
			if (dynamicDisableAndNullify !== null && dynamicDisableAndNullify !== undefined) {
				let dynamicDisableAndNullifyResult = !dynamicDisableAndNullify(this.entity);

				if (dynamicDisableAndNullifyResult === true) {
					if (this.action === 'create') {
						if (detailsField.vee && detailsField.vee.includes('required')) {
							if (detailsField.defaultValue !== null && detailsField.defaultValue !== undefined) {
								this.setEntityValue(detailsField, detailsField.defaultValue);
							} else {
								console.error(
									'Disable and nullify. Trying to nullify mandatory field without default value:',
									detailsField
								);
							}
						} else {
							this.deleteEntityValue(detailsField);
						}
					} else if (this.action === 'edit') {
						if (detailsField.vee && detailsField.vee.includes('required')) {
							if (detailsField.defaultValue !== null && detailsField.defaultValue !== undefined) {
								this.setEntityValue(detailsField, detailsField.defaultValue);
							} else {
								console.error(
									'Disable and nullify. Trying to nullify mandatory field without default value:',
									detailsField
								);
							}
						} else {
							this.setEntityValue(detailsField, null);
						}
					}
				}

				return dynamicDisableAndNullifyResult;
			}

			return this.dynamicDisableFunction(detailsField, this.action, this.entity, this.entityDelta);
		},
		isFormFieldExtended(formField) {
			return formField.value.startsWith('extendedParameters.') || formField.isExtended === true;
		},
		isRowGroupDisabled(rowGroup) {
			if (this.action === 'view') {
				return true;
			}

			if (rowGroup['rowGroupDisableOnEdit'] && this.action === 'edit') {
				return true;
			}

			return false;
		},
		isRowGroupItemHidden(rowGroupItem) {
			const dynamicHide = get(this.dynamicHideConfig, rowGroupItem.value);
			if (dynamicHide !== null && dynamicHide !== undefined) {
				let dynamicHideResult = dynamicHide(this.entity);
				return dynamicHideResult;
			}

			return this.dynamicHideFunction(rowGroupItem, this.action, this.entity, this.entityDelta);
		},
		handleEntityChange(formField) {
			this.$emit('entity-updated', this.entity);
			if (formField) {
				this.$emit('entity-updated-delta', {
					formFieldValue: formField.value,
					entityDelta: this.entityDelta,
				});
				this.$emit('entity-updated-field', {
					formFieldValue: formField.value,
					entity: this.entity,
				});
			} else {
				this.$emit('entity-updated-delta', this.entityDelta);
			}
			this.handleUnlockSaveButton();

			this.$refs.observer?.validate()?.then((_) => {
				//WA for bug, entity-date-time not validated with one call of validate()
				this.$refs.observer?.validate()?.then((validationResult) => {
					this.$emit('entityUpdatedForWizard', {
						entity: this.entity,
						invalid: !validationResult,
					});

					this.$emit('entity-updated-with-validators', {
						entity: this.entity,
						validation: this.$refs.observer.flags,
					});

					if (!validationResult) {
						this.$emit('entityFormIsInvalid', !validationResult);
					}
				});
			});

			if (
				formField?.serverValidationAction &&
				this.inputEntity &&
				this.entityDelta[formField.value] !== this.inputEntity[formField.value]
			) {
				this.sendServerValidation(formField);
			}

			this.cellsArrayServerValidationCheck?.forEach((cell) => {
				if (!cell.valid) {
					this.sendServerValidation(this.cellsArray[cell.cellsArrayIdx]);
				}
			});

			// Todo: handle multiple parallel request
		},
		/**
		@Deprecated - readonly feature is not going to be used due to overlap with disabled
		 **/
		handleReadOnlyWarning(field, event) {
			// if (this.action === 'view') {
			// 	this.$emit('raiseReadOnlyWarning');
			// }
		},
		handleResetChanges() {
			if (this.action === 'edit') {
				this.entity = cloneDeep(this.inputEntity);
				this.entityDelta = cloneDeep({});
				// Todo: not part of stack
				this.resetCallbackErrors();
				this.resetRowGroups();
				this.resetReferenceGroups();
				this.handleUnlockSaveButton();
				this.$emit('resetChanges', cloneDeep(this.entity));
			} else {
				this.initEntity();
			}
		},
		handleResetEntityDelta() {
			this.entityDelta = cloneDeep({});
			this.$emit('entity-updated-delta', this.entityDelta);
		},
		handleUnlockSaveButton() {
			if (
				this.entityDelta !== null &&
				this.entityDelta !== undefined &&
				!isEqual(this.entityDelta, {})
			) {
				this.saveButtonDisabled = false;
			} else {
				this.saveButtonDisabled = true;
			}
		},
		handleRowGroupChange(formRow, value) {
			set(this.rowGroups, formRow.rowGroup, value);
			this.rowGroups = cloneDeep(this.rowGroups);

			let impactedFields = filter(this.cellsArray, ['_row.rowGroup', formRow.rowGroup]);
			for (let impField of impactedFields) {
				// If the rowGroupItem is the same as the value selected, all of its form fields will be loaded to correctly apply their respective default values, regardless of the current action value, since they're not all being loaded in the first load as before.
				if (impField._row.rowGroupItem === value) {
					this.setEntityValue(impField, impField.defaultValue || null);
				}
			}

			// Todo: Out of stack
			this.handleEntityChange();
		},
		handleCreateReferenceEntity(event) {
			this.$emit('create-reference-entity', {
				...event,
				tid: this.tid,
			});
		},
		resetCallbackErrors() {
			this.callbackError = null;
			this.callbackErrorMessage = null;
		},
		resetRowGroups() {
			for (let formRow of filter(this.fields.formRows, ['rowGroupSelector', true])) {
				if (this.action === 'edit') {
					this.supplementaryRowGroupResetHandler(formRow);
				}
			}
		},
		resetReferenceGroups() {
			for (let formField of filter(this.cellsArray, ['referenceGroupSelector', true])) {
				this.supplementaryReferenceGroupResetHandler(formField);
			}
		},
		supplementaryRowGroupResetHandler(formRow) {
			let value;
			for (let item of formRow.rowGroupItems) {
				if (get(this.inputEntity, item.value)) {
					//Todo: No the best solution with input entity getter
					value = item.value;
				}
			}
			if (value) {
				set(this.rowGroups, formRow.rowGroup, value);
			} else {
				set(this.rowGroups, formRow.rowGroup, formRow.rowGroupItemDefault);
			}

			this.rowGroups = cloneDeep(this.rowGroups);
		},
		supplementaryReferenceGroupResetHandler(formField) {
			for (let refGroupValue of formField.values) {
				if (refGroupValue.value !== get(this.inputEntity ?? this.entity, formField.value)) {
					set(
						this.hiddenReferenceGroupItems,
						`${formField.referenceGroup}.${refGroupValue.value}`,
						true
					);
				} else {
					set(
						this.hiddenReferenceGroupItems,
						`${formField.referenceGroup}.${refGroupValue.value}`,
						false
					);
				}
			}
		},
		computedFieldName(field) {
			if (field.vee) {
				if (field.vee.includes('required') || field.vee.includes('oneOfValidation')) {
					return `${this.$t(`app.dynamic.fields.${field.text}`)}*`;
				} else {
					return this.$t(`app.dynamic.fields.${field.text}`);
				}
			} else {
				return this.$t(`app.dynamic.fields.${field.text}`);
			}
		},
		computedListValues(formField) {
			let result;
			if (this.action === 'create') {
				result = this.getDictionaryListValues(formField.listName, true);
			} else {
				result = this.getDictionaryListValues(formField.listName);
			}
			return FormConfigurationFilterParser.parseAndCompute(formField.filterExpression, result);
		},
		/**
		 @Deprecated - nothing found in configs
		 */
		computedPrefixValue(field) {
			if (field.prefix) {
				return field.prefix;
			} else if (field.prefixStoreGetter) {
				return this.$store.getters[field.prefixStoreGetter];
			} else {
				return null;
			}
		},
		/**
		 @Deprecated - nothing found in configs
		 */
		computedSuffixValue(field) {
			if (field.suffix) {
				return field.suffix;
			} else if (field.suffixStoreGetter) {
				return this.$store.getters[field.suffixStoreGetter];
			} else {
				return null;
			}
		},
		computedInputBackgroundColor(formField) {
			if (this.highlightFormFieldEntity) {
				if (
					!isEqual(
						this.highlightFormFieldEntity[formField.value],
						this.inputEntity[formField.value]
					)
				) {
					return '#EBFAFD';
				}
			}
			return this.inputsBackgroundColor;
		},
		actionEditEntity() {
			this.resetCallbackErrors();

			if (this.entity) {
				this.action = 'edit';
				this.initFormConfiguration(true);
				this.initEntity();
				this.$emit('actionEditEntity', this.entity);
			} else {
				this.$emit('actionEditEntityError', 'Entity is null');
			}
		},
		actionCreateEntity() {
			this.resetCallbackErrors();
			this.$refs.observer.reset();
			this.$refs.observer.validate().then((validationResult) => {
				if (validationResult) {
					if (this.entity) {
						let externalValidation = this.validateEntityCreation(this.entity);
						if (externalValidation.valid === false) {
							EventBus.$emit('global-error', externalValidation.message);
							return;
						}

						if (this.entityRepositoryName) {
							this.actionProgress = true;
							try {
								RepositoryFactory.get(this.entityRepositoryName)
									.create(this.entity, this.parentEntityId)
									.then((response) => {
										this.$emit('entityCreatedOriginal', this.entity);
										this.$emit('entityCreated', Object.assign({}, response.data));
										EventBus.$emit('entity-created', cloneDeep(response.data));
										if (this.resetOnCreated) {
											this.initEntity();
											this.$refs.observer.reset();
										} else {
											this.entity = Object.assign({}, response.data);
											this.entity = Object.assign({}, this.entity, this.formatDateTimeEntity);
										}

										// 22.1 Refresh stored entity
										let type = this.permissionType ? this.permissionType : this.recognizedType;
										if (type) {
											if (TypeMetaFactory.getMeta(type).stored) {
												this.$store.dispatch('catalog/refreshReferenceByType', type);
											}
										}

										this.actionProgress = false;
									})
									.catch((error) => {
										//Todo: fix bug with error details
										this.callbackError = error;
										this.callbackErrorMessage = error.message;
										this.actionProgress = false;
										EventBus.$emit('global-error', error);
									})
									.finally((_) => {
										this.actionProgress = false;
									});
							} catch (exception) {
								EventBus.$emit('global-error', exception);
							}
						} else {
							this.$emit('entityCreationDelegate', this.entity);
						}
					}
				} else {
					this.$emit('actionCreateEntityError', 'Entity is not valid');
				}
			});
		},
		actionSaveEntity() {
			this.resetCallbackErrors();
			this.$refs.observer?.reset();
			this.$refs.observer?.validate().then((validationResult) => {
				if (validationResult) {
					let externalValidation = this.validateEntityUpdate(this.entity);
					if (externalValidation.valid === false) {
						EventBus.$emit('global-error', externalValidation.message);
						return;
					}

					if (this.entityRepositoryName) {
						if (this.entity && (this.entity[this.entityIdKey] || this.entity.name)) {
							let updateKey = this.entity[this.entityIdKey]
								? this.entity[this.entityIdKey]
								: this.entity.name;

							this.actionProgress = true;
							try {
								RepositoryFactory.get(this.entityRepositoryName)
									.update(updateKey, this.entityDelta, this.parentEntityId)
									.then((response) => {
										this.$emit('entitySavedOriginal', this.entity);
										this.entity = Object.assign({}, response.data);
										this.entity = Object.assign({}, this.entity, this['formatDateTimeEntity']);
										this.entityDelta = Object.assign({}, {});
										this.action = 'view';
										this.$emit('entitySaved', this.entity);
										EventBus.$emit('entity-updated', cloneDeep(response.data));

										// 22.1 Refresh stored entity
										let type = this.permissionType ? this.permissionType : this.recognizedType;
										if (type) {
											if (TypeMetaFactory.getMeta(type).stored) {
												this.$store.dispatch('catalog/refreshReferenceByType', type);
											}
										}

										this.actionProgress = false;
									})
									.catch((error) => {
										this.callbackError = error;
										this.callbackErrorMessage = error.message;
										this.actionProgress = false;
										EventBus.$emit('global-error', error);
									})
									.finally((_) => {
										this.actionProgress = false;
									});
							} catch (exception) {
								EventBus.$emit('global-error', exception);
							}
						} else {
							this.$emit('actionSaveEntityError', 'Entity data is incomplete');
						}
					} else {
						this.$emit('entitySavingDelegate', this.entity);
						this.$emit('entitySavingDelegateDelta', {
							entity: this.entity,
							patch: cloneDeep(this.entityDelta),
						});
						this.entityDelta = Object.assign({}, {});
					}
				} else {
					this.$emit('actionSaveEntityError', 'Entity is not valid');
				}
			});
		},
		actionDiscardCreateEditEntity() {
			this.resetCallbackErrors();

			this.initFormConfiguration();
			this.reInitEntity();

			this.action = this.actionOverride ? this.actionOverride : 'view';

			this.saveButtonDisabled = true;

			this.$emit('actionDiscardCreateEditEntity');
		},
		actionDuplicateCheck() {
			if (this.entityRepositoryName) {
				let filter = generateFilterQueryFromEntity(this.entity, this.duplicateCheckFields);
				if (filter) {
					this.loadingDuplicates = true;
					RepositoryFactory.get(this.entityRepositoryName)
						.list({
							parentId: this.parentEntityId,
							filter: filter,
							changeRequestId: this.getSelectedChangeRequestId,
							fetchMode: 'mergedChangeRequest',
						})
						.then((response) => {
							this.duplicateCheckPerformed = true;
							this.duplicates = response.data;
						})
						.catch((error) => {
							EventBus.$emit('global-error', error);
						})
						.finally(() => {
							this.loadingDuplicates = false;
						});
				}
			} else {
				let filter = generateFilterQueryFromEntity(this.entity, this.duplicateCheckFields);
				this.$emit('entityDuplicateCheckDelegate', {
					entity: this.entity,
					query: filter,
					fields: this.duplicateCheckFields,
				});
			}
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
		getFieldLengthOverride(detailsField, length) {
			if (length === 1) {
				return this.getTextMaxLength * 2;
			}
			return this.getTextMaxLength;
		},
		expandRow(index) {
			this.fields.formRows[index]['collapse'] = false;
			if (this.fields.formRows[index].rowGroupSelector) {
				this.fields.formRows = this.fields.formRows.map((item) =>
					item['rowGroup'] === this.fields.formRows[index]['rowGroup']
						? { ...item, collapse: false }
						: item
				);
			}
			this.$forceUpdate();
		},
		collapseRow(index) {
			this.fields.formRows[index]['collapse'] = true;
			if (this.fields.formRows[index].rowGroupSelector) {
				this.fields.formRows = this.fields.formRows.map((item) =>
					item['rowGroup'] === this.fields.formRows[index]['rowGroup']
						? { ...item, collapse: true }
						: item
				);
			}
			this.$forceUpdate();
		},
		editFieldConfiguration(fieldId, parameterName, value, inject = true) {
			for (let formRow of this.fields.formRows) {
				for (let formCol of formRow.formRowCols) {
					for (let formField of formCol.formFields) {
						if (formField.value === fieldId) {
							formField[parameterName] = value;

							if (inject) {
								//Do nothing
							}
						}
					}
				}
			}
		},
		//Todo: TBD
		pickNameFromReferenceHandler(formField, value) {
			if (this.action === 'create') {
				for (let targetField of this.cellsArray) {
					if (targetField?.['pickNameFromReferenceField'] === formField.value) {
						this.simpleSetter(targetField.value, value?.name ?? null);
					}
				}
			}
		},
		sendServerValidation(formField) {
			const value = this.simpleGetter(formField.value);

			validate({ value, formField }, 'serverValidation', {
				name: formField.text,
			}).then((validationResult) => {
				this.cellsArrayServerValidationCheck = this.cellsArrayServerValidationCheck.map(
					(cellCheck) => {
						if (cellCheck.formFieldName === formField.value) {
							return {
								formFieldName: cellCheck.formFieldName,
								currentValue: value,
								valid: validationResult.valid,
								cellsArrayIdx: cellCheck.cellsArrayIdx,
							};
						}
						return cellCheck;
					}
				);
				if (!validationResult.valid) {
					this.$refs.observer.refs[formField.value].applyResult({
						errors: validationResult.errors,
						valid: false,
						failedRules: {},
					});
				}
			});
		},
	},
};
</script>

<style scoped lang="scss">
.entity-form {
	&__form-row-label {
		font-weight: 500;
		font-size: 15px;
		line-height: 20px;
		color: #000000;
		width: 100%;
		padding: 12px 12px 0;
	}
}
.tooltip {
	padding: 0px 5px 5px 0px;
}
.radio_tooltip {
	position: relative;
	top: 20px;
}
</style>
