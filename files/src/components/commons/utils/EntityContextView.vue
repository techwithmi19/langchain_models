<template>
	<div>
		<div class="body-2 pigeon--text">
			{{ $t(`app.dynamic.types.full.${context.type}`) }}
		</div>

		<div class="d-flex flex-row align-center py-2">
			<entity-truncated-field :field-text="context.name" :max-length-override="25" />
			<entity-id-field :entity-id="context.id" :hide-full-id="true" />
		</div>

		<div class="body-2">
			<div class="py-1">
				<div>
					{{ $t('app.label.CREATED') }}
				</div>
				<entity-timestamp-field :field="context['createdTimestamp']" />
			</div>
			<div class="py-1">
				<div>
					{{
						$t('app.label.CREATED_BY_USER', {
							name: context['createdUser'] ? context['createdUser'] : $t('app.label.EMPTY_VALUE'),
						})
					}}
				</div>
				<entity-id-field
					v-if="context['createdUserId']"
					:entity-id="context['createdUserId']"
					:hide-full-id="true"
				/>
			</div>
			<div class="py-1">
				<div>
					{{ $t('app.label.UPDATED') }}
				</div>
				<entity-timestamp-field :field="context['updatedTimestamp']" />
			</div>
			<div class="py-1">
				<div>
					{{
						$t('app.label.UPDATED_BY_USER', {
							name: context['updatedUser'] ? context['updatedUser'] : $t('app.label.EMPTY_VALUE'),
						})
					}}
				</div>

				<entity-id-field
					v-if="context['updatedUserId']"
					:entity-id="context['updatedUserId']"
					:hide-full-id="true"
				/>
			</div>
		</div>
	</div>
</template>

<script>
import EntityTimestampField from '@/components/commons/EntityTimestampField';
import EntityIdField from '@/components/commons/EntityIdField';
import EntityTruncatedField from '@/components/commons/EntityTruncatedField';

export default {
	name: 'EntityContextView',
	components: {
		EntityTimestampField,
		EntityIdField,
		EntityTruncatedField,
	},
	props: {
		context: {
			type: Object,
		},
	},
	data() {
		return {};
	},
	computed: {},
	created() {},
	methods: {},
};
</script>

<style scoped></style>
