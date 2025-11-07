<template>
	<div>
		<template v-if="duplicateCheckPerformed">
			<div class="d-flex align-center pb-1">
				<span class="overline mr-1">{{ $t('app.label.DUPLICATES') }}</span>
				<v-divider />
			</div>
			<template v-if="duplicates.length > 0">
				<div v-for="duplicate of duplicates" :key="duplicate.id">
					<entity-router-link
						:entity="duplicate"
						card
						card-class="elevation-1 pa-2 mb-2 d-flex align-center"
					>
						<template v-slot:card="{ entity }">
							<entity-id-field :entity-id="entity.id" hide-full-id />
							<span>{{ entity.name ? entity.name : $t('app.label.NO_NAME') }}</span>
						</template>
					</entity-router-link>
				</div>
			</template>
			<template v-else>
				{{ $t('app.label.NO_DUPLICATES') }}
			</template>
		</template>
		<template v-else>
			{{ $t('app.label.DUPLICATE_CHECK_IS_NOT_PERFORMED') }}
		</template>
	</div>
</template>

<script>
import EntityRouterLink from '@/components/commons/EntityRouterLink';
import EntityIdField from '@/components/commons/EntityIdField';

export default {
	name: 'EntityDuplicatesRender',
	components: { EntityIdField, EntityRouterLink },
	props: {
		duplicates: {
			type: Array,
		},
		duplicateCheckPerformed: {
			type: Boolean,
		},
	},
};
</script>

<style scoped></style>
