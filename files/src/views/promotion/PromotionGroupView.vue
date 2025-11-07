<template>
	<v-container v-if="promotionGroup" fluid>
		<v-row>
			<v-col class="d-flex flex-row align-center justify-space-between">
				<entity-details-view-header
					:entity="promotionGroup"
					:enable-tags="true"
					@entityTagsUpdated="fetch"
				/>
			</v-col>
		</v-row>
		<v-row>
			<v-col>
				<v-tabs show-arrows class="elevation-0" color="primary">
					<v-tabs-slider color="primary"></v-tabs-slider>

					<v-tab>{{ $t('app.label.DETAILS') }}</v-tab>
					<v-tab v-if="!ifContainsPromoGroups">
						{{ $t('app.entity.PROMOTIONS') }}
					</v-tab>
					<v-tab>{{ $t('app.label.EXTENSIONS') }}</v-tab>

					<v-tab-item>
						<v-expansion-panels v-model="panels" multiple>
							<v-expansion-panel>
								<v-expansion-panel-header>{{ $t('app.label.DETAILS') }}</v-expansion-panel-header>
								<v-expansion-panel-content>
									<promotion-group-form-component
										action-override="view"
										:input-entity="promotionGroup"
										:promotions-groups="promotionGroupsToAdd"
										@entitySaved="entityChanged"
									/>
								</v-expansion-panel-content>
							</v-expansion-panel>
							<v-expansion-panel>
								<v-expansion-panel-header>
									{{ $t('app.tab.CONSTRAINTS') }}
								</v-expansion-panel-header>
								<v-expansion-panel-content>
									<entity-list
										entity-form-config-name="formPromotionGroupConstraint"
										entity-table-config-name="headersPromotionGroupConstraint"
										entity-repository-name="repoPromotionGroupConstraint"
										:parent-entity-id="promotionGroup.id"
										:parent-entity-change-request-id="promotionGroup.changeRequestId"
										parent-entity-id-key="promotionGroupId"
										entity-name="Constraint"
										entity-type-name="PromotionGroupConstraint"
										entity-short-name="Constraint"
										:disable-router-link="true"
										permission-type="PromotionGroupConstraint"
										allow-add-sub-entity-to-active-parent
										entity-type="temporal"
										:card-wrapper="false"
										:enable-advanced-filters="false"
										table-no-padding
										create-button-name="Add"
										create-dialog-title-localization-key="app.label.Add"
									/>
								</v-expansion-panel-content>
							</v-expansion-panel>
						</v-expansion-panels>
					</v-tab-item>

					<v-tab-item v-if="!ifContainsPromoGroups">
						<v-card class="px-4 py-3" elevation="1">
							<entity-list
								ref="PromoToGroupList"
								:table-no-padding="true"
								entity-repository-name="repoPromotionGroupSubPromotionToPromotionGroup"
								permission-type="PromotionToPromotionGroup"
								entity-name="Promotion To Promotion Group"
								entity-type="temporal"
								:enable-draft-tabs="false"
								entity-short-name="Promotion To Promotion Group Link"
								:card-wrapper="false"
								:dialog-max-width="800"
								allow-add-sub-entity-to-active-parent
								parent-entity-id-key="promotionGroupId"
								:parent-entity-id="promotionGroup.id"
								:parent-entity="promotionGroup"
								:parent-entity-change-request-id="promotionGroup.changeRequestId"
							>
								<template v-slot:entityCreationButtonAppend>
									<entity-creation-button
										button-name="Create"
										content-class="ml-2"
										permission-type="Promotion"
										@create="initCreatePromotion"
									/>
								</template>
							</entity-list>
						</v-card>
					</v-tab-item>
					<v-tab-item>
						<entity-extensions-wrapper
							:input-entity="promotionGroup"
							input-entity-repo-name="repoPromotionGroup"
							reference-type="PromotionGroup"
							@extendedParametersUpdated="entityChanged"
							@extendedParametersDeleted="entityChanged"
							@refresh="fetch"
						/>
					</v-tab-item>
				</v-tabs>
			</v-col>
		</v-row>

		<entity-dialog
			v-model="createPromoDialog"
			details-fields-name="formPromotion"
			:title="$t('app.entity.PROMO_NEW_PROMO')"
			@close="cancelCreatePromotion"
		>
			<entity-form
				v-if="createPromoDialog"
				details-fields-name="formPromotion"
				action-override="create"
				entity-repository-name="repoPromotion"
				permission-type="Promotion"
				@entityCreated="promotionCreated"
				@actionDiscardCreateEditEntity="cancelCreatePromotion"
			/>
		</entity-dialog>
	</v-container>
	<entity-view-loader v-else />
</template>

<script>
import { mapGetters } from 'vuex';
import { EventBus } from '@/plugins/event-bus';
import { globalFetchMixin } from '@/utils/repository/GlobalFetchFactory';
import { RepositoryFactory } from '@/utils/repository/RepositoryFactory';
import { ManageableEntityChecker } from '@/utils/ManageableEntityChecker';

import EntityList from '@/components/commons/EntityList';
import EntityViewLoader from '@/components/commons/EntityViewLoader';
import EntityDetailsViewHeader from '@/components/commons/EntityDetailsViewHeader';
import EntitySelectionFetchMode from '@/utils/mixins/EntitySelectionFetchMode';
import GlobalTabsMixin from '@/layout/mixin/GlobalTabsMixin';
import EntityCreationButton from '@/components/commons/EntityCreationButton';
import EntityDialog from '@/components/commons/EntityDialog';
import EntityForm from '@/components/commons/EntityForm';
import PromotionGroupFormComponent from '@/components/promotion-group/components/PromotionGroupFormComponent';
import EntityExtensionsWrapper from '@/components/commons/utils/EntityExtensionsWrapper';

export default {
	name: 'PromotionGroupView',
	components: {
		EntityExtensionsWrapper,
		PromotionGroupFormComponent,
		EntityDialog,
		EntityForm,
		EntityCreationButton,
		EntityList,
		EntityViewLoader,
		EntityDetailsViewHeader,
	},
	mixins: [EntitySelectionFetchMode, GlobalTabsMixin, globalFetchMixin],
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
		panels: [0, 1],
		promotionGroup: null,
		selectionFetchMode: null,
		selectionFetchModeId: null,
		ifContainsPromoGroups: false,
		promotionGroupsToAdd: [],
		createPromoDialog: false,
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
			getSelectedChangeRequest: 'getSelectedChangeRequest',
			getChangeRequestById: 'getChangeRequestById',
		}),
		...mapGetters('applicationState', {
			getFeatureState: 'getFeatureState',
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
			value: this.promotionGroup,
		});
	},
	methods: {
		entityChanged(entity) {
			if (entity) {
				this.handleEntityChangeForGlobalTabs(entity, this.changeRequestId);
				this.fetch();
			}
		},
		fetch() {
			RepositoryFactory.get('repoPromotionGroup')
				.get(this.id, this.changeRequestId)
				.then((response) => {
					if (response.data && response.data.length > 1) {
						EventBus.$emit(
							'global-info',
							'More than one Promotion Group was fetched - the first one is picked'
						);
					}
					this.promotionGroup = response.data[0];

					let fetchMode = this.calculateSelectionFetchMode(response.data[0]);
					if (fetchMode) {
						this.selectionFetchMode = fetchMode.selectionFetchMode;
						this.selectionFetchModeId = fetchMode.selectionFetchModeId;
					}

					this.$store.dispatch('catalog/setContextEntity', {
						id: this.id,
						value: response.data[0],
					});
					this.fetchAllChildrenForPromoGroup(this.promotionGroup);
				})
				.catch((error) => {
					EventBus.$emit('global-error', error);
				});
		},
		fetchAllPromosForPromoGroup(group) {
			return this.globalFetch('repoPromotionGroupToPromotion', 'all', null, group.id);
		},
		fetchAllChildrenForPromoGroup(group) {
			return RepositoryFactory.get('repoPromotionGroup')
				.get(group.id, null, true, 'children')
				.then((response) => {
					if (response.data && response.data.length > 0) {
						for (let el of response.data) {
							if (!el['deletedTimestamp']) {
								this.ifContainsPromoGroups = true;
								break;
							}
						}
					}
				});
		},
		checkEntityManageable(promo) {
			return ManageableEntityChecker.checkEntityManageable(promo, 'update');
		},
		initCreatePromotion() {
			this.createPromoDialog = true;
		},
		promotionCreated(promo) {
			RepositoryFactory.get('repoPromotionToPromotionGroup')
				.create({
					promotionId: promo.id,
					promotionGroupId: this.promotionGroup.id,
				})
				.then((response) => {
					this.cancelCreatePromotion();
					EventBus.$emit('refreshChildEntityList', this.promotionGroup.id);
				})
				.catch((error) => {
					EventBus.$emit('global-error', error);
				})
				.finally((_) => {});
		},
		cancelCreatePromotion() {
			this.createPromoDialog = false;
		},
	},
};
</script>

<style scoped></style>
