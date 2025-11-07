<template>
	<v-expansion-panels v-model="panels" multiple>
		<v-expansion-panel>
			<v-expansion-panel-header>
				{{ $t('app.label.PRODUCTION_TEST') }}
			</v-expansion-panel-header>
			<v-expansion-panel-content>
				<entity-form
					details-fields-name="formEntityTest"
					entity-repository-name="repoEntityTest"
					:action-override="actionOverride"
					:input-entity="entityTest"
					:default-values="computedDefaultValues"
					entity-id-key="entityId"
					permission-type="EntityTest"
					actions-no-disable
					@entityCreated="entityCreated"
					@entitySaved="entitySaved"
				>
					<template
						v-slot:custom.entityId="{
							label,
							disabled,
							readonly,
							errors,
							dense,
							outlined,
							filled,
							rounded,
							backgroundColor,
							setter,
							fieldBlur,
							simpleGetter,
							formField,
						}"
					>
						<entity-reference-field-autocomplete
							:value="simpleGetter('entityId')"
							:items="computedItems"
							:label="label"
							:disabled="disabled"
							:readonly="readonly"
							:error-messages="errors"
							:dense="dense"
							:outlined="outlined"
							:filled="filled"
							:rounded="rounded"
							:background-color="backgroundColor"
							@input="setter(formField, $event)"
							@blur="fieldBlur"
						/>
					</template>
				</entity-form>
			</v-expansion-panel-content>
		</v-expansion-panel>
	</v-expansion-panels>
</template>
<script>
import { EventBus } from '@/plugins/event-bus';
import { RepositoryFactory } from '@/utils/repository/RepositoryFactory';

import EntityForm from '@/components/commons/EntityForm';
import EntityReferenceFieldAutocomplete from '@/components/commons/EntityReferenceFieldAutocomplete';

export default {
	name: 'ProductOfferingEntityTestView',
	components: {
		EntityForm,
		EntityReferenceFieldAutocomplete,
	},
	props: {
		productOffering: {
			type: Object,
			required: true,
		},
	},
	data: () => ({
		panels: [0],
		entityTest: null,
		actionOverride: 'create',
	}),
	computed: {
		computedItems() {
			return [this.productOffering];
		},
		computedDefaultValues() {
			return {
				entityId: this.productOffering.id,
				entityType: 'ProductOffering',
			};
		},
	},
	mounted() {
		this.fetchEntity();
	},
	methods: {
		fetchEntity() {
			RepositoryFactory.get('repoEntityTest')
				.getByEntityId(this.productOffering.id)
				.then((response) => {
					this.entityTest = response.data[0];
					if (this.entityTest) {
						this.actionOverride = 'view';
					} else {
						this.actionOverride = 'create';
					}
				})
				.catch((error) => {
					EventBus.$emit('global-error', error);
				});
		},
		entityCreated() {
			this.fetchEntity();
		},
		entitySaved() {
			this.fetchEntity();
		},
	},
};
</script>

<style scoped></style>
