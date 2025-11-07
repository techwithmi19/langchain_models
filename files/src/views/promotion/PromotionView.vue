<template>
	<v-container v-if="promotion" fluid>
		<v-row>
			<v-col>
				<entity-details-view-header
					:entity="promotion"
					:enable-tags="true"
					show-refresh-button
					@entityTagsUpdated="fetch"
					@refreshEntity="fetch"
				/>
			</v-col>
		</v-row>
		<v-row>
			<v-col>
				<v-tabs show-arrows class="elevation-0" color="primary">
					<v-tabs-slider color="primary"></v-tabs-slider>

					<v-tab>{{ $t('app.label.DETAILS') }}</v-tab>
					<v-tab>{{ $t('app.entity.PROMOTION_PATTERNS') }}</v-tab>
					<v-tab v-if="getSubModule(enums.SUB_MODULES.marketing)">
						{{ $t('app.tab.MARKETING_ENRICHMENT') }}
					</v-tab>
					<v-tab>{{ $t('app.label.EXTENSIONS') }}</v-tab>
					<v-tab v-if="computedIsAdvancedMode">{{
						$t('app.tab.PRODUCTION_TESTING_ADVANCED')
					}}</v-tab>

					<v-tab-item>
						<v-expansion-panels v-model="panels" multiple>
							<v-expansion-panel>
								<v-expansion-panel-header>{{ $t('app.label.DETAILS') }}</v-expansion-panel-header>
								<v-expansion-panel-content>
									<entity-form
										details-fields-name="formPromotion"
										permission-type="Promotion"
										:input-entity="promotion"
										entity-repository-name="repoPromotion"
										@entitySaved="entitySaved"
									/>
								</v-expansion-panel-content>
							</v-expansion-panel>
							<v-expansion-panel>
								<v-expansion-panel-header>
									{{ $t('app.label.PROMOTION_TO_PROMOTION_GROUP') }}
								</v-expansion-panel-header>
								<v-expansion-panel-content>
									<entity-list
										ref="list"
										permission-type="PromotionToPromotionGroup"
										entity-name="Promotion To Promotion Group"
										entity-repository-name="repoPromotionPromotionToPromotionGroup"
										parent-entity-id-key="promotionId"
										entity-type="temporal"
										:parent-entity-id="promotion.id"
										:parent-entity="promotion"
										:card-wrapper="false"
										:parent-entity-change-request-id="promotion.changeRequestId"
										entity-short-name="Promotion To Promotion Group"
										allow-add-sub-entity-to-active-parent
										create-button-name="Add"
										table-no-padding
										create-dialog-title-localization-key="Add"
									/>
								</v-expansion-panel-content>
							</v-expansion-panel>
							<v-expansion-panel>
								<v-expansion-panel-header>
									{{ $t('app.entity.PROMOTION_PATTERNS') }}
								</v-expansion-panel-header>
								<v-expansion-panel-content>
									<entity-list
										entity-name="Promotion Pattern"
										entity-short-name="Promotion Pattern"
										entity-type="temporal"
										parent-entity-id-key="promotionId"
										permission-type="PromotionPattern"
										:parent-entity-id="promotion.id"
										:parent-entity-change-request-id="promotion.changeRequestId"
										:allow-add-sub-entity-to-active-parent="true"
										temporal-entity-allow-delete-only-first-version
										:card-wrapper="false"
										:table-no-padding="true"
										hide-creation-button
										item-no-edit
										item-no-delete
										:auto-inject-actions="false"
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
										:input-entity="promotion"
										entity-repository-name="repoPromotion"
										@entityLocalizationSaved="entitySaved"
									/>
								</v-expansion-panel-content>
							</v-expansion-panel>
						</v-expansion-panels>
					</v-tab-item>

					<v-tab-item>
						<promotion-patterns-list-component :promotion="promotion" />
					</v-tab-item>

					<v-tab-item v-if="getSubModule(enums.SUB_MODULES.marketing)">
						<marketing-enrichment-container-reference-component
							v-if="promotion"
							:reference-id="promotion.id"
							:reference-change-request-id="changeRequestId"
							reference-type="Promotion"
							:reference-name="promotion.name"
						/>
					</v-tab-item>

					<v-tab-item>
						<entity-extensions-wrapper
							:input-entity="promotion"
							input-entity-repo-name="repoPromotion"
							reference-type="Promotion"
							@extendedParametersUpdated="entitySaved"
							@extendedParametersDeleted="entitySaved"
							@refresh="fetch"
						/>
					</v-tab-item>

					<v-tab-item v-if="computedIsAdvancedMode">
						<entity-production-test-view :entity="promotion" />
					</v-tab-item>
				</v-tabs>
			</v-col>
		</v-row>
	</v-container>
	<entity-view-loader v-else />
</template>

<script>
import { RepositoryFactory } from '@/utils/repository/RepositoryFactory';
import { EventBus } from '@/plugins/event-bus';
import EntityDetailsViewHeader from '@/components/commons/EntityDetailsViewHeader';
import EntityForm from '@/components/commons/EntityForm';
import EntityViewLoader from '@/components/commons/EntityViewLoader';
import GlobalTabsMixin from '@/layout/mixin/GlobalTabsMixin';
import EntityLocalizationForm from '@/components/commons/EntityLocalizationForm';
import { mapGetters } from 'vuex';
import EntityList from '@/components/commons/EntityList';
import PromotionPatternsListComponent from '@/components/promotion/promotion-pattern/PromotionPatternsListComponent';
import MarketingEnrichmentContainerReferenceComponent from '@/components/marketing-catalog/MarketingEnrichmentContainerReferenceComponent';
import EntityExtensionsWrapper from '@/components/commons/utils/EntityExtensionsWrapper';
import EntityProductionTestView from '@/components/versioning/entity-test/EntityProductionTestView';
import store from '@/store/store';

export default {
	name: 'PromotionView',
	components: {
		EntityExtensionsWrapper,
		PromotionPatternsListComponent,
		EntityList,
		EntityForm,
		EntityDetailsViewHeader,
		EntityViewLoader,
		EntityLocalizationForm,
		MarketingEnrichmentContainerReferenceComponent,
		EntityProductionTestView,
	},
	mixins: [GlobalTabsMixin],
	props: {
		id: {
			type: String,
			required: true,
		},
		changeRequestId: {
			type: String,
		},
	},
	data() {
		return {
			promotion: null,
			panels: [0],
		};
	},
	computed: {
		...mapGetters('config', {
			getLocalizationState: 'getLocalizationState',
		}),
		...mapGetters('applicationState', {
			getSubModule: 'getSubModule',
		}),
		computedIsAdvancedMode() {
			return store.getters['config/getAdvancedMode'];
		},
	},
	watch: {
		id: {
			handler(value) {
				this.fetch();
			},
			immediate: true,
		},
		changeRequestId: {
			handler(value) {
				this.fetch();
			},
		},
	},
	activated() {
		this.$store.dispatch('catalog/setContextEntity', {
			id: this.id,
			value: this.promotion,
		});
	},
	methods: {
		fetch() {
			RepositoryFactory.get('repoPromotion')
				.get(this.id, this.changeRequestId)
				.then((response) => {
					this.promotion = response.data[0];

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
