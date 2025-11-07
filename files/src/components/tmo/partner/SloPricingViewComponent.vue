<template>
	<v-container fluid>
		<v-row>
			<v-col>
				<entity-details-view-header :entity="entity" :enable-history="false" />
			</v-col>
		</v-row>

		<v-row>
			<v-col>
				<v-card elevation="1" class="px-8 py-4">
					<template>
						<span class="tmo-typography-15px-medium">
							{{ $t('app.label.tmo.SLO_PRICE_PLAN_PARAMETERS') }}
						</span>
						<entity-form
							disable-actions
							details-fields-name="formSLOPricePlan"
							:dynamic-hide-config="hideNullifyConfig"
							:input-entity="entity"
							:read-only-cols="2"
						>
							<template
								v-slot:custom.view.tloPricePlansAssociation="{
									entityToView: { tloPricePlansAssociation },
								}"
							>
								<div v-for="item in tloPricePlansAssociation" :key="item.id">
									{{ item.name }}
								</div>
								<template
									v-if="tloPricePlansAssociation === null || tloPricePlansAssociation === undefined"
									>—</template
								>
							</template>
							<template v-slot:custom.view.invoiceLineItem="{ entityToView: { invoiceLineItem } }">
								<div v-for="item in invoiceLineItem" :key="item">
									{{ item }}
								</div>
							</template>
						</entity-form>
					</template>
					<v-divider class="mt-4 mb-4" />
					<template>
						<span class="tmo-typography-15px-medium mb-4">
							{{ $t('app.label.tmo.SLO_PRICING_CONFIGURATION') }}
						</span>
						<tmo-price-type-wrapper
							:items="chipsItems"
							:loading="chipsLoading"
							:selected-item-id="selected && selected.id"
							:disable-add-button="true"
							@chipGroupChange="onChipGroupChange"
						>
							<template v-if="!hasLoading">
								<template v-if="selectedForm">
									<entity-form
										details-fields-name="formSLOPricePlanConfiguration"
										:input-entity="selectedForm"
										disable-actions
									/>
								</template>
							</template>
						</tmo-price-type-wrapper>
					</template>
				</v-card>
			</v-col>
		</v-row>
		<template>
			<tmo-loader :loading="hasLoading" bigger />
		</template>
	</v-container>
</template>

<script>
import TmoLoader from '@/components/commons/tmo/TmoLoader';
import EntityForm from '@/components/commons/EntityForm';
import TmoPriceTypeWrapper from '@/components/tmo/change-requests/wizard/price-plan/price-plan-wizard-steps/components/PriceTypeWrapper';
import EntityDetailsViewHeader from '@/components/commons/EntityDetailsViewHeader';
import { RepositoryFactory } from '@/utils/repository/RepositoryFactory';
import { EventBus } from '@/plugins/event-bus';
import Formatters from '@/utils/Formatters';
import { mapGetters } from 'vuex';
import { v4 as uuid } from 'uuid';
import moment from 'moment';
import { PRICE_PLAN_STATUSES } from '@/utils/mixins/enums/price/pricePlansEnum';
export default {
	name: 'SloPricingViewComponent',
	components: { EntityForm, EntityDetailsViewHeader, TmoPriceTypeWrapper, TmoLoader },

	props: {
		id: {
			type: String,
		},
		ppaID: {
			type: Number,
		},
	},
	computed: {
		...mapGetters('loadingState', ['hasLoading']),
		...mapGetters('pricePlans', ['getViewPartnerId']),
		hideNullifyConfig() {
			return {
				invoiceLineItem: (entity) => (entity?.invoiceLineItem ? true : false),
			};
		},
	},
	watch: {
		selected: {
			handler(nextStep) {
				this.getDataTimeline(this.id, nextStep.heading);
			},
		},
	},
	data() {
		return {
			entity: {},
			chipsLoading: false,
			chipsItems: [],
			selected: null,
			selectedForm: null,
		};
	},
	created() {
		this.fetchEntity();
	},
	methods: {
		async fetchEntity() {
			try {
				await this.$store.dispatch('loadingState/addLoading');
				const { data: entity } = await RepositoryFactory.get('repoSloPricePlan').getSloView(
					this.id,
					this.ppaID
				);

				this.entity = entity;
				await this.$store.dispatch('catalog/setContextEntity', {
					id: this.id,
					value: this.entity,
				});
				this.fetchDataPriceTimelines();
			} catch (error) {
				EventBus.$emit('global-error', error);
			}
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
			this.selected = this.chipsItems[0];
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
		onChipGroupChange(selectedId) {
			this.selected = this.chipsItems.find((el) => el.id === selectedId);
		},
		async getDataTimeline(id, date) {
			try {
				await this.$store.dispatch('loadingState/addLoading');
				const { data: entity } = await RepositoryFactory.get('repoSloPricePlan').getSloTimeline(
					id,
					date,
					this.ppaID
				);
				this.selectedForm = entity;
				await this.$store.dispatch('loadingState/deleteLoading');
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
					this.getViewPartnerId,
					this.entity.ratingAccountnum,
					this.entity.ratingAccountTariffid,
					this.entity.ppaID,
					true
				);

				this.setChipItems(
					priceRates?.timelineList?.map((el) => ({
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
		},
	},
};
</script>

<style scoped>
>>> .v-progress-circular {
	bottom: 300px;
}
</style>
