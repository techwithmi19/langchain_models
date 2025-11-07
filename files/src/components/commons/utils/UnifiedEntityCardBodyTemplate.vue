<template>
	<v-row>
		<v-col cols="3">
			<slot name="title"> </slot>
		</v-col>
		<v-col cols="8">
			<v-row v-if="enableAnchor">
				<v-col cols="12">
					<slot name="anchor"> </slot>
				</v-col>
			</v-row>
			<v-row>
				<v-col xl="6" lg="6" md="12" sm="12" cols="12">
					<slot name="attributes"> </slot>
				</v-col>
				<v-col xl="6" lg="6" md="12" sm="12" cols="12">
					<slot name="additionalAttributes"> </slot>
				</v-col>
			</v-row>
			<v-row v-if="enableAdditionalDetails">
				<v-col cols="12">
					<slot name="additionalDetails"> </slot>
				</v-col>
			</v-row>
		</v-col>
		<v-col cols="1">
			<slot name="actions"> </slot>
		</v-col>
	</v-row>
</template>

<script>
export default {
	name: 'UnifiedEntityCardBodyTemplate',
	props: {
		enableAnchor: {
			type: Boolean,
		},
		enableAdditionalDetails: {
			type: Boolean,
		},
	},
};
</script>

<style scoped></style>
