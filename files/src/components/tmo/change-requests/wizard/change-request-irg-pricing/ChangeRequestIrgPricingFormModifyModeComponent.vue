<template>
	<tmo-price-type-wrapper
		create-entity-dialog-configuration="formNewPricePlanRateAccessSuspend"
		:items="chipsItems"
		:loading="chipsLoading"
		:show-delete-action="showDeleteAction"
		:selected-item-id="selectedEntity && selectedEntity.fakeId"
		:is-mid-cycle-rerates="isMidCycleRerates"
		:heading="$t('app.label.tmo.IRG_PRICING')"
		:show-duplicate-action="showDuplicateAction"
		:show-reset-action="showResetAction"
		@duplicate="onDuplicate"
		@reset="onReset"
		@entityCreated="onEntityCreated"
		@chipGroupChange="onChipGroupChange"
		@delete="onDelete"
	>
		<template v-if="!dataLoading">
			<change-request-irg-pricing-form-create-mode-component
				:isModify="true"
				@updateIrg="updateIrg"
				:isActiveStatus="isActiveStatus"
				:modifiedEntityList="entityList"
				:editIrgPricing="editIrgPricing"
			>
			</change-request-irg-pricing-form-create-mode-component>
		</template>

		<template v-else>
			<tmo-loader :loading="dataLoading" />
		</template>
	</tmo-price-type-wrapper>
</template>

<script lang="ts">
import { Component, Prop, Vue, Watch } from 'vue-property-decorator';
import ChangeRequestIrgPricingFormCreateModeComponent from '@/components/tmo/change-requests/wizard/change-request-irg-pricing/ChangeRequestIrgPricingFormCreateModeComponent.vue';
import TmoPriceTypeWrapper from '@/components/tmo/change-requests/wizard/price-plan/price-plan-wizard-steps/components/PriceTypeWrapper.vue';
import TmoLoader from '@/components/commons/tmo/TmoLoader.vue';
import store from '@/store/store';
import { PRICE_PLAN_STATUSES, PRICE_PLAN_TYPE } from '@/utils/mixins/enums/price/pricePlansEnum';
import { EventBus } from '@/plugins/event-bus';
import { RepositoryFactory } from '@/utils/repository/RepositoryFactory';
import { cloneDeep, isEmpty } from 'lodash-es';
import { TimelineItem } from '@/models/TimelineItem.model';
import { namespace } from 'vuex-class';
import { v4 as uuid } from 'uuid';
import { WIZARD_ACTIONS } from '@/utils/mixins/enums/tmo/wizard-actions';
import moment from 'moment';
import Formatters from '@/utils/Formatters';
import {
	mergeBriefObjectsArrayToObjectsArray,
	transformToNormalizedRecord,
} from '@/utils/helpers/transform.helper';
import { compareStrings } from '@/utils/helpers/compare.helper';
import { TimelineChip } from '@/models/TimelineChip.model';
import { generateUniqueId } from '../../PromiseIdsPoll';
import { InternationalRoamingTypeModel } from '@/models/InternationalRoamingTypeModel';

const pricing = namespace('pricing');
const changeRequest = namespace('changeRequest');
const pricePlan = namespace('pricePlans');
const config = namespace('config');

@Component({
	components: { ChangeRequestIrgPricingFormCreateModeComponent, TmoPriceTypeWrapper, TmoLoader },
})
export default class ChangeRequestIrgPricingFormModifyModeComponent extends Vue {
	@Prop({ type: Object })
	public readonly editIrgPricing!: any;

	public dataLoading = false;
	public chipsItems: Array<TimelineChip> = [];
	public defaultCountries: Array<any> = [];

	public customDefaultCountries: Array<any> = [];
	public chipsItemsMockup: any = [
		{
			heading: '03/02/2024',
			id: 'a31a1083-3514-4586-bbbe-1ef78d681b21',
			validFrom: '03/02/2024',
			statuses: [
				{
					text: 'Active',
					value: 'Active',
				},
			],
		},
	];
	public chipsLoading = false;

	@pricing.Getter
	public getPricePlanSelectedItem!: any;

	@changeRequest.Getter
	public getChangeSetPayloadByActionAndId!: any;

	@changeRequest.Getter
	public getPartnerBilling!: any;

	@pricing.Getter
	public getPricePlanActiveItemId!: any;

	@pricing.Getter
	public getDataItems!: any;

	@pricing.Getter
	public getDataItemById!: (pricingType: string, dataItemId: string) => any;

	@config.Getter
	public getSystemInfo!: any;

	get selectedEntity() {
		return this.getPricePlanSelectedItem(PRICE_PLAN_TYPE.IRG);
	}

	get showActions() {
		return !this.chipsLoading && !this.dataLoading && this.selectedEntity?.fakeId;
	}

	get showDeleteAction() {
		return [PRICE_PLAN_STATUSES.NEW, PRICE_PLAN_STATUSES.FUTURE].includes(
			this.selectedEntity?.status
		);
	}

	get isActiveStatus(): boolean {
		return this.selectedEntity?.status !== PRICE_PLAN_STATUSES.NEW;
	}

	get isMidCycleRerates() {
		return (
			['G', 'D'].includes(this.getPartnerBilling?.dailyAggregationFlag) &&
			this.getSystemInfo?.midCycleReratesEnabled === 'true'
		);
	}

	get entityList(): Array<InternationalRoamingTypeModel> {
		const upsertCountries = this.upsertCountries ? [...this.upsertCountries] : [];
		const originalFetchedData = this.fetchedRoamingDataByType
			? [...this.fetchedRoamingDataByType]
			: [];
		const list = mergeBriefObjectsArrayToObjectsArray(
			upsertCountries,
			originalFetchedData,
			'countryName'
		);
		return list?.filter((x) => x.hasOwnProperty('countryName'));
	}

	get fetchedRoamingDataByType(): Array<InternationalRoamingTypeModel> {
		return !isEmpty(this.selectedEntity) ? this.selectedEntity['originalFetchedData'] : [];
	}

	get upsertCountries(): Array<InternationalRoamingTypeModel> {
		return !isEmpty(this.selectedEntity) ? this.selectedEntity['countries'] : [];
	}

	get showDuplicateAction(): boolean {
		return (
			this.showActions &&
			![PRICE_PLAN_STATUSES.DELETED, PRICE_PLAN_STATUSES.PENDING_DELETE].includes(
				this.selectedEntity?.status
			)
		);
	}

	get showResetAction(): boolean {
		return (
			this.showActions &&
			[PRICE_PLAN_STATUSES.NEW, PRICE_PLAN_STATUSES.PENDING_DELETE].includes(
				this.selectedEntity?.status
			) &&
			!this.selectedEntity?.midCycleRerateFlag
		);
	}

	@Watch('selectedEntity')
	selectedEntityHandler(selectedEntity, previousEntity): void {
		if (!isEmpty(previousEntity) && previousEntity?.fakeId == selectedEntity.fakeId) {
			return;
		}
		this.chipsItems = this.chipsItems.map((chip) => {
			if (chip.id === selectedEntity.fakeId) {
				return {
					...chip,
					heading: selectedEntity.validFrom,
					statuses: [{ value: selectedEntity.status, text: selectedEntity.status }],
				};
			}

			return { ...chip };
		});

		this.updateRateData(selectedEntity);
	}

	beforeDestroy() {
		this.$store.dispatch('pricing/removePricePlanItemsData', PRICE_PLAN_TYPE.IRG);
	}

	created() {
		this.initPricePlanConfiguration();
		this.$store.dispatch('pricing/removePricePlanItemsData', PRICE_PLAN_TYPE.IRG);
	}

	public async updateRateData(entity): Promise<any> {
		if (entity?.isDataFetched && !isEmpty(entity?.originalFetchedData)) {
			return;
		}
		const rate =
			entity.status === PRICE_PLAN_STATUSES.NEW
				? await this.fetchDefaultCountries()
				: await this.fetchRateDataFromPartner(entity);

		const updatedEntity = {
			...entity,
			countries: entity?.countries ? entity.countries : [],
			originalFetchedData: [...rate],
			isDataFetched: true,
			validFrom: entity.validFrom,
		};
		this.dispatchUpdateItemData({
			...updatedEntity,
			fakeId: updatedEntity.fakeId,
		});
	}

	public async fetchRateDataFromPartner(entity) {
		try {
			this.dataLoading = true;
			const { data: dataList } = await RepositoryFactory.get('repoIrgPricing').getFetchData(
				this.editIrgPricing.ratingAcctNum,
				this.editIrgPricing.id,
				this.editIrgPricing.eventTypeId,
				entity.validFrom
			);
			dataList.sort((a, b) => {
				if (a.countryName < b.countryName) return -1;
				if (a.countryName > b.countryName) return 1;
				return 0;
			});
			this.customDefaultCountries = dataList.filter((country) => {
				return country['countryName'] === 'Mexico';
			});
			this.customDefaultCountries = dataList
				.filter((country) => {
					return country['countryName'] === 'Canada';
				})
				.concat(this.customDefaultCountries);
			this.defaultCountries = dataList.filter((country) => {
				return country['countryName'] !== 'Canada' && country['countryName'] !== 'Mexico';
			});
			const data: any = this.customDefaultCountries.concat(this.defaultCountries);
			return data;
		} catch (error) {
			EventBus.$emit('global-error', error);
			throw error;
		} finally {
			this.dataLoading = false;
		}
	}

	async saveIrg() {
		const rates = Object.values(this.getDataItems(PRICE_PLAN_TYPE.IRG));
		let preparedPayload = rates?.filter((rate: any) => rate?.status === PRICE_PLAN_STATUSES.NEW);
		let deletedPayload = rates?.filter(
			(rate: any) => rate?.status === PRICE_PLAN_STATUSES.PENDING_DELETE
		);
		[...preparedPayload, ...deletedPayload]?.map((payload: any) => {
			delete payload?.originalFetchedData;
		});
		let isPricePlanExistInChangeSet =
			this.getChangeSetPayloadByActionAndId(this.editIrgPricing?.id, WIZARD_ACTIONS.UPSERT_IRG) ??
			{};
		let isDeletePricePlanExistInChangeSet =
			this.getChangeSetPayloadByActionAndId(this.editIrgPricing?.id, WIZARD_ACTIONS.DELETE_IRG) ??
			{};
		if (!isEmpty(preparedPayload)) {
			let upsertAction = WIZARD_ACTIONS.UPSERT_IRG;
			const upsertPayload = {
				id: this.editIrgPricing?.id,
				name: this.editIrgPricing?.irg,
				eventType: this.editIrgPricing?.eventType,
				ratingAcctNum: this.editIrgPricing?.ratingAcctNum,
				rbmId: `${this.editIrgPricing?.ratingAcctNum}-${this.editIrgPricing?.id}`,
				irgRates: preparedPayload,
			};
			if (!isEmpty(isPricePlanExistInChangeSet)) {
				await this.$store.dispatch('changeRequest/updateChangeSetAction', {
					action: upsertAction,
					payload: upsertPayload,
				});
			} else {
				await this.$store.dispatch('changeRequest/addToChangeSet', {
					action: upsertAction,
					payload: upsertPayload,
				});
			}
		}
		if (!isEmpty(deletedPayload)) {
			let deleteAction = WIZARD_ACTIONS.DELETE_IRG;
			const deletePayload = {
				id: this.editIrgPricing?.id,
				name: this.editIrgPricing?.irg,
				eventType: this.editIrgPricing?.eventType,
				ratingAcctNum: this.editIrgPricing?.ratingAcctNum,
				rbmId: `${this.editIrgPricing?.ratingAcctNum}-${this.editIrgPricing?.id}`,
				irgRates: deletedPayload,
			};
			if (!isEmpty(isDeletePricePlanExistInChangeSet)) {
				await this.$store.dispatch('changeRequest/updateChangeSetAction', {
					action: deleteAction,
					payload: deletePayload,
				});
			} else {
				await this.$store.dispatch('changeRequest/addToChangeSet', {
					action: deleteAction,
					payload: deletePayload,
				});
			}
		}
	}

	public async fetchDefaultCountries() {
		try {
			this.dataLoading = true;
			const { data: countriesList } = await RepositoryFactory.get(
				'repoIntlCountriesDefault'
			).getAll();
			this.customDefaultCountries = countriesList.filter((country) => {
				return country['name'] === 'Canada' || country['name'] === 'Mexico';
			});
			this.defaultCountries = countriesList.filter((country) => {
				return country['name'] !== 'Canada' && country['name'] !== 'Mexico';
			});
			const countries = this.customDefaultCountries.concat(this.defaultCountries);
			return countries.map((el) => {
				return {
					countryName: el.name,
					startDtm: null,
					charge: null,
					chargeUOM: null,
					costingRule: null,
					hideDeleteBtn: this.selectedEntity?.midCycleRerateFlag ?? false,
				};
			});
		} catch (e) {
			EventBus.$emit('global-error', e);
		} finally {
			this.dataLoading = false;
		}
	}

	async initPricePlanConfiguration() {
		try {
			const [partnerRates, changeSet] = await Promise.all([
				this.fetchTimeline(),
				this.getIrgFromChangeSet(),
			]);
			this.setConfiguration(partnerRates, changeSet);
		} catch (e) {
			EventBus.$emit('global-error', e);
		}
	}

	public setConfiguration(partnerRates: TimelineItem[], changeSetRates: any): void {
		const preparedTimeline = partnerRates ? this.getPreparedTimeline(partnerRates) : [];
		const changeSetRatesWithStatuses = changeSetRates?.map((rate) => {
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

		this.dispatchUpdateItemsData(transformToNormalizedRecord(allRates, 'fakeId'));
		this.dispatchAddSelectedItemId(activeRateId);

		const chips = allRates.map((rate) => {
			return {
				id: rate.fakeId,
				heading: rate.validFrom,
				statuses: [{ value: rate.status, text: rate.status }],
			};
		});

		this.setChipsItems(chips);
	}

	onDelete() {
		if (this.selectedEntity.status === PRICE_PLAN_STATUSES.NEW) {
			const selectedEntityId = this.selectedEntity.fakeId;

			this.dispatchAddSelectedItemId(this.getPricePlanActiveItemId(PRICE_PLAN_TYPE.IRG));
			store.dispatch('pricing/removePricePlanItemData', {
				type: PRICE_PLAN_TYPE.IRG,
				id: selectedEntityId,
			});

			const oldChips = cloneDeep(this.chipsItems);
			this.chipsItems = oldChips.filter((chip) => chip.id !== selectedEntityId);
			return;
		}
		const dateFlag = this.checkMidCycleRerates(this.selectedEntity?.validFrom);
		let payload = {
			...this.selectedEntity,
			id: this.selectedEntity?.fakeId,
			status: PRICE_PLAN_STATUSES.PENDING_DELETE,
			chipId: this.selectedEntity.fakeId,
			countries:
				this.selectedEntity?.originalFetchedData?.map((el) => ({
					...el,
					deleted: true,
					hideRollbackBtn: true,
				})) ?? [],
			deleted: true,
			dateFlag: dateFlag ? (this.selectedEntity?.validTo ? 'B' : 'F') : null,
		};
		this.setChipItem(PRICE_PLAN_STATUSES.PENDING_DELETE);
		this.setDataRatePlan(payload);
		this.checkValidTo(payload?.validTo, payload?.id, payload?.validFrom);
	}

	public async onEntityCreated(entity): Promise<void> {
		try {
			const id = await generateUniqueId();

			const newChipsItem = {
				heading: moment(entity.validFrom).format(Formatters.DATE_FORMAT),
				id,
				statuses: [{ value: PRICE_PLAN_STATUSES.NEW, text: PRICE_PLAN_STATUSES.NEW }],
			};

			this.dispatchAddItemData(entity, id, PRICE_PLAN_STATUSES.NEW);
			this.dispatchAddSelectedItemId(id);

			this.setChipsItems([newChipsItem]);
		} catch (e) {
			EventBus.$emit('global-error', e);
		}
	}

	public dispatchUpdateItemsData(items): void {
		store.dispatch('pricing/updatePricePlanItemsData', {
			type: PRICE_PLAN_TYPE.IRG,
			payload: items,
		});
	}

	public onChipGroupChange(selectedId: string): void {
		this.dispatchAddSelectedItemId(selectedId);
	}

	public setChipsItems(newItems): void {
		this.chipsItems = [...this.chipsItems, ...newItems].sort((a, b) =>
			compareStrings(a.heading, b.heading)
		);
	}

	public getPreparedTimeline(timeline: TimelineItem[]): any {
		moment?.tz?.setDefault(this.getSystemInfo?.timeZone);
		const sortedRates = timeline.sort((a, b) =>
			compareStrings(
				moment(a.validFrom).format(Formatters.DATE_FORMAT),
				moment(b.validFrom).format(Formatters.DATE_FORMAT)
			)
		);

		const today = moment().format(Formatters.DATE_FORMAT);

		let isActive = false;
		return sortedRates.map((rate, index, rates) => {
			const currentValidFromMomentDate = moment(rate.validFrom).format(Formatters.DATE_FORMAT);
			const nextValidFromMomentDate =
				rates[index + 1] && moment(rates[index + 1].validFrom).format(Formatters.DATE_FORMAT);

			const currentIsBefore = moment(currentValidFromMomentDate).isSameOrBefore(today);
			const nextIsBefore =
				nextValidFromMomentDate && moment(nextValidFromMomentDate).isSameOrBefore(today);

			let status;

			if (currentIsBefore && nextIsBefore) {
				status = PRICE_PLAN_STATUSES.EXPIRED;
			} else if (!isActive && currentIsBefore && !nextIsBefore) {
				status = PRICE_PLAN_STATUSES.ACTIVE;
				isActive = true;
			} else {
				status = PRICE_PLAN_STATUSES.FUTURE;
			}

			return {
				...rate,
				status,
				fakeId: uuid(),
				isDataFetched: false,
			};
		});
	}

	public async getIrgFromChangeSet(): Promise<any> {
		const upsertPricePlan =
			this.getChangeSetPayloadByActionAndId(this.editIrgPricing?.id, WIZARD_ACTIONS.UPSERT_IRG)
				?.irgRates ?? [];
		const deletePricePlan =
			this.getChangeSetPayloadByActionAndId(this.editIrgPricing?.id, WIZARD_ACTIONS.DELETE_IRG)
				?.irgRates ?? [];

		return upsertPricePlan?.length || deletePricePlan?.length
			? [...upsertPricePlan, ...deletePricePlan]
			: [];
	}

	public async fetchTimeline(): Promise<TimelineItem[]> {
		try {
			this.chipsLoading = true;

			const { data }: { data: any } = await RepositoryFactory.get('repoIrgPricing').getIrgTimeline(
				this.editIrgPricing.ratingAcctNum,
				this.editIrgPricing.id,
				this.editIrgPricing.eventTypeId
			);
			return data.timelineList;
		} catch (error) {
			EventBus.$emit('global-error', error);
			throw error;
		} finally {
			this.chipsLoading = false;
		}
	}

	public updateIrg(entity: any): void {
		const storeData = { ...this.selectedEntity, chipId: this.selectedEntity.fakeId };
		const { countries } = storeData;
		const isArrayOfCountries = Array.isArray(entity);

		if (isArrayOfCountries) {
			this.setDataRatePlan({
				...storeData,
				countries: [...entity],
			});
			return;
		}

		if (isEmpty(countries)) {
			this.setDataRatePlan({
				...storeData,
				countries: [entity],
			});
			return;
		}

		if (countries?.some(({ countryName }) => countryName === entity.countryName)) {
			const countryList = countries.map((el) => {
				return el.countryName === entity.countryName ? { ...el, ...entity } : el;
			});
			this.setDataRatePlan({ ...storeData, countries: countryList });
			return;
		}
		this.setDataRatePlan({
			...storeData,
			countries: [...countries, entity],
		});
		return;
	}

	public setDataRatePlan(payload): void {
		payload.countries = payload?.countries?.filter((x) => x.costingRule);
		this.$store.dispatch('pricing/addDataItemData', {
			type: PRICE_PLAN_TYPE.IRG,
			payload,
		});
	}

	public async onDuplicate(entity): Promise<void> {
		const id = await generateUniqueId();

		const newChipsItem = {
			heading: entity.validFrom,
			id,
			fakeId: id,
			statuses: [{ value: PRICE_PLAN_STATUSES.NEW, text: PRICE_PLAN_STATUSES.NEW }],
		};

		let selectedEntity = { ...cloneDeep(this.selectedEntity) };

		let originalCountriesData = [...cloneDeep(this.entityList)];
		originalCountriesData = originalCountriesData.map((el) => ({
			...el,
			startDtm: el?.startDtm ? moment(entity.validFrom).format(Formatters.DATE_FORMAT) : null,
			hideDeleteBtn: entity?.midCycleRerateFlag,
		}));

		let countryList = originalCountriesData;
		if (this.selectedEntity.status === PRICE_PLAN_STATUSES.NEW) {
			countryList = selectedEntity?.countries.map((el) => ({
				...el,
				startDtm: el?.startDtm ? moment(entity.validFrom).format(Formatters.DATE_FORMAT) : null,
				hideDeleteBtn: entity?.midCycleRerateFlag,
			}));
		}
		selectedEntity.isDataFetched = false;
		selectedEntity.midCycleRerateFlag = entity?.midCycleRerateFlag;
		let validTo;
		let dateFlag;
		if (entity?.midCycleRerateFlag) {
			const dateList = this.getDateList(entity.validFrom);
			const index = dateList.indexOf(entity.validFrom);
			if (dateList[index + 1]) {
				validTo = dateList[index + 1];
			} else {
				validTo = entity.validFrom;
			}
			const lastDate = this.chipsItems?.findLast((chip) =>
				[
					PRICE_PLAN_STATUSES.ACTIVE,
					PRICE_PLAN_STATUSES.EXPIRED,
					PRICE_PLAN_STATUSES.FUTURE,
				].includes(chip?.statuses?.[0]?.text)
			)?.heading;
			dateFlag = new Date(lastDate) > new Date(entity.validFrom) ? 'B' : 'F';
		}
		this.dispatchAddItemData(
			{
				...selectedEntity,
				validFrom: entity.validFrom,
				validTo: validTo,
				dateFlag: dateFlag,
				countries: countryList,
				originalFetchedData: originalCountriesData,
				fakeId: id,
				isDuplicate: true,
			},
			id,
			PRICE_PLAN_STATUSES.NEW
		);
		this.dispatchUpdateItemData(id);
		this.onChipGroupChange(id);

		this.setChipsItems([newChipsItem]);
		this.checkValidTo(validTo, id, null);
	}

	public onReset(): void {
		if (PRICE_PLAN_STATUSES.NEW === this.selectedEntity.status) {
			const storeData = { ...this.selectedEntity, chipId: this.selectedEntity.fakeId };
			const countryData = this.selectedEntity?.isDuplicate ? storeData.originalFetchedData : [];
			this.setDataRatePlan({
				...storeData,
				countries: countryData,
			});
		} else {
			this.chipsItems.map((chip) => {
				if (chip.id === this.selectedEntity.fakeId)
					chip.statuses = [{ value: PRICE_PLAN_STATUSES.FUTURE, text: PRICE_PLAN_STATUSES.FUTURE }];
			});
			const deletePricePlan = this.getChangeSetPayloadByActionAndId(
				this.editIrgPricing?.id,
				WIZARD_ACTIONS.DELETE_IRG
			);
			const deletedData = deletePricePlan?.data?.filter(
				({ validFrom }) => validFrom !== this.selectedEntity.validFrom
			);
			if (isEmpty(deletedData)) {
				this.$store.dispatch('changeRequest/deleteChangeSetAction', {
					id: this.editIrgPricing?.id,
					action: WIZARD_ACTIONS.DELETE_IRG,
				});
			} else {
				const payload = { id: this.editIrgPricing?.id, data: deletedData };
				this.$store.dispatch('changeRequest/updateChangeSetAction', {
					action: WIZARD_ACTIONS.DELETE_IRG,
					payload,
				});
			}
			let payload = {
				...this.selectedEntity,
				id: this.selectedEntity?.fakeId,
				chipId: this.selectedEntity.fakeId,
				status: PRICE_PLAN_STATUSES.FUTURE,
				countries:
					this.selectedEntity?.originalFetchedData?.map((el) => ({
						...el,
						deleted: false,
						hideRollbackBtn: false,
					})) ?? [],
				deleted: false,
			};
			this.setDataRatePlan(payload);
		}
	}

	getDateList(validFrom) {
		const dateList = this.chipsItems
			?.filter((el: any) => el.statuses[0].value !== PRICE_PLAN_STATUSES.PENDING_DELETE)
			.flatMap((x) => x.heading);
		if (!dateList.includes(validFrom)) {
			dateList.push(validFrom);
		}
		dateList.sort((a, b) => compareStrings(a, b));
		return dateList;
	}

	checkValidTo(validTo, id, validFrom) {
		const data = this.chipsItems.filter(
			(chip: any) => chip.statuses[0].text === PRICE_PLAN_STATUSES.NEW && chip.id !== id
		);
		if (data.length) {
			data.map((item: any) => {
				let payloadData = this.getDataItemById(PRICE_PLAN_TYPE.IRG, item.id) ?? {};
				if (
					payloadData?.midCycleRerateFlag &&
					(payloadData?.validTo === validFrom ||
						payloadData?.validTo === validTo ||
						payloadData?.validTo === payloadData.validFrom)
				) {
					const dateList = this.chipsItems
						.filter((el: any) => el.statuses[0].value !== PRICE_PLAN_STATUSES.PENDING_DELETE)
						?.flatMap((x) => x.heading);
					dateList.sort((a, b) => compareStrings(a, b));
					const index = dateList.indexOf(payloadData.validFrom);
					if (dateList[index + 1]) {
						const payload = { ...payloadData, validTo: dateList[index + 1] };
						this.dispatchUpdateItemData({
							...payload,
							fakeId: payloadData.fakeId,
						});
					} else {
						const payload = { ...payloadData, validTo: payloadData.validFrom };
						this.dispatchUpdateItemData({
							...payload,
							fakeId: payloadData.fakeId,
						});
					}
				}
			});
		}
	}

	dispatchAddSelectedItemId(id) {
		store.dispatch('pricing/addPricePlanSelectedItemId', {
			type: PRICE_PLAN_TYPE.IRG,
			id,
		});
	}

	dispatchUpdateItemData(item): void {
		store.dispatch('pricing/updatePricePlanItemData', {
			type: PRICE_PLAN_TYPE.IRG,
			payload: item,
		});
	}

	dispatchAddItemData(entity, id, status) {
		store.dispatch('pricing/addPricePlanItemData', {
			type: PRICE_PLAN_TYPE.IRG,
			payload: {
				...entity,
				id,
				fakeId: id,
				status,
			},
		});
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

	setChipItem(status) {
		const { fakeId } = cloneDeep(this.selectedEntity);
		const statuses = [{ value: status, text: status }];
		this.chipsItems = this.chipsItems.map((el) => (el.id === fakeId ? { ...el, statuses } : el));
	}
}
</script>

<style scoped></style>
