<template>
	<div class="d-flex align-center justify-center ma-10">
		<div class="d-flex flex-column align-center text-center blue-grey--text text--darken-2">
			<div class="text-h4 my-4">{{ $t('app.error.404_SHORT') }}</div>
			<div class="text-h6">
				{{ $t('app.error.404', { fetchMode: getFetchMode }) }}
			</div>
			<div class="text-h6 text-center">
				{{
					$t('app.error.ORIGINAL', {
						errorMessage: errorMessage,
					})
				}}
			</div>
			<div class="my-3">
				<v-btn color="primary" @click="$router.go(-2)"> {{ $t('app.label.GO_BACK') }} </v-btn>
			</div>
		</div>
	</div>
</template>

<script>
import { mapGetters } from 'vuex';

export default {
	name: 'EntityIsNotFound',
	props: {
		errorCode: {
			type: String,
			required: false,
		},
		errorMessage: {
			type: String,
			required: false,
		},
	},
	computed: {
		...mapGetters('catalog', {
			getFetchMode: 'getFetchMode',
			getFetchModeId: 'getFetchModeId',
		}),
	},
};
</script>

<style scoped></style>
