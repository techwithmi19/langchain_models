<template>
	<v-container fluid class="white">
		<v-row>
			<v-col
				v-for="col of numberOfCols"
				:key="`headerCol_${col}`"
				class="d-flex flex-row align-center justify-space-between pr-15"
				lg="6"
				md="12"
				sm="12"
				xl="6"
			>
				<v-row>
					<v-col class="overline" cols="5">
						{{ $t('app.label.CURRENT_VALUE') }}
					</v-col>
					<v-col class="overline" cols="7">
						{{ $t('app.label.NEW_VALUE') }}
					</v-col>
				</v-row>
			</v-col>
		</v-row>
		<v-divider />
		<v-row class="pt-3">
			<v-col
				v-for="item of configurationKeys"
				:key="item.value"
				lg="6"
				md="12"
				sm="12"
				xl="6"
				class="pr-15"
			>
				<v-row>
					<v-col class="d-flex flex-column justify-center pt-6" cols="5">
						<span class="d-flex flex-row align-center body-2">
							{{ item.localizationKey ? $t(item.localizationKey) : item.text }}
						</span>
						<div v-if="item['hint']" class="d-flex flex-row align-top body-2 blue-grey--text pt-1">
							<v-icon small class="mr-2 align-self-start">{{ globalIcons.label.info }}</v-icon>
							<span class="body-2 text-justify">{{ $t(item['hint']) }}</span>
						</div>
					</v-col>
					<v-col cols="7">
						<v-form>
							<!--							v-model="configurationAlteration[item.value]"-->
							<!--							<v-autocomplete
								v-if="item.type === 'storeReference'"
								:value="findConfigurationValue(item, true)"
								:items="computedStoreReferences(item.storeReferenceName)"
								item-value="id"
								item-text="name"
								:label="item.localizationKey ? $t(item.localizationKey) : item.text"
								hide-details
								filled
								rounded
								:disabled="!computedPermitted"
								@change="setConfigurationAlteration(item, $event)"
							>
								<template v-slot:append-outer>
									<entity-secure-button
										action="update"
										:permission-type="enums.PERMISSIONS.DEFAULT_CONFIGURATION"
										icon="mdi-check"
										:button-name="item.value"
										:disabled="isUpdateDisabled(item, configurationAlteration[item.value])"
										:disabled-message="updateDisabledMessage"
										@click="setDefaultConfigurationValue(item)"
									/>
								</template>
							</v-autocomplete>-->
							<entity-reference-field-autocomplete
								v-if="item.type === 'storeReference'"
								:value="findConfigurationValue(item, true)"
								:label="item.localizationKey ? $t(item.localizationKey) : item.text"
								:items="computedStoreReferenceItems(item)"
								hide-refresh
								filled
								rounded
								hide-details
								dense
								clearable
								:disabled="!computedPermitted || item.disabled"
								@input="setConfigurationAlteration(item, $event)"
							>
								<template v-slot:appendOuter>
									<entity-secure-button
										action="update"
										:permission-type="
											item.permission ? item.permission : enums.PERMISSIONS.DEFAULT_CONFIGURATION
										"
										icon="mdi-check"
										:button-name="item.value"
										:disabled="isUpdateDisabled(item, configurationAlteration[item.value])"
										:disabled-message="
											updateDisabledMessage(item, configurationAlteration[item.value])
										"
										@click="setDefaultConfigurationValue(item)"
									/>
								</template>
							</entity-reference-field-autocomplete>
							<v-text-field
								v-else-if="item.type === 'text'"
								:value="findConfigurationValue(item, true)"
								:label="item.localizationKey ? $t(item.localizationKey) : item.text"
								filled
								rounded
								hide-details
								:disabled="!computedPermitted || item.disabled"
								@input="setConfigurationAlteration(item, $event)"
							>
								<template v-slot:append-outer>
									<entity-secure-button
										action="update"
										:permission-type="
											item.permission ? item.permission : enums.PERMISSIONS.DEFAULT_CONFIGURATION
										"
										icon="mdi-check"
										:button-name="item.value"
										:disabled="isUpdateDisabled(item, configurationAlteration[item.value])"
										:disabled-message="
											updateDisabledMessage(item, configurationAlteration[item.value])
										"
										@click="setDefaultConfigurationValue(item)"
									/>
								</template>
							</v-text-field>
							<v-text-field
								v-else-if="item.type === 'number'"
								:value="findConfigurationValue(item, true)"
								:label="item.localizationKey ? $t(item.localizationKey) : item.text"
								type="number"
								filled
								rounded
								hide-details
								:disabled="!computedPermitted || item.disabled"
								@input="setConfigurationAlteration(item, $event)"
							>
								<template v-slot:append-outer>
									<entity-secure-button
										action="update"
										:permission-type="
											item.permission ? item.permission : enums.PERMISSIONS.DEFAULT_CONFIGURATION
										"
										icon="mdi-check"
										:button-name="item.value"
										:disabled="isUpdateDisabled(item, configurationAlteration[item.value])"
										:disabled-message="
											updateDisabledMessage(item, configurationAlteration[item.value])
										"
										@click="setDefaultConfigurationValue(item)"
									/>
								</template>
							</v-text-field>
							<v-autocomplete
								v-else-if="item.type === 'bool'"
								:value="findConfigurationValue(item, true)"
								:items="boolSelect"
								item-value="value"
								item-text="text"
								:label="item.localizationKey ? $t(item.localizationKey) : item.text"
								hide-details
								filled
								rounded
								:disabled="!computedPermitted || item.disabled"
								@input="setConfigurationAlteration(item, $event)"
							>
								<template v-slot:append-outer>
									<entity-secure-button
										action="update"
										:permission-type="
											item.permission ? item.permission : enums.PERMISSIONS.DEFAULT_CONFIGURATION
										"
										icon="mdi-check"
										:button-name="item.value"
										:disabled="isUpdateDisabled(item, configurationAlteration[item.value])"
										:disabled-message="
											updateDisabledMessage(item, configurationAlteration[item.value])
										"
										@click="setDefaultConfigurationValue(item)"
									/>
								</template>
							</v-autocomplete>
							<v-autocomplete
								v-else-if="item.type === 'list'"
								:value="findConfigurationValue(item, true)"
								:items="getDictionaryListValues(item.listName)"
								:label="item.localizationKey ? $t(item.localizationKey) : item.text"
								hide-details
								:multiple="item.multiple"
								filled
								rounded
								:disabled="!computedPermitted || item.disabled"
								@input="setConfigurationAlteration(item, $event)"
							>
								<template v-slot:append-outer>
									<entity-secure-button
										action="update"
										:permission-type="
											item.permission ? item.permission : enums.PERMISSIONS.DEFAULT_CONFIGURATION
										"
										icon="mdi-check"
										:disabled="isUpdateDisabled(item, configurationAlteration[item.value])"
										:disabled-message="
											updateDisabledMessage(item, configurationAlteration[item.value])
										"
										:button-name="item.value"
										@click="setDefaultConfigurationValue(item)"
									/>
								</template>
							</v-autocomplete>
							<div v-else-if="item.type === 'reference'" class="d-flex flex-row align-center">
								<entity-form-reference-field
									:value="findConfigurationValue(item, true)"
									:form-field="item"
									override-fetch-mode="master"
									filled
									rounded
									hide-details
									:label="$t(item.localizationKey)"
									:disabled="!computedPermitted || item.disabled"
									@input="setConfigurationAlteration(item, $event)"
								>
									<template v-slot:appendOuter>
										<entity-secure-button
											action="update"
											:permission-type="
												item.permission ? item.permission : enums.PERMISSIONS.DEFAULT_CONFIGURATION
											"
											icon="mdi-check"
											:disabled="isUpdateDisabled(item, configurationAlteration[item.value])"
											:disabled-message="
												updateDisabledMessage(item, configurationAlteration[item.value])
											"
											:button-name="item.value"
											@click="setDefaultConfigurationValue(item)"
										/>
									</template>
								</entity-form-reference-field>
							</div>
							<div v-else-if="item.type === 'custom'">
								<slot
									name="custom"
									:item="item"
									:setter="setConfigurationAlteration"
									:getter="findDefaultConfigurationValue"
									:applier="setDefaultConfigurationValue"
									:value="findDefaultConfigurationValue(item)"
									:permitted="computedPermitted"
									:disabled="item.disabled"
								></slot>
							</div>
						</v-form>
					</v-col>
				</v-row>
			</v-col>
		</v-row>
	</v-container>
</template>

<script>
import { mapGetters, mapState } from 'vuex';
import { RepositoryFactory } from '@/utils/repository/RepositoryFactory';
import { EventBus } from '@/plugins/event-bus';
import EntitySecureButton from '../commons/security/access-control/EntitySecureButton';
import set from 'lodash-es/set';
import EntityFormReferenceField from '@/components/commons/EntityFormReferenceField';
import EntityReferenceFieldAutocomplete from '@/components/commons/EntityReferenceFieldAutocomplete';
import StoreReferenceList from '@/utils/mixins/StoreReferenceList';
import { FormConfigurationFilterParser } from '@/utils/FormConfigurationFilterParser';

export default {
	name: 'ConfigurationForm',
	components: { EntityReferenceFieldAutocomplete, EntityFormReferenceField, EntitySecureButton },
	mixins: [StoreReferenceList],
	props: {
		configurationKeys: {
			type: Array,
			required: true,
		},
		isDefaultConfiguration: {
			type: Boolean,
			default: false,
		},
	},
	data() {
		return {
			configurationAlteration: {},
		};
	},
	computed: {
		...mapState('catalog', {
			references: 'references',
		}),
		...mapGetters('versioning', {
			getChangeRequestById: 'getChangeRequestById',
		}),
		...mapGetters('dictionary', {
			getDictionaryListValues: 'getDictionaryListValues',
		}),
		...mapGetters('config', {
			getDefaultConfigurationValueByName: 'getDefaultConfigurationValueByName',
			getConfigurationValueByName: 'getConfigurationValueByName',
			getLocalStorageConfigurationByName: 'getLocalStorageConfigurationByName',
			getDefaultConfigurationByName: 'getDefaultConfigurationByName',
		}),
		boolSelect() {
			return [
				{
					text: this.$t('app.label.ENABLED'),
					value: 'Enabled',
				},
				{
					text: this.$t('app.label.DISABLED'),
					value: 'Disabled',
				},
			];
		},

		numberOfCols() {
			if (['sm', 'md'].includes(this.$vuetify.breakpoint.name)) {
				return Array.of(0);
			} else {
				return Array.of(0, 1);
			}
		},
		computedPermitted() {
			return this.isDefaultConfiguration ? this.$can('update', 'DefaultConfiguration') : true;
		},
	},
	methods: {
		setConfigurationAlteration(item, event) {
			if (event === null) {
				event = '';
			}
			set(this.configurationAlteration, `${item.value}`, event);
		},
		computedStoreReferenceItems(item) {
			let items = this.getStoreReferenceListByFetchMode(item.storeReferenceName, 'master');
			return FormConfigurationFilterParser.parseAndCompute(item.filterExpression, items);
		},
		computedStoreReferences(storeRefName) {
			if (!this.references[storeRefName]) return [];

			return this.references[storeRefName]
				.filter((el0) => {
					return !el0['deletedTimestamp'];
				})
				.filter((el01) => {
					return this.getChangeRequestById(el01.changeRequestId).branch.isActive;
				});
		},
		getLocalConfig(item) {
			return this.getLocalStorageConfigurationByName(item.value);
		},
		findConfigurationValue(item, returnId) {
			let result;
			if (this.isDefaultConfiguration) {
				result = this.findDefaultConfigurationValue(item);
			} else {
				result = this.findGenericConfigurationValue(item);
			}
			if (item.isLocalConfig) {
				result = this.getLocalConfig(item);
			}

			if (item.type === 'storeReference') {
				let value = this.computedStoreReferences(item.storeReferenceName).find(
					(el) => el.id === result
				);
				if (returnId) {
					return value ? value['id'] : null;
				} else {
					return value ? value['name'] : null;
				}
			}
			return result;
		},
		findDefaultConfigurationValue(item) {
			let result = this.getDefaultConfigurationValueByName(item.value);
			return result;
		},
		findGenericConfigurationValue(item) {
			return this.getConfigurationValueByName(item.value);
		},
		setDefaultConfigurationValue(item) {
			if (this.configurationAlteration[item.value] || item.isNullable) {
				let val;
				const isExists = this.getDefaultConfigurationByName(item.value);

				if (Array.isArray(this.configurationAlteration[item.value])) {
					val = JSON.stringify(this.configurationAlteration[item.value]);
				} else {
					val = this.configurationAlteration[item.value];
				}

				if (!item.isLocalConfig) {
					if (this.findConfigurationValue(item) || (!!isExists && item.isNullable)) {
						RepositoryFactory.get('repoDefaultConfiguration')
							.update(item.value, {
								name: item.value,
								value: val,
							})
							.then((_) => {
								this.configurationAlteration[item.value] = null;
								this.$store.dispatch('config/loadDefaultConfiguration');
							})
							.catch((error) => {
								EventBus.$emit('global-error', error);
							});
					} else {
						RepositoryFactory.get('repoDefaultConfiguration')
							.create({
								name: item.value,
								value: val,
							})
							.then((_) => {
								this.configurationAlteration[item.value] = null;
								this.$store.dispatch('config/loadDefaultConfiguration');
							})
							.catch((error) => {
								EventBus.$emit('global-error', error);
							});
					}
				} else {
					this.configurationAlteration[item.value] = null;
					this.$store.dispatch('config/updateLocalStorageConfiguration', {
						name: item.value,
						value: val,
					});
				}
			} else {
				EventBus.$emit('global-error', this.$t('app.error.DEFAULT_VALUE_MANDATORY'));
			}
		},
		isUpdateDisabled(item, value) {
			if (item.isNullable && value === '') {
				return false;
			} else {
				return !value;
			}
		},
		updateDisabledMessage(item, value) {
			if (item.isNullable && value === '') {
				return '';
			} else if (value === null || value === undefined) {
				return this.$t('app.error.NOT_CHANGES_TO_BE_SAVED');
			} else {
				return this.$t('app.error.DEFAULT_VALUE_MANDATORY');
			}
		},
	},
};
</script>

<style scoped></style>
