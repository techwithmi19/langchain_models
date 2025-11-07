<template>
	<div v-if="template" class="change-request-slo-Offering-characteristics-component">
		<entity-data-table
			entity-headers-name="headersChangeRequestSLOCharacteristicsList"
			:entities="inputValue"
			item-no-delete
			:search="search"
			:tab-restriction="TAB_RESTRICTION_SLO_OFFERINGS_CHARACTERISTICS"
			@searchInput="handleSearchInput"
			@initEditingOfEntity="openEditSloDialog"
			@initRollbackOfEntity="handleRollbackEntity"
		>
			<template
				v-slot:custom.offeringCharacteristic.characteristicValues="{
					entity: { offeringCharacteristic, overrideCharInvolvements },
				}"
			>
				<template
					v-if="
						offeringCharacteristic &&
						offeringCharacteristic.characteristicValues &&
						overrideCharInvolvements
					"
				>
					<v-chip
						v-for="characteristic of offeringCharacteristic.characteristicValues"
						:key="characteristic.id"
						small
						label
						class="mt-1 mr-1 mb-1"
					>
						{{ characteristic.name }}</v-chip
					>
				</template>
			</template>
			<template
				v-slot:custom.defaultVal="{
					entity: { defaultListValue, defaultValue, defaultListValuesAPN },
				}"
			>
				<span v-if="defaultListValue"> {{ defaultListValue.name }} </span>
				<span v-if="defaultValue"> {{ defaultValue }} </span>
				<span v-if="defaultListValuesAPN && defaultListValuesAPN.length > 0">
					{{ getItemText(defaultListValuesAPN) }}
				</span>
			</template>
		</entity-data-table>

		<entity-dialog v-if="showPopup" v-model="showPopup" :title="dialogTitle" @close="closeDialog">
			<entity-form
				ref="formChangeRequestSloCharacteristics"
				:details-fields-name="getSloEditForm"
				action-override="edit"
				:input-entity="sloCharacteristic"
				:disable-save="disableSave"
				:dynamic-disabled-config="dynamicDisabledConfig"
				actions-no-disable
				@entitySavingDelegate="entitySaved"
				@actionDiscardCreateEditEntity="closeDialog"
				@input="handleInputChange"
			>
				<template
					v-slot:custom.offeringCharacteristic.characteristicValues="{
						label,
						disabled,
						readonly,
						errors,
						dense,
						outlined,
						filled,
						rounded,
						backgroundColor,
						setter,
						fieldBlur,
						simpleGetter,
						formField,
						entity: { offeringCharacteristic, defaultListCharValues },
					}"
				>
					<template v-if="offeringCharacteristic && offeringCharacteristic.characteristicValues">
						<entity-reference-field-autocomplete
							:value="simpleGetter('offeringCharacteristic.characteristicValues')"
							:items="defaultListCharValues"
							:label="label"
							:disabled="disabled"
							:readonly="readonly"
							:error-messages="errors"
							:dense="dense"
							:outlined="outlined"
							:filled="filled"
							:rounded="rounded"
							:background-color="backgroundColor"
							multiple
							hide-refresh
							return-object
							@input="setter(formField, $event)"
							@blur="fieldBlur(formField)"
						/>
					</template>
				</template>
				<template
					v-slot:custom.defaultListValue="{
						label,
						disabled,
						readonly,
						errors,
						dense,
						outlined,
						filled,
						rounded,
						backgroundColor,
						setter,
						fieldBlur,
						simpleGetter,
						formField,
						entity: { offeringCharacteristic },
					}"
				>
					<template v-if="offeringCharacteristic">
						<entity-reference-field-autocomplete
							:value="simpleGetter('defaultListValue')"
							:items="offeringCharacteristic.characteristicValues"
							:label="label"
							:disabled="disabled"
							:readonly="readonly"
							:error-messages="errors"
							:dense="dense"
							:outlined="outlined"
							:filled="filled"
							:rounded="rounded"
							:background-color="backgroundColor"
							hide-refresh
							return-object
							@input="setter(formField, $event)"
							@blur="fieldBlur(formField)"
						/>
					</template>
				</template>
				<template
					v-slot:custom.offeringCharacteristic.min="{
						label,
						disabled,
						readonly,
						errors,
						dense,
						outlined,
						filled,
						rounded,
						backgroundColor,
						setter,
						fieldBlur,
						simpleGetter,
						formField,
					}"
				>
					<v-text-field
						:value="simpleGetter(formField.value)"
						:label="label"
						:disabled="disabled || !sloCharacteristic?.overrideCharInvolvements"
						:readonly="readonly"
						:error-messages="errors"
						:dense="dense"
						:outlined="outlined"
						:filled="filled"
						:rounded="rounded"
						:background-color="backgroundColor"
						:rules="[characteristicTypeRule(formField)]"
						type="number"
						hide-refresh
						return-object
						multiple
						@input="setter(formField, $event)"
						@blur="fieldBlur(formField)"
						@keydown="handleKeyDown"
						@paste="handlePaste(formField, $event)"
					/>
				</template>
				<template
					v-slot:custom.offeringCharacteristic.max="{
						label,
						disabled,
						readonly,
						errors,
						dense,
						outlined,
						filled,
						rounded,
						backgroundColor,
						setter,
						fieldBlur,
						simpleGetter,
						formField,
					}"
				>
					<v-text-field
						:value="simpleGetter(formField.value)"
						:label="label"
						:disabled="disabled || !sloCharacteristic?.overrideCharInvolvements"
						:readonly="readonly"
						:error-messages="errors"
						:dense="dense"
						:outlined="outlined"
						:filled="filled"
						:rounded="rounded"
						:background-color="backgroundColor"
						:rules="[characteristicTypeRule(formField)]"
						type="number"
						hide-refresh
						return-object
						multiple
						@input="setter(formField, $event)"
						@blur="fieldBlur(formField)"
						@keydown="handleKeyDown"
						@paste="handlePaste(formField, $event)"
					/>
				</template>
				<template
					v-slot:custom.defaultValue="{
						label,
						disabled,
						readonly,
						errors,
						dense,
						outlined,
						filled,
						rounded,
						backgroundColor,
						setter,
						fieldBlur,
						simpleGetter,
						formField,
						entity: { offeringCharacteristic },
					}"
				>
					<template
						v-if="
							offeringCharacteristic &&
							(offeringCharacteristic?.typeOfValue === '9132303543213909097' ||
								offeringCharacteristic?.typeOfValue === '9132303543213909098')
						"
					>
						<v-text-field
							:value="simpleGetter(formField.value)"
							:label="label"
							:disabled="disabled"
							:readonly="readonly"
							:error-messages="errors"
							:dense="dense"
							:outlined="outlined"
							:filled="filled"
							:rounded="rounded"
							:background-color="backgroundColor"
							:rules="[characteristicTypeRule(formField)]"
							type="number"
							hide-refresh
							return-object
							multiple
							@input="setter(formField, $event)"
							@blur="fieldBlur(formField)"
							@keydown="handleKeyDown"
							@paste="handlePaste(formField, $event)"
						/>
					</template>
				</template>
			</entity-form>
		</entity-dialog>
	</div>
</template>

<script>
import EntityDataTable from '@/components/commons/EntityDataTable';
import EntityDialog from '@/components/commons/EntityDialog';
import EntityForm from '@/components/commons/EntityForm';
import { mapGetters } from 'vuex';
import EntityReferenceFieldAutocomplete from '@/components/commons/EntityReferenceFieldAutocomplete';
import {
	generateUniqueId,
	generateUniqueIdArray,
} from '@/components/tmo/change-requests/PromiseIdsPoll';
import { WIZARD_ACTIONS } from '@/utils/mixins/enums/tmo/wizard-actions';
import { cloneDeep, isEmpty } from 'lodash-es';
import { TAB_RESTRICTION_KEYS } from '@/utils/mixins/enums/permissions/permissionKeysEnum';

export default {
	name: 'ChangeRequestSloOfferingCharacteristicsComponent',
	components: {
		EntityDataTable,
		EntityDialog,
		EntityForm,
		EntityReferenceFieldAutocomplete,
	},
	props: {
		template: {
			type: Object,
		},
		sloOfferingId: {
			type: String,
		},
	},
	data() {
		return {
			showPopup: false,
			search: null,
			sloCharacteristic: null,
			TAB_RESTRICTION_SLO_OFFERINGS_CHARACTERISTICS: TAB_RESTRICTION_KEYS.SLO_CHARACTERISTICS,
			disableSave: false,
		};
	},
	computed: {
		...mapGetters('changeRequest', ['getChangeSetPayloadsByAction', 'getCurrentPartner']),
		...mapGetters('dictionary', ['getDictionaryListValueText']),
		...mapGetters('offerings', ['getIsExistingSlo']),
		dialogTitle() {
			return this.sloCharacteristic?.name;
		},
		inputValue() {
			if (this.template?.characteristics) {
				const sloCharacteristics = cloneDeep(this.template.characteristics);
				const upsertChar = this.getChangeSetPayloadsByAction(
					WIZARD_ACTIONS.UPSERT_EXCLUSIVE_CHAR
				).filter(({ parentId }) => this.sloOfferingId === parentId);
				return sloCharacteristics.map((characteristic) => {
					const actionFromChangeSet = upsertChar?.find(
						({ templateId }) => characteristic.id === templateId
					);
					if (actionFromChangeSet) {
						const sloPayload = cloneDeep(actionFromChangeSet);
						let changeSet = {
							...characteristic,
							defaultListCharValues: characteristic.offeringCharacteristic?.characteristicValues,
							edited: this.template && this.template.category === 1,
							...sloPayload,
						};
						if (changeSet?.name === 'APN') {
							return {
								...changeSet,
								defaultListValuesAPN: changeSet?.defaultListValues
									? this.covertObjectArrayToStringArray(changeSet?.defaultListValues)
									: [],
							};
						} else {
							return { ...changeSet };
						}
					}

					const sloChar = {
						...characteristic,
						defaultListCharValues: characteristic.offeringCharacteristic?.characteristicValues,
					};
					if (sloChar?.name === 'APN') {
						return {
							...sloChar,
							defaultListValuesAPN: sloChar?.defaultListValues
								? this.covertObjectArrayToStringArray(sloChar?.defaultListValues)
								: [],
						};
					} else {
						return { ...sloChar };
					}
				});
			} else {
				return [];
			}
		},
		dynamicDisabledConfig() {
			return {
				'offeringCharacteristic.characteristicValues': () =>
					this.sloCharacteristic?.overrideCharInvolvements ? true : false,
			};
		},
		getSloEditForm() {
			if (this.sloCharacteristic?.name === 'APN') {
				return 'formChangeRequestSloAPNCharacteristics';
			} else if (this.sloCharacteristic?.offeringCharacteristic?.characteristicValues) {
				return 'formChangeRequestSloListCharacteristics';
			} else if (
				this.sloCharacteristic?.offeringCharacteristic?.typeOfValue === '9132303543213909097' ||
				this.sloCharacteristic?.offeringCharacteristic?.typeOfValue === '9132303543213909098'
			) {
				//number or decimal
				return 'formChangeRequestSloNumberCharacteristics';
			} else {
				return 'formChangeRequestSloTextCharacteristics';
			}
		},
	},
	methods: {
		getItemText(defaultListValues) {
			return defaultListValues?.join(',');
		},
		covertObjectArrayToStringArray(defaultListValues) {
			const apnStringArray = [];
			if (!isEmpty(defaultListValues)) {
				defaultListValues?.forEach((item) => {
					apnStringArray.push(item.name);
				});
			}

			return apnStringArray;
		},
		async convertStringArrayToObjectArray(strItemList, defaultListValues) {
			let newStringList = strItemList?.length ? cloneDeep(strItemList) : [];
			const defaultNewObjectList = [];
			defaultListValues?.forEach((item) => {
				if (item.name) {
					const index = newStringList.indexOf(item.name, 0);
					if (index > -1) {
						newStringList.splice(index, 1);
						defaultNewObjectList.push(item);
					}
				}
			});
			if (newStringList?.length > 0) {
				const ids = await generateUniqueIdArray(newStringList.length);
				newStringList.forEach((name, index) => {
					defaultNewObjectList.push({ id: ids[index], name: name });
				});
			}
			return defaultNewObjectList;
		},
		handleSearchInput(searchString) {
			this.search = searchString;
		},

		async entitySaved(entity) {
			const changeSetPayload = this.getChangeSetPayloadsByAction(
				WIZARD_ACTIONS.UPSERT_EXCLUSIVE_CHAR
			).find(
				(action) =>
					this.sloOfferingId === action.parentId &&
					this.sloCharacteristic.templateId === action.templateId
			);
			let payLoadEntity = cloneDeep(entity);
			if (entity.defaultListCharValues) {
				this.$delete(payLoadEntity, 'defaultListCharValues');
			}
			if (entity?.defaultListValuesAPN) {
				payLoadEntity.defaultListValues = await this.convertStringArrayToObjectArray(
					entity.defaultListValuesAPN,
					this.sloCharacteristic?.defaultListValues
				);
				this.$delete(payLoadEntity, 'defaultListValuesAPN');
			}
			const payload = {
				parentId: this.sloOfferingId,
				...payLoadEntity,
			};
			if (changeSetPayload) {
				await this.$store.dispatch('changeRequest/updateChangeSetAction', {
					action: WIZARD_ACTIONS.UPSERT_EXCLUSIVE_CHAR,
					payload: {
						...payload,
						id: changeSetPayload.id,
						templateId: changeSetPayload.templateId,
					},
				});
			} else {
				const uniqueId = this.getIsExistingSlo
					? this.sloCharacteristic?.id
					: await generateUniqueId();
				const action = {
					action: WIZARD_ACTIONS.UPSERT_EXCLUSIVE_CHAR,
					payload: {
						...payload,
						id: uniqueId,
						templateId: this.sloCharacteristic.id,
						overrideCharInvolvements: this.sloCharacteristic?.overrideCharInvolvements
							? this.sloCharacteristic.overrideCharInvolvements
							: false,
					},
				};
				await this.$store.dispatch('changeRequest/addToChangeSet', action);
			}
			this.closeDialog();
		},
		handleRollbackEntity({ id }) {
			this.$store.dispatch('changeRequest/deleteChangeSetAction', {
				action: WIZARD_ACTIONS.UPSERT_EXCLUSIVE_CHAR,
				id: id,
			});
		},
		openEditSloDialog(entity) {
			this.sloCharacteristic = cloneDeep({ ...entity });
			this.showPopup = true;
		},
		closeDialog() {
			this.showPopup = false;
		},
		characteristicTypeTextValue() {
			return this.getDictionaryListValueText(
				'CharacteristicTypeDictionary',
				this.sloCharacteristic?.offeringCharacteristic['typeOfValue']
			);
		},
		characteristicTypeRule(formField) {
			const fieldValue = this.$refs.formChangeRequestSloCharacteristics?.simpleGetter(
				formField.value
			);

			if (this.characteristicTypeTextValue() === 'Number' && /[.]/.test(fieldValue)) {
				this.disableSave = true;
				return this.$t('validations.messages.integer', {
					_field_: formField.text,
				});
			}
			return true;
		},
		handleKeyDown(event) {
			if (['-', '+', 'e', 'E'].includes(event.key)) {
				event.preventDefault();
			}
			if (this.characteristicTypeTextValue() === 'Number' && event.key === '.') {
				event.preventDefault();
			}
		},
		handlePaste(formField, event) {
			const clipboardValue = event.clipboardData.getData('text');

			if (/[-+eE]/.test(clipboardValue)) {
				event.preventDefault();

				const filteredValue = clipboardValue.replace(/[-+eE]/, '');

				this.$refs.formChangeRequestSloCharacteristics.simpleSetter(formField.value, filteredValue);
				this.$refs.formChangeRequestSloCharacteristics.handleEntityChange(formField.value);
			}

			if (
				this.characteristicTypeTextValue() === 'Number' &&
				(clipboardValue.endsWith('.') || clipboardValue.endsWith('.0'))
			) {
				event.preventDefault();

				const truncValue = Math.trunc(parseFloat(clipboardValue));
				this.$refs.formChangeRequestSloCharacteristics.simpleSetter(formField.value, truncValue);
				this.$refs.formChangeRequestSloCharacteristics.handleEntityChange(formField.value);
			}
		},
		validateForm() {
			this.$refs.formChangeRequestSloCharacteristics?.$refs?.observer?.validate().then((_) => {
				this.$refs.formChangeRequestSloCharacteristics?.$refs?.observer
					?.validate()
					?.then((valid) => {
						this.disableSave = !valid;
					});
			});
		},
		handleInputChange() {
			this.validateForm();
		},
	},
};
</script>

<style scoped></style>
