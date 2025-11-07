<template>
	<tmo-price-type-wrapper
		:heading="$t('app.pricing.tmo.MRC_PRICE')"
		:items="chipsItems"
		:loading="chipsLoading"
		:selected-item-id="selectedEntity && selectedEntity.fakeId"
		:show-duplicate-action="showDuplicateAction"
		:show-delete-action="showDeleteAction"
		:show-reset-action="showResetAction"
		:nbiot-validation="isPricePlanTypeNBIOT"
		:partner-price-plan="partnerPricePlan"
		:pricing-type="mrcType"
		:tab-restriction="TAB_RESTRICTION_MRC"
		:disable-add-button="isPoolGroupRestricted"
		@entityCreated="onEntityCreated"
		@chipGroupChange="onChipGroupChange"
		@duplicate="onDuplicate"
		@delete="onDelete"
		@reset="onReset"
	>
		<template v-if="!dataLoading">
			<template v-if="selectedEntity">
				<entity-form
					v-if="selectedEntity"
					ref="entityForm"
					disable-controls
					details-fields-name="formPricePlanMrc"
					:input-entity="selectedEntity"
					:action-override="actionOverride"
					:tab-restriction="TAB_RESTRICTION_MRC"
					:default-values-locked="false"
					:dynamic-disabled-config="dynamicDisabledConfig"
					:dynamic-hide-config="hideNullifyConfig"
					@input="handleInputEntity"
				>
					<template v-slot:formRowTitle="{ formRow }">
						<p class="price-form-component__title">{{ formRow.title }}</p>
					</template>
					<template
						v-slot:custom.mrcAggregationType="{
							label,
							errors,
							dense,
							outlined,
							filled,
							rounded,
							disabled,
							fieldLengthOverride,
							backgroundColor,
							formField,
							simpleGetter,
							simpleSetter,
							fieldBlur,
						}"
					>
						<entity-list-field
							:value="simpleGetter(formField.value)"
							:items="getMrcAggregationTypeFilteredValues"
							:label="label"
							:error-messages="errors"
							:dense="dense"
							:disabled="disabled"
							:outlined="outlined"
							:filled="filled"
							:rounded="rounded"
							:background-color="backgroundColor"
							@input="simpleSetter(formField.value, $event)"
							@blur="fieldBlur(formField)"
						/>
					</template>
					<template v-slot:custom.view.mrcAggregationType="{ entityToView }">
						{{ entityToView.mrcAggregationType }}
					</template>
					<template
						v-slot:custom.unitOfMeasurement="{
							label,
							errors,
							dense,
							outlined,
							filled,
							rounded,
							fieldLengthOverride,
							backgroundColor,
							formField,
							simpleGetter,
							simpleSetter,
							fieldBlur,
						}"
					>
						<entity-list-field
							:value="simpleGetter(formField.value)"
							:items="getUnitOfMeasurementFilteredValues"
							:label="label"
							:error-messages="errors"
							:dense="dense"
							:outlined="outlined"
							:filled="filled"
							:rounded="rounded"
							:background-color="backgroundColor"
							:field-length-override="fieldLengthOverride"
							@input="simpleSetter(formField.value, $event)"
							@blur="fieldBlur(formField, $event)"
						/>
					</template>
				</entity-form>

				<entity-table-form
					v-if="showTableForm"
					ref="entityTableForm"
					class="mt-8"
					entity-headers-name="headersTiersMrcModifyMode"
					:mode="actionOverride === 'view' ? 'view' : 'edit'"
					:entities="tierPricing"
					:button-label="$t('app.buttonNames.tmo.ADD_TIER')"
					:hide-delete-btn="hideDeleteBtn"
					:tab-restriction="TAB_RESTRICTION_MRC"
					:custom-validation="tiersValidation"
					:table-form-permission-key="TIER_PRICING_MRC"
					:add-button-permission-key="TIER_ADD_MRC"
					:disabled="tableFormDisable"
					custom-row-added
					@cellValueChange="handleCellValueChange"
				/>
			</template>

			<div v-else class="pa-3 text-center blue-grey--text text--darken-1">
				{{ $t('app.label.NO_DATA') }}
			</div>
		</template>

		<template v-else>
			<tmo-loader :loading="dataLoading" />
		</template>
	</tmo-price-type-wrapper>
</template>

<script>
import EntityForm from '@/components/commons/EntityForm';
import EntityTableForm from '@/components/commons/entity-table-form/EntityTableForm';
import Formatters from '@/utils/Formatters';
import EntityListField from '@/components/commons/EntityListField';
import { WIZARD_ACTIONS } from '@/utils/mixins/enums/tmo/wizard-actions';
import { cloneDeep, isEmpty } from 'lodash-es';
import { mapGetters } from 'vuex';
import TmoPriceTypeWrapper from '@/components/tmo/change-requests/wizard/price-plan/price-plan-wizard-steps/components/PriceTypeWrapper';
import { RepositoryFactory } from '@/utils/repository/RepositoryFactory';
import {
	MAP_PRICE_PLAN_STATUSES_TO_FORM_STATE,
	PRICE_PLAN_CONFIGURATION_TYPE,
	PRICE_PLAN_STATUSES,
	PRICE_PLAN_TYPE,
	PRICE_PLAN_TYPE_MAPPING_TO_API,
	PRICING_MRC_FIELDS_DICTIONARY,
	PRICING_MRC_THRESHOLD_VALUES,
	PRICING_MRC_UNIT_OF_MEASUREMENT_FILTER,
	PRICING_TYPE,
} from '@/utils/mixins/enums/price/pricePlansEnum';
import { EventBus } from '@/plugins/event-bus';
import store from '@/store/store';
import { generateUniqueId } from '@/components/tmo/change-requests/PromiseIdsPoll';
import { compareStrings } from '@/utils/helpers/compare.helper';
import moment from 'moment';
import {
	mergeBriefObjectsArrayToObjectsArray,
	transformToNormalizedRecord,
} from '@/utils/helpers/transform.helper';
import { convertTypeToPricingType } from '@/utils/helpers/pricing.helper';
import { v4 as uuid } from 'uuid';
import TmoLoader from '@/components/commons/tmo/TmoLoader';
import {
	PERMISSION_KEYS_ENUM,
	TAB_RESTRICTION_KEYS,
} from '@/utils/mixins/enums/permissions/permissionKeysEnum';
import { MVNO_DISH_PARTNER } from '../../../../../../../../../utils/mixins/enums/tmo/change-request-constants';

export default {
	name: 'MrcPriceFormModifyModeComponent',
	components: { TmoPriceTypeWrapper, EntityForm, EntityTableForm, EntityListField, TmoLoader },
	props: {
		pricePlanId: {
			type: String,
		},
		partnerPricePlan: {
			type: Object,
		},
	},

	data() {
		return {
			partnerCategoriesFilter: ['MVNO'],
			NBIOT_VALUES: [
				PRICE_PLAN_CONFIGURATION_TYPE.ANNUAL_TYPE_NAME,
				PRICE_PLAN_CONFIGURATION_TYPE.MONTHLY_TYPE_NAME,
			],
			NON_TIERED: 'Non-Tiered',
			SUBSCRIBER_LEVEL: 'SubscriberLevel',
			payload: null,
			TAB_RESTRICTION_MRC: TAB_RESTRICTION_KEYS.MRC,
			entity: null,
			cellValue: null,
			hideDeleteBtn: (entity, index) => {
				if (index <= 1) return true;
				const tableEntities = this.$refs?.entityTableForm?.tableEntities;
				return tableEntities?.length - 1 !== index;
			},
			tiersValidation: (cell, entity, index) => {
				const tableEntities = this.$refs?.entityTableForm?.tableEntities;

				if (!tableEntities || index == 0) {
					return [];
				}

				if (
					cell.id === 'amount' &&
					entity.amount &&
					parseFloat(tableEntities[index - 1]?.amount) <= parseFloat(entity.amount)
				) {
					return [this.$t('validations.messages.amountErrorMessage')];
				}

				if (cell.id === 'to' && isNaN(entity?.to) && tableEntities.length - 1 === index) {
					return [];
				}
				if (cell.id === 'to' && isNaN(entity?.to)) {
					return [this.$t('validations.messages.toErrorMessage')];
				}

				if (
					cell.id === 'to' &&
					entity.to &&
					parseFloat(tableEntities[index - 1]?.to) >= parseFloat(entity.to)
				) {
					return [this.$t('validations.messages.toErrorMessage')];
				}

				return [];
			},
			chipsItems: [],
			minimumTiers: [{ name: 'Tier 1', from: 0 }, { name: 'Tier 2' }],
			MRC_TIER_PRICING: 'MRC Tier Pricing',
			chipsLoading: false,
			dataLoading: false,
			TIER_PRICING_MRC: PERMISSION_KEYS_ENUM.TIER_PRICING_MRC,
			TIER_ADD_MRC: PERMISSION_KEYS_ENUM.TIER_ADD_MRC,
			mrcType: PRICE_PLAN_TYPE.MRC,
			isPoolGroupRestricted: false,
		};
	},
	computed: {
		...mapGetters('changeRequest', [
			'getChangeSetPayloadByActionAndId',
			'getChangeSetPayloadsByAction',
			'getChangeSetPayloadByAction',
			'getCurrentPartner',
		]),
		...mapGetters('pricing', [
			'getPricePlanSelectedItem',
			'getPricePlanActiveItemId',
			'getRatingAccountNum',
			'getRatingAccountTariffID',
			'getPricePlanId',
			'getPricePlanItemById',
			'getPoolGroupRestricted',
		]),
		...mapGetters('dictionary', ['getDictionaryListValues']),
		...mapGetters('pricePlans', ['getPenaltyFee']),
		...mapGetters('config', ['getSystemInfo']),
		selectedEntity() {
			return this.getPricePlanSelectedItem(this.mrcType);
		},
		isPricePlanTypeNBIOT() {
			return (
				this.partnerPricePlan && this.NBIOT_VALUES.includes(this.partnerPricePlan?.pricePlanType)
			);
		},
		isITAPartner() {
			const upsertPartner = this.getChangeSetPayloadByAction(WIZARD_ACTIONS.UPSERT_PARTNER);
			return upsertPartner?.itaPartner || this.getCurrentPartner?.itaPartner;
		},
		dynamicDisabledConfig() {
			return {
				validFrom: () => false,
				pricingType: () =>
					this.getCurrentPartner?.id === MVNO_DISH_PARTNER.ID
						? false
						: !(
								this.isPricePlanTypeNBIOT ||
								(this.isITAPartner && this.partnerPricePlan?.penaltyFee)
						  ),
				unitOfMeasurement: () => !this.isPricePlanTypeNBIOT,
				pricePlanCategory: () => (this.isITAPartner ? false : !this.isPricePlanTypeNBIOT),
				taxCategory: ({ mrc, pricingType }) =>
					this.isITAPartner
						? false
						: this.isPricePlanTypeNBIOT
						? false
						: !(pricingType === 'Non-Tiered' && !mrc),
				mrcAggregationType: () => !this.isPricePlanTypeNBIOT,
			};
		},
		hideNullifyConfig() {
			return {
				usageThreshold: (_) =>
					this.partnerPricePlan?.pricePlanType === PRICE_PLAN_CONFIGURATION_TYPE.ANNUAL_TYPE_NAME,
				unitOfMeasurement: (_) =>
					this.partnerPricePlan?.pricePlanType === PRICE_PLAN_CONFIGURATION_TYPE.MONTHLY_TYPE_NAME
						? false
						: this.isPricePlanTypeNBIOT,
				thresholdValueAttribute: (_) =>
					this.partnerPricePlan?.pricePlanType === PRICE_PLAN_CONFIGURATION_TYPE.ANNUAL_TYPE_NAME,
			};
		},
		isSubscribeUsage() {
			const payload = this.getChangeSetPayloadByAction(WIZARD_ACTIONS.UPSERT_PARTNER) ?? {};
			const partnerCategoryId = payload.partnerCategory
				? payload.partnerCategory.id
				: this.getCurrentPartner.partnerCategory?.id;
			return (
				partnerCategoryId === '9144543988713378919' ||
				partnerCategoryId === '9138799884813227315' ||
				partnerCategoryId === '9150460449813272257'
			);
		},
		getUnitOfMeasurementFilteredValues() {
			if (isEmpty(this.selectedEntity.thresholdValueAttribute)) {
				return [];
			}

			return this.getDictionaryListValues(
				PRICING_MRC_FIELDS_DICTIONARY.UNIT_OF_MEASUREMENT,
				true
			).filter((item) => {
				switch (this.selectedEntity.thresholdValueAttribute) {
					case PRICING_MRC_THRESHOLD_VALUES.SUBSCRIBE_USAGE:
						return PRICING_MRC_UNIT_OF_MEASUREMENT_FILTER.SUBSCRIBE_USAGE.includes(item.value);
					case PRICING_MRC_THRESHOLD_VALUES.TOT_AVG_ACT_SUB_CNT:
					case PRICING_MRC_THRESHOLD_VALUES.BILL_DAY_TOTAL_ACCT_SUB_CNT:
						return PRICING_MRC_UNIT_OF_MEASUREMENT_FILTER.COUNT_USAGE.includes(item.value);
					case PRICING_MRC_THRESHOLD_VALUES.TOT_ONNET_VOICE_USAGE:
					case PRICING_MRC_THRESHOLD_VALUES.TOT_DOM_ROM_VOICE_USAGE:
					case PRICING_MRC_THRESHOLD_VALUES.AVG_SUB_ONNET_VOICE_USAGE:
						return PRICING_MRC_UNIT_OF_MEASUREMENT_FILTER.MINUTE_USAGE.includes(item.value);
					case PRICING_MRC_THRESHOLD_VALUES.AVG_SUB_ONNET_GPRS_USAGE:
					case PRICING_MRC_THRESHOLD_VALUES.TOT_ONNET_GPRS_USAGE:
					case PRICING_MRC_THRESHOLD_VALUES.TOT_DOM_ROM_GPRS_USAGE:
						return PRICING_MRC_UNIT_OF_MEASUREMENT_FILTER.BYTE_USAGE.includes(item.value);
					default:
						return PRICING_MRC_UNIT_OF_MEASUREMENT_FILTER.BYTE_USAGE.includes(item.value);
				}
			});
		},
		getMrcAggregationTypeFilteredValues() {
			const payload = this.getChangeSetPayloadByAction(WIZARD_ACTIONS.UPSERT_PARTNER);
			if (
				(this.getCurrentPartner &&
					this.partnerCategoriesFilter.includes(this.getCurrentPartner.partnerCategory.name)) ||
				(payload && this.partnerCategoriesFilter.includes(payload?.partnerCategory?.name))
			) {
				return this.getDictionaryListValues(
					PRICING_MRC_FIELDS_DICTIONARY.MRC_AGGREGATION_TYPE,
					true
				).filter((el) =>
					this.selectedEntity?.pricingType === this.NON_TIERED
						? el.text !== this.SUBSCRIBER_LEVEL && el.text !== this.MRC_TIER_PRICING
						: el.text !== this.SUBSCRIBER_LEVEL
				);
			}
			if (this.selectedEntity?.pricingType === this.NON_TIERED) {
				return this.getDictionaryListValues(
					PRICING_MRC_FIELDS_DICTIONARY.MRC_AGGREGATION_TYPE,
					true
				).filter((el) => el.text !== this.MRC_TIER_PRICING);
			}
			return this.getDictionaryListValues(PRICING_MRC_FIELDS_DICTIONARY.MRC_AGGREGATION_TYPE, true);
		},
		actionOverride() {
			const selectedEntityStatus = this.selectedEntity?.status?.toUpperCase();

			return selectedEntityStatus && MAP_PRICE_PLAN_STATUSES_TO_FORM_STATE[selectedEntityStatus];
		},
		showTableForm() {
			return this.selectedEntity?.pricingType === 'Tier Pricing';
		},
		tierPricing() {
			return this.selectedEntity?.tierPricing
				? cloneDeep(this.selectedEntity.tierPricing)
				: this.minimumTiers;
		},
		showActions() {
			return !this.chipsLoading && !this.dataLoading && this.selectedEntity?.fakeId;
		},
		showDuplicateAction() {
			return (
				this.showActions &&
				this.selectedEntity?.status !== PRICE_PLAN_STATUSES.DELETED &&
				!this.isPoolGroupRestricted
			);
		},
		showDeleteAction() {
			const status = this.selectedEntity?.status;
			// return status === PRICE_PLAN_STATUSES.NEW || status === PRICE_PLAN_STATUSES.FUTURE;
			// TODO: delete FUTURE will be part of CD3.2.
			return this.showActions && PRICE_PLAN_STATUSES.NEW === status;
		},
		showResetAction() {
			return this.showActions && this.selectedEntity?.status === PRICE_PLAN_STATUSES.DELETED;
		},
		tableFormDisable() {
			return this.selectedEntity?.status === PRICE_PLAN_STATUSES.DELETED;
		},
		computedDeletedMrcPricePlanById() {
			return this.getChangeSetPayloadByActionAndId(
				this.pricePlanId,
				WIZARD_ACTIONS.DELETE_PRICE_PLAN_MRC_RATE
			);
		},
		selectedPricingType() {
			const ind = this.chipsItems?.findIndex((item) =>
				item?.heading?.includes(this.selectedEntity?.validFrom)
			);
			if (ind > 0) {
				let prevId = this.chipsItems[ind - 1].id;
				const pricingType = this.getPricePlanItemById(prevId, 'mrc')?.pricingType ?? null;
				return pricingType;
			}
			return null;
		},
	},
	watch: {
		selectedEntity(selectedEntity, previousEntity) {
			if (!isEmpty(previousEntity) && previousEntity?.fakeId == selectedEntity.fakeId) {
				return;
			}
			this.chipsItems = this.chipsItems.map((chip) => {
				if (chip.id === selectedEntity.fakeId) {
					return {
						...chip,
						heading: selectedEntity.validFrom,
						statuses: [
							{ value: selectedEntity.pricingType, text: selectedEntity.pricingType },
							{ value: selectedEntity.status, text: selectedEntity.status },
						],
					};
				}

				return { ...chip };
			});
			if (
				selectedEntity.pricingType === PRICING_TYPE.NON_TIERED &&
				this.isITAPartner &&
				this.$refs.entityForm
			) {
				this.$refs.entityForm.editFieldConfiguration(
					'thresholdValueAttribute',
					'filterExpression',
					'(value!="SubscriberUsage")',
					false
				);
			}
			this.updateRateData(selectedEntity);
		},
	},
	created() {
		this.initPricePlanConfiguration();
	},
	beforeDestroy() {
		this.$store.dispatch('pricing/removePricePlanItemsData', this.mrcType);
	},
	methods: {
		async fetchTimelines() {
			await this.$store.dispatch('loadingState/addLoadingPrice');
			try {
				this.chipsLoading = true;
				let timeLines = await this.fetchTimeline();
				if (!timeLines) {
					timeLines = await this.fetchTimeline(true);
				}
				return timeLines;
			} catch (e) {
				EventBus.$emit('global-error', e);
			} finally {
				this.chipsLoading = false;
				await this.$store.dispatch('loadingState/deleteLoadingPrice');
			}
		},
		async fetchTimeline(isPPA = false) {
			await this.$store.dispatch('loadingState/addLoadingPrice');
			await RepositoryFactory.get('repoPricePlanList')
				.get(this.getPricePlanId)
				.then(async ({ data }) => {
					await this.$store.dispatch('pricePlans/setPenaltyFee', data?.penaltyFee ? 'T' : 'F');
				});
			try {
				const { data: timelineData } = await RepositoryFactory.get(
					'repoPricePlanList'
				).getPricePlanTimeline(
					this.getCurrentPartner.id,
					this.getRatingAccountNum,
					this.getRatingAccountTariffID,
					isPPA ? PRICE_PLAN_TYPE_MAPPING_TO_API.MRC_PPA_ID : PRICE_PLAN_TYPE_MAPPING_TO_API.MRC,
					isPPA,
					this.getPenaltyFee
				);

				return timelineData.timelineList;
			} catch (e) {
				EventBus.$emit('global-error', e);
			} finally {
				await this.$store.dispatch('loadingState/deleteLoadingPrice');
			}
		},
		async updateRateData(entity) {
			const rate = await this.fetchRateDataFromPartner(entity);

			// if data already has been fetched => return
			if (entity.isDataFetched !== false) {
				return;
			}

			const updatedEntity = { ...entity, ...rate, isDataFetched: true };
			this.dispatchUpdateMrcItemData({
				...updatedEntity,
				fakeId: updatedEntity.fakeId,
				validFrom: entity.validFrom,
			});
		},
		async fetchRateDataFromPartner(entity) {
			try {
				await this.$store.dispatch('loadingState/addLoadingPrice');
				this.dataLoading = true;

				const { data: rate } = await RepositoryFactory.get('repoPricePlanList').getPricePlanRates(
					this.mrcType.toUpperCase(),
					this.pricePlanId,
					entity.validFrom,
					this.getPenaltyFee
				);

				if (rate?.[0]?.tierPricingList) {
					return rate[0].tierPricingList[0];
				}

				return rate[0];
			} catch (e) {
				EventBus.$emit('global-error', e);
			} finally {
				await this.$store.dispatch('loadingState/deleteLoadingPrice');
				this.dataLoading = false;
			}
		},
		async initPricePlanConfiguration() {
			try {
				const [partnerRates, changeSetRates] = await Promise.all([
					this.fetchTimelines(),
					this.getMrcPricePlanFromChangeSet(),
				]);

				this.setConfiguration(partnerRates, changeSetRates);
			} catch (e) {
				EventBus.$emit('global-error', e);
			}
		},
		getPreparedTimeline(timeline) {
			// Need to add statuses, fakeId and convert type -> pricingType
			const sortedRates = timeline.sort((a, b) =>
				compareStrings(
					moment(a.validFrom).format(Formatters.DATE_FORMAT),
					moment(b.validFrom).format(Formatters.DATE_FORMAT)
				)
			);

			const today = moment().format(Formatters.DATE_FORMAT);

			return sortedRates.map((rate, index, rates) => {
				const currentValidFromMomentDate = moment(rate.validFrom).format(Formatters.DATE_FORMAT);
				const nextValidFromMomentDate =
					rates[index + 1] && moment(rates[index + 1].validFrom).format(Formatters.DATE_FORMAT);

				const currentIsBefore = moment(currentValidFromMomentDate).isSameOrBefore(today);
				const nextIsBefore =
					nextValidFromMomentDate && moment(nextValidFromMomentDate).isBefore(today);

				let status;

				if (currentIsBefore && nextIsBefore) {
					status = PRICE_PLAN_STATUSES.EXPIRED;
				} else if (currentIsBefore && !nextIsBefore) {
					status = PRICE_PLAN_STATUSES.ACTIVE;
				} else {
					status = PRICE_PLAN_STATUSES.FUTURE;
				}
				return {
					...rate,
					status,
					fakeId: uuid(),
					pricingType: convertTypeToPricingType(rate.type),
					isDataFetched: false,
				};
			});
		},
		setConfiguration(partnerRates, changeSetRates) {
			const preparedTimeline = partnerRates ? this.getPreparedTimeline(partnerRates) : [];
			const changeSetRatesWithStatuses = changeSetRates.map((rate) => {
				return rate.status
					? { ...rate, fakeId: rate.id }
					: { ...rate, fakeId: rate.id, status: PRICE_PLAN_STATUSES.NEW };
			});

			const allRates = mergeBriefObjectsArrayToObjectsArray(
				changeSetRatesWithStatuses,
				preparedTimeline,
				'validFrom'
			);

			const activeRateId =
				allRates.filter((rate) => rate.status === PRICE_PLAN_STATUSES.ACTIVE)[0]?.fakeId ??
				allRates[0]?.fakeId;

			this.dispatchUpdateMrcItemsData(transformToNormalizedRecord(allRates, 'fakeId'));
			this.dispatchAddMrcSelectedItemId(activeRateId);

			const chips = allRates.map((rate) => {
				return {
					id: rate.fakeId,
					heading: rate.validFrom,
					statuses: [
						{ value: rate.pricingType, text: rate.pricingType },
						{ value: rate.status, text: rate.status },
					],
				};
			});

			this.setChipsItems(chips);
		},
		async getMrcPricePlanFromChangeSet() {
			const upsertPricePlanMrc = this.getChangeSetPayloadByActionAndId(
				this.pricePlanId,
				WIZARD_ACTIONS.UPSERT_PRICE_PLAN_MRC_RATE
			);

			const deletedPricePlanMrc = this.getChangeSetPayloadByActionAndId(
				this.pricePlanId,
				WIZARD_ACTIONS.DELETE_PRICE_PLAN_MRC_RATE
			);

			const deletedRatesFromChangeSet =
				deletedPricePlanMrc?.mrc?.map((rate) => {
					const id = rate.rateId ?? uuid();
					return { fakeId: id, id, status: PRICE_PLAN_STATUSES.DELETED, validFrom: rate.validFrom };
				}) ?? [];
			const upsertRatesFromChangeSet = cloneDeep(upsertPricePlanMrc?.mrc) ?? [];

			return [...upsertRatesFromChangeSet, ...deletedRatesFromChangeSet];
		},
		setChipsItems(newItems) {
			this.chipsItems = [...this.chipsItems, ...newItems];
		},
		async onEntityCreated(entity) {
			try {
				if (
					isEmpty(entity.thresholdValueAttribute) &&
					entity.pricingType !== PRICING_TYPE?.NON_TIERED
				) {
					entity.thresholdValueAttribute = PRICING_MRC_THRESHOLD_VALUES.TOT_AVG_ACT_SUB_CNT;
				}
				if (
					isEmpty(entity.chargeAppliedAttribute) &&
					entity.pricingType !== PRICING_TYPE?.NON_TIERED
				) {
					entity.chargeAppliedAttribute = 'Charging Rate';
				}
				const id = await generateUniqueId();

				const newChipsItem = {
					heading: moment(entity.validFrom).format(Formatters.DATE_FORMAT),
					id,
					statuses: [
						{ value: entity.pricingType, text: entity.pricingType },
						{ value: PRICE_PLAN_STATUSES.NEW, text: PRICE_PLAN_STATUSES.NEW },
					],
				};
				if (this.isPricePlanTypeNBIOT) {
					entity['frequency'] =
						this.partnerPricePlan?.pricePlanType === PRICE_PLAN_CONFIGURATION_TYPE.ANNUAL_TYPE_NAME
							? 'Annual'
							: 'Monthly';
					if (
						this.partnerPricePlan?.pricePlanType === PRICE_PLAN_CONFIGURATION_TYPE.ANNUAL_TYPE_NAME
					) {
						entity['usageThresholdUnit'] = 'MB';
						entity['usageThreshold'] = 12;
					}

					entity['pricePlanCategory'] = {
						id: 'Misc Charge',
						name: 'Misc Charge',
					};
					entity['taxCategory'] = {
						id: '35',
						name: '12|1  -  Internet Services|Internet Access',
					};
					entity['mrcAggregationType'] = 'SubscriberLevel';
				} else if (this.isITAPartner) {
					entity['pricePlanCategory'] = {
						id: 'Plan Charge',
						name: 'Plan Charge',
					};
					entity['taxCategory'] = {
						id: '35',
						name: '12|1  -  Internet Services|Internet Access',
					};
					entity['frequency'] = 'Monthly';
					if (this.partnerPricePlan?.penaltyFee) {
						entity['pricingType'] = PRICING_TYPE.NON_TIERED;
					}
				} else {
					entity['frequency'] = 'Monthly';
				}

				if (!entity?.hasOwnProperty('pricePlanCategory')) {
					entity.pricePlanCategory = '';
				}
				if (!entity?.hasOwnProperty('taxCategory')) {
					entity.taxCategory = '';
				}

				this.dispatchAddMrcItemData(entity, id, PRICE_PLAN_STATUSES.NEW);
				this.dispatchAddMrcSelectedItemId(id);

				this.setChipsItems([newChipsItem]);
			} catch (e) {
				EventBus.$emit('global-error', e);
			}
		},
		onChipGroupChange(selectedId) {
			this.dispatchAddMrcSelectedItemId(selectedId);
		},
		async onDuplicate(entity) {
			const id = await generateUniqueId();

			const newChipsItem = {
				heading: entity.validFrom,
				id,
				statuses: [
					{ value: this.selectedEntity.pricingType, text: this.selectedEntity.pricingType },
					{ value: PRICE_PLAN_STATUSES.NEW, text: PRICE_PLAN_STATUSES.NEW },
				],
			};

			const selectedEntity = { ...cloneDeep(this.selectedEntity) };
			this.dispatchAddMrcItemData(
				{ ...selectedEntity, validFrom: entity.validFrom },
				id,
				PRICE_PLAN_STATUSES.NEW
			);
			this.dispatchAddMrcSelectedItemId(id);

			this.setChipsItems([newChipsItem]);
		},
		onDelete() {
			this.$store.dispatch('pricing/setPoolGroupRestricted', false);
			this.isPoolGroupRestricted = false;
			if (this.selectedEntity.status === PRICE_PLAN_STATUSES.NEW) {
				const selectedEntityId = this.selectedEntity.fakeId;

				this.dispatchAddMrcSelectedItemId(this.getPricePlanActiveItemId(this.mrcType));
				store.dispatch('pricing/removePricePlanItemData', {
					type: this.mrcType,
					id: selectedEntityId,
				});

				const oldChips = cloneDeep(this.chipsItems);
				this.chipsItems = oldChips.filter((chip) => chip.id !== selectedEntityId);
			} else {
				// for 'future'
				const statusPayload = {
					id: this.selectedEntity.fakeId,
					status: PRICE_PLAN_STATUSES.DELETED,
				};
				this.dispatchUpdateMrcItemStatus(statusPayload);
			}
		},
		onReset() {
			const statusPayload = {
				id: this.selectedEntity.fakeId,
				status: PRICE_PLAN_STATUSES.FUTURE,
			};
			this.dispatchUpdateMrcItemStatus(statusPayload);

			if (!this.computedDeletedMrcPricePlanById.mrc) {
				return;
			}

			const restDeletedItemsInChangeSet = this.computedDeletedMrcPricePlanById.mrc.filter(
				(item) => item.rateId !== this.selectedEntity.id
			);

			if (isEmpty(restDeletedItemsInChangeSet)) {
				this.$store.dispatch('changeRequest/deleteChangeSetAction', {
					action: WIZARD_ACTIONS.DELETE_PRICE_PLAN_MRC_RATE,
					id: this.computedDeletedMrcPricePlanById.id,
				});
			} else {
				this.$store.dispatch('changeRequest/updateChangeSetAction', {
					action: WIZARD_ACTIONS.DELETE_PRICE_PLAN_MRC_RATE,
					payload: [...restDeletedItemsInChangeSet],
				});
			}
		},
		checkRestrictedFields(entity) {
			const isBlockPoolGroupEnable = this.getSystemInfo?.toggleInfo?.toggleConfig?.find(
				(el) => el?.key === 'PCW_Block_Pool_Group_CRs.ON'
			)?.value;
			const item = entity?.pricingType ? entity : this.selectedEntity;
			if (
				isBlockPoolGroupEnable &&
				this.partnerPricePlan?.hasCombinationExist &&
				item?.pricingType &&
				item?.pricingType !== this.selectedPricingType
			) {
				this.isPoolGroupRestricted = true;
				this.$store.dispatch('pricing/setPoolGroupRestricted', this.isPoolGroupRestricted);
				this.$emit('disabledNext', this.isPoolGroupRestricted);
			} else {
				this.isPoolGroupRestricted = false;
				this.$store.dispatch('pricing/setPoolGroupRestricted', this.isPoolGroupRestricted);
				this.$emit('disabledNext', this.isPoolGroupRestricted);
			}
		},
		handleInputEntity(entity) {
			this.checkRestrictedFields(entity);
			if (entity?.pricingType === 'Tier Pricing') {
				entity.chargeAppliedAttribute = 'Charging Rate';
				entity.mrc = null;
				entity.mrcAggregationType = null;
			}
			if (
				isEmpty(entity.thresholdValueAttribute) &&
				isEmpty(this.selectedEntity.thresholdValueAttribute) &&
				!this.isPricePlanTypeNBIOT
			) {
				this.dispatchUpdateMrcItemData({
					fakeId: this.selectedEntity.fakeId,
					unitOfMeasurement: null,
				});
			}
			if (entity.pricingType === 'Non-Tiered') {
				this.dispatchUpdateMrcItemData({
					...entity,
					tierPricing: null,
					fakeId: this.selectedEntity.fakeId,
				});
			}
			if (entity?.mrcAggregationType === this.MRC_TIER_PRICING) {
				this.dispatchUpdateMrcItemData({ ...entity, mrc: 0, fakeId: this.selectedEntity.fakeId });
			} else {
				this.dispatchUpdateMrcItemData({ ...entity, fakeId: this.selectedEntity.fakeId });
			}
		},
		handleCellValueChange(cellValue) {
			if (!isEmpty(cellValue)) {
				if (isEmpty(this.cellValue)) this.cellValue = this.tierPricing;

				// Verifies if array lengths are the same
				if (cellValue.length > this.cellValue.length) {
					this.cellValue.push(cellValue[cellValue.length - 1]);
				}
				if (cellValue.length < this.cellValue.length) {
					this.cellValue.splice(this.cellValue.length - 1);
				}
				cellValue.forEach((cell, index) => {
					// Parses the value to int to avoid all possibilities of the user adding float values
					cell.to = parseInt(cell.to);

					// Changes the number to positive if the user inputs a negative number
					if (cell.to < 0) {
						cell.to = cell.from + 1;
					}
					if (cell.amount < 0) cell.amount = 0;

					if (cell.to !== this.cellValue[index].to) {
						if (cellValue[index + 1]) {
							cellValue[index + 1].from = cell.to;
							cellValue[index + 1].to = cellValue[index + 1].to ? cellValue[index + 1].to : null;
						}
						let slicedCells = cellValue.slice(index + 1);
						if (slicedCells?.length) {
							slicedCells.forEach((c) => {
								if (c.from < cell.to) {
									c.from = null;
									c.to = null;
								}
							});
						}
					}
					this.cellValue[index] = { ...this.cellValue[index], ...cell };
				});
			}
			const delta = { tierPricing: cloneDeep(cellValue) };

			this.dispatchUpdateMrcItemData({ ...delta, fakeId: this.selectedEntity.fakeId });
		},
		dynamicDisableFunction() {
			return this.selectedEntity.status === PRICE_PLAN_STATUSES.DELETED;
		},
		dispatchUpdateMrcItemStatus(statusPayload) {
			store.dispatch('pricing/updatePricePlanItemStatus', {
				type: this.mrcType,
				payload: statusPayload,
			});
		},
		dispatchUpdateMrcItemData(item) {
			store.dispatch('pricing/updatePricePlanItemData', {
				type: this.mrcType,
				payload: item,
			});
		},
		dispatchAddMrcSelectedItemId(id) {
			store.dispatch('pricing/addPricePlanSelectedItemId', { type: this.mrcType, id });
		},
		dispatchAddMrcItemData(entity, id, status) {
			store.dispatch('pricing/addPricePlanItemData', {
				type: this.mrcType,
				payload: {
					...entity,
					id,
					fakeId: id,
					status,
				},
			});
		},
		dispatchUpdateMrcItemsData(items) {
			store.dispatch('pricing/updatePricePlanItemsData', {
				type: this.mrcType,
				payload: items,
			});
		},
	},
};
</script>

<style scoped></style>
