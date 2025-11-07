<template>
	<span v-if="field">{{ field | moment('MM/DD/YYYY') }}</span>
	<span v-else-if="fieldNumeric">{{ fieldNumeric | moment('MM/DD/YYYY') }}</span>
	<span v-else></span>
</template>

<script>
export default {
	name: 'EntityDateField',
	props: {
		field: {
			type: String,
		},
		fieldNumeric: {
			type: Number,
		},
	},
};
</script>

<style scoped></style>
