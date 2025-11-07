<template>
	<entity-list
		permission-type="Promotion"
		hide-creation-button
		:auto-inject-actions="false"
		:enable-advanced-filters="false"
		:parent-entity-id="parentEntityId"
	/>
</template>

<script lang="ts">
import { Component, Vue, Prop } from 'vue-property-decorator';
import EntityList from '@/components/commons/EntityList.vue';

@Component({
	components: {
		EntityList,
	},
})
export default class PromosAndDiscountsListViewComponent extends Vue {
	@Prop({ type: Object })
	public readonly partner!: any;

	@Prop({ type: String })
	public readonly parentEntityId!: any;
}
</script>

<style scoped></style>
