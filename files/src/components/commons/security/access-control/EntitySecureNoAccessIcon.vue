<template>
	<v-icon
		size="15"
		:style="`position: absolute; right: ${right}px; top: ${top}px;`"
		color="amaranth"
	>
		{{ globalIcons.actions.lock }}
	</v-icon>
</template>

<script>
export default {
	name: 'EntitySecureNoAccessIcon',
	props: {
		right: {
			type: Number,
			default: 3,
		},
		top: {
			type: Number,
			default: 3,
		},
	},
};
</script>

<style scoped></style>
