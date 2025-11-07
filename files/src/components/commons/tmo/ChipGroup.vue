<template>
	<div class="tmo-chips d-inline-flex align-center">
		<v-chip-group
			mandatory
			active-class="_active"
			class="tmo-chip__group"
			:value="selectedId"
			@change="changeEvent(items, $event)"
		>
			<v-chip
				v-for="(item, index) in items"
				:key="item?.id"
				label
				large
				:value="index"
				:class="{ 'tmo-chips__item': true, _modified: item.modified }"
			>
				<v-container fluid class="pa-0">
					<v-row no-gutters class="tmo-chips__heading tmo-typography-13px-medium">
						{{ item.heading }}
					</v-row>

					<div class="tmo-chips__statuses tmo-typography-11px-regular">
						<span v-for="status in item.statuses" :key="status.value" class="tmo-chips__status">
							{{ status.text }}
						</span>
					</div>
				</v-container>
			</v-chip>
		</v-chip-group>

		<entity-secure-button
			x-large
			color="primary"
			icon-size="24"
			:permission-key="permissionKey"
			:icon="globalIcons.actions.add"
			:tab-restriction="tabRestriction"
			:loading="loading"
			:disabled="disableAddButton"
			@click="$emit('addButtonClick', $event)"
		/>
	</div>
</template>

<script>
import EntitySecureButton from '@/components/commons/security/access-control/EntitySecureButton';

export default {
	name: 'TmoChipGroup',
	components: { EntitySecureButton },
	props: {
		items: {
			type: Array,
			default: () => [],
		},
		selectedItemId: {
			type: String,
		},
		disableAddButton: {
			type: Boolean,
			default: false,
		},
		loading: {
			type: Boolean,
		},
		permissionKey: {
			type: String,
		},
		tabRestriction: {
			type: String,
		},
	},
	data() {
		return {
			selectedId: 0,
			prevId: null,
		};
	},
	watch: {
		selectedItemId(id) {
			this.selectedId = this.items.findIndex((item) => item?.id === id);
			this.prevId = id;
		},
	},
	methods: {
		changeEvent(items, event) {
			if (this.prevId !== items[event]?.id) {
				this.prevId = items[event]?.id;
				return items[event] ? this.$emit('change', items[event]?.id, event) : null;
			}
			return null;
		},
	},
};
</script>

<style scoped lang="scss">
@import '~@/assets/styles/common/colors.scss';

.tmo-chips {
	&__item {
		border: 2px solid $periwinkle;

		&._active {
			border-color: $sonic;
		}

		&._modified {
			background-color: $modified-color;
		}
	}

	&__statuses {
		display: inline-flex;
		color: $pigeon;
	}

	&__status {
		& + & {
			margin-left: 8px;
			padding-left: 8px;
			border-left: 1px solid $london-fog;
		}
	}

	.v-chip:before {
		background-color: transparent;
	}

	.v-chip--clickable:active {
		box-shadow: none;
	}

	.v-chip:not(.v-chip--active):not(._modified) {
		background: transparent;
	}
}
</style>
