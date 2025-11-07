<template>
	<div>
		<v-card
			v-for="char of computedCharacteristics"
			:key="char.id"
			class="d-flex flex-row align-center justify-space-between mb-1"
			elevation="0"
		>
			<entity-value-render
				:entity="char"
				:definition="{
					value: 'id',
					type: 'reference',
					referenceRepositoryName: 'repoProductOfferingCharacteristic',
					referenceType: 'ProductOfferingCharacteristic',
				}"
			>
				<template v-slot:appendBottom>
					<div v-if="char['value'] && char['rawValue']">
						{{ ` ${char['value'][0]} [${char['rawValue'][0]}] ` }}
					</div>
					<div v-else>{{ $t('app.label.EMPTY_VALUE') }}</div>
				</template>
			</entity-value-render>
		</v-card>
	</div>
</template>

<script>
import EntityValueRender from '@/components/commons/EntityValueRender';

export default {
	name: 'QuoteItemCharacteristicsRender',
	components: { EntityValueRender },
	props: {
		entity: {
			type: Object,
		},
	},
	computed: {
		computedCharacteristics() {
			return this.entity?.product?.characteristic;
		},
	},
};
</script>

<style scoped></style>
