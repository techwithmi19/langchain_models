<template>
	<v-card class="px-8 py-4">
		<v-container fluid>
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
							entity-table-config-name="headerCommitmentChargePeriod"
							:entities="selectedEntityList"
							:sub-items-headers="'headerChargePeriod'"
							:show-expand="true"
							:auto-inject-actions="false"
							:hide-modify-actions="true"
							:show-sum-in-footer="true"
							:footer-sum-label="$t('app.label.tmo.MPG_TOTAL')"
							:sum-value="'mpgValue'"
							:hide-column-filtering="true"
							:card-wrapper="false"
							:short-fall-charge="shortfallChargeSchedule"
							hide-creation-button
						/>
					</template>
				</template>
			</tmo-price-type-wrapper>
			<template>
				<tmo-loader :loading="hasLoading" bigger />
			</template>
		</v-container>
	</v-card>
</template>

<script lang="ts">
import { Component, Prop, Vue, Watch } from 'vue-property-decorator';
import { RepositoryFactory } from '@/utils/repository/RepositoryFactory';
import TmoLoader from '@/components/commons/tmo/TmoLoader.vue';
import TmoPriceTypeWrapper from '@/components/tmo/change-requests/wizard/price-plan/price-plan-wizard-steps/components/PriceTypeWrapper.vue';
import { EventBus } from '@/plugins/event-bus';
import Formatters from '@/utils/Formatters';
import moment from 'moment';
import { PRICE_PLAN_STATUSES } from '@/utils/mixins/enums/price/pricePlansEnum';
import { v4 as uuid } from 'uuid';
import { CATEGORY_NAMES } from '@/utils/mixins/enums/tmo/change-request-constants';
import { TimelineChip } from '@/models/TimelineChip.model';
import { namespace } from 'vuex-class';
import { TimelineItem } from '@/models/TimelineItem.model';
import EntityList from '@/components/commons/EntityList.vue';
import { MPG_PERIOD_TYPE } from '@/utils/mixins/enums/tmo/mpg';
const loadingState = namespace('loadingState');
@Component({
	components: { EntityList, TmoPriceTypeWrapper, TmoLoader },
})
export default class MpgCommitmentChargePeriodComponent extends Vue {
	@Prop() id!: string;

	@loadingState.Getter
	public hasLoading!: any;
	public selectedEntityList = [];
	public chipsLoading = false;
	public chipsItems: TimelineChip[] = [];
	public selected = {};
	public search: string | null = null;
	public shortfallChargeSchedule = MPG_PERIOD_TYPE.BOTH;

	@Watch('selected')
	selectedEntityChanged(selectedEntity: TimelineItem) {
		this.getCommitmentChargePeriod(this.id, selectedEntity.heading);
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
		}
	}
	async fetchDataPriceTimelines() {
		try {
			this.chipsLoading = true;
			await this.$store.dispatch('loadingState/addLoading');
			const { data: entity } = await RepositoryFactory.get('repoMpgList').getCommitmentTimeline(
				this.id
			);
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
	getStatuses(validFrom, validTo) {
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
	async getCommitmentChargePeriod(id, date) {
		try {
			await this.$store.dispatch('loadingState/addLoading');
			const { data } = await RepositoryFactory.get('repoMpgList').getCommitmentChargePeriod(
				id,
				date
			);
			data.map((x) => {
				if (!x.mpgValue) {
					x.mpgValue = x?.subItems?.flatMap((y) => y?.mpgValue).reduce((a, b) => a + b, 0);
				}
			});
			const { data: entity } = await RepositoryFactory.get('repoMpgList').getMpgData(id, date);
			this.shortfallChargeSchedule = entity?.shortfallChargeSchedule?.id;
			this.selectedEntityList = data;
		} catch (error) {
			EventBus.$emit('global-error', error);
		} finally {
			await this.$store.dispatch('loadingState/deleteLoading');
		}
	}
	onChipGroupChange(selectedId) {
		this.selected = this.chipsItems.find((el) => el.id === selectedId) ?? {};
	}
	public handleSearchInput(searchString): void {
		this.search = searchString;
	}
}
</script>

<style scoped></style>
