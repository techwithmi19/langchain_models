<template>
	<v-expansion-panels v-model="panels" multiple>
		<v-expansion-panel>
			<v-expansion-panel-header>
				{{ $t('app.entity.TARGETED_PROMOTIONS') }}
			</v-expansion-panel-header>
			<v-expansion-panel-content>
				<entity-data-table
					:entities="entities"
					entity-headers-name="headersSubPromotion"
					entity-type="temporal"
					:auto-inject-actions="false"
					:search="search"
					disable-router-link
					:plain="false"
					item-no-edit
					item-no-delete
					:loading="loading"
					@refreshDataTableData="fetch"
					@searchInput="search = $event"
				>
					<template v-slot:custom.referenceEntity="{ entity }">
						<template v-if="entity.__referenceType === 'ProductOffering'">
							{{ $t('app.label.SELF') }}
						</template>
						<template v-else>
							<span>
								{{
									$t('app.label.REFERENCE_VIA', {
										type: $t(`app.dynamic.types.short.${entity.__referenceType}`),
									})
								}}
							</span>
							<entity-value-render
								:entity="entity"
								:definition="getReferenceEntityDefinition(entity)"
								fetch-reference
							/>
						</template>
					</template>
				</entity-data-table>
			</v-expansion-panel-content>
		</v-expansion-panel>

		<v-expansion-panel>
			<v-expansion-panel-header>
				{{ $t('app.entity.FILTERED_PROMOTIONS') }}
			</v-expansion-panel-header>
			<v-expansion-panel-content>
				<entity-list
					entity-form-config-name="formPromotion"
					entity-table-config-name="headersPromotion"
					entity-repository-name="repoPoAllPromotions"
					permission-type="Promotion"
					entity-name="Promotion"
					:parent-entity-id="productOffering.id"
					:parent-entity-change-request-id="productOffering.changeRequestId"
					entity-type="temporal"
					entity-short-name="Promotion"
					item-no-delete
					item-no-edit
					:auto-inject-actions="false"
					hide-creation-button
					:card-wrapper="false"
					allow-add-sub-entity-to-active-parent
					:enable-advanced-filters="false"
				/>
			</v-expansion-panel-content>
		</v-expansion-panel>
		<v-expansion-panel>
			<v-expansion-panel-header>{{ $t('app.entity.AWARDED_PROMOTIONS') }}</v-expansion-panel-header>
			<v-expansion-panel-content>
				<entity-list
					entity-form-config-name="formPromotion"
					entity-table-config-name="headersPromotion"
					entity-repository-name="repoProductOfferingAwardPromotions"
					permission-type="Promotion"
					entity-name="Promotion"
					:parent-entity-id="productOffering.id"
					:parent-entity-change-request-id="productOffering.changeRequestId"
					entity-type="temporal"
					entity-short-name="Promotion"
					item-no-delete
					item-no-edit
					:auto-inject-actions="false"
					hide-creation-button
					:card-wrapper="false"
					allow-add-sub-entity-to-active-parent
					:enable-advanced-filters="false"
				/>
			</v-expansion-panel-content>
		</v-expansion-panel>
	</v-expansion-panels>
</template>

<script>
import EntityDataTable from '@/components/commons/EntityDataTable';

import { EventBus } from '@/plugins/event-bus';
import { mapGetters } from 'vuex';
import ComputedItem from '@/utils/mixins/ComputedItem';
import { globalFetchMixin } from '@/utils/repository/GlobalFetchFactory';
import EntityList from '@/components/commons/EntityList';
import EntityValueRender from '@/components/commons/EntityValueRender';
import { TypeMetaFactory } from '@/utils/TypeMetaFactory';

export default {
	name: 'ProductOfferingSubEntitiesSubPromotionListComponent',
	components: {
		EntityValueRender,
		EntityList,
		EntityDataTable,
	},
	mixins: [ComputedItem, globalFetchMixin],
	props: {
		productOffering: {
			type: Object,
			required: true,
		},
	},
	data: () => ({
		entities: [],
		panels: [0, 1, 2],
		search: null,
		loading: false,
		selectionFetchMode: null,
		selectionFetchModeId: null,
		referenceTypes: [
			'ProductOffering',
			'ProductCatalog',
			'ProductOfferingTechnicalCategory',
			'ProductOfferingHierarchicalCategory',
		],
	}),
	computed: {
		...mapGetters('catalog', {
			getFetchMode: 'getFetchMode',
			getFetchModeId: 'getFetchModeId',
		}),
		...mapGetters('versioning', {
			getChangeRequestById: 'getChangeRequestById',
		}),
	},
	watch: {
		productOffering: {
			handler() {
				this.fetch();
			},
			deep: true,
		},
	},
	mounted() {
		this.fetch();
	},
	methods: {
		fetch() {
			this.loading = true;
			this.computeFetchMode();
			this.entities = [];
			this.globalFetch(
				'repoPoTargetPromotions',
				this.selectionFetchMode,
				this.selectionFetchModeId,
				this.productOffering.id
			)
				.then((response) => {
					let tree = response.data;
					this.entities = this.referenceTypes
						.filter((type) => !!tree[type])
						.map((type) => {
							return Object.entries(tree[type]).map(([key, value]) =>
								value.map((el) => {
									el.referenceEntity = key;
									el.__referenceType = type.replaceAll(' ', '');
									return el;
								})
							);
						})
						.flat(2);
				})
				.catch((error) => {
					EventBus.$emit('global-error', error);
				})
				.finally(() => {
					this.loading = false;
				});
		},
		computeFetchMode() {
			if (this.getChangeRequestById(this.productOffering['changeRequestId']).branch.isActive) {
				this.selectionFetchMode = this.getFetchMode;
				this.selectionFetchModeId = this.getFetchModeId;
			} else {
				this.selectionFetchMode = 'mergedChangeRequest';
				this.selectionFetchModeId = this.productOffering['changeRequestId'];
			}
		},
		getReferenceEntityDefinition(entity) {
			let def = {
				value: 'referenceEntity',
				type: 'text',
				link: true,
				referenceType: entity?.__referenceType,
			};
			let type = entity.__referenceType;
			if (type === 'ProductOffering') {
				def['type'] = 'reference';
				def['referenceRepositoryName'] = TypeMetaFactory.getRepoName(type);
				def['referenceType'] = type;
			} else if (type === 'ProductCatalog') {
				def['type'] = 'reference';
				def['referenceRepositoryName'] = 'repoProductCatalog';
				def['referenceType'] = 'ProductCatalog';
			} else if (type === 'ProductOfferingHierarchicalCategory') {
				def['type'] = 'reference';
				def['referenceRepositoryName'] = 'repoProductOfferingHierarchicalCategory';
				def['referenceType'] = 'ProductOfferingHierarchicalCategory';
			} else if (type === 'ProductOfferingTechnicalCategory') {
				def['type'] = 'reference';
				def['referenceRepositoryName'] = TypeMetaFactory.getRepoName(type);
				def['referenceType'] = type;
			}
			return def;
		},
	},
};
</script>

<style scoped></style>
