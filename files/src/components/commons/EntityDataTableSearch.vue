<template>
	<div class="d-flex flex-row align-center justify-end flex-grow-1 data-table-search">
		<v-text-field
			v-if="!disableSearch"
			:value="search"
			:label="$t('app.label.SEARCH')"
			:placeholder="$t('app.label.SEARCH')"
			clearable
			hide-details
			filled
			rounded
			single-line
			dense
			:prepend-inner-icon="globalIcons.actions.search"
			class="list-search-text-field"
			:class="hasSlots ? '' : 'data-table-search-text-field-no-slots'"
			@input="onInput($event)"
			@searchInput="search = $event"
		/>
		<div
			v-if="hasSlots"
			class="d-flex flex-row align-center search-append"
			:class="disableSearch ? 'search-append-search-disabled' : ''"
		>
			<slot name="search-chips"> </slot>
		</div>
	</div>
</template>

<script>
export default {
	name: 'EntityDataTableSearch',
	props: {
		enableInlineEdit: {
			type: Boolean,
			default: false,
		},
		enableBulkEdit: {
			type: Boolean,
			default: false,
		},
		disableSearch: {
			type: Boolean,
		},
		delay: {
			type: Number,
			default: 0,
		},
	},
	data() {
		return {
			search: null,
			timerId: null,
		};
	},
	computed: {
		hasSlots() {
			return !!this.$slots?.['search-chips'];
		},
	},
	beforeDestroy() {
		window.clearTimeout(this.timerId);
	},
	methods: {
		onInput(event) {
			window.clearTimeout(this.timerId);
			this.timerId = window.setTimeout(() => {
				this.$emit('input', event);
			}, this.delay);
		},
	},
};
</script>

<style scoped>
.list-search-text-field {
	padding-right: 0 !important;
}

>>> .v-input__control {
	border-radius: 6px 0 0 6px !important;
}

>>> .v-input__control > .v-input__slot {
	padding-right: 0 !important;
}

>>> .search-append {
	padding: 6px 0 6px 6px !important;
	margin: 0 !important;
	height: 40px !important;
	background-color: #f2f3f5 !important;
	border-radius: 0 6px 6px 0 !important;
}

>>> .search-append-search-disabled {
	border-radius: 6px !important;
}

.data-table-search {
	max-width: 600px !important;
}

>>> .data-table-search-text-field-no-slots > .v-input__control {
	border-radius: 6px !important;
}
</style>
