<template>
	<v-expansion-panels v-model="panels" multiple>
		<v-expansion-panel>
			<v-expansion-panel-header>
				{{ $t('app.tab.UP_DOWNGRADE_OVERRIDE') }}
			</v-expansion-panel-header>
			<v-expansion-panel-content>
				<entity-list
					v-if="productOffering && productOffering.id"
					ref="listOverrides"
					entity-type="temporal"
					:parent-entity="productOffering"
					:parent-entity-id="productOffering.id"
					:parent-entity-change-request-id="productOffering.changeRequestId"
					parent-entity-id-key="sourceProductOfferingId"
					entity-name="Up/Downgrade Override"
					entity-short-name="Up/Downgrade Override"
					create-button-name="Add"
					create-dialog-title-localization-key="app.label.ADD"
					:card-wrapper="false"
					permission-type="ProductOfferingTransitionOverride"
					temporal-entity-check-parent-lock-on-create
					item-no-edit
					allow-add-sub-entity-to-active-parent
					delegate-creation
					@initCreateEntityDelegate="initProductOfferingLinkAdding"
					@entityDeleted="refreshUpDowngrades"
				/>

				<entity-dialog
					v-model="productOfferingLinkAddingDialog"
					:title="`${$t('app.label.ADD')} ${$t('app.label.PRODUCT_OFFERING')} ${$t(
						'app.tab.UP_DOWNGRADE_OVERRIDE'
					)}`"
					@close="discardProductOfferingLinkAdding"
				>
					<template v-slot:default="{ requestClosureConfirmation }">
						<product-offering-link-bulk-adding
							v-if="productOfferingLinkAddingDialog"
							:parent-entity-id="productOffering.id"
							:parent-entity-change-request-id="productOffering.changeRequestId"
							entity-form-config-name="formProductOfferingTransitionOverrideBulkAdding"
							entity-repository-name="repoProductOfferingTransitionOverride"
							permission-type="ProductOfferingTransitionOverride"
							entity-type="ProductOfferingTransitionOverride"
							parent-entity-id-key="sourceProductOfferingId"
							@closePOLinkBulkAddingDialog="discardProductOfferingLinkAdding"
							@updateReferences="fetchProductOfferings"
							@update="requestClosureConfirmation(true)"
						/>
					</template>
				</entity-dialog>
			</v-expansion-panel-content>
		</v-expansion-panel>

		<v-expansion-panel>
			<v-expansion-panel-header>
				{{ $t('app.tab.UP_DOWNGRADES') }}
			</v-expansion-panel-header>
			<v-expansion-panel-content>
				<entity-list
					v-if="productOffering && productOffering.id"
					ref="list"
					entity-type="temporal"
					:parent-entity="productOffering"
					:parent-entity-id="productOffering.id"
					:parent-entity-change-request-id="productOffering.changeRequestId"
					permission-type="ProductOfferingTransitionOverride"
					entity-table-config-name="headersProductOfferingUpDownGrades"
					entity-repository-name="repoProductOfferingEffectiveUpDownGrades"
					allow-add-sub-entity-to-active-parent
					:card-wrapper="false"
					hide-creation-button
					disable-search
					:auto-inject-actions="false"
				>
					<template v-slot:customTableCol="{ entity, customHeader }">
						<template v-if="customHeader.value === 'upDowngrade'">
							<v-icon v-if="productOffering.weight <= entity.weight" color="green darken-1">
								{{ globalIcons.label.arrowUp }}
							</v-icon>
							<v-icon v-if="productOffering.weight > entity.weight" color="orange darken-2">
								{{ globalIcons.label.arrowDown }}
							</v-icon>
						</template>
					</template>
				</entity-list>
			</v-expansion-panel-content>
		</v-expansion-panel>
	</v-expansion-panels>
</template>

<script>
import EntityList from '@/components/commons/EntityList';
import EntityDialog from '@/components/commons/EntityDialog';
import ProductOfferingLinkBulkAdding from '@/components/product-offering/ProductOfferingLinkBulkAdding';

export default {
	name: 'ProductOfferingUpDowngrades',
	components: {
		EntityList,
		EntityDialog,
		ProductOfferingLinkBulkAdding,
	},
	props: {
		productOffering: {
			type: Object,
		},
	},
	data: () => ({
		panels: [0, 1],
		productOfferingLinkAddingDialog: false,
	}),
	methods: {
		refreshUpDowngrades() {
			this.$refs?.list?.fetch({
				withAppend: false,
				withResetSearch: true,
				withResetFetchOptions: true,
			});
		},

		initProductOfferingLinkAdding() {
			this.productOfferingLinkAddingDialog = true;
		},
		discardProductOfferingLinkAdding() {
			this.productOfferingLinkAddingDialog = false;
		},
		fetchProductOfferings() {
			this.$refs?.listOverrides?.fetch();
			this.refreshUpDowngrades();
		},
	},
};
</script>

<style scoped></style>
