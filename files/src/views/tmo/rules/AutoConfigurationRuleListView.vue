<template>
	<v-container fluid>
		<v-row>
			<v-col class="d-flex flex-row align-center">
				<dashboard-view-header />
			</v-col>
		</v-row>
		<v-row>
			<v-col>
				<entity-list
					permission-type="AutoConfigurationRules"
					hide-creation-button
					:auto-inject-actions="false"
				/>
			</v-col>
		</v-row>
	</v-container>
</template>

<script>
import EntityList from '@/components/commons/EntityList';
import DashboardViewHeader from '@/components/commons/utils/DashboardViewHeader';

export default {
	name: 'AutoConfigurationRuleListView',
	components: {
		EntityList,
		DashboardViewHeader,
	},
};
</script>

<style scoped></style>
