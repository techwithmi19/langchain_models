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
				<template v-if="selectedEntityList">
					<entity-list
						:entity-table-config-name="!isIotcc ? 'headersMpgQr' : 'headersMpgQrIotcc'"
						hide-creation-button
						:entities="selectedEntityList"
						:auto-inject-actions="false"
						:card-wrapper="false"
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

<script lang="ts">
import { Component, Vue, Prop, Watch } from 'vue-property-decorator';
import EntityList from '@/components/commons/EntityList.vue';
import TmoPriceTypeWrapper from '@/components/tmo/change-requests/wizard/price-plan/price-plan-wizard-steps/components/PriceTypeWrapper.vue';
import TmoLoader from '@/components/commons/tmo/TmoLoader.vue';
import { RepositoryFactory } from '@/utils/repository/RepositoryFactory';
import { EventBus } from '@/plugins/event-bus';
import { namespace } from 'vuex-class';
import { CATEGORY_NAMES } from '@/utils/mixins/enums/tmo/change-request-constants';
import { PRICE_PLAN_STATUSES } from '@/utils/mixins/enums/price/pricePlansEnum';
import moment from 'moment';
import { v4 as uuid } from 'uuid';
import Formatters from '@/utils/Formatters';
import { ChipModel } from '@/components/tmo/prices/price-plans/price-configuration/models/chipModel';
import { TimelineItem } from '@/models/TimelineItem.model';

const loadingState = namespace('loadingState');

@Component({
	components: {
		EntityList,
		TmoPriceTypeWrapper,
		TmoLoader,
	},
})
export default class MpgQualifyingRevenueComponent extends Vue {
	@Prop({ type: String })
	public readonly id!: string;

	@Prop({ type: Object })
	public readonly partnerCategory!: any;

	@loadingState.Getter
	public hasLoading!: boolean;

	public chipsLoading = true;
	public chipsItems: Array<ChipModel> = [];
	public selectedEntityList: any = [];
	public selected: TimelineItem = {};

	get isIotcc(): any {
		return (
			this.partnerCategory?.name === CATEGORY_NAMES.IOTCC ||
			this.selectedEntityList.some((el) => el.hasOwnProperty('ciscoRatePlan'))
		);
	}

	@Watch('selected')
	selectedEntityChanged(selectedEntity: TimelineItem) {
		this.getMpgQrDataPeriod(this.id, selectedEntity.heading);
	}

	async mounted() {
		await this.fetchTimeline();
	}

	async fetchTimeline() {
		try {
			await this.$store.dispatch('loadingState/addLoading');
			this.fetchDataPriceTimelines();
		} catch (error) {
			EventBus.$emit('global-error', error);
		} finally {
			await this.$store.dispatch('loadingState/deleteLoading');
		}
	}

	async fetchDataPriceTimelines() {
		try {
			this.chipsLoading = true;
			await this.$store.dispatch('loadingState/addLoading');
			const { data: entity } = await RepositoryFactory.get('repoMpgList').getMpgQrTimeline(this.id);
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
			await this.$store.dispatch('loadingState/deleteLoading');
		}
	}

	setChipItems(items) {
		this.chipsItems = [
			...this.chipsItems,
			...items.map(({ validFrom, id, validTo }) => {
				const statusType = this.getStatuses(validFrom, validTo) ?? [];
				return {
					id: id,
					heading: validFrom,
					statuses: [{ value: id, text: statusType }],
					ppastartdat: moment(validFrom).format(Formatters.DATE_FORMAT_VIEWONLY),
				};
			}),
		];
		this.selected =
			this.chipsItems.find((chip) => chip?.statuses[0]?.text === PRICE_PLAN_STATUSES.ACTIVE) ??
			this.chipsItems.find((chip) => chip?.statuses[0]?.text === PRICE_PLAN_STATUSES.FUTURE) ??
			this.chipsItems.find((chip) => chip?.statuses[0]?.text === PRICE_PLAN_STATUSES.EXPIRED) ??
			{};
	}

	getStatuses(validFrom: string, validTo: string) {
		const today = moment().format(Formatters.DATE_FORMAT);
		const currentValidFromMomentDate = moment(validFrom).format(Formatters.DATE_FORMAT);
		const isValidFromBeforeOrEqualToday = moment(currentValidFromMomentDate).isSameOrBefore(today);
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
	}

	async getMpgQrDataPeriod(id: string, date: string | undefined) {
		try {
			await this.$store.dispatch('loadingState/addLoading');
			const { data } = await RepositoryFactory.get('repoMpgList').getMpgQrListByDate(id, date);
			this.selectedEntityList = data;
		} catch (error) {
			EventBus.$emit('global-error', error);
		} finally {
			await this.$store.dispatch('loadingState/deleteLoading');
		}
	}

	onChipGroupChange(selectedId: string) {
		this.selected = this.chipsItems.find((el) => el.id === selectedId) ?? {};
	}
}
</script>

<style scoped></style>
