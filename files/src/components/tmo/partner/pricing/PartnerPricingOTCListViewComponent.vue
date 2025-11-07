<template>
	<entity-list
		permission-type="OTCInfo"
		hide-creation-button
		:auto-inject-actions="false"
		:enable-advanced-filters="false"
		:parent-entity-id="parentEntityId"
		:customFuseSearchOptions="customFuse"
	>
		<template v-slot:customTableCol="{ entity, customHeader }">
			<template v-if="customHeader.value === 'configuration.voice'">
				<v-icon
					v-if="entity.configuration?.voiceOrData?.includes('Voice Enabled')"
					color="blue-grey"
				>
					{{ globalIcons.actions.confirm }}
				</v-icon>
			</template>
			<template v-if="customHeader.value === 'configuration.data'">
				<v-icon
					v-if="entity.configuration?.voiceOrData?.includes('Data Enabled')"
					color="blue-grey"
				>
					{{ globalIcons.actions.confirm }}
				</v-icon>
			</template>
		</template>
	</entity-list>
</template>

<script lang="ts">
import { Component, Vue, Prop } from 'vue-property-decorator';
import EntityList from '@/components/commons/EntityList.vue';
import EntityValueRender from '@/components/commons/EntityValueRender.vue';
import EntityRouterLink from '@/components/commons/EntityRouterLink.vue';

@Component({
	components: {
		EntityList,
		EntityValueRender,
		EntityRouterLink,
	},
})
export default class PartnerPricingOTCListViewComponent extends Vue {
	@Prop({ type: String })
	public readonly parentEntityId!: any;
	public customFuse = {
		keys: [
			'configuration.otcFee.name',
			'configuration.otcTierLevel',
			'configuration.chargeOtcFee.name',
			'configuration.glMapping.name',
			'configuration.defaultTaxCategory.name',
		],
	};
}
</script>

<style scoped></style>
