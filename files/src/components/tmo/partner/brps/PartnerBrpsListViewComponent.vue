<template>
	<entity-list
		permission-type="BrpsPartner"
		hide-creation-button
		:auto-inject-actions="false"
		:parent-entity-id="parentEntityId"
	/>
</template>

<script lang="ts">
import { Component, Vue, Prop } from 'vue-property-decorator';
import EntityList from '@/components/commons/EntityList.vue';
import EntityRouterLink from '@/components/commons/EntityRouterLink.vue';

@Component({
	components: {
		EntityList,
		EntityRouterLink,
	},
})
export default class BrpsListViewComponent extends Vue {
	@Prop({ type: Object })
	public readonly partner!: any;

	@Prop({ type: String })
	public readonly parentEntityId!: string;
}
</script>

<style scoped></style>
