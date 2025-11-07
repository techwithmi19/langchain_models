<template>
	<v-card class="px-5 py-5">
		<tmo-price-type-wrapper
			:items="chipsItems"
			:loading="chipsLoading"
			:selected-item-id="selectedEntity && selectedEntity?.fakeId"
			:disable-add-button="true"
			@chipGroupChange="onChipGroupChange"
		>
			<template v-if="!dataLoading">
				<entity-form-field
					class="d-flex flex-row py-2"
					filled
					rounded
					dense
					style="width: 33.3%"
					input-class="tmo-generic-price-component__date"
					:value="selectedEntity?.validFrom"
					:label="'Valid From'"
					:disabled="true"
					:form-field="{
						value: 'validFrom',
						text: 'Valid From',
						type: 'date-input',
					}"
				/>
				<template v-for="(tier, i) in selectedEntity?.tiers">
					<div :key="i" style="width: 33.3%">
						<div class="d-flex flex-row py-4" v-if="tier?.otcTierLevelAttribute">
							{{ tier?.otcTierLevelAttribute?.name }}
						</div>
						<entity-data-table
							entity-headers-name="headersTierPricing"
							:entities="tier.tiers"
							:show-header="false"
							:auto-inject-actions="false"
							hide-pagination
						/>
					</div>
				</template>

				<div v-if="!selectedEntity?.tiers" class="pa-3 text-center blue-grey--text text--darken-1">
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
import EntityForm from '@/components/commons/EntityForm.vue';
import EntityList from '@/components/commons/EntityList.vue';
import TmoPriceTypeWrapper from '@/components/tmo/change-requests/wizard/price-plan/price-plan-wizard-steps/components/PriceTypeWrapper.vue';
import TmoLoader from '@/components/commons/tmo/TmoLoader.vue';
import { Component, Prop, Vue, Watch } from 'vue-property-decorator';
import moment from 'moment';
import { namespace } from 'vuex-class';
import EntityFormField from '@/components/commons/EntityFormField.vue';
import EntityDataTable from '@/components/commons/EntityDataTable.vue';
import { isEmpty } from 'lodash-es';
import { v4 as uuid } from 'uuid';
import Formatters from '@/utils/Formatters';
import { transformToNormalizedRecord } from '@/utils/helpers/transform.helper';
import store from '@/store/store';
import { EventBus } from '@/plugins/event-bus';
import { PRICE_PLAN_STATUSES, PRICE_PLAN_TYPE } from '@/utils/mixins/enums/price/pricePlansEnum';
import { compareStrings } from '@/utils/helpers/compare.helper';
import { convertTypeToPricingType } from '@/utils/helpers/pricing.helper';
import { RepositoryFactory } from '@/utils/repository/RepositoryFactory';

const pricePlans = namespace('pricePlans');

@Component({
	components: {
		EntityForm,
		EntityList,
		TmoPriceTypeWrapper,
		TmoLoader,
		EntityFormField,
		EntityDataTable,
	},
})
export default class OTCFeeTiersViewComponent extends Vue {
	@Prop({ type: String })
	public readonly partnerId!: any;

	@Prop({ type: String })
	public readonly ratingAccountNum!: any;

	@Prop({ type: String })
	public readonly otcFeeId!: any;

	@pricePlans.Getter
	public getPricePlanSelectedItem!: any;

	public chipsLoading: any = false;
	public dataLoading: any = false;
	public chipsItems: any = [];
	public tiers: any = [];
	public dataFromApi: any = null;

	@Watch('selectedEntity')
	handleSelectedEntity(selectedEntity) {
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
		this.$store.dispatch(
			'pricePlans/removePricePlanItemsData',
			PRICE_PLAN_TYPE.ONE_TIME_CHARGES_TIERS
		);
		this.initOTCFeeConfiguration();
	}
	beforeDestroy() {
		this.$store.dispatch(
			'pricePlans/removePricePlanItemsData',
			PRICE_PLAN_TYPE.ONE_TIME_CHARGES_TIERS
		);
	}

	get selectedEntity(): [] {
		return this.getPricePlanSelectedItem(PRICE_PLAN_TYPE.ONE_TIME_CHARGES_TIERS);
	}

	async fetchTimeline() {
		try {
			this.chipsLoading = true;

			const { data: timelineData = [] } = await RepositoryFactory.get(
				'repoOTCList'
			).getOTCFeeTiersDateChips(this.partnerId, this.ratingAccountNum, this.otcFeeId);

			return timelineData.timelineList;
		} catch (e) {
			EventBus.$emit('global-error', e);
		} finally {
			this.chipsLoading = false;
		}
	}
	async updateRateData(entity) {
		const rate = await (!isEmpty(this.dataFromApi)
			? this.dataFromApi
			: this.fetchRateDataFromPartnerByDate(entity));

		this.dataFromApi = rate;

		// if data already has been fetched => return
		if (entity.isDataFetched !== false) {
			return;
		}

		const updatedEntity = { ...entity, tiers: rate, isDataFetched: true };
		this.dispatchUpdateOTCItemData({
			...updatedEntity,
			fakeId: updatedEntity.fakeId,
			validFrom: entity.validFrom,
		});
	}
	async fetchRateDataFromPartnerByDate(entity) {
		try {
			this.dataLoading = true;

			const { data: rate } = await RepositoryFactory.get('repoOTCList').getOTCTiersByDate(
				this.ratingAccountNum,
				this.otcFeeId,
				entity.validFrom
			);

			rate.forEach((item) => {
				item.tiers.forEach((tier) => {
					tier.thresholdRange = tier.from + ' — ' + tier.to;
				});
			});

			return rate;
		} catch (e) {
			EventBus.$emit('global-error', e);
		} finally {
			this.dataLoading = false;
		}
	}
	async initOTCFeeConfiguration() {
		try {
			let partnerRates = await this.fetchTimeline();
			this.setConfiguration(partnerRates);
		} catch (e) {
			EventBus.$emit('global-error', e);
		}
	}
	getPreparedTimeline(timeline) {
		// Need to add statuses, fakeId and convert type -> pricingType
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
				fakeId: uuid(),
				pricingType: convertTypeToPricingType(rate.type),
				isDataFetched: false,
			};
		});
	}

	setConfiguration(partnerRates) {
		const preparedTimeline = partnerRates ? this.getPreparedTimeline(partnerRates) : [];

		const activeRateId =
			preparedTimeline.filter((rate) => rate.status === PRICE_PLAN_STATUSES.ACTIVE)[0]?.fakeId ??
			preparedTimeline[0]?.fakeId;

		this.dispatchUpdateOTCItemsData(transformToNormalizedRecord(preparedTimeline, 'fakeId'));
		this.dispatchAddOTCSelectedItemId(activeRateId);

		const chips = preparedTimeline.map((rate) => {
			return {
				id: rate.fakeId,
				heading: rate.validFrom,
				statuses: [{ value: rate.status, text: rate.status }],
			};
		});

		this.setChipsItems(chips);
	}
	setChipsItems(newItems) {
		this.chipsItems = [...this.chipsItems, ...newItems];
	}
	onChipGroupChange(selectedId) {
		this.dispatchAddOTCSelectedItemId(selectedId);
		this.dataFromApi = [];
	}
	dispatchUpdateOTCItemData(item) {
		store.dispatch('pricePlans/updatePricePlanItemData', {
			type: PRICE_PLAN_TYPE.ONE_TIME_CHARGES_TIERS,
			payload: item,
		});
	}
	dispatchUpdateOTCItemsData(items) {
		store.dispatch('pricePlans/updatePricePlanItemsData', {
			type: PRICE_PLAN_TYPE.ONE_TIME_CHARGES_TIERS,
			payload: items,
		});
	}
	dispatchAddOTCSelectedItemId(id) {
		store.dispatch('pricePlans/addPricePlanSelectedItemId', {
			type: PRICE_PLAN_TYPE.ONE_TIME_CHARGES_TIERS,
			id,
		});
	}
}
</script>

<style scoped></style>
