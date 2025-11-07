<template>
	<v-menu
		v-if="relationOverride !== null"
		offset-y
		:nudge-right="32"
		:close-on-content-click="false"
	>
		<template v-slot:activator="{ on }">
			<div class="flex-grow-1 d-flex flex-row align-center justify-space-between" v-on="on">
				<v-chip
					v-if="overrideText"
					small
					color="red darken-1"
					dark
					class="font-weight-bold chip-with-margin d-flex flex-row align-center"
				>
					<v-icon size="15" class="mr-1">{{ globalIcons.label.menu }}</v-icon>
					<span>{{ overrideText }}</span>
				</v-chip>
			</div>
		</template>
		<v-card class="inner-card-shadow pa-2">
			<product-offering-relation-override-property-list-component
				v-if="relationOverride.id"
				:input-entity="relationOverride"
				:card-wrapper="false"
				local-refresh
				class="mt-2"
			/>
		</v-card>
	</v-menu>

	<span v-else class="pigeon--text flex-grow-1">
		<span>
			{{ $t('app.label.ERROR') }}
		</span>
	</span>
</template>

<script>
import ProductOfferingRelationOverridePropertyListComponent from '@/components/product-offering/relation-override/ProductOfferingRelationOverridePropertyListComponent';

export default {
	name: 'ProductOfferingStructureRelationOverridePropsRender',
	components: { ProductOfferingRelationOverridePropertyListComponent },
	props: {
		relationOverride: {
			type: Object,
		},
		overrideText: {
			type: String,
		},
	},
	computed: {},
};
</script>

<style scoped></style>
