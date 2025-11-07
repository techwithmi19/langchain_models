<template>
	<tmo-price-type-wrapper
		create-entity-dialog-configuration="formNewPricePlanRateIldVoice"
		:heading="$t('app.label.tmo.ILD_VOICE_PRICING')"
		:items="chipsItems"
		:loading="chipsLoading"
		:selected-item-id="selectedEntity && selectedEntity.fakeId"
		:show-duplicate-action="showDuplicateAction"
		:show-delete-action="showDeleteAction"
		:show-reset-action="showResetAction"
		:tab-restriction="TAB_RESTRICTION_ILD_VOICE"
		:isUsagetab="true"
		:disable-add-button="false"
		:is-mid-cycle-rerates="isMidCycleRerates"
		@entityCreated="onEntityCreated"
		@chipGroupChange="onChipGroupChange"
		@duplicate="onDuplicate"
		@delete="onDelete"
		@reset="onReset"
	>
		<template v-if="!dataLoading">
			<ild-voice-price-form-create-mode-component
				v-if="selectedEntity && selectedEntity.fakeId"
				:modifiedEntityList="entityList"
				:active="isActiveStatus"
				:is-mid-cycle="selectedEntity?.midCycleRerateFlag"
				@updateIldPricePlan="updateIldPricePlan"
			/>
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
import { generateUniqueId } from '@/components/tmo/change-requests/PromiseIdsPoll';
import { IldVoiceDetails } from '@/models/IldVoiceDetails.model';
import { TimelineItem } from '@/models/TimelineItem.model';
import {
	PRICE_PLAN_STATUSES,
	PRICE_PLAN_TYPE,
	PRICE_PLAN_TYPE_MAPPING_TO_API,
} from '@/utils/mixins/enums/price/pricePlansEnum';
import { Component, Vue, Watch, Prop } from 'vue-property-decorator';
import { namespace } from 'vuex-class';
import IldVoicePriceFormCreateModeComponent from '../create/IldVoicePriceFormCreateModeComponent.vue';
import { WIZARD_ACTIONS } from '@/utils/mixins/enums/tmo/wizard-actions';
import { RepositoryFactory } from '@/utils/repository/RepositoryFactory';
import Formatters from '@/utils/Formatters';
import { EventBus } from '@/plugins/event-bus';
import moment from 'moment';
import store from '@/store/store';
import { TimelineChip } from '@/models/TimelineChip.model';
import { compareStrings } from '@/utils/helpers/compare.helper';
import cloneDeep from 'lodash-es/cloneDeep';
import isEmpty from 'lodash-es/isEmpty';
import { v4 as uuidv4 } from 'uuid';
import {
	transformToNormalizedRecord,
	mergeBriefObjectsArrayToObjectsArray,
} from '@/utils/helpers/transform.helper';
import EntityForm from '@/components/commons/EntityForm.vue';
import { TAB_RESTRICTION_KEYS } from '@/utils/mixins/enums/permissions/permissionKeysEnum';
import TmoLoader from '@/components/commons/tmo/TmoLoader.vue';
import EntityDialog from '@/components/commons/EntityDialog.vue';
import EntityDataTable from '@/components/commons/EntityDataTable.vue';
import TmoPriceTypeWrapper from '@/components/tmo/change-requests/wizard/price-plan/price-plan-wizard-steps/components/PriceTypeWrapper.vue';
import { SimpleObject } from '@/models/SimpleObject.model';

const pricing = namespace('pricing');
const changeRequest = namespace('changeRequest');
const pricePlan = namespace('pricePlans');

@Component({
	components: {
		EntityForm,
		EntityDialog,
		EntityDataTable,
		TmoPriceTypeWrapper,
		TmoLoader,
		IldVoicePriceFormCreateModeComponent,
	},
})
export default class IldVoicePriceFormModifyModeComponent extends Vue {
	public chipsItems: Array<TimelineChip> = [];
	public chipsLoading = false;
	public dataLoading = false;
	public originalFetchCountryData: Array<any> = [];
	public defaultCountries: Array<any> = [];
	public customDefaultCountries: Array<any> = [];
	public raTariffId: string | null = null;
	public productId: string | null = null;

	public TAB_RESTRICTION_ILD_VOICE: string = TAB_RESTRICTION_KEYS.ILD_VOICE;

	@pricing.Getter
	public getPricePlanSelectedItem!: any;

	@pricing.Getter
	public getPricePlanActiveItemId!: any;

	@pricing.Getter
	public getPricePlanId!: any;

	@pricePlan.Getter
	public getPenaltyFee!: string;

	@pricing.Getter
	public getDataItemById!: (pricingType: string, dataItemId: string) => any;

	@changeRequest.Getter
	public getChangeSetPayloadByActionAndId!: (pricePlanId: string, action: string) => any;

	@changeRequest.Getter
	public getPartnerBilling!: any;

	@pricing.Getter
	public getRatingAccountNum!: any;

	@pricing.Getter
	public getDataSelectedItemId!: any;

	@pricing.Getter
	public getRatingAccountTariffID!: any;

	@changeRequest.Getter
	public getChangeSetPayloadByAction!: any;

	@changeRequest.Getter
	public getCurrentPartner!: any;

	@Prop()
	public readonly isMidCycleRerates!: any;

	get selectedEntity(): any {
		return this.getPricePlanSelectedItem(PRICE_PLAN_TYPE.ILD_VOICE);
	}

	get isActiveStatus(): boolean {
		return this.selectedEntity?.status !== PRICE_PLAN_STATUSES.NEW;
	}

	get entityList(): Array<IldVoiceDetails> {
		const upsertCountries = this.upsertRoamingCountriesByType
			? [...this.upsertRoamingCountriesByType]
			: [];
		const originalFetchedData = this.fetchedRoamingDataByType
			? [...this.fetchedRoamingDataByType]
			: [];
		return mergeBriefObjectsArrayToObjectsArray(
			upsertCountries,
			originalFetchedData,
			'countryName'
		);
	}

	get upsertRoamingCountriesByType(): Array<IldVoiceDetails> {
		return !isEmpty(this.selectedEntity) ? this.selectedEntity['countries'] : [];
	}

	get fetchedRoamingDataByType(): Array<IldVoiceDetails> {
		return !isEmpty(this.selectedEntity) ? this.selectedEntity['originalFetchedData'] : [];
	}

	get currentRatePlan() {
		return this.getDataItemById(PRICE_PLAN_TYPE.ILD_VOICE, this.selectedId) ?? {};
	}

	get selectedId() {
		return this.getDataSelectedItemId(PRICE_PLAN_TYPE.ILD_VOICE);
	}

	get selectedChipStatus(): any {
		return this.chipsItems?.find((el) => el.id === this.selectedId)?.statuses?.[0]?.value;
	}
	get showDeleteAction(): boolean {
		return [PRICE_PLAN_STATUSES.NEW, PRICE_PLAN_STATUSES.FUTURE].includes(this.selectedChipStatus);
	}

	get computedModifiedIldVoicePricePlanRate() {
		return (
			this.getChangeSetPayloadByActionAndId(
				this.getPricePlanId,
				WIZARD_ACTIONS.UPSERT_PRICE_PLAN_ILD_VOICE_RATE
			) ?? {}
		);
	}
	get computedDeletedIldVoicePricePlanRate() {
		return (
			this.getChangeSetPayloadByActionAndId(
				this.getPricePlanId,
				WIZARD_ACTIONS.DELETE_PRICE_PLAN_ILD_VOICE_RATE
			) ?? {}
		);
	}
	get showActions(): boolean {
		return !this.chipsLoading && !this.dataLoading && this.selectedEntity?.fakeId;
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
				this.selectedChipStatus
			) &&
			!this.selectedEntity?.midCycleRerateFlag
		);
	}
	get ratePlanStatus() {
		return this.currentRatePlan?.status;
	}

	@Watch('selectedEntity')
	selectedEntityHandler(selectedEntity, previousEntity): void {
		if (!isEmpty(previousEntity) && previousEntity?.fakeId === selectedEntity?.fakeId) {
			return;
		}
		this.chipsItems = this.chipsItems.map((chip) => {
			if (chip.id === selectedEntity?.fakeId) {
				return {
					...chip,
					heading: selectedEntity.validFrom,
					statuses: [{ value: selectedEntity.status, text: selectedEntity.status }],
				};
			}

			return { ...chip };
		});

		this.updateIldVoice(selectedEntity);
	}

	created() {
		this.initPricePlanConfiguration();
	}

	beforeDestroy() {
		this.$store.dispatch('pricing/removePricePlanItemsData', PRICE_PLAN_TYPE.ILD_VOICE);
	}

	public async initPricePlanConfiguration(): Promise<void> {
		try {
			const [timelineList, changeSetRates] = await Promise.all([
				this.fetchPriceTimelines(),
				this.getPricePlanFromChangeSet(),
			]);

			this.setConfiguration(timelineList, changeSetRates);
		} catch (e) {
			EventBus.$emit('global-error', e);
		}
	}

	public async fetchPriceTimelines() {
		try {
			this.chipsLoading = true;
			const { data: priceRates } = await RepositoryFactory.get(
				'repoPricePlanList'
			).getCombinedTimeline(
				this.getCurrentPartner.id,
				this.getRatingAccountNum,
				this.getRatingAccountTariffID,
				PRICE_PLAN_TYPE_MAPPING_TO_API.ILD,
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

	public async getPricePlanFromChangeSet(): Promise<any> {
		const deleteDataPricePlan =
			cloneDeep(this.computedDeletedIldVoicePricePlanRate?.ildVoice) ?? [];
		const upsertRatesFromChangeSet =
			cloneDeep(this.computedModifiedIldVoicePricePlanRate?.ildVoice) ?? [];
		return [...upsertRatesFromChangeSet, ...deleteDataPricePlan];
	}

	async updateIldVoice(entity: any): Promise<void> {
		// if data already has been fetched => return
		if (entity && entity.isDataFetched) {
			return;
		}
		const rate =
			entity?.status === PRICE_PLAN_STATUSES.NEW
				? await this.fetchDefaultCountries()
				: await this.fetchIldDataFromPartner(entity);
		this.originalFetchCountryData = [...rate];
		const updatedEntity = {
			...entity,
			countries: entity?.countries ? entity.countries : [],
			originalFetchedData: [...rate],
			isDataFetched: true,
			action:
				entity?.status === PRICE_PLAN_STATUSES.NEW && this.chipsItems.length === 1
					? 'Add'
					: 'Modify',
			raTariffId: this.raTariffId ?? this.raTariffId,
			productId: this.productId ?? this.productId,
			validFrom: entity.validFrom,
		};
		this.dispatchUpdateItemData({
			...updatedEntity,
			fakeId: updatedEntity.fakeId,
		});
	}

	public setConfiguration(partnerRates: TimelineItem[], changeSetRates: any): void {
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

	public getPreparedTimeline(timeline: TimelineItem[]): any {
		// Need to add statuses, fakeId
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
				fakeId: uuidv4(),
				isDataFetched: false,
			};
		});
	}

	public async fetchIldDataFromPartner(entity): Promise<IldVoiceDetails[]> {
		try {
			this.dataLoading = true;
			const { data: countriesList } = await RepositoryFactory.get('repoIldVoice').getPricePlanRates(
				this.getRatingAccountNum,
				this.getRatingAccountTariffID,
				PRICE_PLAN_TYPE_MAPPING_TO_API.ILD_VOICE,
				entity.validFrom
			);
			if (countriesList && countriesList.length) {
				this.raTariffId = countriesList[0].raTariffId;
				this.productId = countriesList[0].productId;
				this.$store.dispatch('pricing/setILDTarrifId', countriesList[0].ratingAccountTariffId);
			}
			countriesList.sort((a, b) => {
				if (a.costBandName < b.costBandName) return -1;
				if (a.costBandName > b.costBandName) return 1;
				return 0;
			});
			this.customDefaultCountries = countriesList.filter((country) => {
				return country['costBandName'] === 'Canada' || country['costBandName'] === 'Mexico';
			});
			this.defaultCountries = countriesList.filter((country) => {
				return country['costBandName'] !== 'Canada' && country['costBandName'] !== 'Mexico';
			});
			const countries = this.customDefaultCountries.concat(this.defaultCountries);
			return countries.map((el) => {
				let onNetEventClassList: Array<SimpleObject> = [];
				if (
					el.onnetEventClassName &&
					el.onnetEventtypeClassId &&
					el.onnetEventClassName.length === el.onnetEventtypeClassId.length
				) {
					el.onnetEventClassName.forEach((name, index) => {
						onNetEventClassList.push({
							id: el.onnetEventtypeClassId[index],
							name: name,
						});
					});
				}
				let offNetEventClassList: Array<SimpleObject> = [];
				if (
					el.offnetEventClassName &&
					el.offnetEventtypeClassId &&
					el.offnetEventClassName.length === el.offnetEventtypeClassId.length
				) {
					el.offnetEventClassName.forEach((name, index) => {
						offNetEventClassList.push({
							id: el.offnetEventtypeClassId[index],
							name: name,
						});
					});
				}
				const costingRuleId = el?.costingRuleId ? el.costingRuleId.toString() : '';
				return {
					costBand: { id: el.costBandId, name: el.costBandName },
					startDate: el.startDtm,
					costingRuleName: { id: costingRuleId, name: el.costingRuleName },
					onnetEventClassName: onNetEventClassList,
					onnetIldTollCharge: el.onnetIldTollCharge,
					offnetEventClassName: offNetEventClassList,
					offnetIldTollCharge: el.offnetIldTollCharge,
					countryName: el.costBandName,
					fakeId: el.costBandName,
				};
			});
		} catch (e) {
			EventBus.$emit('global-error', e);
			return [];
		} finally {
			this.dataLoading = false;
		}
	}

	public async fetchDefaultCountries(): Promise<IldVoiceDetails[]> {
		try {
			this.dataLoading = true;
			const { data: countriesList } = await RepositoryFactory.get('repoIldVoiceCountries').getAll();
			this.customDefaultCountries = countriesList.filter((country) => {
				return country['name'] === 'Canada' || country['name'] === 'Mexico';
			});
			this.defaultCountries = countriesList.filter((country) => {
				return country['name'] !== 'Canada' && country['name'] !== 'Mexico';
			});
			const countries = this.customDefaultCountries.concat(this.defaultCountries);
			return countries.map((country) => {
				return {
					costBand: country,
					startDate: null,
					costingRuleName: null,
					onnetEventClassName: null,
					onnetIldTollCharge: null,
					offnetEventClassName: null,
					offnetIldTollCharge: null,
					countryName: country?.name,
					hideDeleteBtn: this.selectedEntity?.midCycleRerateFlag ?? false,
				};
			});
		} catch (e) {
			EventBus.$emit('global-error', e);
			return [];
		} finally {
			this.dataLoading = false;
		}
	}

	public onChipGroupChange(selectedId: string): void {
		this.dispatchAddSelectedItemId(selectedId);
	}

	public async onEntityCreated(entity): Promise<void> {
		try {
			const id = await generateUniqueId();

			const newChipsItem = {
				heading: moment(entity.validFrom).format(Formatters.DATE_FORMAT),
				id,
				statuses: [{ value: PRICE_PLAN_STATUSES.NEW, text: PRICE_PLAN_STATUSES.NEW }],
			};

			const newEntity = {
				...entity,
			};

			this.dispatchAddItemData(newEntity, id, PRICE_PLAN_STATUSES.NEW);
			this.dispatchAddSelectedItemId(id);

			this.setChipsItems([newChipsItem]);
		} catch (e) {
			EventBus.$emit('global-error', e);
		}
	}

	public setChipsItems(newItems: TimelineChip[]): void {
		this.chipsItems = [...this.chipsItems, ...newItems].sort((a, b) =>
			compareStrings(a.heading, b.heading)
		);
	}
	//add model for entity
	public async onDuplicate(entity): Promise<void> {
		const id = await generateUniqueId();

		const newChipsItem = {
			heading: entity.validFrom,
			id,
			statuses: [{ value: PRICE_PLAN_STATUSES.NEW, text: PRICE_PLAN_STATUSES.NEW }],
		};

		const selectedEntity = { ...cloneDeep(this.selectedEntity) };

		let originalCountriesData = [...cloneDeep(this.entityList)];
		originalCountriesData = originalCountriesData.map((el) => ({
			...el,
			startDate: el?.startDate ? moment(entity.validFrom).format(Formatters.DATE_FORMAT) : null,
			hideDeleteBtn: entity?.midCycleRerateFlag,
		}));

		let countryList = originalCountriesData.filter((el) => !isEmpty(el.startDate));
		if (this.selectedEntity.status === PRICE_PLAN_STATUSES.NEW) {
			countryList = selectedEntity?.countries
				.filter((el) => !isEmpty(el.startDate))
				.map((el) => ({
					...el,
					startDate: el?.startDate ? moment(entity.validFrom).format(Formatters.DATE_FORMAT) : null,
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
			const chipItems: any = this.chipsItems;
			const lastDate = chipItems?.findLast((chip) =>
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
			},
			id,
			PRICE_PLAN_STATUSES.NEW
		);
		this.dispatchAddSelectedItemId(id);
		this.onChipGroupChange(id);
		this.setChipsItems([newChipsItem]);
		this.checkValidTo(validTo, id, null);
	}

	public onDelete(): void {
		if (this.selectedEntity.status === PRICE_PLAN_STATUSES.NEW) {
			const oldChips = cloneDeep(this.chipsItems);
			this.chipsItems = oldChips.filter((chip) => chip.id !== this.selectedEntity.id);

			const deletedPayload = { type: PRICE_PLAN_TYPE.ILD_VOICE, id: this.selectedEntity.id };
			this.$store.dispatch('pricing/removeDataItemData', deletedPayload);

			const upsertPricePlan = this.getChangeSetPayloadByActionAndId(
				this.getPricePlanId,
				WIZARD_ACTIONS.UPSERT_PRICE_PLAN_ILD_VOICE_RATE
			);
			const changeRequestCountries = upsertPricePlan?.[PRICE_PLAN_TYPE.ILD_VOICE];
			const modifiedData =
				changeRequestCountries &&
				cloneDeep([...changeRequestCountries])?.filter(({ id }) => id !== this.selectedEntity.id);

			if (isEmpty(modifiedData)) {
				this.$store.dispatch('changeRequest/deleteChangeSetAction', {
					id: this.getPricePlanId,
					action: WIZARD_ACTIONS.UPSERT_PRICE_PLAN_ILD_VOICE_RATE,
				});
			} else {
				const payload = { id: this.getPricePlanId, [PRICE_PLAN_TYPE.ILD_VOICE]: modifiedData };
				this.$store.dispatch('changeRequest/updateChangeSetAction', {
					action: WIZARD_ACTIONS.UPSERT_PRICE_PLAN_ILD_VOICE_RATE,
					payload,
				});
			}

			this.dispatchAddSelectedItemId(this.getPricePlanActiveItemId(PRICE_PLAN_TYPE.ILD_VOICE));
			return;
		}
		const selectedItem = cloneDeep(this.currentRatePlan);
		const dateFlag = this.checkMidCycleRerates(selectedItem?.validFrom);
		let payload = {
			...selectedItem,
			id: selectedItem.fakeId,
			deleted: true,
			countries: selectedItem.originalFetchedData?.filter((el) => !isEmpty(el.startDate)),
			chipId: selectedItem.fakeId,
			status: PRICE_PLAN_STATUSES.PENDING_DELETE,
			dateFlag: dateFlag ? (selectedItem?.validTo ? 'B' : 'F') : null,
		};

		this.setChipItem(PRICE_PLAN_STATUSES.PENDING_DELETE);
		this.setDataIldPlan(payload);
		this.setValidto(payload, PRICE_PLAN_STATUSES.NEW);
		this.checkValidTo(payload.validTo, payload.id, payload.validFrom);
	}

	public setChipItem(status) {
		const { id, pricingCategory, fakeId } = cloneDeep(this.currentRatePlan);
		const statuses = [{ value: status, text: status }];
		this.chipsItems = this.chipsItems.map((el) =>
			el.id === id || el.id === fakeId ? { ...el, statuses } : el
		);
	}

	public checkMidCycleRerates(validFrom) {
		let billPeriodCloseDate = 1;
		if (
			this.getPartnerBilling?.billPeriodCloseDate &&
			this.getPartnerBilling?.billPeriodCloseDate < 28
		) {
			billPeriodCloseDate = this.getPartnerBilling?.billPeriodCloseDate + 1;
		}
		return billPeriodCloseDate != new Date(validFrom).getDate();
	}

	public onReset(): void {
		if (PRICE_PLAN_STATUSES.NEW === this.selectedEntity.status) {
			const storeData = { ...this.selectedEntity, chipId: this.selectedEntity.fakeId };
			const countryData = this.selectedEntity?.isDuplicate ? storeData.originalFetchedData : [];
			this.setDataIldPlan({
				...storeData,
				countries: countryData,
			});
			return;
		}
		const selectedItem = cloneDeep(this.currentRatePlan);
		this.setChipItem(PRICE_PLAN_STATUSES.FUTURE);
		const deletedIldVoice = this.computedDeletedIldVoicePricePlanRate?.ildVoice?.filter(
			({ validFrom }) => validFrom !== selectedItem.validFrom
		);

		this.setDataIldPlan({
			...selectedItem,
			chipId: selectedItem.fakeId,
			status: PRICE_PLAN_STATUSES.FUTURE,
		});

		if (isEmpty(deletedIldVoice)) {
			this.$store.dispatch('changeRequest/deleteChangeSetAction', {
				id: this.getPricePlanId,
				action: WIZARD_ACTIONS.DELETE_PRICE_PLAN_ILD_VOICE_RATE,
			});
		} else {
			const payload = { id: this.getPricePlanId, ildVoice: deletedIldVoice };
			this.$store.dispatch('changeRequest/updateChangeSetAction', {
				action: WIZARD_ACTIONS.DELETE_PRICE_PLAN_ILD_VOICE_RATE,
				payload,
			});
		}
		this.checkValidTo(selectedItem.validTo, selectedItem.id, selectedItem.validFrom, true);
	}

	public updateIldPricePlan(entity): void {
		const storeData = { ...this.selectedEntity, chipId: this.selectedEntity.fakeId };
		const { countries } = storeData;
		const isArrayOfCountries = Array.isArray(entity);

		if (isArrayOfCountries) {
			this.setDataIldPlan({
				...storeData,
				countries: [...entity],
			});
			return;
		}

		if (isEmpty(countries)) {
			this.setDataIldPlan({ ...storeData, countries: [entity] });
			return;
		}

		if (countries?.some((cnt) => cnt.costBand?.name === entity.costBand?.name)) {
			const countryList = countries.map((el) => {
				if (el.costBand?.name === entity.costBand?.name) {
					if (entity?.offnetIldTollCharge === null || entity?.offnetIldTollCharge === undefined) {
						el.offnetEventClassName = [];
						el.offnetEventClassValue = [];
					}
					if (entity?.onnetIldTollCharge === null || entity?.onnetIldTollCharge === undefined) {
						el.onnetEventClassName = [];
						el.onnetEventClassValue = [];
					}
					return { ...el, ...entity };
				} else return el;
			});
			this.setDataIldPlan({ ...storeData, countries: countryList });
			return;
		}
		this.setDataIldPlan({
			...storeData,
			countries: [...countries, entity],
		});
	}

	public setDataIldPlan(payload): void {
		payload.countries = payload?.countries?.filter((x) => x.costingRuleName);
		this.$store.dispatch('pricing/addDataItemData', {
			type: PRICE_PLAN_TYPE.ILD_VOICE,
			payload,
		});
	}

	//Add model for entity
	public dispatchAddItemData(entity, id: string, status: string): void {
		store.dispatch('pricing/addPricePlanItemData', {
			type: PRICE_PLAN_TYPE.ILD_VOICE,
			payload: {
				...entity,
				id,
				fakeId: id,
				status,
			},
		});
	}

	public dispatchAddSelectedItemId(id: string): void {
		store.dispatch('pricing/addPricePlanSelectedItemId', {
			type: PRICE_PLAN_TYPE.ILD_VOICE,
			id,
		});
	}

	public dispatchUpdateItemStatus(statusPayload: any): void {
		store.dispatch('pricing/updatePricePlanItemStatus', {
			type: PRICE_PLAN_TYPE.ILD_VOICE,
			payload: statusPayload,
		});
	}
	public dispatchUpdateItemData(item): void {
		store.dispatch('pricing/updatePricePlanItemData', {
			type: PRICE_PLAN_TYPE.ILD_VOICE,
			payload: item,
		});
	}
	public dispatchUpdateItemsData(items): void {
		store.dispatch('pricing/updatePricePlanItemsData', {
			type: PRICE_PLAN_TYPE.ILD_VOICE,
			payload: items,
		});
	}

	public getDateList(validFrom, isPendingDelete = false) {
		const dateList = this.chipsItems
			?.filter((el: any) =>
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

	public setValidto(payloadData, filterParameter) {
		const dateList = this.chipsItems
			.filter((el: any) => el.statuses[0].value !== filterParameter)
			?.flatMap((x) => x.heading);
		dateList.sort((a, b) => compareStrings(a, b));
		const index = dateList.indexOf(payloadData.validFrom);
		if (dateList[index + 1]) {
			payloadData = { ...payloadData, validTo: dateList[index + 1] };
			this.dispatchUpdateItemData({
				...payloadData,
				fakeId: payloadData.fakeId,
			});
		} else {
			payloadData = { ...payloadData, validTo: payloadData.validFrom };
			this.dispatchUpdateItemData({
				...payloadData,
				fakeId: payloadData.fakeId,
			});
		}
	}

	public checkValidTo(validTo, id, validFrom, isAction = false) {
		const data = this.chipsItems.filter(
			(chip: any) =>
				(chip.statuses[0].text === PRICE_PLAN_STATUSES.NEW ||
					chip.statuses[0].text === PRICE_PLAN_STATUSES.PENDING_DELETE) &&
				chip.id !== id
		);
		if (data.length) {
			data.map((item: any) => {
				let payloadData = this.getDataItemById(PRICE_PLAN_TYPE.ILD_VOICE, item.id) ?? {};
				if (
					payloadData?.midCycleRerateFlag &&
					(payloadData?.validTo === validFrom ||
						payloadData?.validTo === validTo ||
						payloadData?.validTo === payloadData.validFrom ||
						(isAction && payloadData?.midCycleRerateFlag))
				) {
					this.setValidto(payloadData, PRICE_PLAN_STATUSES.PENDING_DELETE);
				}
			});
		}
	}
}
</script>

<style scoped></style>
