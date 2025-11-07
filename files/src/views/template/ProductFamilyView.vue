<template>
	<v-container v-if="productFamily" fluid>
		<v-row>
			<v-col>
				<entity-details-view-header :entity="productFamily" />
			</v-col>
		</v-row>
		<v-row>
			<v-col>
				<v-tabs v-model="tab" show-arrows class="elevation-0" color="primary">
					<v-tabs-slider color="primary"></v-tabs-slider>

					<v-tab>{{ $t('app.label.DETAILS') }}</v-tab>

					<v-tab-item>
						<v-expansion-panels v-model="panels" multiple>
							<v-expansion-panel>
								<v-expansion-panel-header>{{ $t('app.label.DETAILS') }}</v-expansion-panel-header>
								<v-expansion-panel-content>
									<entity-form
										details-fields-name="formProductFamily"
										entity-repository-name="repoProductFamily"
										:input-entity="productFamily"
										permission-type="ProductFamily"
										@entitySaved="entitySaved"
									/>
								</v-expansion-panel-content>
							</v-expansion-panel>
							<v-expansion-panel>
								<v-expansion-panel-header>{{
									$t('app.entity.OFFERINGS')
								}}</v-expansion-panel-header>
								<v-expansion-panel-content>
									<entity-list
										entity-name="Product Offering"
										entity-short-name="Product Offering"
										entity-form-config-name="formProductOffering"
										entity-table-config-name="headersProductOfferingInFamily"
										item-no-edit
										item-no-delete
										hide-creation-button
										:pre-filter-query="computedPreFilterOfferings"
										:card-wrapper="false"
										entity-type="temporal"
										:auto-inject-actions="false"
										permission-type="ProductOffering"
										allow-add-sub-entity-to-active-parent
										entity-repository-name="repoProductOffering"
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
import { EventBus } from '@/plugins/event-bus';
import { RepositoryFactory } from '@/utils/repository/RepositoryFactory';
import EntityForm from '@/components/commons/EntityForm';
import EntityViewLoader from '@/components/commons/EntityViewLoader';
import EntityDetailsViewHeader from '@/components/commons/EntityDetailsViewHeader';
import EntitySelectionFetchMode from '@/utils/mixins/EntitySelectionFetchMode';
import EntityList from '@/components/commons/EntityList';
import { mapGetters } from 'vuex';

export default {
	name: 'ProductFamilyView',
	components: {
		EntityForm,
		EntityList,
		EntityViewLoader,
		EntityDetailsViewHeader,
	},
	mixins: [EntitySelectionFetchMode],
	props: {
		id: {
			type: String,
		},
		changeRequestId: {
			type: String,
		},
	},
	data() {
		return {
			tab: 0,
			panels: [0, 1],
			productFamily: null,
			selectionFetchMode: null,
			selectionFetchModeId: null,
		};
	},
	computed: {
		...mapGetters('config', {
			getUiDebugMode: 'getUiDebugMode',
			getAdvancedMode: 'getAdvancedMode',
		}),
		...mapGetters('versioning', {
			getChangeRequestById: 'getChangeRequestById',
		}),
		computedPreFilterOfferings() {
			return `productFamilyId==${this.id}`;
		},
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
			value: this.productFamily,
		});
	},
	methods: {
		fetch() {
			RepositoryFactory.get('repoProductFamily')
				.get(this.id, this.changeRequestId)
				.then((response) => {
					if (response.data && response.data.length > 1) {
						EventBus.$emit(
							'global-info',
							'More than one Association Type was fetched - the first one is picked'
						);
					}
					this.productFamily = response.data[0];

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
		entitySaved() {
			this.fetch();
		},
	},
};
</script>

<style scoped></style>
