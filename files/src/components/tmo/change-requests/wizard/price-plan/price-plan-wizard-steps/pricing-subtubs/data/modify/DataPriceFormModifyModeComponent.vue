<template>
	<tmo-price-type-wrapper
		:items="chipsItems"
		:loading="chipsLoading"
		:selected-item-id="getDataSelectedItemId(PRICE_TYPE)"
		:partner-price-plan="partnerPricePlan"
		:heading="computedPricePlanHeading"
		:show-duplicate-action="showDuplicateAction"
		:show-delete-action="showDeleteAction"
		:show-reset-action="showResetAction"
		:itaPriceType="PRICE_TYPE"
		:isUsagetab="true"
		:tab-restriction="TAB_RESTRICTION_DATA"
		:is-mid-cycle-rerates="isMidCycleRerates"
		:disable-add-button="isPoolGroupRestricted"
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
				:items="getDictionaryListValues('PricingCategory')"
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
					details-fields-name-override="formDataPricePlan"
					dialog-details-fields-name="formDataPricing"
					:pricing-type="PRICE_TYPE"
					:input-entity="ratePlanData"
					:active="isActiveStatus"
					:is-mid-cycle-rerates="isMidCycleRerates"
					:read-only-cols="2"
					:disabled="tableFormDisable"
					:tab-restriction="TAB_RESTRICTION_DATA"
					:partner-price-plan="partnerPricePlan"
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
import { WIZARD_ACTIONS } from '@/utils/mixins/enums/tmo/wizard-actions';
import { compareStrings, isSameMomentDay } from '@/utils/helpers/compare.helper';
import Formatters from '@/utils/Formatters';
import { EventBus } from '@/plugins/event-bus';
import { cloneDeep, isEmpty } from 'lodash-es';
import { mergeBriefObjectsArrayToObjectsArray } from '@/utils/helpers/transform.helper';
import { v4 as uuidv4 } from 'uuid';
import { mapGetters } from 'vuex';
import { TAB_RESTRICTION_KEYS } from '@/utils/mixins/enums/permissions/permissionKeysEnum';
import moment from 'moment-timezone';
import TmoLoader from '@/components/commons/tmo/TmoLoader';

export default {
	name: 'DataPriceFormModifyModeComponent',
	components: { PricePlanTypeWrapper, TmoPriceTypeWrapper, EntityListField, TmoLoader },
	props: {
		partnerPricePlan: {
			type: Object,
		},
		isMidCycleRerates: {
			type: Boolean,
			default: false,
		},
	},
	data() {
		return {
			chipsItems: [],
			PRICE_TYPE: PRICE_PLAN_TYPE.DATA,
			chipsLoading: false,
			dataLoading: false,
			TAB_RESTRICTION_DATA: TAB_RESTRICTION_KEYS.DATA,
			isPoolGroupRestricted: false,
		};
	},
	computed: {
		...mapGetters('pricing', [
			'getPricePlanId',
			'getDataItemById',
			'getDataSelectedItemId',
			'getRatingAccountTariffID',
			'getRatingAccountNum',
			'getPricePlanItemById',
		]),
		...mapGetters('pricePlans', ['getPenaltyFee']),
		...mapGetters('dictionary', ['getDictionaryListValues']),
		...mapGetters('changeRequest', [
			'getChangeSetPayloadByActionAndId',
			'getCurrentPartner',
			'getPartnerBilling',
			'getChangeSetPayloadByAction',
		]),
		...mapGetters('config', ['getSystemInfo']),
		selectedId() {
			return this.getDataSelectedItemId(this.PRICE_TYPE);
		},
		currentRatePlan() {
			return this.getDataItemById(this.PRICE_TYPE, this.selectedId) ?? {};
		},
		computedModifiedDataPricePlanRate() {
			return (
				this.getChangeSetPayloadByActionAndId(
					this.getPricePlanId,
					WIZARD_ACTIONS.UPSERT_PRICE_PLAN_DATA_RATE
				) ?? {}
			);
		},
		computedDeletedDataPricePlanRate() {
			return (
				this.getChangeSetPayloadByActionAndId(
					this.getPricePlanId,
					WIZARD_ACTIONS.DELETE_PRICE_PLAN_DATA_RATE
				) ?? {}
			);
		},
		computedPricePlanHeading() {
			return this.currentRatePlan.pricingCategory;
		},
		ratePlanData() {
			const priceRate = cloneDeep(this.currentRatePlan);

			const { pricingCategory, validFrom, tierPricing, pricing, midCycleRerateFlag } = priceRate;

			if (PRICING_CATEGORY.STANDARD_PRICING === pricingCategory) {
				return { pricingCategory, validFrom, pricing, midCycleRerateFlag };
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
				this.selectedChipStatus !== PRICE_PLAN_STATUSES.PENDING_DELETE &&
				!this.isPoolGroupRestricted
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
		selectedPricing() {
			const ind = this.chipsItems.findIndex((item) => item.id === this.selectedId);
			if (ind > 0) {
				let prevId = this.chipsItems[ind - 1].id;
				const pricing = this.getPricePlanItemById(prevId, 'data')?.pricing ?? null;
				return pricing;
			}
			return null;
		},
	},
	created() {
		this.initDataPricePlanConfiguration();
	},
	methods: {
		async initDataPricePlanConfiguration() {
			try {
				const timelineList = await this.fetchDataPriceTimelines();

				const upsertDataPricePlan = cloneDeep(this.computedModifiedDataPricePlanRate?.data) ?? [];
				const deleteDataPricePlan = cloneDeep(this.computedDeletedDataPricePlanRate?.data) ?? [];
				if (isEmpty(timelineList)) {
					if (!isEmpty(upsertDataPricePlan)) {
						const dataPricePlan = upsertDataPricePlan[0];
						this.setChipItems(upsertDataPricePlan);
						this.setDataRatePlan({ ...dataPricePlan, chipId: dataPricePlan.id });
						this.setDataRatePlanId(dataPricePlan.id);
					}
					return;
				}

				const dataWithStatuses = this.getPartnerDataWithStatuses(timelineList) ?? [];

				const { validFrom, id, pricingCategory, validTo } =
					dataWithStatuses.find(({ status }) => PRICE_PLAN_STATUSES.ACTIVE === status) ?? {};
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
						validTo,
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
								validTo: validTo,
								pricing: pricePlans,
								validFrom,
								pricingCategory: PRICING_CATEGORY.STANDARD_PRICING,
								chipId: id,
							};
						} else {
							const tierPrice = pricePlans[0];
							payload = {
								...tierPrice,
								chipId: id,
								validTo: validTo,
							};
						}
						this.setDataRatePlan(payload);
					}
				}
			} catch (error) {
				EventBus.$emit('global-error', error);
			}
		},
		async fetchDataPriceTimelines() {
			await RepositoryFactory.get('repoPricePlanList')
				.get(this.getPricePlanId)
				.then(async ({ data }) => {
					await this.$store.dispatch('pricePlans/setPenaltyFee', data?.penaltyFee ? 'T' : 'F');
				});
			try {
				this.chipsLoading = true;

				const { data: priceRates } = await RepositoryFactory.get(
					'repoPricePlanList'
				).getPricePlanTimeline(
					this.getCurrentPartner.id,
					this.getRatingAccountNum,
					this.getRatingAccountTariffID,
					PRICE_PLAN_TYPE_MAPPING_TO_API.DATA,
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
			moment?.tz?.setDefault(this.getSystemInfo?.timeZone);
			const copiedData = cloneDeep(partnerData);
			const sortedRates = copiedData.sort((a, b) => compareStrings(a.validFrom, b.validFrom));

			const today = moment().format(Formatters.DATE_FORMAT);

			let isActive = false;
			return sortedRates.map((rate, index, rates) => {
				const currentValidFromMomentDate = moment(rate.validFrom).format(Formatters.DATE_FORMAT);
				const nextValidFromMomentDate =
					rates[index + 1] && moment(rates[index + 1].validFrom).format(Formatters.DATE_FORMAT);

				const isSameDay = isSameMomentDay(today, currentValidFromMomentDate);

				const currentIsBefore = moment(currentValidFromMomentDate).isBefore(today);
				const nextIsBefore =
					nextValidFromMomentDate && moment(nextValidFromMomentDate).isSameOrBefore(today);

				let status;

				if (currentIsBefore && nextIsBefore) {
					status = PRICE_PLAN_STATUSES.EXPIRED;
				} else if (!isActive && (currentIsBefore || isSameDay)) {
					status = PRICE_PLAN_STATUSES.ACTIVE;
					isActive = true;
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
				const ratePlanFromCR = cloneDeep(this.computedModifiedDataPricePlanRate?.data) ?? [];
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
					validTo: validTo,
					validFrom: heading,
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
								validTo: validTo,
								pricing: currentRatePlan,
								validFrom: heading,
								pricingCategory: PRICING_CATEGORY.STANDARD_PRICING,
								chipId: selectedId,
							};
						} else {
							const tierPrice = currentRatePlan[0];
							payload = { ...tierPrice, chipId: selectedId, validTo: validTo };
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
			selectedItem.midCycleRerateFlag = entity.midCycleRerateFlag ?? false;
			try {
				const id = await generateUniqueId();

				let payload = {
					...selectedItem,
					id,
					chipId: id,
					status: PRICE_PLAN_STATUSES.NEW,
					validFrom: entity.validFrom,
					validTo: null,
					recordType: 'duplicate',
				};
				if (entity?.midCycleRerateFlag) {
					const dateList = this.getDateList(entity.validFrom);
					const index = dateList.indexOf(entity.validFrom);
					if (dateList[index + 1]) {
						payload = { ...payload, validTo: dateList[index + 1] };
					} else {
						payload = { ...payload, validTo: entity.validFrom };
					}
					const lastDate = this.chipsItems?.findLast((chip) =>
						[
							PRICE_PLAN_STATUSES.ACTIVE,
							PRICE_PLAN_STATUSES.EXPIRED,
							PRICE_PLAN_STATUSES.FUTURE,
						].includes(chip?.statuses?.[1]?.text)
					)?.heading;
					payload = {
						...payload,
						dateFlag: new Date(lastDate) > new Date(entity.validFrom) ? 'B' : 'F',
					};
				}
				if (selectedItem?.pricing?.length) {
					const pricing = selectedItem.pricing.map((el) => ({
						...el,
						pricingSchema: { id: el?.pricingName === 'Customized' ? 99 : 0, name: el?.pricingName },
						rowKey: uuidv4(),
						validFrom: moment(entity.validFrom).format(Formatters.DATE_FORMAT),
						validTo: payload?.validTo,
					}));
					payload = { ...payload, pricing };
				}

				this.setDataRatePlan(payload);
				this.setDataRatePlanId(id);
				this.setChipItems(this.getNewChipItem(payload));
				this.checkValidTo(payload);
			} catch (error) {
				EventBus.$emit('global-error', error);
			}
		},
		getDateList(validFrom) {
			const dateList = this.chipsItems
				?.filter((el) => el.statuses[1].value !== PRICE_PLAN_STATUSES.PENDING_DELETE)
				?.flatMap((x) => x.heading);
			if (!dateList.includes(validFrom)) {
				dateList.push(validFrom);
			}
			dateList.sort(function (a, b) {
				return new Date(a) - new Date(b);
			});
			return dateList;
		},
		onDelete() {
			this.$store.dispatch('pricing/setPoolGroupRestricted', false);
			this.isPoolGroupRestricted = false;
			const selectedItem = cloneDeep(this.currentRatePlan);
			if (PRICE_PLAN_STATUSES.NEW === selectedItem.status) {
				this.chipsItems = this.chipsItems.filter((el) => el.id !== selectedItem.id);
				const deletedPayload = { type: this.PRICE_TYPE, id: selectedItem.id };
				this.$store.dispatch('pricing/removeDataItemData', deletedPayload);
				const modifiedData = cloneDeep(this.computedModifiedDataPricePlanRate?.data)?.filter(
					({ id }) => id !== selectedItem.id
				);

				if (isEmpty(modifiedData)) {
					this.$store.dispatch('changeRequest/deleteChangeSetAction', {
						id: this.getPricePlanId,
						action: WIZARD_ACTIONS.UPSERT_PRICE_PLAN_DATA_RATE,
					});
				} else {
					const payload = { id: this.getPricePlanId, data: modifiedData };
					this.$store.dispatch('changeRequest/updateChangeSetAction', {
						action: WIZARD_ACTIONS.UPSERT_PRICE_PLAN_DATA_RATE,
						payload,
					});
				}
				if (!this.chipsItems.length) {
					this.setDataRatePlanId(null);
				}
				return;
			}
			const dateFlag = this.checkMidCycleRerates(selectedItem?.validFrom);
			let payload = {
				...selectedItem,
				id: selectedItem.chipId,
				status: PRICE_PLAN_STATUSES.PENDING_DELETE,
				dateFlag: dateFlag ? (selectedItem?.validTo ? 'B' : 'F') : null,
			};

			if (payload.tierPricing) {
				payload.tierPricing = payload.tierPricing.map((el) => ({ ...el, deleted: true }));
			}

			this.setChipItem(PRICE_PLAN_STATUSES.PENDING_DELETE);
			this.setDataRatePlan(payload);
			this.checkValidTo(payload);
		},
		onReset() {
			const selectedItem = cloneDeep(this.currentRatePlan);
			this.setChipItem(PRICE_PLAN_STATUSES.FUTURE);
			const deletedData = this.computedDeletedDataPricePlanRate?.data?.filter(
				({ validFrom }) => validFrom !== selectedItem.validFrom
			);
			if (isEmpty(deletedData)) {
				this.$store.dispatch('changeRequest/deleteChangeSetAction', {
					id: this.getPricePlanId,
					action: WIZARD_ACTIONS.DELETE_PRICE_PLAN_DATA_RATE,
				});
			} else {
				const payload = { id: this.getPricePlanId, data: deletedData };
				this.$store.dispatch('changeRequest/updateChangeSetAction', {
					action: WIZARD_ACTIONS.DELETE_PRICE_PLAN_DATA_RATE,
					payload,
				});
			}
			this.checkValidTo(null, true);
		},
		async onEntityCreated(entity) {
			const copiedData = cloneDeep({ ...entity, pricingCategory: entity.pricingType });
			try {
				const id = await generateUniqueId();
				let payload = {
					id,
					chipId: id,
					status: PRICE_PLAN_STATUSES.NEW,
					recordType: 'new',
				};
				if (PRICING_CATEGORY.TIER_PRICING === copiedData.pricingCategory) {
					payload = { ...copiedData, ...this.getDefaultValue(), ...payload };
				} else {
					payload = { ...copiedData, ...payload };
				}
				this.setDataRatePlan(payload);
				this.setDataRatePlanId(id);
				this.setChipItems(this.getNewChipItem(payload));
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
						return el.rowKey === entity.rowKey ? { ...el, ...entity } : el;
					}
					return el.id === entity.id ? { ...el, ...entity } : el;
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
			this.setChipItem(PRICE_PLAN_STATUSES.MODIFIED);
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
			let storeData = cloneDeep(this.currentRatePlan);
			this.chipsItems = this.chipsItems.map((el) =>
				el.id === storeData.id ? { ...el, heading: validFrom } : el
			);
			if (storeData?.pricing?.length) {
				storeData.pricing.map((el) => {
					if (el.validFrom) {
						const currentValidFromMomentDate = moment(el.validFrom).format(Formatters.DATE_FORMAT);
						const currentIsBefore = moment(currentValidFromMomentDate).isBefore(validFrom);
						if (currentIsBefore || this.isMidCycleRerates) {
							el.validFrom = moment(validFrom).format(Formatters.DATE_FORMAT);
						}
					}
					return { ...el };
				});
			}
			if (storeData?.midCycleRerateFlag) {
				const dateList = this.getDateList(validFrom);
				const index = dateList.indexOf(validFrom);
				if (dateList[index + 1]) {
					storeData.validTo = dateList[index + 1];
					storeData.pricing.map((el) => {
						el.validTo = dateList[index + 1];
						return { ...el };
					});
				}
			}
			const payload = { ...storeData, validFrom: validFrom };
			this.setDataRatePlan(payload);
			this.checkValidTo(payload);
		},

		setDataRatePlan(payload) {
			this.$store.dispatch('pricing/addDataItemData', { type: this.PRICE_TYPE, payload });
			this.checkRestrictedFields();
		},
		setDataRatePlanId(chipId) {
			this.$store.dispatch('pricing/addDataSelectedItemId', { type: this.PRICE_TYPE, chipId });
		},
		setChipItems(items) {
			const pendingDateList = items
				.filter((item) => item.status === PRICE_PLAN_STATUSES.PENDING_DELETE)
				.flatMap((item) => item.validFrom);
			items = items?.filter(
				(item) =>
					!(
						item.status === PRICE_PLAN_STATUSES.FUTURE &&
						pendingDateList?.includes(item?.validFrom?.substr(0, 10))
					)
			);
			this.chipsItems = [
				...this.chipsItems,
				...items.map(({ id, status, pricingCategory, validFrom, validTo }) => {
					const statuses = [
						{ value: pricingCategory, text: pricingCategory },
						{ value: status, text: status },
					];
					return { id: id, heading: validFrom, statuses, validTo };
				}),
			].sort((a, b) => compareStrings(a.heading, b.heading));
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
				chargeAppliedAttribute: 'Total Volume',
				unitOfMeasurement: 'MB',
				scalarRounding: 'RoundUp',
				scalarRoundingValue: 1,
				scalarRoundingUnit: 'KB',
				costRounding: 'Nearest',
			};
		},
		dynamicDisableFunction() {
			return PRICE_PLAN_STATUSES.DELETED === this.ratePlanStatus;
		},
		checkValidTo(payload, isReset = false) {
			const data = this.chipsItems.filter(
				(chip) => chip.statuses[1].text === PRICE_PLAN_STATUSES.NEW && chip?.id !== this.selectedId
			);
			const upsertDataList =
				this.getChangeSetPayloadByActionAndId(
					this.getPricePlanId,
					WIZARD_ACTIONS.UPSERT_PRICE_PLAN_DATA_RATE
				) ?? {};
			upsertDataList?.data?.map((data) => {
				const dataPayload = { ...data, chipId: data.id };
				this.setDataRatePlan(dataPayload);
			});
			if (data?.length) {
				data.map((item) => {
					let payloadData = this.getDataItemById(this.PRICE_TYPE, item?.id);
					if (
						payloadData &&
						(payloadData?.validTo === payload?.validTo ||
							payloadData?.validFrom === payloadData?.validTo ||
							payloadData?.validTo === payload?.validFrom ||
							(isReset && payloadData?.midCycleRerateFlag))
					) {
						const dateList = this.chipsItems
							?.filter((el) => el.statuses[1].value !== PRICE_PLAN_STATUSES.PENDING_DELETE)
							?.flatMap((x) => x.heading);
						dateList.sort(function (a, b) {
							return new Date(a) - new Date(b);
						});
						const index = dateList.indexOf(payloadData.validFrom);
						if (dateList[index + 1]) {
							payloadData = { ...payloadData, validTo: dateList[index + 1] };
						} else {
							payloadData = { ...payloadData, validTo: payloadData.validFrom };
						}
						this.setDataRatePlan(payloadData);
					}
				});
			}
		},
		checkMidCycleRerates(validFrom) {
			let billPeriodCloseDate = 1;
			if (
				this.getPartnerBilling?.billPeriodCloseDate &&
				this.getPartnerBilling?.billPeriodCloseDate < 28
			) {
				billPeriodCloseDate = this.getPartnerBilling?.billPeriodCloseDate + 1;
			}
			return billPeriodCloseDate != new Date(validFrom).getDate();
		},
		checkRestrictedFields() {
			this.isPoolGroupRestricted = false;
			const isBlockPoolGroupEnable = this.getSystemInfo?.toggleInfo?.toggleConfig?.find(
				(el) => el?.key === 'PCW_Block_Pool_Group_CRs.ON'
			)?.value;
			const pricingNameList = [
				'DataIncludedUsage(On-Net)',
				'DataIncludedUsage(On-Net&DR)',
				'DataIncludedUsage(DR)',
			];
			const selectedPricing =
				this.selectedPricing?.filter((item) =>
					pricingNameList.includes(item.pricingName?.replace(/\s/g, ''))
				) ?? [];
			if (
				selectedPricing?.length &&
				isBlockPoolGroupEnable &&
				this.partnerPricePlan?.hasCombinationExist
			) {
				selectedPricing.map((pricing) => {
					const currentPricing = this.currentRatePlan?.pricing?.find(
						(item) => item?.pricingName === pricing?.pricingName
					);
					if (!isEmpty(currentPricing)) {
						if (
							!(
								currentPricing.isNonPooled == pricing.isNonPooled &&
								currentPricing.mrcIncdOverage == pricing.mrcIncdOverage &&
								currentPricing.overageUnit == pricing.overageUnit &&
								currentPricing.charge == pricing.charge &&
								currentPricing.measurement == pricing.measurement
							)
						) {
							this.isPoolGroupRestricted = true;
						}
					}
				});
			}

			this.$store.dispatch('pricing/setPoolGroupRestricted', this.isPoolGroupRestricted);
			this.$emit('disabledNext', this.isPoolGroupRestricted);
		},
	},
};
</script>

<style scoped></style>
