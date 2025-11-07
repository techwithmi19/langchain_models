<template>
	<div class="pa-2">
		<entity-form-reference-field
			:value="promotion"
			:form-field="{
				type: 'reference',
				referenceRepositoryName: 'repoPromotion',
				text: 'Promotion',
				returnObject: true,
			}"
			:label="$t('app.entity.PROMOTION')"
			filled
			rounded
			@input="handleSelectPromotion"
		/>

		<entity-form-reference-field
			v-if="promotion"
			:value="promotionPattern"
			:form-field="{
				type: 'reference',
				referenceRepositoryName: 'repoPromotionPattern',
				text: 'Promotion Pattern',
				returnObject: true,
			}"
			:parent-id="promotion.id"
			:label="$t('app.entity.PROMOTION_PATTERN')"
			card-render
			@input="handleSelectPromotionPattern"
		>
			<template v-slot:cardRenderBodyDetails="{ item }">
				<entity-value-render
					:entity="item"
					:definition="{
						value: 'eligibilityConditionId',
						type: 'reference',
						referenceRepositoryName: 'repoEligibilityCondition',
					}"
					fetch-reference
				>
					<template v-slot:appendBottom>
						<span class="pigeon--text">
							{{ $t('app.entity.ELIGIBILITY_CONDITION') }}
						</span>
					</template>
				</entity-value-render>
			</template>
		</entity-form-reference-field>

		<entity-form-reference-field
			v-if="promotionPattern"
			:value="promotionAction"
			:form-field="{
				type: 'reference',
				referenceRepositoryName: 'repoPromotionAction',
				text: 'Promotion Action',
				returnObject: true,
			}"
			:parent-id="promotionPattern.id"
			card-render
			:label="$t('app.entity.PROMOTION_ACTION')"
			@input="handleSelectPromotionAction"
		>
			<template v-slot:cardRenderBodyDetails="{ item }">
				<template v-if="item['priceAlteration']">
					<div class="d-flex flex-row align-start justify-space-between">
						<div>
							<entity-router-link :entity="item['priceAlteration']" />
						</div>

						<div class="font-weight-bold">
							<div v-if="item['priceAlteration']['amount']">
								<entity-money-field
									:value="item['priceAlteration']['amount']"
									:entity="item"
									:definition="{
										currencyKey: 'currencyId',
									}"
								/>
							</div>
							<div v-else>
								<entity-value-render
									:entity="item['priceAlteration']"
									:definition="{
										value: 'amountPercentage',
										type: 'percentage',
									}"
								/>
							</div>
						</div>
					</div>
					<div v-if="item['priceAlteration']['tangibleProductSaleTypeId']" class="pt-2">
						<entity-value-render
							:entity="item['priceAlteration']"
							:definition="{
								value: 'tangibleProductSaleTypeId',
								type: 'reference',
								referenceRepositoryName: 'repoTangibleProductSaleType',
								referenceType: 'TangibleProductSaleType',
							}"
						>
							<template v-slot:appendBottom>
								<span class="pigeon--text">{{ $t('app.entity.SALE_TYPE') }}</span>
							</template>
						</entity-value-render>
					</div>
				</template>
			</template>
		</entity-form-reference-field>
		<div class="pt-3">
			<template v-if="promotionAction">
				<div></div>
				<div>
					<v-radio-group
						:value="involvementType"
						:label="$t('app.label.REFERENCE_TYPE')"
						@change="handleSelectInvolvementType"
					>
						<v-radio :label="$t('app.label.DIRECT')" value="direct" />
						<v-radio
							:label="$t('app.entity.TECHNICAL_CATEGORY')"
							value="technicalCategory"
							:disabled="!computedPromoActionTechnicalCategoriesFilter"
						/>
					</v-radio-group>
				</div>
				<template v-if="involvementType === 'technicalCategory'">
					<template v-if="computedPromoActionTechnicalCategoriesFilter">
						<entity-form-reference-field
							:value="technicalCategory"
							:form-field="{
								type: 'reference',
								referenceRepositoryName: 'repoProductOfferingTechnicalCategory',
								returnObject: true,
							}"
							:label="$t('app.entity.TECHNICAL_CATEGORY')"
							:reference-query-filter="computedPromoActionTechnicalCategoriesFilter"
							filled
							rounded
							@input="handleSelectTechnicalCategory"
						/>
					</template>
					<template v-else></template>
				</template>
			</template>
		</div>
		<div>
			<entity-form-actions
				action="edit"
				:entity="changePayload"
				:loading="loading"
				:save-button-disabled="computedDisabled"
				@actionSaveEntity="handleSave"
				@actionDiscardCreateEditEntity="discard"
			/>
		</div>
	</div>
</template>

<script>
import EntityFormReferenceField from '@/components/commons/EntityFormReferenceField';
import { mapGetters } from 'vuex';
import EntityMoneyField from '@/components/commons/EntityMoneyField';
import EntityValueRender from '@/components/commons/EntityValueRender';
import EntityRouterLink from '@/components/commons/EntityRouterLink';
import _toString from 'lodash-es/toString';
import EntityFormActions from '@/components/commons/EntityFormActions';
import { RepositoryFactory } from '@/utils/repository/RepositoryFactory';
import { TypeMetaFactory } from '@/utils/TypeMetaFactory';
import { EventBus } from '@/plugins/event-bus';

export default {
	name: 'PricePromotionViewAddProdOfferingToPromoComponent',
	components: {
		EntityFormActions,
		EntityRouterLink,
		EntityValueRender,
		EntityMoneyField,
		EntityFormReferenceField,
	},
	props: {
		productOffering: {
			type: Object,
		},
	},
	data() {
		return {
			promotion: null,
			promotionPattern: null,
			promotionAction: null,
			technicalCategory: null,
			involvementType: 'direct',
			changePayload: {},
			deltaPayload: null,
			loading: false,
		};
	},
	computed: {
		...mapGetters('catalog', {
			getFetchMode: 'getFetchMode',
			getFetchModeId: 'getFetchModeId',
		}),
		computedPromoActionTechnicalCategories() {
			return this.promotionAction?.targetTechnicalCategoryIds;
		},
		computedPromoActionTechnicalCategoriesFilter() {
			if (this.promotionAction?.targetTechnicalCategoryIds) {
				return `id=in=(${_toString(this.promotionAction?.targetTechnicalCategoryIds)})`;
			} else {
				return null;
			}
		},
		computedPromoActionProductOfferings() {
			return this.promotionAction?.targetProductOfferingIds || [];
		},
		computedDisabled() {
			return (
				!this.promotion || !this.promotionPattern || !this.promotionAction || !this.involvementType
			);
		},
	},
	methods: {
		handleSelectPromotion(event) {
			this.involvementType = null;
			this.promotionPattern = null;
			this.promotionAction = null;
			this.technicalCategoryId = null;
			this.promotion = event;
		},
		handleSelectPromotionPattern(event) {
			this.involvementType = null;
			this.promotionAction = null;
			this.technicalCategoryId = null;
			this.promotionPattern = event;
		},
		handleSelectPromotionAction(event) {
			this.technicalCategoryId = null;
			this.involvementType = null;
			this.promotionAction = event;
		},
		handleSelectInvolvementType(event) {
			this.technicalCategory = null;
			this.involvementType = event;

			if (this.involvementType === 'direct') {
				this.prepareDirectInvolvementPayload();
			}
		},
		handleSelectTechnicalCategory(event) {
			this.technicalCategory = event;
			this.prepareTechnicalCategoryInvolvementPayload();
		},
		prepareDirectInvolvementPayload() {
			let delta = {
				targetProductOfferingIds: [
					...this.computedPromoActionProductOfferings,
					this.productOffering.id,
				],
			};
			this.deltaPayload = delta;
			this.changePayload = {
				...this.promotionAction,
				...delta,
			};
		},
		prepareTechnicalCategoryInvolvementPayload() {},
		handleSave() {
			if (this.involvementType === 'direct') {
				this.loading = true;
				RepositoryFactory.get(TypeMetaFactory.getRepoName('PromotionAction'))
					.updateWithOpts({
						id: this.promotionAction.id,
						payload: this.deltaPayload,
					})
					.then((response) => {
						this.$emit('promotionAdded');
					})
					.catch((error) => {
						EventBus.$emit('global-error', error);
					})
					.finally(() => {
						this.loading = false;
					});
			} else if (this.involvementType === 'technicalCategory') {
			}
		},
		discard() {
			this.$emit('discard');
		},
	},
};
</script>

<style scoped></style>
