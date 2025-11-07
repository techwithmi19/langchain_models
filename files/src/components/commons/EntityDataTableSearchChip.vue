<template>
	<div>
		<v-chip label :color="active ? 'primary' : 'white'" @click="$emit('click')" v-on="actionOn">
			<v-icon size="16" :color="active ? 'white' : 'pigeon'">{{ icon }}</v-icon>
		</v-chip>
	</div>
</template>

<script>
export default {
	name: 'EntityDataTableSearchChip',
	props: {
		icon: {
			type: String,
		},
		active: {
			type: Boolean,
			default: false,
		},
		// eslint-disable-next-line vue/require-prop-types
		actionOn: {},
	},
};
</script>

<style scoped>
>>> .v-chip {
	width: 28px !important;
	height: 28px !important;
	margin-right: 5px !important;
	padding: 0 !important;
}

>>> .v-chip__content {
	display: flex !important;
	align-content: center !important;
	justify-content: center !important;
}
</style>
