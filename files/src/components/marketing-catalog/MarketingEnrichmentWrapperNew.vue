<template>
	<div>
		<v-row class="my-0 py-0">
			<v-col class="my-0 py-0">
				<v-card class="pa-3 elevation-1 d-flex flex-row align-center justify-space-between">
					<div class="d-flex flex-row align-center flex-grow-1">
						<slot name="headerPrepend"></slot>
						<localization-toggle v-model="selectedLocale" />
					</div>
					<v-spacer />
					<div class="d-flex align-center">
						<v-switch
							v-model="showParentEnrichment"
							dense
							inset
							hide-details
							single-line
							:label="$t('app.marketing.SHOW_PARENT_ENRICHMENT')"
							class="mr-3 pa-0 my-0"
						/>
						<secondary-button class="mr-2" @click="enrichmentPreviewDialog = true">
							{{ $t('app.marketing.PREVIEW_ENRICHMENT_CONFIG') }}
						</secondary-button>
						<template v-if="action === 'view'">
							<entity-secure-button
								permission-type="MarketingEnrichmentContainerWrapper"
								action="edit"
								:label="$t('app.label.EDIT_ACTION')"
								color="primary"
								@click="initEditing"
							/>
						</template>
						<template v-else>
							<entity-secure-button
								permission-type="MarketingEnrichmentContainerWrapper"
								action="edit"
								:label="$t('app.label.SAVE_ACTION')"
								color="primary"
								content-class="mr-2"
								@click="handleSaveValidate"
							/>
							<secondary-button @click="cancelEditing">
								{{ $t('app.label.CANCEL_ACTION') }}
							</secondary-button>
						</template>
					</div>
				</v-card>
			</v-col>
		</v-row>
		<v-row v-if="isMetadataLoaded" class="mt-0">
			<v-col cols="3">
				<div class="py-4 pigeon--text text-h6" style="height: 56px !important">
					{{ $t('app.marketing.ENRICHMENTS') }}
				</div>
				<v-card class="elevation-1">
					<v-list>
						<v-list-item
							v-for="specUse of enrichmentSpecComponentUses"
							:key="specUse.id"
							@click="goTo(specUse.id)"
						>
							{{ specUse['marketingEnrichmentComponentSpec'].groupName }}
						</v-list-item>
					</v-list>
				</v-card>
			</v-col>
			<v-col cols="9">
				<div v-for="specUse of enrichmentSpecComponentUses" :id="specUse.id" :key="specUse.id">
					<div class="py-3 pigeon--text text-h6 d-flex flex-row align-center">
						<div class="d-flex flex-row align-center mr-2">
							{{ specUse['marketingEnrichmentComponentSpec'].groupName }}
						</div>
						<div>
							<v-btn
								v-if="!collapsedItems.includes(specUse.id)"
								icon
								@click="collapseItem(specUse)"
							>
								<v-icon>{{ globalIcons.joystick.up }}</v-icon>
							</v-btn>
							<v-btn v-else icon @click="expandItem(specUse)">
								<v-icon>{{ globalIcons.joystick.down }}</v-icon>
							</v-btn>
						</div>
					</div>

					<marketing-enrichment-wrapper-new-component
						v-if="parentEnrichment[specUse['marketingEnrichmentComponentSpec'].id]"
						v-show="
							showParentEnrichment &&
							!collapsedParentItems.includes(specUse.id) &&
							!collapsedItems.includes(specUse.id)
						"
						:marketing-enrichment-component-spec="specUse['marketingEnrichmentComponentSpec']"
						:enrichment="parentEnrichment"
						disabled
						:selected-locale="selectedLocale"
						:action-override="action"
						class="mb-2"
					>
						<template v-slot:prependTop>
							<div class="pb-3 pigeon--text">
								<div class="font-weight-bold">
									{{ $t('app.marketing.PARENT_ENRICHMENT') }}
								</div>
							</div>
						</template>
					</marketing-enrichment-wrapper-new-component>

					<marketing-enrichment-wrapper-new-component
						v-show="!collapsedItems.includes(specUse.id)"
						:key="`__comp_${specUse.id}_${renderingKey}`"
						:marketing-enrichment-component-spec="specUse['marketingEnrichmentComponentSpec']"
						:enrichment="enrichment"
						:disabled="computedDisabled"
						:selected-locale="selectedLocale"
						:action-override="action"
						@setGroupAttributeValue="
							setGroupAttributeValue($event.attribute, specUse, $event.value)
						"
						@setComponentAttributeValue="
							setComponentAttributeValue(
								$event.event.attribute,
								specUse,
								$event.event.value,
								$event.index
							)
						"
						@removeComponent="handleRemoveComponent($event, specUse)"
					>
						<template v-slot:appendBottom="{ numberOfComponents, maxComponents }">
							<div class="d-flex flex-row align-center justify-space-between">
								<v-btn
									color="primary"
									text
									:disabled="computedDisabled || numberOfComponents === maxComponents"
									@click="addNewComponent(specUse)"
								>
									<v-icon size="20" class="mr-2">{{ globalIcons.actions.add }}</v-icon>
									<span>{{ specUse['marketingEnrichmentComponentSpec'].name }}</span>
								</v-btn>
								<div
									v-if="numberOfComponents === maxComponents"
									class="pr-1 pigeon--text font-weight-medium"
								>
									{{ $t('app.marketing.MAX_NUMBER_OF_COMPONENTS_IS_REACHED') }}
									{{ `${numberOfComponents}/${maxComponents}` }}
								</div>
							</div>

							<template v-if="specUse['marketingEnrichmentComponentSpec'].id === newComponentKey">
								<div class="d-flex flex-row align-center py-3">
									<v-divider />
									<div class="mx-3 body-2 pigeon--text">
										{{
											`${$t('app.label.NEW_ACTION')} ${
												specUse['marketingEnrichmentComponentSpec'].name
											}`
										}}
									</div>
									<v-divider />
								</div>
								<marketing-enrichment-wrapper-new-attribute-set
									:enrichment-component-spec="specUse['marketingEnrichmentComponentSpec']"
									:selected-locale="selectedLocale"
									:input-attribute-set="newComponent.attributes"
									action-override="create"
									@input="setComponentAttributeValue($event.attribute, specUse, $event.value)"
								/>
								<div class="d-flex flex-row align-center">
									<v-btn color="primary" class="mr-2" @click="flushNewComponent">
										{{ $t('app.label.CONFIRM') }}
									</v-btn>
									<secondary-button @click="cancelNewComponent">
										{{ $t('app.label.CANCEL_ACTION') }}
									</secondary-button>
								</div>
							</template>
						</template>
					</marketing-enrichment-wrapper-new-component>
				</div>
			</v-col>
		</v-row>
		<v-row v-else>
			<v-col class="d-flex flex-row justify-center align-center">
				<div class="mr-3">
					<v-progress-circular indeterminate color="primary" />
				</div>
				<div>{{ $t('app.label.LOADING') }}</div>
			</v-col>
		</v-row>

		<entity-dialog
			v-model="enrichmentPreviewDialog"
			title="Enrichment Preview"
			@close="enrichmentPreviewDialog = false"
		>
			<v-card v-if="isMetadataLoaded" class="elevation-0 py-2">
				<v-chip
					label
					small
					class="mx-1"
					:color="enrichmentPreviewMode === 'current' ? 'primary' : ''"
					@click="enrichmentPreviewMode = 'current'"
				>
					{{ $t('app.label.CURRENT') }}
				</v-chip>
				<v-chip
					label
					small
					class="mx-1"
					:color="enrichmentPreviewMode === 'parent' ? 'primary' : ''"
					:disabled="!parentInputWrapper"
					@click="enrichmentPreviewMode = 'parent'"
				>
					{{ $t('app.label.PARENT') }}
				</v-chip>
				<v-chip
					label
					small
					class="mx-1"
					:color="enrichmentPreviewMode === 'resulting' ? 'primary' : ''"
					@click="enrichmentPreviewMode = 'resulting'"
				>
					{{ $t('app.label.RESULTING') }}
				</v-chip>
			</v-card>
			<v-card v-if="enrichmentPreviewDialog" class="elevation-0 py-1">
				<vue-perfect-scrollbar style="max-height: 600px">
					<pre v-if="enrichmentPreviewMode === 'current'">
						{{ transformToCollection(enrichment) }}
					</pre
					>
					<pre v-if="enrichmentPreviewMode === 'parent'">
					{{ transformToCollection(parentEnrichment) }}
										</pre>
					<pre v-if="enrichmentPreviewMode === 'resulting'">
						{{ computedResultingWrapper }}
					</pre
					>
				</vue-perfect-scrollbar>
			</v-card>
		</entity-dialog>

		<entity-dialog
			v-model="changesConfirmationDialog"
			:title="$t('app.marketing.CHANGES_CONFIRMATION')"
			@close="changesConfirmationDialog = false"
		>
			<template v-if="changesConfirmationDialog">
				<div>
					<div class="black--text body-1 py-3 mb-4">
						{{ $t('app.marketing.NON_CONFIRMED_CHANGE_ON_SAVE') }}
					</div>
					<div class="d-flex flex-row align-center py-1">
						<v-btn color="primary" class="mr-2" @click="handleConfirmAndSave">
							{{ $t('app.label.CONFIRM_CHANGES_AND_SAVE') }}
						</v-btn>
						<v-btn color="red darken-2" dark class="mr-2" @click="handleDiscardAndSave">
							{{ $t('app.label.DISCARD_CHANGES_AND_SAVE') }}
						</v-btn>
						<secondary-button @click="changesConfirmationDialog = false">
							{{ $t('app.label.CANCEL_SAVE') }}
						</secondary-button>
					</div>
				</div>
			</template>
		</entity-dialog>
	</div>
</template>

<script>
import { RepositoryFactory } from '@/utils/repository/RepositoryFactory';
import set from 'lodash-es/set';
import keyBy from 'lodash-es/keyBy';
import cloneDeep from 'lodash-es/cloneDeep';
import pullAt from 'lodash-es/pullAt';
import { mapGetters } from 'vuex';
import MarketingEnrichmentWrapperNewAttributeSet from '@/components/marketing-catalog/MarketingEnrichmentWrapperNewAttributeSet';
import SecondaryButton from '@/components/commons/utils/SecondaryButton';
import EntityDialog from '@/components/commons/EntityDialog';
import VuePerfectScrollbar from 'vue-perfect-scrollbar';
import { EventBus } from '@/plugins/event-bus';
import MarketingEnrichmentWrapperNewComponent from '@/components/marketing-catalog/MarketingEnrichmentWrapperNewComponent';
import { MarketingEnrichmentLocalizedTypes } from '@/components/marketing-catalog/MarketingEnrichmentUtils';
import mergeWith from 'lodash-es/mergeWith';
import isArray from 'lodash-es/isArray';
import values from 'lodash-es/values';
import merge from 'lodash-es/merge';
import EntitySecureButton from '@/components/commons/security/access-control/EntitySecureButton';
import { v4 as uuidv4 } from 'uuid';
import LocalizationToggle from '@/components/commons/utils/LocalizationToggle';

export default {
	name: 'MarketingEnrichmentWrapperNew',
	components: {
		LocalizationToggle,
		EntitySecureButton,
		MarketingEnrichmentWrapperNewComponent,
		EntityDialog,
		SecondaryButton,
		MarketingEnrichmentWrapperNewAttributeSet,
		VuePerfectScrollbar,
	},
	props: {
		enrichmentSpecId: {
			type: String,
			required: true,
		},
		enrichmentSpecChangeRequestId: {
			type: String,
			required: true,
		},
		inputWrapper: {
			type: Object,
		},
		parentInputWrapper: {
			type: Object,
		},
		actionOverride: {
			type: String,
		},
		containerId: {
			type: String,
		},
	},
	data() {
		return {
			localWrapper: { name: 'Default', isDefault: true },
			action: 'view',
			isMetadataLoaded: false,
			selectedLocale: null,
			enrichmentSpecComponents: {},
			enrichmentSpecComponentUses: null,
			enrichment: {},
			enrichmentPreviewDialog: false,
			enrichmentPreviewMode: 'current',
			newComponentKey: null,
			newComponent: {},
			collapsedItems: [],
			collapsedParentItems: [],
			scrollSettings: {
				suppressScrollX: true,
				maxScrollbarLength: 50,
			},
			parentEnrichment: null,
			showParentEnrichment: false,
			renderingKey: '1234',
			changesConfirmationDialog: false,
		};
	},
	computed: {
		...mapGetters('config', {
			getPrimaryLocale: 'getPrimaryLocale',
		}),
		...mapGetters('catalog', {
			getFetchMode: 'getFetchMode',
			getFetchModeId: 'getFetchModeId',
		}),
		...mapGetters('versioning', {
			getChangeRequestById: 'getChangeRequestById',
			getSelectedChangeRequestId: 'getSelectedChangeRequestId',
		}),
		computedDisabled() {
			return this.action === 'view';
		},
		computedResultingWrapper() {
			if (this.parentInputWrapper.mcEnrichmentValues) {
				let parentMap = keyBy(
					cloneDeep(this.parentInputWrapper.mcEnrichmentValues.enrichments),
					'id'
				);
				let childMap = keyBy(cloneDeep(this.inputWrapper.mcEnrichmentValues.enrichments), 'id');
				let mergedMaps = mergeWith(
					parentMap,
					childMap,
					(objectValue, sourceValue, key, object, source, stack) => {
						if (isArray(objectValue) && key === 'attributes') {
							let parentAttrs = keyBy(objectValue, 'id');
							let childAttrs = keyBy(sourceValue, 'id');
							return values(merge(childAttrs, parentAttrs));
						}
					}
				);
				return values(mergedMaps);
			} else {
				return this.inputWrapper;
			}
		},
	},
	watch: {
		inputWrapper: {
			handler() {
				this.initInputWrapper();
			},
			deep: true,
			immediate: true,
		},
		parentInputWrapper: {
			handler() {
				this.initParentInputWrapper();
			},
			deep: true,
			immediate: true,
		},
	},
	mounted() {
		if (this.actionOverride) {
			this.action = this.actionOverride;
		}
		this.selectedLocale = this.getPrimaryLocale;
		this.fetch();
	},
	methods: {
		initInputWrapper() {
			this.enrichment = cloneDeep({});
			this.enrichment = this.transformToMap(this.inputWrapper);
			if (this.inputWrapper) this.localWrapper = cloneDeep(this.inputWrapper);
		},
		initParentInputWrapper() {
			this.parentEnrichment = cloneDeep({});
			this.parentEnrichment = this.transformToMap(this.parentInputWrapper);
		},
		transformToMap(wrapper) {
			let enrichment = cloneDeep({});
			if (wrapper?.['mcEnrichmentValues']?.['enrichments']?.length > 0) {
				let wrapperTemp = cloneDeep(wrapper?.['mcEnrichmentValues']?.['enrichments']);
				for (let item of wrapperTemp) {
					let temp = {
						attributes: {},
						components: [],
					};

					temp.attributes =
						Object?.keys(item?.attributes)?.length > 0 ? keyBy(item.attributes, 'id') : {};

					if (item?.components?.length > 0) {
						temp.components = item.components.map((el) => {
							return {
								...el,
								attributes:
									Object?.keys(el?.attributes)?.length > 0 ? keyBy(el.attributes, 'id') : {},
							};
						});
					}

					enrichment[item.id] = temp;
				}
			}
			return enrichment;
		},
		fetch() {
			this.isMetadataLoaded = false;

			let opts = {
				id: this.enrichmentSpecId,
				changeRequestId: this.enrichmentSpecChangeRequestId,
				merged: true,
			};

			if (this.inputWrapper) {
				let tempChangeRequestId = this.inputWrapper.changeRequestId;
				let tempChangeRequest = this.getChangeRequestById(tempChangeRequestId);
				if (tempChangeRequest && tempChangeRequest.branch.isActive) {
					opts.changeRequestId = this.getSelectedChangeRequestId;
				}
			}

			RepositoryFactory.get('repoMarketingEnrichmentSpec')
				.getWithOpts(opts)
				.then((response) => {
					if (response.data && response.data.length > 0) {
						if (response.data?.[0]?.['marketingEnrichmentSpecComponentUse']) {
							this.enrichmentSpecComponentUses = response.data?.[0]?.[
								'marketingEnrichmentSpecComponentUse'
							].sort((a, b) => {
								return a['defaultDisplayOrder'] - b['defaultDisplayOrder'];
							});
						} else {
							this.enrichmentSpecComponentUses = [];
						}

						for (let enrichUse of this.enrichmentSpecComponentUses) {
							this.enrichmentSpecComponents[enrichUse['marketingEnrichmentComponentSpec'].id] =
								enrichUse['marketingEnrichmentComponentSpec'];
						}

						this.isMetadataLoaded = true;
					}
				})
				.catch((error) => {
					EventBus.$emit('global-error', error);
				});
		},
		setGroupAttributeValue(groupAttr, specUse, value) {
			let path = `${specUse['marketingEnrichmentComponentSpec'].id}.attributes.${groupAttr.id}`;
			// Meta
			set(this.enrichment, `${path}.id`, groupAttr.id);
			set(this.enrichment, `${path}.name`, groupAttr.name);
			set(this.enrichment, `${path}.type`, groupAttr['enrichmentAttrSpec']);

			// Value
			if (MarketingEnrichmentLocalizedTypes.includes(groupAttr['enrichmentAttrSpec'])) {
				path = `${path}.localizedValues.${this.selectedLocale}`;
			} else {
				path = `${path}.value`;
			}
			set(this.enrichment, path, value);
		},
		setComponentAttributeValue(attr, specUse, value, targetIndex) {
			let index;
			let target;
			let componentPath;
			let path;

			if (targetIndex !== null && targetIndex !== undefined) {
				index = targetIndex;
				target = this.enrichment;
				path = `${specUse['marketingEnrichmentComponentSpec'].id}.components[${index}].attributes.${attr.id}`;
				componentPath = `${specUse['marketingEnrichmentComponentSpec'].id}.components[${index}]`;
			} else {
				if (this.enrichment?.[this.newComponentKey]?.components?.length > 0) {
					index = this.enrichment[this.newComponentKey].components.length;
				} else {
					index = 0;
				}
				target = this.newComponent;
				path = `attributes.${attr.id}`;
				componentPath = null;
			}

			// Component Meta
			set(
				target,
				`${componentPath ? componentPath + '.' : ''}name`,
				`${specUse['marketingEnrichmentComponentSpec'].name} #${index}`
			);
			set(target, `${componentPath ? componentPath + '.' : ''}order`, index);

			// Attribute Meta
			set(target, `${path}.id`, attr.id);
			set(target, `${path}.name`, attr.name);
			set(target, `${path}.type`, attr['enrichmentAttrSpec']);

			// Value
			if (MarketingEnrichmentLocalizedTypes.includes(attr['enrichmentAttrSpec'])) {
				path = `${path}.localizedValues.${this.selectedLocale}`;
			} else {
				path = `${path}.value`;
			}
			set(target, path, value);
		},
		addNewComponent(specUse) {
			this.newComponentKey = specUse['marketingEnrichmentComponentSpec'].id;
		},
		flushNewComponent() {
			let index;
			if (this.enrichment?.[this.newComponentKey]?.components?.length > 0) {
				index = this.enrichment[this.newComponentKey].components.length;
			} else {
				index = 0;
			}
			set(
				this.enrichment,
				`${this.newComponentKey}.components[${index}]`,
				cloneDeep(this.newComponent)
			);
			this.newComponentKey = null;
			this.newComponent = {};
			this.renderingKey = uuidv4();
		},
		cancelNewComponent() {
			this.newComponentKey = null;
			this.newComponent = {};
		},
		handleSaveValidate() {
			if (this.newComponentKey !== null) {
				this.changesConfirmationDialog = true;
			} else {
				this.handleSave();
			}
		},
		handleConfirmAndSave() {
			this.flushNewComponent();
			this.handleSave();
			this.changesConfirmationDialog = false;
		},
		handleDiscardAndSave() {
			this.cancelNewComponent();
			this.handleSave();
			this.changesConfirmationDialog = false;
		},
		handleSave() {
			let payload = this.transformToCollection(this.enrichment);
			let repo = RepositoryFactory.get('repoMarketingEnrichmentContainerWrapper');

			if (!this.inputWrapper) {
				repo
					.createWithOpts({
						payload: {
							mcEnrichmentValues: {
								enrichments: payload,
							},
							name: this.localWrapper['name'] ?? 'Default',
							isDefault: this.localWrapper.isDefault,
							isActive: !!this.localWrapper['isActive'],
							mcEnrichmentContainerId: this.containerId,
						},
					})
					.then((response) => {
						this.$emit('refresh', response.data);
						this.action = 'view';
					})
					.catch((error) => {
						EventBus.$emit('global-error', error);
					});
			} else {
				repo
					.updateWithOpts({
						payload: {
							mcEnrichmentValues: {
								enrichments: payload,
							},
							name: this.localWrapper['name'] ?? 'Default',
							isDefault: this.localWrapper.isDefault,
							isActive: !!this.localWrapper['isActive'],
						},
						id: this.inputWrapper.id,
					})
					.then((response) => {
						this.$emit('refresh', response.data);
						this.action = 'view';
					})
					.catch((error) => {
						EventBus.$emit('global-error', error);
					});
			}
		},
		transformToCollection(enrichment) {
			let result = [];
			for (let enrichKey of Object.keys(enrichment)) {
				let temp = {
					id: enrichKey,
					name: this.enrichmentSpecComponents?.[enrichKey]?.name
						? this.enrichmentSpecComponents[enrichKey].name
						: '',
					multiple: this.enrichmentSpecComponents?.[enrichKey]?.['maxCount'] > 1,
				};

				// Group attributes
				temp.attributes = enrichment?.[enrichKey]?.attributes
					? Object.values(enrichment[enrichKey].attributes)
					: [];

				// Components
				temp.components = this.enrichment?.[enrichKey]?.components
					? enrichment[enrichKey].components.map((el) => {
							return {
								...el,
								attributes: el?.attributes ? Object.values(el.attributes) : [],
							};
					  })
					: [];

				result.push(temp);
			}

			return result;
		},
		goTo(anchor) {
			let element = document.getElementById(anchor);
			element.scrollIntoView();
			this.expandItem({ id: anchor });
		},
		initEditing() {
			this.action = 'edit';
		},
		cancelEditing() {
			this.initInputWrapper();
			this.action = 'view';
		},
		collapseItem(specUse) {
			this.collapsedItems.push(specUse.id);
		},
		expandItem(specUse) {
			this.collapsedItems = this.collapsedItems.filter((el) => el !== specUse.id);
		},
		handleRemoveComponent(event, specUse) {
			pullAt(
				this.enrichment?.[specUse.marketingEnrichmentComponentSpec.id]?.components,
				event.index
			);
		},
	},
};
</script>

<style scoped></style>
