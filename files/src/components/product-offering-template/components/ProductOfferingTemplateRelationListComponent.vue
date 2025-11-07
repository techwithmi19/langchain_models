<template>
	<div v-frag>
		<v-expansion-panels v-model="relationPanels" multiple>
			<v-expansion-panel>
				<v-expansion-panel-header>
					{{ $t('app.label.CHILD_RELATIONS') }}
				</v-expansion-panel-header>
				<v-expansion-panel-content>
					<entity-list
						ref="list"
						entity-name="Relation"
						entity-short-name="Relation"
						entity-type="immutable"
						permission-type="ProductOfferingRelation"
						:parent-entity-id="productOfferingTemplate.id"
						:parent-entity-change-request-id="productOfferingTemplate.changeRequestId"
						parent-entity-id-key="parentTemplateId"
						create-button-name="Add"
						:card-wrapper="false"
						create-dialog-title-localization-key="app.label.ADD"
						:disable-router-link="true"
						:allow-add-sub-entity-to-active-parent="true"
						:entity-form-config-name="computedFormConfig"
						:pre-filter-query="`parentTemplateId==${productOfferingTemplate.id}`"
						@entityCreated="relationCreated"
						@entitySaved="notifyChange"
						@entityDeleted="notifyChange"
					>
						<!--						<template v-slot:form-pre-controls="{ action }">
							<entity-form
								v-if="action === 'create'"
								details-fields-name="formProductOfferingRelationPropertyForNewRelation"
								disable-controls
								action-override="create"
								@entity-updated="relationPropertyUpdated"
								@entity-initiated="relationPropertyUpdated"
							/>
						</template>-->
					</entity-list>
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
						:parent-entity-id="productOfferingTemplate.id"
						:parent-entity-change-request-id="productOfferingTemplate.changeRequestId"
						entity-table-config-name="headersProductOfferingParentRelation"
						parent-entity-id-key="parentTemplateId"
						create-button-name="Add"
						:card-wrapper="false"
						create-dialog-title-localization-key="app.label.ADD"
						:disable-router-link="true"
						:allow-add-sub-entity-to-active-parent="true"
						:pre-filter-query="`childTemplateId==${productOfferingTemplate.id}`"
						hide-creation-button
						:auto-inject-actions="false"
						@entityCreated="notifyChange"
						@entitySaved="notifyChange"
						@entityDeleted="notifyChange"
					/>
				</v-expansion-panel-content>
			</v-expansion-panel>
		</v-expansion-panels>
		<entity-dialog
			v-if="selectedRelation"
			v-model="showProperties"
			:title="`${$t('app.label.RELATION_PROPERTIES')}`"
			:width="1000"
			@close="showProperties = false"
		>
			<template v-slot:default="{}">
				<product-offering-relation-properties-list-component
					:product-offering-relation="selectedRelation"
				/>
			</template>
		</entity-dialog>
	</div>
</template>

<script>
import { mapGetters } from 'vuex';
import { globalFetchMixin } from './../../../utils/repository/GlobalFetchFactory';
import EntityList from '../../commons/EntityList';
import ProductOfferingRelationPropertiesListComponent from '@/components/product-offering-template/components/ProductOfferingRelationPropertiesListComponent';
import EntityDialog from '@/components/commons/EntityDialog';

export default {
	name: 'ProductOfferingTemplateRelationListComponent',
	components: {
		EntityList,
		EntityDialog,
		ProductOfferingRelationPropertiesListComponent,
	},
	mixins: [globalFetchMixin],
	props: {
		productOfferingTemplate: {
			type: Object,
			required: true,
		},
	},
	data() {
		return {
			dialog: false,
			actionOverride: 'create',
			tempEntity: {},
			relationPanels: [0, 1],
			showProperties: false,
			selectedRelation: null,
			tempRelationProperty: {},
		};
	},
	computed: {
		...mapGetters('versioning', {
			getSelectedChangeRequestId: 'getSelectedChangeRequestId',
			getChangeRequestById: 'getChangeRequestById',
			getSelectedChangeRequest: 'getSelectedChangeRequest',
		}),
		...mapGetters('catalog', {
			getFetchMode: 'getFetchMode',
			getFetchModeId: 'getFetchModeId',
		}),
		computedActions() {
			return [
				{
					type: 'create',
					action: 'create',
					visible: true,
					icon: this.globalIcons.productOfferingRelation.properties,
					disable: true,
					label: this.$t('app.label.PROPERTIES'),
					disableFunction: (_) => {
						return null;
					},
					actionFunction: (entity) => this.handleShowProperties(entity),
				},
			];
		},
		computedFormConfig() {
			if (this.productOfferingTemplate.isOneTimeOffering)
				return 'formProductOfferingRelationForOTC';
			return 'formProductOfferingRelation';
		},
	},
	watch: {
		productOfferingTemplate: {
			handler() {
				this.fetch();
			},
			deep: true,
		},
	},
	methods: {
		handleShowProperties(entity) {
			this.selectedRelation = Object.assign({}, entity);
			this.showProperties = true;
		},
		fetch() {
			this.$refs.list.fetch();
		},
		notifyChange() {
			this.$emit('entityChanged');
		},
		updateAfterChanges() {
			this.fetch();
		},
		relationCreated(entity) {
			/*if (this.tempRelationProperty) {
				let repoName = TypeMetaFactory.getRepoName('ProductOfferingRelationProperty');
				this.tempRelationProperty = Object.assign(this.tempRelationProperty, {
					effectiveStartDate: this.$moment().format(),
					productOfferingRelationId: entity.id,
				});
				RepositoryFactory.get(repoName)
					.create(this.tempRelationProperty, entity.id)
					.then((response) => {
						this.tempRelationProperty = Object.assign({}, null);
						this.$refs.list.fetch();
					})
					.catch((error) => {
						EventBus.$emit('global-error', error);
					});
			}*/
			this.notifyChange();
		},
		relationPropertyUpdated(entity) {
			this.tempRelationProperty = Object.assign({}, entity);
		},
	},
};
</script>

<style scoped></style>
