<template>
	<v-card class="px-5 py-5">
		<tmo-price-type-wrapper
			:heading="$t('app.label.tmo.ACCESS_FEE')"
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
						details-fields-name="formPricePlanAccess"
						:input-entity="selectedEntity"
						disable-actions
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
import { compareStrings } from '@/utils/helpers/compare.helper';
import Formatters from '@/utils/Formatters';
import moment from 'moment';
import { isEmpty } from 'lodash';
import { v4 as uuid } from 'uuid';
import { convertTypeToPricingType } from '@/utils/helpers/pricing.helper';
import { transformToNormalizedRecord } from '@/utils/helpers/transform.helper';
import store from '@/store/store';
import TmoLoader from '@/components/commons/tmo/TmoLoader';

export default {
	name: 'AccessComponent',
	components: {
		EntityForm,
		TmoPriceTypeWrapper,
		TmoLoader,
	},
	data() {
		return {
			contextChange: false,
			chipsItems: [],
			chipsLoading: false,
			dataLoading: false,
			initPricePlanId: null,
		};
	},
	computed: {
		...mapGetters('pricePlans', [
			'getPricePlanSelectedItem',
			'getRatingAccount',
			'getPricePlanId',
			'getTransactionId',
			'getPricePlanItems',
			'getPenaltyFee',
			'getSelectedItemId',
		]),
		...mapGetters('catalog', {
			getContext: 'getContext',
		}),
		selectedEntity() {
			return this.getPricePlanSelectedItem(PRICE_PLAN_TYPE.ACCESS);
		},
		selectedId() {
			return this.initPricePlanId === this.getPricePlanId
				? this.getSelectedItemId(PRICE_PLAN_TYPE.ACCESS)
				: null;
		},
	},
	watch: {
		selectedEntity(selectedEntity) {
			this.chipsItems = this.chipsItems?.map((chip) => {
				if (chip?.id === selectedEntity?.fakeId) {
					return {
						...chip,
						heading: selectedEntity.validFrom,
						statuses: [{ value: selectedEntity.status, text: selectedEntity.status }],
					};
				}

				return { ...chip };
			});

			this.updateRateData(selectedEntity);
		},
		getContext(prevContext, context) {
			if (this.selectedId) {
				this.dispatchAddSelectedItemId(null);
			}
			const newSelect = Object.values(this.getPricePlanItems(PRICE_PLAN_TYPE.ACCESS))?.find(
				(el) => el.priceId === prevContext.id && el.priceId !== this.selectedEntity?.priceId
			);
			this.contextChange = true;
			if (!isEmpty(newSelect)) {
				this.dispatchAddSelectedItemId(newSelect?.fakeId);
			}
		},
	},
	created() {
		this.initPricePlanConfiguration();
	},
	beforeDestroy() {
		this.$store.dispatch('pricePlans/removePricePlanItemsData', PRICE_PLAN_TYPE.ACCESS);
	},
	methods: {
		async fetchTimeline() {
			try {
				this.chipsLoading = true;

				const { data: timelineData } = await RepositoryFactory.get(
					'repoPricePlanList'
				).getPricePlanTimeline(
					this.getTransactionId,
					this.getRatingAccount.num,
					this.getRatingAccount.tariffId,
					PRICE_PLAN_TYPE_MAPPING_TO_API.ACCESS,
					false,
					this.getPenaltyFee
				);

				return timelineData.timelineList;
			} catch (e) {
				EventBus.$emit('global-error', e);
			} finally {
				this.chipsLoading = false;
			}
		},
		async updateRateData(entity) {
			// if data already has been fetched => return
			if (entity?.isDataFetched !== false) {
				return;
			}

			const rate = await this.fetchRateDataFromPartner(entity);

			const updatedEntity = { ...entity, ...rate, isDataFetched: true };
			this.dispatchUpdateItemData({
				...updatedEntity,
				priceId: this.getPricePlanId,
				fakeId: updatedEntity.fakeId,
				validFrom: entity.validFrom,
			});
		},
		async fetchRateDataFromPartner(entity) {
			try {
				this.dataLoading = true;

				const { data: rate } = await RepositoryFactory.get('repoPricePlanList').getPricePlanRates(
					PRICE_PLAN_TYPE.ACCESS.toUpperCase(),
					this.getPricePlanId,
					entity.validFrom,
					this.getPenaltyFee
				);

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
				const partnerRates = await this.fetchTimeline();

				this.setConfiguration(partnerRates);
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

			this.dispatchUpdateItemsData(transformToNormalizedRecord(preparedTimeline, 'fakeId'));
			this.dispatchAddSelectedItemId(activeRateId);

			const chips = preparedTimeline.map((rate) => {
				return {
					id: rate.fakeId,
					heading: rate.validFrom,
					priceId: rate.priceId,
					statuses: [{ value: rate.status, text: rate.status }],
				};
			});

			this.setChipsItems(chips);
		},
		setChipsItems(newItems) {
			this.chipsItems = [...this.chipsItems, ...newItems];
		},
		onChipGroupChange(selectedId) {
			if (!this.contextChange) {
				this.dispatchAddSelectedItemId(selectedId);
			}

			this.contextChange = false;
		},
		dispatchUpdateItemData(item) {
			store.dispatch('pricePlans/updatePricePlanItemData', {
				type: PRICE_PLAN_TYPE.ACCESS,
				payload: item,
			});
		},
		dispatchUpdateItemsData(items) {
			store.dispatch('pricePlans/updatePricePlanItemsData', {
				type: PRICE_PLAN_TYPE.ACCESS,
				payload: items,
			});
		},
		dispatchAddSelectedItemId(id) {
			store.dispatch('pricePlans/addPricePlanSelectedItemId', {
				type: PRICE_PLAN_TYPE.ACCESS,
				id,
			});
		},
	},
};
</script>

<style scoped></style>
