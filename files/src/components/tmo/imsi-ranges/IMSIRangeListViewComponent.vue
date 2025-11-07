<template>
	<entity-banner
		v-if="partner.itaPartner"
		class="mb-2"
		:banner-text="$t('app.error.IMSI_NOT_APPLICABLE_ITA')"
		:icon="globalIcons.result.alert"
		banner-width="100%"
	/>
	<div v-else class="change-request-imsi-form-component">
		<entity-list
			permission-type="IMSIRange"
			:hide-creation-button="hideCreationButton"
			:auto-inject-actions="autoInjectActions"
			:enable-advanced-filters="enableAdvancedFilters"
			:parent-entity-id="parentEntityId"
		/>
	</div>
</template>

<script>
import EntityList from '@/components/commons/EntityList';
import EntityBanner from '@/components/commons/EntityBanner';

export default {
	name: 'ImsiRangeListViewComponent',
	components: { EntityList, EntityBanner },
	props: {
		hideCreationButton: {
			type: Boolean,
			default: true,
		},
		autoInjectActions: {
			type: Boolean,
			default: true,
		},
		enableAdvancedFilters: {
			type: Boolean,
			default: false,
		},
		parentEntityId: {
			type: String,
		},
		partner: {
			type: Object,
		},
	},
};
</script>

<style scoped></style>
