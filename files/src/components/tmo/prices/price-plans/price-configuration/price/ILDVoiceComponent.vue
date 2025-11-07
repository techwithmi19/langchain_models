<template>
	<v-card class="px-5 py-5">
		<tmo-price-type-wrapper
			:items="chipsItems"
			:loading="chipsLoading"
			:selected-item-id="selectedId"
			:heading="$t('app.label.tmo.ILD_VOICE_PRICING')"
			:disable-add-button="true"
			@chipGroupChange="onChipGroupChange"
		>
			<template v-if="!dataLoading">
				<entity-list
					v-if="selectedEntity && selectedEntity.ildVoiceList"
					entity-table-config-name="headersIldViewVoicePricePlan"
					hide-creation-button
					:entities="ildVoiceData"
					:auto-inject-actions="false"
					hide-refresh-button
				>
					<template v-slot:customTableCol="{ entity, customHeader }">
						<template
							v-if="
								customHeader.value === 'onnetEventClassName' &&
								entity.onnetEventClassName &&
								entity.onnetEventClassName.length
							"
						>
							<v-chip
								v-for="(eventClass, index) in entity.onnetEventClassName"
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
								customHeader.value === 'offnetEventClassName' &&
								entity.offnetEventClassName &&
								entity.offnetEventClassName.length
							"
						>
							<v-chip
								v-for="(eventClass, index) in entity.offnetEventClassName"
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
import EntityList from '@/components/commons/EntityList.vue';
import { RepositoryFactory } from '@/utils/repository/RepositoryFactory';
import { EventBus } from '@/plugins/event-bus';
import TmoPriceTypeWrapper from '@/components/tmo/change-requests/wizard/price-plan/price-plan-wizard-steps/components/PriceTypeWrapper.vue';
import {
	PRICE_PLAN_STATUSES,
	PRICE_PLAN_TYPE,
	PRICE_PLAN_TYPE_MAPPING_TO_API,
} from '@/utils/mixins/enums/price/pricePlansEnum';
import { v4 as uuidv4 } from 'uuid';
import { compareStrings, isSameMomentDay } from '@/utils/helpers/compare.helper';
import moment from 'moment';
import EntityForm from '@/components/commons/EntityForm.vue';
import TmoLoader from '@/components/commons/tmo/TmoLoader.vue';
import Formatters from '@/utils/Formatters';
import { Component, Vue, Watch } from 'vue-property-decorator';
import { namespace } from 'vuex-class';
import store from '@/store/store';
import { transformToNormalizedRecord } from '@/utils/helpers/transform.helper';
import { IldVoiceItem, IldVoiceListItems } from '@/models/IldVoiceDetails.model';
import { TimelineModel } from '@/components/tmo/prices/price-plans/price-configuration/models/timelineModel';
import { ChipModel } from '@/components/tmo/prices/price-plans/price-configuration/models/chipModel';

const pricePlans = namespace('pricePlans');
const config = namespace('config');

@Component({
	components: {
		EntityList,
		EntityForm,
		TmoPriceTypeWrapper,
		TmoLoader,
	},
})
export default class ILDVoiceComponent extends Vue {
	public chipsItems: Array<ChipModel> = [];
	public defaultCountries: Array<any> = [];
	public customDefaultCountries: Array<any> = [];
	public chipsLoading = false;
	public dataLoading = false;
	public PRICE_TYPE = PRICE_PLAN_TYPE.VOICE;
	public search: string | null = null;
	public initPricePlanId: string | null = null;

	@pricePlans.Getter
	public getTransactionId!: string;

	@pricePlans.Getter
	public getRatingAccount!: any;

	@pricePlans.Getter
	public getPricePlanSelectedItem: any;

	@pricePlans.Getter
	public getPenaltyFee!: string;

	@pricePlans.Getter
	public getSelectedItemId!: any;

	@config.Getter
	public getSystemInfo!: any;

	@pricePlans.Getter
	public getPricePlanId!: string;

	get selectedEntity(): any {
		return this.getPricePlanSelectedItem(PRICE_PLAN_TYPE.ILD_VOICE);
	}

	get selectedId() {
		return this.initPricePlanId === this.getPricePlanId
			? this.getSelectedItemId(PRICE_PLAN_TYPE.ILD_VOICE)
			: null;
	}

	get ildVoiceData(): any {
		return this.selectedEntity?.ildVoiceList ?? [];
	}

	@Watch('selectedEntity')
	onPropertyChanged(selectedEntity: IldVoiceListItems) {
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

		this.updateIldVoice(selectedEntity);
	}

	created() {
		this.initIldVoicePricePlanConfiguration();
	}

	async initIldVoicePricePlanConfiguration(): Promise<void> {
		try {
			this.initPricePlanId = this.getPricePlanId;
			const timelineList: [TimelineModel] = await this.fetchPriceTimelines();
			this.setConfiguration(timelineList);
		} catch (error) {
			EventBus.$emit('global-error', error);
		}
	}

	async updateIldVoice(entity: IldVoiceListItems): Promise<void> {
		// if data already has been fetched => return
		if (entity.isDataFetched) {
			return;
		}
		const data = await this.fetchIldVoice(entity.validFrom);
		const updatedEntity = { ...entity, isDataFetched: true };
		updatedEntity.ildVoiceList = data;
		this.dispatchUpdateItemData({
			...updatedEntity,
			fakeId: updatedEntity.fakeId,
			validFrom: entity.validFrom,
		});
	}
	public handleSearchInput(searchString: string): void {
		this.search = searchString;
	}

	setConfiguration(timelineList: [TimelineModel]): void {
		const preparedTimeline = timelineList ? this.getPreparedTimeline(timelineList) : [];

		const activeRateId: string =
			preparedTimeline.filter((rate) => rate.status === PRICE_PLAN_STATUSES.ACTIVE)[0]?.fakeId ??
			preparedTimeline[0]?.fakeId;

		this.dispatchUpdateItemsData(transformToNormalizedRecord(preparedTimeline, 'fakeId'));
		this.dispatchAddSelectedItemId(activeRateId);

		const chips: Array<ChipModel> = preparedTimeline.map((rate) => {
			return {
				id: rate.fakeId,
				heading: rate.validFrom,
				statuses: [{ value: rate.status, text: rate.status }],
			};
		});
		this.setChipsItems(chips);
	}

	setChipsItems(newItems: Array<ChipModel>): void {
		this.chipsItems = [...this.chipsItems, ...newItems];
	}

	onChipGroupChange(selectedId: string): void {
		this.dispatchAddSelectedItemId(selectedId);
	}

	async fetchPriceTimelines() {
		try {
			this.chipsLoading = true;
			const { data: priceRates } = await RepositoryFactory.get(
				'repoPricePlanList'
			).getCombinedTimeline(
				this.getTransactionId,
				this.getRatingAccount.num,
				this.getRatingAccount.tariffId,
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

	async fetchIldVoice(validFrom: string): Promise<IldVoiceItem[]> {
		try {
			this.dataLoading = true;
			const { data: rateList } = await RepositoryFactory.get('repoIldVoice').getPricePlanRates(
				this.getRatingAccount.num,
				this.getRatingAccount.tariffId,
				PRICE_PLAN_TYPE_MAPPING_TO_API.ILD_VOICE,
				validFrom
			);
			rateList.sort((a, b) => {
				if (a.costBandName < b.costBandName) return -1;
				if (a.costBandName > b.costBandName) return 1;
				return 0;
			});
			this.customDefaultCountries = rateList.filter((country) => {
				return country['costBandName'] === 'Canada' || country['costBandName'] === 'Mexico';
			});
			this.defaultCountries = rateList.filter((country) => {
				return country['costBandName'] !== 'Canada' && country['costBandName'] !== 'Mexico';
			});
			const rate = this.customDefaultCountries.concat(this.defaultCountries);
			return rate;
		} catch (error) {
			EventBus.$emit('global-error', error);
			throw error;
		} finally {
			this.dataLoading = false;
		}
	}
	//set model here
	getPreparedTimeline(timeline: [TimelineModel]) {
		// Need to add statuses, fakeId and convert type -> pricingType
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
				fakeId: uuidv4(),
				isDataFetched: false,
			};
		});
	}

	dispatchUpdateItemData(item: IldVoiceListItems): void {
		store.dispatch('pricePlans/updatePricePlanItemData', {
			type: PRICE_PLAN_TYPE.ILD_VOICE,
			payload: item,
		});
	}

	dispatchAddSelectedItemId(id: string): void {
		store.dispatch('pricePlans/addPricePlanSelectedItemId', {
			type: PRICE_PLAN_TYPE.ILD_VOICE,
			id,
		});
	}

	dispatchUpdateItemsData(items: any): void {
		store.dispatch('pricePlans/updatePricePlanItemsData', {
			type: PRICE_PLAN_TYPE.ILD_VOICE,
			payload: items,
		});
	}
}
</script>

<style scoped></style>
