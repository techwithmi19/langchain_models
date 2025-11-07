<template>
	<v-banner
		class="entity-banner"
		:class="bannerClass"
		:color="bannerColor"
		:max-width="bannerWidth"
	>
		<v-icon class="mr-2" :color="iconColor"> {{ icon }} </v-icon>
		<slot name="bannerText" :text="bannerText">
			<span class="entity-banner tmo-typography-13px-regular">{{ bannerText }}</span>
			<div
				v-if="linkText?.length"
				@click="handleClick"
				class="text-clickable ml-8 tmo-typography-13px-regular font-weight-medium primary--text"
			>
				{{ linkText }}
			</div>
		</slot>
	</v-banner>
</template>

<script>
export default {
	name: 'EntityBanner',
	props: {
		bannerColor: {
			type: String,
			default: '#E1F0FE',
		},
		iconColor: {
			type: String,
			default: '#0068FF',
		},
		linkText: {
			type: String,
		},
		bannerText: {
			type: String,
		},
		bannerClass: {
			type: String,
			default: 'col-8 py-2',
		},
		bannerWidth: {
			type: String,
			default: '66.333333%',
		},
		icon: {
			type: String,
			default: 'mdi-information-outline',
		},
	},
	methods: {
		handleClick() {
			this.$emit('handleClick');
		},
	},
};
</script>

<style lang="scss">
.entity-banner {
	border-radius: 6px !important;

	.v-banner__wrapper {
		padding: 0 !important;
		border-bottom: none !important;
	}
}
</style>
