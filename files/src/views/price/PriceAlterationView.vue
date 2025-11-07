<template>
	<v-container v-if="priceAlteration" fluid>
		<v-row>
			<v-col class="d-flex flex-row align-center justify-space-between">
				<entity-details-view-header :entity="priceAlteration" />
			</v-col>
		</v-row>
		<v-row>
			<v-col>
				<v-tabs show-arrows class="elevation-0" color="primary">
					<v-tabs-slider color="primary"></v-tabs-slider>

					<v-tab>{{ $t('app.label.DETAILS') }}</v-tab>
					<v-tab>
						{{ $t('app.label.EXTENSIONS') }}
					</v-tab>

					<v-tab-item>
						<v-expansion-panels v-model="panels" multiple>
							<v-expansion-panel>
								<v-expansion-panel-header>
									{{ $t('app.label.DETAILS') }}
								</v-expansion-panel-header>
								<v-expansion-panel-content>
									<entity-form
										details-fields-name="formProdOfferingPriceAlterationDiscount"
										entity-repository-name="repoProdOfferingPriceAlterationDiscount"
										:input-entity="priceAlteration"
										permission-type="ProdOfferingPriceAlterationDiscount"
										flatten-on-view
										@entitySaved="entitySaved"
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
										:input-entity="priceAlteration"
										entity-repository-name="repoProdOfferingPriceAlterationDiscount"
										@entityLocalizationSaved="entitySaved"
									/>
								</v-expansion-panel-content>
							</v-expansion-panel>
						</v-expansion-panels>
					</v-tab-item>

					<v-tab-item>
						<entity-extensions-management
							:input-entity="priceAlteration"
							entity-repository-name="repoProdOfferingPriceAlterationDiscount"
							@extendedParametersUpdated="entitySaved"
							@extendedParametersDeleted="entitySaved"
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
import { EventBus } from '@/plugins/event-bus';
import { mapGetters } from 'vuex';
import { RepositoryFactory } from '@/utils/repository/RepositoryFactory';
import GlobalTabsMixin from '@/layout/mixin/GlobalTabsMixin';
import EntityForm from '@/components/commons/EntityForm';
import EntityViewLoader from '@/components/commons/EntityViewLoader';
import EntityLocalizationForm from '@/components/commons/EntityLocalizationForm';
import EntityDetailsViewHeader from '@/components/commons/EntityDetailsViewHeader';
import EntitySelectionFetchMode from '@/utils/mixins/EntitySelectionFetchMode';
import EntityExtensionsManagement from '@/components/commons/EntityExtensionsManagement';

export default {
	name: 'PriceAlterationView',
	components: {
		EntityForm,
		EntityViewLoader,
		EntityLocalizationForm,
		EntityDetailsViewHeader,
		EntityExtensionsManagement,
	},
	mixins: [GlobalTabsMixin, EntitySelectionFetchMode],
	props: {
		id: {
			type: String,
			required: true,
		},
		changeRequestId: {
			type: String,
			required: true,
		},
	},
	data: () => ({
		panels: [0],
		priceAlteration: null,
		selectionFetchMode: null,
		selectionFetchModeId: null,
	}),
	computed: {
		...mapGetters('config', {
			getLocalizationState: 'getLocalizationState',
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
			value: this.priceAlteration,
		});
	},
	methods: {
		fetch() {
			RepositoryFactory.get('repoProdOfferingPriceAlterationDiscount')
				.get(this.id, this.changeRequestId)
				.then((response) => {
					this.priceAlteration = response.data[0];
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
