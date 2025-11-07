<template>
	<v-container fluid class="pa-0 ma-0">
		<v-row justify="space-between">
			<v-col> </v-col>
			<v-col cols="auto">
				<v-btn small icon @click="refresh">
					<v-icon small>{{ globalIcons.refresh }}</v-icon>
				</v-btn>
			</v-col>
		</v-row>
		<v-divider />
		<v-row class="pa-0 ma-0">
			<v-col class="pa-0 ma-0">
				<v-treeview :items="tree" item-key="id" item-text="name" class="body-2" open-on-click>
					<template v-slot:label="{ item }">
						<div v-if="item.header" class="d-flex flex-row align-center">
							<v-icon class="mx-4" :color="resolveNodeIconColor(item)">
								{{ resolveIcon(item) }}
							</v-icon>
							<span :class="`${resolveNodeNameColor(item)}--text`" class="mr-2">
								{{ item.name }}
							</span>
							<entity-management-actions
								v-if="item.header"
								:entity="eligibilityCondition"
								no-delete
								:edit-icon="globalIcons.actions.add"
								icon-size="20"
								@editManagedEntity="initAddCriteria(item)"
							/>
						</div>
						<div v-else class="d-flex flex-row align-center">
							<v-icon class="mx-4" :color="resolveNodeIconColor(item)">
								{{ resolveIcon(item) }}
							</v-icon>
							<entity-value-render
								:entity="item"
								:fetch-reference="true"
								no-text-truncate
								:definition="{
									value: 'id',
									type: 'reference',
									referenceRepositoryName: item.__repo,
									link: true,
								}"
							/>
							<v-chip v-if="!item.included" small color="red darken-1" dark class="mx-3">
								{{ $t('app.label.EXCLUDED') }}
							</v-chip>
						</div>
					</template>
					<template v-slot:append="{ item }">
						<div class="d-flex flex-row align-center fill-height justify-start">
							<entity-management-actions
								v-if="!item.header"
								class="mx-2"
								:entity="eligibilityCondition"
								no-delete
								:edit-icon="globalIcons.actions.delete"
								icon-size="20"
								@editManagedEntity="initDeleteCriteria(item)"
							/>
						</div>
					</template>
				</v-treeview>
			</v-col>

			<v-col v-if="criteriaAddDialog" class="d-flex flex-row pa-0 ma-0 layer-left-border">
				<div class="pa-3 flex-grow-1">
					<div class="subtitle-1 mb-4">{{ $t('app.label.DETAILS') }}</div>
					<entity-form
						:details-fields-override="formConfig"
						:permission-type="computedPermissionType"
						:create-button-name="$t('app.label.ADD')"
						action-override="create"
						@entityCreationDelegate="addCriteria"
						@entity-updated="handleAddCriteriaUpdate"
						@actionDiscardCreateEditEntity="dismissAddCriteria"
					/>
				</div>
			</v-col>
		</v-row>

		<entity-dialog
			v-model="criteriaDeletionDialog"
			:title="'Remove Eligibility Criteria from Condition'"
			@close="dismissDeleteCriteria"
		>
			<div v-if="tempCriteria" class="pl-1 pb-4 body-1">
				{{
					$t('app.notification.ELIGIBILITY_CONDITION_REMOVE_CRITERIA', {
						type: tempCriteria.type,
						id: tempCriteria.id,
					})
				}}
			</div>
			<div>
				<v-btn color="primary" class="mr-2" @click="deleteCriteria">
					{{ $t('app.label.REMOVE_ACTION') }}
				</v-btn>
				<cancel-action-button @click="dismissDeleteCriteria" />
			</div>
		</entity-dialog>
	</v-container>
</template>

<script>
import { globalFetchMixin } from '@/utils/repository/GlobalFetchFactory';
import { mapGetters } from 'vuex';
import icons from '../../../../utils/mixins/icons/icons-configuration';
import EntityForm from '../../../commons/EntityForm';
import EntityManagementActions from '../../../commons/EntityManagementActions';
import EntityValueRender from '@/components/commons/EntityValueRender';
import EntityDialog from '@/components/commons/EntityDialog';
import CancelActionButton from '@/components/commons/utils/CancelActionButton';
import { RepositoryFactory } from '@/utils/repository/RepositoryFactory';
import { TypeMetaFactory } from '@/utils/TypeMetaFactory';
import { EventBus } from '@/plugins/event-bus';
import cloneDeep from 'lodash-es/cloneDeep';
import set from 'lodash-es/set';

export default {
	name: 'EligibilityConditionStructureComponent',
	components: {
		CancelActionButton,
		EntityDialog,
		EntityValueRender,
		EntityManagementActions,
		EntityForm,
	},
	mixins: [globalFetchMixin, icons],
	props: {
		conditionType: {
			type: String,
			default: 'pure',
		},
		eligibilityCondition: {
			type: Object,
			required: true,
		},
	},
	data: () => ({
		tree: [],
		versionVisibility: false,
		deleteConfiguration: null,
		deleteConfigurationDialog: false,
		conditionAddConfiguration: null,
		conditionAddConfigurationDialog: false,
		criteriaDeletionDialog: false,
		criteriaAddDialog: false,
		tempCriteria: null,
		tempCriteriaType: null,
		formConfig: {},
	}),
	computed: {
		computedCategories() {
			let categories = [
				{
					id: 'Market',
					name: 'Market',
					type: 'Market',
					fields: ['includedMarkets'],
					conditionField: 'marketId',
					store: 'markets',
					header: true,
					permission: 'EligibilityCondition',
					referenceRepositoryName: 'repoMarket',
				},
				{
					id: 'Brand',
					name: 'Brand',
					type: 'Brand',
					fields: ['brands'],
					conditionField: 'brandId',
					store: 'brands',
					single: true,
					header: true,
					permission: 'EligibilityCondition',
					referenceRepositoryName: 'repoBrand',
				},
				{
					id: 'CustomerCategory',
					name: 'Customer Category',
					type: 'CustomerCategory',
					fields: ['includedCustomerCategories'],
					conditionField: 'customerCategoryId',
					store: 'customerCategories',
					header: true,
					permission: 'EligibilityCondition',
					referenceRepositoryName: 'repoCustomerCategory',
				},
				{
					id: 'DistributionChannel',
					name: 'Distribution Channel',
					type: 'DistributionChannel',
					fields: ['includedDistributionChannels'],
					store: 'distributionChannels',
					conditionField: 'distributionChannelId',
					header: true,
					permission: 'EligibilityCondition',
					referenceRepositoryName: 'repoDistributionChannel',
				},
			];
			if (this.conditionType === 'pure') {
				return categories;
			} else if (this.conditionType === 'price') {
				return categories.filter(
					(category) => category.id === 'Market' || category.id === 'CustomerCategory'
				);
			}
			return [];
		},
		computedRepository() {
			if (this.conditionType === 'pure') {
				return RepositoryFactory.get(TypeMetaFactory.getRepoName('EligibilityCondition'));
			} else {
				return RepositoryFactory.get(
					TypeMetaFactory.getRepoName('ProdOfferingPriceEligibilityCondition')
				);
			}
		},
		computedPermissionType() {
			if (this.conditionType === 'pure') {
				return 'EligibilityCondition';
			} else {
				return 'ProdOfferingPriceEligibilityCondition';
			}
		},
	},
	watch: {
		eligibilityCondition: {
			handler() {
				this.fetch();
			},
			deep: true,
		},
		conditionType() {
			this.fetch();
		},
	},
	mounted() {
		this.fetch();
	},
	methods: {
		fetch() {
			let tempTree = this.computedCategories;

			tempTree = tempTree.map((el) => {
				let resultingEl = { ...el, children: [] };
				if (el.type === 'Brand') {
					if (
						this.eligibilityCondition.includedBrandIds &&
						this.eligibilityCondition.includedBrandIds.length > 0
					) {
						resultingEl['children'].push(
							...this.eligibilityCondition.includedBrandIds.map((tempEl) => {
								return {
									id: tempEl,
									included: true,
									type: 'Brand',
									changeRequestId: this.eligibilityCondition.changeRequestId,
									__repo: 'repoBrand',
								};
							})
						);
					}
				} else if (el.type === 'Market') {
					if (
						this.eligibilityCondition.includedMarketIds &&
						this.eligibilityCondition.includedMarketIds.length > 0
					) {
						resultingEl['children'].push(
							...this.eligibilityCondition.includedMarketIds.map((tempEl) => {
								return {
									id: tempEl,
									included: true,
									type: 'Market',
									changeRequestId: this.eligibilityCondition.changeRequestId,
									__repo: 'repoMarket',
								};
							})
						);
					}

					if (
						this.eligibilityCondition.excludedMarketIds &&
						this.eligibilityCondition.excludedMarketIds.length > 0
					) {
						resultingEl['children'].push(
							...this.eligibilityCondition.excludedMarketIds.map((tempEl) => {
								return {
									id: tempEl,
									included: false,
									type: 'Market',
									changeRequestId: this.eligibilityCondition.changeRequestId,
									__repo: 'repoMarket',
								};
							})
						);
					}
				} else if (el.type === 'DistributionChannel') {
					if (
						this.eligibilityCondition.includedDistributionChannelIds &&
						this.eligibilityCondition.includedDistributionChannelIds.length > 0
					) {
						resultingEl['children'].push(
							...this.eligibilityCondition.includedDistributionChannelIds.map((tempEl) => {
								return {
									id: tempEl,
									included: true,
									type: 'DistributionChannel',
									changeRequestId: this.eligibilityCondition.changeRequestId,
									__repo: 'repoDistributionChannel',
								};
							})
						);
					}

					if (
						this.eligibilityCondition.excludedDistributionChannelIds &&
						this.eligibilityCondition.excludedDistributionChannelIds.length > 0
					) {
						resultingEl['children'].push(
							...this.eligibilityCondition.excludedDistributionChannelIds.map((tempEl) => {
								return {
									id: tempEl,
									included: false,
									type: 'DistributionChannel',
									changeRequestId: this.eligibilityCondition.changeRequestId,
									__repo: 'repoDistributionChannel',
								};
							})
						);
					}
				} else if (el.type === 'CustomerCategory') {
					if (
						this.eligibilityCondition.includedCustomerCategoryIds &&
						this.eligibilityCondition.includedCustomerCategoryIds.length > 0
					) {
						resultingEl['children'].push(
							...this.eligibilityCondition.includedCustomerCategoryIds.map((tempEl) => {
								return {
									id: tempEl,
									included: true,
									type: 'CustomerCategory',
									changeRequestId: this.eligibilityCondition.changeRequestId,
									__repo: 'repoCustomerCategory',
								};
							})
						);
					}

					if (
						this.eligibilityCondition.excludedCustomerCategoryIds &&
						this.eligibilityCondition.excludedCustomerCategoryIds.length > 0
					) {
						resultingEl['children'].push(
							...this.eligibilityCondition.excludedCustomerCategoryIds.map((tempEl) => {
								return {
									id: tempEl,
									included: false,
									type: 'CustomerCategory',
									changeRequestId: this.eligibilityCondition.changeRequestId,
									__repo: 'repoCustomerCategory',
								};
							})
						);
					}
				}

				return resultingEl;
			});

			this.tree = tempTree;
		},
		initAddCriteria(typeDescription) {
			this.tempCriteriaType = typeDescription;
			let form = [];
			if (typeDescription.type !== 'Brand') {
				form.push({
					value: 'isIncluded',
					text: this.$t('app.label.INCLUDED'),
					type: 'switch-input',
					defaultValue: true,
				});
			}
			let filterExpression = 'parentMarketId!=null';
			if (typeDescription.type === 'CustomerCategory')
				filterExpression = 'parentCustomerCategoryId!=null';
			set(this.formConfig, 'formRows[0].formRowCols[0].formFields', [
				...form,
				{
					value: 'values',
					text: this.$t(`app.dynamic.types.full.${typeDescription.type}`),
					type: 'reference',
					multiple: true,
					vee: 'required',
					referenceRepositoryName: typeDescription.referenceRepositoryName,
					filterExpression: filterExpression,
				},
			]);
			this.criteriaAddDialog = true;
		},
		dismissAddCriteria() {
			this.tempCriteria = null;
			this.tempCriteriaType = null;
			this.criteriaAddDialog = false;
		},
		handleAddCriteriaUpdate(event) {
			this.tempCriteria = {
				type: this.tempCriteriaType.type,
				included: event.isIncluded,
				ids: event.values,
				__repo: this.tempCriteriaType.referenceRepositoryName,
			};
		},
		addCriteria() {
			let elCriteria = cloneDeep(this.eligibilityCondition);
			let repo = this.computedRepository;
			let payload = {};

			if (this.tempCriteria.type === 'Brand') {
				payload['includedBrandIds'] = elCriteria.includedBrandIds?.length
					? elCriteria.includedBrandIds
					: [];
				payload['includedBrandIds'].push(...this.tempCriteria.ids);
			} else if (this.tempCriteria.type === 'Market') {
				if (this.tempCriteria.included) {
					payload['includedMarketIds'] = elCriteria.includedMarketIds?.length
						? elCriteria.includedMarketIds
						: [];
					payload['includedMarketIds'].push(...this.tempCriteria.ids);
				} else {
					payload['excludedMarketIds'] = elCriteria.excludedMarketIds?.length
						? elCriteria.excludedMarketIds
						: [];
					payload['excludedMarketIds'].push(...this.tempCriteria.ids);
				}
			} else if (this.tempCriteria.type === 'DistributionChannel') {
				if (this.tempCriteria.included) {
					payload['includedDistributionChannelIds'] = elCriteria.includedDistributionChannelIds
						?.length
						? elCriteria.includedDistributionChannelIds
						: [];
					payload['includedDistributionChannelIds'].push(...this.tempCriteria.ids);
				} else {
					payload['excludedDistributionChannelIds'] = elCriteria.excludedDistributionChannelIds
						?.length
						? elCriteria.excludedDistributionChannelIds
						: [];
					payload['excludedDistributionChannelIds'].push(...this.tempCriteria.ids);
				}
			} else if (this.tempCriteria.type === 'CustomerCategory') {
				if (this.tempCriteria.included) {
					payload['includedCustomerCategoryIds'] = elCriteria.includedCustomerCategoryIds?.length
						? elCriteria.includedCustomerCategoryIds
						: [];
					payload['includedCustomerCategoryIds'].push(...this.tempCriteria.ids);
				} else {
					payload['excludedCustomerCategoryIds'] = elCriteria.excludedCustomerCategoryIds?.length
						? elCriteria.excludedCustomerCategoryIds
						: [];
					payload['excludedCustomerCategoryIds'].push(...this.tempCriteria.ids);
				}
			}

			repo
				.updateWithOpts({
					id: this.eligibilityCondition.id,
					payload: payload,
				})
				.then((response) => {
					this.$emit('updateEligibilityCondition', response.data);
					this.dismissAddCriteria();
				})
				.catch((error) => {
					EventBus.$emit('global-error', error);
				});
		},
		initDeleteCriteria(entity) {
			this.tempCriteria = entity;
			this.criteriaDeletionDialog = true;
		},
		dismissDeleteCriteria() {
			this.criteriaDeletionDialog = false;
			this.tempCriteria = null;
		},
		deleteCriteria() {
			let elCriteria = cloneDeep(this.eligibilityCondition);
			let repo = this.computedRepository;
			let payload = {};

			if (this.tempCriteria.type === 'Brand') {
				payload['includedBrandIds'] = elCriteria.includedBrandIds.filter(
					(el) => el !== this.tempCriteria.id
				);
			} else if (this.tempCriteria.type === 'Market') {
				if (this.tempCriteria.included) {
					payload['includedMarketIds'] = elCriteria.includedMarketIds.filter(
						(el) => el !== this.tempCriteria.id
					);
				} else {
					payload['excludedMarketIds'] = elCriteria.excludedMarketIds.filter(
						(el) => el !== this.tempCriteria.id
					);
				}
			} else if (this.tempCriteria.type === 'DistributionChannel') {
				if (this.tempCriteria.included) {
					payload['includedDistributionChannelIds'] =
						elCriteria.includedDistributionChannelIds.filter((el) => el !== this.tempCriteria.id);
				} else {
					payload['excludedDistributionChannelIds'] =
						elCriteria.excludedDistributionChannelIds.filter((el) => el !== this.tempCriteria.id);
				}
			} else if (this.tempCriteria.type === 'CustomerCategory') {
				if (this.tempCriteria.included) {
					payload['includedCustomerCategoryIds'] = elCriteria.includedCustomerCategoryIds.filter(
						(el) => el !== this.tempCriteria.id
					);
				} else {
					payload['excludedCustomerCategoryIds'] = elCriteria.excludedCustomerCategoryIds.filter(
						(el) => el !== this.tempCriteria.id
					);
				}
			}

			repo
				.updateWithOpts({
					id: this.eligibilityCondition.id,
					payload: payload,
				})
				.then((response) => {
					this.$emit('updateEligibilityCondition', response.data);
					this.dismissDeleteCriteria();
				})
				.catch((error) => {
					EventBus.$emit('global-error', error);
				});
		},
		refresh() {
			this.$emit('updateEligibilityCondition', null);
		},
		resolveNodeIconColor(item) {
			if (item.header) {
				if (item.children && !item.children.length) {
					return 'grey';
				} else {
					return 'primary';
				}
			} else {
				if (item['deletedTimestamp']) {
					return 'grey';
				} else {
					return 'orange';
				}
			}
		},
		resolveNodeNameColor(item) {
			let result;
			if ((item.children && !item.children.length) || item['deletedTimestamp']) {
				result = 'grey';
			} else {
				result = 'black';
			}
			return result;
		},
		resolveIcon(item) {
			if (item.header) {
				if (item.type === 'Market') {
					return this.globalIcons.eligibility.market.header;
				}
				if (item.type === 'Brand') {
					return this.globalIcons.eligibility.brand.header;
				}
				if (item.type === 'CustomerCategory') {
					return this.globalIcons.eligibility.customerCategory.header;
				}
				if (item.type === 'DistributionChannel') {
					return this.globalIcons.eligibility.distributionChannel.header;
				}
			} else {
				if (item.type === 'Market') {
					return this.globalIcons.eligibility.market.field;
				}
				if (item.type === 'Brand') {
					return this.globalIcons.eligibility.brand.field;
				}
				if (item.type === 'CustomerCategory') {
					return this.globalIcons.eligibility.customerCategory.field;
				}
				if (item.type === 'DistributionChannel') {
					return this.globalIcons.eligibility.distributionChannel.field;
				}
			}
		},
	},
};
</script>

<style scoped></style>
