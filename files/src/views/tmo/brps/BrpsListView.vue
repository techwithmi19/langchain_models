<template>
	<v-container fluid>
		<v-row>
			<v-col class="d-flex flex-row align-center">
				<dashboard-view-header :title-override="$t('app.label.tmo.BRPS')" />
			</v-col>
		</v-row>
		<v-row>
			<v-col>
				<entity-list
					permission-type="Brps"
					hide-creation-button
					:auto-inject-actions="false"
					:hide-modify-actions="true"
				>
				</entity-list>
			</v-col>
		</v-row>
	</v-container>
</template>

<script>
import EntityList from '@/components/commons/EntityList';
import DashboardViewHeader from '@/components/commons/utils/DashboardViewHeader';
import { mapGetters } from 'vuex';
export default {
	name: 'BrpsListView',
	components: { EntityList, DashboardViewHeader },
	computed: {
		...mapGetters('dictionary', ['getDictionaryListValueText']),
	},
};
</script>

<style scoped></style>
