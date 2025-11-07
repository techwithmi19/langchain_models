<template>
	<div v-frag>
		<v-expansion-panels v-model="relationPanels" multiple>
			<v-expansion-panel>
				<v-expansion-panel-header>
					{{ $t('app.label.CHILD_RELATIONS') }}
				</v-expansion-panel-header>
				<v-expansion-panel-content>
					<entity-list
						entity-repository-name="repoProductOfferingHierarchicalCategoryOfferingRelation"
						entity-form-config-name="formProductOfferingTemplateC2ORelation"
						entity-table-config-name="headersProductOfferingTemplateC2ORelation"
						:parent-entity-id="productOfferingHierarchicalCategory.id"
						:parent-entity-change-request-id="productOfferingHierarchicalCategory.changeRequestId"
						parent-entity-id-key="hierarchicalCategoryId"
						entity-type="immutable"
						:disable-router-link="true"
						entity-name="Child Product Offering Relation"
						entity-short-name="Child Relation"
						create-button-name="Add"
						create-dialog-title-localization-key="app.label.ADD"
						:card-wrapper="false"
						permission-type="ProductOfferingRelation"
						allow-add-sub-entity-to-active-parent
						:pre-filter-query="`productOfferingRelationType==C2O`"
						@entityCreated="fetchOfferings"
						@entityDeleted="fetchOfferings"
					/>
				</v-expansion-panel-content>
			</v-expansion-panel>
			<v-expansion-panel>
				<v-expansion-panel-header>
					{{ $t('app.label.PARENT_RELATIONS') }}
				</v-expansion-panel-header>
				<v-expansion-panel-content>
					<entity-list
						ref="listParent"
						entity-name="Relation"
						entity-short-name="Relation"
						entity-type="immutable"
						permission-type="ProductOfferingRelation"
						entity-table-config-name="headersProductOfferingTemplateC2OParentRelation"
						entity-repository-name="repoProductOfferingHierarchicalCategoryOfferingRelationRoot"
						:card-wrapper="false"
						:disable-router-link="true"
						:allow-add-sub-entity-to-active-parent="true"
						hide-creation-button
						:auto-inject-actions="false"
						:pre-filter-query="`hierarchicalCategoryId==${productOfferingHierarchicalCategory.id};productOfferingRelationType==O2C`"
					/>
				</v-expansion-panel-content>
			</v-expansion-panel>
			<v-expansion-panel>
				<v-expansion-panel-header>
					{{ $t('app.label.DIRECT_CHILD_OFFERINGS') }}
				</v-expansion-panel-header>
				<v-expansion-panel-content>
					<entity-list
						v-if="filter"
						ref="offeringsList"
						permission-type="ProductOffering"
						entity-table-config-name="headersProductOffering"
						:card-wrapper="false"
						:disable-router-link="true"
						hide-creation-button
						:auto-inject-actions="false"
						:pre-filter-query="filter"
						@refreshDataTableData="fetchRelations"
					/>
					<v-progress-linear
						v-else
						color="primary"
						indeterminate
						absolute
						height="2"
					></v-progress-linear>
				</v-expansion-panel-content>
			</v-expansion-panel>
		</v-expansion-panels>
	</div>
</template>

<script>
import EntityList from '@/components/commons/EntityList';
import { EventBus } from '@/plugins/event-bus';
import { mapGetters } from 'vuex';
import { globalFetchMixin } from '@/utils/repository/GlobalFetchFactory';

export default {
	name: 'ProductOfferingHierarchicalCategoryOfferingRelationListComponent',
	components: {
		EntityList,
	},
	mixins: [globalFetchMixin],
	props: {
		productOfferingHierarchicalCategory: Object,
	},
	data() {
		return {
			relationPanels: [0, 1, 2],
			relations: [],
			filter: null,
		};
	},
	computed: {
		...mapGetters('catalog', {
			getFetchMode: 'getFetchMode',
			getFetchModeId: 'getFetchModeId',
		}),
	},
	created() {
		this.fetchRelations();
	},
	methods: {
		fetchRelations() {
			this.globalFetchWithParams({
				repositoryName: 'repoProductOfferingHierarchicalCategoryOfferingRelationRoot',
				fetchMode: this.getFetchMode,
				fetchId: this.getFetchModeId,
				filter: `hierarchicalCategoryId==${this.productOfferingHierarchicalCategory.id}`,
			})
				.then((response) => {
					this.relations = response.data.filter((item) => {
						return item.childTemplateId;
					});

					if (this.relations.length) {
						this.filter = `templateId=in=(${this.relations
							.map((el) => el.childTemplateId)
							.join(',')})`;
					} else {
						this.filter = 'templateId==12345678-1234-1234-1234-123456789101';
					}
				})
				.catch((error) => {
					EventBus.$emit('global-error', error);
				});
		},
		fetchOfferings() {
			this.filter = null;
			this.fetchRelations();
		},
	},
};
</script>

<style scoped></style>
