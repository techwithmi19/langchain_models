<template>
	<div v-if="['text-input', 'text'].includes(formField.type)" class="flex-grow-1">
		<validation-provider
			v-slot="{ errors }"
			:name="formField.text"
			:vid="formField.value"
			:rules="!disabled ? formField.vee : ''"
			:skip-if-empty="!formField.validateIfEmpty"
		>
			<v-text-field
				:value="value"
				:label="computedFieldName(formField)"
				:readonly="readOnly"
				:disabled="disabled"
				:counter="
					formField.vee && (formField.vee.includes('min:') || formField.vee.includes('max:'))
				"
				:dense="dense"
				:error-messages="errors"
				:outlined="outlined"
				:background-color="backgroundColor"
				:filled="filled"
				:rounded="rounded"
				:prefix="prefix"
				:suffix="suffix"
				:hide-details="formField.hideErrorMessages ?? false"
				v-facade="formField.mask"
				@change="onChange"
				@input="handleChange"
				@focus="$emit('focus', $event)"
				@blur="$emit('blur')"
			>
				<template v-slot:append-outer>
					<slot name="appendOuter"></slot>
				</template>

				<template v-slot:append>
					<slot name="appendInner"></slot>
				</template>
			</v-text-field>
		</validation-provider>
	</div>

	<div
		v-else-if="['localized-text-input', 'localized-text'].includes(formField.type)"
		class="flex-grow-1"
	>
		<validation-provider
			v-slot="{ errors }"
			:name="formField.text"
			:vid="formField.value"
			:rules="!disabled ? formField.vee : ''"
			:skip-if-empty="!formField.validateIfEmpty"
		>
			<v-text-field
				:value="value"
				:label="computedFieldName(formField)"
				:readonly="readOnly"
				:disabled="disabled"
				:counter="
					formField.vee && (formField.vee.includes('min:') || formField.vee.includes('max:'))
				"
				:dense="dense"
				:error-messages="errors"
				:outlined="outlined"
				:background-color="backgroundColor"
				:filled="filled"
				:rounded="rounded"
				:prefix="prefix"
				:suffix="suffix"
				:hide-details="formField.hideErrorMessages ?? false"
				class="localized-input"
				@input="handleChange"
				@focus="$emit('focus', $event)"
				@blur="$emit('blur')"
			>
				<template v-slot:prepend-inner>
					{{ selectedLocale }}
				</template>

				<template v-slot:append-outer>
					<slot name="appendOuter"></slot>
				</template>

				<template v-slot:append>
					<slot name="appendInner"></slot>
				</template>
			</v-text-field>
		</validation-provider>
	</div>

	<div v-else-if="formField.type === 'text-combo'" class="flex-grow-1">
		<validation-provider
			v-slot="{ errors }"
			:name="formField.text"
			:vid="formField.value"
			:rules="!disabled ? formField.vee : ''"
			:skip-if-empty="!formField.validateIfEmpty"
		>
			<v-combobox
				class="entity-form-field__combobox"
				:value="value"
				:label="computedFieldName(formField)"
				multiple
				small-chips
				deletable-chips
				type="text"
				:readonly="readOnly"
				:disabled="disabled"
				:error-messages="errors"
				:dense="dense"
				:outlined="outlined"
				:filled="filled"
				:rounded="rounded"
				:background-color="backgroundColor"
				@change="handleChange($event, true)"
				@focus="$emit('focus', $event)"
				@blur="$emit('blur')"
			>
				<template v-slot:selection="{ attrs, item, parent, selected }">
					<v-hover v-slot="{ hover }">
						<v-chip
							v-bind="attrs"
							:disabled="disableFormFieldItem(formField, item)"
							:input-value="selected"
							label
							small
						>
							<span class="entity-form-field__chip pr-2">
								{{ item }}
							</span>
							<v-icon :disabled="disabled" small @click="parent.selectItem(item)">
								{{ globalIcons.actions.close }}
							</v-icon>
						</v-chip>
					</v-hover>
				</template>
			</v-combobox>
		</validation-provider>
	</div>

	<div v-else-if="formField.type === 'number-combo'" class="flex-grow-1">
		<validation-provider
			v-slot="{ errors }"
			:name="formField.text"
			:vid="formField.value"
			:rules="!disabled ? formField.vee : ''"
			:skip-if-empty="!formField.validateIfEmpty"
		>
			<v-combobox
				:value="value"
				:label="computedFieldName(formField)"
				multiple
				small-chips
				deletable-chips
				type="number"
				:readonly="readOnly"
				:disabled="disabled"
				:error-messages="errors"
				:dense="dense"
				:outlined="outlined"
				:filled="filled"
				:rounded="rounded"
				:background-color="backgroundColor"
				@change="handleChange($event, true)"
				@focus="$emit('focus', $event)"
				@blur="$emit('blur')"
				@keydown="handleKeydown"
			>
				<template v-slot:selection="{ attrs, item, parent, selected }">
					<v-hover v-slot="{ hover }">
						<v-chip v-bind="attrs" :input-value="selected" label small>
							<span class="entity-form-field__chip pr-2">
								{{ item }}
							</span>
							<v-icon small @click="parent.selectItem(item)">
								{{ globalIcons.actions.close }}
							</v-icon>
						</v-chip>
					</v-hover>
				</template>
			</v-combobox>
		</validation-provider>
	</div>

	<div v-else-if="['number-input', 'number'].includes(formField.type)" class="flex-grow-1">
		<validation-provider
			v-slot="{ errors }"
			:name="formField.text"
			:vid="formField.value"
			:rules="!disabled ? formField.vee : ''"
			:skip-if-empty="!formField.validateIfEmpty"
		>
			<v-text-field
				:value="value"
				:label="computedFieldName(formField)"
				:readonly="readOnly"
				:disabled="disabled"
				type="number"
				:dense="dense"
				:error-messages="errors"
				:outlined="outlined"
				:background-color="backgroundColor"
				:filled="filled"
				:rounded="rounded"
				:prefix="prefix"
				:suffix="suffix"
				:hide-details="formField.hideErrorMessages ?? false"
				@input="handleChange"
				@focus="$emit('focus', $event)"
				@blur="$emit('blur')"
				@keydown="handleKeydown"
			/>
		</validation-provider>
	</div>

	<div v-else-if="['money-input', 'money'].includes(formField.type)" class="flex-grow-1">
		<validation-provider
			v-slot="{ errors }"
			:name="formField.text"
			:vid="formField.value"
			:rules="!disabled ? formField.vee : ''"
			:skip-if-empty="!formField.validateIfEmpty"
		>
			<v-text-field
				:value="value"
				:label="computedFieldName(formField)"
				:readonly="readOnly"
				:disabled="disabled"
				type="number"
				:dense="dense"
				:error-messages="errors"
				:outlined="outlined"
				:background-color="backgroundColor"
				:filled="filled"
				:rounded="rounded"
				:prefix="prefix"
				:suffix="suffix"
				:hide-details="formField.hideErrorMessages ?? false"
				@input="handleChange"
				@focus="$emit('focus', $event)"
				@blur="$emit('blur')"
				@keydown="handleKeydown"
			>
				<template v-slot:prepend-inner>
					<v-icon :size="formField.customMoneyIconSize ?? 'default'">mdi-currency-usd</v-icon>
					<v-icon :size="formField.customMoneyIconSize ?? 'default'">mdi-power-on</v-icon>
				</template>
			</v-text-field>
		</validation-provider>
	</div>

	<div v-else-if="['text-description'].includes(formField.type)" class="flex-grow-1">
		<validation-provider
			v-slot="{ errors }"
			:name="formField.text"
			:vid="formField.value"
			:rules="!disabled ? formField.vee : ''"
			:skip-if-empty="!formField.validateIfEmpty"
		>
			<v-textarea
				:value="value"
				:label="computedFieldName(formField)"
				:readonly="readOnly"
				:disabled="disabled"
				counter
				:dense="dense"
				rows="3"
				:error-messages="errors"
				:outlined="outlined"
				:background-color="backgroundColor"
				:filled="filled"
				:rounded="rounded"
				:prefix="prefix"
				:suffix="suffix"
				@change="onChange"
				@input="handleChange"
				@focus="$emit('focus', $event)"
				@blur="$emit('blur')"
			/>
		</validation-provider>
	</div>

	<div v-else-if="['localized-text-description'].includes(formField.type)" class="flex-grow-1">
		<validation-provider
			v-slot="{ errors }"
			:name="formField.text"
			:vid="formField.value"
			:rules="!disabled ? formField.vee : ''"
			:skip-if-empty="!formField.validateIfEmpty"
		>
			<v-textarea
				:value="value"
				:label="computedFieldName(formField)"
				:readonly="readOnly"
				:disabled="disabled"
				counter
				:dense="dense"
				rows="3"
				:error-messages="errors"
				:outlined="outlined"
				:background-color="backgroundColor"
				:filled="filled"
				:rounded="rounded"
				:prefix="prefix"
				:suffix="suffix"
				class="localized-input"
				@input="handleChange"
				@focus="$emit('focus', $event)"
				@blur="$emit('blur')"
			>
				<template v-slot:prepend-inner>
					{{ selectedLocale }}
				</template>
			</v-textarea>
		</validation-provider>
	</div>

	<div v-else-if="['checkbox', 'bool'].includes(formField.type)">
		<validation-provider
			v-slot="{ errors }"
			:name="formField.text"
			:vid="formField.value"
			:rules="!disabled ? formField.vee : ''"
			:skip-if-empty="!formField.validateIfEmpty"
		>
			<v-checkbox
				:input-value="typeof value === 'string' ? value.toLowerCase() === 'true' : value"
				:label="computedFieldName(formField)"
				:readonly="readOnly"
				:disabled="disabled"
				:indeterminate="value === null || value === undefined"
				:dense="dense"
				color="primary"
				:error-messages="errors"
				:hint="
					formField.defaultValue != null && !formField.hideHint
						? `${$t('app.label.DEFAULT_VALUE')}${$t('app.punctuation.COLON')} ${
								formField.defaultValue
						  }`
						: ``
				"
				:persistent-hint="formField.defaultValue != null"
				@change="
					($event) => {
						handleChange($event);
						$emit('blur');
					}
				"
				@focus="$emit('focus', $event)"
			></v-checkbox>
		</validation-provider>
	</div>

	<div v-else-if="formField.type === 'switch-input'">
		<validation-provider
			v-slot="{ errors }"
			:name="formField.text"
			:vid="formField.value"
			:rules="!disabled ? formField.vee : ''"
			:skip-if-empty="!formField.validateIfEmpty"
		>
			<v-switch
				:input-value="value"
				:label="computedFieldName(formField)"
				:readonly="readOnly"
				:disabled="disabled"
				:error-messages="errors"
				:dense="dense"
				:ripple="false"
				:color="color"
				:class="{ disabledSwitch: disabled && !value }"
				inset
				@change="
					($event) => {
						handleChange($event);
						$emit('blur');
					}
				"
				@focus="$emit('focus', $event)"
			></v-switch>
		</validation-provider>
	</div>

	<div v-else-if="['date-input', 'date'].includes(formField.type)" class="flex-grow-1">
		<validation-provider
			v-slot="{ errors }"
			:name="formField.text"
			:vid="formField.value"
			:rules="!disabled ? formField.vee : ''"
			:skip-if-empty="!formField.validateIfEmpty"
		>
			<entity-date-picker
				:value="value"
				:error-messages="errors"
				:label="computedFieldName(formField)"
				:dense="dense"
				:readonly="readOnly"
				:disabled="disabled"
				:outlined="outlined"
				:background-color="backgroundColor"
				:filled="filled"
				:rounded="rounded"
				:allowed-dates="
					formField.validateBillPeriod && existingPricePlan()
						? allowedDates
						: formField?.earlyTerminationValidation
						? earlyTerminationAllowedDates
						: null
				"
				:min-date="minDate"
				:max-date="maxDate"
				@input="handleChange"
				@focus="$emit('focus', $event)"
				@blur="$emit('blur')"
			/>
		</validation-provider>
	</div>

	<div v-else-if="['dateTime-input', 'dateTime'].includes(formField.type)" class="flex-grow-1">
		<validation-provider
			v-slot="{ errors }"
			:name="formField.text"
			:vid="formField.value"
			:rules="!disabled ? formField.vee : ''"
			:skip-if-empty="!formField.validateIfEmpty"
		>
			<entity-date-time-picker
				:value="value"
				:label="computedFieldName(formField)"
				time-picker-format="24hr"
				:error-messages="errors"
				:dense="dense"
				:inactivate="action === 'view'"
				:disabled="disabled"
				:outlined="outlined"
				:filled="filled"
				:rounded="rounded"
				:background-color="backgroundColor"
				:date-picker-props="getMinDate(formField.minDays)"
				:end-date="formField.endDate"
				@input="handleChange"
				@focus="$emit('focus', $event)"
				@blur="$emit('blur')"
			/>
		</validation-provider>
	</div>

	<div v-else-if="['time-input', 'time'].includes(formField.type)" class="flex-grow-1">
		<v-menu
			:ref="formField.value"
			:close-on-content-click="false"
			:nudge-right="40"
			transition="scale-transition"
			offset-y
			min-width="290px"
			:disabled="disabled"
		>
			<template v-slot:activator="{ on }">
				<validation-provider
					v-slot="{ errors }"
					:name="formField.text"
					:vid="formField.value"
					:rules="!disabled ? formField.vee : ''"
					:skip-if-empty="!formField.validateIfEmpty"
				>
					<v-text-field
						:value="value"
						:label="computedFieldName(formField)"
						prepend-icon="mdi-clock-outline"
						readonly
						:dense="dense"
						:error-messages="errors"
						:disabled="disabled"
						:outlined="outlined"
						:background-color="backgroundColor"
						:filled="filled"
						:rounded="rounded"
						v-on="on"
						@input="handleChange"
						@focus="$emit('focus', $event)"
						@blur="$emit('blur')"
					/>
				</validation-provider>
			</template>
			<!--			v-model="entity[formField.value]"-->
			<v-time-picker
				:value="
					formField.extended && entity['extendedParameters']
						? entity['extendedParameters'][formField.value]
							? entity['extendedParameters'][formField.value]['0']
							: null
						: entity[formField.value]
				"
				full-width
				:dense="dense"
				format="24hr"
				use-seconds
				@click:second="$refs[formField.value][0].save(entity[formField.value])"
				@input="handleChange"
				@blur="$emit('blur')"
			/>
		</v-menu>
	</div>

	<div v-else-if="formField.type === 'reference'" class="flex-grow-1">
		<validation-provider
			v-if="formField.type === 'reference'"
			v-slot="{ errors }"
			:name="formField.text"
			:vid="formField.value"
			:rules="!disabled ? formField.vee : ''"
			:skip-if-empty="!formField.validateIfEmpty"
		>
			<entity-form-reference-field
				ref="refField"
				:value="value"
				:label="computedFieldName(formField)"
				:form-field="formField"
				:readonly="readOnly"
				:disabled="disabled"
				:dense="dense"
				:background-color="backgroundColor"
				:outlined="outlined"
				:filled="filled"
				:rounded="rounded"
				:errors="errors"
				:form-action="action"
				:parent-id="
					formField['subResourceParentKey'] ? simpleGetter(formField['subResourceParentKey']) : null
				"
				:tid="tid"
				:lazy="lazyReferences"
				:enable-reference-creation="allowReferenceCreation"
				:reference-query-filter="computedQueryFilter(formField)"
				:wrap-multiple-input="wrapMultipleInput"
				:enable-search-pop-up="formField.enableSearchPopUp"
				@create-reference-entity="$emit('create-reference-entity', $event)"
				@input="handleChange"
				@inputEnriched="$emit('inputEnriched', $event)"
				@focus="$emit('focus', $event)"
				@blur="$emit('blur')"
			/>
		</validation-provider>
	</div>

	<div v-else-if="formField.type === 'storeReference'" class="flex-grow-1">
		<validation-provider
			v-if="formField.type === 'storeReference'"
			v-slot="{ errors }"
			:name="formField.text"
			:vid="formField.value"
			:rules="!disabled ? formField.vee : ''"
			:skip-if-empty="!formField.validateIfEmpty"
		>
			<entity-form-store-reference-field
				:value="value"
				:label="computedFieldName(formField)"
				:form-field="formField"
				:readonly="readOnly"
				:disabled="disabled"
				:dense="dense"
				:background-color="backgroundColor"
				:outlined="outlined"
				:filled="filled"
				:rounded="rounded"
				:errors="errors"
				:form-action="action"
				:parent-id="
					formField['storeReferenceParentKey']
						? simpleGetter(formField['storeReferenceParentKey'])
						: null
				"
				:input-entity="entity"
				:parent-entity-id="parentEntityId"
				:parent-entity-id-key="parentEntityIdKey"
				:tid="tid"
				:enable-reference-creation="allowReferenceCreation"
				:wrap-multiple-input="wrapMultipleInput"
				:enable-search-pop-up="formField.enableSearchPopUp"
				@create-reference-entity="$emit('create-reference-entity', $event)"
				@input="handleChange"
				@inputEnriched="$emit('inputEnriched', $event)"
				@focus="$emit('focus', $event)"
				@blur="$emit('blur')"
			/>
		</validation-provider>
	</div>

	<div v-else-if="formField.type === 'list'" class="flex-grow-1">
		<validation-provider
			v-if="formField.type === 'list'"
			v-slot="{ errors }"
			:name="formField.text"
			:vid="formField.value"
			:rules="!disabled ? formField.vee : ''"
			:skip-if-empty="!formField.validateIfEmpty"
		>
			<entity-list-field
				class="entity-form-field__list"
				:value="value"
				:label="computedFieldName(formField)"
				:items="computedListValues(formField)"
				:dense="dense"
				:multiple="formField.array || formField.multiple"
				:select-all-action="formField.selectAll"
				:readonly="readOnly"
				:disabled="disabled"
				:error-messages="errors"
				:outlined="outlined"
				:background-color="backgroundColor"
				:filled="filled"
				:rounded="rounded"
				:clearable="!formField.notClearable"
				:small-chips="formField.smallChips"
				:hide-details="formField.hideErrorMessages ?? false"
				@input="handleChange"
				@focus="$emit('focus', $event)"
				@blur="$emit('blur')"
			/>
		</validation-provider>
	</div>

	<div v-else-if="formField.type === 'localized-list'" class="flex-grow-1">
		<validation-provider
			v-if="formField.type === 'localized-list'"
			v-slot="{ errors }"
			:name="formField.text"
			:vid="formField.value"
			:rules="!disabled ? formField.vee : ''"
			:skip-if-empty="!formField.validateIfEmpty"
		>
			<entity-localized-list-field
				:value="value"
				:label="computedFieldName(formField)"
				:items="computedListValues(formField)"
				:list-name="formField.listName"
				:dense="dense"
				:multiple="formField.array || formField.multiple"
				:select-all-action="formField.selectAll"
				:readonly="readOnly"
				:disabled="disabled"
				:error-messages="errors"
				:outlined="outlined"
				:background-color="backgroundColor"
				:filled="filled"
				:rounded="rounded"
				:clearable="!formField.notClearable"
				:selected-locale="selectedLocale"
				@input="handleChange"
				@focus="$emit('focus', $event)"
				@blur="$emit('blur')"
			/>
		</validation-provider>
	</div>

	<div v-else-if="formField.type === 'tags'" class="flex-grow-1">
		<validation-provider
			v-slot="{ errors }"
			:name="formField.text"
			:vid="formField.value"
			:rules="!disabled ? formField.vee : ''"
			:skip-if-empty="!formField.validateIfEmpty"
		>
			<v-autocomplete
				:value="value"
				:items="computedTags"
				:label="computedFieldName(formField)"
				:error-messages="errors"
				:outlined="outlined"
				:background-color="backgroundColor"
				:filled="filled"
				:rounded="rounded"
				:readonly="readOnly"
				:disabled="disabled"
				multiple
				item-value="name"
				item-text="name"
				@input="handleChange"
				@focus="$emit('focus', $event)"
				@blur="$emit('blur')"
			>
				<template v-slot:item="{ item }">
					<v-list-item-content>
						<v-list-item-title>{{ item.name }}</v-list-item-title>
						<v-list-item-subtitle>
							{{ item['tagGroupReference'] }}
						</v-list-item-subtitle>
					</v-list-item-content>
				</template>

				<template v-slot:selection="{ item }">
					<v-chip small class="ma-1">{{ item.name }}</v-chip>
				</template>
			</v-autocomplete>
		</validation-provider>
	</div>

	<div v-else-if="formField.type === 'url'" class="flex-grow-1">
		<validation-provider
			v-slot="{ errors }"
			:name="formField.text"
			:vid="formField.value"
			:rules="computedURLRules(formField)"
			:skip-if-empty="!formField.validateIfEmpty"
		>
			<v-text-field
				:value="value"
				:label="computedFieldName(formField)"
				:readonly="readOnly"
				:disabled="disabled"
				:dense="dense"
				:error-messages="errors"
				:outlined="outlined"
				:background-color="backgroundColor"
				:filled="filled"
				:rounded="rounded"
				:prefix="prefix"
				:suffix="suffix"
				append-icon="mdi-link"
				:class="localized ? 'localized-input' : ''"
				@change="onChange"
				@input="handleChange"
				@focus="$emit('focus', $event)"
				@blur="$emit('blur')"
			>
				<template v-if="localized" v-slot:prepend-inner>
					{{ selectedLocale }}
				</template>
			</v-text-field>
		</validation-provider>
	</div>

	<div v-else-if="formField.type === 'radio'" class="flex-grow-1">
		<v-radio-group
			:value="value"
			row
			dense
			hide-details="auto"
			:label="computedFieldName(formField)"
			:disabled="disabled"
			@change="
				($event) => {
					handleChange($event);
					$emit('blur');
				}
			"
		>
			<template v-for="radioValue in formField.values">
				<v-radio
					:key="radioValue.value"
					:label="computedFieldName(radioValue)"
					:value="radioValue.value"
					:disabled="radioValue.disabled"
				/>
			</template>
		</v-radio-group>
	</div>

	<div v-else-if="formField.type === 'toggle'">
		<entity-form-toggle-field
			:value="value"
			:items="formField.values"
			:disabled="disabled"
			:label="computedFieldName(formField)"
			@click="
				($event) => {
					handleChange($event);
					$emit('blur');
				}
			"
		/>
	</div>

	<div v-else-if="formField.type === 'collection'" class="flex-grow-1">
		<entity-form-collection-field
			:value="value"
			:form-field="formField"
			:selected-locale="selectedLocale"
			:action-override="action"
			:reference-query-filters="referenceQueryFilters"
			@change="
				($event) => {
					handleChange($event);
					$emit('blur');
				}
			"
		/>
	</div>

	<div v-else-if="formField.type === 'map'" class="flex-grow-1">
		<entity-form-map-field
			:value="value"
			:form-field="formField"
			:selected-locale="selectedLocale"
			:action-override="action"
			@change="
				($event) => {
					handleChange($event);
					$emit('blur');
				}
			"
		/>
	</div>

	<div v-else-if="formField.type === 'dynamic-reference'" class="flex-grow-1">
		<validation-provider
			v-slot="{ errors }"
			:name="formField.text"
			:vid="formField.value"
			:rules="!disabled ? formField.vee : ''"
			:skip-if-empty="!formField.validateIfEmpty"
		>
			<entity-form-dynamic-reference-field
				:value="value"
				:entity="entity"
				:form-field="formField"
				:selected-locale="selectedLocale"
				:action-override="action"
				:disabled="disabled"
				:errors="errors"
				@change="
					($event) => {
						handleChange($event);
						$emit('blur');
					}
				"
				@set="
					($event) => {
						handleSet($event);
						$emit('blur');
					}
				"
			/>
		</validation-provider>
	</div>

	<div v-else-if="['percent-input'].includes(formField.type)" class="flex-grow-1">
		<validation-provider
			v-slot="{ errors }"
			:name="formField.text"
			:vid="formField.value"
			:rules="!disabled ? formField.vee : ''"
			:skip-if-empty="!formField.validateIfEmpty"
		>
			<v-text-field
				:value="value"
				:label="computedFieldName(formField)"
				:readonly="readOnly"
				:disabled="disabled"
				type="number"
				:dense="dense"
				:error-messages="errors"
				:outlined="outlined"
				:background-color="backgroundColor"
				:filled="filled"
				:rounded="rounded"
				:prefix="prefix"
				:suffix="suffix"
				@input="handleChange"
				@focus="$emit('focus', $event)"
				@blur="$emit('blur')"
				@keydown="handleKeydown"
			>
				<template v-slot:append>
					<v-icon>mdi-power-on</v-icon>
					<v-icon>mdi-percent</v-icon>
				</template>
			</v-text-field>
		</validation-provider>
	</div>

	<div v-else class="flex-grow-1">
		<slot name="unknownType">
			{{ `Unknown Type: ${formField.type} of field ${formField.value} [${formField.text}]` }}
		</slot>
	</div>
</template>

<script>
import { mapGetters } from 'vuex';
import { ValidationProvider } from 'vee-validate';
import { FormConfigurationFilterParser } from '@/utils/FormConfigurationFilterParser';
import Formatters from '@/utils/Formatters';
import EntityListField from '@/components/commons/EntityListField';
import EntityFormStoreReferenceField from '@/components/commons/EntityFormStoreReferenceField';
import EntityFormReferenceField from '@/components/commons/EntityFormReferenceField';
import EntityDateTimePicker from './EntityDateTimePicker';
import EntityDatePicker from './EntityDatePicker';
import { PRICE_PLAN_TYPE } from '@/utils/mixins/enums/price/pricePlansEnum';
import get from 'lodash-es/get';
import EntityFormToggleField from '@/components/commons/EntityFormToggleField';
import EntityFormCollectionField from '@/components/commons/EntityFormCollectionField';
import EntityFormMapField from '@/components/commons/EntityFormMapField';
import EntityLocalizedListField from '@/components/commons/EntityLocalizedListField';
import EntityFormDynamicReferenceField from '@/components/commons/EntityFormDynamicReferenceField';

export default {
	name: 'EntityFormField',
	components: {
		EntityFormDynamicReferenceField,
		EntityLocalizedListField,
		EntityFormMapField,
		EntityFormCollectionField,
		EntityFormToggleField,
		EntityFormReferenceField,
		EntityFormStoreReferenceField,
		EntityListField,
		EntityDatePicker,
		EntityDateTimePicker,
		ValidationProvider,
	},
	props: {
		formField: {
			type: Object,
		},
		// eslint-disable-next-line vue/require-prop-types
		value: {},
		entity: {
			type: [Object, Array],
		},
		parentEntityId: {
			type: String,
		},
		parentEntityIdKey: {
			type: String,
		},
		disabled: {
			type: Boolean,
			default: false,
		},
		readOnly: {
			type: Boolean,
			default: false,
		},
		outlined: {
			type: Boolean,
			default: false,
		},
		backgroundColor: {
			type: String,
		},
		color: {
			type: String,
		},
		filled: {
			type: Boolean,
			default: false,
		},
		rounded: {
			type: Boolean,
			default: false,
		},
		dense: {
			type: Boolean,
			default: false,
		},
		prefix: {
			type: String,
		},
		suffix: {
			type: String,
		},
		tid: {
			type: String,
		},
		lazyReferences: {
			type: Boolean,
			default: false,
		},
		action: {
			type: String,
		},
		allowReferenceCreation: {
			type: Boolean,
			default: false,
		},
		selectedLocale: {
			type: String,
		},
		referenceQueryFilters: {
			type: Object,
		},
		localized: {
			type: Boolean,
		},
		wrapMultipleInput: {
			type: Boolean,
			default: false,
		},
		dynamicDisabledFormFieldItem: {
			type: Object,
		},
		minDate: {
			type: String,
		},
		maxDate: {
			type: String,
		},
		isMidCycleRerates: {
			type: Boolean,
			default: false,
		},
	},
	data() {
		return {
			nextBillCycle: null,
			prevBillCycle: null,
		};
	},
	computed: {
		...mapGetters('config', {
			getDefaultConfigurationValueByName: 'getDefaultConfigurationValueByName',
			getLocaleConfiguration: 'getLocaleConfiguration',
			getLocaleConfigurationArray: 'getLocaleConfigurationArray',
			getPrimaryLocale: 'getPrimaryLocale',
		}),
		...mapGetters('dictionary', {
			getDictionaryListValues: 'getDictionaryListValues',
			getDictionaryListValueText: 'getDictionaryListValueText',
		}),
		...mapGetters('catalog', {
			getStoreReferenceValues: 'getStoreReferenceValues',
		}),
		...mapGetters('changeRequest', ['getPartnerBilling', 'isPricePlan', 'getIsIotcc']),
		...mapGetters('pricing', ['isModifyPricePlan']),
		...mapGetters('pricePlans', ['getPricePlanSelectedItem']),
		computedTags() {
			return this.getStoreReferenceValues('Tag');
		},
	},
	methods: {
		existingPricePlan() {
			return this.isPricePlan ? this.isModifyPricePlan : true;
		},
		earlyTerminationAllowedDates(val) {
			const mpgData = this.getPricePlanSelectedItem(PRICE_PLAN_TYPE.MPG_TERMS);
			const calendarDayUnixValue = this.$moment(val).unix();
			const validFrom = this.$moment(mpgData?.validFrom).unix();
			const mpgEndTerm = this.$moment(mpgData?.endDate).unix();

			return calendarDayUnixValue > validFrom && calendarDayUnixValue <= mpgEndTerm;
		},
		allowedDates(val, billingInfo = this.getPartnerBilling) {
			const calendarDayUnixValue = this.$moment(val).unix();
			const nowTimeUnixValue = this.$moment();
			const threeYearsAheadUnixValue = this.$moment().add(3, 'years').unix();

			if (!billingInfo) {
				return true;
			}

			const [currentYear, currentMonth] = val.split('-');
			const billPeriodCloseDate = billingInfo.billPeriodCloseDate;
			const billCycleRunDate = billingInfo.billCycleRunDate;

			let nextAllowedDate = this.$moment(
				currentYear + '-' + currentMonth + '-' + this.convertIntToDate(billPeriodCloseDate)
			).add(1, 'days');
			if (this.formField?.validateBillPeriodEndDate) {
				nextAllowedDate = this.$moment(
					currentYear + '-' + currentMonth + '-' + this.convertIntToDate(billPeriodCloseDate)
				);
			}

			// User shouldn't be allowed to select billPeriodCloseDate above the 28th
			// So if, by any chance, we receive above the 28th, it should allow only
			// the 1st of the next month
			if (billPeriodCloseDate >= 28) {
				nextAllowedDate = this.$moment(currentYear + '-' + currentMonth + '-01');
			}

			if (this.getIsIotcc && this.formField.validateDecommission) {
				nextAllowedDate = this.$moment(
					currentYear + '-' + currentMonth + '-' + this.convertIntToDate('26')
				);
			}

			if (this.formField.validateBillCycleRunDate && this.getIsIotcc) {
				nextAllowedDate = this.$moment(
					currentYear + '-' + currentMonth + '-' + this.convertIntToDate(billCycleRunDate)
				);
			}

			if (this.isMidCycleRerates) {
				if (!this.nextBillCycle) {
					if (
						nextAllowedDate.format(Formatters.DATE_FORMAT) >=
						nowTimeUnixValue.format(Formatters.DATE_FORMAT)
					) {
						this.nextBillCycle = nextAllowedDate;
						this.prevBillCycle = this.$moment(nextAllowedDate).add(-1, 'M');
					} else {
						this.prevBillCycle = nextAllowedDate;
						this.nextBillCycle = this.$moment(nextAllowedDate).add(1, 'M');
					}
				}
				return (
					((calendarDayUnixValue >= this.prevBillCycle.unix() &&
						calendarDayUnixValue <= this.nextBillCycle.unix()) ||
						(calendarDayUnixValue > nowTimeUnixValue.unix() &&
							calendarDayUnixValue === nextAllowedDate.unix())) &&
					calendarDayUnixValue < threeYearsAheadUnixValue
				);
			}
			this.nextBillCycle = nextAllowedDate;
			return (
				calendarDayUnixValue > nowTimeUnixValue.unix() &&
				calendarDayUnixValue === nextAllowedDate.unix() &&
				calendarDayUnixValue < threeYearsAheadUnixValue
			);
		},
		convertIntToDate(date) {
			if (date < 10) return '0' + date;
			return date;
		},
		simpleGetter(fieldValue) {
			return get(this.entity, fieldValue);
		},
		computedQueryFilter(field) {
			return this.referenceQueryFilters?.[field.value];
		},
		computedFieldName(field) {
			if (field.vee) {
				if (field.vee.includes('required') || field.vee.includes('oneOfValidation')) {
					return `${this.$t(`app.dynamic.fields.${field.text}`)}*`;
				} else {
					return this.$t(`app.dynamic.fields.${field.text}`);
				}
			} else {
				return this.$t(`app.dynamic.fields.${field.text}`);
			}
		},
		computedListValues(formField) {
			let result;
			if (this.action === 'create') {
				result = this.getDictionaryListValues(formField.listName, true);
			} else {
				result = this.getDictionaryListValues(formField.listName);
			}
			if (formField.filterListTag) {
				result = result?.filter((el) => el.tags && el.tags.includes(formField.filterListTag));
			}
			return FormConfigurationFilterParser.parseAndCompute(formField.filterExpression, result);
		},
		handleChange(event, emitBlur = false) {
			this.$emit('input', event);
			this.$emit('change', event);

			if (emitBlur) this.$emit('blur');
		},
		onChange(event) {
			// if we have a string with spaces, like '   ' or '   some value', we need to trim value on blur
			this.$emit('input', event.trim());
			this.$emit('change', event.trim());
		},
		handleSet(event) {
			this.$emit('set', event);
		},
		computedURLRules(formField) {
			if (!this.disabled) {
				return formField.vee ? `${formField.vee}|url` : 'url';
			} else {
				return '';
			}
		},
		getMinDate(minDays) {
			if (minDays) {
				return {
					min: this.$moment().subtract(minDays, 'days').format(Formatters.DATE_FORMAT),
				};
			}
			return {
				min: '1970-01-01',
			};
		},
		disableFormFieldItem(formField, item) {
			const dynamicDisabledConfigItemValue = get(
				this.dynamicDisabledFormFieldItem,
				formField.value
			);

			if (dynamicDisabledConfigItemValue !== null && dynamicDisabledConfigItemValue !== undefined) {
				return dynamicDisabledConfigItemValue(item);
			}
			return false;
		},
		handleKeydown(event) {
			if (this.formField.notAllowedDecimal && event.key === '.') event.preventDefault();
			if (this.formField.noMultipleZero && event.key === '0' && this.value === 0) {
				event.preventDefault();
			}
			if (['-', '+', 'e', 'E'].includes(event.key)) event.preventDefault();
		},
	},
};
</script>

<style lang="scss">
.entity-form-field {
	&__combobox,
	&__list {
		& .v-chip {
			border-radius: 3px !important;
			margin: 2px 4px !important;
		}
	}

	&__chip {
		overflow: hidden;
		white-space: nowrap;
		text-overflow: ellipsis;
		max-width: 230px;
	}
}

.active-toggle-chip.v-chip--active::before {
	background-color: transparent !important;
	opacity: 1;
}

.active-toggle-chip.v-chip--active {
	background-color: white !important;
	border-radius: 5px !important;
	/*border: 1px solid #d5dce3 !important;*/
	box-shadow: 0px 1px 1px rgba(4, 10, 21, 0.04), 0px 3px 14px rgba(4, 12, 29, 0.09),
		0px 0px 1px rgba(7, 13, 26, 0.27);
	color: rgba(0, 0, 0, 0.87);
}

>>> .v-chip-group .v-slide-group__content {
	padding: 0px !important;
}

.disabledSwitch.v-input--is-disabled {
	opacity: 1 !important;
}

.disabledSwitch .v-input--switch__track {
	background: #bdbdbd;
}

.disabledSwitch .v-input--switch__thumb {
	background: #bdbdbd;
}
</style>
