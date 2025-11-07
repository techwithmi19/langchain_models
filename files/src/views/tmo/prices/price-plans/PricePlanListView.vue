<template>
	<v-container fluid>
		<v-row>
			<v-col>
				<entity-list
					permission-type="PricePlans"
					hide-creation-button
					:auto-inject-actions="false"
					entity-repository-name="repoPricePlanList"
				/>
			</v-col>
		</v-row>
	</v-container>
</template>

<script>
import EntityList from '@/components/commons/EntityList';
export default {
	name: 'PricePlanListView',
	components: {
		EntityList,
	},
};
</script>

<style scoped></style>
