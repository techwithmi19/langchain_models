<template>
	<div>
		<div class="d-flex flex-row align-center my-2">
			<span class="mr-2">{{ $t(`app.dynamic.fields.${formField.text}`) }}</span>
			<v-divider />
		</div>
		<div v-if="Object.keys(map).length === 0" class="text-center py-2">
			{{ $t('app.label.NO_DATA') }}
		</div>
		<v-row v-for="k of Object.keys(map)" :key="`key_${formField.value}_${k}`" class="pa-0 ma-0">
			<v-col cols="5" class="pl-0 pr-4 pb-0 pt-4 ma-0">
				<div class="font-weight-medium pigeon--text text-right">{{ k }}</div>
			</v-col>
			<v-col cols="6" class="pa-0 ma-0">
				<entity-form-field
					:value="map[k]"
					:form-field="formField.mapFields[1]"
					filled
					rounded
					dense
					:wrap-multiple-input="wrapMultipleInput"
				/>
			</v-col>
			<v-col cols="1" class="px-0 pb-0 pt-2 ma-0">
				<v-btn icon @click="removeItem(k)">
					<v-icon size="20">{{ globalIcons.actions.delete }}</v-icon>
				</v-btn>
			</v-col>
		</v-row>
		<v-row v-if="displayNewItem" class="d-flex flex-row align-center pa-0 ma-0">
			<v-col cols="5" class="pa-0 ma-0 d-flex flex-row align-center">
				<entity-form-field
					v-model="newItemKey"
					filled
					rounded
					dense
					class="mr-2"
					:form-field="formField.mapFields[0]"
					:wrap-multiple-input="wrapMultipleInput"
				/>
				<template
					v-if="formField.mapFields[0].info || formField.mapFields[0]['tooltipMessageCode']"
				>
					<entity-form-field-hint
						:form-field="formField.mapFields[0]"
						:style="
							formField.mapFields[0].type === 'checkbox'
								? 'padding-top: 0px !important; padding-right: 5px !important'
								: 'padding-bottom: 25px !important; padding-right: 5px !important'
						"
					/>
				</template>
			</v-col>
			<v-col cols="6" class="pa-0 ma-0 d-flex flex-row align-center">
				<entity-form-field
					v-model="newItemValue"
					:form-field="formField.mapFields[1]"
					filled
					rounded
					dense
					:wrap-multiple-input="wrapMultipleInput"
				/>
				<template
					v-if="formField.mapFields[1].info || formField.mapFields[1]['tooltipMessageCode']"
				>
					<entity-form-field-hint
						:form-field="formField.mapFields[1]"
						:style="
							formField.mapFields[1].type === 'checkbox'
								? 'padding-top: 0px !important; padding-right: 5px !important'
								: 'padding-bottom: 25px !important; padding-right: 5px !important'
						"
					/>
				</template>
			</v-col>
		</v-row>

		<div v-if="displayNewItem" class="my-2">
			<v-btn color="primary" class="mr-2" @click="confirmNewItem">
				{{ $t('app.label.CONFIRM') }}
			</v-btn>
			<secondary-button @click="cancelNewItem">
				{{ $t('app.label.CANCEL_ACTION') }}
			</secondary-button>
		</div>
		<div v-else class="my-2">
			<v-btn color="primary" @click="addNewItem">
				{{ $t('app.label.ADD') }}
			</v-btn>
		</div>
		<v-divider />
	</div>
</template>

<script>
import cloneDeep from 'lodash-es/cloneDeep';
import SecondaryButton from '@/components/commons/utils/SecondaryButton';
import EntityFormFieldHint from '@/components/commons/EntityFormFieldHint';

export default {
	name: 'EntityFormMapField',
	components: {
		EntityFormFieldHint,
		SecondaryButton,
		EntityFormField: () => import('@/components/commons/EntityFormField'),
	},
	props: {
		// eslint-disable-next-line vue/require-prop-types
		value: {},
		formField: {
			type: Object,
		},
		selectedLocale: {
			type: String,
		},
		actionOverride: {
			type: String,
		},
		wrapMultipleInput: {
			type: Boolean,
			default: false,
		},
	},
	data() {
		return {
			map: {},
			displayNewItem: false,
			newItemKey: null,
			newItemValue: null,
		};
	},
	created() {
		if (this.actionOverride !== 'create' && this.value) {
			this.map = cloneDeep(this.value);
		} else {
			this.map = {};
		}
	},
	methods: {
		addNewItem() {
			this.displayNewItem = true;
		},
		confirmNewItem() {
			this.map[this.newItemKey] = cloneDeep(this.newItemValue);
			this.newItemKey = null;
			this.newItemValue = null;
			this.$emit('change', this.map);
			this.displayNewItem = false;
		},
		cancelNewItem() {
			this.newItemKey = null;
			this.newItemValue = null;
			this.$emit('change', this.map);
			this.displayNewItem = false;
		},
		removeItem(key) {
			delete this.map[key];
			this.map = cloneDeep(this.map);
			this.$emit('change', this.map);
		},
	},
};
</script>

<style scoped></style>
