<template>
	<div class="tmo-reports-item">
		<v-list-item
			v-for="report in reports"
			:key="report.id"
			class="tmo-reports-item__list-item"
			:ripple="false"
			:value="report"
			:disabled="!allowed || disableReports || report.disableReport"
		>
			<v-list-item-action class="tmo-reports-item__switch">
				<v-switch
					inset
					dense
					:disabled="isDisabled(report)"
					:class="{ disabledSwitch: isDisabled(report) && !selectedReports.includes(report) }"
					:input-value="selectedReports.includes(report)"
					:ripple="false"
				></v-switch>
			</v-list-item-action>
			<v-list-item-content class="tmo-reports-item__list-item-content">
				<v-list-item-title class="tmo-reports-item tmo-typography-13px-regular">{{
					report.name
				}}</v-list-item-title>
			</v-list-item-content>
		</v-list-item>
	</div>
</template>

<script>
import { mapGetters } from 'vuex';
import { TAB_RESTRICTION_KEYS } from '@/utils/mixins/enums/permissions/permissionKeysEnum';

export default {
	name: 'ChangeRequestReportListComponent',
	props: {
		reports: {
			type: Array,
		},
		selectedReports: {
			type: Array,
		},
		disableReports: {
			type: Boolean,
		},
		isDecommissionPartner: {
			type: Boolean,
		},
	},
	computed: {
		...mapGetters('permission', ['isUserAllowedToClickButton']),
		allowed() {
			return this.isUserAllowedToClickButton('MODIFY-REPORTS', null, TAB_RESTRICTION_KEYS.REPORTS);
		},
	},
	methods: {
		isDisabled(report) {
			return (
				!this.allowed || this.disableReports || report.disableReport || this.isDecommissionPartner
			);
		},
	},
};
</script>

<style scoped lang="scss">
.tmo-reports-item {
	&__list-item {
		padding: 0;
		min-height: 20px;
		margin: 7px 0;
		width: fit-content;
	}

	&__switch {
		margin: 3px 17px 4px 4px !important;
		max-height: 42px !important;
	}

	.disabledSwitch.v-input--is-disabled {
		opacity: 1 !important;
	}

	.disabledSwitch .v-input--switch__track {
		background: #bdbdbd;
	}

	.disabledSwitch .v-input--switch__thumb {
		background: #bdbdbd;
	}

	&__list-item-content {
		padding: 0;
	}
}
</style>
