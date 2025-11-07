<template>
	<v-card class="px-5 py-5">
		<tmo-price-type-wrapper
			:heading="$t('app.pricing.tmo.MRC_PRICE')"
			:items="chipsItems"
			:loading="chipsLoading"
			:selected-item-id="selectedId"
			:disable-add-button="true"
			@chipGroupChange="onChipGroupChange"
		>
			<template v-if="!dataLoading">
				<template v-if="selectedEntity">
					<entity-form
						v-if="selectedEntity"
						disable-controls
						details-fields-name="formPricePlanMrc"
						:dynamic-hide-config="hideNullifyConfig"
						:input-entity="selectedEntity"
						:default-values-locked="false"
						:read-only-cols="2"
					>
						<template v-slot:custom.view.unitOfMeasurement="{ entityToView }">
							{{ entityToView.unitOfMeasurement }}
						</template>
						<template v-slot:custom.view.mrcAggregationType="{ entityToView }">
							{{ entityToView.mrcAggregationType }}
						</template>
					</entity-form>

					<entity-data-table
						v-if="showTableForm"
						entity-headers-name="headersTierPricing"
						:entities="tierPricing"
						:auto-inject-actions="false"
						hide-search-row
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
</template>

<script>
import EntityForm from '@/components/commons/EntityForm';
import { RepositoryFactory } from '@/utils/repository/RepositoryFactory';
import { EventBus } from '@/plugins/event-bus';
import TmoPriceTypeWrapper from '@/components/tmo/change-requests/wizard/price-plan/price-plan-wizard-steps/components/PriceTypeWrapper';
import { mapGetters } from 'vuex';
import {
	PRICE_PLAN_STATUSES,
	PRICE_PLAN_TYPE,
	PRICE_PLAN_TYPE_MAPPING_TO_API,
} from '@/utils/mixins/enums/price/pricePlansEnum';
import EntityDataTable from '@/components/commons/EntityDataTable';
import Formatters from '@/utils/Formatters';
import { isEmpty } from 'lodash';
import store from '@/store/store';
import { compareStrings } from '@/utils/helpers/compare.helper';
import moment from 'moment';
import { v4 as uuid } from 'uuid';
import { convertTypeToPricingType } from '@/utils/helpers/pricing.helper';
import { transformToNormalizedRecord } from '@/utils/helpers/transform.helper';
import TmoLoader from '@/components/commons/tmo/TmoLoader';

export default {
	name: 'MrcComponent',
	components: {
		EntityForm,
		TmoPriceTypeWrapper,
		EntityDataTable,
		TmoLoader,
	},
	data() {
		return {
			contextChange: false,
			chipsLoading: false,
			dataLoading: false,
			chipsItems: [],
			mrcTimelineError: '',
		};
	},
	computed: {
		...mapGetters('pricePlans', [
			'getPricePlanSelectedItem',
			'getRatingAccount',
			'getPricePlanId',
			'getTransactionId',
			'getSelectedItemId',
			'getPricePlanItems',
			'getPenaltyFee',
		]),
		...mapGetters('catalog', {
			getContext: 'getContext',
		}),
		selectedEntity() {
			return this.getPricePlanSelectedItem(PRICE_PLAN_TYPE.MRC);
		},
		selectedId() {
			return this.initPricePlanId === this.getPricePlanId
				? this.getSelectedItemId(PRICE_PLAN_TYPE.MRC)
				: null;
		},
		showTableForm() {
			return this.selectedEntity?.pricingType === 'Tier Pricing';
		},
		tierPricing() {
			return this.selectedEntity?.tierPricing ?? [];
		},
		hideNullifyConfig() {
			return {
				usageThreshold: (_) =>
					this.selectedEntity?.frequency &&
					(this.selectedEntity?.frequency.toUpperCase() == 'MONTHLY' ||
						this.selectedEntity?.frequency.toUpperCase() == 'ANNUAL')
						? false
						: true,
				usageThresholdUnit: (_) =>
					this.selectedEntity?.frequency &&
					(this.selectedEntity?.frequency.toUpperCase() == 'MONTHLY' ||
						this.selectedEntity?.frequency.toUpperCase() == 'ANNUAL')
						? false
						: true,
			};
		},
	},
	watch: {
		getContext(prevContext, context) {
			if (this.selectedId) {
				this.dispatchAddMrcSelectedItemId(null);
			}
			const newSelect = Object.values(this.getPricePlanItems(PRICE_PLAN_TYPE.MRC))?.find(
				(el) => el.priceId === prevContext.id && el.priceId !== this.selectedEntity?.priceId
			);

			this.contextChange = true;
			if (!isEmpty(newSelect)) {
				this.dispatchAddMrcSelectedItemId(newSelect?.fakeId);
			}
		},
		selectedEntity(selectedEntity) {
			this.chipsItems = this.chipsItems.map((chip) => {
				if (chip.id === selectedEntity?.fakeId) {
					return {
						...chip,
						heading: selectedEntity?.validFrom,
						statuses: [
							{ value: selectedEntity.pricingType, text: selectedEntity.pricingType },
							{ value: selectedEntity.status, text: selectedEntity.status },
						],
					};
				}

				return { ...chip };
			});

			this.updateRateData(selectedEntity);
		},
	},
	created() {
		this.initPricePlanConfiguration();
	},
	beforeDestroy() {
		this.$store.dispatch('pricePlans/removePricePlanItemsData', PRICE_PLAN_TYPE.MRC);
	},
	methods: {
		async fetchTimeline(isPPA = false) {
			try {
				this.chipsLoading = true;

				const { data: timelineData } = await RepositoryFactory.get(
					'repoPricePlanList'
				).getPricePlanTimeline(
					this.getTransactionId,
					this.getRatingAccount.num,
					this.getRatingAccount.tariffId,
					isPPA ? PRICE_PLAN_TYPE_MAPPING_TO_API.MRC_PPA_ID : PRICE_PLAN_TYPE_MAPPING_TO_API.MRC,
					isPPA,
					this.getPenaltyFee
				);

				return timelineData.timelineList;
			} catch (e) {
				this.mrcTimelineError = e;
			} finally {
				this.chipsLoading = false;
			}
		},
		async updateRateData(entity) {
			const rate = await this.fetchRateDataFromPartner(entity);

			// if data already has been fetched => return
			if (entity?.isDataFetched !== false) {
				return;
			}

			const updatedEntity = { ...entity, ...rate, isDataFetched: true };
			this.dispatchUpdateMrcItemData({
				...updatedEntity,
				fakeId: updatedEntity.fakeId,
				priceId: this.getPricePlanId,
				validFrom: entity.validFrom,
			});
		},
		async fetchRateDataFromPartner(entity) {
			try {
				this.dataLoading = true;

				const { data: rate } = await RepositoryFactory.get('repoPricePlanList').getPricePlanRates(
					PRICE_PLAN_TYPE.MRC.toUpperCase(),
					this.getPricePlanId,
					entity?.validFrom,
					this.getPenaltyFee
				);

				if (rate?.[0]?.tierPricingList) {
					return rate[0].tierPricingList[0];
				}

				return rate[0];
			} catch (e) {
				EventBus.$emit('global-error', e);
			} finally {
				this.dataLoading = false;
			}
		},
		async initPricePlanConfiguration() {
			try {
				this.initPricePlanId = this.getPricePlanId;
				let partnerRates = (await this.fetchTimeline()) ?? [];
				let mrcRates = (await this.fetchTimeline(true)) ?? [];
				if (!partnerRates?.length && !mrcRates?.length) {
					EventBus.$emit('global-error', this.mrcTimelineError);
				} else {
					this.setConfiguration([...partnerRates, ...mrcRates]);
				}
			} catch (e) {
				EventBus.$emit('global-error', e);
			}
		},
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
		},
		setConfiguration(partnerRates) {
			const preparedTimeline = partnerRates ? this.getPreparedTimeline(partnerRates) : [];

			const activeRateId =
				preparedTimeline.filter((rate) => rate.status === PRICE_PLAN_STATUSES.ACTIVE)[0]?.fakeId ??
				preparedTimeline[0]?.fakeId;

			this.dispatchUpdateMrcItemsData(transformToNormalizedRecord(preparedTimeline, 'fakeId'));
			this.dispatchAddMrcSelectedItemId(activeRateId);

			const chips = preparedTimeline.map((rate) => {
				return {
					id: rate.fakeId,
					heading: rate.validFrom,
					priceId: rate.priceId,
					statuses: [
						{ value: rate.pricingType, text: rate.pricingType },
						{ value: rate.status, text: rate.status },
					],
				};
			});

			this.setChipsItems(chips);
		},
		setChipsItems(newItems) {
			this.chipsItems = [...this.chipsItems, ...newItems];
		},
		onChipGroupChange(selectedId) {
			if (!this.contextChange) {
				this.dispatchAddMrcSelectedItemId(selectedId);
			}
			this.contextChange = false;
		},
		dispatchUpdateMrcItemData(item) {
			store.dispatch('pricePlans/updatePricePlanItemData', {
				type: PRICE_PLAN_TYPE.MRC,
				payload: item,
			});
		},
		dispatchUpdateMrcItemsData(items) {
			store.dispatch('pricePlans/updatePricePlanItemsData', {
				type: PRICE_PLAN_TYPE.MRC,
				payload: items,
			});
		},
		dispatchAddMrcSelectedItemId(id) {
			store.dispatch('pricePlans/addPricePlanSelectedItemId', { type: PRICE_PLAN_TYPE.MRC, id });
		},
	},
};
</script>

<style scoped>
.v-data-table > table {
	width: 50%;
}
</style>
