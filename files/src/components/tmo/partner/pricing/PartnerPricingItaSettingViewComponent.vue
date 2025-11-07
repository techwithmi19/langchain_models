<template>
	<v-card class="px-5 py-5">
		<v-card-title class="tmo-reports-list__title tmo-typography-15px-medium">
			{{ $t('app.label.tmo.ITA_SETTINGS_PARAMETES') }}
		</v-card-title>
		<template>
			<entity-form
				details-fields-name="FormItaSettingView"
				:input-entity="itaResponse"
				disable-actions
			/>
		</template>
		<template v-if="itaType === 'IMSI from IMSI Ranges'">
			<v-expansion-panels multiple accordion>
				<v-expansion-panel>
					<v-expansion-panel-header>{{ $t('app.tab.tmo.IMSI_RANGES') }}</v-expansion-panel-header>
					<v-expansion-panel-content>
						<entity-data-table
							entity-headers-name="headerImsiRange"
							:entities="itaResponse.imsiRangeList"
							:show-header="false"
							:auto-inject-actions="false"
							hide-pagination
						/>
					</v-expansion-panel-content>
				</v-expansion-panel>
			</v-expansion-panels>
		</template>
	</v-card>
</template>

<script>
import EntityForm from '@/components/commons/EntityForm';
import { RepositoryFactory } from '@/utils/repository/RepositoryFactory';
import EntityDataTable from '@/components/commons/EntityDataTable';
import { IMSI_PRICE_PLAN_TYPE } from '@/utils/mixins/enums/price/pricePlansEnum';

export default {
	name: 'PartnerPricingItaSettingViewComponent',
	components: {
		EntityForm,
		EntityDataTable,
	},
	props: {
		partner: {
			type: Object,
		},
	},
	data() {
		return {
			itaType: null,
			itaResponse: null,
		};
	},
	mounted() {
		if (this.partner?.id) {
			this.getItaType();
		}
	},
	methods: {
		getItaType() {
			RepositoryFactory.get('repoitaImsiRangesDetails')
				.getItaDetails(this.partner?.id, this.partner?.rbmRatingAccountNbr, true)
				.then((response) => {
					if (response.data && response.data.length) {
						response.data[0].itaType =
							response.data[0].itaType === IMSI_PRICE_PLAN_TYPE.IMSI_FROM_RANGES
								? IMSI_PRICE_PLAN_TYPE.IMSI_FROM_IMSI_RANGES
								: response.data[0].itaType;
						this.itaResponse = response.data[0];
						this.itaType = response.data[0].itaType;
						if (this.itaType === IMSI_PRICE_PLAN_TYPE.IMSI_FROM_FILE) {
							this.itaResponse.fileFormat = 'IMSI, Price Plan, Attribute1, Attribute2';
						}
					}
				});
		},
	},
};
</script>

<style scoped></style>
