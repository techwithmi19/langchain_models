<template>
	<entity-banner
		v-if="partner.itaPartner"
		class="mb-2"
		:banner-text="$t('app.error.OFFERING_NOT_APPLICABLE_ITA')"
		:icon="globalIcons.result.alert"
		banner-width="100%"
	/>

	<div v-else class="offering-tab-form">
		<v-tabs show-arrows class="elevation-0" color="primary">
			<v-tabs-slider color="primary" />

			<v-tab>{{ $t('app.tab.tmo.TLO_OFFERINGS') }}</v-tab>
			<v-tab>{{ $t('app.tab.tmo.SLO_OFFERINGS') }}</v-tab>

			<v-tab-item>
				<entity-list
					permission-type="TLOffering"
					hide-creation-button
					:auto-inject-actions="autoInjectActions"
					:parent-entity-id="parentEntityId"
					entity-table-config-name="headersPartnerOffering"
					entity-repository-name="repoPartnerOffering"
				/>
			</v-tab-item>

			<v-tab-item>
				<entity-list
					permission-type="SLOffering"
					hide-creation-button
					:auto-inject-actions="autoInjectActions"
					:parent-entity-id="parentEntityId"
					entity-table-config-name="headersExclusiveSloOffering"
					entity-repository-name="repoPartnerSLOffering"
			/></v-tab-item>
		</v-tabs>
	</div>
</template>

<script>
import EntityList from '@/components/commons/EntityList';
import EntityBanner from '@/components/commons/EntityBanner';

export default {
	name: 'PartnerOfferingsListComponent',
	components: { EntityList, EntityBanner },
	props: {
		autoInjectActions: {
			type: Boolean,
			default: true,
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
