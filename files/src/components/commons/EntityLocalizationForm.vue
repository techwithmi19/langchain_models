<template>
	<entity-form
		v-if="getLocalizationState"
		details-fields-name="formLocalization"
		:action-override="actionOverride"
		:input-entity="inputEntity"
		:parent-entity-id="parentEntityId"
		actions-no-disable
		:entity-repository-name="computedRepositoryName"
		non-flat-on-view-override
		@entitySaved="$emit('entityLocalizationSaved', $event)"
		@actionDiscardCreateEditEntity="$emit('actionDiscardCreateEditLocalizationEntity')"
		@entity-updated="$emit('entity-localization-updated', $event)"
	>
		<template v-slot:formRowTitleText="{ formRow }">
			<template v-if="formRow.locale === 'PRIMARY'">
				<span class="ml-2 mr-1 text-h6">
					{{ $t(`app.dynamic.sections.${formRow.title}`) + ' - ' }}
				</span>
				<span class="mr-3 text-h6 font-weight-bold">
					{{
						getLocaleConfiguration.localeName
							? getLocaleConfiguration.localeName
							: $t('app.label.NOT_CONFIGURED')
					}}
				</span>
			</template>
			<template v-else-if="formRow.locale === 'SECOND'">
				<span class="ml-2 mr-1 text-h6">
					{{ $t(`app.dynamic.sections.${formRow.title}`) + ' - ' }}
				</span>
				<span class="mr-3 text-h6 font-weight-bold">
					{{
						getLocaleConfiguration.localeName1
							? getLocaleConfiguration.localeName1
							: $t('app.label.NOT_CONFIGURED')
					}}
				</span>
			</template>
			<template v-else-if="formRow.locale === 'THIRD'">
				<span class="ml-2 mr-1 text-h6">
					{{ $t(`app.dynamic.sections.${formRow.title}`) + ' - ' }}
				</span>
				<span class="mr-3 text-h6 font-weight-bold">
					{{
						getLocaleConfiguration.localeName2
							? getLocaleConfiguration.localeName2
							: $t('app.label.NOT_CONFIGURED')
					}}
				</span>
			</template>
		</template>
	</entity-form>
</template>

<script>
import { mapGetters } from 'vuex';
import { TypeMetaFactory } from '@/utils/TypeMetaFactory';
import EntityForm from '@/components/commons/EntityForm';

export default {
	name: 'EntityLocalizationForm',
	components: {
		EntityForm,
	},
	props: {
		inputEntity: {
			type: Object,
			required: true,
		},
		entityRepositoryName: {
			type: String,
			required: true,
		},
		parentEntityId: {
			type: String,
		},
		actionOverride: {
			type: String,
			default: 'view',
		},
	},
	computed: {
		...mapGetters('config', {
			getDefaultConfigurationByName: 'getDefaultConfigurationByName',
			getLocaleConfiguration: 'getLocaleConfiguration',
			getLocalizationState: 'getLocalizationState',
		}),
		...mapGetters('versioning', {
			getChangeRequestById: 'getChangeRequestById',
		}),
		computedRepositoryName() {
			return this.entityRepositoryName
				? this.entityRepositoryName
				: TypeMetaFactory.getRepoName(this.inputEntity.type);
		},
	},
};
</script>

<style scoped></style>
