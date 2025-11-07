<template>
	<v-container fluid>
		<v-row>
			<v-col>
				<v-alert type="error">
					{{
						`Application cannot be initialized due to lack of network access to backend server. Error message: ${getInitializationError.message}`
					}}
				</v-alert>
			</v-col>
		</v-row>
	</v-container>
</template>

<script>
import { mapGetters } from 'vuex';

export default {
	name: 'StoreInitialisationError',
	computed: {
		...mapGetters('applicationState', {
			getInitializationError: 'getInitializationError',
		}),
	},
};
</script>

<style scoped></style>
