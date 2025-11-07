<template>
	<v-container v-if="invoicingCompany" fluid>
		<v-row>
			<v-col>
				<entity-details-view-header :entity="invoicingCompany" />
			</v-col>
		</v-row>

		<v-row>
			<v-col>
				<v-tabs v-model="tab" show-arrows class="elevation-0" color="primary">
					<v-tabs-slider color="primary"></v-tabs-slider>
					<v-tab href="#details">{{ $t('app.label.DETAILS') }}</v-tab>

					<v-tab-item value="details">
						<v-expansion-panels v-model="panels" multiple>
							<v-expansion-panel>
								<v-expansion-panel-header>
									{{ $t('app.label.DETAILS') }}
								</v-expansion-panel-header>
								<v-expansion-panel-content>
									<entity-form
										details-fields-name="formInvoicingCompany"
										entity-repository-name="repoInvoicingCompany"
										permission-type="InvoicingCompany"
										:input-entity="invoicingCompany"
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
										:input-entity="invoicingCompany"
										entity-repository-name="repoInvoicingCompany"
										@entityLocalizationSaved="entitySaved"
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
import { mapGetters } from 'vuex';
import { EventBus } from '@/plugins/event-bus';
import { RepositoryFactory } from '@/utils/repository/RepositoryFactory';
import EntityForm from '@/components/commons/EntityForm';
import EntityViewLoader from '@/components/commons/EntityViewLoader';
import EntityLocalizationForm from '@/components/commons/EntityLocalizationForm';
import EntityDetailsViewHeader from '@/components/commons/EntityDetailsViewHeader';
import EntitySelectionFetchMode from '@/utils/mixins/EntitySelectionFetchMode';
import GlobalTabsMixin from '@/layout/mixin/GlobalTabsMixin';

export default {
	name: 'InvoicingCompanyView',
	components: {
		EntityForm,
		EntityViewLoader,
		EntityLocalizationForm,
		EntityDetailsViewHeader,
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
		panels: [0],
		selectionFetchMode: null,
		selectionFetchModeId: null,
		invoicingCompany: null,
		tab: null,
	}),
	computed: {
		...mapGetters('config', {
			getAdvancedMode: 'getAdvancedMode',
			getBetaFunctionality: 'getBetaFunctionality',
		}),
		...mapGetters('config', {
			getLocalizationState: 'getLocalizationState',
		}),
		...mapGetters('versioning', {
			getChangeRequestById: 'getChangeRequestById',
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
			value: this.invoicingCompany,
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
			RepositoryFactory.get('repoInvoicingCompany')
				.get(this.id, this.changeRequestId)
				.then((response) => {
					if (response.data && response.data.length > 1) {
						EventBus.$emit(
							'global-info',
							'More than one Marketing Product Offering was fetched - the first one is picked'
						);
					}
					this.invoicingCompany = response.data[0];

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
