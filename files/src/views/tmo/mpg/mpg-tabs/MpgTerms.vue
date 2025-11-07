<template>
	<v-container fluid>
		<tmo-price-type-wrapper
			class="card"
			:items="chipsItems"
			:loading="chipsLoading"
			:selected-item-id="selected && selected.id"
			:disable-add-button="true"
			@chipGroupChange="onChipGroupChange"
		>
			<template v-if="!hasLoading">
				<template v-if="selectedForm">
					<v-expansion-panels
						class="tmo-expansion-panel__panels"
						v-model="panels"
						multiple
						accordion
					>
						<v-expansion-panel v-for="(panel, index) in panelMetaData" :key="index">
							<v-expansion-panel-header class="tmo-expansion-panel__header">
								{{ panel.title }}
								<entity-form-field-hint
									class="pb-1"
									v-if="panel.tooltipMessageCode"
									:formField="{
										tooltipMessageCode: panel.tooltipMessageCode,
									}"
								></entity-form-field-hint>
							</v-expansion-panel-header>
							<v-expansion-panel-content>
								<entity-form
									:details-fields-name="panel.configuration"
									:input-entity="selectedForm"
									:read-only-cols="panel.cols"
									disable-actions
								>
									<template v-slot:custom.view.disclaimer="{ entityToView }">
										<div v-if="entityToView?.disclaimer?.length">
											<v-row v-for="(disclaimer, index) in entityToView?.disclaimer" :key="index">
												<v-col>
													<div class="tmo-typography-13px-regular">
														{{ displayDisclaimer(disclaimer) || '&mdash;' }}
													</div>
												</v-col>
											</v-row>
										</div>
										<div v-else>&mdash;</div>
									</template>
								</entity-form>
							</v-expansion-panel-content>
						</v-expansion-panel>
					</v-expansion-panels>
				</template>
			</template>
		</tmo-price-type-wrapper>
		<template>
			<tmo-loader :loading="hasLoading" bigger />
		</template>
	</v-container>
</template>

<script>
import EntityForm from '@/components/commons/EntityForm';
import TmoLoader from '@/components/commons/tmo/TmoLoader';
import TmoPriceTypeWrapper from '@/components/tmo/change-requests/wizard/price-plan/price-plan-wizard-steps/components/PriceTypeWrapper';
import moment from 'moment';
import { PRICE_PLAN_STATUSES } from '@/utils/mixins/enums/price/pricePlansEnum';
import Formatters from '@/utils/Formatters';
import { EventBus } from '@/plugins/event-bus';
import { MPG_DISCLAIMER_ID } from '@/utils/mixins/enums/tmo/mpg';
import { v4 as uuid } from 'uuid';
import EntityFormFieldHint from '@/components/commons/EntityFormFieldHint';
import { RepositoryFactory } from '@/utils/repository/RepositoryFactory';
import { mapGetters } from 'vuex';
export default {
	name: 'MpgTerms',
	components: { TmoPriceTypeWrapper, EntityForm, TmoLoader, EntityFormFieldHint },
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
			selectedForm: null,
			panels: [0, 1, 2, 3, 4],
			panelMetaData: [
				{
					title: this.$t('app.label.tmo.MPG_OVERVIEW'),
					configuration: 'formMpgOverviewView',
					cols: 3,
				},
				{
					title: this.$t('app.label.tmo.EARLY_TERMINATION_FEE'),
					configuration: 'formMpgEarlyTerminationFeeView',
					cols: 3,
				},
				{
					title: this.$t('app.label.tmo.SHORTFALL'),
					configuration: 'formMpgShortfallView',
					cols: 3,
				},
				{
					title: this.$t('app.label.HISTORY'),
					configuration: 'formMpgHistoryView',
					cols: 2,
				},
				{
					title: this.$t('app.label.tmo.DISCLAIMER'),
					tooltipMessageCode: this.$t('app.tooltip.view.DISCLAIMER'),
					configuration: 'formMpgDisclaimerView',
					cols: 1,
				},
			],
		};
	},
	watch: {
		selected: {
			handler(nextStep) {
				this.getDataTimeline(this.id, nextStep.heading);
				this.getHeaderData(this.id);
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
		displayDisclaimer(disclaimer) {
			if (
				disclaimer?.id === MPG_DISCLAIMER_ID.HISTORICAl_DISCLAIMER &&
				!this.selectedForm?.historicalAttainedAmount
			) {
				return;
			}
			return disclaimer?.name;
		},
		prepareRoute() {
			return 'mpg-wizard-view';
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
				const { data: entity } = await RepositoryFactory.get('repoMpgList').getMpgData(id, date);

				this.selectedForm = entity;
			} catch (error) {
				EventBus.$emit('global-error', error);
			} finally {
				await this.$store.dispatch('loadingState/deleteLoading');
			}
		},
		async getHeaderData(id) {
			try {
				await this.$store.dispatch('loadingState/addLoading');
				const { data: entity } = await RepositoryFactory.get('repoMpgList').getMpgHeader(id);
				this.$emit('headerData', entity);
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
				const { data: entity } = await RepositoryFactory.get('repoMpgList').getMpgTimeline(id);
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

<style scoped lang="scss">
.card {
	background-color: white;
	border-radius: 10px;
	padding: 10px;
}
.tmo-expansion-panel {
	&__panels {
		border: 0px;
		box-shadow: 0 0px 0px;
		z-index: 0;
		position: static;
	}

	&__header {
		font-weight: 600;
		font-size: 15px;
		line-height: 22px;
	}
}
.tmo-expansion-panel__panels .v-expansion-panel:last-child :deep(.value-col:last-child) {
	max-width: 100% !important;
}
</style>
