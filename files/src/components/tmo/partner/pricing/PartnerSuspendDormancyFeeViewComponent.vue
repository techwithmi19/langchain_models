<template>
	<v-card class="px-5 py-5">
		<tmo-price-type-wrapper
			:items="chipsItems"
			:loading="chipsLoading"
			:selected-item-id="selectedEntity && selectedEntity.fakeId"
			:show-duplicate-action="false"
			:disable-add-button="true"
			@chipGroupChange="onChipGroupChange"
		>
			<template v-if="!dataLoading">
				<template v-if="selectedEntity">
					<entity-form
						v-if="selectedEntity"
						ref="entityForm"
						disable-controls
						details-fields-name="formViewChangeRequestSuspendDormancyFee"
						:input-entity="selectedEntity"
						:action-override="actionOverride"
						:default-values-locked="false"
						:read-only-cols="2"
						:dynamic-disable-function="dynamicDisableFunction"
						:dynamic-hide-config="dynamicHideConfig"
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
import TmoPriceTypeWrapper from '@/components/tmo/change-requests/wizard/price-plan/price-plan-wizard-steps/components/PriceTypeWrapper';
import {
	MAP_PRICE_PLAN_STATUSES_TO_FORM_STATE,
	PRICE_PLAN_STATUSES,
	PRICE_PLAN_TYPE,
} from '@/utils/mixins/enums/price/pricePlansEnum';
import { mapGetters } from 'vuex';
import Formatters from '@/utils/Formatters';
import { EventBus } from '@/plugins/event-bus';
import { RepositoryFactory } from '@/utils/repository/RepositoryFactory';
import { v4 as uuid } from 'uuid';
import { transformToNormalizedRecord } from '@/utils/helpers/transform.helper';
import moment from 'moment';
import TmoLoader from '@/components/commons/tmo/TmoLoader';
import EntityForm from '@/components/commons/EntityForm';
import store from '@/store/store';
import { compareStrings } from '@/utils/helpers/compare.helper';
import { isEmpty } from 'lodash-es';

export default {
	name: 'PartnerSuspendDormancyFeeViewComponent',
	components: { TmoPriceTypeWrapper, TmoLoader, EntityForm },
	computed: {
		...mapGetters('partnerLevel', [
			'getPricePlanSelectedItem',
			'getPricePlanActiveItemId',
			'getRbmBillingAccountNum',
			'getSuspendFeeId',
			'getPricePlanItems',
		]),
		selectedEntity() {
			return this.getPricePlanSelectedItem(PRICE_PLAN_TYPE.SUSPEND_DORMANCY_FEE);
		},
		showActions() {
			return !this.chipsLoading && !this.dataLoading && this.selectedEntity?.fakeId;
		},
		actionOverride() {
			const selectedEntityStatus = this.selectedEntity?.status?.toUpperCase();
			return selectedEntityStatus && MAP_PRICE_PLAN_STATUSES_TO_FORM_STATE[selectedEntityStatus];
		},
		dynamicHideConfig() {
			return {
				['overrideCodeTaxCategory']: () => false,
				['overrideCategory']: () => false,
			};
		},
	},
	props: {
		parentEntityId: {
			type: String,
		},
	},
	data() {
		return {
			chipsItems: [],
			chipsLoading: false,
			dataLoading: false,
			isSuspend: false,
		};
	},
	watch: {
		selectedEntity(selectedEntity) {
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
		},
	},
	activated() {
		this.initPricePlanConfiguration();
	},
	deactivated() {
		this.chipsItems = [];
		this.$store.dispatch(
			'partnerLevel/removePricePlanItemsData',
			PRICE_PLAN_TYPE.SUSPEND_DORMANCY_FEE
		);
	},
	created() {
		this.initPricePlanConfiguration();
	},
	beforeDestroy() {
		this.$store.dispatch(
			'partnerLevel/removePricePlanItemsData',
			PRICE_PLAN_TYPE.SUSPEND_DORMANCY_FEE
		);
	},
	methods: {
		async initPricePlanConfiguration() {
			try {
				const partnerRates = await this.fetchTimeline();

				this.setConfiguration(partnerRates);
			} catch (e) {
				EventBus.$emit('global-error', e);
			}
		},
		async updateRateData(entity) {
			// if data already has been fetched => return
			if (entity?.isDataFetched !== false) {
				return;
			}
			const suspendFee = await this.fetchSuspendFee(entity);

			const updatedEntity = { ...entity, ...suspendFee, isDataFetched: true };
			this.dispatchUpdateSuspendFeeItemData({
				...updatedEntity,
				fakeId: updatedEntity.fakeId,
				validFrom: entity.validFrom,
			});
		},
		async fetchTimeline() {
			try {
				this.chipsLoading = true;

				const { data: timelineDataSuspend } = await RepositoryFactory.get(
					'repoPricePlanList'
				).getSuspendFeeTimeline(this.parentEntityId, this.getRbmBillingAccountNum);

				if (isEmpty(timelineDataSuspend?.timelineList)) {
					const { data: timelineDataDormancy } = await RepositoryFactory.get(
						'repoPricePlanList'
					).getDormancyFeeTimeline(this.parentEntityId, this.getRbmBillingAccountNum);
					this.isSuspend = false;
					return timelineDataDormancy?.timelineList;
				} else {
					this.isSuspend = true;
					return timelineDataSuspend?.timelineList;
				}
			} catch (e) {
				console.warn(e);
				EventBus.$emit('global-error', e);
			} finally {
				this.chipsLoading = false;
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
					isDataFetched: false,
				};
			});
		},
		async fetchSuspendFee(entity) {
			this.dataLoading = true;
			try {
				//TODO refactor this condition. This was implemented because when switching partners Vue was calling N number of partners this request
				//By blocking it with the route ID, it only calls it once and with the expected ID
				if (this.$route.params.id === this.parentEntityId) {
					if (this.isSuspend) {
						const { data: suspendFee } = await RepositoryFactory.get(
							'repoSuspendFee'
						).getSuspendFeeRate(this.parentEntityId, entity.validFrom);
						if (suspendFee?.[0]) {
							return suspendFee?.[0];
						}
					} else {
						const { data: dormancyFee } = await RepositoryFactory.get(
							'repoPricePlanList'
						).getDormancyFeeRates(this.parentEntityId, entity.validFrom);
						if (dormancyFee?.[0]) {
							return dormancyFee?.[0];
						}
					}
				}
			} catch (e) {
				EventBus.$emit('global-error', e);
			} finally {
				this.dataLoading = false;
			}
		},
		dynamicDisableFunction() {
			return this.selectedEntity.status === PRICE_PLAN_STATUSES.DELETED;
		},
		setConfiguration(partnerRates) {
			const preparedTimeline = partnerRates ? this.getPreparedTimeline(partnerRates) : [];

			const activeRateId =
				preparedTimeline.filter((rate) => rate.status === PRICE_PLAN_STATUSES.ACTIVE)[0]?.fakeId ??
				preparedTimeline[0]?.fakeId;

			this.dispatchUpdateSuspendFeeItemsData(
				transformToNormalizedRecord(preparedTimeline, 'fakeId')
			);
			this.dispatchAddSelectedItemId(activeRateId);

			const chips = preparedTimeline.map((rate) => {
				return {
					id: rate.fakeId,
					heading: rate.validFrom,
					statuses: [{ value: rate.status, text: rate.status }],
				};
			});

			this.setChipsItems(chips);
		},
		setChipsItems(newItems) {
			this.chipsItems = [...this.chipsItems, ...newItems];
		},
		onChipGroupChange(selectedId) {
			this.dispatchAddSelectedItemId(selectedId);
		},
		dispatchAddSelectedItemId(id) {
			store.dispatch('partnerLevel/addPricePlanSelectedItemId', {
				type: PRICE_PLAN_TYPE.SUSPEND_DORMANCY_FEE,
				id,
			});
		},
		dispatchUpdateSuspendFeeItemsData(items) {
			store.dispatch('partnerLevel/updatePricePlanItemsData', {
				type: PRICE_PLAN_TYPE.SUSPEND_DORMANCY_FEE,
				payload: items,
			});
		},
		dispatchUpdateSuspendFeeItemData(item) {
			store.dispatch('partnerLevel/updatePricePlanItemData', {
				type: PRICE_PLAN_TYPE.SUSPEND_DORMANCY_FEE,
				payload: item,
			});
		},
	},
};
</script>

<style scoped></style>
