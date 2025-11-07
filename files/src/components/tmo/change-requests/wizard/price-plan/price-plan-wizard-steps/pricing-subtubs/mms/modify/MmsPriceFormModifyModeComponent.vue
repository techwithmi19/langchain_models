<template>
	<tmo-price-type-wrapper
		:items="chipsItems"
		:loading="chipsLoading"
		:selected-item-id="getDataSelectedItemId(PRICE_TYPE)"
		:heading="computedPricePlanHeading"
		:show-duplicate-action="showDuplicateAction"
		:show-delete-action="showDeleteAction"
		:isUsagetab="true"
		:tab-restriction="TAB_RESTRICTION_MMS"
		:show-reset-action="showResetAction"
		:pricing-type="PRICE_TYPE"
		@entityCreated="onEntityCreated"
		@chipGroupChange="onChipGroupChange"
		@duplicate="onDuplicate"
		@delete="onDelete"
		@reset="onReset"
	>
		<template
			v-slot:custom.pricingType="{
				label,
				disabled,
				readonly,
				errors,
				dense,
				outlined,
				filled,
				rounded,
				backgroundColor,
				fieldBlur,
				formField,
				simpleGetter,
				simpleSetter,
			}"
		>
			<entity-list-field
				:value="simpleGetter('pricingType')"
				:items="getPricingCategoryFilteredValues"
				:label="label"
				:disabled="disabled"
				:readonly="readonly"
				:error-messages="errors"
				item-value="value"
				item-text="text"
				:dense="dense"
				:outlined="outlined"
				:filled="filled"
				:rounded="rounded"
				:background-color="backgroundColor"
				@input="simpleSetter(formField.value, $event)"
				@blur="fieldBlur($event)"
			/>
		</template>

		<template v-if="!dataLoading">
			<template v-if="currentRatePlan && currentRatePlan.chipId">
				<price-plan-type-wrapper
					modify
					details-fields-name-override="formMMSPricePlan"
					dialog-details-fields-name="formMMSPricing"
					ref="pricePlanWrapper"
					:pricing-type="PRICE_TYPE"
					:input-entity="ratePlanData"
					:active="isActiveStatus"
					:read-only-cols="2"
					:disabled="tableFormDisable"
					:tab-restriction="TAB_RESTRICTION_MMS"
					:dynamic-disable-function="dynamicDisableFunction"
					@entity-updated-delta="onHandleEntityDelta"
					@entity-updated="onHandleEntityUpdated"
					@cellValueChange="onHandleCellValueChange"
					@saveStandardEntity="onSaveStandardRate"
					@deleteStandardPrice="onDeleteStandardRate"
					@changeDate="onChangeDate"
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
import EntityListField from '@/components/commons/EntityListField';
import TmoPriceTypeWrapper from '@/components/tmo/change-requests/wizard/price-plan/price-plan-wizard-steps/components/PriceTypeWrapper';
import PricePlanTypeWrapper from '@/components/tmo/change-requests/wizard/price-plan/price-plan-wizard-steps/components/PricePlanTypeWrapper';
import { generateUniqueId } from '@/components/tmo/change-requests/PromiseIdsPoll';
import { RepositoryFactory } from '@/utils/repository/RepositoryFactory';
import {
	PRICE_PLAN_STATUSES,
	PRICE_PLAN_TYPE,
	PRICE_PLAN_TYPE_MAPPING_TO_API,
	PRICING_CATEGORY,
} from '@/utils/mixins/enums/price/pricePlansEnum';
import { mergeBriefObjectsArrayToObjectsArray } from '@/utils/helpers/transform.helper';
import { WIZARD_ACTIONS } from '@/utils/mixins/enums/tmo/wizard-actions';
import Formatters from '@/utils/Formatters';
import { compareStrings, isSameMomentDay } from '@/utils/helpers/compare.helper';
import { EventBus } from '@/plugins/event-bus';
import { cloneDeep, isEmpty } from 'lodash-es';
import { v4 as uuidv4 } from 'uuid';
import { mapGetters } from 'vuex';
import moment from 'moment-timezone';
import TmoLoader from '@/components/commons/tmo/TmoLoader';
import { DEFAULT_RATING } from '../../../../../../../../../utils/mixins/enums/price/pricePlansEnum';
import { TAB_RESTRICTION_KEYS } from '@/utils/mixins/enums/permissions/permissionKeysEnum';

export default {
	name: 'MmsPriceFormModifyModeComponent',
	components: { PricePlanTypeWrapper, TmoPriceTypeWrapper, EntityListField, TmoLoader },
	data() {
		return {
			chipsItems: [],
			PRICE_TYPE: PRICE_PLAN_TYPE.MMS,
			chipsLoading: false,
			dataLoading: false,
			TAB_RESTRICTION_MMS: TAB_RESTRICTION_KEYS.MMS,
		};
	},
	computed: {
		...mapGetters('pricing', [
			'getPricePlanId',
			'getDataItemById',
			'getDataSelectedItemId',
			'getRatingAccountTariffID',
			'getRatingAccountNum',
		]),
		...mapGetters('dictionary', ['getDictionaryListValues']),
		...mapGetters('changeRequest', ['getChangeSetPayloadByActionAndId', 'getCurrentPartner']),
		...mapGetters('pricePlans', ['getPenaltyFee']),
		...mapGetters('config', ['getSystemInfo']),
		selectedId() {
			return this.getDataSelectedItemId(this.PRICE_TYPE);
		},
		getPricingCategoryFilteredValues() {
			return this.getDictionaryListValues('PricingCategory').filter((item) => {
				return PRICING_CATEGORY.STANDARD_PRICING.includes(item.value);
			});
		},
		currentRatePlan() {
			return this.getDataItemById(this.PRICE_TYPE, this.selectedId) ?? {};
		},
		computedModifiedMmsPricePlanRate() {
			return (
				this.getChangeSetPayloadByActionAndId(
					this.getPricePlanId,
					WIZARD_ACTIONS.UPSERT_PRICE_PLAN_MMS_RATE
				) ?? {}
			);
		},
		computedDeletedMmsPricePlanRate() {
			return (
				this.getChangeSetPayloadByActionAndId(
					this.getPricePlanId,
					WIZARD_ACTIONS.DELETE_PRICE_PLAN_MMS_RATE
				) ?? {}
			);
		},
		computedPricePlanHeading() {
			return this.currentRatePlan.pricingCategory;
		},
		ratePlanData() {
			const priceRate = cloneDeep(this.currentRatePlan);

			const { pricingCategory, validFrom, tierPricing, pricing } = priceRate;

			if (PRICING_CATEGORY.STANDARD_PRICING === pricingCategory) {
				return { pricingCategory, validFrom, pricing };
			}
			return { pricingCategory, validFrom, tierPricing, form: priceRate };
		},
		isActiveStatus() {
			if (!this.ratePlanStatus) {
				//TODO: fix, it happened because I don't set status for partner items
				return true;
			}
			return [
				PRICE_PLAN_STATUSES.ACTIVE,
				PRICE_PLAN_STATUSES.EXPIRED,
				PRICE_PLAN_STATUSES.FUTURE,
			].includes(this.ratePlanStatus);
		},
		showDuplicateAction() {
			const isStandardPricing =
				PRICING_CATEGORY.STANDARD_PRICING === this.currentRatePlan.pricingCategory;
			const isRatePlanEmpty = isStandardPricing
				? this.currentRatePlan?.pricing?.length
				: this.currentRatePlan?.id;
			return (
				PRICE_PLAN_STATUSES.DELETED !== this.ratePlanStatus &&
				!!isRatePlanEmpty &&
				this.selectedChipStatus !== PRICE_PLAN_STATUSES.PENDING_DELETE
			);
		},
		selectedChipStatus() {
			return this.chipsItems?.find((el) => el.id === this.selectedId)?.statuses?.[1]?.value;
		},
		showDeleteAction() {
			return [PRICE_PLAN_STATUSES.NEW, PRICE_PLAN_STATUSES.FUTURE].includes(
				this.selectedChipStatus
			);
		},
		tableFormDisable() {
			return PRICE_PLAN_STATUSES.NEW !== this.ratePlanStatus;
		},
		showResetAction() {
			return (
				PRICE_PLAN_STATUSES.DELETED === this.ratePlanStatus ||
				this.selectedChipStatus === PRICE_PLAN_STATUSES.PENDING_DELETE
			);
		},
		ratePlanStatus() {
			return this.currentRatePlan?.status;
		},
	},
	created() {
		this.initDataPricePlanConfiguration();
	},
	methods: {
		async initDataPricePlanConfiguration() {
			try {
				const timelineList = await this.fetchDataPriceTimelines();

				const upsertDataPricePlan = cloneDeep(this.computedModifiedMmsPricePlanRate?.mms) ?? [];
				const deleteDataPricePlan = cloneDeep(this.computedDeletedMmsPricePlanRate?.mms) ?? [];

				if (isEmpty(timelineList)) {
					if (!isEmpty(upsertDataPricePlan)) {
						const dataPricePlan = upsertDataPricePlan[0];
						this.setChipItems(upsertDataPricePlan);
						this.setDataRatePlan({ ...dataPricePlan, chipId: dataPricePlan.id });
						this.setDataRatePlanId(dataPricePlan.id);
					}
					return;
				}

				const dataWithStatuses = this.getPartnerDataWithStatuses(timelineList);

				const { validFrom, id, pricingCategory } = {
					...dataWithStatuses.find(({ status }) => PRICE_PLAN_STATUSES.ACTIVE === status),
				};

				const allRates = mergeBriefObjectsArrayToObjectsArray(
					[...upsertDataPricePlan, ...deleteDataPricePlan],
					dataWithStatuses,
					'validFrom'
				);

				this.setChipItems(allRates);
				this.setDataRatePlanId(id);

				if (validFrom) {
					const pricePlans = await this.fetchSelectedRatePlan(validFrom);

					const isStandardPricing = PRICING_CATEGORY.STANDARD_PRICING === pricingCategory;

					this.setDataRatePlan({
						validFrom,
						pricingCategory: isStandardPricing
							? PRICING_CATEGORY.STANDARD_PRICING
							: PRICING_CATEGORY.TIER_PRICING,
						chipId: id,
					});

					if (!isEmpty(pricePlans)) {
						let payload;
						if (isStandardPricing) {
							payload = {
								pricing: pricePlans,
								validFrom,
								pricingCategory: PRICING_CATEGORY.STANDARD_PRICING,
								chipId: id,
							};
						} else {
							const tierPrice = pricePlans[0];
							payload = { ...tierPrice, chipId: id };
						}
						this.setDataRatePlan(payload);
					}
				}
			} catch (error) {
				EventBus.$emit('global-error', error);
			}
		},
		async fetchDataPriceTimelines() {
			try {
				this.chipsLoading = true;

				const { data: priceRates } = await RepositoryFactory.get(
					'repoPricePlanList'
				).getPricePlanTimeline(
					this.getCurrentPartner.id,
					this.getRatingAccountNum,
					this.getRatingAccountTariffID,
					PRICE_PLAN_TYPE_MAPPING_TO_API.MMS,
					false,
					this.getPenaltyFee
				);

				return (
					priceRates?.timelineList?.map((el) => ({
						...el,
						id: uuidv4(),
						pricingCategory:
							el.type === 'Tier'
								? PRICING_CATEGORY.TIER_PRICING
								: PRICING_CATEGORY.STANDARD_PRICING,
					})) ?? []
				);
			} catch (error) {
				EventBus.$emit('global-error', error);
			} finally {
				this.chipsLoading = false;
			}
		},
		async fetchSelectedRatePlan(validFrom) {
			try {
				this.dataLoading = true;

				const { data: activeRatePlan } = await RepositoryFactory.get(
					'repoPricePlanList'
				).getPricePlanRates(
					this.PRICE_TYPE.toUpperCase(),
					this.getPricePlanId,
					validFrom,
					this.getPenaltyFee
				);

				let data;
				if (activeRatePlan?.[0]?.simpleRatePlanList) {
					data = activeRatePlan[0].simpleRatePlanList;
				}
				if (activeRatePlan?.[0]?.tierPricingList) {
					data = activeRatePlan[0].tierPricingList;
				}
				if (activeRatePlan?.[0]?.ratePlanList) {
					data = activeRatePlan[0].ratePlanList;
				}
				if (data) {
					data.map((d) => {
						if (d.customizedPricing) {
							d.pricingName = 'Customized';
						}
						d.eventClassCostBand = d.eventClassCostBandCombinations?.map(
							(x) => x.eventClass.name + (x?.costBand?.name ? ' | ' + x.costBand.name : '')
						);
					});
					return data;
				}
				return [];
			} catch (error) {
				EventBus.$emit('global-error', error);
			} finally {
				this.dataLoading = false;
			}
		},
		getPartnerDataWithStatuses(partnerData) {
			const copiedData = cloneDeep(partnerData);
			const sortedRates = copiedData.sort((a, b) => compareStrings(a.validFrom, b.validFrom));

			const today = moment().format(Formatters.DATE_FORMAT);

			return sortedRates.map((rate, index, rates) => {
				const currentValidFromMomentDate = moment(rate.validFrom).format(Formatters.DATE_FORMAT);
				const nextValidFromMomentDate =
					rates[index + 1] && moment(rates[index + 1].validFrom).format(Formatters.DATE_FORMAT);

				const isSameDay = isSameMomentDay(today, currentValidFromMomentDate);

				const currentIsBefore = moment(currentValidFromMomentDate).isBefore(today);
				const nextIsBefore =
					nextValidFromMomentDate && moment(nextValidFromMomentDate).isBefore(today);

				let status;

				if (currentIsBefore && nextIsBefore) {
					status = PRICE_PLAN_STATUSES.EXPIRED;
				} else if (currentIsBefore || isSameDay) {
					status = PRICE_PLAN_STATUSES.ACTIVE;
				} else {
					status = PRICE_PLAN_STATUSES.FUTURE;
				}

				return { ...rate, status };
			});
		},
		async onChipGroupChange(selectedId) {
			this.setDataRatePlanId(selectedId);

			const ratePlan = cloneDeep(this.currentRatePlan);

			if (isEmpty(ratePlan)) {
				const ratePlanFromCR = cloneDeep(this.computedModifiedMmsPricePlanRate?.mms) ?? [];
				const pricePlan = ratePlanFromCR.find(({ id }) => id === selectedId);
				if (pricePlan) {
					const payload = {
						...pricePlan,
						chipId: pricePlan.id,
					};
					this.setDataRatePlan(payload);
					return;
				}

				const { heading, statuses, validTo } = this.chipsItems.find(({ id }) => id === selectedId);

				const isStandardPricing = statuses
					.map((el) => el.value)
					.find((value) => PRICING_CATEGORY.STANDARD_PRICING === value);

				this.setDataRatePlan({
					validFrom: heading,
					validTo: validTo,
					pricingCategory: isStandardPricing
						? PRICING_CATEGORY.STANDARD_PRICING
						: PRICING_CATEGORY.TIER_PRICING,
					chipId: selectedId,
				});

				try {
					const currentRatePlan = await this.fetchSelectedRatePlan(heading);
					if (!isEmpty(currentRatePlan)) {
						let payload;
						if (isStandardPricing) {
							payload = {
								pricing: currentRatePlan,
								validFrom: heading,
								validTo: validTo,
								pricingCategory: PRICING_CATEGORY.STANDARD_PRICING,
								chipId: selectedId,
							};
						} else {
							const tierPrice = currentRatePlan[0];
							payload = { ...tierPrice, chipId: selectedId };
						}
						this.setDataRatePlan(payload);
					}
				} catch (error) {
					EventBus.$emit('global-error', error);
				}
			}
		},
		async onDuplicate(entity) {
			const selectedItem = cloneDeep(this.currentRatePlan);
			try {
				const id = await generateUniqueId();

				let payload = {
					...selectedItem,
					id,
					chipId: id,
					status: PRICE_PLAN_STATUSES.NEW,
					validFrom: entity.validFrom,
				};

				if (selectedItem?.pricing?.length) {
					const pricing = selectedItem.pricing.map((el) => ({
						...el,
						pricingSchema: { id: el?.pricingName === 'Customized' ? 99 : 0, name: el?.pricingName },
						rowKey: uuidv4(),
						validFrom: entity.validFrom,
					}));
					payload = { ...payload, pricing };
				}

				this.setDataRatePlan(payload);
				this.setDataRatePlanId(id);
				this.setChipItems(this.getNewChipItem(payload));
				if (
					payload.pricingCategory === PRICING_CATEGORY.STANDARD_PRICING &&
					!entity?.midCycleRerateFlag
				) {
					if (
						!payload.pricing.some((x) =>
							x.eventClassCostBandCombinations.some(
								(y) => y.eventClass.name === DEFAULT_RATING.STANDARD
							)
						)
					) {
						await this.$refs?.pricePlanWrapper?.addZeroRating(null, DEFAULT_RATING.STANDARD, true);
					} else {
						payload?.pricing?.map((price) => {
							if (
								price.eventClassCostBandCombinations.some(
									(y) => y.eventClass.name === DEFAULT_RATING.STANDARD
								)
							) {
								price.hideEditBtn = this.getSystemInfo?.mmsOverrideZeroRate !== 'true';
								price.hideDeleteBtn = this.getSystemInfo?.mmsOverrideZeroRate !== 'true';
							}
						});
					}
					if (
						!payload?.pricing?.some(
							(x) =>
								x.eventClassCostBand.some((t) => t.includes(DEFAULT_RATING.STANDARD_2G)) &&
								x.eventClassCostBand.some((t) => t.includes(DEFAULT_RATING.STANDARD_3G)) &&
								x.eventClassCostBand.some((t) => t.includes(DEFAULT_RATING.STANDARD_5G)) &&
								x.eventClassCostBand.some((t) => t.includes(DEFAULT_RATING.STANDARD_LTE)) &&
								x.eventClassCostBand.some((t) => t.includes(DEFAULT_RATING.STANDARD_WIFI))
						)
					) {
						await this.$refs?.pricePlanWrapper?.addZeroRating(
							null,
							DEFAULT_RATING.STANDARD_2G,
							true
						);
					} else {
						payload?.pricing?.map((price) => {
							if (
								price.eventClassCostBand.some((t) => t.includes(DEFAULT_RATING.STANDARD_2G)) &&
								price.eventClassCostBand.some((t) => t.includes(DEFAULT_RATING.STANDARD_3G)) &&
								price.eventClassCostBand.some((t) => t.includes(DEFAULT_RATING.STANDARD_5G)) &&
								price.eventClassCostBand.some((t) => t.includes(DEFAULT_RATING.STANDARD_LTE)) &&
								price.eventClassCostBand.some((t) => t.includes(DEFAULT_RATING.STANDARD_WIFI))
							) {
								price.hideEditBtn = this.getSystemInfo?.mmsOverrideZeroRate !== 'true';
								price.hideDeleteBtn = this.getSystemInfo?.mmsOverrideZeroRate !== 'true';
							}
						});
					}
				}
			} catch (error) {
				EventBus.$emit('global-error', error);
			}
		},
		onDelete() {
			const selectedItem = cloneDeep(this.currentRatePlan);
			if (PRICE_PLAN_STATUSES.NEW === selectedItem.status) {
				this.chipsItems = this.chipsItems.filter((el) => el.id !== selectedItem.id);
				const deletedPayload = { type: this.PRICE_TYPE, id: selectedItem.id };
				this.$store.dispatch('pricing/removeDataItemData', deletedPayload);
				const modifiedData = cloneDeep(this.computedModifiedMmsPricePlanRate?.mms)?.filter(
					({ id }) => id !== selectedItem.id
				);

				if (isEmpty(modifiedData)) {
					this.$store.dispatch('changeRequest/deleteChangeSetAction', {
						id: this.getPricePlanId,
						action: WIZARD_ACTIONS.UPSERT_PRICE_PLAN_MMS_RATE,
					});
				} else {
					const payload = { id: this.getPricePlanId, mms: modifiedData };
					this.$store.dispatch('changeRequest/updateChangeSetAction', {
						action: WIZARD_ACTIONS.UPSERT_PRICE_PLAN_MMS_RATE,
						payload,
					});
				}
				return;
			}
			const payload = {
				...selectedItem,
				id: selectedItem.chipId,
				status: PRICE_PLAN_STATUSES.PENDING_DELETE,
			};
			this.setChipItem(PRICE_PLAN_STATUSES.PENDING_DELETE);
			this.setDataRatePlan(payload);
		},
		onReset() {
			const selectedItem = cloneDeep(this.currentRatePlan);
			this.setChipItem(PRICE_PLAN_STATUSES.FUTURE);
			const deletedData = this.computedDeletedMmsPricePlanRate?.mms?.filter(
				({ validFrom }) => validFrom !== selectedItem.validFrom
			);
			if (isEmpty(deletedData)) {
				this.$store.dispatch('changeRequest/deleteChangeSetAction', {
					id: this.getPricePlanId,
					action: WIZARD_ACTIONS.DELETE_PRICE_PLAN_MMS_RATE,
				});
			} else {
				const payload = { id: this.getPricePlanId, mms: deletedData };
				this.$store.dispatch('changeRequest/updateChangeSetAction', {
					action: WIZARD_ACTIONS.DELETE_PRICE_PLAN_MMS_RATE,
					payload,
				});
			}
		},
		async onEntityCreated(entity) {
			const copiedData = cloneDeep({ ...entity, pricingCategory: entity.pricingType });
			try {
				const id = await generateUniqueId();
				let payload = { id, chipId: id, status: PRICE_PLAN_STATUSES.NEW };
				if (PRICING_CATEGORY.TIER_PRICING === copiedData.pricingCategory) {
					payload = { ...copiedData, ...this.getDefaultValue(), ...payload };
				} else {
					payload = { ...copiedData, ...payload };
				}
				this.setDataRatePlan(payload);
				this.setDataRatePlanId(id);
				this.setChipItems(this.getNewChipItem(payload));
				this.$nextTick().then(async () => {
					await this.$refs?.pricePlanWrapper?.addZeroRating(null, DEFAULT_RATING.STANDARD, true);
					await this.$refs?.pricePlanWrapper?.addZeroRating(null, DEFAULT_RATING.STANDARD_2G, true);
				});
			} catch (error) {
				EventBus.$emit('global-error', error);
			}
		},
		onSaveStandardRate(entity) {
			if (!entity?.pricingSchema) {
				entity.pricingSchema = {
					id: entity?.customizedPricing ? 99 : 0,
					name: entity?.customizedPricing ? 'Customized' : entity?.pricingName,
				};
			}

			const storeData = cloneDeep(this.currentRatePlan);
			const { pricing } = storeData;

			if (isEmpty(pricing)) {
				const payload = { ...storeData, pricing: [entity] };
				this.setDataRatePlan(payload);
				return;
			}

			if (pricing?.some(({ id }) => id === entity.id)) {
				const priceList = pricing.map((el) => {
					if (entity.rowKey) {
						return el.rowKey === entity.rowKey
							? { ...el, ...this.getDefaultValue(), ...entity }
							: el;
					}
					return el.id === entity.id ? { ...el, ...this.getDefaultValue(), ...entity } : el;
				});
				const payload = { ...storeData, pricing: priceList };
				this.setDataRatePlan(payload);
				return;
			}

			const payload = { ...storeData, pricing: [...pricing, entity] };
			this.setDataRatePlan(payload);
		},
		onDeleteStandardRate(entity) {
			const storeData = cloneDeep(this.currentRatePlan);
			const pricing = storeData.pricing?.filter((el) =>
				el.rowKey ? el.rowKey !== entity.rowKey : el.id !== entity.id
			);
			const payload = { ...storeData, pricing: pricing };
			this.setDataRatePlan(payload);
		},
		onHandleEntityDelta(entity) {
			const storeData = cloneDeep(this.currentRatePlan);
			const payload = { ...storeData, ...entity };
			this.setDataRatePlan(payload);
		},
		onHandleEntityUpdated(entity) {
			const storeData = cloneDeep(this.currentRatePlan);
			const payload = { ...storeData, ...entity };
			this.setDataRatePlan(payload);
		},
		onHandleCellValueChange(tierPricing) {
			if (!isEmpty(tierPricing)) {
				const storeData = cloneDeep(this.currentRatePlan);
				const payload = { ...storeData, tierPricing };
				this.setDataRatePlan(payload);
			}
		},
		onChangeDate(validFrom) {
			const storeData = cloneDeep(this.currentRatePlan);
			this.chipsItems = this.chipsItems.map((el) =>
				el.id === storeData.id ? { ...el, heading: validFrom } : el
			);
			if (storeData?.pricing?.length) {
				storeData.pricing.map((el) => {
					if (el.validFrom) {
						const currentValidFromMomentDate = moment(el.validFrom).format(Formatters.DATE_FORMAT);
						const currentIsBefore = moment(currentValidFromMomentDate).isBefore(validFrom);
						if (currentIsBefore) {
							el.validFrom = moment(validFrom).format(Formatters.DATE_FORMAT);
						}
					}
					return { ...el };
				});
			}
			const payload = { ...storeData, validFrom: validFrom };
			this.setDataRatePlan(payload);
		},
		setDataRatePlan(payload) {
			this.$store.dispatch('pricing/addDataItemData', { type: this.PRICE_TYPE, payload });
		},
		setDataRatePlanId(chipId) {
			this.$store.dispatch('pricing/addDataSelectedItemId', { type: this.PRICE_TYPE, chipId });
		},
		setChipItems(items) {
			this.chipsItems = [
				...this.chipsItems,
				...items.map(({ id, status, pricingCategory, validFrom, validTo }) => {
					const statuses = [
						{ value: pricingCategory, text: pricingCategory },
						{ value: status, text: status },
					];
					return { id: id, heading: validFrom, statuses, validTo };
				}),
			];
		},
		setChipItem(status) {
			const { id, pricingCategory, chipId } = cloneDeep(this.currentRatePlan);
			const statuses = [
				{ value: pricingCategory, text: pricingCategory },
				{ value: status, text: status },
			];
			this.chipsItems = this.chipsItems.map((el) =>
				el.id === id || el.id === chipId ? { ...el, statuses } : el
			);
		},
		getNewChipItem({ chipId, validFrom, pricingCategory }) {
			return [{ id: chipId, validFrom, pricingCategory, status: PRICE_PLAN_STATUSES.NEW }];
		},
		getDefaultValue() {
			return {
				chargeAppliedAttribute: 'Duration',
				unitOfMeasurement: 'Message Count',
				scalarRounding: 'N/A',
				scalarRoundingUnit: 'N/A',
				costRounding: 'Nearest',
			};
		},
		dynamicDisableFunction() {
			return PRICE_PLAN_STATUSES.DELETED === this.ratePlanStatus;
		},
	},
};
</script>

<style scoped></style>
