<template>
	<div class="change-request-ir-price-modify-form-component">
		<entity-banner
			v-if="isRestrict"
			class="mb-2"
			:banner-text="$t('app.notification.INTL_WARNING_MESSAGE')"
			:icon="globalIcons.label.alert"
			:icon-color="'#FF5260'"
			:banner-color="'#FFEAE9'"
			banner-width="100%"
		/>
		<tmo-price-type-wrapper
			create-entity-dialog-configuration="formNewPricePlanRateAccessSuspend"
			:heading="getTitle"
			:items="chipsItems"
			:loading="chipsLoading"
			:selected-item-id="selectedEntity && selectedEntity?.fakeId"
			:show-duplicate-action="showDuplicateAction"
			:show-delete-action="showDeleteAction"
			:show-reset-action="showResetAction"
			:tab-restriction="tabRestriction"
			:isUsagetab="true"
			:is-mid-cycle-rerates="isMidCycleRerates"
			:disable-add-button="isRestrict"
			@entityCreated="onEntityCreated"
			@chipGroupChange="onChipGroupChange"
			@duplicate="onDuplicate"
			@delete="onDelete"
			@reset="onReset"
		>
			<template v-if="!dataLoading">
				<intl-roaming-price-form-create-mode-component
					v-if="selectedEntity"
					:intlEventType="intlEventType"
					:modifiedEntityList="entityList"
					:active="isActiveStatus"
					:is-mid-cycle="selectedEntity?.midCycleRerateFlag"
					:is-configure-irg-default="isConfigureIrgDefault"
					@updateIntlRoamingPP="updateIntlRoamingPP"
					@updateConfigureIrg="updateIrgIntl"
				>
				</intl-roaming-price-form-create-mode-component>
			</template>

			<template v-else>
				<tmo-loader :loading="dataLoading" />
			</template>
		</tmo-price-type-wrapper>
	</div>
</template>

<script lang="ts">
import { Component, Prop, Watch, Vue } from 'vue-property-decorator';
import EntityDialog from '@/components/commons/EntityDialog.vue';
import EntityForm from '@/components/commons/EntityForm.vue';
import EntityDataTable from '@/components/commons/EntityDataTable.vue';
import TmoPriceTypeWrapper from '@/components/tmo/change-requests/wizard/price-plan/price-plan-wizard-steps/components/PriceTypeWrapper.vue';
import IntlRoamingPriceFormCreateModeComponent from '@/components/tmo/change-requests/wizard/price-plan/price-plan-wizard-steps/pricing-subtubs/international-roaming/create/IntlRoamingPriceFormCreateModeComponent.vue';
import TmoLoader from '@/components/commons/tmo/TmoLoader.vue';
import { RepositoryFactory } from '@/utils/repository/RepositoryFactory';
import Formatters from '@/utils/Formatters';
import { cloneDeep, isEmpty } from 'lodash-es';
import moment from 'moment';
import { EventBus } from '@/plugins/event-bus';
import store from '@/store/store';
import { namespace } from 'vuex-class';
import { v4 as uuid } from 'uuid';
import { INTERNATIONAL_ROAMING_TYPE } from '@/utils/mixins/enums/tmo/intl-roaming-constants';
import {
	mergeBriefObjectsArrayToObjectsArray,
	transformToNormalizedRecord,
} from '@/utils/helpers/transform.helper';
import { InternationalRoamingTypeModel } from '@/models/InternationalRoamingTypeModel';
import { generateUniqueId } from '@/components/tmo/change-requests/PromiseIdsPoll';
import { compareStrings } from '@/utils/helpers/compare.helper';
import { PRICE_PLAN_STATUSES } from '@/utils/mixins/enums/price/pricePlansEnum';
import {
	getMappingEventAPIKey,
	getMappingEventCRModifyAction,
	getMappingEventCRDeleteAction,
	getMappingEventPayloadKey,
} from '@/components/tmo/change-requests/wizard/price-plan/price-plan-wizard-steps/pricing-subtubs/international-roaming/InternationalRoamingUtility';
import { TimelineItem } from '@/models/TimelineItem.model';
import EntityBanner from '@/components/commons/EntityBanner.vue';

const pricing = namespace('pricing');
const changeRequest = namespace('changeRequest');
const pricePlan = namespace('pricePlans');
const config = namespace('config');

@Component({
	components: {
		EntityForm,
		EntityDialog,
		EntityDataTable,
		IntlRoamingPriceFormCreateModeComponent,
		TmoPriceTypeWrapper,
		TmoLoader,
		EntityBanner,
	},
})
export default class IntlRoamingPriceFormModifyModeComponent extends Vue {
	public chipsItems: any = [];
	public chipsLoading = false;
	public dataLoading = false;
	public defaultCountries: Array<any> = [];
	public customDefaultCountries: Array<any> = [];
	public irgEnabled = null;
	public isData = false;
	public isVoice = false;
	public isSms = false;

	@Prop() intlEventType!: string;
	@Prop({ default: false }) readonly isMidCycleRerates!: boolean;
	@Prop() public readonly tabRestriction!: string;

	@pricing.Getter
	public getPricePlanSelectedItem!: any;
	@pricing.Getter
	public getPricePlanActiveItemId!: any;
	@pricing.Getter
	public getDataItems!: any;
	@pricing.Getter
	public getPricePlanId!: any;
	@pricing.Getter
	public getRatingAccountNum!: any;
	@pricing.Getter
	public getRatingAccountTariffID!: any;
	@pricing.Getter
	public getDataItemById!: (pricingType: string, dataItemId: string) => any;

	@pricePlan.Getter
	public getPenaltyFee!: string;

	@changeRequest.Getter
	public getChangeSetPayloadByActionAndId!: any;
	@changeRequest.Getter
	public getChangeSetPayloadByAction!: any;
	@changeRequest.Getter
	public getCurrentPartner!: any;
	@changeRequest.Getter
	public getPartnerBilling!: any;

	@config.Getter
	public getSystemInfo!: any;

	get selectedEntity(): any {
		return this.getPricePlanSelectedItem(getMappingEventPayloadKey(this.intlEventType));
	}
	get entityList(): Array<InternationalRoamingTypeModel> {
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
	get upsertRoamingCountriesByType(): Array<InternationalRoamingTypeModel> {
		return !isEmpty(this.selectedEntity) ? this.selectedEntity['countries'] : [];
	}

	get fetchedRoamingDataByType(): Array<InternationalRoamingTypeModel> {
		return !isEmpty(this.selectedEntity) ? this.selectedEntity['originalFetchedData'] : [];
	}

	get showActions(): boolean {
		return !this.chipsLoading && !this.dataLoading && this.selectedEntity?.fakeId;
	}
	get showDuplicateAction(): boolean {
		return (
			this.showActions &&
			![PRICE_PLAN_STATUSES.DELETED, PRICE_PLAN_STATUSES.PENDING_DELETE].includes(
				this.selectedEntity?.status
			) &&
			!this.isRestrict
		);
	}
	get showDeleteAction(): boolean {
		return (
			this.showActions &&
			[PRICE_PLAN_STATUSES.NEW, PRICE_PLAN_STATUSES.FUTURE].includes(this.selectedEntity?.status)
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
	get getTitle(): any {
		switch (this.intlEventType) {
			case INTERNATIONAL_ROAMING_TYPE.VOICE:
				return this.$t('app.pricing.tmo.INTL_VOICE');
			case INTERNATIONAL_ROAMING_TYPE.DATA:
				return this.$t('app.pricing.tmo.INTL_DATA');
			case INTERNATIONAL_ROAMING_TYPE.SMS:
				return this.$t('app.pricing.tmo.INTL_SMS');
			default:
				return '';
		}
	}
	get isActiveStatus(): boolean {
		return this.selectedEntity?.status !== PRICE_PLAN_STATUSES.NEW;
	}

	get isConfigureIrgDefault(): boolean {
		return this.selectedEntity?.hasOwnProperty('configureIrgDefault')
			? this.selectedEntity.configureIrgDefault
			: this.selectedEntity?.originalFetchedData?.some((country) => country?.irgEnabled) ?? false;
	}
	get isUpdatedDataChips(): any {
		return Object.values(this.getDataItems(getMappingEventPayloadKey(this.intlEventType)));
	}

	get isTariffConfigEnable() {
		return this.getSystemInfo?.toggleInfo?.toggleConfig?.find(
			(el) => el?.key === 'tariff.config.enabled'
		)?.value;
	}

	get tariffConfigList() {
		return this.getSystemInfo?.toggleInfo?.tariffConfig ?? [];
	}

	get isRestrict() {
		return (
			(this.intlEventType === INTERNATIONAL_ROAMING_TYPE.DATA && this.isData) ||
			(this.intlEventType === INTERNATIONAL_ROAMING_TYPE.VOICE && this.isVoice) ||
			(this.intlEventType === INTERNATIONAL_ROAMING_TYPE.SMS && this.isSms)
		);
	}

	@Watch('isUpdatedDataChips')
	selectedUpdateHandler(chipsData): void {
		if (chipsData && chipsData?.length !== this.chipsItems?.length) {
			chipsData?.forEach((chip) => {
				if (
					!this.chipsItems.find(
						(el) =>
							moment(el.heading).format(Formatters.DATE_FORMAT) ===
							moment(chip.validFrom).format(Formatters.DATE_FORMAT)
					)
				) {
					this.setChipsItems([
						{
							...chip,
							heading: chip.validFrom,
							statuses: [{ value: chip.status, text: chip.status }],
						},
					]);
				}
			});
		}
	}

	@Watch('selectedEntity')
	selectedEntityHandler(selectedEntity, previousEntity): void {
		if (!isEmpty(previousEntity) && previousEntity?.fakeId == selectedEntity?.fakeId) {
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

		this.updateRateData(selectedEntity);
	}

	created() {
		this.initPricePlanConfiguration();
	}

	beforeDestroy() {
		this.$store.dispatch(
			'pricing/removePricePlanItemsData',
			getMappingEventPayloadKey(this.intlEventType)
		);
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

	public async updateIrgIntl(configureIrgDefault: boolean): Promise<void> {
		const types = ['VOICE', 'SMS', 'DATA'];
		types.forEach(async (el) => {
			if (el === this.intlEventType) {
				const storeData = { ...this.selectedEntity, chipId: this.selectedEntity.fakeId };
				this.setDataRatePlan({
					...storeData,
					configureIrgDefault: configureIrgDefault,
				});
			} else {
				const chipData: any = Object.values(this.getDataItems(getMappingEventPayloadKey(el)))?.find(
					(chip) =>
						moment(chip?.validFrom).format(Formatters.DATE_FORMAT) ===
						moment(this.selectedEntity.validFrom).format(Formatters.DATE_FORMAT)
				);

				if (isEmpty(chipData)) {
					const id = await generateUniqueId();
					this.dispatchAddItemData(
						{
							chipId: id,
							validFrom: this.selectedEntity.validFrom,
							configureIrgDefault: configureIrgDefault,
						},
						id,
						PRICE_PLAN_STATUSES.NEW,
						el
					);
					this.dispatchAddSelectedItemId(id, el);
				} else {
					this.setDataRatePlan(
						{
							...chipData,
							chipId: chipData.fakeId,
							configureIrgDefault: configureIrgDefault,
						},
						el
					);
				}
			}
		});
	}

	public async updateRateData(entity): Promise<any> {
		if (entity?.isDataFetched) {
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

			const { data: countriesList } = await RepositoryFactory.get(
				'repoPricePlanList'
			).getInternationalPricePlanRates(
				this.getRatingAccountNum,
				this.getRatingAccountTariffID,
				getMappingEventAPIKey(this.intlEventType),
				entity.validFrom
			);

			const tariffId = `${countriesList?.[0]?.ratingTariffId}|${countriesList?.[0]?.ratingAccountTariffId}`;
			if (this.isTariffConfigEnable && this.tariffConfigList?.includes(tariffId)) {
				this.isData = this.isData || this.intlEventType === INTERNATIONAL_ROAMING_TYPE.DATA;
				this.isVoice = this.isVoice || this.intlEventType === INTERNATIONAL_ROAMING_TYPE.VOICE;
				this.isSms = this.isSms || this.intlEventType === INTERNATIONAL_ROAMING_TYPE.SMS;
			}
			countriesList.sort((a, b) => {
				if (a.countryName < b.countryName) return -1;
				if (a.countryName > b.countryName) return 1;
				return 0;
			});
			this.customDefaultCountries = countriesList.filter((country) => {
				return country['countryName'] === 'Mexico';
			});
			this.customDefaultCountries = countriesList
				.filter((country) => {
					return country['countryName'] === 'Canada';
				})
				.concat(this.customDefaultCountries);
			this.defaultCountries = countriesList.filter((country) => {
				return country['countryName'] !== 'Canada' && country['countryName'] !== 'Mexico';
			});
			const countries = this.customDefaultCountries.concat(this.defaultCountries);
			return countries.map((el) => {
				return {
					countryName: el.countryName,
					startDtm: el.startDtm,
					charge: el.charge,
					chargeUOM: { id: el.uom, name: el.uom },
					costingRule: el.costingRule,
					irgEnabled: el?.irgEnabled,
				};
			});
		} catch (e) {
			EventBus.$emit('global-error', e);
		} finally {
			this.dataLoading = false;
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

	public async initPricePlanConfiguration(): Promise<void> {
		try {
			const [timelineList, changeSetRates] = await Promise.all([
				this.fetchTimeline(),
				this.getPricePlanFromChangeSet(),
			]);

			this.setConfiguration(timelineList, changeSetRates);
		} catch (e) {
			EventBus.$emit('global-error', e);
		}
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
				statuses: [{ value: rate?.status, text: rate?.status }],
			};
		});

		this.setChipsItems(chips);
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

	public async fetchTimeline(): Promise<TimelineItem[]> {
		try {
			this.chipsLoading = true;

			const { data: timelineData } = await RepositoryFactory.get(
				'repoPricePlanList'
			).getPricePlanTimeline(
				this.getCurrentPartner.id,
				this.getRatingAccountNum,
				this.getRatingAccountTariffID,
				getMappingEventAPIKey(this.intlEventType),
				false,
				this.getPenaltyFee
			);
			await this.checkIrgEnabled(timelineData?.timelineList?.[0]?.validFrom);

			return timelineData.timelineList;
		} catch (e) {
			EventBus.$emit('global-error', e);
			return [];
		} finally {
			this.chipsLoading = false;
		}
	}

	public async getPricePlanFromChangeSet(): Promise<any> {
		const upsertPricePlan = this.getChangeSetPayloadByActionAndId(
			this.getPricePlanId,
			getMappingEventCRModifyAction(this.intlEventType)
		);
		const deletePricePlan = this.getChangeSetPayloadByActionAndId(
			this.getPricePlanId,
			getMappingEventCRDeleteAction(this.intlEventType)
		);
		const payloadKey = getMappingEventPayloadKey(this.intlEventType);
		const upsertRatesFromChangeSet = cloneDeep(upsertPricePlan?.[payloadKey]) ?? [];
		const deleteRatesFromChangeSet = cloneDeep(deletePricePlan?.[payloadKey]) ?? [];

		return [...upsertRatesFromChangeSet, ...deleteRatesFromChangeSet];
	}

	public onChipGroupChange(selectedId: string): void {
		this.dispatchAddSelectedItemId(selectedId);
	}

	public setChipsItems(newItems): void {
		this.chipsItems = [...this.chipsItems, ...newItems].sort((a, b) =>
			compareStrings(a.heading, b.heading)
		);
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
		selectedEntity.configureIrgDefault = this.irgEnabled;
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
		this.dispatchAddSelectedItemId(id);
		this.onChipGroupChange(id);

		this.setChipsItems([newChipsItem]);
		this.checkValidTo(validTo, id, null);
	}

	public onDelete(): void {
		if (this.selectedEntity.status === PRICE_PLAN_STATUSES.NEW) {
			const payloadKey = getMappingEventPayloadKey(this.intlEventType);
			const action = getMappingEventCRModifyAction(this.intlEventType);

			const oldChips = cloneDeep(this.chipsItems);
			this.chipsItems = oldChips.filter((chip) => chip.id !== this.selectedEntity.id);

			const deletedPayload = { type: payloadKey, id: this.selectedEntity.id };
			this.$store.dispatch('pricing/removeDataItemData', deletedPayload);

			const upsertPricePlan = this.getChangeSetPayloadByActionAndId(this.getPricePlanId, action);
			const changeRequestCountries = upsertPricePlan?.[payloadKey];
			let modifiedData;
			if (changeRequestCountries)
				modifiedData = cloneDeep([...changeRequestCountries])?.filter(
					({ id }) => id !== this.selectedEntity.id
				);

			if (isEmpty(modifiedData)) {
				this.$store.dispatch('changeRequest/deleteChangeSetAction', {
					id: this.getPricePlanId,
					action: action,
				});
			} else {
				const payload = { id: this.getPricePlanId, [payloadKey]: modifiedData };
				this.$store.dispatch('changeRequest/updateChangeSetAction', {
					action: action,
					payload,
				});
			}
			this.dispatchAddSelectedItemId(this.getPricePlanActiveItemId(payloadKey));
			this.checkTimelineList();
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
		this.chipsItems.map((chip) => {
			if (chip.id === this.selectedEntity.fakeId)
				chip.statuses = [
					{ value: PRICE_PLAN_STATUSES.PENDING_DELETE, text: PRICE_PLAN_STATUSES.PENDING_DELETE },
				];
		});
		this.setDataRatePlan(payload);
		this.checkValidTo(payload.validTo, payload.id, payload.validFrom);
	}
	public checkTimelineList(): void {
		if (this.chipsItems.length === 1) {
			let payloadData =
				this.getDataItemById(
					getMappingEventPayloadKey(this.intlEventType),
					this.chipsItems[0]?.id
				) ?? {};
			this.dispatchUpdateItemData({
				...payloadData,
				fakeId: payloadData.fakeId,
				validTo: null,
				midCycleRerateFlag: false,
			});
		}
	}

	public onReset(): void {
		if (PRICE_PLAN_STATUSES.NEW === this.selectedEntity?.status) {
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
				this.getPricePlanId,
				getMappingEventCRDeleteAction(this.intlEventType)
			);
			const deletedData = deletePricePlan?.data?.filter(
				({ validFrom }) => validFrom !== this.selectedEntity.validFrom
			);
			if (isEmpty(deletedData)) {
				this.$store.dispatch('changeRequest/deleteChangeSetAction', {
					id: this.getPricePlanId,
					action: getMappingEventCRDeleteAction(this.intlEventType),
				});
			} else {
				const payload = { id: this.getPricePlanId, data: deletedData };
				this.$store.dispatch('changeRequest/updateChangeSetAction', {
					action: getMappingEventCRDeleteAction(this.intlEventType),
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

	public updateIntlRoamingPP(entity: any): void {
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

	public setDataRatePlan(payload, type: null | string = null): void {
		const typeUpdate = type ?? this.intlEventType;
		payload.countries = payload?.countries?.filter((x) => x.costingRule);
		this.$store.dispatch('pricing/addDataItemData', {
			type: getMappingEventPayloadKey(typeUpdate),
			payload,
		});
	}

	public dispatchUpdateItemsData(items): void {
		store.dispatch('pricing/updatePricePlanItemsData', {
			type: getMappingEventPayloadKey(this.intlEventType),
			payload: items,
		});
	}

	public dispatchAddSelectedItemId(id, type: string | null = null): void {
		const typeEvent = type ?? this.intlEventType;
		store.dispatch('pricing/addPricePlanSelectedItemId', {
			type: getMappingEventPayloadKey(typeEvent),
			id,
		});
	}

	public dispatchUpdateItemData(item): void {
		store.dispatch('pricing/updatePricePlanItemData', {
			type: getMappingEventPayloadKey(this.intlEventType),
			payload: item,
		});
	}

	public dispatchAddItemData(entity, id, status, type: null | string = null): void {
		const typePayload = type ?? this.intlEventType;
		store.dispatch('pricing/addPricePlanItemData', {
			type: getMappingEventPayloadKey(typePayload),
			payload: {
				...entity,
				id,
				fakeId: id,
				status,
			},
		});
	}

	getDateList(validFrom) {
		const dateList = this.chipsItems
			?.filter((el) => el.statuses[0].value !== PRICE_PLAN_STATUSES.PENDING_DELETE)
			.flatMap((x) => x.heading);
		if (!dateList.includes(validFrom)) {
			dateList.push(validFrom);
		}
		dateList.sort((a, b) => compareStrings(a, b));
		return dateList;
	}

	checkValidTo(validTo, id, validFrom) {
		const data = this.chipsItems.filter(
			(chip) => chip.statuses[0].text === PRICE_PLAN_STATUSES.NEW && chip.id !== id
		);
		if (data.length) {
			data.map((item) => {
				let payloadData =
					this.getDataItemById(getMappingEventPayloadKey(this.intlEventType), item.id) ?? {};
				if (
					payloadData?.midCycleRerateFlag &&
					(payloadData?.validTo === validFrom ||
						payloadData?.validTo === validTo ||
						payloadData?.validTo === payloadData.validFrom)
				) {
					const dateList = this.chipsItems
						.filter((el) => el.statuses[0].value !== PRICE_PLAN_STATUSES.PENDING_DELETE)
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

	async checkIrgEnabled(validFrom) {
		if (validFrom) {
			const { data: countriesList } = await RepositoryFactory.get(
				'repoPricePlanList'
			).getInternationalPricePlanRates(
				this.getRatingAccountNum,
				this.getRatingAccountTariffID,
				getMappingEventAPIKey(this.intlEventType),
				validFrom
			);
			this.irgEnabled = countriesList.some((country) => country?.irgEnabled);
		}
	}
}
</script>
