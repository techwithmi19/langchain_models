<template>
	<v-container fluid>
		<v-row>
			<v-col class="d-flex flex-row align-center">
				<dashboard-view-header :title-override="$t('app.label.tmo.PARTNER_ACCOUNTS')" />
			</v-col>
		</v-row>
		<v-row>
			<v-col>
				<entity-list
					permission-type="Partner"
					hide-creation-button
					:default-filters="defaultFilters"
					:show-print-action="true"
					:print-permission="PRINT_CONFIGURATION"
					:hide-modify-actions="true"
					@printDataTableItem="printDataTableItem"
				/>
			</v-col>
			<entity-print
				:showPrintDialog="showPrintDialog"
				:partnerId="partner?.id"
				:partnerName="partner?.partnerAlias"
				@close="showPrintDialog = false"
			/>
		</v-row>
	</v-container>
</template>

<script>
import EntityList from '@/components/commons/EntityList';
import EntityPrint from '@/components/commons/EntityPrint';
import DashboardViewHeader from '@/components/commons/utils/DashboardViewHeader';
import { PARTNER_ACCOUNT_STATUS } from '@/utils/mixins/enums/tmo/common-constants';
import { PERMISSION_KEYS_ENUM } from '@/utils/mixins/enums/permissions/permissionKeysEnum';

export default {
	name: 'PartnerListView',
	components: {
		EntityList,
		DashboardViewHeader,
		EntityPrint,
	},
	data() {
		return {
			showPrintDialog: false,
			PRINT_CONFIGURATION: PERMISSION_KEYS_ENUM.PRINT_CONFIGURATION,
			partner: null,
			defaultFilters: {
				filters: { partnerStatus: [PARTNER_ACCOUNT_STATUS.ACTIVE] },
				query: `partnerStatus=in=(${PARTNER_ACCOUNT_STATUS.ACTIVE})`,
			},
		};
	},
	methods: {
		printDataTableItem(entity) {
			this.partner = entity;
			this.showPrintDialog = true;
		},
	},
};
</script>

<style scoped></style>
