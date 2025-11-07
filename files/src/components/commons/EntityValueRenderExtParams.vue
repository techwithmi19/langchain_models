<template>
	<div>
		<template v-if="entity['extendedParameters']">
			<template v-if="renderKeyValue">
				<template v-for="item of computedValuesMap">
					<v-row
						:key="item.key"
						class="d-flex flex-row align-center justify-space-between px-0 py-1 ma-0"
					>
						<v-col class="pigeon--text pa-0 ma-0">
							{{ item.key }}
						</v-col>
						<v-col class="py-0 pl-3 pr-0 ma-0">
							<entity-truncated-field :field-text="item.value.toString()" />
						</v-col>
					</v-row>
				</template>
			</template>
			<code v-else>
				{{ entity['extendedParameters'] }}
			</code>
		</template>
		<template v-else>
			{{ $t('app.label.EMPTY_VALUE') }}
		</template>
	</div>
</template>

<script>
import startCase from 'lodash-es/startCase';
import EntityTruncatedField from '@/components/commons/EntityTruncatedField';

export default {
	name: 'EntityValueRenderExtParams',
	components: { EntityTruncatedField },
	props: {
		entity: {
			type: Object,
		},
		enableUpdate: {
			type: Boolean,
		},
		delegateUpdate: {
			type: Boolean,
		},
		renderKeyValue: {
			type: Boolean,
			default: false,
		},
	},
	data() {
		return {
			updateDialog: false,
		};
	},
	computed: {
		computedValuesMap() {
			return Object?.keys(this?.entity?.extendedParameters).map((el) => {
				return {
					key: startCase(el),
					value: this?.entity?.extendedParameters?.[el]?.[0],
				};
			});
		},
	},
};
</script>

<style scoped></style>
