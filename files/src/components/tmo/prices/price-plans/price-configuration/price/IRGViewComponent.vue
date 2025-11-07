<template>
	<v-container fluid>
		<v-row>
			<v-col>
				<entity-details-view-header :entity="getIrgHeader" />
				<entity-details-view-header class="mt-5" :entity="getIrgSubHeader" />
			</v-col>
		</v-row>
		<v-row>
			<v-col>
				<v-card class="px-5 py-5">
					<tmo-price-type-wrapper
						:heading="$t('app.tab.tmo.IRG_PRICING')"
						:items="chipsItems"
						:loading="chipsLoading"
						:selected-item-id="selectedId"
						:disable-add-button="true"
						:emit-entity-collection="true"
						entity-table-config-name="headersIrgPricePlans"
						@chipGroupChange="onChipGroupChange"
					>
						<template v-if="!dataLoading">
							<template v-if="selectedEntity">
								<entity-data-table
									entity-headers-name="headersIntl"
									:entities="irgList"
									:auto-inject-actions="false"
									:search="search"
									@searchInput="search = $event"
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
				</v-card>
			</v-col>
		</v-row>
	</v-container>
</template>

<script lang="ts">
import { Component, Prop, Vue, Watch } from 'vue-property-decorator';
import { RepositoryFactory } from '@/utils/repository/RepositoryFactory';
import { EventBus } from '@/plugins/event-bus';
import { namespace } from 'vuex-class';
import TmoPriceTypeWrapper from '@/components/tmo/change-requests/wizard/price-plan/price-plan-wizard-steps/components/PriceTypeWrapper.vue';
import moment from 'moment';
import { compareStrings, isSameMomentDay } from '@/utils/helpers/compare.helper';
import {
	PRICE_PLAN_STATUSES,
	PRICE_PLAN_TYPE,
	PRICE_PLAN_TYPE_MAPPING_TO_API,
} from '@/utils/mixins/enums/price/pricePlansEnum';
import { convertTypeToPricingType } from '@/utils/helpers/pricing.helper';
import { v4 as uuidv4 } from 'uuid';
import { transformToNormalizedRecord } from '@/utils/helpers/transform.helper';
import Formatters from '@/utils/Formatters';
import store from '@/store/store';
import EntityDataTable from '@/components/commons/EntityDataTable.vue';
import TmoLoader from '@/components/commons/tmo/TmoLoader.vue';
import { IntlModel } from '@/components/tmo/prices/price-plans/price-configuration/models/intlModel';
import { IntlListModel } from '@/components/tmo/prices/price-plans/price-configuration/models/intlListModel';
import { TimelineModel } from '@/components/tmo/prices/price-plans/price-configuration/models/timelineModel';
import { ChipModel } from '@/components/tmo/prices/price-plans/price-configuration/models/chipModel';
import { RatingAccountModel } from '@/components/tmo/prices/price-plans/price-configuration/models/ratingAccountModel';
import EntityDetailsViewHeader from '@/components/commons/EntityDetailsViewHeader.vue';
import { TimelineListModel } from '@/components/tmo/prices/price-plans/price-configuration/models/timelineListModel';

const pricePlans = namespace('pricePlans');
const config = namespace('config');

@Component({
	components: {
		EntityDataTable,
		TmoPriceTypeWrapper,
		TmoLoader,
		EntityDetailsViewHeader,
	},
})
export default class IRGViewComponent extends Vue {
	public chipsItems: Array<ChipModel> = [];
	public defaultCountries: Array<any> = [];
	public customDefaultCountries: Array<any> = [];
	public chipsLoading = false;
	public dataLoading = false;
	public search = '';
	public selectedId = '';

	@pricePlans.Getter
	public getTransactionId!: string;

	@pricePlans.Getter
	public getRatingAccount!: RatingAccountModel;

	@pricePlans.Getter
	public getPricePlanSelectedItem: any;

	@pricePlans.Getter
	public getDataItemById: any;

	@pricePlans.Getter
	public getPenaltyFee!: string;

	@pricePlans.Getter
	public getPricePlanId!: string;

	@pricePlans.Getter
	public getSelectedItemId!: any;

	@Prop()
	public readonly id!: string | number;

	@Prop()
	public readonly eventTypeId!: string | number;

	@Prop()
	public readonly irg!: string;

	@Prop()
	public readonly ratingAcctNum!: string;

	@config.Getter
	public getSystemInfo!: any;

	get selectedEntity() {
		return this.getDataItemById(PRICE_PLAN_TYPE.IRG, this.selectedId);
	}

	get irgList() {
		return this.selectedEntity.intlList?.filter((x) => x.hasOwnProperty('countryName')) ?? [];
	}

	get getIrgHeader() {
		return { id: this.irg, name: this.irg, subHeader: this.subHeader };
	}
	get getIrgSubHeader() {
		return { id: this.subHeader, name: this.subHeader };
	}

	get subHeader() {
		let stringValue = '';
		switch (this.eventTypeId.toString()) {
			case PRICE_PLAN_TYPE_MAPPING_TO_API.INTERNATIONAL_ROAMING_SMS:
				stringValue = 'INTL SMS';
				break;
			case PRICE_PLAN_TYPE_MAPPING_TO_API.INTERNATIONAL_ROAMING_DATA:
				stringValue = 'INTL DATA';
				break;
			case PRICE_PLAN_TYPE_MAPPING_TO_API.INTERNATIONAL_ROAMING_VOICE:
				stringValue = 'INTL VOICE';
				break;
		}
		return `Event Type:  ${stringValue}`;
	}

	@Watch('selectedEntity')
	onPropertyChanged(selectedEntity: IntlListModel) {
		this.chipsItems = this.chipsItems.map((chip) => {
			if (chip.id === selectedEntity.fakeId) {
				return {
					...chip,
					heading: selectedEntity.validFrom,
					statuses: [
						{ value: selectedEntity.pricingType, text: selectedEntity.pricingType },
						{ value: selectedEntity.status, text: selectedEntity.status },
					],
				};
			}

			return { ...chip };
		});

		this.updateIrgVoice(selectedEntity);
	}

	async created() {
		await this.initIntlPlanConfiguration();
	}

	async initIntlPlanConfiguration(): Promise<void> {
		try {
			const timelineRates: TimelineListModel = await this.fetchTimeline();
			this.setConfiguration(timelineRates.timelineList);
		} catch (error) {
			EventBus.$emit('global-error', error);
		}
	}

	async updateIrgVoice(entity: IntlListModel): Promise<void> {
		const data = await this.fetchIrgVoice(entity.validFrom);

		// if data already has been fetched => return
		if (entity.isDataFetched) {
			return;
		}

		const updatedEntity = { ...entity, isDataFetched: true };
		updatedEntity.intlList = data;
		this.dispatchUpdateItemData({
			...updatedEntity,
			fakeId: updatedEntity.fakeId,
			validFrom: entity.validFrom,
		});
	}

	async fetchIrgVoice(validFrom: string): Promise<[IntlModel]> {
		try {
			this.dataLoading = true;
			const { data: dataList } = await RepositoryFactory.get('repoIrgPricing').getFetchData(
				this.ratingAcctNum,
				this.id,
				this.eventTypeId,
				validFrom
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

	async fetchTimeline(): Promise<TimelineListModel> {
		try {
			this.chipsLoading = true;

			const { data }: { data: TimelineListModel } = await RepositoryFactory.get(
				'repoIrgPricing'
			).getIrgTimeline(this.ratingAcctNum, this.id, this.eventTypeId);
			return data;
		} catch (error) {
			EventBus.$emit('global-error', error);
			throw error;
		} finally {
			this.chipsLoading = false;
		}
	}

	onChipGroupChange(selectedId: string): void {
		this.selectedId = selectedId;
	}

	getPreparedTimeline(timeline: [TimelineModel]) {
		moment?.tz?.setDefault(this.getSystemInfo?.timeZone);
		// Need to add statuses, fakeId and convert type -> pricingType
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
				pricingType: convertTypeToPricingType(rate.type),
				isDataFetched: false,
			};
		});
	}

	setConfiguration(partnerRates: [TimelineModel]): void {
		const preparedTimeline = partnerRates ? this.getPreparedTimeline(partnerRates) : [];

		const activeRateId: string =
			preparedTimeline.filter((rate) => rate.status === PRICE_PLAN_STATUSES.ACTIVE)[0]?.fakeId ??
			preparedTimeline[0]?.fakeId;

		this.dispatchUpdateItemsData(transformToNormalizedRecord(preparedTimeline, 'fakeId'));

		this.selectedId = activeRateId;
		const chips: Array<ChipModel> = preparedTimeline.map((rate) => {
			return {
				id: rate.fakeId,
				heading: rate.validFrom,
				statuses: [
					{ value: rate.pricingType, text: rate.pricingType },
					{ value: rate.status, text: rate.status },
				],
			};
		});
		this.setChipsItems(chips);
	}

	setChipsItems(newItems: Array<ChipModel>): void {
		this.chipsItems = [...this.chipsItems, ...newItems];
	}

	dispatchUpdateItemData(item: IntlListModel): void {
		store.dispatch('pricePlans/updatePricePlanItemData', {
			type: PRICE_PLAN_TYPE.IRG,
			payload: item,
		});
	}

	dispatchAddSelectedItemId(id: string): void {
		store.dispatch('pricePlans/addPricePlanSelectedItemId', {
			type: PRICE_PLAN_TYPE.IRG,
			id,
		});
	}

	dispatchUpdateItemsData(items: any): void {
		store.dispatch('pricePlans/updatePricePlanItemsData', {
			type: PRICE_PLAN_TYPE.IRG,
			payload: items,
		});
	}
}
</script>

<style scoped></style>
