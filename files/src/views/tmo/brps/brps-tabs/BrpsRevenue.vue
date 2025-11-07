<template>
	<v-card class="px-5 py-5">
		<tmo-price-type-wrapper
			:items="chipsItems"
			:loading="chipsLoading"
			:selected-item-id="selected && selected.id"
			:disable-add-button="true"
			@chipGroupChange="onChipGroupChange"
		>
			<template v-if="!hasLoading">
				<template v-if="selectedList">
					<entity-list
						entity-table-config-name="headersBrpsRevenue"
						hide-creation-button
						:entities="selectedList"
						:auto-inject-actions="false"
						:card-wrapper="false"
						group-values-header-name="plansNames"
						hide-refresh-button
					/>
				</template>

				<div v-else class="pa-3 text-center blue-grey--text text--darken-1">
					{{ $t('app.label.NO_DATA') }}
				</div>
			</template>

			<template v-else>
				<tmo-loader :loading="hasLoading" />
			</template>
		</tmo-price-type-wrapper>
	</v-card>
</template>

<script>
import EntityList from '@/components/commons/EntityList.vue';
import TmoPriceTypeWrapper from '@/components/tmo/change-requests/wizard/price-plan/price-plan-wizard-steps/components/PriceTypeWrapper.vue';
import TmoLoader from '@/components/commons/tmo/TmoLoader.vue';
import moment from 'moment';
import { PRICE_PLAN_STATUSES } from '@/utils/mixins/enums/price/pricePlansEnum';
import Formatters from '@/utils/Formatters';
import { EventBus } from '@/plugins/event-bus';
import { v4 as uuid } from 'uuid';
import { RepositoryFactory } from '@/utils/repository/RepositoryFactory';
import { mapGetters } from 'vuex';
export default {
	name: 'BrpsRevenue.vue',
	components: { TmoPriceTypeWrapper, EntityList, TmoLoader },
	props: {
		id: {
			type: String,
		},
	},
	data() {
		return {
			entity: {},
			chipsLoading: false,
			chipsItems: [],
			selected: null,
			selectedList: null,
		};
	},
	watch: {
		selected: {
			handler(nextStep) {
				this.getDataTimeline(this.id, nextStep.heading);
			},
		},
	},
	computed: {
		...mapGetters('dictionary', ['getDictionaryListValueText']),
		...mapGetters('loadingState', ['hasLoading']),
	},
	created() {
		this.fetchEntity(this.id);
	},
	methods: {
		async fetchEntity(id) {
			try {
				await this.$store.dispatch('loadingState/addLoading');
				await this.fetchDataPriceTimelines(id);
			} catch (error) {
				EventBus.$emit('global-error', error);
			}
		},
		onChipGroupChange(selectedId) {
			this.selected = this.chipsItems.find((el) => el.id === selectedId);
		},

		setChipItems(items) {
			this.chipsItems = [
				...this.chipsItems,
				...items.map(({ validFrom, type, id, validTo }) => {
					const statusType = this.getStatuses(validFrom, validTo) ?? [];
					return {
						id: id,
						heading: validFrom,
						statuses: [{ value: id, text: statusType }],
						ppastartdat: this.$moment(validFrom).format(Formatters.DATE_FORMAT_VIEWONLY),
					};
				}),
			];
			this.selected =
				this.chipsItems.find((chip) => chip?.statuses[0]?.text === PRICE_PLAN_STATUSES.ACTIVE) ??
				this.chipsItems.find((chip) => chip?.statuses[0]?.text === PRICE_PLAN_STATUSES.FUTURE) ??
				this.chipsItems.find((chip) => chip?.statuses[0]?.text === PRICE_PLAN_STATUSES.EXPIRED) ??
				{};
		},
		async getDataTimeline(id, date) {
			try {
				await this.$store.dispatch('loadingState/addLoading');
				const { data: entity } = await RepositoryFactory.get('repoBrpsList').getBrpsRevenueData(
					id,
					date
				);

				this.selectedList = entity;
			} catch (error) {
				EventBus.$emit('global-error', error);
			} finally {
				await this.$store.dispatch('loadingState/deleteLoading');
			}
		},
		getStatuses(validFrom, validTo) {
			const today = moment().format(Formatters.DATE_FORMAT);
			const currentValidFromMomentDate = moment(validFrom).format(Formatters.DATE_FORMAT);
			const isValidFromBeforeOrEqualToday = moment(currentValidFromMomentDate).isSameOrBefore(
				today
			);
			const isValidToBeforeOrEqualToday = validTo && moment(validTo).isSameOrBefore(today);

			let status;

			if (isValidFromBeforeOrEqualToday && isValidToBeforeOrEqualToday) {
				status = PRICE_PLAN_STATUSES.EXPIRED;
			} else if (!isValidFromBeforeOrEqualToday) {
				status = PRICE_PLAN_STATUSES.FUTURE;
			} else {
				status = PRICE_PLAN_STATUSES.ACTIVE;
			}
			return status;
		},
		async fetchDataPriceTimelines(id) {
			try {
				this.chipsLoading = true;
				await this.$store.dispatch('loadingState/addLoading');
				const { data: entity } = await RepositoryFactory.get('repoBrpsList').getBrpsTimeline(id);
				this.setChipItems(
					entity?.timelineList?.map((el) => ({
						...el,
						id: uuid(),
					})) ?? []
				);
			} catch (error) {
				EventBus.$emit('global-error', error);
			} finally {
				this.chipsLoading = false;
			}
		},
	},
};
</script>

<style scoped></style>
