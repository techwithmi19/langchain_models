<template>
	<tmo-price-type-wrapper
		:items="chipsItems"
		:loading="chipsLoading"
		:selected-item-id="selected && selected.id"
		:disable-add-button="true"
		@chipGroupChange="onChipGroupChange"
	>
		<template v-if="!hasLoading">
			<template v-if="selectedEntityList">
				<change-request-mpg-qualifying-revenue
					:step="step"
					:modifyData="selectedEntity"
					@updateModify="handleModifyUpdate"
					@nextStepValidationChange="setValidateNext"
				></change-request-mpg-qualifying-revenue>
			</template>

			<div v-else class="pa-3 text-center blue-grey--text text--darken-1">
				{{ $t('app.label.NO_DATA') }}
			</div>
		</template>

		<template v-else>
			<tmo-loader :loading="hasLoading" />
		</template>
	</tmo-price-type-wrapper>
</template>

<script lang="ts">
import { Component, Vue, Prop, Watch } from 'vue-property-decorator';
import TmoPriceTypeWrapper from '@/components/tmo/change-requests/wizard/price-plan/price-plan-wizard-steps/components/PriceTypeWrapper.vue';
import TmoLoader from '@/components/commons/tmo/TmoLoader.vue';
import { RepositoryFactory } from '@/utils/repository/RepositoryFactory';
import { EventBus } from '@/plugins/event-bus';
import { Action, namespace } from 'vuex-class';
import { PRICE_PLAN_STATUSES, PRICE_PLAN_TYPE } from '@/utils/mixins/enums/price/pricePlansEnum';
import { WIZARD_ACTIONS } from '@/utils/mixins/enums/tmo/wizard-actions';
import { cloneDeep, isEmpty } from 'lodash-es';
import {
	mergeBriefObjectsArrayToObjectsArray,
	transformToNormalizedRecord,
} from '@/utils/helpers/transform.helper';
import moment from 'moment';
import { v4 as uuid } from 'uuid';
import Formatters from '@/utils/Formatters';
import { compareStrings } from '@/utils/helpers/compare.helper';
import { ChipModel } from '@/components/tmo/prices/price-plans/price-configuration/models/chipModel';
import { TimelineItem } from '@/models/TimelineItem.model';
import { TimelineAction } from '@/models/TimelineAction.model';
import { MpgQrList, MpgQrRow } from '@/models/MpgQrModels.model';

const loadingState = namespace('loadingState');
const pricePlan = namespace('pricePlans');
const changeRequest = namespace('changeRequest');
const mpg = namespace('mpg');

@Component({
	components: {
		TmoPriceTypeWrapper,
		TmoLoader,
		ChangeRequestMpgQualifyingRevenue: () =>
			import(
				'@/components/tmo/change-requests/wizard/change-request-mpg/ChangeRequestMpgQualifyingRevenue.vue'
			),
	},
})
export default class MpgQualifyingRevenueModifyComponent extends Vue {
	@Prop({ type: Number })
	public readonly step!: number;

	@Prop({ type: Object })
	public readonly handleTimeline!: TimelineAction;

	@loadingState.Getter
	public hasLoading!: boolean;

	@pricePlan.Getter
	public getPricePlanSelectedItem!: (param: string) => TimelineItem;

	@pricePlan.Getter
	public getPricePlanItems!: (type: string) => any;

	@changeRequest.Getter
	public getActionsByName!: any;

	@changeRequest.Getter
	public getChangeSetPayloadByActionAndId!: (id: string, action: string) => any;

	@mpg.Getter
	public getMPGId!: string;

	public chipsLoading = true;
	public chipsItems: Array<ChipModel> = [];
	public selectedEntityList: MpgQrRow[] = [];
	public selectedEntity: TimelineItem | null = null;
	public selected: TimelineItem = {};

	@Watch('selected')
	async selectedEntityChanged(selectedEntity: TimelineItem) {
		this.selectedEntityList = [];
		this.dispatchAddMpgSelectedItemId(selectedEntity?.id);
		if (
			selectedEntity.heading &&
			(selectedEntity.statuses[0].value !== PRICE_PLAN_STATUSES.NEW ||
				selectedEntity.isDuplicateAndUnloaded)
		) {
			await this.getMpgQrDataPeriod(
				this.getMPGId,
				selectedEntity.heading,
				selectedEntity.statuses[0].value === PRICE_PLAN_STATUSES.NEW
			);
			this.dispatchUpdateMpgItemData({
				isDuplicateAndUnloaded: false,
				fakeId: selectedEntity?.id,
			});
		}
		this.selectedEntity = cloneDeep(this.computedSelectedEntity);
	}

	@Watch('handleTimeline')
	timelineChanged(data: TimelineAction) {
		const oldChips = cloneDeep(this.chipsItems);
		if (data.action === 'Delete') {
			this.chipsItems = oldChips.filter((chip) => chip.id !== data.id);
		}
		if (data.action === 'Create') {
			this.chipsItems = [...this.chipsItems, ...data.newChipsItem];
		}
		if (data.action === 'Update') {
			this.chipsItems = oldChips.map((chip) => {
				if (chip.heading === data.updateChip.validFrom) {
					return {
						...chip,
						statuses: [{ value: data.updateChip.status, text: data.updateChip.status }],
					};
				}
				return chip;
			});
		}
	}

	@Watch('step')
	onStepChanged(nextStep: number) {
		if (nextStep === 3) {
			const newChips = this.chipsItems.filter(
				(chips) => chips.statuses.filter((status) => status.text === PRICE_PLAN_STATUSES.NEW).length
			);
			if (newChips.length) {
				this.$nextTick(() => {
					this.onChipGroupChange(newChips[newChips.length - 1]?.id);
				});
			}
		}
	}

	get computedSelectedEntity() {
		if (this.selectedEntityList.length) {
			return {
				...this.getPricePlanSelectedItem(PRICE_PLAN_TYPE.MPG_QR),
				entities: this.selectedEntityList,
			};
		}
		return { ...this.getPricePlanSelectedItem(PRICE_PLAN_TYPE.MPG_QR) };
	}

	async mounted() {
		await this.fetchTimeline();
	}

	async fetchTimeline() {
		try {
			await this.$store.dispatch('loadingState/addLoading');
			const [partnerRates, changeSetRates] = await Promise.all([
				this.fetchDataPriceTimelines(),
				this.getMpgFromChangeSet(),
			]);

			this.setConfiguration(partnerRates, changeSetRates);
		} catch (error) {
			EventBus.$emit('global-error', error);
		}
	}

	async fetchDataPriceTimelines() {
		try {
			this.chipsLoading = true;
			await this.$store.dispatch('loadingState/addLoading');
			const { data: entity } = await RepositoryFactory.get('repoMpgList').getMpgQrTimeline(
				this.getMPGId
			);
			return entity?.timelineList;
		} catch (error) {
			EventBus.$emit('global-error', error);
		} finally {
			this.chipsLoading = false;
		}
	}

	getMpgFromChangeSet() {
		const upsertMpgRates = this.getChangeSetPayloadByActionAndId(
			this.getMPGId,
			WIZARD_ACTIONS.UPSERT_MPG
		);

		const deletedMpgRates = this.getActionsByName(WIZARD_ACTIONS.DELETE_MPG)?.filter(
			(el) => el.mpgId === this.getMPGId
		);
		const deletedRatesFromChangeSet =
			deletedMpgRates?.map((rate) => {
				const id = rate.rateId ?? uuid();
				return {
					fakeId: id,
					id,
					status: PRICE_PLAN_STATUSES.PENDING_DELETE,
					validFrom: rate.validFrom,
				};
			}) ?? [];

		const upsertRatesFromChangeSet = cloneDeep(upsertMpgRates?.qrList) ?? [];

		return [...upsertRatesFromChangeSet, ...deletedRatesFromChangeSet];
	}

	getStatuses(validFrom: string, validTo: string) {
		const today = moment().format(Formatters.DATE_FORMAT);
		const currentValidFromMomentDate = moment(validFrom).format(Formatters.DATE_FORMAT);
		const isValidFromBeforeOrEqualToday = moment(currentValidFromMomentDate).isSameOrBefore(today);
		const isValidToBeforeOrEqualToday = validTo && moment(validTo).isSameOrBefore(today);

		let status;

		if (isValidFromBeforeOrEqualToday && isValidToBeforeOrEqualToday) {
			status = PRICE_PLAN_STATUSES.EXPIRED;
		} else if (!isValidFromBeforeOrEqualToday) {
			status = PRICE_PLAN_STATUSES.FUTURE;
		} else {
			status = PRICE_PLAN_STATUSES.ACTIVE;
		}
		return status;
	}

	async getMpgQrDataPeriod(id: string, date: string | undefined, overwriteDate: boolean) {
		try {
			await this.$store.dispatch('loadingState/addLoading');
			const { data } = await RepositoryFactory.get('repoMpgList').getMpgQrListByDate(id, date);
			const { data: invoiceTypes } = await RepositoryFactory.get(
				'repoMpgDictionaries'
			).getInvoiceTypes('invoice-types');
			this.selectedEntityList = data.map((row, index) => {
				const types: any = invoiceTypes?.find((x) => x.id === row.qr.name?.split('-')[0].trim());
				row.invoiceType = {
					id: types?.id ?? '',
					name: `${types?.id ?? ''} - ${types?.name ?? ''}`,
				};
				if (overwriteDate) {
					return { ...row, deleted: false, id: index, startDate: date };
				}
				return { ...row, deleted: false, id: index };
			});
		} catch (error) {
			EventBus.$emit('global-error', error);
		} finally {
			await this.$store.dispatch('loadingState/deleteLoading');
		}
	}

	handleModifyUpdate(data) {
		this.dispatchUpdateMpgItemData({
			...data,
			fakeId: this.selectedEntity?.fakeId,
		});
	}

	onChipGroupChange(selectedId: string) {
		this.selected = this.chipsItems.find((el) => el.id === selectedId) ?? {};
	}

	setValidateNext(valid: boolean) {
		EventBus.$emit('nextStepValidationChange', valid);
	}

	getPreparedTimeline(timeline: TimelineItem[]) {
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

			let status: string;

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
				isDataFetched: false,
			};
		});
	}

	setConfiguration(partnerRates, changeSetRates) {
		const preparedTimeline = partnerRates ? this.getPreparedTimeline(partnerRates) : [];
		const changeSetRatesWithStatuses = changeSetRates.map((rate) => {
			return rate.status ? rate : { ...rate, status: PRICE_PLAN_STATUSES.NEW };
		});
		const filterPartnerTimeline = preparedTimeline.filter((el) =>
			isEmpty(
				changeSetRatesWithStatuses.find(
					(changeSet) =>
						moment(changeSet.validFrom).format(Formatters.DATE_FORMAT) ===
							moment(el.validFrom).format(Formatters.DATE_FORMAT) && changeSet.status === el.status
				)
			)
		);
		const allRates = mergeBriefObjectsArrayToObjectsArray(
			changeSetRatesWithStatuses,
			filterPartnerTimeline,
			'validFrom'
		);

		const activeRateId =
			allRates.filter((rate) => rate.status === PRICE_PLAN_STATUSES.ACTIVE)[0]?.fakeId ??
			allRates[0]?.fakeId;

		this.dispatchUpdateMpgItemsData(transformToNormalizedRecord(allRates, 'fakeId'));
		this.dispatchAddMpgSelectedItemId(activeRateId);

		const chips: ChipModel[] = allRates.map((rate) => {
			return {
				id: rate.fakeId,
				heading: rate.validFrom,
				statuses: [{ value: rate.status, text: rate.status }],
			};
		});
		this.setChipsItems(chips);
	}

	setChipsItems(newItems: ChipModel[]) {
		this.chipsItems = [...this.chipsItems, ...newItems];
		this.$emit('chipItems', this.chipsItems);
		const newStatusIndex = this.chipsItems.findIndex(
			(chip) => chip.statuses[0].text === PRICE_PLAN_STATUSES.NEW
		);
		const activeStatusIndex = this.chipsItems.findIndex(
			(chip) => chip.statuses[0].text === PRICE_PLAN_STATUSES.ACTIVE
		);
		const index =
			newStatusIndex !== -1 ? newStatusIndex : activeStatusIndex !== -1 ? activeStatusIndex : 0;
		this.selected = this.chipsItems[index];
	}

	dispatchUpdateMpgItemData(item) {
		this.$store.dispatch('pricePlans/updatePricePlanItemData', {
			type: PRICE_PLAN_TYPE.MPG_QR,
			payload: item,
		});

		const idx = this.chipsItems.findIndex((chip) => chip.id === item.fakeId);
		if (idx !== -1) {
			this.chipsItems[idx] = { ...this.chipsItems[idx], ...item };
		}
	}

	dispatchUpdateMpgItemsData(items) {
		this.$store.dispatch('pricePlans/updatePricePlanItemsData', {
			type: PRICE_PLAN_TYPE.MPG_QR,
			payload: items,
		});
	}

	dispatchAddMpgItemData(entity, id, status) {
		this.$store.dispatch('pricing/addPricePlanItemData', {
			type: PRICE_PLAN_TYPE.MPG_QR,
			payload: {
				...entity,
				id,
				fakeId: id,
				status,
			},
		});
	}

	dispatchUpdateMpgItemStatus(statusPayload) {
		this.$store.dispatch('pricing/updatePricePlanItemStatus', {
			type: PRICE_PLAN_TYPE.MPG_QR,
			payload: statusPayload,
		});
	}

	dispatchAddMpgSelectedItemId(id: string | undefined) {
		this.$store.dispatch('pricePlans/addPricePlanSelectedItemId', {
			type: PRICE_PLAN_TYPE.MPG_QR,
			id,
		});
	}
}
</script>

<style scoped></style>
