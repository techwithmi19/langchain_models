<template>
	<v-card class="px-8 py-4">
		<entity-form
			details-fields-name="formSLOConfiguration"
			:input-entity="offering"
			disable-actions
		>
			<template v-slot:custom.view.categories="{ entityToView: { categories } }">
				<div v-for="item in categories" :key="item.id">
					{{ item.name }}
				</div>
			</template>
		</entity-form>
	</v-card>
</template>

<script>
import EntityForm from '@/components/commons/EntityForm';

export default {
	name: 'SecondLevelOfferingConfigurationViewComponent',
	components: { EntityForm },
	props: {
		offering: {
			type: Object,
		},
		parentEntityId: {
			type: String,
		},
	},
};
</script>

<style scoped></style>
