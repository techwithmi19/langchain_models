<template>
	<v-container v-if="softBundledOffering" fluid>
		<v-row>
			<v-col>
				<entity-details-view-header
					:entity="softBundledOffering"
					:enable-tags="true"
					show-refresh-button
					@entityTagsUpdated="fetch"
					@refreshEntity="fetch"
				/>
			</v-col>
		</v-row>

		<v-row>
			<v-col>
				<v-tabs show-arrows class-name="elevation-0" color="primary">
					<v-tabs-slider color="primary"></v-tabs-slider>
					<v-tab>{{ $t('app.label.DETAILS') }}</v-tab>
					<v-tab>{{ $t('app.entity.COMPONENTS') }}</v-tab>
					<v-tab v-if="getSubModule(enums.SUB_MODULES.marketing)">
						{{ $t('app.tab.MARKETING_ENRICHMENT') }}
					</v-tab>
					<v-tab v-if="computedIsAdvancedMode">{{
						$t('app.tab.PRODUCTION_TESTING_ADVANCED')
					}}</v-tab>

					<v-tab-item>
						<v-expansion-panels v-model="panels" multiple>
							<v-expansion-panel>
								<v-expansion-panel-header>{{ $t('app.label.DETAILS') }}</v-expansion-panel-header>
								<v-expansion-panel-content>
									<entity-form
										details-fields-name="formSoftBundledOffering"
										entity-repository-name="repoSoftBundledOffering"
										permission-type="SoftBundledOffering"
										:input-entity="softBundledOffering"
										@entitySaved="entitySaved"
									/>
								</v-expansion-panel-content>
							</v-expansion-panel>
							<v-expansion-panel>
								<v-expansion-panel-header>
									{{ $t('app.entity.PROMOTIONS') }}
								</v-expansion-panel-header>
								<v-expansion-panel-content>
									<soft-bundled-offering-discount-list-component
										:soft-bundled-offering="softBundledOffering"
									/>
								</v-expansion-panel-content>
							</v-expansion-panel>
							<v-expansion-panel>
								<v-expansion-panel-header>
									{{ $t('app.label.PRODUCT_CATALOGS') }}
								</v-expansion-panel-header>
								<v-expansion-panel-content>
									<entity-list
										v-if="softBundledOffering && softBundledOffering.id"
										entity-name="Product Catalog Link"
										entity-short-name="Product Catalog Link"
										entity-type-name="ProdCatBundledOffer"
										entity-repository-name="repoSoftBundledOfferingToProdCat"
										entity-form-config-name="formSoftBundledOfferingToProdCat"
										entity-table-config-name="headersSoftBundledOfferingToProdCat"
										disable-router-link
										permission-type="ProdCatBundledOffer"
										:parent-entity-id="softBundledOffering.id"
										:parent-entity-change-request-id="softBundledOffering.changeRequestId"
										parent-entity-id-key="softBundledOfferingId"
										create-button-name="Add"
										allow-add-sub-entity-to-active-parent
										:table-no-padding="true"
										:card-wrapper="false"
										entity-type="temporal"
										create-dialog-title-localization-key="Add"
									/>
								</v-expansion-panel-content>
							</v-expansion-panel>
							<v-expansion-panel v-if="getLocalizationState">
								<v-expansion-panel-header>
									<span>
										{{ $t('app.label.LOCALIZATION') }}
										<v-icon small>{{ globalIcons.actions.localize }}</v-icon>
									</span>
								</v-expansion-panel-header>
								<v-expansion-panel-content>
									<entity-localization-form
										:input-entity="softBundledOffering"
										entity-repository-name="repoSoftBundledOffering"
										@entityLocalizationSaved="entitySaved"
									/>
								</v-expansion-panel-content>
							</v-expansion-panel>
						</v-expansion-panels>
					</v-tab-item>

					<v-tab-item>
						<soft-bundled-offering-component-list-component
							v-if="softBundledOffering"
							:soft-bundled-offering="softBundledOffering"
							:selection-fetch-mode="selectionFetchMode"
							:selection-fetch-mode-id="selectionFetchModeId"
						/>
					</v-tab-item>

					<v-tab-item v-if="getSubModule(enums.SUB_MODULES.marketing)">
						<marketing-enrichment-container-reference-component
							v-if="softBundledOffering"
							:reference-id="id"
							:reference-change-request-id="changeRequestId"
							reference-type="SoftBundledOffering"
							:reference-name="softBundledOffering.name"
						/>
					</v-tab-item>

					<v-tab-item v-if="computedIsAdvancedMode">
						<entity-production-test-view :entity="softBundledOffering" />
					</v-tab-item>
				</v-tabs>
			</v-col>
		</v-row>
	</v-container>
	<entity-view-loader v-else />
</template>

<script>
import { mapGetters } from 'vuex';
import { EventBus } from '@/plugins/event-bus';
import { RepositoryFactory } from '@/utils/repository/RepositoryFactory';
import EntityDetailsViewHeader from '@/components/commons/EntityDetailsViewHeader';
import EntitySelectionFetchMode from '@/utils/mixins/EntitySelectionFetchMode';
import EntityForm from '@/components/commons/EntityForm';
import SoftBundledOfferingDiscountListComponent from '@/components/bundle/SoftBundledOfferingDiscountListComponent';
import SoftBundledOfferingComponentListComponent from '@/components/bundle/SoftBundledOfferingComponentListComponent';
import EntityViewLoader from '@/components/commons/EntityViewLoader';
import GlobalTabsMixin from '@/layout/mixin/GlobalTabsMixin';
import EntityLocalizationForm from '@/components/commons/EntityLocalizationForm';
import MarketingEnrichmentContainerReferenceComponent from '@/components/marketing-catalog/MarketingEnrichmentContainerReferenceComponent';
import EntityList from '@/components/commons/EntityList';
import EntityProductionTestView from '@/components/versioning/entity-test/EntityProductionTestView';
import store from '@/store/store';

export default {
	name: 'SoftBundledOfferingView',
	components: {
		EntityList,
		SoftBundledOfferingDiscountListComponent,
		SoftBundledOfferingComponentListComponent,
		EntityDetailsViewHeader,
		EntityViewLoader,
		EntityForm,
		EntityLocalizationForm,
		MarketingEnrichmentContainerReferenceComponent,
		EntityProductionTestView,
	},
	mixins: [EntitySelectionFetchMode, GlobalTabsMixin],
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
			panels: [0],
			softBundledOffering: null,
			repositoryPC: RepositoryFactory.get('repoSoftBundledOffering'),
			selectionFetchMode: null,
			selectionFetchModeId: null,
		};
	},
	computed: {
		...mapGetters('config', {
			getLocalizationState: 'getLocalizationState',
		}),
		...mapGetters('applicationState', {
			getSubModule: 'getSubModule',
		}),
		computedIsAdvancedMode() {
			return store.getters['config/getAdvancedMode'];
		},
	},
	watch: {
		id(value) {
			this.fetch();
		},
		changeRequestId(newVal, oldVal) {
			this.fetch();
		},
	},
	mounted() {
		this.fetch();
	},
	activated() {
		this.$store.dispatch('catalog/setContextEntity', {
			id: this.id,
			value: this.softBundledOffering,
		});
	},
	methods: {
		fetch() {
			let promise = this.repositoryPC.get(this.id, this.changeRequestId);
			promise
				.then((response) => {
					this.softBundledOffering = response.data[0];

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
		entitySaved(entity) {
			if (entity) {
				this.handleEntityChangeForGlobalTabs(entity, this.changeRequestId);
				this.fetch();
			}
		},
	},
};
</script>

<style scoped></style>
