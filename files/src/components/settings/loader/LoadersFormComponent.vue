<template>
	<file-drag-and-drop ref="fileDND" :limit="1" @updateUploadFiles="updateUploadFiles">
		<template v-slot:content>
			<v-alert v-if="!hideHint" type="info" color="winter_sky" text>
				<div class="black--text body-2">
					<div>
						{{
							$t('app.label.EXPORT_MODE', {
								name: getReadableFetchMode,
							})
						}}
					</div>
					<div v-if="getSelectedChangeRequestId">{{ $t('app.label.IMPORT_TO') }}</div>
					<ul v-if="getSelectedChangeRequestId">
						<li class="ml-2">
							{{
								$t('app.label.CHANGE_REQUEST_IS', {
									name: getChangeRequestById(getSelectedChangeRequestId).name,
								})
							}}
						</li>
						<li class="ml-2">
							{{
								$t('app.label.BRANCH_IS', {
									name: getChangeRequestById(getSelectedChangeRequestId).branch.name,
								})
							}}
						</li>
					</ul>
				</div>
			</v-alert>
			<v-form>
				<v-row>
					<v-col cols="5">
						<v-autocomplete
							v-model="selectedLoader"
							:items="computedLoaders"
							:label="$t('app.label.LOADER_ENTITY_TYPE')"
							class="mr-3"
							item-text="label"
							return-object
							clearable
							filled
							rounded
							hide-details
							@click:clear="clearEntityType"
							@input="switchLoaderType"
						>
							<template v-slot:append-outer>
								<div class="ml-3" style="position: relative; top: -5px">
									<entity-secure-button
										action="read"
										class="float-left"
										:permission-type="enums.PERMISSIONS.LOADER"
										color="primary"
										:label="$t('app.label.EXPORT')"
										:disabled="computedDisabledExport"
										:disabled-message="computedExportMessage"
										@click="exportData"
									/>
								</div>
							</template>
						</v-autocomplete>
					</v-col>
				</v-row>
				<v-expand-transition>
					<v-row v-if="selectedLoader">
						<v-col v-if="selectedLoader.parentName">
							<entity-reference-field-autocomplete
								v-model="selectedLoader.parentId"
								:items="loaderEntities"
								:label="
									$t('app.label.PARENT_ENTITY_IS', {
										name: selectedLoader.parentName,
									})
								"
								filled
								rounded
								hide-details
								@handleEntityReferenceFieldLookup="
									fetchLoaderEntities(selectedLoader.parentRepository)
								"
								@click:clear="clearParentEntity"
							/>
						</v-col>
						<v-col
							v-if="!computedLoaderConfiguration && selectedLoader.parentId"
							class="d-flex flex-row align-start pt-4"
						>
							<v-scroll-x-transition>
								<v-alert color="amaranth" dark dismissible class="body-2">
									<span>
										{{
											$t('app.label.LOADER_FOR_SELECTED_ITEM_IS_NOT_CONFIGURED', {
												name: selectedLoader.parentName,
											})
										}}
									</span>
								</v-alert>
							</v-scroll-x-transition>
						</v-col>
						<v-col v-if="selectedLoader.type === 'ProductOfferingPrice'">
							<v-select
								v-model="selectedLoader.operation"
								item-value="value"
								item-text="text"
								:items="computedPriceLoaderOperationsFromConfig"
								:label="$t('app.label.PRICE_OPERATION')"
								filled
								rounded
								hide-details
							/>
						</v-col>
						<v-col v-if="selectedLoader.filtrable">
							<v-select
								v-model="exportFilter"
								item-value="value"
								item-text="text"
								:items="computedExportPOFilterTypes"
								:label="$t('app.label.FILTER_TYPE')"
								return-object
								filled
								rounded
								hide-details
								@input="switchExportType"
							/>
						</v-col>
						<v-col v-if="selectedLoader.filtrable && exportFilter">
							<entity-reference-field-autocomplete
								v-model="exportFilterEntityIds"
								:items="exportFilterEntities"
								:label="exportFilter.text"
								multiple
								filled
								rounded
								hide-details
								@handleEntityReferenceFieldLookup="fetchExportFilterEntities(exportFilter)"
								@click:clear="clearExportFitlerEntity"
							/>
						</v-col>
						<v-col
							v-if="
								selectedLoader.type === 'ProductOfferingPrice' &&
								selectedLoader.operation &&
								selectedLoader.operation !== 'flatPrices'
							"
						>
							<v-menu
								:close-on-content-click="false"
								:nudge-right="40"
								transition="scale-transition"
								offset-y
								min-width="290px"
							>
								<template v-slot:activator="{ on, attrs }">
									<v-text-field
										:value="computedFormatedDate"
										:label="$t('app.label.PRICE_CHANGE_DATE')"
										prepend-icon="mdi-calendar"
										readonly
										v-bind="attrs"
										filled
										rounded
										hide-details
										v-on="on"
									/>
								</template>
								<v-date-picker v-model="selectedLoader['price-change-date']" />
							</v-menu>
						</v-col>
					</v-row>
				</v-expand-transition>
				<v-expand-transition>
					<v-row v-if="selectedLoader">
						<v-col class="d-flex flex-row align-start pt-4">
							<v-select
								v-model="configName"
								item-value="name"
								item-text="name"
								:items="computedConfigNames"
								:label="$t('app.label.CONFIGURATION')"
								filled
								rounded
								hide-details
							/>
						</v-col>
					</v-row>
				</v-expand-transition>
			</v-form>
			<v-snackbar v-model="snackbar" :timeout="2000">
				{{ $t('app.notification.FILE_UPLOADED') }}
				<v-btn color="primary" text @click="closeSnackbar">
					{{ $t('app.label.CLOSE') }}
				</v-btn>
			</v-snackbar>
		</template>

		<template v-slot:actions>
			<v-row>
				<v-col cols="auto">
					<entity-secure-button
						action="create"
						:permission-type="enums.PERMISSIONS.LOADER"
						color="primary"
						:label="$t('app.label.UPLOAD_FILE')"
						:disabled="computedDisabled"
						:disabled-message="computedMessage"
						@click="upload"
					/>
				</v-col>
			</v-row>
		</template>
	</file-drag-and-drop>
</template>
<script>
import { saveAs } from 'file-saver';
import { EventBus } from '@/plugins/event-bus';
import { mapGetters } from 'vuex';
import { globalFetchMixin } from '@/utils/repository/GlobalFetchFactory';
import { RepositoryFactory } from '@/utils/repository/RepositoryFactory';

import EntitySecureButton from '../../commons/security/access-control/EntitySecureButton';
import EntityReferenceFieldAutocomplete from '../../commons/EntityReferenceFieldAutocomplete';
import FileDragAndDrop from '@/components/commons/utils/FileDragAndDrop';
import { ConfigurationFactory } from '@/utils/configuration/ConfigurationFactory';

export default {
	name: 'LoadersFormComponent',
	components: {
		FileDragAndDrop,
		EntitySecureButton,
		EntityReferenceFieldAutocomplete,
	},
	mixins: [globalFetchMixin],
	props: {
		preselectedLoaderType: {
			type: String,
		},
		preselectedLoaderParentId: {
			type: String,
		},
		hideExport: {
			type: Boolean,
			default: false,
		},
		hideHint: {
			type: Boolean,
			default: false,
		},
	},
	data: () => ({
		file: null,
		snackbar: false,
		sheetName: null,
		loadingFile: false,
		subscription: null,
		filter: false,
		exportFilter: null,
		exportFilterEntityIds: [],
		selectedLoader: null,
		loaderEntities: [],
		exportFilterEntities: [],
		configName: null,
	}),
	computed: {
		...mapGetters('config', {
			getLoaderConfiguration: 'getLoaderConfiguration',
		}),
		...mapGetters('dictionary', {
			getDictionaryListValues: 'getDictionaryListValues',
		}),
		...mapGetters('catalog', {
			getFetchMode: 'getFetchMode',
			getFetchModeId: 'getFetchModeId',
			getReadableFetchMode: 'getReadableFetchMode',
		}),
		...mapGetters('versioning', {
			getSelectedChangeRequestId: 'getSelectedChangeRequestId',
			getChangeRequestById: 'getChangeRequestById',
			getBranchById: 'getBranchById',
		}),
		...mapGetters('applicationState', {
			getSubModule: 'getSubModule',
		}),
		computedLoadersFromConfig() {
			return ConfigurationFactory.get('loader', 'ui'); // ui-configuration\dictionary\loader-types-configuration.js
		},
		computedPriceLoaderOperationsFromConfig() {
			return ConfigurationFactory.get('loaderPOPriceOperations', 'ui');
		},
		computedLoaders() {
			return this.computedLoadersFromConfig.filter((el) => {
				if (el.subModuleName) {
					return !!this.getSubModule(el.subModuleName);
				} else return true;
			});
		},
		computedExportPOFilterTypes() {
			return [
				{
					value: 'ProductOffering',
					text: 'Product Offering',
					repository: 'repoProductOffering',
					fetchModeResolver: () => {
						let result = {};
						result.fetchModeId = this.getFetchModeId;
						if (this.getFetchMode === 'branch') {
							result.fetchMode = 'mergedBranch';
						} else if (this.getFetchMode === 'cr') {
							result.fetchMode = 'mergedChangeRequest';
						} else {
							result.fetchMode = this.getFetchMode;
						}
						return result;
					},
				},
				{
					value: 'ProductCatalog',
					text: 'Product Catalog',
					repository: 'repoProductCatalog',
					fetchModeResolver: () => {
						let result = {};
						result.fetchModeId = this.getFetchModeId;
						if (this.getFetchMode === 'branch') {
							result.fetchMode = 'mergedBranch';
						} else if (this.getFetchMode === 'cr') {
							result.fetchMode = 'mergedChangeRequest';
						} else {
							result.fetchMode = this.getFetchMode;
						}
						return result;
					},
				},
				{
					value: 'Template',
					text: 'Template',
					repository: 'repoProductOfferingTemplate',
					fetchModeResolver: () => {
						let result = {};
						result.fetchModeId = this.getFetchModeId;
						if (this.getFetchMode === 'branch') {
							result.fetchMode = 'mergedBranch';
						} else if (this.getFetchMode === 'cr') {
							result.fetchMode = 'mergedChangeRequest';
						} else {
							result.fetchMode = this.getFetchMode;
						}
						return result;
					},
				},
			];
		},
		computedLoaderConfiguration() {
			if (this.selectedLoader && this.selectedLoader.parentName) {
				return this.getLoaderConfiguration.some(
					(config) => config.value && config.value.parentId === this.selectedLoader.parentId
				);
			}
			return true;
		},
		computedLoaderFetchMode() {
			let localFetchMode = this.getFetchMode;

			if (this.selectedLoader && this.selectedLoader.useMergedMode) {
				if (this.getFetchMode === 'branch') {
					localFetchMode = 'mergedBranch';
				}
				if (this.getFetchMode === 'cr') {
					localFetchMode = 'mergedChangeRequest';
				}
			}
			return localFetchMode;
		},
		computedDisabled() {
			if (!this.selectedLoader) return true;

			if (this.selectedLoader && this.selectedLoader.type === 'TOMSDiscount') return true;

			let commonCheck;
			let uploadCheck;
			commonCheck =
				!this.getSelectedChangeRequestId ||
				!this.computedLoaderConfiguration ||
				!this.file ||
				this.loadingFile ||
				this.file.type !== 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet';
			uploadCheck = commonCheck;
			if (this.selectedLoader && this.selectedLoader.type === 'ProductOfferingPrice')
				uploadCheck = uploadCheck || !this.selectedLoader.operation;

			return uploadCheck;
		},
		computedDisabledExport() {
			if (this.getFetchMode === 'all') {
				return true;
			}
			let commonCheck = !this.computedLoaderConfiguration || !this.selectedLoader;

			if (
				this.selectedLoader &&
				(this.selectedLoader.type === 'ProductOffering' ||
					this.selectedLoader.type === 'MarketingEnrichment')
			)
				commonCheck = commonCheck || !this.selectedLoader.parentId;

			if (this.selectedLoader && this.selectedLoader.type === 'ProductOfferingPrice')
				commonCheck = commonCheck || !this.selectedLoader.operation;

			if (this.selectedLoader && this.selectedLoader.type === 'Composite')
				commonCheck = commonCheck || !this.configName;

			return commonCheck;
		},
		computedMessage() {
			if (this.selectedLoader && this.selectedLoader.type === 'TOMSDiscount')
				return this.$t('app.error.NOT_SUPPORTED');

			if (!this.getSelectedChangeRequestId) {
				return this.$t('app.error.NO_SELECTED_CHANGE_REQUEST');
			} else if (!this.selectedLoader) {
				return this.$t('app.error.LOADER_TYPE_NOT_SPECIFIED');
			} else if (
				this.selectedLoader.parentName &&
				!this.selectedLoader.parentId &&
				this.selectedLoader.type === 'ProductOffering'
			) {
				return this.$t('app.error.LOADER_PARENT_ENTITY_NOT_SPECIFIED');
			} else if (
				this.selectedLoader.parentName &&
				!this.computedLoaderConfiguration &&
				this.selectedLoader.type === 'ProductOffering'
			) {
				return this.$t('app.error.LOADER_PARENT_ENTITY_NOT_CONFIGURED');
			} else if (
				!this.selectedLoader.operation &&
				this.selectedLoader.type === 'ProductOfferingPrice'
			) {
				return this.$t('app.error.LOADER_DATE_OR_OPERATION_NOT_SPECIFIED');
			} else if (!this.file) {
				return this.$t('app.error.LOADER_FILE_NOT_SPECIFIED');
			} else if (this.loadingFile) {
				return this.$t('app.error.LOADER_FILE_PROCESSING_IN_PROGRESS');
			} else if (
				this.file.type !== 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet'
			) {
				return this.$t('app.error.LOADER_FILE_WRONG_FORMAT');
			}
			return this.$t('app.error.UNKNOWN');
		},
		computedExportMessage() {
			if (!this.selectedLoader) {
				return this.$t('app.error.LOADER_TYPE_NOT_SPECIFIED');
			} else if (this.selectedLoader.parentName && !this.selectedLoader.parentId) {
				return this.$t('app.error.LOADER_PARENT_ENTITY_NOT_SPECIFIED');
			} else if (this.selectedLoader.parentName && !this.computedLoaderConfiguration) {
				return this.$t('app.error.LOADER_PARENT_ENTITY_NOT_CONFIGURED');
			} else if (this.selectedLoader.type === 'Composite' && !this.configName) {
				return this.$t('app.error.LOADER_CONFIGURATION_NOT_SPECIFIED');
			} else if (
				!this.selectedLoader.operation &&
				this.selectedLoader.type === 'ProductOfferingPrice'
			)
				return this.$t('app.error.LOADER_DATE_OR_OPERATION_NOT_SPECIFIED');
			if (this.getFetchMode === 'all') {
				return this.$t('app.error.FETCH_MODE_NOT_SUPPORTED', {
					fetchMode: this.getFetchMode,
				});
			}
			return 'Unknown error';
		},
		computedFormatedDate() {
			return this.selectedLoader['price-change-date']
				? this.$moment(this.selectedLoader['price-change-date']).format('DD-MM-YYYY')
				: '';
		},
		computedConfigNames() {
			if (this.selectedLoader) {
				if (this.selectedLoader.parentRepository) {
					return this.getLoaderConfiguration.filter(
						(config) =>
							config.value &&
							config.value.type === this.selectedLoader.configType &&
							config.value.parentId === this.selectedLoader.parentId
					);
				} else if (this.selectedLoader.configType === 'ExtendedLoader') {
					return this.getLoaderConfiguration.filter(
						(config) =>
							config.value &&
							config.value.type === this.selectedLoader.configType &&
							config.value.extendedLoaderType === this.selectedLoader.extendedLoaderType
					);
				} else {
					return this.getLoaderConfiguration.filter(
						(config) => config.value && config.value.type === this.selectedLoader.configType
					);
				}
			}
			return null;
		},
		computedDefaultConfigName() {
			let defConf;
			if (this.selectedLoader && this.computedConfigNames) {
				defConf = this.computedConfigNames.find((el) => {
					return el.value.default;
				})?.name;
			}
			//fallback - choose random config
			if (!defConf && this.selectedLoader && this.computedConfigNames) {
				defConf = this.computedConfigNames[0]?.name;
			}
			return defConf;
		},
	},
	watch: {
		filter(value) {
			if (!value) {
				this.exportFilter = null;
				this.exportFilterEntities = [];
			}
		},
		preselectedLoaderType: {
			handler() {
				if (this.preselectedLoaderType) {
					let temp = this.computedLoadersFromConfig.find(
						(el) => el.type === this.preselectedLoaderType
					);
					if (this.preselectedLoaderParentId) {
						temp['parentId'] = this.preselectedLoaderParentId;
					}
					this.selectedLoader = temp;
					this.fetchLoaderEntities(this.selectedLoader.parentRepository);
				}
			},
			immediate: true,
		},
		computedDefaultConfigName: {
			handler(newValue) {
				this.configName = newValue;
			},
		},
	},
	created() {
		this.subscription = this.$store.subscribe((mutation) => {
			if (mutation.type === 'catalog/setFetchMode') {
				if (this.selectedLoader && this.selectedLoader.parentRepository) {
					this.fetchLoaderEntities(this.selectedLoader.parentRepository);
				}
				if (this.exportFilter) {
					this.fetchExportFilterEntities(this.exportFilter);
				}
			}
		});
	},
	beforeDestroy() {
		this.subscription();
	},
	methods: {
		switchLoaderType(loaderEntity) {
			if (loaderEntity && loaderEntity.parentName) {
				this.fetchLoaderEntities(loaderEntity.parentRepository);
			}
			if (!loaderEntity || !loaderEntity.filtrable) {
				this.exportFilterEntityIds = [];
				this.exportFilter = null;
				this.configName = null;
			}
		},
		switchExportType(exportType) {
			this.fetchExportFilterEntities(exportType);
		},
		fetchExportFilterEntities(exportType) {
			let repository = exportType.repository;
			let resolver = exportType.fetchModeResolver;
			let fetchMode = null;
			let fetchModeId = null;
			if (resolver) {
				let resolverResult = resolver();
				fetchMode = resolverResult.fetchMode;
				fetchModeId = resolverResult.fetchModeId;
			} else {
				fetchMode = this.getFetchMode;
				fetchModeId = this.getFetchModeId;
			}

			this.globalFetch(repository, fetchMode, fetchModeId)
				.then((resp) => {
					this.exportFilterEntities = resp.data;
				})
				.catch((error) => {
					EventBus.$emit('global-error', error);
				});
		},
		fetchLoaderEntities(repository) {
			if (!repository) {
				this.loaderEntities = [];
				return;
			}
			this.globalFetch(repository, this.computedLoaderFetchMode, this.getFetchModeId)
				.then((resp) => {
					this.loaderEntities = resp.data;
				})
				.catch((error) => {
					EventBus.$emit('global-error', error);
				});
		},
		generateFileName(loaderType) {
			let prefix = '';
			if (loaderType === 'ProductOffering') prefix = 'po';
			if (loaderType === 'ProductOfferingPrice') prefix = 'po_price';
			if (loaderType === 'MarketingEnrichment') prefix = 'me';
			return `${prefix}_export_${this.getFetchMode}_${this.getFetchModeId}_${this.$moment().format(
				'DD_MM_YYYY'
			)}.xlsx`;
		},
		updateUploadFiles(files) {
			if (files && files.length > 0) {
				this.file = files[0];
			} else {
				this.file = null;
			}
		},
		exportData() {
			let promise = null;
			if (this.selectedLoader.filtrable) {
				promise = this.exportPriceFetch();
			} else if (this.selectedLoader.parentId) {
				promise = RepositoryFactory.get(this.selectedLoader.loaderRepositoryName).list({
					fetchMode: this.getFetchMode,
					branchId: this.getFetchModeId,
					changeRequestId: this.getFetchModeId,
					parentId: this.selectedLoader.parentId,
					configName: this.configName,
				});
			} else {
				promise = RepositoryFactory.get(this.selectedLoader.loaderRepositoryName).list({
					fetchMode: this.getFetchMode,
					branchId: this.getFetchModeId,
					changeRequestId: this.getFetchModeId,
					configName: this.configName,
				});
			}
			promise
				.then(() => {
					this.$emit('fileExported');
					EventBus.$emit('global-info', this.$t('app.notification.LOADER_EXPORT_JOB_SUBMITTED'));
				})
				.catch((error) => {
					EventBus.$emit('global-error', error);
				});
		},
		upload() {
			if (this.selectedLoader.type === 'ProductOffering') {
				this.uploadPO();
				return;
			}
			if (this.selectedLoader.type === 'ProductOfferingPrice') {
				this.uploadPOPrice();
				return;
			}

			this.loadingFile = true;
			let params = new FormData();
			params.append('file', this.file);
			let uploadPromise;
			if (this.selectedLoader.parentId && this.selectedLoader.parentRepository)
				uploadPromise = RepositoryFactory.get(this.selectedLoader.loaderRepositoryName).upload({
					parentId: this.selectedLoader.parentId,
					payload: params,
					configName: this.configName,
					changeRequestId: this.getSelectedChangeRequestId,
				});
			else
				uploadPromise = RepositoryFactory.get(this.selectedLoader.loaderRepositoryName).upload({
					payload: params,
					configName: this.configName,
					changeRequestId: this.getSelectedChangeRequestId,
				});

			uploadPromise
				.then((_) => {
					this.$emit('fileUpload');
					this.snackbar = true;
				})
				.catch((error) => {
					EventBus.$emit('global-error', error);
					/*	if (error.response && error.response.status === 422 && error.response.data) {
						let blob = new Blob([error.response.data], {
							type: 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet',
						});
						saveAs(blob, this.file.name);
						EventBus.$emit(
							'global-error',
							'Error: The received file cannot be parsed correctly, refer to an error column in the attached file'
						);
					} else {
						EventBus.$emit('global-error', error);
					}*/
					this.$emit('error');
				})
				.finally(() => {
					this.file = null;
					this.loadingFile = false;
					this.$refs.fileDND.resetFiles();
				});
		},
		uploadPOPrice() {
			this.loadingFile = true;
			let params = new FormData();
			params.append('file', this.file);
			params.append('price-change-date', this.computedFormatedDate);
			params.append('operation', this.selectedLoader.operation);
			/*			let sheetName = this.file.name.replace(/\.[^.]+$/, '');
			params.append('sheetName', sheetName);*/
			let uploadPromise = RepositoryFactory.get(this.selectedLoader.loaderRepositoryName).upload({
				payload: params,
				configName: this.configName,
				changeRequestId: this.getSelectedChangeRequestId,
			});
			uploadPromise
				.then((_) => {
					this.$emit('fileUpload');
					this.snackbar = true;
				})
				.catch((error) => {
					if (error.response && error.response.status === 422 && error.response.data) {
						let blob = new Blob([error.response.data], {
							type: 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet',
						});
						saveAs(blob, this.file.name);
						EventBus.$emit(
							'global-error',
							'Error: The received file cannot be parsed correctly, refer to an error column in the attached file'
						);
					} else {
						EventBus.$emit('global-error', error);
					}
					this.$emit('error');
					//EventBus.$emit('global-error', error);
				})
				.finally(() => {
					this.file = null;
					this.loadingFile = false;
					this.$refs.fileDND.resetFiles();
				});
		},
		uploadPO() {
			this.loadingFile = true;
			let params = new FormData();
			params.append('file', this.file);
			/*			let sheetName = this.file.name.replace(/\.[^.]+$/, '');
			params.append('sheetName', sheetName);*/
			let uploadPromise = RepositoryFactory.get(this.selectedLoader.loaderRepositoryName).upload({
				parentId: this.selectedLoader.parentId,
				payload: params,
				configName: this.configName,
				changeRequestId: this.getSelectedChangeRequestId,
			});
			uploadPromise
				.then((_) => {
					this.$emit('fileUpload');
					this.snackbar = true;
				})
				.catch((error) => {
					if (error.response && error.response.status === 422 && error.response.data) {
						let blob = new Blob([error.response.data], {
							type: 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet',
						});
						saveAs(blob, this.file.name);
						EventBus.$emit(
							'global-error',
							'Error: The received file cannot be parsed correctly, refer to an error column in the attached file'
						);
					} else {
						EventBus.$emit('global-error', error);
					}
					this.$emit('error');
					//EventBus.$emit('global-error', error);
				})
				.finally((_) => {
					this.file = null;
					this.loadingFile = false;
					this.$refs.fileDND.resetFiles();
				});
		},
		clearEntityType() {
			this.file = null;
			this.selectedLoader.parentId = null;
			this.selectedLoader = null;
			this.loaderEntities = [];
		},
		clearParentEntity() {
			this.file = null;
		},
		closeSnackbar() {
			this.snackbar = false;
			this.sheetName = null;
		},
		changePriceFilterState() {
			this.filter = !this.filter;
		},
		clearExportFitlerEntity() {
			this.exportFilterEntityIds = [];
		},
		exportPriceFetch() {
			let repository;
			repository = RepositoryFactory.get(this.selectedLoader.loaderRepositoryName);

			let exportFilterEntityIds = '';
			let exportType = '';
			if (this.exportFilter && this.exportFilter.value && this.exportFilterEntityIds) {
				exportType = this.exportFilter.value;
				exportFilterEntityIds = this.exportFilterEntityIds
					? this.exportFilterEntityIds.join(';')
					: '';
			}
			let promise = repository.list({
				fetchMode: this.getFetchMode,
				branchId: this.getFetchModeId,
				changeRequestId: this.getFetchModeId,
				exportType: exportType,
				exportIds: exportFilterEntityIds,
				configName: this.configName,
			});
			return promise;
		},
	},
};
</script>
