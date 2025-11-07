<template>
	<v-container v-if="ratePlan" fluid>
		<v-row>
			<v-col>
				<entity-details-view-header :entity="ratePlan" />
			</v-col>
		</v-row>
	</v-container>
	<entity-view-loader v-else />
</template>

<script>
import EntityDetailsViewHeader from '@/components/commons/EntityDetailsViewHeader';
import EntityViewLoader from '@/components/commons/EntityViewLoader';

export default {
	name: 'RatePlanDetailsViewComponent',
	components: {
		EntityDetailsViewHeader,
		EntityViewLoader,
	},
	props: {
		id: {
			type: String,
		},
	},
	data() {
		return {
			ratePlan: null,
		};
	},
	created() {
		this.ratePlan = {
			id: this.$route.params.id,
			name: this.$route.params.name,
			type: this.$route.params.type,
		}; // TODO: temporary solution, we will fetch this data from server
	},
};
</script>

<style scoped></style>
