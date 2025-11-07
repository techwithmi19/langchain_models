<template>
	<v-card class="px-2 py-2">
		<tmo-price-type-wrapper
			:items="chipsItems"
			:loading="chipsLoading"
			:selected-item-id="selectedId"
			:disable-add-button="true"
			@chipGroupChange="onChipGroupChange"
		>
			<entity-list
				entity-table-config-name="headersChangeRequestPlatformFeeViewMode"
				hide-creation-button
				:auto-inject-actions="false"
				:enable-advanced-filters="false"
				:entities="tableDataSelectedEntity"
				:is-text-truncate="true"
				:customLoading="dataLoading"
				:customFuseSearchOptions="customFuseOptions"
				@refreshDataTableData="fetchRateDataFromPartner(selectedEntity)"
				@searchInput="handleSearchInput"
			/>
		</tmo-price-type-wrapper>
	</v-card>
</template>

<script>
import EntityList from '@/components/commons/EntityList';
import { mapGetters } from 'vuex';
import { EventBus } from '@/plugins/event-bus';
import { RepositoryFactory } from '@/utils/repository/RepositoryFactory';
import { transformToNormalizedRecord } from '@/utils/helpers/transform.helper';
import moment from 'moment';
import Formatters from '@/utils/Formatters';
import { compareStrings } from '@/utils/helpers/compare.helper';
import store from '@/store/store';
import TmoPriceTypeWrapper from '@/components/tmo/change-requests/wizard/price-plan/price-plan-wizard-steps/components/PriceTypeWrapper';
import { v4 as uuid } from 'uuid';
import { PRICE_PLAN_STATUSES, PRICE_PLAN_TYPE } from '@/utils/mixins/enums/price/pricePlansEnum';
import { isEmpty } from 'lodash';

export default {
	name: 'PartnerPricingPlatformFeeViewComponent',
	components: {
		EntityList,
		TmoPriceTypeWrapper,
	},
	props: {
		parentEntityid: {
			type: String,
		},
		partner: {
			type: Object,
		},
	},
	data() {
		return {
			contextChange: false,
			dataLoading: false,
			search: null,
			chipsLoading: false,
			chipsItems: [],
			customFuseOptions: {
				threshold: 0.0,
			},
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
			return this.getPricePlanSelectedItem(PRICE_PLAN_TYPE.PLATFORM_FEE);
		},
		tableDataSelectedEntity() {
			return this.selectedEntity?.platformFeeChargesInfoResultElements ?? [];
		},
		selectedId() {
			return this.getSelectedItemId(PRICE_PLAN_TYPE.PLATFORM_FEE);
		},
	},
	watch: {
		getContext(prevContext) {
			if (this.selectedId) {
				this.dispatchAddPlatformFeeSelectedItemId(null);
			}
			const newSelect = Object.values(this.getPricePlanItems(PRICE_PLAN_TYPE.PLATFORM_FEE))?.find(
				(el) => el.priceId === prevContext.id && el.priceId !== this.selectedEntity?.priceId
			);
			this.contextChange = true;
			if (!isEmpty(newSelect)) {
				this.dispatchAddPlatformFeeSelectedItemId(newSelect?.fakeId);
			}
		},
		selectedEntity(selectedEntity) {
			this.chipsItems = this.chipsItems.map((chip) => {
				if (chip.id === selectedEntity?.fakeId) {
					return {
						...chip,
						heading: selectedEntity?.validFrom,
						statuses: [{ value: selectedEntity.status, text: selectedEntity.status }],
					};
				}

				return { ...chip };
			});

			this.updateRateData(selectedEntity);
		},
	},
	created() {
		this.initPlatformFeeConfiguration();
	},
	methods: {
		async initPlatformFeeConfiguration() {
			try {
				let partnerRates = (await this.fetchTimeline()) ?? [];
				if (partnerRates?.length) {
					this.setConfiguration([...partnerRates]);
				}
			} catch (e) {
				EventBus.$emit('global-error', e);
			}
		},
		async fetchTimeline() {
			try {
				this.chipsLoading = true;

				const { data: timelineData } = await RepositoryFactory.get(
					'repoPricePlanList'
				).getPlatformFeeTimeline(this.partner?.id);
				return timelineData?.timelineList;
			} catch (e) {
				EventBus.$emit('global-error', e);
			} finally {
				this.chipsLoading = false;
			}
		},
		getPreparedTimeline(timeline) {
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
					nextValidFromMomentDate && moment(nextValidFromMomentDate).isSameOrBefore(today);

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
					isDataFetched: false,
				};
			});
		},
		setConfiguration(partnerRates) {
			const preparedTimeline = partnerRates ? this.getPreparedTimeline(partnerRates) : [];
			const activeRateId =
				preparedTimeline.filter((rate) => rate.status === PRICE_PLAN_STATUSES.ACTIVE)[0]?.fakeId ??
				preparedTimeline[0]?.fakeId;

			this.dispatchUpdatePlatformFeeItemsData(
				transformToNormalizedRecord(preparedTimeline, 'fakeId')
			);
			this.dispatchAddPlatformFeeSelectedItemId(activeRateId);

			const chips = preparedTimeline.map((rate) => {
				return {
					id: rate.fakeId,
					heading: rate.validFrom,
					fakeId: rate.fakeId,
					statuses: [{ value: rate?.status, text: rate.status }],
				};
			});

			this.setChipsItems(chips);
		},
		setChipsItems(newItems) {
			this.chipsItems = [...this.chipsItems, ...newItems];
		},
		onChipGroupChange(selectedId) {
			if (!this.contextChange) {
				this.dispatchAddPlatformFeeSelectedItemId(selectedId);
			}
			this.contextChange = false;
		},

		dispatchUpdatePlatformFeeItemData(item) {
			store.dispatch('pricePlans/updatePricePlanItemData', {
				type: PRICE_PLAN_TYPE.PLATFORM_FEE,
				payload: item,
			});
		},
		dispatchUpdatePlatformFeeItemsData(items) {
			store.dispatch('pricePlans/updatePricePlanItemsData', {
				type: PRICE_PLAN_TYPE.PLATFORM_FEE,
				payload: items,
			});
		},
		dispatchAddPlatformFeeSelectedItemId(id) {
			store.dispatch('pricePlans/addPricePlanSelectedItemId', {
				type: PRICE_PLAN_TYPE.PLATFORM_FEE,
				id,
			});
		},

		async updateRateData(entity) {
			// if data already has been fetched => return
			if (entity?.isDataFetched !== false) {
				return;
			}

			const rate = await this.fetchRateDataFromPartner(entity);

			const updatedEntity = { ...entity, ...rate, isDataFetched: true };
			this.dispatchUpdatePlatformFeeItemData({
				...updatedEntity,
				priceId: this.partner?.id,
				otcId: updatedEntity.otcId,
				tariffId: updatedEntity.tariffId,
				validFrom: entity.validFrom,
			});
		},

		async fetchRateDataFromPartner(entity) {
			try {
				if (entity) this.dataLoading = true;
				const tarrifId = entity?.tariffId?.toString() ?? '';

				const { data: rate } = await RepositoryFactory.get('repoPricePlanList').getPlatformFeeRates(
					tarrifId,
					this.partner?.id,
					entity?.validFrom
				);

				if (rate?.platformFeeChargesInfoResultElements) {
					return rate;
				}

				return [];
			} catch (e) {
				EventBus.$emit('global-error', e);
			} finally {
				this.dataLoading = false;
			}
		},

		handleSearchInput(searchString) {
			this.search = searchString;
		},
	},
};
</script>

<style scoped></style>
