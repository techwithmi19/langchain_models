<template>
	<v-expansion-panels v-model="openPanels" multiple>
		<v-expansion-panel>
			<v-expansion-panel-header>
				{{ $t('app.label.DETAILS') }}
			</v-expansion-panel-header>
			<v-expansion-panel-content>
				<entity-form
					details-fields-name="formExtendedEntity"
					:action-override="action"
					entity-repository-name="repoExtendedEntity"
					:input-entity="inputEntity"
					permission-type="ExtendedEntity"
					:default-values="defaultValues"
					@entityCreated="$emit('entityCreated')"
					@entitySaved="handleSave"
					@actionDiscardCreateEditEntity="handleDiscard"
					@actionEditEntity="handleChangeAction"
					@resetChanges="handleResetChanges"
				>
					<template
						v-slot:custom.type="{
							simpleSetter,
							simpleGetter,
							label,
							errors,
							fieldBlur,
							disabled,
							readonly,
						}"
					>
						<entity-list-field
							:value="simpleGetter('type')"
							:items="computedSpecs"
							:label="label"
							:error-messages="errors"
							:disabled="disabled"
							:readonly="readonly"
							filled
							rounded
							@change="handleSelectType($event, simpleSetter)"
							@blur="fieldBlur"
						/>
					</template>

					<template v-slot:custom.view.type="{ entityToView }">
						{{ entityToView.type }}
					</template>

					<template v-slot:custom.extendedParameters="{ simpleSetter, fieldBlur }">
						<div v-if="selectedType" class="pl-6">
							<div class="py-3 d-flex flex-row align-center">
								<span class="mr-3 body-1 black--text">{{ $t('app.label.PROPERTIES') }}</span>
								<v-divider />
							</div>
							<div v-if="selectedTypeForm" style="margin-right: -15px">
								<entity-form
									:key="renderingKey"
									:details-fields-override="selectedTypeForm"
									:action-override="action"
									:input-entity="inputEntityForExtParamsForm"
									disable-controls
									@entity-updated="handleTypeFieldsUpdate($event, simpleSetter, fieldBlur)"
								></entity-form>
							</div>
							<div v-else class="text-center">
								{{ $t('app.label.NO_PROPERTIES') }}
							</div>
						</div>
						<div v-else>
							<v-alert type="info" border="left" colored-border class="inner-card-shadow">
								{{ $t('app.label.SELECT_EXTENDED_ENTITY_TYPE') }}
							</v-alert>
						</div>
					</template>

					<template v-slot:custom.view.row.extended="{}">
						<v-row>
							<v-col>
								<div v-if="selectedTypeForm">
									<entity-form
										:key="renderingKey"
										:details-fields-override="selectedTypeForm"
										:input-entity="inputEntityForExtParamsForm"
										disable-controls
										@entity-updated="handleTypeFieldsUpdate($event, simpleSetter, fieldBlur)"
									></entity-form>
								</div>
							</v-col>
						</v-row>
					</template>
				</entity-form>
			</v-expansion-panel-content>
		</v-expansion-panel>

		<v-expansion-panel v-if="jsonTypeForm && computedRemoteForm">
			<v-expansion-panel-header>
				{{ $t('app.label.EXTENDED_ENTITY_RAW_DATA') }}
			</v-expansion-panel-header>
			<v-expansion-panel-content>
				<div v-if="jsonTypeForm">
					<v-row
						v-for="[idx, field] of jsonTypeForm.formRows[0].formRowCols[0].formFields.entries()"
						:key="`__ext_ent_form_field_${field.value}_${idx}`"
						class="ma-0 pa-0"
						align="center"
					>
						<v-col cols="4" class="px-0 py-0 mr-2 overflow-hidden">
							<v-row class="text-value-row" align="center">
								<v-col class="text-col blue-grey--text text--darken-1 body-2">
									{{ field.text }}
								</v-col>
								<v-col class="value-col">
									<div
										v-for="val of inputEntityForExtParamsForm[field.value]"
										:key="`__${field.value}__${val}`"
									>
										<entity-value-render
											:definition="{ value: `${field.value}`, type: field.type, isExtended: true }"
											:entity="inputEntityForExtParamsForm"
											class="mb-0"
										/>
									</div>
								</v-col>
							</v-row>
						</v-col>
					</v-row>
				</div>
			</v-expansion-panel-content>
		</v-expansion-panel>
	</v-expansion-panels>
</template>

<script>
import EntityForm from '@/components/commons/EntityForm';
import { mapGetters } from 'vuex';
import EntityListField from '@/components/commons/EntityListField';
import cloneDeep from 'lodash-es/cloneDeep';
import { v4 as uuidv4 } from 'uuid';
import EntityValueRender from '@/components/commons/EntityValueRender';
import startCase from 'lodash-es/startCase';
import { TypeMetaFactory } from '@/utils/TypeMetaFactory';
import { ConfigurationFactory } from '@/utils/configuration/ConfigurationFactory';

export default {
	name: 'ExtendedEntityForm',
	components: {
		EntityValueRender,
		EntityListField,
		EntityForm,
	},
	props: {
		actionOverride: {
			type: String,
			default: 'create',
		},
		inputEntity: {
			type: Object,
		},
		defaultValues: {
			type: Object,
		},
	},
	data() {
		return {
			selectedType: null,
			selectedTypeDetails: null,
			selectedTypeForm: null,
			jsonTypeForm: null,
			renderingKey: '1234',
			action: 'create',
			inputEntityForExtParamsForm: null,
			openPanels: [0, 1], // [0] to hide JSON config
		};
	},
	computed: {
		...mapGetters('catalog', {
			getExtendedEntitySpecs: 'getExtendedEntitySpecs',
		}),
		computedSpecs() {
			return this.getExtendedEntitySpecs.map((el) => {
				return {
					value: el.name,
					text: el.name,
					disabled: false,
					isEnabled: true,
				};
			});
		},
		computedRemoteForm() {
			return ConfigurationFactory.get(this.computedRemoteFormName, 'ui');
		},
		computedRemoteFormName() {
			return TypeMetaFactory.getFormConfigName(this.selectedType);
		},
	},
	created() {
		this.action = this.actionOverride;
	},
	mounted() {
		if ((this.actionOverride === 'edit' || this.actionOverride === 'view') && this.inputEntity) {
			this.inputEntityForExtParamsForm =
				this?.inputEntity && this.inputEntity?.extendedParameters
					? cloneDeep(this.inputEntity.extendedParameters)
					: {};
			this.handleSelectType(this.inputEntity?.['type']);
		}
	},
	methods: {
		handleSelectType(event, simpleSetter) {
			this.selectedType = null;
			this.selectedTypeDetails = null;
			this.selectedTypeForm = null;
			this.jsonTypeForm = null;

			if (this.actionOverride === 'create' && simpleSetter) {
				simpleSetter('type', event);
			}

			this.selectedType = event;
			if (this.selectedType) {
				this.selectedTypeDetails = this.getExtendedEntitySpecs.find(
					(el) => el.name === this.selectedType
				);

				if (this.computedRemoteForm) {
					this.selectedTypeForm = cloneDeep(this.computedRemoteForm);
					this.renderingKey = uuidv4();
				}

				if (this.action === 'view' || !this.computedRemoteForm) {
					if (this.selectedTypeDetails?.properties) {
						let tempForm = {
							formRows: [{ formRowCols: [{ formFields: [] }] }],
						};

						for (let prop of this.selectedTypeDetails?.properties) {
							tempForm.formRows[0].formRowCols[0].formFields.push({
								value: `${prop.name}`,
								type: prop.dataType,
								text: prop.displayName,
								isExtended: true,
							});
						}
						if (!this.computedRemoteForm) this.selectedTypeForm = cloneDeep(tempForm);
						this.jsonTypeForm = cloneDeep(tempForm);
						this.renderingKey = uuidv4();
					}
				}
			} else {
				this.selectedTypeDetails = null;
				this.selectedTypeForm = null;
				this.jsonTypeForm = null;
			}
		},
		handleTypeFieldsUpdate(event, simpleSetter, fieldBlur) {
			simpleSetter('extendedParameters', event);
			fieldBlur();
		},
		handleChangeAction() {
			this.action = 'edit';
		},
		handleDiscard() {
			this.$emit('discard');
			this.action = 'view';
		},
		handleResetChanges(event) {
			this.inputEntityForExtParamsForm = cloneDeep(event.extendedParameters);
		},
		handleSave(event) {
			this.$emit('entitySaved');
			this.inputEntityForExtParamsForm = cloneDeep(event.extendedParameters);
		},
	},
};
</script>

<style scoped>
.text-value-row {
	min-height: 28px;
	padding: 3px 0;
	margin: 0;
}

.value-col {
	width: 60%;
	min-width: 60%;
	max-width: 60%;
	padding: 0 5px;
	margin: 0;
}

.text-col {
	width: 40%;
	min-width: 40%;
	max-width: 40%;
	padding: 0 5px 0;
	margin: 0;
}
</style>
