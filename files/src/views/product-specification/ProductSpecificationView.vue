<template>
	<v-container v-if="productSpec" fluid>
		<v-row>
			<v-col class-name="d-flex flex-row align-center justify-space-between">
				<entity-details-view-header :entity="productSpec" />
			</v-col>
		</v-row>
		<v-row>
			<v-col class-name="pt-0">
				<v-tabs show-arrows class-name="elevation-0" color="primary">
					<v-tabs-slider color="primary"></v-tabs-slider>
					<v-tab>
						{{ $t('app.label.DETAILS') }}
					</v-tab>
					<v-tab>{{ $t('app.entity.RELATIONS') }}</v-tab>
					<v-tab>{{ $t('app.label.USED_BY') }}</v-tab>
					<v-tab-item>
						<v-expansion-panels v-model="panels" multiple>
							<v-expansion-panel>
								<v-expansion-panel-header>{{ $t('app.label.DETAILS') }}</v-expansion-panel-header>
								<v-expansion-panel-content>
									<entity-form
										details-fields-name="formProductSpecification"
										entity-repository-name="repoProductSpecification"
										permission-type="ProductSpecification"
										:input-entity="productSpec"
										@entitySaved="entitySaved"
									/>
								</v-expansion-panel-content>
							</v-expansion-panel>
							<v-expansion-panel>
								<v-expansion-panel-header>
									{{ $t('app.entity.CHARACTERISTICS') }}
								</v-expansion-panel-header>
								<v-expansion-panel-content>
									<entity-list
										ref="specCharUseList"
										:parent-entity-id="id"
										:parent-entity="productSpec"
										:parent-entity-change-request-id="changeRequestId"
										:selection-fetch-mode-override="getFetchMode"
										:selection-fetch-mode-id-override="getFetchModeId"
										permission-type="ProductSpecificationCharUse"
										parent-entity-id-key="productSpecId"
										entity-type="immutable"
										disable-router-link
										create-button-name="Add"
										create-dialog-title-localization-key="app.label.ADD"
										fetch-references
										:card-wrapper="false"
										allow-add-sub-entity-to-active-parent
										temporal-entity-check-parent-lock-on-create
									/>
								</v-expansion-panel-content>
							</v-expansion-panel>
						</v-expansion-panels>
					</v-tab-item>
					<v-tab-item>
						<entity-list
							entity-type-name="ProductSpecificationRelation"
							:parent-entity-id="id"
							:parent-entity="productSpec"
							:parent-entity-change-request-id="changeRequestId"
							:selection-fetch-mode-override="getFetchMode"
							:selection-fetch-mode-id-override="getFetchModeId"
							permission-type="ProductSpecificationRelation"
							parent-entity-id-key="parentProductSpecId"
							disable-router-link
							entity-type="temporal"
							fetch-references
							allow-add-sub-entity-to-active-parent
							temporal-entity-check-parent-lock-on-create
						/>
					</v-tab-item>
					<v-tab-item>
						<v-expansion-panels v-model="usedByPanel">
							<v-expansion-panel>
								<v-expansion-panel-header>
									{{ $t('app.tab.TEMPLATES') }}
								</v-expansion-panel-header>
								<v-expansion-panel-content>
									<entity-list
										entity-repository-name="repoProductOfferingTemplate"
										entity-table-config-name="headersProductOfferingTemplate"
										item-no-create
										:pre-filter-query="computedPreFilterUsedByTemplate"
										allow-add-sub-entity-to-active-parent
										:card-wrapper="false"
										item-no-delete
										item-no-edit
										:enable-advanced-filters="true"
										:auto-inject-actions="false"
										hide-creation-button
										entity-type="immutable"
										permission-type="ProductOfferingTemplate"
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
import EntityList from '@/components/commons/EntityList';
import { RepositoryFactory } from '@/utils/repository/RepositoryFactory';
import { EventBus } from '@/plugins/event-bus';
import EntityDetailsViewHeader from '@/components/commons/EntityDetailsViewHeader';
import EntityViewLoader from '@/components/commons/EntityViewLoader';
import { mapGetters } from 'vuex';
import EntityForm from '@/components/commons/EntityForm';
import EntitySelectionFetchMode from '@/utils/mixins/EntitySelectionFetchMode';
import GlobalTabsMixin from '@/layout/mixin/GlobalTabsMixin';

const productSpecRep = RepositoryFactory.get('repoProductSpecification');

export default {
	name: 'ProductSpecificationsView',
	components: {
		EntityForm,
		EntityDetailsViewHeader,
		EntityList,
		EntityViewLoader,
	},
	mixins: [EntitySelectionFetchMode, GlobalTabsMixin],
	props: {
		id: {
			type: String,
			required: true,
		},
		hideTitle: Boolean,
		changeRequestId: {
			type: String,
		},
	},
	data() {
		return {
			panels: [0, 1],
			usedByPanel: 0,
			productSpec: null,
			productSpecRepository: productSpecRep,
			selectionFetchMode: null,
			selectionFetchModeId: null,
		};
	},
	computed: {
		...mapGetters('catalog', {
			getFetchMode: 'getFetchMode',
			getFetchModeId: 'getFetchModeId',
		}),
		computedPreFilterUsedByTemplate() {
			return `productSpecificationId==${this.id}`;
		},
	},
	watch: {
		changeRequestId() {
			this.fetch();
		},
		id() {
			this.fetch();
		},
	},
	mounted() {
		this.fetch();
	},
	activated() {
		this.$store.dispatch('catalog/setContextEntity', {
			id: this.id,
			value: this.productSpec,
		});
	},
	methods: {
		fetch() {
			this.productSpecRepository
				.get(this.id, this.changeRequestId)
				.then((response) => {
					this.productSpec = response.data[0];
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
<style lang="scss" scoped>
.scroll-area {
	position: relative;
	margin: auto;
	width: 100%;
	height: 50vh;
}
</style>
