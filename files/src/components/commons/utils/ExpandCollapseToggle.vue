<template>
	<v-card class="d-flex flex-row align-center" elevation="0" @click="$emit('input', !value)">
		<v-icon v-if="!value">{{ globalIcons.joystick.right }}</v-icon>
		<v-icon v-else>{{ globalIcons.joystick.down }}</v-icon>
		<span class="font-weight-bold">
			<slot>{{ label }}</slot>
		</span>
		<slot name="lapelAppend"></slot>
	</v-card>
</template>

<script>
export default {
	name: 'ExpandCollapseToggle',
	props: {
		value: {
			type: Boolean,
		},
		label: {
			type: String,
		},
	},
};
</script>

<style scoped></style>
