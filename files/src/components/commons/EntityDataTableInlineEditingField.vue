<template>
	<validation-observer v-if="tempEntity && field" ref="observer" v-slot="{ valid }">
		<v-tooltip bottom :disabled="computedEntityManageable.isManageable">
			<template v-slot:activator="{ on }">
				<div style="padding-right: 20px" class="py-1" v-on="on">
					<template v-if="field.type === 'number'">
						<validation-provider
							v-slot="{ errors }"
							:rules="field.vee ? field.vee : ''"
							:name="field.text"
							:vid="field.value"
						>
							<v-text-field
								:value="value"
								filled
								rounded
								dense
								full-width
								single-line
								hide-details
								type="number"
								style="max-width: 150px; min-width: 55px"
								:background-color="!valid ? 'background-color: red lighten-3' : ''"
								:disabled="!computedEntityManageable.isManageable"
								:error-messages="errors"
								@input="changeInlineEditingField(tempEntity, field, $event)"
							>
								<template v-slot:append-outer>
									<tooltip-button-wrapper
										:message="errors[0] ? errors[0] : $t('app.tooltip.table.CLICK_TO_SAVE')"
										position="right"
										:value="!valid"
									>
										<v-btn
											icon
											:disabled="!computedEntityManageable.isManageable || !valueChanged || !valid"
											name="table-inline-edit-confirm"
											aria-label="table-inline-edit-confirm"
											style="position: absolute; top: 5px"
											@click="flushItemInlineEditChanges(tempEntity, field)"
										>
											<v-icon>{{ globalIcons.actions.confirm }}</v-icon>
										</v-btn>
									</tooltip-button-wrapper>
								</template>
							</v-text-field>
						</validation-provider>
					</template>

					<template v-else>{{ $t('app.label.NOT_SUPPORTED') }}</template>
				</div>
			</template>
			<span v-if="!computedEntityManageable.isManageable">
				{{ computedEntityManageable.message }}
			</span>
		</v-tooltip>
	</validation-observer>
</template>

<script>
import { ManageableEntityChecker } from '@/utils/ManageableEntityChecker';
import { mapGetters } from 'vuex';
import { ValidationObserver, ValidationProvider } from 'vee-validate';
import set from 'lodash-es/set';
import cloneDeep from 'lodash-es/cloneDeep';
import get from 'lodash-es/get';
import TooltipButtonWrapper from '@/components/commons/utils/TooltipButtonWrapper';

export default {
	name: 'EntityDataTableInlineEditingField',
	components: {
		TooltipButtonWrapper,
		ValidationProvider,
		ValidationObserver,
	},
	props: {
		entity: {
			type: Object,
		},
		field: {
			type: Object,
		},
		disabled: {
			type: Boolean,
		},
	},
	data() {
		return {
			tempEntity: null,
		};
	},
	computed: {
		computedEntityManageable() {
			let result;
			result = ManageableEntityChecker.checkEntityManageable(this.entity, 'update');

			let permission = this.$can('update', this.getPermissionType(this.entity.type));
			if (permission === false) {
				result = {
					isManageable: false,
					message: this.$t('app.error.NO_UPDATE_PERMISSIONS'),
				};
			}

			return result;
		},
		value() {
			return get(this.tempEntity, this.field.value);
		},
		valueChanged() {
			let oldValue = get(this.entity, this.field.value);
			let newValue = get(this.tempEntity, this.field.value);
			return oldValue !== newValue;
		},
		...mapGetters('applicationState', {
			getPermissionType: 'getPermissionType',
		}),
	},
	mounted() {
		let currentValue = get(this.entity, this.field.value);
		this.tempEntity = {};
		set(
			this.tempEntity,
			this.field.value,
			currentValue !== null && currentValue !== undefined ? currentValue : null
		);
	},
	methods: {
		changeInlineEditingField(entity, field, value) {
			if (field.type === 'number') {
				set(this.tempEntity, field.value, Number(value));
			} else {
				set(this.tempEntity, field.value, value);
			}

			this.tempEntity = cloneDeep(this.tempEntity);
		},
		flushItemInlineEditChanges() {
			let payload = {
				entity: cloneDeep(this.entity),
				field: this.field,
				patch: this.tempEntity,
			};

			if (this.field.inlineEditParentKey) {
				payload['parentId'] = get(this.entity, this.field.inlineEditParentKey);
			}

			this.$emit('flushItemInlineEditChanges', payload);
		},
	},
};
</script>

<style scoped></style>
