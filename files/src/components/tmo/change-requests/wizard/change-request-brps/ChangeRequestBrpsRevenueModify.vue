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
				<change-request-brps-revenue
					:step="step"
					:modifyData="selectedEntity"
					@updateModify="handleModifyUpdate"
					@nextStepValidationChange="setValidateNext"
				></change-request-brps-revenue>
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
import { Component, Prop, Vue, Watch } from 'vue-property-decorator';
import TmoPriceTypeWrapper from '@/components/tmo/change-requests/wizard/price-plan/price-plan-wizard-steps/components/PriceTypeWrapper.vue';
import TmoLoader from '@/components/commons/tmo/TmoLoader.vue';
import { ChipModel } from '@/components/tmo/prices/price-plans/price-configuration/models/chipModel';
import { TimelineItem } from '@/models/TimelineItem.model';
import { namespace } from 'vuex-class';
import { BrpsRevenueRow } from '@/models/BrpsRevenueModels.model';
import { PRICE_PLAN_STATUSES, PRICE_PLAN_TYPE } from '@/utils/mixins/enums/price/pricePlansEnum';
import { EventBus } from '@/plugins/event-bus';
import { RepositoryFactory } from '@/utils/repository/RepositoryFactory';
import { WIZARD_ACTIONS } from '@/utils/mixins/enums/tmo/wizard-actions';
import { cloneDeep, isEmpty } from 'lodash-es';
import moment from 'moment/moment';
import Formatters from '@/utils/Formatters';
import {
	mergeBriefObjectsArrayToObjectsArray,
	transformToNormalizedRecord,
} from '@/utils/helpers/transform.helper';
import { compareStrings } from '@/utils/helpers/compare.helper';
import { v4 as uuid } from 'uuid';
import { TimelineAction } from '@/models/TimelineAction.model';

const loadingState = namespace('loadingState');
const brpsData = namespace('brps');
const pricePlan = namespace('pricePlans');
const changeRequest = namespace('changeRequest');

@Component({
	components: {
		TmoPriceTypeWrapper,
		TmoLoader,
		ChangeRequestBrpsRevenue: () =>
			import(
				'@/components/tmo/change-requests/wizard/change-request-brps/ChangeRequestBrpsRevenue.vue'
			),
	},
})
export default class ChangeRequestBrpsRevenueModify extends Vue {
	@Prop({ type: Number })
	public readonly step!: number;

	@Prop({ type: Object })
	public readonly handleTimeline!: TimelineAction;

	@loadingState.Getter
	public hasLoading!: boolean;

	@brpsData.Getter
	public getBrpsId!: string;

	@changeRequest.Getter
	public getChangeSetPayloadByActionAndId!: (id: string, action: string) => any;

	@pricePlan.Getter
	public getPricePlanSelectedItem!: (param: string) => TimelineItem;

	@Watch('selected')
	async selectedEntityChanged(selectedEntity: TimelineItem) {
		this.selectedEntityList = [];
		this.dispatchAddBrpsSelectedItemId(selectedEntity?.id);
		if (
			selectedEntity.heading &&
			(selectedEntity.statuses[0].value !== PRICE_PLAN_STATUSES.NEW ||
				selectedEntity.isDuplicateAndUnloaded)
		) {
			await this.getBrpsRevenueDataPeriod(
				this.getBrpsId,
				selectedEntity.heading,
				selectedEntity.statuses[0].value === PRICE_PLAN_STATUSES.NEW
			);
			this.dispatchUpdateBrpsItemData({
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
			this.chipsItems = oldChips.filter((chip) => chip.id !== data?.newChipsItem?.id);
		}
		if (data.action === 'Create') {
			this.chipsItems = [...this.chipsItems, ...data.newChipsItem];
		}
	}

	@Watch('step')
	onStepChanged(nextStep: number) {
		if (nextStep === 2) {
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

	public chipsItems: Array<ChipModel> = [];
	public chipsLoading = true;
	public selected: TimelineItem = {};
	public selectedEntityList: BrpsRevenueRow[] = [];
	public selectedEntity: TimelineItem | null = null;

	get computedSelectedEntity() {
		if (this.selectedEntityList.length) {
			return {
				...this.getPricePlanSelectedItem(PRICE_PLAN_TYPE.BRPS_QR),
				entities: this.selectedEntityList,
			};
		}
		return { ...this.getPricePlanSelectedItem(PRICE_PLAN_TYPE.BRPS_QR) };
	}

	async mounted() {
		await this.fetchTimeline();
	}

	beforeDestroy() {
		this.$store.dispatch('pricePlans/clearPricePlans');
	}

	async fetchTimeline() {
		try {
			await this.$store.dispatch('loadingState/addLoading');
			const [partnerRates, changeSetRates] = await Promise.all([
				this.fetchBrpsRevenueTimelines(),
				this.getBrpsFromChangeSet(),
			]);

			this.setConfiguration(partnerRates, changeSetRates);
		} catch (error) {
			EventBus.$emit('global-error', error);
		}
	}

	async fetchBrpsRevenueTimelines() {
		try {
			this.chipsLoading = true;
			await this.$store.dispatch('loadingState/addLoading');
			const { data: entity } = await RepositoryFactory.get('repoBrpsList').getBrpsTimeline(
				this.getBrpsId
			);
			return entity?.timelineList;
		} catch (error) {
			EventBus.$emit('global-error', error);
		} finally {
			this.chipsLoading = false;
		}
	}

	getBrpsFromChangeSet() {
		const upsertBrpsRates = this.getChangeSetPayloadByActionAndId(
			this.getBrpsId,
			WIZARD_ACTIONS.UPSERT_BRPS
		);

		const upsertRatesFromChangeSet = cloneDeep(upsertBrpsRates?.qrList) ?? [];

		return [...upsertRatesFromChangeSet];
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
						moment(el.validFrom).format(Formatters.DATE_FORMAT)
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

		this.dispatchUpdateBrpsItemsData(transformToNormalizedRecord(allRates, 'fakeId'));
		this.dispatchAddBrpsSelectedItemId(activeRateId);

		const chips: ChipModel[] = allRates.map((rate) => {
			return {
				id: rate.fakeId,
				heading: rate.validFrom,
				statuses: [{ value: rate.status, text: rate.status }],
			};
		});
		this.setChipsItems(chips);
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

	async getBrpsRevenueDataPeriod(id: string, date: string | undefined, overwriteDate: boolean) {
		try {
			await this.$store.dispatch('loadingState/addLoading');
			const { data } = await RepositoryFactory.get('repoBrpsList').getBrpsRevenueData(id, date);
			data?.map((x) => {
				if (!x.hasOwnProperty('plansNames')) x['plansNames'] = [];
			});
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

	onChipGroupChange(selectedId: string) {
		this.selected = this.chipsItems.find((el) => el.id === selectedId) ?? {};
	}

	handleModifyUpdate(data) {
		this.dispatchUpdateBrpsItemData({
			...data,
			fakeId: this.selectedEntity?.fakeId,
		});
	}

	dispatchUpdateBrpsItemData(item) {
		this.$store.dispatch('pricePlans/updatePricePlanItemData', {
			type: PRICE_PLAN_TYPE.BRPS_QR,
			payload: item,
		});

		const idx = this.chipsItems.findIndex((chip) => chip.id === item.fakeId);
		if (idx !== -1) {
			this.chipsItems[idx] = { ...this.chipsItems[idx], ...item };
		}
	}

	dispatchUpdateBrpsItemsData(items) {
		this.$store.dispatch('pricePlans/updatePricePlanItemsData', {
			type: PRICE_PLAN_TYPE.BRPS_QR,
			payload: items,
		});
	}

	dispatchAddBrpsSelectedItemId(id: string | undefined) {
		this.$store.dispatch('pricePlans/addPricePlanSelectedItemId', {
			type: PRICE_PLAN_TYPE.BRPS_QR,
			id,
		});
	}

	setValidateNext(valid: boolean) {
		EventBus.$emit('nextStepValidationChange', valid);
	}
}
</script>

<style scoped></style>
