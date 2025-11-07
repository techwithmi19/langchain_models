<template>
	<div
		v-if="template && template.involvements"
		class="change-request-tlo-characteristics-component"
	>
		<dashboard-view-header class="mb-6" :title-override="$t('app.tab.tmo.TLO_CHARACTERISTICS')" />
		<div
			v-for="(characteristic, index) in template.involvements"
			:key="characteristic.id"
			class="change-request-tlo-characteristics-component__item"
		>
			<v-row>
				<v-col cols="4">
					<template
						v-if="
							nbiotTCodeCharacteristics.includes(characteristic.id) ||
							characteristic?.name === 'DeviceType'
						"
					>
						<v-text-field
							:value="characteristicValues[index]"
							:label="characteristic.name"
							:disabled="isUserAllowed"
							clearable
							hide-details
							filled
							rounded
							@blur="handleChangeInput($event.target.value, characteristic)"
							@keypress="handleLetterInput($event, characteristic)"
						/>
					</template>
					<template v-else-if="!isCharacteristicEmpty(characteristic)">
						<entity-list-field
							:label="
								characteristic.name === 'Suspend MRC Flag'
									? 'Delayed Billing / Suspend MRC Flag'
									: characteristic.name
							"
							:items="
								filterItems(
									characteristic.name,
									characteristic.offeringCharacteristic.characteristicValues
								)
							"
							:value="characteristicValues[index]"
							item-text="name"
							item-value="id"
							filled
							rounded
							:disabled="
								isUserAllowed || characteristic.name === 'Renewal Period Type'
									? !disabledRenewalPeriodField
									: false
							"
							:is-error="characteristic.name === 'Renewal Period Type' ? renewalPeriodError : false"
							dense
							clearable
							hide-details
							@input="handleChangeInput($event, characteristic)"
						/>
					</template>
					<template v-else-if="characteristic.name === 'Brand'">
						<entity-list-field
							:label="characteristic.name"
							:items="brandNames"
							:value="characteristicValues[index]"
							:disabled="isUserAllowed"
							item-text="name"
							filled
							rounded
							dense
							clearable
							hide-details
							@input="handleChangeInput($event, characteristic)"
						/>
					</template>
					<template v-else-if="showField(characteristic)">
						<v-text-field
							:value="characteristicValues[index]"
							:label="characteristic.name"
							:disabled="isUserAllowed"
							clearable
							hide-details
							filled
							rounded
							@blur="handleChangeInput($event.target.value, characteristic)"
							@keypress="handleLetterInput($event, characteristic)"
						/>
					</template>
				</v-col>
				<v-col class="tooltip" cols="1">
					<entity-form-field-hint
						v-if="showTooltip(characteristic)"
						:form-field="formatField(characteristic)"
						:style="'padding-bottom: 25px !important; padding-right: 5px !important'"
					/>
				</v-col>
			</v-row>
			<div
				v-if="
					!isCharacteristicEmpty(characteristic) ||
					characteristic.name === 'Brand' ||
					showField(characteristic)
				"
				class="tmo-characteristic-item"
			>
				<v-switch
					dense
					:ripple="false"
					inset
					color="primary"
					:label="$t('app.tab.tmo.DEFAULT_OVERRIDE')"
					:input-value="isOverrideEnabled(characteristic)"
					:disabled="isUserAllowed || !isCharacteristicSaved(characteristic)"
					@change="handleChangeOverride($event, characteristic)"
				>
				</v-switch>
			</div>
		</div>
	</div>
</template>

<script>
import EntityListField from '@/components/commons/EntityListField';
import EntityFormFieldHint from '@/components/commons/EntityFormFieldHint';
import DashboardViewHeader from '@/components/commons/utils/DashboardViewHeader';
import { generateUniqueId } from '@/components/tmo/change-requests/PromiseIdsPoll';
import { WIZARD_ACTIONS } from '@/utils/mixins/enums/tmo/wizard-actions';
import { mapGetters } from 'vuex';
import { isEmpty } from 'lodash-es';
import { RepositoryFactory } from '@/utils/repository/RepositoryFactory';
import { EventBus } from '@/plugins/event-bus';
import {
	PERMISSION_KEYS_ENUM,
	TAB_RESTRICTION_KEYS,
} from '@/utils/mixins/enums/permissions/permissionKeysEnum';

export default {
	name: 'ChangeRequestTloCharacteristicsComponent',
	components: { EntityListField, EntityFormFieldHint, DashboardViewHeader },
	data() {
		return {
			isDelayed: false,
			disabledRenewalPeriodField: false,
			isRenewalPeriodTypeRequired: false,
			renewalPeriodError: false,
			characteristicValues: [],
			loadedDefaults: false,
			nbiotTCodeCharacteristics: ['9163322270665832220', '9163322270665832324'],
			TLO_MODIFY: PERMISSION_KEYS_ENUM.TLO_MODIFY,
		};
	},
	props: {
		selectedOfferingsId: {
			type: Object,
		},
		partner: {
			type: Object,
		},
		template: {
			type: Object,
		},
		offeringId: {
			type: String,
		},
		characteristicMode: {
			type: String,
			default: 'edit',
		},
		sloConfigData: {
			type: Array,
			default: () => [],
		},
	},
	computed: {
		...mapGetters('changeRequest', [
			'getActionsByName',
			'getChangeSetPayloadByAction',
			'getCurrentPartner',
		]),
		...mapGetters('permission', ['isUserAllowedToClickButton']),
		...mapGetters('offerings', ['getOfferingById']),
		...mapGetters('applicationState', {
			getUser: 'getUser',
		}),
		isModifyMode() {
			// we have 2 offering modes: 1) create - you create new offering 2) modify - you modify existing partner offering
			return !!(this.offeringId && this.getOfferingById(this.offeringId));
		},
		roleUserTooltipChange() {
			let roleAvailable = false;
			this.getUser?.roleNames?.forEach((el) => {
				if (['PCW Write/Edit', 'PCW Read Only'].includes(el)) {
					roleAvailable = true;
				}
			});
			return roleAvailable;
		},
		brandNames() {
			const upsertBrands =
				this.getChangeSetPayloadByAction(WIZARD_ACTIONS.UPSERT_PARTNER)?.brand ?? [];
			const partnerBrands = this.getCurrentPartner?.brand ?? [];

			const isModifyMode = !isEmpty(this.getCurrentPartner?.id);
			const brands = isModifyMode ? partnerBrands.concat(upsertBrands) : [...upsertBrands];

			return (
				brands.map((brandName) => ({
					name: brandName,
				})) ?? []
			);
		},
		isUserAllowed() {
			return !this.isUserAllowedToClickButton(
				this.TLO_MODIFY,
				null,
				TAB_RESTRICTION_KEYS.TLO_CHARACTERISTICS
			);
		},
	},
	watch: {
		template: {
			handler(newValue, oldValue) {
				this.delayedBillingValidate();
				this.disableRenewalPeriodField();
				if (newValue !== oldValue && newValue?.involvements) {
					if (
						!this.loadedDefaults ||
						(this.loadedDefaults &&
							this.characteristicValues?.length !== newValue?.involvements.length)
					) {
						this.characteristicValues = newValue.involvements.map((characteristic) => {
							return this.loadCharacteristicDefaultValue(characteristic);
						});
						this.loadedDefaults = true;
					}
					newValue.involvements.forEach((characteristic) => {
						if (
							characteristic.defaultListValue ||
							characteristic.defaultTextValue ||
							characteristic.defaultValue
						) {
							const actionFromChangeSet = this.getActionsByName(WIZARD_ACTIONS.UPSERT_CHAR).find(
								(action) =>
									this.offeringId === action.parentId && characteristic.id === action.templateId
							);
							if (!actionFromChangeSet && this.characteristicMode === 'new') {
								let value;
								if (characteristic.defaultListValue) {
									value =
										!this.nbiotTCodeCharacteristics.includes(characteristic.id) &&
										characteristic?.name !== 'DeviceType'
											? characteristic.defaultListValue.id
											: characteristic.defaultListValue.name;
								} else {
									value = characteristic.defaultTextValue || characteristic.defaultValue;
								}
								this.handleChangeInput(value, characteristic);
							}
						}
					});
				}
			},
			deep: true,
			immediate: true,
		},
	},
	methods: {
		isCharacteristicSaved(characteristic) {
			return !isEmpty(
				this.getActionsByName(WIZARD_ACTIONS.UPSERT_CHAR).find((action) => {
					return this.offeringId === action.parentId && characteristic.id === action.templateId;
				})
			);
		},
		isCharacteristicEmpty(characteristic) {
			return isEmpty(characteristic?.offeringCharacteristic?.characteristicValues);
		},
		isOverrideEnabled(characteristic) {
			let actionFromChangeSet = {
				...this.getActionsByName(WIZARD_ACTIONS.UPSERT_CHAR).find((action) => {
					return this.offeringId === action.parentId && characteristic.id === action.templateId;
				}),
			};

			return actionFromChangeSet?.defaultOverrides == null
				? characteristic.defaultOverrides
				: actionFromChangeSet.defaultOverrides;
		},
		formatField(characteristic) {
			if (characteristic.name === 'TCode' || characteristic.name === 'DeviceType') {
				characteristic.tooltipMessageCode = this.roleUserTooltipChange
					? 'formTLOCharacteristics.' + characteristic.name.toLowerCase()
					: null;
			}
			return characteristic;
		},
		hasGenesisSLOSelected() {
			return (
				this.getActionsByName('UPSERT_SLO').filter(
					({ parentProductOfferingId, slo }) =>
						parentProductOfferingId === this.offeringId && this.stringContains(slo, 'genesis')
				).length > 0 ||
				this.sloConfigData.filter(({ slo }) => this.stringContains(slo, 'genesis')).length > 0
			);
		},
		stringContains(str, strToFind) {
			return str?.toLowerCase()?.search(strToFind) !== -1;
		},
		handleLetterInput(event, characteristic) {
			if (characteristic.name === 'Brand') {
				let char = String.fromCharCode(event.keyCode);
				if (/^[A-Za-z]+$/.test(char) && event.target.value.length < 20) return true;
				else event.preventDefault();
			}
		},

		async handleChangeOverride(isEnabled, characteristic) {
			let actionFromChangeSet = {
				...this.getActionsByName(WIZARD_ACTIONS.UPSERT_CHAR).find((action) => {
					return this.offeringId === action.parentId && characteristic.id === action.templateId;
				}),
			};

			if (Object.keys(actionFromChangeSet).length) {
				actionFromChangeSet.defaultOverrides = isEnabled;
				await this.$store.dispatch('changeRequest/updateChangeSetAction', {
					action: WIZARD_ACTIONS.UPSERT_CHAR,
					payload: actionFromChangeSet,
				});
			} else {
				try {
					if (this.isModifyMode) {
						const action = {
							action: WIZARD_ACTIONS.UPSERT_CHAR,
							payload: {
								id: characteristic.id,
								templateId: characteristic.id,
								parentId: this.offeringId,
								offeringCharacteristic: {
									id: characteristic.offeringCharacteristic.id,
									name: characteristic.offeringCharacteristic.name,
								},
								defaultOverrides: isEnabled,
							},
						};

						await this.$store.dispatch('changeRequest/addToChangeSet', action);
					} else {
						const uniqueId = await generateUniqueId();

						const action = {
							action: WIZARD_ACTIONS.UPSERT_CHAR,
							payload: {
								id: uniqueId,
								templateId: characteristic.id,
								parentId: this.offeringId,
								offeringCharacteristic: {
									id: characteristic.offeringCharacteristic.id,
									name: characteristic.offeringCharacteristic.name,
								},
								defaultOverrides: isEnabled,
							},
						};

						await this.$store.dispatch('changeRequest/addToChangeSet', action);
					}
				} catch (e) {
					EventBus.$emit('global-error', e);
				}
			}
		},
		async handleChangeInput(value, characteristic) {
			let involvementFieldValIdx = this.template.involvements.findIndex(
				(char) => char.id === characteristic.id
			);
			if (involvementFieldValIdx !== -1) {
				this.characteristicValues[involvementFieldValIdx] = value ?? '';
			}

			let actionFromChangeSet = {
				...this.getActionsByName(WIZARD_ACTIONS.UPSERT_CHAR).find((action) => {
					return this.offeringId === action.parentId && characteristic.id === action.templateId;
				}),
			};

			if (Object.keys(actionFromChangeSet).length) {
				if (isEmpty(value)) {
					await this.$store.dispatch('changeRequest/deleteChangeSetAction', {
						action: WIZARD_ACTIONS.UPSERT_CHAR,
						id: actionFromChangeSet.id,
					});
				} else {
					characteristic.offeringCharacteristic?.characteristicValues &&
					!this.nbiotTCodeCharacteristics.includes(characteristic.id) &&
					characteristic?.name !== 'DeviceType'
						? (actionFromChangeSet.defaultListValue = {
								id: value,
								name: characteristic.offeringCharacteristic.characteristicValues.find(
									(item) => item.id === value
								)?.name,
						  })
						: (actionFromChangeSet.defaultTextValue = value);

					await this.$store.dispatch('changeRequest/updateChangeSetAction', {
						action: WIZARD_ACTIONS.UPSERT_CHAR,
						payload: actionFromChangeSet,
					});
				}
			} else {
				try {
					if (this.isModifyMode) {
						let offeringId = this.selectedOfferingsId?.involvements.find(
							(el) => el.name === characteristic.name
						)?.id;
						// characteristic.id - it is involvement id,
						// if we modify existing offering, payload.id should be the same as involvement.id
						const action = {
							action: WIZARD_ACTIONS.UPSERT_CHAR,
							payload: {
								id: offeringId,
								templateId: characteristic.id,
								parentId: this.offeringId,
								offeringCharacteristic: {
									id: characteristic.offeringCharacteristic.id,
									name: characteristic.offeringCharacteristic.name,
								},
							},
						};

						if (!isEmpty(value)) {
							characteristic.offeringCharacteristic?.characteristicValues &&
							!this.nbiotTCodeCharacteristics.includes(characteristic.id) &&
							characteristic?.name !== 'DeviceType'
								? (action.payload.defaultListValue = {
										id: value,
										name: characteristic.offeringCharacteristic.characteristicValues.find(
											(item) => item.id === value
										)?.name,
								  })
								: (action.payload.defaultTextValue = value);
						}

						await this.$store.dispatch('changeRequest/addToChangeSet', action);
					} else {
						const uniqueId = await generateUniqueId();

						const action = {
							action: WIZARD_ACTIONS.UPSERT_CHAR,
							payload: {
								id: uniqueId,
								templateId: characteristic.id,
								parentId: this.offeringId,
								offeringCharacteristic: {
									id: characteristic.offeringCharacteristic.id,
									name: characteristic.offeringCharacteristic.name,
								},
							},
						};

						if (!isEmpty(value)) {
							characteristic.offeringCharacteristic?.characteristicValues &&
							!this.nbiotTCodeCharacteristics.includes(characteristic.id) &&
							characteristic?.name !== 'DeviceType'
								? (action.payload.defaultListValue = {
										id: value,
										name: characteristic.offeringCharacteristic.characteristicValues.find(
											(item) => item.id === value
										)?.name,
								  })
								: (action.payload.defaultTextValue = value);
						}

						await this.$store.dispatch('changeRequest/addToChangeSet', action);
					}
				} catch (e) {
					EventBus.$emit('global-error', e);
				}
			}
			this.disableRenewalPeriodField();
		},
		showField(characteristic) {
			return characteristic.name === 'Rate Plan' || characteristic.name === 'Service Class'
				? this.hasGenesisSLOSelected()
				: true;
		},
		disableRenewalPeriodField() {
			this.disabledRenewalPeriodField =
				this.getActionsByName('UPSERT_CHAR').find(
					({ offeringCharacteristic, parentId }) =>
						offeringCharacteristic.name === 'Auto Renew Flag' && parentId === this.offeringId
				)?.defaultListValue?.name === 'Y';
			if (!this.disabledRenewalPeriodField) {
				this.isRenewalPeriodTypeRequired = false;
				let deletedRenewal = this.getActionsByName(WIZARD_ACTIONS.UPSERT_CHAR).find(
					({ offeringCharacteristic, parentId }) =>
						offeringCharacteristic.name === 'Renewal Period Type' && parentId === this.offeringId
				);
				if (deletedRenewal) {
					this.$store.dispatch('changeRequest/deleteChangeSetAction', {
						action: WIZARD_ACTIONS.UPSERT_CHAR,
						id: deletedRenewal.id,
					});

					let involvementFieldValToDelete = this.template.involvements.findIndex(
						(characteristic) => characteristic.id === deletedRenewal.id
					);
					if (involvementFieldValToDelete !== -1) {
						this.characteristicValues[involvementFieldValToDelete] = '';
					}
				}
			} else {
				this.isRenewalPeriodTypeRequired = true;
			}
			this.validateRenewalPeriodTypeWarning();
		},
		validateRenewalPeriodTypeWarning() {
			let renewal = this.getActionsByName(WIZARD_ACTIONS.UPSERT_CHAR).find(
				({ offeringCharacteristic, parentId }) =>
					offeringCharacteristic.name === 'Renewal Period Type' && parentId === this.offeringId
			);
			if (this.isRenewalPeriodTypeRequired && !renewal) {
				this.$emit('nextStepValidationChange', false);
				this.renewalPeriodError = true;
				return;
			}
			this.$emit('nextStepValidationChange', true);
			this.renewalPeriodError = false;
		},
		delayedBillingValidate() {
			// TODO refactor when Billing store module will be created
			let checkDelayed = this.getActionsByName('UPSERT_BILLING_TAX')[0]?.delayedBilling;
			this.isDelayed =
				checkDelayed !== undefined
					? checkDelayed
					: this.partner?.id
					? RepositoryFactory.get('repoPartnerBilling')
							.list({ parentId: this.partner.id })
							.then(({ data: billing }) => {
								if (billing.delayedBilling) {
									this.isDelayed = billing.delayedBilling;
								}
							})
							.catch((error) => {
								EventBus.$emit('global-error', error);
							})
					: false;
		},
		filterItems(name, items) {
			return name === 'Suspend MRC Flag' && !this.isDelayed
				? items.filter((el) => el.name === 'N')
				: items;
		},
		loadCharacteristicDefaultValue(characteristic) {
			const actionFromChangeSet = this.getActionsByName(WIZARD_ACTIONS.UPSERT_CHAR).find(
				(action) => {
					return this.offeringId === action.parentId && characteristic.id === action.templateId;
				}
			);
			if (actionFromChangeSet?.defaultListValue) {
				return actionFromChangeSet.defaultListValue.id;
			}
			if (actionFromChangeSet?.defaultTextValue) {
				return actionFromChangeSet.defaultTextValue;
			}
			if (characteristic?.defaultValue) {
				return characteristic.defaultValue;
			}
			if (
				characteristic?.defaultListValue &&
				(this.nbiotTCodeCharacteristics.includes(characteristic?.id) ||
					characteristic?.name === 'DeviceType')
			) {
				return characteristic.defaultListValue.name;
			}
			if (characteristic?.defaultListValue) {
				return characteristic.defaultListValue.id;
			}
			return '';
		},
		showTooltip(characteristic) {
			return (
				this.nbiotTCodeCharacteristics.includes(characteristic?.id) ||
				characteristic?.name === 'DeviceType' ||
				!this.isCharacteristicEmpty(characteristic) ||
				this.characteristic?.name === 'Brand' ||
				this.showField(characteristic)
			);
		},
	},
};
</script>

<style scoped lang="scss">
.tmo-characteristic-item {
	margin-left: 5px;
	margin-top: -15px;
}

.tooltip {
	padding-left: 0px;
}
</style>
