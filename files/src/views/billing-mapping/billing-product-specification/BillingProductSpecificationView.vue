<template>
	<v-container v-if="billingProductSpecification != null" fluid>
		<v-row>
			<v-col class="d-flex flex-row align-center justify-space-between">
				<slot name="header">
					<span class="headline">
						<entity-truncated-field :field-text="billingProductSpecification.name" />
					</span>
				</slot>
				<versioning-change-request-chips
					v-if="billingProductSpecification && billingProductSpecification.changeRequestId"
					:change-request-id="billingProductSpecification.changeRequestId"
					:display-change-request="true"
					:display-baseline="true"
				/>
			</v-col>
		</v-row>
		<v-row>
			<v-col>
				<v-tabs show-arrows class="elevation-0" color="primary">
					<v-tabs-slider color="primary"></v-tabs-slider>

					<v-tab>{{ $t('app.label.DETAILS') }}</v-tab>
					<v-tab>{{ $t('app.entity.CHARACTERISTICS') }}</v-tab>
					<v-tab :disabled="!computedBillingRelationPresence">
						{{ $t('app.entity.RELATIONS') }}
					</v-tab>
					<v-tab>{{ $t('app.label.USED_BY') }}</v-tab>

					<v-tab-item>
						<v-expansion-panels v-model="detailsPanels" multiple>
							<v-expansion-panel>
								<v-expansion-panel-header>
									{{ $t('app.label.DETAILS') }}
								</v-expansion-panel-header>
								<v-expansion-panel-content>
									<entity-form
										details-fields-name="formBillingSpecification"
										:input-entity="billingProductSpecification"
										action-override="view"
										entity-repository-name="repoBillingSpecification"
										permission-type="BillingSpecification"
										:read-only-cols="2"
										@entitySaved="entitySaved"
									/>
								</v-expansion-panel-content>
							</v-expansion-panel>
						</v-expansion-panels>
					</v-tab-item>

					<v-tab-item>
						<billing-product-specification-characteristic-list-component
							:billing-product-specification="billingProductSpecification"
						/>
					</v-tab-item>

					<v-tab-item :disabled="!computedBillingRelationPresence">
						<billing-product-specification-relation-list-component
							:billing-product-specification="billingProductSpecification"
						/>
					</v-tab-item>
					<v-tab-item>
						<v-expansion-panels v-model="panels">
							<v-expansion-panel>
								<v-expansion-panel-header>
									{{ $t('app.tab.BILLING_SPECIFICATION_TEMPLATE_LINKS') }}
								</v-expansion-panel-header>
								<v-expansion-panel-content>
									<entity-list
										entity-name="Billing Specification Link"
										entity-short-name="Billing Specification Link"
										entity-repository-name="repoProductOfferingTemplateToBillingSpecificationRoot"
										entity-table-config-name="headersProductOfferingTemplateToBillingSpecificationSubSpec"
										item-no-create
										:pre-filter-query="computedPreFilterUsedBy"
										:card-wrapper="false"
										table-no-padding
										item-no-delete
										item-no-edit
										:enable-advanced-filters="true"
										allow-add-sub-entity-to-active-parent
										:auto-inject-actions="false"
										hide-creation-button
										entity-type="immutable"
										:parent-entity-id="id"
										permission-type="ProductOfferingTemplateToBillingSpecification"
									/>
								</v-expansion-panel-content>
							</v-expansion-panel>
						</v-expansion-panels>
					</v-tab-item>
				</v-tabs>
			</v-col>
		</v-row>
	</v-container>
	<entity-view-loader v-else />
</template>

<script>
import VersioningChangeRequestChips from '@/components/commons/VersioningChangeRequestChips';
import EntityTruncatedField from '@/components/commons/EntityTruncatedField';
import EntityForm from '@/components/commons/EntityForm';
import { mapGetters } from 'vuex';
import { RepositoryFactory } from '@/utils/repository/RepositoryFactory';
import { EventBus } from '@/plugins/event-bus';
import EntitySelectionFetchMode from '@/utils/mixins/EntitySelectionFetchMode';
import BillingProductSpecificationCharacteristicListComponent from '@/components/billing-mapping/billing-product-specification/billing-product-specification-characteristic/BillingProductSpecificationCharacteristicListComponent';
import BillingProductSpecificationRelationListComponent from '@/components/billing-mapping/billing-product-specification/billing-product-specification-relation/BillingProductSpecificationRelationListComponent';
import EntityViewLoader from '@/components/commons/EntityViewLoader';
import EntityList from '@/components/commons/EntityList';

export default {
	name: 'BillingProductSpecificationView',
	components: {
		EntityList,
		BillingProductSpecificationRelationListComponent,
		BillingProductSpecificationCharacteristicListComponent,
		EntityForm,
		EntityViewLoader,
		EntityTruncatedField,
		VersioningChangeRequestChips,
	},
	mixins: [EntitySelectionFetchMode],
	props: {
		id: {
			type: String,
			required: true,
		},
		changeRequestId: {
			type: String,
		},
	},
	data() {
		return {
			billingProductSpecification: null,
			detailsPanels: [0, 1, 2],
			panels: 0,
		};
	},
	computed: {
		...mapGetters('config', {
			getDebugMode: 'getDebugMode',
		}),
		computedPreFilterUsedBy() {
			return `billingSpecificationId==${this.id}`;
		},
		computedBillingRelationPresence() {
			return this.billingProductSpecification
				? this.billingProductSpecification.billingProductType !== 'SUBSCRIPTION' &&
						this.billingProductSpecification.billingProductType !== 'ONE_TIME_CHARGE'
				: false;
		},
	},
	watch: {
		id(newVal, oldVal) {
			this.fetch();
		},
	},
	mounted() {
		this.fetch();
	},
	activated() {
		this.$store.dispatch('catalog/setContextEntity', {
			id: this.id,
			value: this.billingProductSpecification,
		});
	},
	methods: {
		entitySaved(entity) {
			this.billingProductSpecification = Object.assign({}, entity);
		},
		fetch() {
			RepositoryFactory.get('repoBillingSpecification')
				.get(this.id, this.changeRequestId)
				.then((response) => {
					if (response.data && response.data.length > 1) {
						EventBus.$emit(
							'global-info',
							'More than one Billing Product Specification was fetched - the first one is picked'
						);
					}

					this.billingProductSpecification = response.data[0];

					let fetchMode = this.calculateSelectionFetchMode(response.data[0]);
					if (fetchMode) {
						this.selectionFetchMode = fetchMode.selectionFetchMode;
						this.selectionFetchModeId = fetchMode.selectionFetchModeId;
					}

					this.$store.dispatch('catalog/setContextEntity', {
						id: this.id,
						value: response.data[0],
					});
				})
				.catch((error) => {
					EventBus.$emit('global-error', error);
				});
		},
	},
};
</script>

<style scoped></style>
