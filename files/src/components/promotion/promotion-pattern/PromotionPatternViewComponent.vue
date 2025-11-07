<template>
	<v-expansion-panels v-if="promotionPattern" v-model="panels" multiple>
		<v-expansion-panel>
			<v-expansion-panel-header>{{ $t('app.label.DETAILS') }}</v-expansion-panel-header>
			<v-expansion-panel-content>
				<entity-form
					details-fields-name="formPromotionPattern"
					permission-type="PromotionPattern"
					:input-entity="promotionPattern"
					entity-repository-name="repoPromotionPattern"
					:parent-entity-id="promotion.id"
					parent-entity-id-key="promotionId"
					@entitySaved="entitySaved"
				/>
			</v-expansion-panel-content>
		</v-expansion-panel>

		<v-expansion-panel>
			<v-expansion-panel-header>
				{{ $t('app.label.FILTERS') }}
			</v-expansion-panel-header>
			<v-expansion-panel-content>
				<entity-list
					entity-name="Promotion Filter"
					entity-short-name="Filter"
					entity-type="temporal"
					permission-type="PromotionFilter"
					parent-entity-id-key="promotionPatternId"
					:parent-entity="promotionPattern"
					:parent-entity-id="promotionPattern.id"
					:parent-entity-change-request-id="promotionPattern.changeRequestId"
					allow-add-sub-entity-to-active-parent
					:card-wrapper="false"
					table-no-padding
					create-button-name="Add"
					create-dialog-title-localization-key="app.label.ADD"
					item-no-edit
					temporal-entity-check-parent-lock-on-create
					:enable-advanced-filters="false"
				/>
			</v-expansion-panel-content>
		</v-expansion-panel>

		<v-expansion-panel>
			<v-expansion-panel-header>
				{{ $t('app.label.MONETARY_FILTERS') }}
			</v-expansion-panel-header>
			<v-expansion-panel-content>
				<entity-list
					entity-type="temporal"
					permission-type="PromotionMonetaryFilter"
					parent-entity-id-key="promotionPatternId"
					:parent-entity="promotionPattern"
					:parent-entity-id="promotionPattern.id"
					:parent-entity-change-request-id="promotionPattern.changeRequestId"
					allow-add-sub-entity-to-active-parent
					:card-wrapper="false"
					table-no-padding
					create-button-name="Add"
					create-dialog-title-localization-key="app.label.ADD"
					temporal-entity-check-parent-lock-on-create
					:enable-advanced-filters="false"
					:dynamic-hide-and-nullify-config="{
						filterScope: (entity) => calculatedPriceTypeIsSubtotal(entity),
						filterProductOfferingIds: (entity) => calculatedPriceTypeIsSubtotal(entity),
						filterProductCatalogIds: (entity) => calculatedPriceTypeIsSubtotal(entity),
						filterTechnicalCategoryIds: (entity) => calculatedPriceTypeIsSubtotal(entity),
						filterHCategoryIds: (entity) => calculatedPriceTypeIsSubtotal(entity),
					}"
					:enable-draft-tabs="false"
				/>
			</v-expansion-panel-content>
		</v-expansion-panel>

		<v-expansion-panel>
			<v-expansion-panel-header>
				{{ $t('app.label.ACTIONS') }}
			</v-expansion-panel-header>
			<v-expansion-panel-content>
				<promotion-action-list-component :promotion-pattern="promotionPattern" />
			</v-expansion-panel-content>
		</v-expansion-panel>

		<v-expansion-panel :disabled="promotion.isBundleOnly">
			<v-expansion-panel-header>
				{{ $t('app.entity.BUSINESS_RULES') }}
			</v-expansion-panel-header>
			<v-expansion-panel-content>
				<entity-list
					entity-name="Business Rule Link"
					entity-short-name="Business Rule Link"
					entity-type="immutable"
					parent-entity-id-key="promotionPatternId"
					permission-type="PromotionPatternToBusinessPolicyRule"
					:parent-entity="promotionPattern"
					:parent-entity-id="promotionPattern.id"
					:parent-entity-change-request-id="promotionPattern.changeRequestId"
					allow-add-sub-entity-to-active-parent
					entity-list-config-name="listPromotionBusinessRule"
					:enable-advanced-filters="false"
					:card-wrapper="false"
					table-no-padding
					create-button-name="Add"
					create-dialog-title-localization-key="app.label.ADD"
				/>
			</v-expansion-panel-content>
		</v-expansion-panel>

		<v-expansion-panel v-if="getLocalizationState">
			<v-expansion-panel-header>
				<span>
					{{ $t('app.label.LOCALIZATION') }}
					<v-icon small>{{ globalIcons.actions.localize }}</v-icon></span
				>
			</v-expansion-panel-header>
			<v-expansion-panel-content>
				<entity-localization-form
					:input-entity="promotionPattern"
					entity-repository-name="repoPromotionPattern"
					@entityLocalizationSaved="entitySaved"
				/>
			</v-expansion-panel-content>
		</v-expansion-panel>

		<v-expansion-panel>
			<v-expansion-panel-header>
				{{ $t('app.label.EXTENSIONS') }}
			</v-expansion-panel-header>
			<v-expansion-panel-content>
				<entity-extensions-wrapper
					:input-entity="promotionPattern"
					input-entity-repo-name="repoPromotionPattern"
					:parent-id="promotion.id"
					:panels-wrapper="false"
					reference-type="PromotionPattern"
					@extendedParametersUpdated="entitySaved"
					@extendedParametersDeleted="entitySaved"
					@refresh="fetch"
				/>
			</v-expansion-panel-content>
		</v-expansion-panel>
	</v-expansion-panels>
	<entity-view-loader v-else />
</template>

<script>
import { RepositoryFactory } from '@/utils/repository/RepositoryFactory';
import { EventBus } from '@/plugins/event-bus';
import EntityForm from '../../commons/EntityForm';
import EntityList from '../../commons/EntityList';
import EntityViewLoader from '../../commons/EntityViewLoader';
import GlobalTabsMixin from '@/layout/mixin/GlobalTabsMixin';
import EntityLocalizationForm from '../../commons/EntityLocalizationForm';
import { mapGetters } from 'vuex';
import PromotionActionListComponent from '@/components/promotion/promotion-pattern/PromotionActionListComponent';
import EntityExtensionsWrapper from '@/components/commons/utils/EntityExtensionsWrapper';

export default {
	name: 'PromotionPatternViewComponent',
	components: {
		EntityExtensionsWrapper,
		PromotionActionListComponent,
		EntityList,
		EntityForm,
		EntityViewLoader,
		EntityLocalizationForm,
	},
	mixins: [GlobalTabsMixin],
	props: {
		promotion: {
			type: Object,
			required: true,
		},
		id: {
			type: String,
			required: true,
		},
		changeRequestId: {
			type: String,
			required: true,
		},
	},
	data() {
		return {
			promotionPattern: null,
			panels: [0],
		};
	},
	computed: {
		...mapGetters('config', {
			getLocalizationState: 'getLocalizationState',
		}),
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
			immediate: true,
		},
	},
	methods: {
		fetch() {
			RepositoryFactory.get('repoPromotionPattern')
				.get(this.id, this.changeRequestId, this.promotion.id)
				.then((response) => {
					this.promotionPattern = response.data[0];
				})
				.catch((error) => {
					EventBus.$emit('global-error', error);
				});
		},
		entitySaved(entity) {
			if (entity) {
				this.handleEntityChangeForGlobalTabs(entity, this.changeRequestId);
				this.fetch();
				this.$emit('entitySaved');
			}
		},
		operatorEqualsAndNotEquals(entity) {
			return entity.operator === 'equals' || entity.operator === 'notEquals';
		},
		noOperatorEqualsAndNotEquals(entity) {
			return entity.operator !== 'equals' && entity.operator !== 'notEquals';
		},
		calculatedPriceTypeIsSubtotal(entity) {
			return entity.calculatedPriceType === 'SUBTOTAL';
		},
	},
};
</script>

<style scoped></style>
