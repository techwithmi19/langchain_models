<template>
	<tmo-price-type-wrapper
		create-entity-dialog-configuration="formNewPricePlanRateAccessSuspend"
		:items="chipsItems"
		:loading="chipsLoading"
		:selected-item-id="getDataSelectedItemId(PRICE_PLAN_TYPE)"
		:show-duplicate-action="showDuplicateAction"
		:show-delete-action="showDeleteAction"
		:show-reset-action="showResetAction"
		:is-mid-cycle-rerates="isMidCycleRerates"
		:isUsagetab="true"
		:heading="DIRECTORY_ASSISTANCE"
		:tab-restriction="TAB_RESTRICTION_DA_VOICE"
		@entityCreated="onEntityCreated"
		@chipGroupChange="onChipGroupChange"
		@duplicate="onDuplicate"
		@delete="onDelete"
		@reset="onReset"
	>
		<template v-if="!dataLoading">
			<template v-if="currentRatePlan && currentRatePlan.chipId">
				<DaVoicePriceFormCreateModeComponent
					:modify="true"
					:active="isActiveStatus"
					:disabled="tableFormDisable"
					:input-entity="ratePlanData"
					:headers="headers"
					@createDaModifyPrice="createDaModifyPrice"
					@deleteDaModifyPrice="deleteDaModifyPrice"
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

<script lang="ts">
import TmoPriceTypeWrapper from '@/components/tmo/change-requests/wizard/price-plan/price-plan-wizard-steps/components/PriceTypeWrapper.vue';
import TmoLoader from '@/components/commons/tmo/TmoLoader.vue';

import { generateUniqueId } from '@/components/tmo/change-requests/PromiseIdsPoll';
import { RepositoryFactory } from '@/utils/repository/RepositoryFactory';
import {
	PRICE_PLAN_STATUSES,
	PRICE_PLAN_TYPE,
	PRICE_PLAN_TYPE_MAPPING_TO_API,
} from '@/utils/mixins/enums/price/pricePlansEnum';
import { WIZARD_ACTIONS } from '@/utils/mixins/enums/tmo/wizard-actions';
import { compareStrings, isSameMomentDay } from '@/utils/helpers/compare.helper';
import Formatters from '@/utils/Formatters';
import { EventBus } from '@/plugins/event-bus';
import cloneDeep from 'lodash-es/cloneDeep';
import isEmpty from 'lodash-es/isEmpty';
import { v4 as uuidv4 } from 'uuid';
import moment from 'moment-timezone';
import { mergeBriefObjectsArrayToObjectsArray } from '@/utils/helpers/transform.helper';
import { Component, Prop, Vue } from 'vue-property-decorator';
import { namespace } from 'vuex-class';
import { TAB_RESTRICTION_KEYS } from '@/utils/mixins/enums/permissions/permissionKeysEnum';
import PricePlanTypeWrapper from '@/components/tmo/change-requests/wizard/price-plan/price-plan-wizard-steps/components/PricePlanTypeWrapper.vue';
import DaVoicePriceFormCreateModeComponent from '@/components/tmo/change-requests/wizard/price-plan/price-plan-wizard-steps/pricing-subtubs/da-voice/create/DaVoicePriceFormCreateModeComponent.vue';

const pricing = namespace('pricing');
const changeRequest = namespace('changeRequest');
const dictionary = namespace('dictionary');
const pricePlan = namespace('pricePlans');
const config = namespace('config');

@Component({
	components: {
		TmoPriceTypeWrapper,
		TmoLoader,
		PricePlanTypeWrapper,
		DaVoicePriceFormCreateModeComponent,
	},
})
export default class DaVoicePriceFormModifyModeComponent extends Vue {
	private DIRECTORY_ASSISTANCE = 'Directory Assistance';

	public PRICE_PLAN_TYPE = PRICE_PLAN_TYPE.DA_VOICE;
	public chipsItems: any = [];
	public chipsLoading = false;
	public dataLoading = false;
	public TAB_RESTRICTION_DA_VOICE = TAB_RESTRICTION_KEYS.DA_VOICE;

	@pricing.Getter
	public getPricePlanId!: string;

	@pricing.Getter
	public getDataItemById!: (pricingType: string, dataItemId: string) => any;

	@pricing.Getter
	public getDataSelectedItemId!: (pricingType: string) => any;

	@config.Getter
	public getSystemInfo!: any;

	@pricing.Getter
	public getRatingAccountTariffID!: string;

	@pricing.Getter
	public getRatingAccountNum!: string;

	@pricePlan.Getter
	public getPenaltyFee!: string;

	@dictionary.Getter
	public getDictionaryListValues!: string;

	@changeRequest.Getter
	public getChangeSetPayloadByActionAndId!: (pricePlanId: string, action: string) => any;

	@changeRequest.Getter
	public getChangeSetPayloadByAction!: any;

	@changeRequest.Getter
	public getPartnerBilling!: any;

	@changeRequest.Getter
	public getCurrentPartner!: any;

	@Prop()
	public readonly isMidCycleRerates!: any;

	get selectedId(): string {
		return this.getDataSelectedItemId(this.PRICE_PLAN_TYPE);
	}

	get currentRatePlan() {
		return this.getDataItemById(this.PRICE_PLAN_TYPE, this.selectedId) ?? {};
	}

	get computedModifiedDAVoicePricePlanRate() {
		return (
			this.getChangeSetPayloadByActionAndId(
				this.getPricePlanId,
				WIZARD_ACTIONS.UPSERT_PRICE_PLAN_DA_RATE
			) ?? {}
		);
	}

	get computedDeletedDaVoicePricePlanRate() {
		return (
			this.getChangeSetPayloadByActionAndId(
				this.getPricePlanId,
				WIZARD_ACTIONS.UPSERT_PRICE_PLAN_DA_RATE
			) ?? {}
		);
	}

	get computedPricePlanHeading() {
		return '';
	}

	get ratePlanData() {
		const priceRate = cloneDeep(this.currentRatePlan);
		priceRate?.pricing?.map((price) => {
			if (priceRate?.isMidCycle) price.hideDeleteBtn = true;
		});
		const { pricingCategory, validFrom, pricing } = priceRate;
		return { pricingCategory, validFrom, pricing };
	}

	get isActiveStatus() {
		if (!this.ratePlanStatus) {
			//TODO: fix, it happened because I don't set status for partner items
			return true;
		}
		return [
			PRICE_PLAN_STATUSES.ACTIVE,
			PRICE_PLAN_STATUSES.EXPIRED,
			PRICE_PLAN_STATUSES.FUTURE,
		].includes(this.ratePlanStatus);
	}

	get showDuplicateAction() {
		const isRatePlanEmpty = this.currentRatePlan?.pricing?.length;
		return (
			PRICE_PLAN_STATUSES.DELETED !== this.ratePlanStatus &&
			!!isRatePlanEmpty &&
			this.selectedChipStatus !== PRICE_PLAN_STATUSES.PENDING_DELETE
		);
	}

	get computedDeletedDAPricePlanRate() {
		return (
			this.getChangeSetPayloadByActionAndId(
				this.getPricePlanId,
				WIZARD_ACTIONS.DELETE_PRICE_PLAN_DA_RATE
			) ?? {}
		);
	}

	get showDeleteAction() {
		return [PRICE_PLAN_STATUSES.NEW, PRICE_PLAN_STATUSES.FUTURE].includes(this.selectedChipStatus); // TODO: delete FUTURE will be part of CD3.2.
	}

	get tableFormDisable() {
		return PRICE_PLAN_STATUSES.NEW !== this.ratePlanStatus;
	}

	get showResetAction() {
		return (
			PRICE_PLAN_STATUSES.DELETED === this.ratePlanStatus ||
			this.selectedChipStatus === PRICE_PLAN_STATUSES.PENDING_DELETE
		);
	}

	get ratePlanStatus() {
		return this.currentRatePlan?.status;
	}

	get selectedChipStatus() {
		return this.chipsItems?.find((el) => el.id === this.selectedId)?.statuses?.[0]?.value;
	}

	get headers() {
		return this.currentRatePlan?.status
			? 'headersDAVoicePricePlan'
			: 'headersDAModifyVoicePricePlan';
	}

	created() {
		this.initDataPricePlanConfiguration();
	}

	async initDataPricePlanConfiguration() {
		try {
			const timelineList = await this.fetchDataPriceTimelines();

			const upsertDataPricePlan =
				cloneDeep(this.computedModifiedDAVoicePricePlanRate?.daVoice) ?? [];

			const deleteDataPricePlan = cloneDeep(this.computedDeletedDAPricePlanRate?.daVoice) ?? [];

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

			const { validFrom, id, validTo } =
				dataWithStatuses.find(({ status }) => PRICE_PLAN_STATUSES.ACTIVE === status) ??
				dataWithStatuses[0];

			const allRates = mergeBriefObjectsArrayToObjectsArray(
				[...upsertDataPricePlan, ...deleteDataPricePlan],
				dataWithStatuses,
				'validFrom'
			);

			this.setChipItems(allRates);
			this.setDataRatePlanId(id);

			const pricePlans = await this.fetchSelectedRatePlan(validFrom);

			this.setDataRatePlan({
				validFrom,
				pricingCategory: this.DIRECTORY_ASSISTANCE,
				chipId: id,
			});

			if (!isEmpty(pricePlans)) {
				const payload = {
					validTo: validTo,
					pricing: pricePlans,
					validFrom,
					pricingCategory: this.DIRECTORY_ASSISTANCE,
					chipId: id,
				};
				this.setDataRatePlan(payload);
			}
		} catch (error) {
			EventBus.$emit('global-error', error);
		}
	}
	async fetchDataPriceTimelines() {
		try {
			this.chipsLoading = true;

			const { data: priceRates } = await RepositoryFactory.get(
				'repoPricePlanList'
			).getCombinedTimeline(
				this.getCurrentPartner.id,
				this.getRatingAccountNum,
				this.getRatingAccountTariffID,
				PRICE_PLAN_TYPE_MAPPING_TO_API.DA_VOICE,
				this.getPenaltyFee
			);

			return (
				priceRates?.timelineList?.map((el) => ({
					...el,
					id: uuidv4(),
				})) ?? []
			);
		} catch (error) {
			EventBus.$emit('global-error', error);
		} finally {
			this.chipsLoading = false;
		}
	}
	async fetchSelectedRatePlan(validFrom) {
		try {
			this.dataLoading = true;

			const { data: activeRatePlan } = await RepositoryFactory.get(
				'repoPricePlanList'
			).getDAVoicePlanRates(this.getPricePlanId, validFrom);

			if (activeRatePlan?.tollRatePlanInfo) {
				return activeRatePlan.tollRatePlanInfo;
			}

			return [];
		} catch (error) {
			EventBus.$emit('global-error', error);
		} finally {
			this.dataLoading = false;
		}
	}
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
	}
	async onChipGroupChange(selectedId) {
		this.setDataRatePlanId(selectedId);

		const ratePlan = cloneDeep(this.currentRatePlan);

		if (isEmpty(ratePlan)) {
			const ratePlanFromCR = cloneDeep(this.computedModifiedDAVoicePricePlanRate?.daVoice) ?? [];
			const pricePlan = ratePlanFromCR.find(({ id }) => id === selectedId);
			if (pricePlan) {
				const payload = {
					...pricePlan,
					chipId: pricePlan.id,
				};
				this.setDataRatePlan(payload);
				return;
			}

			const { heading, validTo } = this.chipsItems.find(({ id }) => id === selectedId);

			this.setDataRatePlan({
				validTo: validTo,
				validFrom: heading,
				pricingCategory: this.DIRECTORY_ASSISTANCE,
				chipId: selectedId,
			});

			try {
				const currentRatePlan = await this.fetchSelectedRatePlan(heading);
				if (!isEmpty(currentRatePlan)) {
					let payload = {
						pricing: currentRatePlan,
						validFrom: heading,
						pricingCategory: this.DIRECTORY_ASSISTANCE,
						chipId: selectedId,
					};
					this.setDataRatePlan(payload);
				}
			} catch (error) {
				EventBus.$emit('global-error', error);
			}
		}
	}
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
				validTo: null,
				isMidCycle: false,
				dateFlag: null,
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
					].includes(chip?.statuses?.[0]?.text)
				)?.heading;
				payload = {
					...payload,
					isMidCycle: entity?.midCycleRerateFlag,
					dateFlag: new Date(lastDate) > new Date(entity.validFrom) ? 'B' : 'F',
				};
			}
			if (selectedItem?.pricing?.length) {
				const pricing = selectedItem.pricing.map((el) => {
					if (el.offNetEventClassName) {
						const offneteventclass = el.offNetEventClassName.map((eventClassName, index) => {
							return { id: el.offNetEventClassId[index].trim(), name: eventClassName.trim() };
						});
						const onneteventclass = el.onNetEventClassName.map((eventClassName, index) => {
							return { id: el.onNetEventClassId[index].trim(), name: eventClassName.trim() };
						});
						return {
							onneteventclass,
							offneteventclass,
							pricingCategory: el.pricingCategory,
							costBandId: el.costBandId,
							productId: el.productId,
							onNetTollCharge: el.onNetTollCharge,
							onNetAirTimeCharge: el.onNetAirTimeCharge,
							offNetTollCharge: el.offNetTollCharge,
							offNetAirTimeCharge: el.offNetAirTimeCharge,
							validTo: payload?.validTo,
							costRounding: { name: el.costingRuleName, id: el.costingRuleId.toString() },
							rowKey: uuidv4(),
							validFrom: moment(entity.validFrom).format(Formatters.DATE_FORMAT),
						};
					} else {
						return {
							...el,
							rowKey: uuidv4(),
							validFrom: moment(entity.validFrom).format(Formatters.DATE_FORMAT),
						};
					}
				});
				payload = { ...payload, originalFetchedData: pricing, pricing };
			}

			this.setDataRatePlan(payload);
			this.setDataRatePlanId(id);
			this.setChipItems(this.getNewChipItem(payload));
			this.checkValidTo(payload);
		} catch (error) {
			EventBus.$emit('global-error', error);
		}
	}
	public onReset(): void {
		const selectedItem = cloneDeep(this.currentRatePlan);
		this.setChipItem(PRICE_PLAN_STATUSES.FUTURE);
		if (PRICE_PLAN_STATUSES.NEW === selectedItem.status) {
			const payload = selectedItem.originalFetchedData
				? { ...selectedItem, pricing: selectedItem.originalFetchedData }
				: { ...selectedItem, pricing: [] };
			this.setDataRatePlan(payload);
		} else {
			const selectedItem = cloneDeep(this.currentRatePlan);
			this.setChipItem(PRICE_PLAN_STATUSES.FUTURE);
			const deletedData = this.computedDeletedDAPricePlanRate?.daVoice?.filter(
				({ validFrom }) => validFrom !== selectedItem.validFrom
			);
			this.setDataRatePlan({ ...selectedItem, status: PRICE_PLAN_STATUSES.FUTURE });

			if (isEmpty(deletedData)) {
				this.$store.dispatch('changeRequest/deleteChangeSetAction', {
					id: this.getPricePlanId,
					action: WIZARD_ACTIONS.DELETE_PRICE_PLAN_DA_RATE,
				});
			} else {
				const payload = { id: this.getPricePlanId, data: deletedData };
				this.$store.dispatch('changeRequest/updateChangeSetAction', {
					action: WIZARD_ACTIONS.DELETE_PRICE_PLAN_DA_RATE,
					payload,
				});
			}
		}
		this.checkValidTo(null, true);
	}
	onDelete() {
		const selectedItem = cloneDeep(this.currentRatePlan);
		if (PRICE_PLAN_STATUSES.NEW === selectedItem.status) {
			this.chipsItems = this.chipsItems.filter((el) => el.id !== selectedItem.id);
			const deletedPayload = { type: this.PRICE_PLAN_TYPE, id: selectedItem.id };
			this.$store.dispatch('pricing/removeDataItemData', deletedPayload);
			const modifiedData = cloneDeep(this.computedModifiedDAVoicePricePlanRate?.daVoice)?.filter(
				({ id }) => id !== selectedItem.id
			);

			if (isEmpty(modifiedData)) {
				this.$store.dispatch('changeRequest/deleteChangeSetAction', {
					id: this.getPricePlanId,
					action: WIZARD_ACTIONS.UPSERT_PRICE_PLAN_DA_RATE,
				});
			} else {
				const payload = { id: this.getPricePlanId, daVoice: modifiedData };
				this.$store.dispatch('changeRequest/updateChangeSetAction', {
					action: WIZARD_ACTIONS.UPSERT_PRICE_PLAN_DA_RATE,
					payload,
				});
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
		if (selectedItem?.pricing?.length) {
			const pricing = selectedItem.pricing.map((el) => {
				if (el.offNetEventClassName) {
					const offneteventclass = el.offNetEventClassName.map((eventClassName, index) => {
						return { id: el.offNetEventClassId[index].trim(), name: eventClassName.trim() };
					});
					const onneteventclass = el.onNetEventClassName.map((eventClassName, index) => {
						return { id: el.onNetEventClassId[index].trim(), name: eventClassName.trim() };
					});
					return {
						...el,
						onneteventclass,
						offneteventclass,
						pricingCategory: el.pricingCategory,
						costBandId: el.costBandId,
						productId: el.productId,
						onNetTollCharge: el.onNetTollCharge,
						onNetAirTimeCharge: el.onNetAirTimeCharge,
						offNetTollCharge: el.offNetTollCharge,
						offNetAirTimeCharge: el.offNetAirTimeCharge,
						costRounding: { name: el.costingRuleName, id: el.costingRuleId.toString() },
						rowKey: uuidv4(),
					};
				} else {
					return {
						...el,
						rowKey: uuidv4(),
					};
				}
			});
			payload = { ...payload, pricing };
		}
		const validToDate = this.chipsItems?.filter(
			(chip) => chip?.statuses?.[0]?.text === PRICE_PLAN_STATUSES.FUTURE && chip?.id !== payload?.id
		)?.[0]?.heading;
		if (validToDate) {
			payload.validTo = moment(validToDate)?.add(-1, 'days')?.format(Formatters.DATE_FORMAT);
		}
		this.setChipItem(PRICE_PLAN_STATUSES.PENDING_DELETE);
		this.setDataRatePlan(payload);
		this.checkValidTo(payload);
	}
	async onEntityCreated(entity) {
		const copiedData = cloneDeep({ ...entity, pricingCategory: this.DIRECTORY_ASSISTANCE });
		try {
			const id = await generateUniqueId();
			let payload = { ...copiedData, ...{ id, chipId: id, status: PRICE_PLAN_STATUSES.NEW } };
			this.setDataRatePlan(payload);
			this.setDataRatePlanId(id);
			this.setChipItems(this.getNewChipItem(payload));
		} catch (error) {
			EventBus.$emit('global-error', error);
		}
	}

	createDaModifyPrice(entity) {
		const storeData = cloneDeep(this.currentRatePlan);
		const { pricing } = storeData;

		if (isEmpty(pricing)) {
			const payload = { ...storeData, pricing: [entity] };
			this.setDataRatePlan(payload);
			return;
		}

		if (pricing?.some(({ id, rowKey }) => id === entity.id || rowKey === entity.rowKey)) {
			const priceList = pricing.map((el) => {
				if (entity.rowKey) {
					return el.rowKey === entity.rowKey ? { ...el, ...entity } : el;
				}
				return el.id === entity.id ? { ...el, ...entity } : el;
			});
			const newEntity = pricing.filter((el) => el.id === entity.id);
			const payload = !isEmpty(newEntity)
				? { ...storeData, pricing: priceList }
				: { ...storeData, pricing: [...pricing, entity] };
			this.setDataRatePlan(payload);
			return;
		}

		const payload = { ...storeData, pricing: [...pricing, entity] };
		this.setDataRatePlan(payload);
	}

	deleteDaModifyPrice(entity) {
		const storeData = cloneDeep(this.currentRatePlan);
		const pricing = storeData.pricing?.filter((el) =>
			el.rowKey ? el.rowKey !== entity.rowKey : el.id !== entity.id
		);
		const payload = { ...storeData, pricing: pricing };
		this.setDataRatePlan(payload);
	}

	setDataRatePlan(payload) {
		this.$store.dispatch('pricing/addDataItemData', { type: this.PRICE_PLAN_TYPE, payload });
	}

	setDataRatePlanId(chipId) {
		this.$store.dispatch('pricing/addDataSelectedItemId', { type: this.PRICE_PLAN_TYPE, chipId });
	}

	setChipItems(items) {
		this.chipsItems = [
			...this.chipsItems,
			...items.map(({ id, status, validFrom, validTo }) => {
				const statuses = [{ value: status, text: status }];
				return { id: id, heading: validFrom, statuses, validTo };
			}),
		].sort((a, b) => compareStrings(a.heading, b.heading));
	}

	setChipItem(status) {
		const { id, chipId } = cloneDeep(this.currentRatePlan);
		const statuses = [{ value: status, text: status }];
		this.chipsItems = this.chipsItems.map((el) =>
			el.id === id || el.id === chipId ? { ...el, statuses } : el
		);
	}

	getNewChipItem({ chipId, validFrom, pricingCategory }) {
		return [{ id: chipId, validFrom, pricingCategory, status: PRICE_PLAN_STATUSES.NEW }];
	}

	dynamicDisableFunction() {
		return PRICE_PLAN_STATUSES.DELETED === this.ratePlanStatus;
	}

	getDateList(validFrom, isPendingDelete = false) {
		const dateList = this.chipsItems
			?.filter((el) =>
				isPendingDelete
					? el.statuses[0].value === PRICE_PLAN_STATUSES.PENDING_DELETE
					: el.statuses[0].value !== PRICE_PLAN_STATUSES.PENDING_DELETE
			)
			?.flatMap((x) => x.heading);
		if (!dateList.includes(validFrom)) {
			dateList.push(validFrom);
		}
		dateList.sort((a, b) => compareStrings(a, b));
		return dateList;
	}

	checkMidCycleRerates(validFrom) {
		let billPeriodCloseDate = 1;
		if (
			this.getPartnerBilling?.billPeriodCloseDate &&
			this.getPartnerBilling?.billPeriodCloseDate < 28
		) {
			billPeriodCloseDate = this.getPartnerBilling?.billPeriodCloseDate + 1;
		}
		return billPeriodCloseDate != new Date(validFrom).getDate();
	}

	checkValidTo(payload, isReset = false) {
		const data = this.chipsItems.filter(
			(chip) =>
				(chip.statuses[0].text === PRICE_PLAN_STATUSES.NEW ||
					chip.statuses[0].text === PRICE_PLAN_STATUSES.PENDING_DELETE) &&
				chip?.id !== this.selectedId
		);

		const upsertDAList =
			this.getChangeSetPayloadByActionAndId(
				this.getPricePlanId,
				WIZARD_ACTIONS.UPSERT_PRICE_PLAN_DA_RATE
			) ?? {};
		upsertDAList?.daVoice?.map((data) => {
			const dataPayload = { ...data, chipId: data.id };
			this.setDataRatePlan(dataPayload);
		});

		if (data?.length) {
			data.map((item) => {
				let payloadData = this.getDataItemById(this.PRICE_PLAN_TYPE, item?.id);
				if (
					payloadData &&
					(payloadData?.validTo === payload?.validTo ||
						payloadData?.validFrom === payloadData?.validTo ||
						payloadData?.validTo === payload.validFrom ||
						(isReset && payloadData?.midCycleRerateFlag))
				) {
					const isPendingTypeItem = item.statuses[0].value === PRICE_PLAN_STATUSES.PENDING_DELETE;
					const dateList = this.chipsItems
						?.filter((el) =>
							isPendingTypeItem
								? el.statuses[0].value === PRICE_PLAN_STATUSES.PENDING_DELETE
								: el.statuses[0].value !== PRICE_PLAN_STATUSES.PENDING_DELETE
						)
						?.flatMap((x) => x.heading);
					dateList.sort((a, b) => compareStrings(a, b));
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
	}
}
</script>

<style scoped></style>
