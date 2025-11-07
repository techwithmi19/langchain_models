<template>
	<div v-if="conflict">
		<template v-if="metaDataLoaded">
			<v-container v-if="!metaDataError" fluid class="pl-1 pr-4">
				<v-row>
					<v-col class="d-flex flex-row align-center">
						<div class="body-1 font-weight-bold mr-2">
							{{ `${$t('app.label.TYPE')}: ${computedType}` }}
						</div>
						<div class="mr-2">
							<v-menu bottom offset-y nudge-bottom="5" open-on-hover open-on-click>
								<template v-slot:activator="{ on }">
									<div v-on="on">
										<v-icon>
											{{ globalIcons.label.info }}
										</v-icon>
									</div>
								</template>
								<v-card elevation="1" class="pa-3">
									<v-row class="font-weight-bold">
										<v-col></v-col>
										<v-col>{{ $t('app.label.MASTER') }}</v-col>
										<v-col>{{ $t('app.label.BRANCH') }}</v-col>
									</v-row>
									<v-row>
										<v-col>{{ $t('app.label.VERSION') }}</v-col>
										<v-col>{{ masterEntityFull['version'] }}</v-col>
										<v-col>{{ branchEntityFull['version'] }}</v-col>
									</v-row>
									<v-row>
										<v-col>{{ $t('app.label.CREATED_TIMESTAMP') }}</v-col>
										<v-col>{{ masterEntityFull['createdTimestamp'] }}</v-col>
										<v-col>{{ branchEntityFull['createdTimestamp'] }}</v-col>
									</v-row>
									<v-row>
										<v-col>{{ $t('app.label.UPDATED_TIMESTAMP') }}</v-col>
										<v-col>{{ masterEntityFull['updatedTimestamp'] }}</v-col>
										<v-col>{{ branchEntityFull['updatedTimestamp'] }}</v-col>
									</v-row>
									<v-row>
										<v-col>{{ $t('app.label.DELETED_TIMESTAMP') }}</v-col>
										<v-col>{{ masterEntityFull['deletedTimestamp'] }}</v-col>
										<v-col>{{ branchEntityFull['deletedTimestamp'] }}</v-col>
									</v-row>
								</v-card>
							</v-menu>
						</div>
						<div>
							<v-chip
								:color="computedRemainingConflicts > 0 ? 'red' : 'green'"
								dark
								small
								class="mx-1"
							>
								{{
									$t('app.label.REMAINING_CONFLICTS', {
										number: computedRemainingConflicts,
									})
								}}
							</v-chip>
							<v-chip
								:color="computedRemainingAutoResolvableConflicts > 0 ? 'orange' : 'green'"
								dark
								small
								class="mx-1"
							>
								{{
									$t('app.label.REMAINING_AUTO_RESOLVABLE_CONFLICTS', {
										number: computedRemainingAutoResolvableConflicts,
									})
								}}
							</v-chip>
						</div>
					</v-col>
					<v-col class="d-flex flex-row align-center justify-end">
						<v-btn text color="green" class="mr-2" @click="reset">
							<v-icon left> {{ globalIcons.actions.reset }} </v-icon>
							<span>{{ $t('app.label.RESET') }}</span>
						</v-btn>
						<entity-secure-button
							v-if="masterEntityFull['deletedTimestamp'] || branchEntityFull['deletedTimestamp']"
							:label="$t('app.label.RESOLVE_WITH_REMOVE')"
							:icon-embedded="globalIcons.actions.delete"
							:permission-type="masterEntityFull['type']"
							text
							color="primary"
							class="mr-2"
							:loading="resolving"
							@click="resolveWithDelete"
						/>
						<entity-secure-button
							v-else
							:label="$t('app.label.RESOLVE')"
							:icon-embedded="globalIcons.actions.confirm"
							:permission-type="masterEntityFull['type']"
							text
							color="primary"
							class="mr-5"
							:loading="resolving"
							@click="resolve"
						/>

						<v-switch
							v-model="hideUnchanged"
							:label="$t('app.label.HIDE_UNCHANGED')"
							class="mx-2"
							inset
						/>
						<v-switch v-model="onlyFormFields" label="Only form fields" class="mx-2" inset />
					</v-col>
				</v-row>
				<v-row class="overline">
					<v-col cols="3">{{ $t('app.label.MASTER') }}</v-col>
					<v-col cols="1" style="max-width: 50px"></v-col>
					<v-col cols="3">{{ $t('app.label.RESULTING') }}</v-col>
					<v-col cols="1" style="max-width: 50px"></v-col>
					<v-col cols="3">{{ $t('app.label.BRANCH') }}</v-col>
					<v-col cols="1">
						{{ $t('app.label.ACTIONS') }}
					</v-col>
				</v-row>
				<v-divider class="py-2" />
				<vue-perfect-scrollbar
					class="scroll-area pa-3"
					:settings="scrollSettings"
					:style="`max-height: ${$vuetify.breakpoint.height - 300}px`"
				>
					<validation-observer ref="observer" v-slot="{}">
						<v-row
							v-for="field of computedFormFields"
							:key="field.value"
							:class="field.display ? '' : 'd-none'"
						>
							<v-col class="d-flex align-stretch" cols="3">
								<div
									:class="
										diffKeys.includes(field.value) && !resolvedKeys.includes(field.value)
											? 'red lighten-4'
											: ''
									"
									class="pa-1 d-flex flex-grow-1 align-center"
								>
									<entity-value-render
										:definition="field"
										:entity="masterEntityFull"
										fetch-reference
										render-null-value
										render-full-timestamp
										tag-chip-class="elevation-1"
									/>
								</div>
							</v-col>
							<v-col
								cols="1"
								class="d-flex flex-row justify-center align-center ma-0 pa-0"
								style="max-width: 50px !important"
							>
								<v-btn
									icon
									:disabled="
										!diffKeys.includes(field.value) || computedIgnoredKeys.includes(field.value)
									"
									@click="pickValueFromMaster(field)"
								>
									<v-icon>{{ globalIcons.actions.mergeRight }}</v-icon>
								</v-btn>
							</v-col>
							<v-col cols="3" class="d-flex align-center justify-start">
								<div
									:class="
										diffKeys.includes(field.value) && !resolvedKeys.includes(field.value)
											? 'yellow lighten-5'
											: resolvedKeys.includes(field.value)
											? 'blue lighten-4'
											: ''
									"
									class="pa-1 flex-grow-1"
								>
									<entity-form-field
										:value="getResultingEntityValue(field)"
										:form-field="field"
										filled
										rounded
										dense
										:disabled="
											!field['editableIfActive'] || computedIgnoredKeys.includes(field.value)
										"
										@input="setResultingEntityValue(field, $event)"
									/>
								</div>
							</v-col>
							<v-col
								cols="1"
								class="d-flex flex-row justify-center align-center ma-0 pa-0"
								style="max-width: 50px !important"
							>
								<v-btn
									icon
									:disabled="
										!diffKeys.includes(field.value) || computedIgnoredKeys.includes(field.value)
									"
									@click="pickValueFromBranch(field)"
								>
									<v-icon>{{ globalIcons.actions.mergeLeft }}</v-icon>
								</v-btn>
							</v-col>
							<v-col cols="3" class="d-flex align-stretch">
								<div
									:class="
										diffKeys.includes(field.value) && !resolvedKeys.includes(field.value)
											? 'green lighten-4'
											: ''
									"
									class="pa-1 d-flex flex-grow-1 align-center"
								>
									<entity-value-render
										:definition="field"
										:entity="branchEntityFull"
										fetch-reference
										render-null-value
										render-full-timestamp
										tag-chip-class="elevation-1"
									/>
								</div>
							</v-col>
							<v-col cols="1" class="d-flex align-center justify-start">
								<template v-if="computedIgnoredKeys.includes(field.value)">
									{{ $t('app.label.NON_EDITABLE_CONFLICT_MESSAGE') }}
								</template>
								<template v-else>
									<v-btn
										v-if="diffKeys.includes(field.value) && !resolvedKeys.includes(field.value)"
										icon
										color="red"
										@click="resolveWithoutMerge(field)"
									>
										<v-icon>
											{{ globalIcons.actions.close }}
										</v-icon>
									</v-btn>
									<v-icon v-if="resolvedKeys.includes(field.value)" color="primary">
										{{ globalIcons.actions.confirm }}
									</v-icon>
								</template>
							</v-col>
						</v-row>

						<!--					EXTENDED PARAMS-->

						<v-row>
							<v-col class="overline">{{ $t('app.label.EXTENDED_PARAMS') }}</v-col>
						</v-row>
						<v-divider class="py-2" />
						<v-row>
							<v-col cols="3" class="d-flex align-center justify-start">
								<div
									class="px-1 py-3 flex-grow-1"
									:class="
										diffKeys.includes('extendedParameters') &&
										!resolvedKeys.includes('extendedParameters')
											? 'red lighten-4'
											: ''
									"
								>
									<entity-value-renderer-extended-parameters :entity="masterEntityFull" />
								</div>
							</v-col>
							<v-col
								cols="1"
								class="d-flex flex-row justify-center align-center ma-0 pa-0"
								style="max-width: 50px !important"
							>
								<v-btn
									icon
									:disabled="!diffKeys.includes('extendedParameters')"
									@click="pickValueFromMaster({ value: 'extendedParameters' })"
								>
									<v-icon>{{ globalIcons.actions.mergeRight }}</v-icon>
								</v-btn>
							</v-col>
							<v-col cols="3" class="d-flex align-center justify-start">
								<div
									class="px-1 py-3 flex-grow-1"
									:class="
										diffKeys.includes('extendedParameters') &&
										!resolvedKeys.includes('extendedParameters')
											? 'yellow lighten-5'
											: resolvedKeys.includes('extendedParameters')
											? 'blue lighten-4'
											: ''
									"
								>
									<entity-value-renderer-extended-parameters
										:entity="resultingEntity"
										enable-update
										delegate-update
										@input="handleResultingEntityExtParamsUpdate"
									/>
								</div>
							</v-col>
							<v-col
								cols="1"
								class="d-flex flex-row justify-center align-center ma-0 pa-0"
								style="max-width: 50px !important"
							>
								<v-btn
									icon
									:disabled="!diffKeys.includes('extendedParameters')"
									@click="pickValueFromBranch({ value: 'extendedParameters' })"
								>
									<v-icon>{{ globalIcons.actions.mergeLeft }}</v-icon>
								</v-btn>
							</v-col>
							<v-col cols="3" class="d-flex align-center justify-start">
								<div
									class="px-1 py-3 flex-grow-1"
									:class="
										diffKeys.includes('extendedParameters') &&
										!resolvedKeys.includes('extendedParameters')
											? 'green lighten-4'
											: ''
									"
								>
									<entity-value-renderer-extended-parameters :entity="branchEntityFull" />
								</div>
							</v-col>
							<v-col cols="1" class="d-flex align-center justify-start">
								<v-btn
									v-if="
										diffKeys.includes('extendedParameters') &&
										!resolvedKeys.includes('extendedParameters')
									"
									icon
									color="red"
									@click="resolveWithoutMerge({ value: 'extendedParameters' })"
								>
									<v-icon>
										{{ globalIcons.actions.close }}
									</v-icon>
								</v-btn>
								<v-icon v-if="resolvedKeys.includes('extendedParameters')" color="primary">
									{{ globalIcons.actions.confirm }}
								</v-icon>
							</v-col>
						</v-row>

						<!--					  COMMON PARAMS-->

						<v-row>
							<v-col class="overline">{{ $t('app.label.COMMON_PARAMETERS') }}</v-col>
						</v-row>
						<v-divider class="py-2" />
						<v-row v-for="commonParam of commonParamsHeaders" :key="commonParam.value">
							<v-col cols="3">
								<entity-value-render
									:entity="masterEntityFull"
									:definition="commonParam"
									no-text-truncate
									render-null-value
									render-full-timestamp
								/>
							</v-col>
							<v-col cols="1" style="max-width: 50px !important"></v-col>
							<v-col cols="3">
								{{ commonParam.text }}
							</v-col>
							<v-col cols="1" style="max-width: 50px !important"></v-col>
							<v-col cols="3">
								<entity-value-render
									:entity="branchEntityFull"
									:definition="commonParam"
									no-text-truncate
									render-null-value
									render-full-timestamp
								/>
							</v-col>
							<v-col cols="1"></v-col>
						</v-row>
					</validation-observer>
				</vue-perfect-scrollbar>
			</v-container>
			<v-container v-else fluid>
				<v-row>
					<v-col>
						<v-alert type="error">
							{{ $t('app.error.ERROR_CONTACT_ADMIN') }}
							{{ metaDataError }}
						</v-alert>
					</v-col>
				</v-row>
			</v-container>
		</template>

		<div v-else>{{ $t('app.label.LOADING') }}</div>
	</div>
	<div v-else></div>
</template>

<script>
import { RepositoryFactory } from '@/utils/repository/RepositoryFactory';
import cloneDeep from 'lodash-es/cloneDeep';
import get from 'lodash-es/get';
import set from 'lodash-es/set';
import startCase from 'lodash-es/startCase';
import startsWith from 'lodash-es/startsWith';
import { diff } from 'jsondiffpatch';
import { ConfigurationFactory } from '@/utils/configuration/ConfigurationFactory';
import { EventBus } from '@/plugins/event-bus';
import VuePerfectScrollbar from 'vue-perfect-scrollbar';
import EntityValueRender from '../../../components/commons/EntityValueRender';
import EntityFormField from '@/components/commons/EntityFormField';
import { ValidationObserver } from 'vee-validate';
import EntityValueRendererExtendedParameters from '@/components/commons/EntityValueRendererExtendedParameters';
import { TypeMetaFactory } from '@/utils/TypeMetaFactory';
import { mapGetters } from 'vuex';
import isObject from 'lodash-es/isObject';
import EntitySecureButton from '@/components/commons/security/access-control/EntitySecureButton';

const exceptionKeys = [
	'id',
	'changeRequestId',
	'createdTimestamp',
	'updatedTimestamp',
	'deletedTimestamp',
	'updatedUserId',
	'updatedUser',
	'version',
	'createdUserId',
	'createdUser',
	'isDraft',
	'type',
];

export default {
	name: 'BranchConflictsResolutionComponent',
	components: {
		EntitySecureButton,
		EntityValueRendererExtendedParameters,
		EntityFormField,
		EntityValueRender,
		VuePerfectScrollbar,
		ValidationObserver,
	},
	props: {
		conflict: {
			type: Object,
		},
	},
	data() {
		return {
			masterEntityFull: null,
			branchEntityFull: null,
			diff: null,
			diffKeys: [],
			entityType: null,
			formName: null,
			formFields: [],
			metaDataLoaded: false,
			metaDataError: null,
			scrollSettings: {
				suppressScrollX: true,
			},
			hideUnchanged: false,
			onlyFormFields: true,
			resultingEntity: {},
			resultingEntityPatch: {},
			resolvedKeys: [],
			resolving: false,
			commonParamsHeaders: [
				{
					value: 'id',
					text: 'Id',
					type: 'id',
					display: true,
				},
				{
					value: 'changeRequestId',
					text: 'Change Request',
					type: 'text',
					display: true,
				},
				{
					value: 'createdTimestamp',
					text: 'Created Date',
					type: 'date',
					display: true,
				},
				{
					value: 'updatedTimestamp',
					text: 'Updated Date',
					type: 'date',
					display: true,
				},
				{
					value: 'deletedTimestamp',
					text: 'Deleted Date',
					type: 'date',
					display: true,
				},
				{
					value: 'version',
					text: 'Version',
					type: 'text',
					display: true,
				},
			],
		};
	},
	computed: {
		...mapGetters('versioning', {
			getSelectedChangeRequest: 'getSelectedChangeRequest',
		}),
		computedIgnoredKeys() {
			return this.formFields
				.filter((el) => el['notEditable'])
				.map((el) => {
					return el.value;
				});
		},
		computedFormFields() {
			return this.formFields
				.filter((el) => !exceptionKeys.includes(el.value))
				.filter((el) => !startsWith(el, 'extendedParameters.'))
				.map((el) => {
					let display = true;

					if (this.hideUnchanged) {
						display = this.diffKeys.includes(el.value);
					} else {
						display = true;
					}

					if (this.onlyFormFields && el.notInForm) {
						display = false;
					}

					if (el['notEditable']) {
						el['vee'] = '';
					}

					el['display'] = display;
					return el;
				});
		},
		computedType() {
			return startCase(this.entityType);
		},
		computedRemainingConflicts() {
			return (
				this.diffKeys.filter((el) => {
					return !exceptionKeys.includes(el) && !this.computedIgnoredKeys.includes(el);
				}).length - this.resolvedKeys.length
			);
		},
		computedRemainingAutoResolvableConflicts() {
			return this.diffKeys.filter((el) => {
				return this.computedIgnoredKeys.includes(el);
			}).length;
		},
	},
	watch: {
		branchEntityFull: {
			handler() {
				this.enrichFormConfig();
			},
			deep: false,
		},
		masterEntityFull: {
			handler() {
				this.enrichFormConfig();
			},
			deep: false,
		},
	},
	mounted() {
		this.init();
	},
	methods: {
		init() {
			this.metaDataLoaded = false;
			this.resultingEntity = cloneDeep({});
			this.resultingEntityPatch = cloneDeep({});
			this.resolvedKeys = cloneDeep([]);
			this.entityType = this.conflict['masterEntity']?.['type'];

			if (this.conflict['branchEntity']?.['changeRequestId']) {
				if (this.getSelectedChangeRequest !== this.conflict['branchEntity']['changeRequestId'])
					this.$store.dispatch(
						'versioning/selectChangeRequest',
						this.conflict['branchEntity']['changeRequestId']
					);
			} else {
				EventBus.$emit('global-error', `Change Request absent for entity in Branch`);
			}
			if (this.entityType) {
				this.formName = TypeMetaFactory.getFormConfigName(this.entityType);

				if (this.formName) {
					let form = ConfigurationFactory.get(this.formName, 'ui');
					if (form) {
						this.calculateCells(form);
						this.fetch();
					} else {
						EventBus.$emit(
							'global-error',
							`Form config is not found for entity type ${this.conflict['masterEntity']?.['type']}`
						);
						this.metaDataError = `Form config is not found for entity type ${this.conflict['masterEntity']?.['type']}`;
						this.metaDataLoaded = true;
					}
				} else {
					EventBus.$emit(
						'global-error',
						`Form is not configured for entity type ${this.conflict['masterEntity']?.['type']}`
					);
					this.metaDataError = `Form is not configured for entity type ${this.conflict['masterEntity']?.['type']}`;
					this.metaDataLoaded = true;
				}
			} else {
				EventBus.$emit(
					'global-error',
					`Entity type is not registered ${this.conflict['masterEntity']?.['type']}`
				);
				this.metaDataError = `Entity type is not registered ${this.conflict['masterEntity']?.['type']}`;
				this.metaDataLoaded = true;
			}
		},
		fetch() {
			this.metaDataLoaded = false;
			this.metaDataError = null;
			let repo = TypeMetaFactory.getRepoName(this.entityType);

			if (repo) {
				RepositoryFactory.get(repo)
					.getWithOpts({
						id: this.conflict['masterEntity']['id'],
						master: false,
					})
					.then((response) => {
						this.masterEntityFull = cloneDeep(
							response.data.find(
								(el) =>
									el.version === this.conflict['masterEntity']['version'] &&
									el.changeRequestId === this.conflict['masterEntity']['changeRequestId']
							)
						);
						this.branchEntityFull = cloneDeep(
							response.data.find(
								(el) =>
									el.version === this.conflict['branchEntity']['version'] &&
									el.changeRequestId === this.conflict['branchEntity']['changeRequestId']
							)
						);

						if (this.masterEntityFull && this.branchEntityFull) {
							this.makeDiff(this.masterEntityFull, this.branchEntityFull);
						} else {
							EventBus.$emit('global-error', 'Cannot extract data for diff');
							this.metaDataError = 'Cannot extract data for diff';
						}
						this.metaDataLoaded = true;
					})
					.catch((error) => {
						EventBus.$emit('global-error', error);
						this.metaDataError = error;
						this.metaDataLoaded = true;
					});
			} else {
				EventBus.$emit(
					'global-error',
					`Repository is not configured for entity type ${this.conflict['masterEntity']?.['type']}`
				);
				this.metaDataError = `Repository is not configured for entity type ${this.conflict['masterEntity']?.['type']}`;
				this.metaDataLoaded = true;
			}
		},
		reset() {
			this.makeDiff(this.masterEntityFull, this.branchEntityFull);
			this.resultingEntityPatch = cloneDeep({});
			this.resolvedKeys = cloneDeep([]);
		},
		makeDiff(masterEntity, branchEntity) {
			this.diff = diff(masterEntity, branchEntity);
			this.diffKeys = Object.keys(this.diff);

			this.resultingEntity = cloneDeep(branchEntity);
			for (let key of this.diffKeys) {
				if (!exceptionKeys.includes(key)) {
					set(this.resultingEntity, key, null);
				}
			}
		},
		calculateCells(form) {
			this.formFields = cloneDeep([]);

			for (let row of form.formRows) {
				for (let col of row.formRowCols) {
					for (let field of col.formFields) {
						this.formFields.push(cloneDeep(field));
					}
				}
			}
		},
		getBranchEntityValue(formField) {
			return get(this.branchEntityFull, formField.value);
		},
		getResultingEntityValue(formField) {
			return get(this.resultingEntity, formField.value);
		},
		pickValueFromMaster(formField) {
			let value = get(this.masterEntityFull, formField.value);
			this.setResultingEntityValue(formField, value);
			if (!this.resolvedKeys.includes(formField.value)) this.resolvedKeys.push(formField.value);
		},
		pickValueFromBranch(formField) {
			let value = get(this.branchEntityFull, formField.value);
			this.setResultingEntityValue(formField, value);
			if (!this.resolvedKeys.includes(formField.value)) this.resolvedKeys.push(formField.value);
		},
		setResultingEntityValue(formField, value) {
			set(this.resultingEntity, formField.value, value);
			set(this.resultingEntityPatch, formField.value, value);
		},
		resolveWithoutMerge(formField) {
			this.resolvedKeys.push(formField.value);
		},
		resolve() {
			this.resolving = true;
			if (this.computedRemainingConflicts > 0) {
				EventBus.$emit('global-error', 'All conflicts must be resolve');
				this.resolving = false;
			} else {
				this.$refs.observer.validate().then((valid) => {
					if (valid) {
						let repo = TypeMetaFactory.getRepoName(this.entityType);

						RepositoryFactory.get(repo)
							.updateWithOpts({
								id: this.conflict['masterEntity']['id'],
								payload: this.resultingEntityPatch,
								isRebase: true,
							})
							.then((response) => {
								this.$emit('conflictResolved', response.data);
							})
							.catch((error) => {
								EventBus.$emit('global-error', error);
							})
							.finally(() => {
								this.resolving = false;
							});
					} else {
						EventBus.$emit('global-error', 'Form is not valid');
						this.resolving = false;
					}
				});
			}
		},
		resolveWithDelete() {
			this.resolving = true;
			let repo = TypeMetaFactory.getRepoName(this.entityType);

			RepositoryFactory.get(repo)
				.deleteWithOpts({
					id: this.branchEntityFull.id,
					isRebase: true,
				})
				.then((response) => {
					this.$emit('conflictResolved', response.data);
				})
				.catch((error) => {
					EventBus.$emit('global-error', error);
				})
				.finally(() => {
					this.resolving = false;
				});
		},
		handleResultingEntityExtParamsUpdate(event) {
			if (event['extendedParameters']) {
				set(this.resultingEntity, 'extendedParameters', event['extendedParameters']);
				set(this.resultingEntityPatch, 'extendedParameters', event['extendedParameters']);
			}
		},
		enrichFormConfig() {
			for (const [key, value] of Object.entries(this.branchEntityFull)) {
				if (
					key !== 'extendedParameters' &&
					this.formFields.findIndex((el) => {
						return el.value === key;
					}) === -1
				) {
					let type = isObject(value) ? 'json' : 'text-input';
					this.formFields.push({
						value: key,
						text: startCase(key),
						type: type,
						display: true,
						notInForm: true,
					});
				}
			}
			for (const [key, value] of Object.entries(this.masterEntityFull)) {
				if (
					key !== 'extendedParameters' &&
					this.formFields.findIndex((el) => {
						return el.value === key;
					}) === -1
				) {
					let type = isObject(value) ? 'json' : 'text-input';
					this.formFields.push({
						value: key,
						text: startCase(key),
						type: type,
						display: true,
						notInForm: true,
					});
				}
			}
		},
	},
};
</script>

<style scoped>
.scroll-area {
	width: 100% !important;
}
</style>
