<template>
	<div v-frag>
		<v-expansion-panels v-if="panelsWrapper" v-model="extensionsPanels" multiple>
			<v-expansion-panel>
				<v-expansion-panel-header>
					{{ $t('app.label.EXTENDED_PARAMS') }}
				</v-expansion-panel-header>
				<v-expansion-panel-content>
					<entity-extensions-management
						v-if="inputEntity"
						:input-entity="inputEntity"
						:entity-repository-name="inputEntityRepoName"
						:card-wrapper="false"
						:parent-id="parentId"
						@extendedParametersUpdated="extendedParametersUpdated"
						@extendedParametersDeleted="extendedParametersDeleted"
						@refresh="refresh"
					/>
				</v-expansion-panel-content>
			</v-expansion-panel>
			<v-expansion-panel v-if="computedIsShowExtendedEntities">
				<v-expansion-panel-header>
					{{ $t('app.tab.EXTENDED_ENTITIES') }}
				</v-expansion-panel-header>
				<v-expansion-panel-content>
					<extended-entity-list
						:reference-id="inputEntity.id"
						:reference-type="referenceType"
						:card-wrapper="false"
					/>
				</v-expansion-panel-content>
			</v-expansion-panel>
		</v-expansion-panels>
		<template v-else>
			<entity-extensions-management
				v-if="inputEntity"
				:input-entity="inputEntity"
				:entity-repository-name="inputEntityRepoName"
				:card-wrapper="computedIsShowExtendedEntities"
				:parent-id="parentId"
				@extendedParametersUpdated="extendedParametersUpdated"
				@extendedParametersDeleted="extendedParametersDeleted"
				@refresh="refresh"
			/>
			<extended-entity-list
				v-if="computedIsShowExtendedEntities"
				class="mt-5 pt-5"
				:reference-id="inputEntity.id"
				:reference-type="referenceType"
				:card-wrapper="true"
			/>
		</template>
	</div>
</template>

<script>
import EntityExtensionsManagement from '@/components/commons/EntityExtensionsManagement';
import ExtendedEntityList from '@/components/extended-entity/entity/ExtendedEntityList';
import { mapGetters } from 'vuex';

export default {
	name: 'EntityExtensionsWrapper',
	components: { EntityExtensionsManagement, ExtendedEntityList },
	props: {
		inputEntity: {
			type: Object,
		},
		inputEntityRepoName: {
			type: String,
		},
		referenceType: {
			type: String,
		},
		parentId: {
			type: String,
		},
		panelsWrapper: {
			type: Boolean,
			default: true,
		},
	},
	data() {
		return {
			extensionsPanels: [0, 1],
		};
	},
	computed: {
		...mapGetters('dictionary', {
			getDictionaryListValues: 'getDictionaryListValues',
		}),
		computedIsShowExtendedEntities() {
			return this.getDictionaryListValues('ExtendedEntityReferenceType', true).some((el) => {
				return el.value === this.referenceType;
			});
		},
	},
	methods: {
		extendedParametersUpdated(event) {
			this.$emit('extendedParametersUpdated', event);
		},
		extendedParametersDeleted(event) {
			this.$emit('extendedParametersDeleted', event);
		},
		refresh(event) {
			this.$emit('refresh', event);
		},
	},
};
</script>

<style scoped></style>
