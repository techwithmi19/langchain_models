<template>
	<v-card v-if="marketingEnrichmentComponentSpec" class="pa-3 elevation-1">
		<slot name="prependTop"></slot>

		<template
			v-if="
				marketingEnrichmentComponentSpec['groupAttrUse'] &&
				marketingEnrichmentComponentSpec['groupAttrUse'].length > 0
			"
		>
			<marketing-enrichment-wrapper-new-attribute-set
				:enrichment-component-spec="marketingEnrichmentComponentSpec"
				:selected-locale="selectedLocale"
				group
				:input-attribute-set="
					enrichment[marketingEnrichmentComponentSpec.id]
						? enrichment[marketingEnrichmentComponentSpec.id].attributes
						: null
				"
				:disabled="disabled"
				:action-override="actionOverride"
				@input="$emit('setGroupAttributeValue', $event)"
			/>
		</template>
		<template
			v-if="
				marketingEnrichmentComponentSpec['attrUse'] &&
				marketingEnrichmentComponentSpec['attrUse'].length > 0
			"
		>
			<template v-if="computedComponents.length > 0">
				<div
					v-for="[idx, component] of computedComponents.entries()"
					:key="`_component__${idx}_${renderingKey}`"
				>
					<div class="d-flex flex-row align-center justify-space-between">
						<div class="py-2 body-1 pigeon--text font-weight-medium">
							{{ component.name }}
						</div>
						<div>
							<v-btn icon :disabled="disabled" class="mr-1" @click="removeComponent(idx)">
								<v-icon>{{ globalIcons.actions.delete }}</v-icon>
							</v-btn>
						</div>
					</div>
					<marketing-enrichment-wrapper-new-attribute-set
						:enrichment-component-spec="marketingEnrichmentComponentSpec"
						:selected-locale="selectedLocale"
						:input-attribute-set="component.attributes"
						:disabled="disabled"
						:action-override="actionOverride"
						@input="
							$emit('setComponentAttributeValue', {
								event: $event,
								index: idx,
							})
						"
					/>
				</div>
			</template>

			<div :key="`__appendBottom_${renderingKey}`">
				<slot
					name="appendBottom"
					:numberOfComponents="computedComponentsLength"
					:maxComponents="computedMaxComponents"
				></slot>
			</div>
		</template>
	</v-card>
</template>

<script>
import MarketingEnrichmentWrapperNewAttributeSet from '@/components/marketing-catalog/MarketingEnrichmentWrapperNewAttributeSet';
import { v4 as uuidv4 } from 'uuid';

export default {
	name: 'MarketingEnrichmentWrapperNewComponent',
	components: {
		MarketingEnrichmentWrapperNewAttributeSet,
	},
	props: {
		disabled: {
			type: Boolean,
		},
		selectedLocale: {
			type: String,
		},
		enrichment: {
			type: Object,
		},
		marketingEnrichmentComponentSpec: {
			type: Object,
		},
		actionOverride: {
			type: String,
		},
	},
	data() {
		return {
			renderingKey: '1234',
		};
	},
	computed: {
		computedComponents() {
			if (this.renderingKey) {
				let temp = 0;
			}
			return this.enrichment?.[this.marketingEnrichmentComponentSpec.id]?.components
				? this.enrichment[this.marketingEnrichmentComponentSpec.id].components
				: [];
		},
		computedComponentsLength() {
			if (this.renderingKey) {
				let temp = 0;
			}
			return this.enrichment?.[this.marketingEnrichmentComponentSpec.id]?.components?.length;
		},
		computedMaxComponents() {
			return this.marketingEnrichmentComponentSpec?.['maxCount'];
		},
	},
	methods: {
		removeComponent(idx) {
			this.$emit('removeComponent', {
				index: idx,
			});
			this.$nextTick(() => {
				this.renderingKey = uuidv4();
			});
		},
	},
};
</script>

<style scoped></style>
