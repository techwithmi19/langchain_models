<template>
	<div ref="container" class="d-flex align-center">
		<v-tooltip bottom :max-width="500">
			<template v-slot:activator="{ on }">
				<v-btn
					icon
					small
					:color="color ? color : 'primary'"
					class="mr-2"
					@click.stop="copy"
					v-on="on"
				>
					<v-icon small>{{ globalIcons.actions.copy }}</v-icon>
				</v-btn>
			</template>
			<span>{{ entityId }}</span>
		</v-tooltip>
		<slot name="idField">
			<span v-if="!hideFullId">{{ entityId }}</span>
		</slot>
	</div>
</template>

<script>
export default {
	name: 'EntityIdField',
	props: {
		entityId: {
			type: [String, Number],
		},
		hideFullId: {
			type: Boolean,
		},
		color: {
			type: String,
		},
	},
	methods: {
		copy() {
			this.$copyText(this.entityId, this.$refs.container);
		},
	},
};
</script>

<style scoped></style>
