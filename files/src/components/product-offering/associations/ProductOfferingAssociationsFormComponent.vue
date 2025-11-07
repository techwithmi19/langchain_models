<template>
	<entity-form
		details-fields-name="formSubAssociation"
		:action-override="actionOverride"
		:default-values="computedDefaultValues"
		:input-entity="inputEntity"
		permission-type="Association"
		@entityCreationDelegate="createEntity"
	>
		<template
			v-slot:custom.associationDirection="{
				entity,
				label,
				errors,
				dense,
				outlined,
				filled,
				rounded,
				fieldLengthOverride,
				backgroundColor,
				formField,
				simpleGetter,
				simpleSetter,
				fieldBlur,
			}"
		>
			<entity-list-field
				:value="simpleGetter(formField.value)"
				:items="getStaticHiddenDictionaryValue('Direction', true)"
				:label="label"
				:error-messages="errors"
				:dense="dense"
				:outlined="outlined"
				:filled="filled"
				:rounded="rounded"
				:background-color="backgroundColor"
				:field-length-override="fieldLengthOverride"
				@input="simpleSetter(formField.value, $event)"
				@blur="fieldBlur($event)"
			/>
		</template>
	</entity-form>
</template>
<script>
import { mapGetters } from 'vuex';
import { RepositoryFactory } from '@/utils/repository/RepositoryFactory';
import EntityForm from '@/components/commons/EntityForm';
import EntityListField from '@/components/commons/EntityListField';
import { EventBus } from '@/plugins/event-bus';

export default {
	name: 'ProductOfferingAssociationsFormComponent',
	components: { EntityForm, EntityListField },
	props: {
		parentEntity: {
			type: Object,
			required: true,
		},
		inputEntity: {
			type: Object,
		},
		actionOverride: {
			type: String,
			required: true,
		},
		type: {
			type: String,
			required: true,
		},
	},
	data: () => ({
		entity: null,
	}),
	computed: {
		...mapGetters('dictionary', {
			getStaticHiddenDictionaryValue: 'getStaticHiddenDictionaryValue',
		}),
		computedDefaultValues() {
			return { parentAssociationReferenceType: this.type };
		},
	},
	watch: {
		inputEntity: {
			handler() {
				this.initEditViewMode();
			},
		},
	},
	mounted() {
		this.initEditViewMode();
	},
	methods: {
		initEditViewMode() {
			this.entity = {
				name: this.inputEntity.name,
				displayName: this.inputEntity.displayName,
				associationTypeId: this.inputEntity.associationTypeId,
				description: this.inputEntity.description,
			};
			if (this.inputEntity.fromId === this.parentEntity.id) {
				this.entity.associationDirection = 'from';
				this.entity.associationReferenceType = 'to';
				this.entity.typeId = this.inputEntity.toId;
			} else if (this.inputEntity.toId === this.parentEntity.id) {
				this.entity.associationDirection = 'to';
				this.entity.associationReferenceType = 'from';
				this.entity.typeId = this.inputEntity.fromId;
			}
		},
		createEntity(entity) {
			let result = {
				name: entity.name,
				displayName: entity.displayName,
				associationTypeId: entity.associationTypeId,
				description: entity.description,
			};
			let parentField = null;
			let referenceField = null;
			if (entity.associationDirection === 'from') {
				parentField = 'from';
				referenceField = 'to';
			} else if (entity.associationDirection === 'to') {
				parentField = 'to';
				referenceField = 'from';
			}

			result[`${parentField}Type`] = this.type;
			result[`${parentField}Id`] = this.parentEntity.id;
			result[`${referenceField}Type`] = entity.associationReferenceType;
			result[`${referenceField}Id`] = entity.typeId;

			RepositoryFactory.get('repoAssociation')
				.create(result)
				.then((result) => {
					this.$emit('entityCreated', result);
				})
				.catch((error) => {
					EventBus.$emit('global-error', error);
				});
		},
	},
};
</script>
