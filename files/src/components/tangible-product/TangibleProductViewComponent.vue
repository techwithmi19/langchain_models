<template>
	<v-container v-if="tangibleProduct" fluid>
		<v-row>
			<v-col>
				<entity-details-view-header :entity="tangibleProduct" />
			</v-col>
		</v-row>
		<v-row>
			<v-col>
				<v-tabs show-arrows class="elevation-0" color="primary">
					<v-tabs-slider color="primary"></v-tabs-slider>

					<v-tab>{{ $t('app.label.DETAILS') }}</v-tab>
					<v-tab v-if="getSubModule(enums.SUB_MODULES.marketing)">
						{{ $t('app.tab.ASSOCIATIONS') }}
					</v-tab>
					<v-tab v-if="getSubModule(enums.SUB_MODULES.marketing)">
						{{ $t('app.tab.MARKETING_ENRICHMENT') }}
					</v-tab>
					<v-tab>
						{{ $t('app.label.EXTENSIONS') }}
					</v-tab>

					<v-tab-item>
						<v-expansion-panels v-model="panel" multiple>
							<v-expansion-panel>
								<v-expansion-panel-header>{{ $t('app.label.DETAILS') }}</v-expansion-panel-header>
								<v-expansion-panel-content>
									<entity-form
										details-fields-name="formTangibleProduct"
										entity-repository-name="repoTangibleProduct"
										:input-entity="tangibleProduct"
										@entitySaved="entitySaved"
									/>
								</v-expansion-panel-content>
							</v-expansion-panel>
							<v-expansion-panel>
								<v-expansion-panel-header>{{ $t('app.tab.OFFERINGS') }}</v-expansion-panel-header>
								<v-expansion-panel-content>
									<product-offerings-to-tangible-products-list-component
										:tangible-product="tangibleProduct"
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
										:input-entity="tangibleProduct"
										entity-repository-name="repoTangibleProduct"
										@entityLocalizationSaved="entitySaved"
									/>
								</v-expansion-panel-content>
							</v-expansion-panel>
						</v-expansion-panels>
					</v-tab-item>
					<v-tab-item v-if="getSubModule(enums.SUB_MODULES.marketing)">
						<association-reference-component
							:entity="tangibleProduct"
							entity-type="TangibleProduct"
						/>
					</v-tab-item>
					<v-tab-item v-if="getSubModule(enums.SUB_MODULES.marketing)">
						<marketing-enrichment-container-reference-component
							v-if="tangibleProduct"
							:reference-id="id"
							:reference-change-request-id="changeRequestId"
							reference-type="TangibleProduct"
							:reference-name="tangibleProduct.name"
						/>
					</v-tab-item>

					<v-tab-item>
						<entity-extensions-wrapper
							:input-entity="tangibleProduct"
							input-entity-repo-name="repoTangibleProduct"
							reference-type="TangibleProduct"
							@extendedParametersUpdated="fetch"
							@extendedParametersDeleted="fetch"
							@refresh="fetch"
						/>
					</v-tab-item>
				</v-tabs>
			</v-col>
		</v-row>
	</v-container>
	<entity-view-loader v-else />
</template>
<script>
import EntityDetailsViewHeader from '@/components/commons/EntityDetailsViewHeader';
import EntityForm from '@/components/commons/EntityForm';
import EntityLocalizationForm from '@/components/commons/EntityLocalizationForm';
import EntityViewLoader from '@/components/commons/EntityViewLoader';
import EntitySelectionFetchMode from '@/utils/mixins/EntitySelectionFetchMode';
import GlobalTabsMixin from '@/layout/mixin/GlobalTabsMixin';
import { mapGetters } from 'vuex';
import { RepositoryFactory } from '@/utils/repository/RepositoryFactory';
import { EventBus } from '@/plugins/event-bus';
import ProductOfferingsToTangibleProductsListComponent from '@/components/tangible-product/components/ProductOfferingsToTangibleProductsListComponent';
import MarketingEnrichmentContainerReferenceComponent from '@/components/marketing-catalog/MarketingEnrichmentContainerReferenceComponent';
import AssociationReferenceComponent from '@/components/marketing-catalog/associations/AssociationReferenceComponent';
import EntityExtensionsWrapper from '@/components/commons/utils/EntityExtensionsWrapper';

export default {
	name: 'TangibleProductViewComponent',
	components: {
		EntityExtensionsWrapper,
		AssociationReferenceComponent,
		MarketingEnrichmentContainerReferenceComponent,
		ProductOfferingsToTangibleProductsListComponent,
		EntityDetailsViewHeader,
		EntityLocalizationForm,
		EntityViewLoader,
		EntityForm,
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
	data: () => ({
		panel: [0, 1],
		tangibleProduct: null,
		selectionFetchMode: null,
		selectionFetchModeId: null,
	}),
	computed: {
		...mapGetters('config', ['getLocalizationState']),
		...mapGetters('applicationState', {
			getSubModule: 'getSubModule',
		}),
	},
	watch: {
		id() {
			this.fetch();
		},
		changeRequestId() {
			this.fetch();
		},
	},
	mounted() {
		this.fetch();
	},
	activated() {
		this.$store.dispatch('catalog/setContextEntity', {
			id: this.id,
			value: this.tangibleProduct,
		});
	},
	methods: {
		entitySaved(entity) {
			if (entity) {
				this.handleEntityChangeForGlobalTabs(entity, this.changeRequestId);
				this.fetch();
			}
		},
		fetch() {
			RepositoryFactory.get('repoTangibleProduct')
				.get(this.id, this.changeRequestId)
				.then((response) => {
					if (response.data && response.data.length > 1) {
						EventBus.$emit(
							'global-info',
							'More than one Tangible Product was fetched - the first one is picked'
						);
					}
					this.tangibleProduct = response.data[0];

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
