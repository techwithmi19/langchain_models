<template>
	<div v-frag>
		<entity-list
			v-if="entityType && metaData"
			ref="list"
			:permission-type="entityType"
			:entity-type="metaData.metaType"
			:disable-router-link="disableRouterLink"
			:disable-auto-routing-on-create="disableAutoRoutingOnCreate"
			:enable-advanced-filters="enableAdvancedFilters"
			:item-no-delete="itemNoDelete"
			:item-no-create="itemNoCreate"
			:item-no-edit="itemNoEdit"
			:hide-creation-button="computedHideCreationButton"
			:fetch-references="fetchReferences"
			:temporal-entity-allow-delete-only-first-version="temporalEntityAllowDeleteOnlyFirstVersion"
			:dynamic-disable-and-nullify-config="computedDynamicDisableAndNullifyConfig"
			:dynamic-disabled-config="computedDynamicDisabledConfig"
			:auto-inject-actions="computedAutoInjectActions"
			@entityCreated="listUpdateHandler"
			@entitySaved="listUpdateHandler"
			@entityDeleted="listUpdateHandler"
		/>
		<v-alert
			v-if="
				alertInfoLocalizationKey &&
				getDefaultConfigurationValueByName('hideInformationNotes') !== 'Enabled'
			"
			border="left"
			colored-border
			color="winter_sky"
			type="info"
			elevation="1"
			class="my-4 body-2"
		>
			<!-- eslint-disable-next-line -->
			<p v-html="$t(alertInfoLocalizationKey)"></p>
		</v-alert>
	</div>
</template>

<script>
import { TypeMetaFactory } from '@/utils/TypeMetaFactory';
import EntityList from '@/components/commons/EntityList';
import { EntityFormValidatorsFactory } from '@/utils/EntityFormValidatorsFactory';
import { mapGetters } from 'vuex';

export default {
	name: 'UnifiedBasicEntityListView',
	components: { EntityList },
	props: {
		entityType: {
			type: String,
		},
		entityMetaType: {
			type: String,
		},
		disableRouterLink: {
			type: Boolean,
			default: false,
		},
		disableAutoRoutingOnCreate: {
			type: Boolean,
			default: false,
		},
		updateHook: {
			type: Function,
			default: () => {},
		},
		enableAdvancedFilters: {
			type: Boolean,
			default: true,
		},
		fetchReferences: {
			type: Boolean,
			default: true,
		},
		temporalEntityAllowDeleteOnlyFirstVersion: {
			type: Boolean,
		},
		alertInfoLocalizationKey: {
			type: String,
		},
		itemNoDelete: {
			type: Boolean,
			default: false,
		},
		itemNoCreate: {
			type: Boolean,
			default: false,
		},
		itemNoEdit: {
			type: Boolean,
			default: false,
		},
		hideCreationButton: {
			type: Boolean,
		},
		hideCreationButtonFunction: {
			type: Function,
			default: null,
		},
		autoInjectActions: {
			type: Boolean,
			default: true,
		},
		autoInjectActionsFunction: {
			type: Function,
			default: null,
		},
	},
	computed: {
		...mapGetters('config', {
			getDefaultConfigurationValueByName: 'getDefaultConfigurationValueByName',
		}),
		metaData() {
			return TypeMetaFactory.getMeta(this.entityType);
		},
		computedDynamicDisableAndNullifyConfig() {
			return EntityFormValidatorsFactory?.get(this.entityType)?.dynamicDisableAndNullifyConfig;
		},
		computedDynamicDisabledConfig() {
			return EntityFormValidatorsFactory?.get(this.entityType)?.dynamicDisabledConfig;
		},
		computedHideCreationButton() {
			if (this.hideCreationButtonFunction) {
				return this.hideCreationButtonFunction();
			} else return this.hideCreationButton;
		},
		computedAutoInjectActions() {
			if (this.autoInjectActionsFunction) {
				return this.autoInjectActionsFunction();
			} else return this.autoInjectActions;
		},
	},
	mounted() {
		this.$options.name = `${this.entityType}ListView`;
	},
	methods: {
		listUpdateHandler() {
			this.updateHook();
		},
	},
};
</script>

<style scoped></style>
