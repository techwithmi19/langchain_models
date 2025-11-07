<template>
	<entity-list
		ref="list"
		entity-name="Promotion Action"
		entity-short-name="Action"
		entity-type="temporal"
		permission-type="PromotionAction"
		parent-entity-id-key="promotionPatternId"
		:parent-entity="promotionPattern"
		:parent-entity-id="promotionPattern.id"
		:parent-entity-change-request-id="promotionPattern.changeRequestId"
		allow-add-sub-entity-to-active-parent
		:card-wrapper="false"
		table-no-padding
		create-button-name="Add"
		create-dialog-title-localization-key="app.label.ADD"
		fetch-references
		temporal-entity-check-parent-lock-on-create
		:enable-advanced-filters="false"
		@initCreateNewEntity="initForm"
		@initEditEntity="initEditForm"
	>
		<template v-slot:entity-form="{ formEntity, action, parentEntityId, parentEntityIdKey }">
			<entity-form
				v-if="!deleteForm"
				ref="form"
				details-fields-name="formPromotionAction"
				entity-repository-name="repoPromotionAction"
				:action-override="action"
				:input-entity="formEntity"
				:parent-entity-id="parentEntityId"
				:parent-entity-id-key="parentEntityIdKey"
				permission-type="PromotionAction"
				@entityCreated="entityCreated"
				@entitySaved="entitySaved"
				@actionDiscardCreateEditEntity="discard"
			>
				<template
					v-slot:custom.awardType="{
						disabled,
						readonly,
						label,
						errors,
						dense,
						outlined,
						filled,
						rounded,
						backgroundColor,
						simpleSetter,
						simpleGetter,
						fieldBlur,
					}"
				>
					<entity-list-field
						:value="simpleGetter('awardType')"
						:items="getAwardTypes(action)"
						:label="label"
						:error-messages="errors"
						:disabled="disabled"
						:readonly="readonly"
						:dense="dense"
						:outlined="outlined"
						:filled="filled"
						:rounded="rounded"
						:background-color="backgroundColor"
						@input="simpleSetter('awardType', $event)"
						@change="changeAwardType"
						@blur="fieldBlur($event)"
					/>
					<v-alert
						v-if="showAlert"
						type="warning"
						colored-border
						border="left"
						class="inner-card-shadow ma-0 body-2"
					>
						{{ $t('app.notification.NO_DISCOUNTS_TO_PARAMETRIC_OFFERS_W_QUANTITY') }}
					</v-alert>
				</template>
				<template
					v-slot:custom.awardId="{
						entity,
						disabled,
						readonly,
						label,
						errors,
						dense,
						outlined,
						filled,
						rounded,
						backgroundColor,
						simpleSetter,
						simpleGetter,
						fieldBlur,
					}"
				>
					<v-row align="center" dense>
						<v-col cols="10">
							<entity-reference-field-autocomplete
								:value="simpleGetter('awardId')"
								:items="getAwardEntities(entity['awardType'], entity)"
								:label="label"
								:disabled="disabled || !entity['awardType']"
								:readonly="readonly"
								:error-messages="errors"
								:refresh-back-string="entity['awardType']"
								:dense="dense"
								:outlined="outlined"
								:filled="filled"
								:rounded="rounded"
								:background-color="backgroundColor"
								@input="simpleSetter('awardId', $event)"
								@create-reference-entity="createPriceAlteration"
								@handleEntityReferenceFieldLookup="lookupEntities"
								@blur="fieldBlur($event)"
							/>
						</v-col>
						<v-col cols="auto">
							<v-btn
								v-if="entity['awardType'] === 'ProdOfferingPriceAlterationDiscount'"
								icon
								small
								color="primary"
								@click="createPriceAlteration"
							>
								<v-icon size="20">{{ globalIcons.actions.add }}</v-icon>
							</v-btn>
						</v-col>
					</v-row>
				</template>
			</entity-form>
		</template>

		<template v-slot:entityListAppend>
			<entity-dialog
				v-model="priceAlterationDialog"
				:width="900"
				:title="$t('app.entity.PROMO_NEW_PRICE_ALTERATION')"
				content-class="px-5"
				@close="discardPriceAlterationCreation"
			>
				<entity-form
					v-if="priceAlterationDialog"
					action-override="create"
					entity-repository-name="repoProdOfferingPriceAlterationDiscount"
					details-fields-name="formProdOfferingPriceAlterationDiscount"
					@entityCreated="priceAlterationCreated"
					@actionDiscardCreateEditEntity="discardPriceAlterationCreation"
				/>
			</entity-dialog>
		</template>
	</entity-list>
</template>

<script>
import EntityDialog from '@/components/commons/EntityDialog';
import EntityList from '@/components/commons/EntityList';
import EntityForm from '@/components/commons/EntityForm';
import EntityReferenceFieldAutocomplete from '@/components/commons/EntityReferenceFieldAutocomplete';
import StoreReferenceList from '@/utils/mixins/StoreReferenceList';
import { mapGetters } from 'vuex';
import { RepositoryFactory } from '@/utils/repository/RepositoryFactory';
import { EventBus } from '@/plugins/event-bus';
import EntityListField from '@/components/commons/EntityListField';
import { TypeMetaFactory } from '@/utils/TypeMetaFactory';

export default {
	name: 'PromotionActionListComponent',
	components: {
		EntityListField,
		EntityReferenceFieldAutocomplete,
		EntityForm,
		EntityList,
		EntityDialog,
	},
	mixins: [StoreReferenceList],
	props: {
		promotionPattern: {
			type: Object,
			required: true,
		},
	},
	data: () => ({
		tempEntity: null,
		deleteForm: true,
		actionOverride: 'view',
		productOfferings: [],
		priceAlterations: [],
		technicalCategories: [],
		priceAlterationDialog: false,
		showAlert: false,
	}),
	computed: {
		...mapGetters('dictionary', {
			getDictionaryListValues: 'getDictionaryListValues',
		}),
		...mapGetters('versioning', {
			getSelectedChangeRequest: 'getSelectedChangeRequest',
		}),
	},
	watch: {
		getSelectedChangeRequest: {
			handler(value) {
				if (value) {
					this.fetchProductOfferings();
					this.fetchPriceAlterations();
				}
			},
			deep: true,
			immediate: true,
		},
		tempEntity(value) {
			if (!!value && this.actionOverride === 'edit') {
				this.$nextTick(() => {
					this.postInitEditForm();
				});
			}
		},
	},
	mounted() {
		this.fetchProductOfferings();
		this.fetchPriceAlterations();
		this.fetchTechnicalCategories();
	},
	methods: {
		getAwardTypes(action) {
			return this.getDictionaryListValues('PromotionActionAwardType', action === 'create');
		},
		fetchProductOfferings() {
			RepositoryFactory.get(TypeMetaFactory.getRepoName('ProductOffering'))
				.getEntireReferenceList()
				.then((response) => {
					this.productOfferings = response.data;
				})
				.catch((error) => {
					EventBus.$emit('global-error', error);
				});
		},
		fetchPriceAlterations() {
			RepositoryFactory.get(TypeMetaFactory.getRepoName('ProdOfferingPriceAlterationDiscount'))
				.getEntireReferenceList()
				.then((response) => {
					this.priceAlterations = response.data;
				})
				.catch((error) => {
					EventBus.$emit('global-error', error);
				});
		},
		fetchTechnicalCategories() {
			// RepositoryFactory.get(TypeMetaFactory.getRepoName('ProductOfferingTechnicalCategory'))
			// 	.getEntireReferenceList()
			// 	.then((response) => {
			// 		this.technicalCategories = response.data;
			// 	})
			// 	.catch((error) => {
			// 		EventBus.$emit('global-error', error);
			// 	});
		},
		getAwardEntities(type, entity) {
			if (type === 'ProductOffering') {
				return this.getResolvedReferenceList(
					this.productOfferings,
					this.getSelectedChangeRequest,
					entity
				);
			} else if (type === 'ProdOfferingPriceAlterationDiscount') {
				return this.getResolvedReferenceList(
					this.priceAlterations,
					this.getSelectedChangeRequest,
					entity
				);
			}
			return [];
		},
		lookupEntities(type) {
			if (type === 'ProductOffering') {
				this.fetchProductOfferings();
			}
			if (type === 'ProdOfferingPriceAlterationDiscount') {
				this.fetchPriceAlterations();
			}
			// if (type === 'ProductCatalog') {
			// 	this.$store.dispatch('catalog/refreshProductCatalogs');
			// }
			// if (type === 'ProductOfferingTechnicalCategory') {
			// 	this.fetchTechnicalCategories();
			// }
			// if (type === 'ProductOfferingHierarchicalCategory') {
			// }
		},
		createPriceAlteration() {
			this.priceAlterationDialog = true;
		},
		priceAlterationCreated(entity) {
			this.fetchPriceAlterations();
			this.$refs.form.simpleSetter('awardId', entity.id);
			this.discardPriceAlterationCreation();
		},
		changeAwardType(type) {
			this.$refs.form.simpleSetter('awardId', null);
			if (!type) {
				this.showAlert = false;
			}
			if (type === 'ProdOfferingPriceAlterationDiscount') {
				this.showAlert = true;
			}
			/*if (type === 'ProductOffering') {
				this.$refs.form.simpleSetter('targetType', null);
				this.$refs.form.simpleSetter('targetId', null);
				this.$refs.form.editFieldConfiguration('targetType', 'vee', null, false);
				this.$refs.form.editFieldConfiguration('targetId', 'vee', null, false);
			} else {
				this.$refs.form.editFieldConfiguration('targetType', 'vee', 'required', false);
				this.$refs.form.editFieldConfiguration('targetId', 'vee', 'required', false);
			}*/
		},
		discardPriceAlterationCreation() {
			this.priceAlterationDialog = false;
		},
		initForm() {
			this.deleteForm = false;
			this.actionOverride = 'create';
		},
		initEditForm(entity) {
			this.deleteForm = false;
			this.actionOverride = 'edit';
			this.tempEntity = entity;
		},
		postInitEditForm() {
			/*if (this.tempEntity.awardType === 'ProductOffering') {
				this.$refs.form.editFieldConfiguration('targetType', 'vee', null, false);
				this.$refs.form.editFieldConfiguration('targetId', 'vee', null, false);
			} else {
				this.$refs.form.editFieldConfiguration('targetType', 'vee', 'required', false);
				this.$refs.form.editFieldConfiguration('targetId', 'vee', 'required', false);
			}*/
		},
		entityCreated(entity) {
			this.$refs.list.entityCreated(entity);
			this.discard();
		},
		entitySaved(entity) {
			this.$refs.list.entitySaved(entity);
			this.discard();
		},
		discard() {
			this.deleteForm = true;
			this.$refs.list.discardEntityDetailsDialog();
			this.actionOverride = 'view';
			this.tempEntity = null;
			this.showAlert = false;
		},
	},
};
</script>

<style scoped></style>
