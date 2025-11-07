<template>
	<div class="tmo-standard-price mt-8">
		<entity-data-table
			entity-headers-name="headersStandardPricingPartner"
			:entities="mappedEntities"
			:item-no-delete="active || disabled || midCycleRerateFlag"
			:item-no-edit="active || disabled"
			:edit-permission-key="PRICE_MODIFY"
			:delete-permission-key="PRICE_DELETE"
			:tab-restriction="tabRestriction"
			:search="search"
			:layout-fixed="false"
			hide-refresh-button
			@initEditingOfEntity="handleOpenDialog($event, 'edit')"
			@initRemovalOfEntity="handleInitRemovalOfEntity"
			@initRollbackOfEntity="rollbackChanges"
			@searchInput="handleSearchInput"
		>
			<template v-slot:custom.pricingType="{ entity }">
				<template v-if="entity.pricingType !== 'Overage'">
					{{ entity.pricingType }}
				</template>
				<template v-else
					>Included Usage | {{ entity.isNonPooled ? 'Non Pooled' : 'Pooled' }}</template
				>
			</template>
			<template v-slot:custom.mrcIncdOverage="{ entity }">
				<template v-if="entity.pricingType === 'Overage'">
					{{ entity.mrcIncdOverage + ' ' + getFixedOverageUnit(entity.overageUnit) }}
				</template>
				<template v-else>-</template>
			</template>
			<template v-slot:custom.overageCharge="{ entity }">
				<template v-if="entity.pricingType === 'Overage'">
					{{ entity.charge + '/' + entity.measurement }}
				</template>
				<template v-else>-</template>
			</template>
			<template v-slot:custom.charge="{ entity }">
				<template v-if="entity.pricingType !== 'Overage'">
					{{ entity.charge + '/' + entity.measurement }}
				</template>
				<template v-else>-</template>
			</template>
			<template v-slot:tableHeader>
				<entity-creation-button
					:manual-disable="active || disabled || midCycleRerateFlag"
					:permission-key="PRICE_ADD"
					permission-type="ChangeRequest"
					:label="$t('app.buttonNames.tmo.ADD_NEW_PRICING')"
					icon-name="mdi-plus"
					text
					@click="handleOpenDialog"
				/>
			</template>
		</entity-data-table>
		<entity-dialog
			v-if="showPopup"
			v-model="showPopup"
			:title="computedCustomTitle"
			content-class="px-5 pb-0"
			width="1000"
			persistent
			@close="closeStandardPricingPopup"
		>
			<entity-form
				ref="form"
				:details-fields-name="dialogDetailsFieldsName"
				:action-override="actionOverride"
				:input-entity="entity"
				:dynamic-disabled-config="dynamicDisabledConfig"
				:default-values="defaultValues"
				:default-values-locked="false"
				:custom-disable-rules="disableActions"
				disable-controls
				@entityCreationDelegate="handleEntityCreationDelegate"
				@entitySavingDelegate="handleEntityCreationDelegate"
				@actionDiscardCreateEditEntity="closeStandardPricingPopup"
				@entity-updated="handleEntityUpdated"
				@entity-updated-field="handleFieldEntityUpdated"
				@entity-updated-delta="handleEntityDelta"
				@resetChanges="handleEntityUpdated"
			>
				<template v-slot:custom.banner="{ entity }">
					<entity-banner
						v-if="schemasFetched && !pricingSchemaList?.length"
						class="mb-2"
						:banner-text="$t(`app.notification.PRICING_TYPE_SAME_NAME_ALERT`)"
						:icon="globalIcons.label.alert"
						:icon-color="'#FFB02E'"
						:banner-color="'#FFF4CC'"
						banner-width="100%"
				/></template>
				<template
					v-slot:custom.pricingSchema="{
						label,
						disabled,
						entity,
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
					<entity-reference-field-autocomplete
						:value="simpleGetter('pricingSchema', pricingSchemaList)"
						:items="pricingSchemaList"
						:label="label"
						:disabled="disabled || pricingSchemaDisabled"
						:readonly="readonly"
						:error-messages="errors"
						:dense="dense"
						:outlined="outlined"
						:filled="filled"
						:rounded="rounded"
						:background-color="backgroundColor"
						hide-refresh
						hide-details
						return-object
						@input="setter(formField, $event)"
						@blur="fieldBlur(formField)"
						@focus="onFocus('pricingSchema', entity)"
					/>
				</template>
				<template
					v-slot:custom.eventClassCostBandCombinations="{
						disabled,
						entity,
						readonly,
						errors,
						dense,
						outlined,
						filled,
						rounded,
						backgroundColor,
						fieldBlur,
						simpleGetter,
						formField,
					}"
				>
					<entity-table-form
						v-if="customizedPricing"
						class="table-form"
						ref="entityTableForm"
						entity-headers-name="headersCustomizedPricing"
						:entities="eventClassCostBandCombinations"
						:button-label="$t('app.buttonNames.Add')"
						:disabled-add="midCycleRerateFlag"
						:mode="actionOverride"
						:disabled="disabled"
						:form-field-data="generatedFormFieldData"
						hide-column-headers
						@cellValueChange="handleTableFormChange"
					>
						<template v-slot:custom.eventClass="{ entity, index }">
							<entity-reference-field-autocomplete
								:value="eventClassCostBandCombinations[index].eventClass"
								:items="[
									...eventList,
									...[
										eventClassCostBandCombinations[index].eventClass.id === ''
											? undefined
											: eventClassCostBandCombinations[index].eventClass,
									],
								]"
								label="Event Class"
								:disabled="disabled || midCycleRerateFlag"
								:readonly="readonly"
								:error-messages="errors"
								:dense="dense"
								:outlined="outlined"
								:filled="filled"
								:rounded="rounded"
								:background-color="backgroundColor"
								hide-refresh
								hide-details
								return-object
								@input="handleTableFormChange($event, index, 'eventClass')"
								@blur="fieldBlur(formField)"
								@focus="onFocus('eventClass', entity, index)"
							/>
						</template>
						<template
							v-slot:custom.costBand="{ entity, index }"
							v-if="pricingTypePlan !== 'Overage'"
						>
							<entity-reference-field-autocomplete
								:value="eventClassCostBandCombinations[index].costBand"
								:items="[
									...costBandList,
									...[
										eventClassCostBandCombinations[index].costBand.id === ''
											? undefined
											: eventClassCostBandCombinations[index].costBand,
									],
								]"
								label="Cost Band"
								:disabled="disabled || midCycleRerateFlag"
								:readonly="readonly"
								:error-messages="errors"
								:dense="dense"
								:outlined="outlined"
								:filled="filled"
								:rounded="rounded"
								:background-color="backgroundColor"
								hide-refresh
								hide-details
								return-object
								@input="handleTableFormChange($event, index, 'costBand')"
								@blur="fieldBlur(formField)"
								@focus="onFocus('costBand', entity, index)"
							/>
						</template>
					</entity-table-form>
				</template>
			</entity-form>
			<template v-slot:dialogActions>
				<entity-form-actions
					class="mt-2"
					:action="actionOverride"
					:save-button-disabled="saveButtonDisabled"
					:entity="computedEntity"
					permission-type="ChangeRequest"
					:create-button-name="$t(`app.dynamic.buttonNames.add`)"
					:custom-disable-rules="disableActions"
					show-reset-button
					@actionCreateEntity="handleActionCreateEntity"
					@actionSaveEntity="handleActionSaveEntity"
					@actionDiscardCreateEditEntity="handleActionDiscardCreateEditEntity"
					@actionResetEntity="handleResetChanges"
				/>
			</template>
		</entity-dialog>
		<entity-delete
			v-if="entityDeleteDialog"
			:entity-delete-dialog="entityDeleteDialog"
			:entity="entityToDelete"
			@disapprove-deletion="handleDisapproveDeletion"
			@entityDeleteDelegate="handleEntityDeleteDelegate"
		/>
	</div>
</template>

<script>
import EntityDataTable from '@/components/commons/EntityDataTable';
import EntityTableForm from '@/components/commons/entity-table-form/EntityTableForm';
import { EventBus } from '@/plugins/event-bus';
import EntityCreationButton from '@/components/commons/EntityCreationButton';
import EntityDialog from '@/components/commons/EntityDialog';
import EntityDelete from '@/components/commons/EntityDelete';
import EntityForm from '@/components/commons/EntityForm';
import EntityFormActions from '@/components/commons/EntityFormActions';
import { generateUniqueId } from '@/components/tmo/change-requests/PromiseIdsPoll';
import { WIZARD_ACTIONS } from '@/utils/mixins/enums/tmo/wizard-actions';
import { cloneDeep, isEmpty, isNil, omitBy, omit, isEqual } from 'lodash-es';
import { mapGetters } from 'vuex';
import EntityBanner from '@/components/commons/EntityBanner';
import EntityReferenceFieldAutocomplete from '@/components/commons/EntityReferenceFieldAutocomplete';
import { RepositoryFactory } from '@/utils/repository/RepositoryFactory';
import {
	PRICE_PLAN_TYPE,
	PRICING_OPTIONS,
	PRICE_PLAN_FORM_STATE,
	PRICE_PLAN_STATUSES,
	DEFAULT_RATING,
	PRICING_CATEGORY,
} from '@/utils/mixins/enums/price/pricePlansEnum';
import { ConfigurationFactory } from '@/utils/configuration/ConfigurationFactory';
import { IMSI_PRICE_PLAN_TYPE } from '@/utils/mixins/enums/price/pricePlansEnum';
import { PERMISSION_KEYS_ENUM } from '@/utils/mixins/enums/permissions/permissionKeysEnum';
import PricingMixin from '@/components/tmo/prices/mixins/PricingMixin';
import { CATEGORY_NAMES } from '@/utils/mixins/enums/tmo/change-request-constants';

export default {
	name: 'StandardPriceComponent',
	components: {
		EntityDataTable,
		EntityTableForm,
		EntityCreationButton,
		EntityDialog,
		EntityDelete,
		EntityBanner,
		EntityForm,
		EntityFormActions,
		EntityReferenceFieldAutocomplete,
	},
	mixins: [PricingMixin],
	props: {
		entities: {
			type: Array,
		},
		dialogDetailsFieldsName: {
			type: String,
		},
		tabRestriction: {
			type: String,
		},
		pricingType: {
			type: String,
		},
		active: {
			type: Boolean,
		},
		disabled: {
			type: Boolean,
		},
		partnerPricePlan: {
			type: Object,
		},
		selectedDate: {
			type: String,
		},
		midCycleRerateFlag: {
			type: Boolean,
			default: false,
		},
	},
	data() {
		return {
			showPopup: false,
			entityDeleteDialog: false,
			entity: null,
			entityBeforeChange: null,
			entityToDelete: null,
			saveButtonDisabled: true,
			schemasFetched: false,
			STANDARD_PRICING: 'Standard Pricing',
			PRICE_PLAN: WIZARD_ACTIONS.UPSERT_PRICE_PLAN,
			pricingTypePlan: PRICING_OPTIONS.OVERAGE,
			pricingSchemaList: [],
			pricingSchemaListData: [],
			eventList: [],
			costBandList: [],
			fullCostBandlist: [],
			fullEventList: [],
			eventClassCostBandCombinations: [],
			dynamicDisabledConfig: {
				mrcIncdOverage: () =>
					this.midCycleRerateFlag
						? false
						: (this.partnerPricePlan
								? !this.partnerPricePlan?.penaltyFee
								: !this.pricePlan?.penaltyFee) && !this.defaultValues?.mrcIncdOverage,
				overageUnit: () =>
					this.midCycleRerateFlag
						? false
						: (this.partnerPricePlan
								? !this.partnerPricePlan?.penaltyFee
								: !this.pricePlan?.penaltyFee) && !this.defaultValues?.overageUnit,
				eventClass: (entity) =>
					this.pricingTypePlan === PRICING_OPTIONS.OVERAGE ? true : entity.costBand ? true : false,
				pricingType: () =>
					this.actionOverride === PRICE_PLAN_FORM_STATE.EDIT ? false : !this.disablePricingType,
				isNonPooled: () => (this.midCycleRerateFlag ? false : !this.itaPartner),
				pricingSchema: () => !this.midCycleRerateFlag,
				customizedPricing: () => !this.midCycleRerateFlag,
				charge: () =>
					this.midCycleRerateFlag ? this.pricingTypePlan !== PRICING_OPTIONS.OVERAGE : true,
				measurement: () => !this.midCycleRerateFlag,
				scalarRounding: () => !this.midCycleRerateFlag,
				scalarRoundingValue: () => !this.midCycleRerateFlag,
				scalarRoundingUnit: () => !this.midCycleRerateFlag,
				costRounding: () => !this.midCycleRerateFlag,
			},
			overageMeasurement: null,
			onNetDomesticMeasurement: null,
			defaultValues: {},
			itaPartner: false,
			customizedPricing: false,
			disableActions: null,
			PRICE_ADD: PERMISSION_KEYS_ENUM.PRICE_ADD,
			PRICE_MODIFY: PERMISSION_KEYS_ENUM.PRICE_MODIFY,
			PRICE_DELETE: PERMISSION_KEYS_ENUM.PRICE_DELETE,
			mappedEntities: [],
			partnerInfo: null,
			previouslySelectedSchema: null,
			previouslySelectedCustomized: [],
			search: null,
			computedEntity: null,
			disablePricingType: false,
			newPricingAdded: false,
		};
	},
	computed: {
		...mapGetters('changeRequest', [
			'getChangeSetPayloadByActionAndId',
			'getChangeSetPayloadByAction',
			'getActionsByName',
			'getChangeSetByActionAndId',
			'getCurrentPartner',
			'getIsIotcc',
		]),
		...mapGetters('pricing', ['getPricePlanId', 'isModifyPricePlan', 'getITAType', 'getDataItems']),
		...mapGetters('config', ['getSystemInfo']),
		computedCustomTitle() {
			return this.actionOverride === PRICE_PLAN_FORM_STATE.EDIT
				? this.$t('app.buttonNames.tmo.EDIT_NEW_PRICING')
				: this.$t('app.buttonNames.tmo.ADD_NEW_PRICING');
		},
		configurationPartner() {
			return this.isModifyPricePlan
				? this.partnerPricePlan
				: this.getChangeSetByActionAndId(this.getPricePlanId, WIZARD_ACTIONS.UPSERT_PRICE_PLAN)
						?.payload;
		},
		actionOverride() {
			return isEmpty(this.entity) ? PRICE_PLAN_FORM_STATE.CREATE : PRICE_PLAN_FORM_STATE.EDIT;
		},
		pricePlan() {
			return (
				this.getChangeSetPayloadByActionAndId(this.getPricePlanId, this.PRICE_PLAN) ?? cloneDeep({})
			);
		},
		customizedName() {
			return this.pricingType === PRICE_PLAN_TYPE.MMS ? 'Customized MMS' : 'Customized';
		},
		disableActionsRule() {
			return [
				(entity, action) => {
					if (action !== PRICE_PLAN_FORM_STATE.VIEW && entity?.customizedPricing) {
						if (
							entity.eventClassCostBandCombinations?.length === 0 ||
							this.eventClassCostBandCombinations.length === 0
						) {
							return this.$t('validations.messages.leastOneCustomPricing');
						}

						for (const combination of this.eventClassCostBandCombinations) {
							if (
								combination.eventClass.id === '' ||
								(this.pricingTypePlan !== PRICING_OPTIONS.OVERAGE &&
									combination.costBand?.id === '')
							)
								return this.$t('validations.messages.leastOneCustomPricing');
						}
					}
					return null;
				},
			];
		},
		isModifyPartner() {
			return !isEmpty(this.getCurrentPartner);
		},
		addedEventClasses() {
			let added = [];
			this.entities.forEach((entity) => {
				if (
					this.entity?.eventClassCostBand
						? this.entity?.eventClassCostBand.join() !== entity.eventClassCostBand.join()
						: this.entity?.id !== entity.id
				) {
					entity.eventClassCostBandCombinations.forEach((combination) =>
						added.push(combination?.eventClass?.name)
					);
				}
			});
			if (this.isModifyPricePlan) {
				const keys = Object.keys(this.getDataItems(PRICE_PLAN_TYPE.COMBINED_UNITS));
				keys?.map((key) => {
					const combinedInfo = this.getDataItems(PRICE_PLAN_TYPE.COMBINED_UNITS)[key];
					if (
						combinedInfo.status === PRICE_PLAN_STATUSES.NEW &&
						combinedInfo.data &&
						this.pricingType === PRICE_PLAN_TYPE.DATA
					) {
						combinedInfo?.dataIncludeEvents?.forEach((combination) => added.push(combination.name));
					}
					if (
						combinedInfo.status === PRICE_PLAN_STATUSES.NEW &&
						combinedInfo.voice &&
						this.pricingType === PRICE_PLAN_TYPE.VOICE
					) {
						combinedInfo?.voiceIncludeEvents?.forEach((combination) =>
							added.push(combination.name)
						);
					}
					if (
						combinedInfo.status === PRICE_PLAN_STATUSES.NEW &&
						combinedInfo.sms &&
						this.pricingType === PRICE_PLAN_TYPE.SMS
					) {
						combinedInfo?.smsIncludeEvents?.forEach((combination) => added.push(combination.name));
					}
				});
				if (!added.length) {
					this.getChangeSetPayloadByAction(
						WIZARD_ACTIONS.UPSERT_PRICE_PLAN_COMBINED_UNITS
					)?.combinedUnits?.map((combinedUnit) => {
						const combinedInfo = combinedUnit.combinedInfo;
						combinedInfo.map((cu) => {
							if (cu.eventTypeName === this.pricingType) {
								cu?.includedEventClass?.forEach((combination) => added.push(combination.name));
							}
						});
					});
				}
			} else {
				this.configurationPartner?.combinedUnits?.combinedInfo?.filter((el) => {
					if (el['eventTypeName'] === this.pricingType) {
						el.includedEventClass.forEach((combination) => added.push(combination.name));
					}
				});
			}
			return added;
		},
		generatedFormFieldData() {
			const tooltipPrefix =
				this.pricingTypePlan !== PRICING_OPTIONS.OVERAGE
					? this.pricingType[0].toUpperCase() + this.pricingType.slice(1)
					: '';
			let tooltipSuffix = '';

			switch (this.pricingTypePlan) {
				case PRICING_OPTIONS.ON_NET_PRICING:
					tooltipSuffix = 'Onnet';
					break;
				case PRICING_OPTIONS.DOMESTIC_ROAMING:
					tooltipSuffix = 'DomesticRoaming';
					break;
				case PRICING_OPTIONS.OVERAGE:
					tooltipSuffix = this.pricingTypePlan;
			}

			const pricing = this.pricingTypePlan === PRICING_OPTIONS.OVERAGE ? 'Prices' : 'Pricing';

			let returnObj = {
				eventClass: {
					tooltipMessageCode: 'form' + tooltipPrefix + pricing + tooltipSuffix + '.eventClass',
				},
				costBand: {
					tooltipMessageCode: 'form' + tooltipPrefix + pricing + tooltipSuffix + '.costBand',
				},
			};

			if (this.pricingTypePlan === PRICING_OPTIONS.OVERAGE) returnObj = omit(returnObj, 'costBand');

			return returnObj;
		},
		computeInitialEntity() {
			return this.actionOverride === PRICE_PLAN_FORM_STATE.EDIT
				? this.entity
				: this.$refs?.form?.entity ?? undefined;
		},
		pricingSchemaDisabled() {
			return !this.schemasFetched || !this.pricingSchemaList?.length || this.midCycleRerateFlag;
		},
		isITAPartner() {
			const partnerInfo = this.getChangeSetPayloadByAction(WIZARD_ACTIONS.UPSERT_PARTNER) ?? {};
			return partnerInfo?.itaPartner || this.getCurrentPartner?.itaPartner;
		},
		isMVNOCategory() {
			const upsertPartner = this.getChangeSetPayloadByAction(WIZARD_ACTIONS.UPSERT_PARTNER);
			const categoryName =
				this.getCurrentPartner?.partnerCategory?.name ?? upsertPartner?.partnerCategory?.name;

			return categoryName === CATEGORY_NAMES.MVNO || categoryName === CATEGORY_NAMES.MVNO_IOT;
		},
	},
	watch: {
		entities: {
			async handler(pricePlanList, prevPlanList) {
				const pricingList = this.pricePlan[this.pricingType]?.pricing?.filter(
					(x) => x.id === undefined
				);
				if (pricingList?.length) {
					const payload = cloneDeep(this.pricePlan);
					payload[this.pricingType].pricing = pricePlanList;
					await this.$store.dispatch('changeRequest/updateChangeSetAction', {
						action: WIZARD_ACTIONS.UPSERT_PRICE_PLAN,
						payload: payload,
					});
				}

				this.mappedEntities = pricePlanList.map((e) => {
					if (e.customizedPricing) {
						e.pricingName = this.customizedName;
					} else if (!e.pricingName && e.pricingSchema?.name) {
						e.pricingName = e.pricingSchema.name;
					}
					if (e?.eventClassCostBandCombinations?.length) {
						const eventClassCostBand = e.eventClassCostBandCombinations.map(
							(combination) =>
								combination.eventClass.name +
								(combination?.costBand?.name ? ' | ' + combination.costBand.name : '')
						);

						return {
							...e,
							eventClassCostBand,
						};
					}

					return e;
				});

				if (pricePlanList.length > prevPlanList.length && this.newPricingAdded) {
					this.handleResetChanges();
					this.newPricingAdded = false;
				}
			},
		},
		eventClassCostBandCombinations: {
			handler() {
				this.disableActions = cloneDeep(this.disableActionsRule);
			},
		},
	},
	async mounted() {
		if (!this.isModifyPricePlan) {
			await this.checkDefaultRatingExist();
			const voice = this.getChangeSetPayloadByActionAndId(
				this.getPricePlanId,
				WIZARD_ACTIONS.UPSERT_PRICE_PLAN
			)?.voice;
			const defaultVoiceList = voice?.pricing?.filter((price) =>
				price?.eventClassCostBand?.some(
					(x) =>
						x.includes(DEFAULT_RATING.STANDARD_911) ||
						x.includes(DEFAULT_RATING.ROAMING_911) ||
						x.includes(DEFAULT_RATING.STANDARD_988) ||
						x.includes(DEFAULT_RATING.ROAMING_988)
				)
			);
			if (defaultVoiceList?.length && defaultVoiceList?.length < 4) {
				await this.checkDefaultRatingExist(true);
			}
			if (this.isMVNOCategory && !this.isITAPartner) await this.$emit('checkZeroRates');
		}
		if (!this.mappedEntities.length && this.entities.length) this.mappedEntities = this.entities;
	},
	methods: {
		handleUpdateValues(entity) {
			this.customizedPricing = entity?.customizedPricing;

			if (!this.customizedPricing && entity.pricingSchema && entity.pricingSchema?.id !== 99) {
				let index = this.pricingSchemaList.findIndex(
					(schema) => schema.name === entity.pricingSchema.name
				);
				this.setSchemaData(index);
				this.previouslySelectedSchema = entity.pricingSchema;
			}

			if (this.pricingType === PRICE_PLAN_TYPE.DATA || this.pricingType === PRICE_PLAN_TYPE.VOICE) {
				let scalarRoundingUnit,
					scalarRoundingValue = '';
				if (
					entity.scalarRounding === 'RoundUp' &&
					(entity.unitOfMeasurement || entity.measurement)
				) {
					if (this.pricingType === PRICE_PLAN_TYPE.DATA) {
						scalarRoundingUnit =
							entity.unitOfMeasurement === 'GB' || entity.measurement === 'GB' ? 'MB' : 'KB';
					}
					if (this.pricingType === PRICE_PLAN_TYPE.VOICE) {
						scalarRoundingUnit = 'Minute';
					}
					scalarRoundingValue = '1';
				}
				this.$refs?.form?.simpleSetter('scalarRoundingUnit', scalarRoundingUnit);
				this.$refs?.form?.simpleSetter('scalarRoundingValue', scalarRoundingValue);
			}

			if (entity.pricingType === 'Overage' && this.defaultValues?.mrcIncdOverage) {
				this.$refs?.form?.simpleSetter('mrcIncdOverage', this.defaultValues.mrcIncdOverage);
			}
		},
		handleEntityUpdated(entity) {
			this.computedEntity = cloneDeep(entity);
			this.handleUpdateValues(entity);
			if (this.itaPartner) {
				this.setEventTypesForITA();
			}
		},
		handleEntityDelta(entityDelta) {
			if (entityDelta !== null && entityDelta !== undefined && !isEqual(entityDelta, {})) {
				this.saveButtonDisabled = false;
			} else {
				this.saveButtonDisabled = true;
			}
		},
		handleInvalidForm(result) {
			this.saveButtonDisabled = !result.invalid;
		},
		setEventTypesForITA() {
			if (this.actionOverride === PRICE_PLAN_FORM_STATE.EDIT) {
				this.eventList = [...this.entity?.eventClass];
			} else {
				// filter event classes - eventClass must be unique between pricing types
				this.eventList = this.fullEventList.filter(
					(event) => !this.addedEventClasses.includes(event?.name)
				);
			}
		},
		getStandardItaEventClass() {
			switch (this.pricingType) {
				case PRICE_PLAN_TYPE.DATA:
					return [{ id: '5', name: 'Standard' }];
				case PRICE_PLAN_TYPE.SMS:
					return [{ id: '3', name: 'Standard' }];
				case PRICE_PLAN_TYPE.VOICE:
					return [{ id: '1', name: 'Standard' }];
				case PRICE_PLAN_TYPE.MMS:
					return [{ id: '7', name: 'Standard' }];
			}
		},
		async handleFieldEntityUpdated({ formFieldValue, entity }) {
			if (formFieldValue === 'pricingType') {
				this.pricingTypePlan = entity.pricingType;

				this.$refs?.form?.simpleSetter('customizedPricing', false);
				this.customizedPricing = false;

				this.eventClassCostBandCombinations = [];
				this.previouslySelectedCustomized = [];
				this.previouslySelectedSchema = null;

				this.$refs?.form?.simpleSetter(
					'eventClassCostBandCombinations',
					this.eventClassCostBandCombinations
				);

				if (this.pricingTypePlan !== PRICING_OPTIONS.OVERAGE) {
					await this.fetchCostBands();
					this.$refs.form.editFieldConfiguration('charge', 'text', 'Charge');
				} else {
					this.$refs.form.editFieldConfiguration('charge', 'text', 'Overage Charge');
				}
				if (!this.itaPartner) {
					await this.fetchEventTypes();
				}

				await this.fetchPricingSchemas();
			} else if (
				(formFieldValue === 'pricingSchema' &&
					entity[formFieldValue].name !== this.entityBeforeChange[formFieldValue].name) ||
				(formFieldValue !== 'pricingSchema' &&
					entity[formFieldValue] !== this.entityBeforeChange[formFieldValue])
			) {
				this.disablePricingType = true;
			}
			if (formFieldValue === 'customizedPricing') {
				if (entity?.customizedPricing) {
					this.setCustomizedPricing();
				} else {
					this.$refs?.form?.simpleSetter('customizedPricing', false);
					this.customizedPricing = false;
					if (this.previouslySelectedSchema) {
						this.$refs?.form?.simpleSetter('pricingSchema', this.previouslySelectedSchema);
						this.pricingSchemaList.pop();
						this.setSchemaData(this.previouslySelectedSchema.id);
					} else if (this.previouslySelectedCustomized.length) {
						this.eventClassCostBandCombinations = cloneDeep(this.previouslySelectedCustomized);
						this.pricingSchemaList.pop();
						this.$refs?.form?.simpleSetter(
							'eventClassCostBandCombinations',
							this.eventClassCostBandCombinations
						);
					} else {
						this.fetchPricingSchemas();
					}
				}
			}
			if (formFieldValue === 'eventClassCostBandCombinations') {
				this.disableActions = cloneDeep(this.disableActionsRule);
				if (!this.itaPartner) {
					this.clearEventClassAndCostBandListDuplicates();
				}
			}
			this.entityBeforeChange = cloneDeep(entity);
		},
		clearEventClassAndCostBandListDuplicates() {
			this.eventList = [...this.fullEventList];
			this.fullEventList.forEach((event) => {
				const selectedEvents = this.eventClassCostBandCombinations.filter(
					(combination) => combination?.eventClass?.id === event.id
				);
				if (
					(selectedEvents.length >= this.fullCostBandlist.length ||
						this.pricingTypePlan === PRICING_OPTIONS.OVERAGE) &&
					selectedEvents.length > 0
				) {
					this.eventList = this.eventList.filter((e) => e.id !== selectedEvents[0].eventClass.id);
				}
			});

			if (this.pricingTypePlan !== PRICING_OPTIONS.OVERAGE) {
				this.costBandList = [...this.fullCostBandlist];
				this.fullCostBandlist.forEach((band) => {
					const selectedBands = this.eventClassCostBandCombinations.filter(
						(combination) => combination?.costBand?.id === band.id
					);
					if (selectedBands.length >= this.fullEventList.length && selectedBands.length > 0) {
						this.costBandList = this.costBandList.filter(
							(e) => e.id !== selectedBands[0].costBand.id
						);
					}
				});
			}
		},
		setCustomizedPricing() {
			this.pricingSchemaList.push({
				id: 99,
				name: this.customizedName,
			});

			this.$refs?.form?.simpleSetter(
				'pricingSchema',
				this.pricingSchemaList[this.pricingSchemaList.length - 1]
			);
			this.$nextTick().then(() => {
				if (this.pricingTypePlan !== PRICING_OPTIONS.OVERAGE) {
					this.$refs.entityTableForm.editTableConfiguration('costBand', 'display', true);
				} else {
					this.$refs.entityTableForm.editTableConfiguration('costBand', 'display', false);
				}
			});

			if (
				this.actionOverride !== PRICE_PLAN_FORM_STATE.EDIT &&
				!this.eventClassCostBandCombinations.length
			) {
				this.eventClassCostBandCombinations = [
					{ eventClass: { id: '', name: '' }, costBand: { id: '', name: '' } },
				];
			}
		},
		handleTableFormChange(cellValue, index, type) {
			if (cellValue?.constructor === Array) {
				if (cellValue.length > this.eventClassCostBandCombinations.length) {
					this.eventClassCostBandCombinations.push({
						eventClass: { id: '', name: '' },
						costBand: { id: '', name: '' },
					});
				} else {
					this.eventClassCostBandCombinations.splice(index, 1);
					this.clearEventClassAndCostBandListDuplicates();
					this.saveButtonDisabled = false;
				}
			} else {
				if (cellValue === null) cellValue = { id: '', name: '' };
				this.eventClassCostBandCombinations[index][type] = cellValue;
			}

			this.previouslySelectedCustomized = this.eventClassCostBandCombinations;
			this.$refs?.form?.simpleSetter(
				'eventClassCostBandCombinations',
				this.eventClassCostBandCombinations
			);
		},
		setSchemaData(pricingSchemaId) {
			const selectedSchema = this.pricingSchemaListData[pricingSchemaId];

			if (isEmpty(selectedSchema)) {
				return;
			}

			// Filter schemas - eventClass must be unique between pricing types
			selectedSchema.eventClass = selectedSchema.eventClass.filter(
				(event) => !this.addedEventClasses.includes(event?.name)
			);

			let eventClassCostBandCombinations = [];
			selectedSchema.eventClass.forEach((event) => {
				if (this.pricingTypePlan !== PRICING_OPTIONS.OVERAGE && selectedSchema.costBand) {
					selectedSchema.costBand.forEach((cost) => {
						eventClassCostBandCombinations.push({
							eventClass: event,
							costBand: cost,
						});
					});
				} else {
					eventClassCostBandCombinations.push({
						eventClass: event,
					});
				}
			});

			this.eventClassCostBandCombinations = eventClassCostBandCombinations;
			this.$refs?.form?.simpleSetter(
				'eventClassCostBandCombinations',
				eventClassCostBandCombinations
			);

			this.clearEventClassAndCostBandListDuplicates();
		},
		onFocus(fieldName, entity, index) {
			// CostBand and EventClass combination has to be unique

			if (fieldName === 'eventClass') {
				let rowsWithTheSameCostBandValue = this.entities?.filter((tableRow) =>
					tableRow.eventClassCostBandCombinations.find(
						(comb) => comb.costBand?.id === entity.costBand?.id
					)
				);
				rowsWithTheSameCostBandValue = rowsWithTheSameCostBandValue.map(
					(row) => row.eventClassCostBandCombinations
				);
				const internalRowsWithTheSameCostBandValue = this.eventClassCostBandCombinations.filter(
					(row, i) => row.costBand?.id === entity.costBand?.id && index !== i
				);

				rowsWithTheSameCostBandValue = [
					...rowsWithTheSameCostBandValue,
					...internalRowsWithTheSameCostBandValue,
				];

				if (rowsWithTheSameCostBandValue?.length) {
					this.eventList = this.eventList.filter((eventClass) => {
						if (entity.eventClass?.id === eventClass?.id) {
							return true;
						}

						return !rowsWithTheSameCostBandValue.find(
							(row) => row.eventClass?.id === eventClass?.id
						);
					});
				}
			}

			if (fieldName === 'costBand') {
				let rowsWithTheSameEventClassValue = this.entities.filter((tableRow) =>
					tableRow.eventClassCostBandCombinations.find(
						(comb) => comb.eventClass?.id === entity.eventClass?.id
					)
				);
				rowsWithTheSameEventClassValue = rowsWithTheSameEventClassValue.map(
					(row) => row.eventClassCostBandCombinations
				);
				const internalRowsWithTheSameEventClassValue = this.eventClassCostBandCombinations.filter(
					(row, i) => row.eventClass?.id === entity.eventClass?.id && index !== i
				);

				rowsWithTheSameEventClassValue = [
					...rowsWithTheSameEventClassValue,
					...internalRowsWithTheSameEventClassValue,
				];

				if (rowsWithTheSameEventClassValue?.length) {
					this.costBandList = this.costBandList.filter((costBand) => {
						if (entity.costBand?.id === costBand.id) {
							return true;
						}

						return !rowsWithTheSameEventClassValue.find((row) => row.costBand?.id === costBand.id);
					});
				}
			}
		},
		async fetchPricingSchemas() {
			this.schemasFetched = false;
			const pTypePlan =
				this.pricingTypePlan === PRICING_OPTIONS.ON_NET_PRICING ? 'Onnet' : this.pricingTypePlan;
			const pType = this.mappedPriceType() === 'GPRS' ? 'Data' : this.mappedPriceType();
			try {
				const { data: response } = await RepositoryFactory.get('repoPricingSchema').getList(
					pTypePlan,
					pType,
					this.getCurrentPartner?.id,
					this.partnerInfo?.partnerCategory?.id,
					this.itaPartner ? true : false
				);

				this.pricingSchemaListData = [];

				if (
					this.actionOverride === PRICE_PLAN_FORM_STATE.EDIT &&
					typeof this.entity.pricingSchema !== 'string'
				) {
					this.pricingSchemaListData = [
						...response
							.map((schema) => {
								if (schema.pricingName === this.entity.pricingSchema.name) {
									return { ...schema, id: this.entity.pricingSchema.id };
								}
							})
							.filter(Boolean),
					];
				}
				// Filter schemas - eventClass must be unique between pricing types
				this.pricingSchemaListData = [
					...this.pricingSchemaListData,
					...response.filter((schema) => {
						if (schema.eventClass.some((s) => this.addedEventClasses.includes(s.name)))
							return false;
						if (
							this.pricingSchemaListData.length > 0 &&
							schema.pricingName === this.pricingSchemaListData[0].pricingName
						)
							return false;
						return true;
					}),
				];

				this.pricingSchemaList = this.pricingSchemaListData.map((schema, index) => ({
					id: schema.id ?? index,
					name: schema.pricingName,
					default: schema.defaultSchema,
				}));

				// Handles default schema
				if (this.actionOverride !== PRICE_PLAN_FORM_STATE.EDIT && this.pricingSchemaList.length) {
					let defaultSchema;
					if (this.pricingSchemaList.length === 1) {
						defaultSchema = this.pricingSchemaList[0];
					}
					if (this.pricingSchemaList.length > 1) {
						defaultSchema = this.pricingSchemaList.find((schema) => schema.default);
					}

					if (defaultSchema) {
						this.$refs?.form?.simpleSetter('pricingSchema', defaultSchema);
						this.setSchemaData(defaultSchema.id);
						this.previouslySelectedSchema = defaultSchema;
					}
				} else {
					this.$refs?.form?.simpleSetter('pricingSchema', '');
				}

				// Sets schema for edit mode
				if (this.actionOverride === PRICE_PLAN_FORM_STATE.EDIT) {
					const index = this.pricingSchemaList?.findIndex(
						(item) => item.name === this.entity?.pricingSchema
					);
					if (index != -1) {
						this.entity.pricingSchema = this.pricingSchemaList[index];
					}

					if (this.entity?.pricingName && !this.customizedPricing) {
						let existingSchemaObj = this.pricingSchemaList.find(
							(schema) => schema.name === this.entity.pricingName
						);
						this.$refs?.form?.simpleSetter('pricingSchema', existingSchemaObj);
						let index = this.pricingSchemaList.findIndex(
							(schema) => schema.name === this.entity.pricingName
						);
						this.setSchemaData(index);
						this.previouslySelectedSchema = existingSchemaObj;

						this.entity = omit(this.entity, ['pricingName']);
					}
				}

				this.schemasFetched = true;
			} catch (err) {
				EventBus.$emit('global-error', err);
			}
		},
		async fetchCostBands() {
			let costBandRepoName = '';
			if (this.pricingTypePlan === PRICING_OPTIONS.ON_NET_PRICING) {
				costBandRepoName = 'repoCostBand';
			} else {
				costBandRepoName = 'repoCostOffNetBand';
			}
			await RepositoryFactory.get(costBandRepoName)
				.getList(this.mappedPriceType())
				.then(({ data: data }) => {
					if (data?.length) {
						this.fullCostBandlist = data;
						this.costBandList = data;
					}
				})
				.catch((error) => {
					EventBus.$emit('global-error', error);
				});
		},
		async fetchEventTypes() {
			const eventClassRepoName = this.getEventClassRepoName();
			await RepositoryFactory.get(eventClassRepoName)
				.getList(this.mappedPriceType())
				.then(({ data: data }) => {
					if (this.pricingType === PRICE_PLAN_TYPE.VOICE)
						data = data?.filter((x) => !x.name.includes('911'));
					if (this.entities && this.entities.length) {
						data = data.filter(
							(eventList) =>
								!this.entities.find((pricingData) => {
									if (pricingData.pricingType === PRICING_OPTIONS.OVERAGE) {
										return pricingData.eventClass?.id === eventList.id;
									} else {
										return (
											pricingData.eventClass?.id === eventList.id &&
											pricingData.pricingType !== this.pricingTypePlan
										);
									}
								})
						);
					}

					// filter event classes - eventClass must be unique between pricing types
					this.fullEventList = data.filter(
						(event) => !this.addedEventClasses.includes(event?.name)
					);
					this.eventList = [...this.fullEventList];
					this.clearEventClassAndCostBandListDuplicates();
				})
				.catch((error) => {
					EventBus.$emit('global-error', error);
				});
		},
		mappedPriceType() {
			let pricingValue = null;
			if (this.pricingType === PRICE_PLAN_TYPE.DATA) {
				pricingValue = 'GPRS';
			} else if (this.pricingType === PRICE_PLAN_TYPE.VOICE) {
				pricingValue = 'Voice';
			} else if (this.pricingType === PRICE_PLAN_TYPE.SMS) {
				pricingValue = 'SMS';
			} else if (this.pricingType === PRICE_PLAN_TYPE.MMS) {
				pricingValue = 'MMS';
			}
			return pricingValue;
		},
		getEventClassRepoName() {
			switch (this.pricingTypePlan) {
				case PRICING_OPTIONS.OVERAGE:
					return 'repoEventClass';
				case PRICING_OPTIONS.ON_NET_PRICING:
					return 'repoOnNetEventClass';
				case PRICING_OPTIONS.DOMESTIC_ROAMING:
					return 'repoOffNetEventClass';
			}
		},
		async handleOpenDialog(entity, actionOverride = 'create') {
			if (this.showPopup) this.$refs.form.handleResetEntityDelta();

			if (entity && !entity?.pricingSchema) entity.pricingSchema = entity.pricingName;
			this.partnerInfo = this.getChangeSetPayloadByAction(WIZARD_ACTIONS.UPSERT_PARTNER) ?? {};
			if (this.getCurrentPartner) this.partnerInfo = this.getCurrentPartner;

			this.eventClassCostBandCombinations = [];

			this.disablePricingType = false;
			this.saveButtonDisabled = true;

			this.itaPartner = this.isModifyPricePlan
				? this.getCurrentPartner?.itaPartner
				: this.partnerInfo?.itaPartner;

			this.defaultValues = omit(this.defaultValues, [
				'overageUnit',
				'mrcIncdOverage',
				'measurement',
				'scalarRoundingUnit',
			]);
			const overageUnit = this.entities.find(
				(x) => x.pricingType === 'Overage' || x.pricingType === 'Included Usage'
			);

			if (overageUnit) {
				if (entity?.id === overageUnit?.id) {
					this.defaultValues = {
						...this.defaultValues,
					};
				} else {
					this.defaultValues = {
						...this.defaultValues,
						mrcIncdOverage: overageUnit.mrcIncdOverage,
						overageUnit: overageUnit.overageUnit,
					};
				}
			}

			if (this.pricingType === PRICE_PLAN_TYPE.DATA) {
				this.defaultValues = { ...this.defaultValues, measurement: 'MB' };
			}

			this.overageMeasurement = null;
			this.onNetDomesticMeasurement = null;
			if (this.pricingType === PRICE_PLAN_TYPE.DATA && this.entities.length) {
				this.overageMeasurement = this.entities.find(
					(x) => x.pricingType === 'Overage'
				)?.measurement;
				this.onNetDomesticMeasurement = this.entities.find(
					(x) => x.pricingType === 'On-Net Pricing' || x.pricingType === 'Domestic Roaming'
				)?.measurement;

				if (this.overageMeasurement) {
					this.defaultValues.measurement = this.overageMeasurement;
					this.defaultValues.scalarRoundingUnit = this.overageMeasurement === 'GB' ? 'MB' : 'KB';
				}
			}

			this.defaultValues = {
				...this.defaultValues,
				customizedPricing: false,
			};
			this.customizedPricing = false;

			this.pricingTypePlan =
				this.pricingType === PRICE_PLAN_TYPE.MMS
					? PRICING_OPTIONS.ON_NET_PRICING
					: PRICING_OPTIONS.OVERAGE;

			this.previouslySelectedCustomized = [];

			if (actionOverride === PRICE_PLAN_FORM_STATE.EDIT) {
				if (entity.pricingSchema) {
					entity.pricingSchema = {
						id: parseInt(entity.pricingSchema.id),
						name: entity.pricingSchema.name,
					};
				}

				this.entity = cloneDeep(entity);

				const pricingTypeName =
					entity.pricingType === 'Onnet'
						? 'On-Net Pricing'
						: entity.pricingType === 'Included Usage'
						? 'Overage'
						: entity.pricingType;
				this.pricingTypePlan = pricingTypeName;
				this.entity.pricingType = pricingTypeName;

				this.eventClassCostBandCombinations = cloneDeep(entity.eventClassCostBandCombinations);
				this.previouslySelectedCustomized = cloneDeep(entity.eventClassCostBandCombinations);
				this.customizedPricing = entity?.customizedPricing;

				if (!this.customizedPricing) {
					this.previouslySelectedSchema = cloneDeep(entity.pricingSchema);
				}

				let scalarRoundingUnit,
					scalarRoundingValue = '';
				if (
					entity.scalarRounding === 'RoundUp' &&
					(entity.unitOfMeasurement || entity.measurement)
				) {
					scalarRoundingUnit =
						entity.unitOfMeasurement === 'GB' || entity.measurement === 'GB' ? 'MB' : 'KB';
					scalarRoundingValue = '1';
				}
				if (entity.scalarRoundingUnit) {
					scalarRoundingUnit = entity.scalarRoundingUnit;
				}
				this.entity = { ...this.entity, scalarRoundingUnit, scalarRoundingValue };
			}

			const fields = ConfigurationFactory.get(this.dialogDetailsFieldsName, 'ui');
			let pricingTypeField = fields.formRows[0].formRowCols[0].formFields[0];
			const addedPricingTypes = this.mappedEntities.map((entity) =>
				entity.pricingType === 'Included Usage' ? 'Overage' : entity.pricingType
			);

			if (pricingTypeField.values.length < 3) {
				pricingTypeField.values.length = 0;
				['Overage', 'On-Net Pricing', 'Domestic Roaming'].forEach((val) => {
					pricingTypeField.values.push({
						value: val,
						text: val === 'Overage' ? 'Included Usage' : val,
						id: val,
					});
				});
			}

			if (this.getITAType) {
				pricingTypeField.values = pricingTypeField.values.filter((val) => {
					let hideIf = false;
					switch (val.value) {
						case 'Overage':
							switch (this.pricingType) {
								case PRICE_PLAN_TYPE.VOICE:
								case PRICE_PLAN_TYPE.SMS:
									hideIf = this.getITAType !== IMSI_PRICE_PLAN_TYPE.IMSI_FROM_CDR;
									break;
								case PRICE_PLAN_TYPE.DATA:
									hideIf = !this.entities?.some(
										(entity) => entity.pricingType === PRICING_OPTIONS.ON_NET_PRICING
									);
									break;
							}
							break;
						case 'On-Net Pricing':
							hideIf = this.pricePlan.penaltyFee
								? false
								: this.getITAType === IMSI_PRICE_PLAN_TYPE.IMSI_FROM_CDR;
							break;
						case 'Domestic Roaming':
							hideIf = this.getITAType ? false : true;
							break;
					}
					if (hideIf) return val;
				});
			}

			pricingTypeField.values = pricingTypeField.values.map((val) => ({
				...val,
				disabled:
					this.pricingType === PRICE_PLAN_TYPE.MMS &&
					(val.value === 'Overage' || val.value === 'Domestic Roaming')
						? true
						: false,
			}));
			if (actionOverride === PRICE_PLAN_FORM_STATE.CREATE) {
				const index = this.pricingType === PRICE_PLAN_TYPE.MMS ? 1 : 0;
				pricingTypeField.defaultValue = pricingTypeField.values[index].id;
				this.pricingTypePlan = pricingTypeField.defaultValue;

				pricingTypeField.values.forEach((option, index) => {
					if (
						addedPricingTypes.includes(option.id) &&
						pricingTypeField.defaultValue === option.id
					) {
						pricingTypeField.defaultValue =
							pricingTypeField.values[this.pricingType === PRICE_PLAN_TYPE.MMS ? index : index + 2]
								?.id ?? pricingTypeField.values[index].id;
						this.pricingTypePlan = pricingTypeField.defaultValue;
					}
				});
			}

			this.defaultValues.pricingType = this.pricingTypePlan;

			if (this.pricingTypePlan !== PRICING_OPTIONS.OVERAGE) {
				await this.fetchCostBands();
			}

			this.showPopup = true;

			if (this.itaPartner) {
				this.eventList = this.getStandardItaEventClass();
				this.fullEventList = this.eventList;

				if (
					(this.pricingType === PRICE_PLAN_TYPE.VOICE ||
						this.pricingType === PRICE_PLAN_TYPE.SMS) &&
					this.configurationPartner?.defaultPlan &&
					this.getITAType === IMSI_PRICE_PLAN_TYPE.IMSI_FROM_CDR
				) {
					this.defaultValues = {
						...this.defaultValues,
						pricingType: PRICING_OPTIONS.ON_NET_PRICING,
					};
				}

				if (this.entities && this.entities.length && this.pricingType === PRICE_PLAN_TYPE.DATA) {
					const pricingType = this.entities[0].pricingType;
					if (pricingType === PRICING_OPTIONS.OVERAGE) {
						this.defaultValues = {
							...this.defaultValues,
							pricingType: PRICING_OPTIONS.OVERAGE,
						};
					} else if (pricingType === PRICING_OPTIONS.ON_NET_PRICING) {
						this.defaultValues = {
							...this.defaultValues,
							pricingType: PRICING_OPTIONS.ON_NET_PRICING,
						};
					}
				}
				this.$nextTick().then(async () => {
					const chargeField =
						this.pricingTypePlan === PRICING_OPTIONS.OVERAGE ? 'Overage Charge' : 'Charge';
					this.$refs.form.editFieldConfiguration('charge', 'text', chargeField);
					this.computedEntity = this.computeInitialEntity;

					await this.fetchPricingSchemas();
					this.entityBeforeChange = cloneDeep(this.$refs.form.entity);
				});
			} else {
				this.$nextTick().then(async () => {
					const chargeField =
						this.pricingTypePlan === PRICING_OPTIONS.OVERAGE ? 'Overage Charge' : 'Charge';
					this.$refs.form.editFieldConfiguration('charge', 'text', chargeField);
					this.computedEntity = this.computeInitialEntity;

					await this.fetchEventTypes();
					await this.fetchPricingSchemas();
					if (actionOverride === PRICE_PLAN_FORM_STATE.EDIT && this.customizedPricing) {
						this.setCustomizedPricing();
					}
					this.disableActions = cloneDeep(this.disableActionsRule);
					if (this?.$refs?.form?.entity)
						this.entityBeforeChange = cloneDeep(this.$refs.form.entity);
				});
			}
		},
		handleInitRemovalOfEntity(entity) {
			this.entityToDelete = entity;
			this.entityDeleteDialog = true;
		},
		handleDisapproveDeletion() {
			this.entityDeleteDialog = false;
			this.entityToDelete = null;
		},
		closeStandardPricingPopup() {
			this.showPopup = false;
			this.fetch = false;
			this.resetEntityDelta();
		},
		rollbackChanges(entity) {
			this.$emit('rollbackChanges', entity);
		},
		resetEntityDelta() {
			this.$emit('resetDelta');
			this.entity = undefined;
			this.disablePricingType = false;
		},

		async handleEntityCreationDelegate(formEntity, defaultRating = true, isVoiceDefault = false) {
			if (!formEntity && defaultRating) formEntity = this.$refs.form.entity;
			if (this.selectedDate) formEntity.validFrom = this.selectedDate;
			let entity = cloneDeep({ ...formEntity });
			if (defaultRating) {
				const eventClassCostBand = entity.eventClassCostBandCombinations.map(
					(combination) =>
						combination.eventClass.name +
						(combination?.costBand?.name ? ' | ' + combination.costBand.name : '')
				);
				entity = { ...entity, eventClassCostBand };

				if (this.pricingTypePlan !== entity.pricingType) {
					entity.pricingType = this.pricingTypePlan;
				}

				if (this.entity?.id) entity.id = this.entity.id;

				if (entity && !entity?.customizedPricing) entity.pricingName = entity?.pricingSchema?.name;

				if (entity?.pricingType !== PRICING_OPTIONS.OVERAGE) {
					entity.overageUnit = null;
					entity.mrcIncdOverage = null;
				}

				if (entity?.eventClassCostBandCombinations) {
					if (entity?.pricingType !== PRICING_OPTIONS.OVERAGE) {
						entity.eventClassCostBandCombinations = entity.eventClassCostBandCombinations
							.filter(
								(combination) =>
									!isEmpty(combination.costBand?.id) && !isEmpty(combination.eventClass?.id)
							)
							.map((combination) => {
								return {
									costBand: isEmpty(combination.costBand.id) ? null : combination.costBand,
									eventClass: isEmpty(combination.eventClass.id) ? null : combination.eventClass,
								};
							});
					} else {
						entity.eventClassCostBandCombinations = entity.eventClassCostBandCombinations
							.filter((combination) => !isEmpty(combination.eventClass?.id))
							.map((combination) => {
								return {
									eventClass: isEmpty(combination.eventClass.id) ? null : combination.eventClass,
								};
							});
					}
				}
			}

			if (this.isModifyPricePlan) {
				if (!entity.id) {
					const id = await generateUniqueId();
					this.$emit('createStandardPrice', { ...entity, id });
				} else {
					if (entity.mrcIncdOverage) {
						this.entities.map((el) => {
							if (
								el.pricingType === PRICING_OPTIONS.OVERAGE &&
								el.eventClassCostBand.join() !== entity.eventClassCostBand.join()
							) {
								this.$emit('createStandardPrice', {
									...el,
									mrcIncdOverage: entity.mrcIncdOverage,
									overageUnit: entity.overageUnit,
									rowKey: el.rowKey,
								});
							}
						});
					}
					this.$emit('createStandardPrice', { ...entity, rowKey: this.entity.rowKey });
				}
				if (this.actionOverride !== PRICE_PLAN_FORM_STATE.EDIT) {
					this.newPricingAdded = true;
					EventBus.$emit('global-success', this.$t('app.label.tmo.PRICING_CREATED'));
					this.resetEntityDelta();
				} else {
					this.closeStandardPricingPopup();
				}
				return;
			}
			await this.saveStandardPricingData(entity, true, isVoiceDefault);
		},
		async saveStandardPricingData(entity, defaultRating = true, isVoiceDefault = false) {
			const pricingType = isVoiceDefault ? 'voice' : this.pricingType;
			if (defaultRating) {
				await this.checkDefaultRatingExist();
			}
			if (isEmpty(this.pricePlan)) {
				const id = await generateUniqueId();
				const payload = {
					id: this.getPricePlanId,
					[pricingType]: {
						pricing: [{ ...entity, id }],
						pricingCategory: this.STANDARD_PRICING,
					},
				};
				const action = { action: this.PRICE_PLAN, payload };
				this.newPricingAdded = true;
				this.$store.dispatch('changeRequest/addToChangeSet', action).then(() => {
					if (defaultRating) {
						if (this.actionOverride !== PRICE_PLAN_FORM_STATE.EDIT) {
							EventBus.$emit('global-success', this.$t('app.label.tmo.PRICING_CREATED'));
							this.resetEntityDelta();
						} else {
							this.newPricingAdded = false;
							this.closeStandardPricingPopup();
						}
					}
				});
				return;
			}

			const payload = cloneDeep({ ...this.pricePlan }) ?? {};

			if (this.STANDARD_PRICING === payload[pricingType]?.pricingCategory) {
				if (entity.id) {
					await this.updateChangeSet(payload, {
						[pricingType]: {
							pricing: payload[pricingType].pricing.map((el) => {
								if (el.id === entity.id) {
									return {
										...entity,
									};
								}
								if (el.pricingType === PRICING_OPTIONS.OVERAGE && entity.mrcIncdOverage) {
									if (el.id !== entity.id) {
										return {
											...el,
											mrcIncdOverage: entity.mrcIncdOverage,
											overageUnit: entity.overageUnit,
										};
									} else {
										return { ...entity };
									}
								}
								return el;
							}),
							pricingCategory: this.STANDARD_PRICING,
						},
					});
					return;
				}

				const id = await generateUniqueId();
				const pricing = payload[pricingType].pricing
					? [...payload[pricingType].pricing, { ...omitBy(entity, isNil), id }]
					: [{ ...omitBy(entity, isNil), id }];
				const updatedEntity = {
					[pricingType]: { pricing, pricingCategory: this.STANDARD_PRICING },
				};

				await this.updateChangeSet(payload, updatedEntity);
				return;
			}

			await this.updatePricingAsNewEntity(entity, payload, pricingType);
		},
		async updatePricingAsNewEntity(entity, payload, pricingType) {
			const id = await generateUniqueId();
			const dataPricePlan = {
				[pricingType]: {
					pricingCategory: this.STANDARD_PRICING,
					pricing: [{ ...omitBy(entity, isNil), id }],
				},
			};
			await this.updateChangeSet(payload, dataPricePlan);
		},
		async updateChangeSet(crPayload, entity, defaultRating = true) {
			const payload = { ...crPayload, ...entity };
			const action = { action: this.PRICE_PLAN, payload };
			this.newPricingAdded = true;
			await this.$store.dispatch('changeRequest/updateChangeSetAction', action);
			if (defaultRating) {
				if (this.actionOverride !== PRICE_PLAN_FORM_STATE.EDIT) {
					EventBus.$emit('global-success', this.$t('app.label.tmo.PRICING_CREATED'));
					this.resetEntityDelta();
				} else {
					this.newPricingAdded = false;
					this.closeStandardPricingPopup();
				}
			}
		},
		async handleEntityDeleteDelegate(entity) {
			if (this.isModifyPricePlan) {
				this.$emit('deleteStandardPrice', entity);
				this.closeStandardPricingPopup();
				this.handleDisapproveDeletion();
				return;
			}
			const payload = {
				action: this.PRICE_PLAN,
				id: this.getPricePlanId,
				entityId: entity.id,
				pricingType: this.pricingType,
			};

			await this.$store.dispatch('changeRequest/deleteStandardPricingEntityFromChangeSet', payload);

			this.closeStandardPricingPopup();
			this.handleDisapproveDeletion();
		},
		async getUniqueId() {
			return await generateUniqueId();
		},
		handleSearchInput(searchString) {
			const includedUsage = 'included usage';
			if (
				searchString &&
				searchString.length > 2 &&
				includedUsage.indexOf(searchString.toString().toLocaleLowerCase()) !== -1
			) {
				searchString = 'overage';
			}

			this.search = searchString;
		},
		handleResetChanges() {
			this.$refs.form?.handleResetChanges();
			this.disablePricingType = false;
			if (this.$refs.form) {
				this.handleOpenDialog();
			}
		},
		handleActionCreateEntity() {
			this.$refs.form.actionCreateEntity();
		},
		handleActionSaveEntity() {
			this.$refs.form.actionSaveEntity();
		},
		handleActionDiscardCreateEditEntity() {
			this.$refs.form.actionDiscardCreateEditEntity();
		},
		async defaultVoiceRating(type, isModifyCreate = false, is911 = true) {
			const priceDefaultPlan = this.pricePlan?.defaultPlan ?? this.partnerPricePlan?.defaultPlan;
			if (this.isITAPartner && !priceDefaultPlan) return;
			const standardEventClass = is911
				? { id: '6538', name: DEFAULT_RATING.STANDARD_911 }
				: { id: '9665', name: DEFAULT_RATING.STANDARD_988 };
			const roamingEventClass = is911
				? { id: '6540', name: DEFAULT_RATING.ROAMING_911 }
				: { id: '9666', name: DEFAULT_RATING.ROAMING_988 };

			const standardCostBandList = [
				{ id: '1', name: DEFAULT_RATING.LOCAL_AIRTIME_INTERSTATE },
				{ id: '2', name: DEFAULT_RATING.LOCAL_AIRTIME_INTRASTATE },
				{ id: '3', name: DEFAULT_RATING.LOCAL_DISTANCE_DOMESTIC_INTRASTATE },
				{ id: '4', name: DEFAULT_RATING.LOCAL_DISTANCE_DOMESTIC_INTERSTATE },
			];
			const defaultRating = {
				pricingType: type,
				customizedPricing: true,
				isNonPooled: false,
				measurement: DEFAULT_RATING.MINUTE,
				overageUnit: null,
				scalarRounding: DEFAULT_RATING.ROUNDUP,
				scalarRoundingValue: 1,
				scalarRoundingUnit: DEFAULT_RATING.MINUTE,
				costRounding: DEFAULT_RATING.NEAREST,

				eventClassCostBandCombinations:
					type === PRICING_OPTIONS.ON_NET_PRICING
						? [
								{ costBand: standardCostBandList[0], eventClass: standardEventClass },
								{ costBand: standardCostBandList[1], eventClass: standardEventClass },
								{ costBand: standardCostBandList[2], eventClass: standardEventClass },
								{ costBand: standardCostBandList[3], eventClass: standardEventClass },
						  ]
						: [
								{ costBand: standardCostBandList[0], eventClass: roamingEventClass },
								{ costBand: standardCostBandList[1], eventClass: roamingEventClass },
								{ costBand: standardCostBandList[2], eventClass: roamingEventClass },
								{ costBand: standardCostBandList[3], eventClass: roamingEventClass },
						  ],
				pricingSchema: { id: 0, name: DEFAULT_RATING.STANDARD_VOICE_ONNet, default: false },
				charge: '0',
				eventClassCostBand:
					type === PRICING_OPTIONS.ON_NET_PRICING
						? [
								`${standardEventClass.name} | ${standardCostBandList[0].name}`,
								`${standardEventClass.name} | ${standardCostBandList[1].name}`,
								`${standardEventClass.name} | ${standardCostBandList[2].name}`,
								`${standardEventClass.name} | ${standardCostBandList[3].name}`,
						  ]
						: [
								`${roamingEventClass.name} | ${standardCostBandList[0].name}`,
								`${roamingEventClass.name} | ${standardCostBandList[1].name}`,
								`${roamingEventClass.name} | ${standardCostBandList[2].name}`,
								`${roamingEventClass.name} | ${standardCostBandList[3].name}`,
						  ],
				mrcIncdOverage: null,
				hideEditBtn: true,
				hideDeleteBtn: true,
			};

			if (isModifyCreate) {
				await this.handleEntityCreationDelegate(defaultRating, false, true);
			}
			if (!this.isModifyPricePlan) await this.saveStandardPricingData(defaultRating, false, true);
		},
		async checkDefaultRatingExist(isDefaultRatingCreated = false) {
			const voice = this.getChangeSetPayloadByActionAndId(
				this.getPricePlanId,
				WIZARD_ACTIONS.UPSERT_PRICE_PLAN
			)?.voice;
			const checkItaPartner = !this.isITAPartner
				? true
				: this.isITAPartner && this.pricePlan?.defaultPlan;
			if (
				(!this.getIsIotcc &&
					checkItaPartner &&
					!(voice && voice.pricingCategory === PRICING_CATEGORY.STANDARD_PRICING)) ||
				isDefaultRatingCreated
			) {
				if (
					!voice?.pricing?.some((x) =>
						x.eventClassCostBand.every((t) => t.includes(DEFAULT_RATING.ROAMING_911))
					)
				)
					await this.defaultVoiceRating(PRICING_OPTIONS.DOMESTIC_ROAMING);
				if (
					!voice?.pricing?.some((x) =>
						x.eventClassCostBand.every((t) => t.includes(DEFAULT_RATING.STANDARD_911))
					)
				)
					await this.defaultVoiceRating(PRICING_OPTIONS.ON_NET_PRICING);
				if (
					!voice?.pricing?.some((x) =>
						x.eventClassCostBand.every((t) => t.includes(DEFAULT_RATING.ROAMING_988))
					)
				)
					await this.defaultVoiceRating(PRICING_OPTIONS.DOMESTIC_ROAMING, false, false);
				if (
					!voice?.pricing?.some((x) =>
						x.eventClassCostBand.every((t) => t.includes(DEFAULT_RATING.STANDARD_988))
					)
				)
					await this.defaultVoiceRating(PRICING_OPTIONS.ON_NET_PRICING, false, false);
			}
		},
	},
};
</script>

<style scoped>
.table-form {
	max-width: 100%;
}

>>> .table-business-header-eventClassCostBand {
	min-width: 157px;
}
</style>
