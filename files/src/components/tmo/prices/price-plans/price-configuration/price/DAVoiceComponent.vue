<template>
	<v-card class="px-5 py-5">
		<tmo-price-type-wrapper
			:heading="$t('app.tab.tmo.DA_VOICE')"
			:items="chipsItems"
			:loading="chipsLoading"
			:selected-item-id="selectedId"
			:disable-add-button="true"
			@chipGroupChange="onChipGroupChange"
		>
			<template v-if="!dataLoading">
				<template v-if="selectedEntity && selectedEntity.pricing">
					<entity-list
						:entity-table-config-name="'headersViewDAVoicePricePlan'"
						hide-creation-button
						:entities="selectedEntity.pricing"
						:auto-inject-actions="false"
						hide-refresh-button
						hide-filter
					>
						<template v-slot:customTableCol="{ entity, customHeader }">
							<template
								v-if="
									customHeader.value === 'onNetEventClassName' &&
									entity.onNetEventClassName &&
									entity.onNetEventClassName.length
								"
							>
								<v-chip
									v-for="(eventClass, index) in entity.onNetEventClassName"
									:key="eventClass + index"
									small
									label
									class="mt-1 mr-1 mb-1"
								>
									{{ eventClass }}</v-chip
								>
							</template>
							<template
								v-if="
									customHeader.value === 'offNetEventClassName' &&
									entity.offNetEventClassName &&
									entity.offNetEventClassName.length
								"
							>
								<v-chip
									v-for="(eventClass, index) in entity.offNetEventClassName"
									:key="eventClass + index"
									small
									label
									class="mt-1 mr-1 mb-1"
								>
									{{ eventClass }}</v-chip
								>
							</template>
						</template>
					</entity-list>
				</template>

				<div v-else class="pa-3 text-center blue-grey--text text--darken-1">
					{{ $t('app.label.NO_DATA') }}
				</div>
			</template>

			<template v-else>
				<tmo-loader :loading="dataLoading" />
			</template>
		</tmo-price-type-wrapper>
	</v-card>
</template>

<script lang="ts">
import { Component, Vue, Watch } from 'vue-property-decorator';
import { namespace } from 'vuex-class';
import { EventBus } from '@/plugins/event-bus';
import { RepositoryFactory } from '@/utils/repository/RepositoryFactory';
import TmoPriceTypeWrapper from '@/components/tmo/change-requests/wizard/price-plan/price-plan-wizard-steps/components/PriceTypeWrapper.vue';
import {
	PRICE_PLAN_STATUSES,
	PRICE_PLAN_TYPE,
	PRICE_PLAN_TYPE_MAPPING_TO_API,
} from '@/utils/mixins/enums/price/pricePlansEnum';
import { compareStrings, isSameMomentDay } from '@/utils/helpers/compare.helper';
import moment from 'moment';
import { v4 as uuid } from 'uuid';
import Formatters from '@/utils/Formatters';
import { convertTypeToPricingType } from '@/utils/helpers/pricing.helper';
import { transformToNormalizedRecord } from '@/utils/helpers/transform.helper';
import store from '@/store/store';
import TmoLoader from '@/components/commons/tmo/TmoLoader.vue';
import { TimelineItem } from '@/models/TimelineItem.model';
import { TimelineChip } from '@/models/TimelineChip.model';
import EntityList from '@/components/commons/EntityList.vue';

const pricePlan = namespace('pricePlans');
const config = namespace('config');

@Component({
	components: {
		EntityList,
		TmoPriceTypeWrapper,
		TmoLoader,
	},
})
export default class DAVoiceComponent extends Vue {
	public chipsLoading = false;
	public dataLoading = false;
	public chipsItems: TimelineChip[] = [];
	public initPricePlanId: string | null = null;

	@pricePlan.Getter
	public getPricePlanSelectedItem!: (param: string) => TimelineItem;

	@pricePlan.Getter
	public getPricePlanId!: string;

	@pricePlan.Getter
	public getRatingAccount!: any;

	@pricePlan.Getter
	public getTransactionId!: string;

	@pricePlan.Getter
	public getDataItemById!: any;

	@pricePlan.Getter
	public getSelectedItemId!: any;

	@pricePlan.Getter
	public getPenaltyFee!: string;

	@config.Getter
	public getSystemInfo!: any;

	get selectedId() {
		return this.initPricePlanId === this.getPricePlanId
			? this.getSelectedItemId(PRICE_PLAN_TYPE.DA_VOICE)
			: null;
	}

	get selectedEntity(): TimelineItem {
		return this.getPricePlanSelectedItem(PRICE_PLAN_TYPE.DA_VOICE);
	}

	@Watch('selectedEntity')
	selectedEntityChanged(selectedEntity: TimelineItem) {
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

	created() {
		this.initPricePlanConfiguration();
	}

	beforeDestroy() {
		this.$store.dispatch('pricePlans/removePricePlanItemsData', PRICE_PLAN_TYPE.DA_VOICE);
	}

	public async fetchTimeline(): Promise<TimelineItem[]> {
		try {
			this.chipsLoading = true;

			const { data: timelineData } = await RepositoryFactory.get(
				'repoPricePlanList'
			).getCombinedTimeline(
				this.getTransactionId,
				this.getRatingAccount.num,
				this.getRatingAccount.tariffId,
				PRICE_PLAN_TYPE_MAPPING_TO_API.DA_VOICE,
				this.getPenaltyFee
			);

			return (
				timelineData?.timelineList?.map((el) => ({
					...el,
					id: uuid(),
				})) ?? []
			);
		} catch (e) {
			EventBus.$emit('global-error', e);
			return [];
		} finally {
			this.chipsLoading = false;
		}
	}

	public async updateRateData(entity: TimelineItem): Promise<void> {
		if (entity.isDataFetched !== false) {
			return;
		}

		const rate = await this.fetchRateDataFromPartner(entity);

		const updatedEntity = { ...entity, pricing: [...rate], isDataFetched: true };
		this.dispatchUpdateItemData({
			...updatedEntity,
			fakeId: updatedEntity.fakeId,
			validFrom: entity.validFrom,
		});
	}

	public async fetchRateDataFromPartner(entity: TimelineItem): Promise<any> {
		try {
			this.dataLoading = true;

			const { data: activeRatePlan } = await RepositoryFactory.get(
				'repoPricePlanList'
			).getDAVoicePlanRates(this.getPricePlanId, entity.validFrom);

			if (activeRatePlan?.tollRatePlanInfo) {
				return activeRatePlan.tollRatePlanInfo;
			}

			return [];
		} catch (e) {
			EventBus.$emit('global-error', e);
			return {};
		} finally {
			this.dataLoading = false;
		}
	}

	public async initPricePlanConfiguration(): Promise<void> {
		try {
			this.initPricePlanId = this.getPricePlanId;
			const partnerRates = await this.fetchTimeline();

			this.setConfiguration(partnerRates);
		} catch (e) {
			EventBus.$emit('global-error', e);
		}
	}

	public getPreparedTimeline(timeline: TimelineItem[]): TimelineItem[] {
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

			const isSameDay = isSameMomentDay(today, currentValidFromMomentDate);
			const currentIsBefore = moment(currentValidFromMomentDate).isSameOrBefore(today);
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

			return {
				...rate,
				status,
				fakeId: uuid(),
				pricingType: convertTypeToPricingType(rate.type),
				isDataFetched: false,
			};
		});
	}

	public setConfiguration(partnerRates: TimelineItem[]): void {
		const preparedTimeline = partnerRates ? this.getPreparedTimeline(partnerRates) : [];

		const activeRateId =
			preparedTimeline.filter((rate) => rate.status === PRICE_PLAN_STATUSES.ACTIVE)[0]?.fakeId ??
			preparedTimeline[0]?.fakeId;

		this.dispatchUpdateItemsData(transformToNormalizedRecord(preparedTimeline, 'fakeId'));
		this.dispatchAddSelectedItemId(activeRateId);

		const chips = preparedTimeline.map((rate) => {
			return {
				id: rate.fakeId,
				heading: rate.validFrom,
				statuses: [{ value: rate.status, text: rate.status }],
			};
		});

		this.setChipsItems(chips);
	}

	public setChipsItems(newItems: TimelineChip[]): void {
		this.chipsItems = [...this.chipsItems, ...newItems];
	}

	public onChipGroupChange(selectedId: string): void {
		this.dispatchAddSelectedItemId(selectedId);
	}

	public dispatchUpdateItemData(item: any): void {
		store.dispatch('pricePlans/updatePricePlanItemData', {
			type: PRICE_PLAN_TYPE.DA_VOICE,
			payload: item,
		});
	}

	public dispatchUpdateItemsData(items: any): void {
		store.dispatch('pricePlans/updatePricePlanItemsData', {
			type: PRICE_PLAN_TYPE.DA_VOICE,
			payload: items,
		});
	}

	public dispatchAddSelectedItemId(id: string | undefined): void {
		store.dispatch('pricePlans/addPricePlanSelectedItemId', {
			type: PRICE_PLAN_TYPE.DA_VOICE,
			id,
		});
	}
}
</script>

<style scoped></style>
