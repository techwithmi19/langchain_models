<template>
	<span v-if="fieldText" class="custom-text-style">
		<v-tooltip v-if="maxLengthOverride" bottom :disabled="!isOverflow || hideTooltip">
			<template v-slot:activator="{ on }">
				<span
					v-on="on"
					:class="{ 'description-truncate': true, 'draft-value': isDraftValue }"
					:ref="id"
				>
					{{ computedTruncatedText }}
				</span>
			</template>
			<div v-if="isOverflow && !hideTooltip" class="text-wrap tooltip-div">
				{{ wrappedText() }}
			</div>
		</v-tooltip>
		<!-- <div v-else-if="fieldText.length < computedGlobalMaxLength || !isOverLimit">
			{{ fieldText }}
		</div> -->
		<v-tooltip v-else bottom :disabled="!isOverflow || hideTooltip">
			<template v-slot:activator="{ on }">
				<span
					v-on="on"
					:class="{ 'text-truncate': !isTextTruncate, 'multiline-truncate': isMultiline }"
					:ref="id"
				>
					{{ fieldText }}
				</span>
			</template>
			<div v-if="isOverflow && !hideTooltip" class="text-wrap tooltip-div">
				{{ fieldText }}
			</div>
		</v-tooltip>
	</span>
</template>

<script>
import { mapState } from 'vuex';
import truncate from 'lodash-es/truncate';

export default {
	name: 'EntityTruncatedField',
	props: {
		fieldText: {
			type: [String, Number, Boolean],
			required: false,
		},
		hideTooltip: {
			type: Boolean,
		},
		hideCopy: {
			type: Boolean,
		},
		maxLengthOverride: {
			type: Number,
		},
		id: {
			type: [String, Number],
		},
		isTextTruncate: {
			type: Boolean,
			default: false,
		},
		isMultiline: {
			type: Boolean,
			default: false,
		},
		isDraftValue: {
			type: Boolean,
			default: false,
		},
	},
	data() {
		return {
			scrollWidth: 0,
			offsetWidth: 0,
			scrollHeight: 0,
			offsetHeight: 0,
			interval: undefined,
		};
	},
	mounted() {
		this.$nextTick().then(() => {
			this.setupWatchers();
		});
	},
	destroyed() {
		clearInterval(this.interval);
	},
	computed: {
		limit() {
			return this.maxLengthOverride && this.maxLengthOverride > 0
				? this.maxLengthOverride
				: this.textMaxLength;
		},
		isOverLimit() {
			return this.fieldText?.length > this.limit;
		},
		computedTruncatedText() {
			return truncate(this.fieldText, {
				length: this.limit,
			});
		},
		computedGlobalMaxLength() {
			return this.maxLengthOverride ? this.maxLengthOverride : 20;
		},
		isOverflow() {
			return this.isMultiline
				? this.scrollHeight > this.offsetHeight
				: this.scrollWidth > this.offsetWidth;
		},
		...mapState('applicationState', {
			textMaxLength: 'textMaxLength',
		}),
	},
	methods: {
		wrappedText() {
			return this.fieldText.replace(/([^\n]{1,70})/g, '$1');
		},
		copy() {
			this.$copyText(this.fieldText);
		},
		setupWatchers() {
			this.interval = setInterval(() => {
				if (this.$refs[this.id]) {
					this.scrollWidth = this.$refs[this.id].scrollWidth;
					this.offsetWidth = this.$refs[this.id].offsetWidth;
					this.scrollHeight = this.$refs[this.id].scrollHeight;
					this.offsetHeight = this.$refs[this.id].offsetHeight;
				}
			}, 50);
		},
	},
};
</script>

<style scoped lang="scss">
.custom-text-style {
	line-height: 18px !important;
	word-wrap: break-word !important;

	span {
		display: block;
		word-break: break-word;
	}

	.description-truncate {
		white-space: pre-line;
	}
}

.multiline-truncate {
	overflow: hidden !important;
	text-overflow: ellipsis !important;
	display: -webkit-box !important;
	-webkit-line-clamp: 3;
	-webkit-box-orient: vertical;
}

.draft-value {
	color: #546e7a;
}
</style>
