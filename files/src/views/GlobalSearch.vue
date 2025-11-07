<template>
	<global-search-component :input-search="search" />
</template>

<script>
import GlobalSearchComponent from '@/components/GlobalSearchComponent';
export default {
	name: 'GlobalSearch',
	components: { GlobalSearchComponent },
	props: {
		search: {
			type: String,
		},
	},
};
</script>

<style scoped></style>
