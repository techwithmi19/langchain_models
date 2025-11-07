<template>
	<entity-data-table
		entity-headers-name="headersLoader"
		:entities="getLoaderConfiguration"
		:search="search"
		:non-version-actions="true"
		:item-no-delete="true"
		:permission-type="enums.PERMISSIONS.LOADER_CONFIGURATION"
		@initEditingOfEntity="initEditingOfEntity"
		@refreshDataTableData="refreshDataTableData"
		@searchInput="handleSearchInput"
	>
		<template v-slot:tableHeader>
			<v-row align="center" justify="space-between">
				<v-col cols="auto">
					<entity-secure-button
						action="create"
						:permission-type="enums.PERMISSIONS.LOADER_CONFIGURATION"
						:label="`${$t('app.label.NEW_ACTION')} ${$t('app.label.LOADER_CONFIGURATION')}`"
						color="primary"
						@click="initCreationOfEntity"
					/>
				</v-col>
			</v-row>
		</template>

		<template v-slot:entityDataTableAppend>
			<entity-dialog
				v-model="dialog"
				:width="computedMaxWidth"
				:title="
					(actionOverride === 'create' ? $t('app.label.CREATION') : $t('app.label.EDITING')) +
					' ' +
					$t('app.label.LOADER_CONFIGURATION')
				"
				@close="actionDiscardCreateEditEntity"
			>
				<template v-if="actionOverride === 'create'">
					<entity-form
						v-if="dialog"
						ref="entityFormRef"
						details-fields-name="loaderForm"
						:action-override="actionOverride"
						:dynamic-disabled-config="formDisabledConfig"
						:actions-no-disable="true"
						:input-entity="tempEntity"
						:permission-type="enums.PERMISSIONS.LOADER_CONFIGURATION"
						@entityCreationDelegate="entityCreationDelegate"
						@entitySavingDelegate="entitySavingDelegate"
						@actionDiscardCreateEditEntity="actionDiscardCreateEditEntity"
					>
						<template
							v-slot:custom.loaderType="{
								entity,
								label,
								disabled,
								readonly,
								errors,
								dense,
								outlined,
								filled,
								rounded,
								backgroundColor,
								fieldBlur,
							}"
						>
							<v-select
								v-model="entity.loaderType"
								:items="computedLoaders"
								:label="label"
								:disabled="disabled"
								:readonly="readonly"
								:error-messages="errors"
								item-value="type"
								item-text="label"
								return-object
								:dense="dense"
								:outlined="outlined"
								:filled="filled"
								:rounded="rounded"
								:background-color="backgroundColor"
								@input="selectLoaderType"
								@blur="fieldBlur($event)"
							/>
						</template>

						<template
							v-slot:custom.extendedLoaderType="{
								entity,
								label,
								disabled,
								readonly,
								errors,
								dense,
								outlined,
								filled,
								rounded,
								backgroundColor,
								fieldBlur,
							}"
						>
							<v-select
								v-if="entity.loaderType && entity.loaderType.type === 'ExtendedLoader'"
								v-model="entity.extendedLoaderType"
								:items="computedExtendedLoaderTypes"
								:label="label"
								:disabled="disabled"
								:readonly="readonly"
								:error-messages="errors"
								item-value="type"
								item-text="label"
								return-object
								:dense="dense"
								:outlined="outlined"
								:filled="filled"
								:rounded="rounded"
								:background-color="backgroundColor"
								@blur="fieldBlur($event)"
							/>
						</template>

						<template
							v-slot:custom.name="{
								entity,
								label,
								disabled,
								readonly,
								errors,
								dense,
								outlined,
								filled,
								rounded,
								backgroundColor,
								fieldBlur,
							}"
						>
							<v-text-field
								v-model="entity.name"
								:label="label"
								:error-messages="errors"
								:disabled="disabled"
								:readonly="readonly"
								:dense="dense"
								:outlined="outlined"
								:filled="filled"
								:rounded="rounded"
								:background-color="backgroundColor"
								@blur="fieldBlur($event)"
							/>
						</template>
						<template
							v-slot:custom.parentId="{
								entity,
								label,
								disabled,
								readonly,
								errors,
								dense,
								outlined,
								filled,
								rounded,
								backgroundColor,
								fieldBlur,
							}"
						>
							<entity-reference-field-autocomplete
								v-if="
									entity &&
									entity.loaderType &&
									(entity.loaderType.type === 'ProductOffering' ||
										entity.loaderType.type === 'MarketingEnrichmentSpecification')
								"
								v-model="entity.parentId"
								:items="parentEntities"
								:label="label"
								:error-messages="errors"
								:disabled="disabled"
								:readonly="readonly"
								:dense="dense"
								:outlined="outlined"
								:filled="filled"
								:rounded="rounded"
								:background-color="backgroundColor"
								@handleEntityReferenceFieldLookup="fetchParent"
								@input="handleParentEntityChange($event, entity)"
								@blur="fieldBlur($event)"
							/>
							<v-alert
								v-if="
									entity.loaderType && entity.loaderType.type === 'MarketingEnrichmentSpecification'
								"
								border="left"
								colored-border
								color="winter_sky"
								type="info"
								elevation="1"
								class="my-4 body-2"
							>
								<div class="black--text body-2">
									<div>
										{{
											$t('app.label.EXPORT_MODE', {
												name: getReadableFetchMode,
											})
										}}
									</div>
								</div>
							</v-alert>
							<v-alert
								v-if="entity.loaderType && entity.loaderType.type === 'CompositeLoader'"
								border="left"
								colored-border
								color="winter_sky"
								type="info"
								elevation="1"
								class="my-4 body-2"
							>
								<p>
									{{ $t('app.loader.COMPOSITE_LOADER_CONFIG_CREATION_HINT') }}
								</p>
							</v-alert>
						</template>
					</entity-form>
				</template>
				<v-row v-else-if="actionOverride === 'edit'" class="pa-4" dense>
					<v-col>
						<configuration-json-editor
							v-model="tempEntity.value"
							show-controls
							@json-save="entitySavingDelegate"
						/>
					</v-col>
				</v-row>
			</entity-dialog>
		</template>
	</entity-data-table>
</template>
<script>
import { EventBus } from '@/plugins/event-bus';
import { mapGetters } from 'vuex';
import { globalFetchMixin } from '@/utils/repository/GlobalFetchFactory';
import { RepositoryFactory } from '@/utils/repository/RepositoryFactory';

import EntityForm from '@/components/commons/EntityForm';
import EntityDataTable from '@/components/commons/EntityDataTable';
import EntitySecureButton from '@/components/commons/security/access-control/EntitySecureButton';
import ConfigurationJsonEditor from '@/components/commons/ConfigurationJsonEditor';
import EntityReferenceFieldAutocomplete from '@/components/commons/EntityReferenceFieldAutocomplete';
import EntityDialog from '@/components/commons/EntityDialog';
import { ConfigurationFactory } from '@/utils/configuration/ConfigurationFactory';

export default {
	name: 'LoaderConfigurationListComponent',
	components: {
		EntityDialog,
		EntityForm,
		EntityDataTable,
		EntitySecureButton,
		ConfigurationJsonEditor,
		EntityReferenceFieldAutocomplete,
	},
	mixins: [globalFetchMixin],
	data() {
		return {
			search: null,
			dialog: false,
			parentEntities: [],
			tempEntity: null,
			actionOverride: 'create',
			selectedLoaderType: null,
			loadersConfig: [],
			formDisabledConfig: {
				name: (entity) => {
					return true;
					/*return entity && entity.loaderType && entity.loaderType.type === 'Composite';*/
				},
			},
		};
	},
	computed: {
		...mapGetters('config', {
			getLoaderConfiguration: 'getLoaderConfiguration',
		}),
		...mapGetters('catalog', {
			getFetchMode: 'getFetchMode',
			getFetchModeId: 'getFetchModeId',
			getReadableFetchMode: 'getReadableFetchMode',
		}),
		...mapGetters('applicationState', {
			getSubModule: 'getSubModule',
		}),
		computedMaxWidth() {
			return this.actionOverride === 'create' ? '30vw' : '40vw';
		},
		computedExtendedLoaderTypes() {
			let loaders = ConfigurationFactory.get('loader', 'ui'); // ui-configuration\dictionary\loader-types-configuration.js
			let loadersTypes = [];
			loaders.map((el) => {
				if (el.configType === 'ExtendedLoader') {
					loadersTypes.push(el.extendedLoaderType);
				}
			});
			return loadersTypes;
		},
		computedLoaders() {
			let loaders = [
				{
					type: 'ProductOffering',
					label: 'Product Offering',
					parentRepository: 'repoProductOfferingTemplate',
				},
				{
					type: 'PriceKey',
					label: 'Price',
				},
				{
					type: 'PricePlan',
					label: 'Price Plan',
				},
				{
					type: 'OneTimeChargePricePlan',
					label: 'OTC Price Plan',
				},
				{
					type: 'Promotion',
					label: 'Promotion',
				},
				{
					type: 'Price Alteration',
					label: 'Promotion Price Alteration',
				},
				{
					type: 'MarketingAssociation',
					label: 'Marketing Association',
				},
				{
					type: 'MarketingEnrichment',
					label: 'Marketing Enrichment',
				},
				{
					type: 'TangibleProduct',
					label: 'Tangible Product',
				},
				{
					type: 'CompositeLoader',
					label: 'Composite Loader',
				},
				{
					type: 'ProductCharacteristicSpecification',
					label: 'Product Characteristic Specification',
				},
				{
					type: 'ProductSpecification',
					label: 'Product Specification',
				},
				{
					type: 'ProductSpecificationCharUse',
					label: 'Product Specification Char Use',
				},
				{
					type: 'ExtendedLoader',
					label: 'Extended Loader',
				},
			];
			if (this.getSubModule(this.enums.SUB_MODULES.marketing))
				loaders.push({
					type: 'MarketingEnrichmentSpecification',
					label: 'Marketing Enrichment Specification',
					parentRepository: 'repoMarketingEnrichmentSpec',
				});
			return loaders;
		},
	},
	methods: {
		refreshDataTableData() {
			this.$store.dispatch('config/loadConfiguration');
		},
		initCreationOfEntity() {
			this.actionOverride = 'create';
			this.tempEntity = Object.assign({}, null);
			this.dialog = true;
		},
		fetchParent(repository) {
			this.globalFetch(repository, this.getFetchMode, this.getFetchModeId)
				.then((response) => {
					this.parentEntities = response.data;
				})
				.catch((error) => {
					EventBus.$emit('global-error', error);
				});
		},
		entityCreationDelegate(value) {
			if (value.loaderType.type === 'ProductOffering') {
				this.createPOLoaderConfig(value);
			} else if (value.loaderType.type === 'MarketingEnrichmentSpecification') {
				this.createMESpecLoaderConfig(value);
			} else if (value.loaderType.type === 'ExtendedLoader') {
				this.createExtendedLoaderConfig(value);
			} else if (
				value.loaderType.type === 'PriceKey' ||
				value.loaderType.type === 'PricePlan' ||
				value.loaderType.type === 'OneTimeChargePricePlan' ||
				value.loaderType.type === 'Promotion' ||
				value.loaderType.type === 'Price Alteration' ||
				value.loaderType.type === 'MarketingAssociation' ||
				value.loaderType.type === 'MarketingEnrichment' ||
				value.loaderType.type === 'TangibleProduct' ||
				value.loaderType.type === 'CompositeLoader' ||
				value.loaderType.type === 'ProductCharacteristicSpecification' ||
				value.loaderType.type === 'ProductSpecification' ||
				value.loaderType.type === 'ProductSpecificationCharUse'
			) {
				this.createEmptyLoaderConfig(value);
			}
		},
		createEmptyLoaderConfig(value) {
			let configuration = {
				value: { type: value.loaderType.type, default: value.default },
				name: value.name,

				type: 'loader-configuration',
			};
			this.$store.dispatch('config/createConfiguration', configuration).then((_) => {
				this.actionDiscardCreateEditEntity();
			});
		},

		createExtendedLoaderConfig(value) {
			let configuration = {
				value: {
					type: value.loaderType.type,
					extendedLoaderType: value.extendedLoaderType,
					extendedLoaderParams: {},
					columns: [],
					default: value.default,
				},
				name: value.name,

				type: 'loader-configuration',
			};
			this.$store.dispatch('config/createConfiguration', configuration).then((_) => {
				this.actionDiscardCreateEditEntity();
			});
		},

		createMESpecLoaderConfig(value) {
			this.globalFetchWithParams({
				repositoryName: 'repoLoaderConfigMarketingSpec',
				fetchMode: this.getFetchMode,
				fetchId: this.getFetchModeId,
				parentId: value.parentId,
			})
				.then((response) => {
					let configuration = {
						value: Object.assign(response.data, { default: value.default }),
						name: value.name,

						type: 'loader-configuration',
					};
					this.$store.dispatch('config/createConfiguration', configuration).then((_) => {
						this.actionDiscardCreateEditEntity();
					});
				})
				.catch((error) => {
					EventBus.$emit('global-error', error);
				});
		},
		createPOLoaderConfig(value) {
			let promise = Promise.all([this.loadInvolvements(value.parentId), this.loadPriceSpecs()]);
			promise.then(([involvements, priceSpec]) => {
				let payload = {
					name: value.name,
					value: {
						parentType: 'ProductOfferingTemplate',
						parentId: value.parentId,
						default: value.default,
						type: 'ProductOffering',
						columns: [
							{
								title: 'Name',
								targetField: 'name',
								isKey: true,
							},
							{
								title: 'Display Name',
								targetField: 'displayName',
							},
							{
								title: 'Billing Name',
								targetField: 'billingName',
							},
							{
								title: 'Default Display Order',
								targetField: 'defaultDisplayOrder',
							},
							{
								title: 'Available From',
								targetField: 'availableFrom',
								format: 'date',
								dateTimeFormat: 'dd/MM/yyyy',
								note: 'Date format is dd/MM/yyyy',
							},
							{
								title: 'Available To',
								targetField: 'availableTo',
								format: 'date',
								dateTimeFormat: 'dd/MM/yyyy',
								note: 'Date format is dd/MM/yyyy',
							},
							{
								title: 'External Id',
								targetField: 'externalId',
							},
							{
								title: 'SKU Id',
								targetField: 'skuId',
							},
							{
								title: 'Product Offering Template',
								type: 'productOfferingTemplate.name',
								mandatory: true,
								exported: true,
							},
							{
								title: 'Eligibility Condition',
								type: 'eligibilityCondition.name',
								mandatory: false,
								exported: true,
							},
							{
								title: 'Revenue Code',
								type: 'revenueCode.name',
								mandatory: false,
								exported: true,
								note: 'Revenue code for the prices being created with the offering',
							},
							{
								title: 'Product Catalog links',
								type: 'productCatalog.name',
								multiple: true,
								mandatory: false,
								exported: true,
								note: 'Product Catalogs to which the offer belongs',
							},
							{
								title: 'Technical Categories links',
								type: 'technicalCategory.name',
								multiple: true,
								mandatory: false,
								exported: true,
								note: 'Technical Categories to which the offer belongs',
							},
							{
								title: 'Product Family',
								type: 'productFamily.name',
								multiple: false,
								mandatory: false,
								exported: true,
								note: 'Product Family to which the offer belongs',
							},
							{
								title: 'Tangible Product',
								type: 'tangibleProduct.name',
								multiple: false,
								mandatory: false,
								exported: true,
								note: 'Tangible Product to which the offer belongs',
							},
							{
								title: 'Tags',
								targetField: 'tags',
								mandatory: false,
								exported: true,
								multiple: true,
							},
						],
					},
					type: 'loader-configuration',
				};

				if (priceSpec) {
					payload.value.columns.push(priceSpec);
				}
				if (involvements && involvements.length) {
					payload.value.columns.push(...involvements);
				}

				let existingConfig = this.loadersConfig.find(
					(config) => config.parentId === value.parentId
				);
				if (existingConfig) {
					payload = Object.assign({}, existingConfig, payload);
				}
				this.$store.dispatch('config/createConfiguration', payload).then((_) => {
					this.actionDiscardCreateEditEntity();
				});
			});
		},
		loadInvolvements(id) {
			return RepositoryFactory.get('repoProdOfferingCharInvolvement')
				.getAll({ parentId: id })
				.then((response) => {
					let involvements = response.data;
					involvements = involvements.filter((el) => {
						return !el.deletedTimestamp;
					});

					involvements = involvements.map((involvement) => ({
						title: involvement.name,
						type: 'characteristicInvolvement.defaultValue',
						key: involvement.id,
						mandatory: true,
						exported: true,
						note: 'Creates char involvement override setting default value from excel file. Free text value',
					}));

					return involvements;
				})
				.catch((error) => {
					EventBus.$emit('global-error', error);
				});
		},
		loadPriceSpecs() {
			return RepositoryFactory.get('repoProdOfferingPriceSpecification')
				.getAll()
				.then((response) => {
					let filteredResponse = response.data.filter((el) => {
						return !el.deletedTimestamp;
					});
					let priceSpec = filteredResponse.find((priceSpec) => {
						return priceSpec.staticConfiguration === 'ACTIVATION_FEE';
					});
					if (!priceSpec) {
						return null;
					}

					priceSpec = {
						title: priceSpec.name,
						type: 'prodOfferingPriceChargeItem.amount',
						key: priceSpec.id,
						mandatory: false,
						exported: true,
						'sale-type': null,
						'price-change-date': this.$moment().format('DD-MM-YYYY'),
						note: 'Price specification id. Creates default/base price key for specified price specification and corresponding price item with specified amount. Picks default currency, default price list, available/applied dates from product offering. NO_CHARGE can be set in order to specify no-charge value',
					};

					return priceSpec;
				})
				.catch((error) => {
					EventBus.$emit('global-error', error);
				});
		},

		handleParentEntityChange(parentId, entity) {
			let parent = this.parentEntities.find((parent) => parent.id === parentId);
			entity.name = this.clearName(parent.name);
		},
		clearName(name) {
			return name.replace(/[^a-zA-Z0-9]/g, ' ').trim();
		},
		initEditingOfEntity(value) {
			if (value) {
				this.actionOverride = 'edit';
				this.tempEntity = Object.assign({}, value);
				this.dialog = true;
			}
		},
		entitySavingDelegate(value) {
			let payload = {
				name: this.tempEntity.name,
				value: { ...value },
				type: 'loader-configuration',
			};
			this.$store.dispatch('config/uploadConfiguration', payload).then((_) => {
				this.actionDiscardCreateEditEntity();
			});
		},
		actionDiscardCreateEditEntity() {
			this.actionOverride = 'create';
			this.tempEntity = Object.assign({}, null);
			this.dialog = false;
			this.parentEntities = [];
			this.loadersConfig = [];
			//	this.$refs.entityFormRef.initEntity();
		},
		selectLoaderType(loaderType) {
			if (loaderType.parentRepository) this.fetchParent(loaderType.parentRepository);
			this.loadersConfig = this.getLoaderConfiguration.filter(
				(config) => config.value && config.value.type === loaderType.type
			);
		},
		handleSearchInput(event) {
			this.search = event;
		},
	},
};
</script>

<style scoped></style>
