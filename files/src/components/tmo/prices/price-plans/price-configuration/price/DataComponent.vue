<template>
	<v-card class="px-5 py-5">
		<tmo-price-type-wrapper
			:items="chipsItems"
			:loading="chipsLoading"
			:selected-item-id="selectedId"
			:heading="computedPricePlanHeading"
			:disable-add-button="true"
			@chipGroupChange="onChipGroupChange"
		>
			<template v-if="!dataLoading">
				<template v-if="currentRatePlan && currentRatePlan.fakeId">
					<template v-if="isTierPricing">
						<v-card-title>{{ $t('app.label.tmo.TIER_PRICING') }}</v-card-title>

						<entity-form
							details-fields-name="formDataViewPricePlan"
							:input-entity="currentRatePlan"
							disable-actions
						/>

						<entity-list
							v-if="currentRatePlan && currentRatePlan.tierPricing"
							hide-creation-button
							entity-table-config-name="headersTierPricing"
							:entities="currentRatePlan.tierPricing"
							:auto-inject-actions="false"
						/>
					</template>

					<template v-else>
						<entity-list
							v-if="currentRatePlan && currentRatePlan.pricing"
							hide-creation-button
							entity-table-config-name="headersStandardPricing"
							:entities="currentRatePlan.pricing"
							:auto-inject-actions="false"
							:card-wrapper="false"
							:layout-fixed="false"
						>
							<template v-slot:customTableCol="{ entity, customHeader }">
								<template
									v-if="
										customHeader.value === 'mrcIncdOverage' &&
										entity.pricingType.includes('Included Usage')
									"
								>
									{{ entity.mrcIncdOverage + ' ' + getFixedOverageUnit(entity.overageUnit) }}
								</template>
								<template
									v-else-if="
										customHeader.value === 'overageCharge' &&
										entity.pricingType.includes('Included Usage')
									"
								>
									{{ entity.charge + '/' + entity.measurement }}
								</template>
								<template
									v-else-if="
										customHeader.value === 'charge' &&
										!entity.pricingType.includes('Included Usage')
									"
								>
									{{ entity.charge + '/' + entity.measurement }}
								</template>
								<template v-else>-</template>
							</template>
						</entity-list>
					</template>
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
import Formatters from '@/utils/Formatters';
import EntityList from '@/components/commons/EntityList';
import TmoPriceTypeWrapper from '@/components/tmo/change-requests/wizard/price-plan/price-plan-wizard-steps/components/PriceTypeWrapper';
import {
	PRICE_PLAN_STATUSES,
	PRICE_PLAN_TYPE,
	PRICE_PLAN_TYPE_MAPPING_TO_API,
	PRICING_CATEGORY,
} from '@/utils/mixins/enums/price/pricePlansEnum';
import { mapGetters } from 'vuex';
import { compareStrings, isSameMomentDay } from '@/utils/helpers/compare.helper';
import moment from 'moment';
import { v4 as uuidv4 } from 'uuid';
import { cloneDeep, isEmpty } from 'lodash-es';
import TmoLoader from '@/components/commons/tmo/TmoLoader';
import PricingMixin from '@/components/tmo/prices/mixins/PricingMixin';

export default {
	name: 'DataComponent',
	components: {
		EntityForm,
		EntityList,
		TmoPriceTypeWrapper,
		TmoLoader,
	},
	mixins: [PricingMixin],
	data() {
		return {
			chipsItems: [],
			chipsLoading: false,
			dataLoading: false,
			PRICE_TYPE: PRICE_PLAN_TYPE.DATA,
			initPricePlanId: null,
		};
	},
	computed: {
		...mapGetters('pricePlans', [
			'getPricePlanSelectedItem',
			'getRatingAccount',
			'getPricePlanId',
			'getTransactionId',
			'getDataItemById',
			'getSelectedItemId',
			'getPenaltyFee',
		]),
		...mapGetters('config', ['getSystemInfo']),
		selectedId() {
			return this.initPricePlanId === this.getPricePlanId
				? this.getSelectedItemId(this.PRICE_TYPE)
				: null;
		},
		currentRatePlan() {
			return this.getDataItemById(this.PRICE_TYPE, this.selectedId) ?? {};
		},
		computedPricePlanHeading() {
			return this.currentRatePlan.pricingCategory;
		},
		isTierPricing() {
			return this.currentRatePlan?.pricingCategory === PRICING_CATEGORY.TIER_PRICING;
		},
		ratePlanData() {
			const priceRate = cloneDeep(this.currentRatePlan);

			const { pricingCategory, validFrom, tierPricing, pricing } = priceRate;

			if (PRICING_CATEGORY.STANDARD_PRICING === pricingCategory) {
				return { pricingCategory, validFrom, pricing };
			}
			return { pricingCategory, validFrom, tierPricing, form: priceRate };
		},
		isActiveStatus() {
			if (!this.ratePlanStatus) {
				//TODO: fix, it happened because I don't set status for partner items
				return true;
			}
			return [
				PRICE_PLAN_STATUSES.ACTIVE,
				PRICE_PLAN_STATUSES.EXPIRED,
				PRICE_PLAN_STATUSES.FUTURE,
			].includes(this.ratePlanStatus);
		},
		ratePlanStatus() {
			return this.currentRatePlan?.status;
		},
	},
	created() {
		this.initDataPricePlanConfiguration();
	},
	methods: {
		async initDataPricePlanConfiguration() {
			try {
				this.initPricePlanId = this.getPricePlanId;

				const timelineList = await this.fetchDataPriceTimelines();

				const dataWithStatuses = this.getPartnerDataWithStatuses(timelineList) ?? [];

				const { validFrom, id, pricingCategory } =
					dataWithStatuses.find(({ status }) => PRICE_PLAN_STATUSES.ACTIVE === status) ?? {};

				this.setChipItems([...dataWithStatuses]);
				this.setDataRatePlanId(id);

				const pricePlans = await this.fetchSelectedRatePlan(validFrom);

				const isStandardPricing = PRICING_CATEGORY.STANDARD_PRICING === pricingCategory;

				this.setDataRatePlan({
					validFrom,
					pricingCategory: isStandardPricing
						? PRICING_CATEGORY.STANDARD_PRICING
						: PRICING_CATEGORY.TIER_PRICING,
					fakeId: id,
				});

				if (!isEmpty(pricePlans)) {
					let payload;
					if (isStandardPricing) {
						payload = {
							pricing: pricePlans,
							validFrom,
							pricingCategory: PRICING_CATEGORY.STANDARD_PRICING,
							fakeId: id,
						};
					} else {
						const tierPrice = pricePlans[0];
						payload = {
							...tierPrice,
							fakeId: id,
						};
					}
					this.setDataRatePlan(payload);
				}
			} catch (error) {
				EventBus.$emit('global-error', error);
			}
		},
		async fetchDataPriceTimelines() {
			try {
				this.chipsLoading = true;

				const { data: priceRates } = await RepositoryFactory.get(
					'repoPricePlanList'
				).getPricePlanTimeline(
					this.getTransactionId,
					this.getRatingAccount.num,
					this.getRatingAccount.tariffId,
					PRICE_PLAN_TYPE_MAPPING_TO_API.DATA,
					false,
					this.getPenaltyFee
				);

				return (
					priceRates?.timelineList?.map((el) => ({
						...el,
						id: uuidv4(),
						pricingCategory:
							el.type === 'Tier'
								? PRICING_CATEGORY.TIER_PRICING
								: PRICING_CATEGORY.STANDARD_PRICING,
					})) ?? []
				);
			} catch (error) {
				EventBus.$emit('global-error', error);
			} finally {
				this.chipsLoading = false;
			}
		},
		async fetchSelectedRatePlan(validFrom) {
			try {
				this.dataLoading = true;

				const { data: activeRatePlan } = await RepositoryFactory.get(
					'repoPricePlanList'
				).getPricePlanRates(
					this.PRICE_TYPE.toUpperCase(),
					this.getPricePlanId,
					validFrom,
					this.getPenaltyFee
				);

				let data;
				if (activeRatePlan?.[0]?.simpleRatePlanList) {
					data = activeRatePlan[0].simpleRatePlanList;
				}
				if (activeRatePlan?.[0]?.tierPricingList) {
					data = activeRatePlan[0].tierPricingList;
				}
				if (activeRatePlan?.[0]?.ratePlanList) {
					data = activeRatePlan[0].ratePlanList;
				}
				if (data) {
					data.map((d) => {
						if (d.pricingType === 'Overage') {
							d.pricingType = `Included Usage |  ${d.isNonPooled ? 'Non Pooled' : 'Pooled'}`;
						}
						if (d.customizedPricing) {
							d.pricingName = 'Customized';
						}
						d.eventClassCostBand = d.eventClassCostBandCombinations?.map(
							(x) => x.eventClass.name + (x?.costBand?.name ? ' | ' + x.costBand.name : '')
						);
					});
					return data;
				}
				return [];
			} catch (error) {
				EventBus.$emit('global-error', error);
			} finally {
				this.dataLoading = false;
			}
		},
		getPartnerDataWithStatuses(partnerData) {
			moment?.tz?.setDefault(this.getSystemInfo?.timeZone);
			const copiedData = cloneDeep(partnerData);
			const sortedRates = copiedData?.sort((a, b) => compareStrings(a.validFrom, b.validFrom));

			const today = moment().format(Formatters.DATE_FORMAT);

			let isActive = false;
			return sortedRates?.map((rate, index, rates) => {
				const currentValidFromMomentDate = moment(rate.validFrom).format(Formatters.DATE_FORMAT);
				const nextValidFromMomentDate =
					rates[index + 1] && moment(rates[index + 1].validFrom).format(Formatters.DATE_FORMAT);

				const isSameDay = isSameMomentDay(today, currentValidFromMomentDate);

				const currentIsBefore = moment(currentValidFromMomentDate).isBefore(today);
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

				return { ...rate, status };
			});
		},
		async onChipGroupChange(selectedId) {
			this.setDataRatePlanId(selectedId);

			const ratePlan = cloneDeep(this.currentRatePlan);

			if (isEmpty(ratePlan)) {
				const { heading, statuses } = this.chipsItems.find(({ id }) => id === selectedId);

				const isStandardPricing = statuses
					.map((el) => el.value)
					.find((value) => PRICING_CATEGORY.STANDARD_PRICING === value);

				this.setDataRatePlan({
					validFrom: heading,
					pricingCategory: isStandardPricing
						? PRICING_CATEGORY.STANDARD_PRICING
						: PRICING_CATEGORY.TIER_PRICING,
					fakeId: selectedId,
				});

				try {
					const currentRatePlan = await this.fetchSelectedRatePlan(heading);

					if (!isEmpty(currentRatePlan)) {
						let payload;

						if (isStandardPricing) {
							payload = {
								pricing: currentRatePlan,
								validFrom: heading,
								pricingCategory: PRICING_CATEGORY.STANDARD_PRICING,
								fakeId: selectedId,
							};
						} else {
							const tierPrice = currentRatePlan[0];
							payload = { ...tierPrice, fakeId: selectedId };
						}

						this.setDataRatePlan(payload);
					}
				} catch (error) {
					EventBus.$emit('global-error', error);
				}
			}
		},
		setDataRatePlan(payload) {
			this.$store.dispatch('pricePlans/addDataItemData', { type: this.PRICE_TYPE, payload });
		},
		setDataRatePlanId(id) {
			this.$store.dispatch('pricePlans/addPricePlanSelectedItemId', {
				type: this.PRICE_TYPE,
				id,
			});
		},
		setChipItems(items) {
			this.chipsItems = [
				...this.chipsItems,
				...items.map(({ id, status, pricingCategory, validFrom }) => {
					const statuses = [
						{ value: pricingCategory, text: pricingCategory },
						{ value: status, text: status },
					];
					return { id: id, heading: validFrom, statuses };
				}),
			];
		},
		setChipItem(status) {
			const { id, pricingCategory } = cloneDeep(this.currentRatePlan);
			const statuses = [
				{ value: pricingCategory, text: pricingCategory },
				{ value: status, text: status },
			];
			this.chipsItems = this.chipsItems.map((el) => (el.id === id ? { ...el, statuses } : el));
		},
		getNewChipItem({ fakeId, validFrom, pricingCategory }) {
			return [{ id: fakeId, validFrom, pricingCategory, status: PRICE_PLAN_STATUSES.NEW }];
		},
	},
};
</script>

<style scoped></style>
