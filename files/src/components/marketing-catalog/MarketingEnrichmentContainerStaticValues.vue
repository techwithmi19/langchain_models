<template>
	<v-container fluid class="px-0">
		<v-row>
			<v-col class="d-flex flex-row align-center">
				<localization-toggle v-model="selectedLocale" />

				<v-spacer />

				<entity-form-actions
					v-if="enrichmentSpecAttrUses.length > 0"
					:entity="container"
					:action="mode"
					permission-type="MarketingEnrichmentContainer"
					@actionEditEntity="edit"
					@actionSaveEntity="save"
					@actionDiscardCreateEditEntity="cancel"
				/>
			</v-col>
		</v-row>
		<v-row
			v-if="
				isMetadataLoaded && (!enrichmentSpecAttrUses.length || enrichmentSpecAttrUses.length === 0)
			"
		>
			<v-card elevation="0">
				<v-card-text> {{ $t('app.label.NO_ATTR_CONFIGURED_ENRICH_SPEC') }} </v-card-text>
			</v-card>
		</v-row>
		<v-row v-else-if="isMetadataLoaded">
			<v-col v-for="group of computedGroups" :key="group" md="12" lg="6" xl="6" sm="12">
				<div class="mr-2 body-1 py-2 pigeon--text font-weight-bold">
					{{ group ? group : $t('app.label.UNGROUPED') }}
				</div>
				<v-card class="elevation-0 py-2">
					<v-form>
						<div v-for="attributeSpec of getGroupAttributes(group)" :key="attributeSpec.name">
							<v-row class="pa-0 ma-0 align-center">
								<v-col class="pa-0 ma-0" cols="4">
									{{ getStaticAttributeLocalizedName(attributeSpec) }}
								</v-col>
								<v-col class="" cols="8">
									<entity-localized-list-field
										v-if="
											attributeSpec['enrichmentAttrSpec'] === 'LIST' &&
											attributeSpec['enrichmentAttrListName']
										"
										:list-name="attributeSpec['enrichmentAttrListName']"
										:value="getAttribute(attributeSpec)"
										:placeholder="$t('app.label.VALUE')"
										:label="$t('app.label.VALUE')"
										filled
										rounded
										:selected-locale="selectedLocale"
										single-line
										hide-details
										:disabled="valuesDisabled"
										@input="setAttribute(attributeSpec, $event)"
									/>
									<entity-form-image-selection-field
										v-else-if="attributeSpec['enrichmentAttrSpec'] === 'IMAGE'"
										:value="getAttribute(attributeSpec)"
										:field="methodMapEnrichmentComponentSpecAttributeToFormField(attributeSpec)"
										:disabled="valuesDisabled"
										:action-override="mode"
										class="pb-7"
										@input="setAttribute(attributeSpec, $event)"
									/>
									<v-text-field
										v-else
										:value="getAttribute(attributeSpec)"
										:placeholder="$t('app.label.VALUE')"
										:label="$t('app.label.VALUE')"
										:type="attributeSpec['enrichmentAttrSpec'] === 'NUMBER' ? 'number' : 'text'"
										filled
										rounded
										hide-details
										single-line
										:disabled="valuesDisabled"
										class="localized-input"
										@input="setAttribute(attributeSpec, $event)"
									>
										<template v-slot:prepend-inner>
											{{ selectedLocale }}
										</template>
									</v-text-field>
									<div
										v-if="parentContainer && parentContainer.staticEnrichmentValues"
										class="body-2"
									>
										{{
											`Parent Value: ${
												getParentAttribute(attributeSpec)
													? getParentAttribute(attributeSpec)
													: 'Not specified'
											}`
										}}
									</div>
								</v-col>
							</v-row>
						</div>
					</v-form>
				</v-card>
			</v-col>
		</v-row>
	</v-container>
</template>

<script>
import { mapGetters } from 'vuex';
import EntityFormActions from '@/components/commons/EntityFormActions';
import cloneDeep from 'lodash-es/cloneDeep';
import find from 'lodash-es/find';
import uniq from 'lodash-es/uniq';
import { globalFetchMixin } from '@/utils/repository/GlobalFetchFactory';
import { RepositoryFactory } from '@/utils/repository/RepositoryFactory';
import { EventBus } from '@/plugins/event-bus';
import EntityLocalizedListField from '@/components/commons/EntityLocalizedListField';
import LocalizationToggle from '@/components/commons/utils/LocalizationToggle';
import EntityFormImageSelectionField from '@/components/commons/EntityFormImageSelectionField';
import { MarketingEnrichmentLocalizedTypes } from '@/components/marketing-catalog/MarketingEnrichmentUtils';
import { mapEnrichmentComponentSpecAttributeToFormField } from '@/components/marketing-catalog/MarketingEnrichmentUtils';

export default {
	name: 'MarketingEnrichmentContainerStaticValues',
	components: {
		EntityFormImageSelectionField,
		LocalizationToggle,
		EntityLocalizedListField,
		EntityFormActions,
	},
	mixins: [globalFetchMixin],
	props: {
		container: {
			type: Object,
		},
		parentContainer: {
			type: Object,
		},
		enrichmentSpecId: {
			type: String,
			required: true,
		},
		enrichmentSpecChangeRequestId: {
			type: String,
			required: true,
		},
	},
	data() {
		return {
			staticEnrichmentValues: null,
			tempAddingAttribute: false,
			tempAddingAttributeGroup: null,
			tempAttributeGroup: null,
			selectedLocale: null,
			mode: 'view',
			enrichmentSpecAttrUses: [],
			isMetadataLoaded: false,
		};
	},
	computed: {
		...mapGetters('config', {
			getPrimaryLocale: 'getPrimaryLocale',
			getLocaleConfiguration: 'getLocaleConfiguration',
		}),
		...mapGetters('dictionary', {
			getDictionaryListValues: 'getDictionaryListValues',
		}),

		computedGroups() {
			return this.isMetadataLoaded
				? uniq(this.enrichmentSpecAttrUses.map((el) => el.groupName))
				: [];
		},
		valuesDisabled() {
			return this.mode !== 'edit';
		},
	},
	watch: {
		container: {
			handler() {
				this.fetch();
			},
			deep: true,
			immediate: true,
		},
	},
	created() {
		this.selectedLocale = this.getPrimaryLocale;
	},
	mounted() {
		this.fetch();
		this.staticEnrichmentValues = this.container?.staticEnrichmentValues
			? cloneDeep(this.container.staticEnrichmentValues)
			: [];
	},
	methods: {
		methodMapEnrichmentComponentSpecAttributeToFormField(attrSpec) {
			return mapEnrichmentComponentSpecAttributeToFormField(attrSpec);
		},
		fetch() {
			this.globalFetch(
				'repoMarketingEnrichmentSpecAttrUse',
				'mergedChangeRequest',
				this.enrichmentSpecChangeRequestId,
				this.enrichmentSpecId,
				null,
				null,
				null
			).then((componentsResponse) => {
				this.enrichmentSpecAttrUses = componentsResponse.data;
				this.enrichmentSpecAttrUses.forEach((el) => {
					el.groupName = el.groupName ?? '';
				});
				this.isMetadataLoaded = true;
			});
		},

		getGroupAttributes(groupName) {
			return this.enrichmentSpecAttrUses
				? this.enrichmentSpecAttrUses.filter((el) => el.groupName === groupName)
				: [];
		},
		getStaticEnrichment(spec) {
			return find(this.staticEnrichmentValues, ['name', spec.name]);
		},
		getStaticAttributeLocalizedName(attr) {
			switch (this.selectedLocale) {
				case this.getPrimaryLocale:
					return attr.displayName ?? attr.name;
				case this.getLocaleConfiguration.isoCode1:
					return attr.displayName1 ?? attr.name;
				case this.getLocaleConfiguration.isoCode2:
					return attr.displayName2 ?? attr.name;
				default:
					return attr.name;
			}
		},
		getParentAttribute(spec) {
			let existingValue = find(this.parentContainer?.staticEnrichmentValues, ['name', spec.name]);

			if (existingValue) {
				if (spec['enrichmentAttrSpec'] === 'LIST' || spec['enrichmentAttrSpec'] === 'NUMBER') {
					return existingValue.value ? existingValue.value : null;
				}
				return existingValue.localizedValues?.[this.selectedLocale ?? this.getPrimaryLocale]
					? existingValue.localizedValues[this.selectedLocale ?? this.getPrimaryLocale]
					: null;
			}
			return null;
		},
		getAttribute(spec) {
			let existingValue = find(this.staticEnrichmentValues, ['name', spec.name]);

			if (existingValue) {
				if (spec['enrichmentAttrSpec'] === 'LIST' || spec['enrichmentAttrSpec'] === 'NUMBER') {
					return existingValue.value ? existingValue.value : null;
				}
				return existingValue.localizedValues?.[this.selectedLocale ?? this.getPrimaryLocale]
					? existingValue.localizedValues[this.selectedLocale ?? this.getPrimaryLocale]
					: null;
			}
			return null;
		},
		setAttribute(spec, event) {
			if (!this.staticEnrichmentValues) {
				if (this.container?.staticEnrichmentValues) {
					this.staticEnrichmentValues = cloneDeep(this.container.staticEnrichmentValues);
				} else {
					this.staticEnrichmentValues = [];
				}
			}

			let existingValue = find(this.staticEnrichmentValues, ['name', spec.name]);

			if (existingValue) {
				if (!MarketingEnrichmentLocalizedTypes.includes(spec['enrichmentAttrSpec'])) {
					Object.assign(existingValue, {
						value: event,
					});
				} else {
					if (!existingValue.localizedValues) {
						Object.assign(existingValue, { localizedValues: {} });
					}
					Object.assign(existingValue.localizedValues, {
						[this.selectedLocale ?? this.getPrimaryLocale]: event,
					});
				}
			} else {
				if (!MarketingEnrichmentLocalizedTypes.includes(spec['enrichmentAttrSpec'])) {
					this.staticEnrichmentValues.push({
						name: spec.name,
						id: spec.id,
						value: event,
						type: spec['enrichmentAttrSpec'],
					});
				} else {
					this.staticEnrichmentValues.push({
						name: spec.name,
						id: spec.id,
						type: spec['enrichmentAttrSpec'],
						localizedValues: {
							[this.selectedLocale ?? this.getPrimaryLocale]: event,
						},
					});
				}
			}
		},
		edit() {
			this.mode = 'edit';
		},
		save() {
			RepositoryFactory.get('repoMarketingEnrichmentContainer')
				.update(this.container.id, {
					staticEnrichmentValues: cloneDeep(this.staticEnrichmentValues),
				})
				.then((response) => {
					this.mode = 'view';
					this.staticEnrichmentValues = cloneDeep(response.data.staticEnrichmentValues);
					this.$emit('staticValuesSaved', response.data);
				})
				.catch((error) => {
					EventBus.$emit('global-error', error);
				});
		},
		cancel() {
			this.mode = 'view';
			this.staticEnrichmentValues = this.container?.staticEnrichmentValues;
		},
	},
};
</script>

<style scoped></style>
