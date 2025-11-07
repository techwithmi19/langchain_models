<template>
	<v-tooltip
		:disabled="((!disabled && allowed && !iconTooltipText) || hideTooltip) && !getUiDebugMode"
		:bottom="position === 'bottom'"
		:top="position === 'top'"
		:left="position === 'left'"
		:right="position === 'right'"
	>
		<template v-slot:activator="{ on }">
			<div v-on="on">
				<slot
					name="button"
					:allowed="allowed"
					:loading="loading"
					:disabled="disabled"
					:disabledMessage="disabledMessage"
					:notAllowedMessage="notAllowedMessage"
				>
					<v-list-item
						v-if="listItem"
						:disabled="disabled || !allowed"
						:name="name"
						:aria-label="name"
						@click="click"
					>
						<v-icon v-if="icon !== undefined" :small="iconSmall" class="pr-2" :disabled="disabled">
							{{ icon }}
						</v-icon>
						<v-list-item-content>
							{{ label }}
						</v-list-item-content>
					</v-list-item>
					<v-icon
						v-else-if="iconOnly"
						:disabled="disabled || !allowed"
						:color="color ? color : ''"
						:small="small || iconSmall"
						:x-small="xSmall"
						:size="iconSize"
						:name="name"
						:aria-label="name"
						:class="contentClass"
						@click.stop="click"
					>
						{{ icon }}
					</v-icon>
					<v-btn
						v-else
						:disabled="disabled || !allowed || getValidUser"
						:icon="icon !== undefined"
						:color="color ? color : ''"
						:small="small"
						:x-small="xSmall"
						:x-large="xLarge"
						:text="text"
						:name="name"
						:aria-label="name"
						:loading="loading"
						:class="contentClass"
						@click.stop="click"
					>
						<v-icon v-if="icon !== undefined" :color="color" :small="iconSmall" :size="iconSize">
							{{ icon }}
						</v-icon>
						<v-icon
							v-else-if="iconEmbedded !== undefined"
							:left="iconPosition === 'left'"
							:right="iconPosition === 'right'"
							:small="iconSmall"
							:size="iconSize"
						>
							{{ iconEmbedded }}
						</v-icon>
						<slot name="progress"></slot>
						<span>
							<slot name="buttonLabel">
								<template v-if="label !== undefined">
									{{ label }}
								</template>
							</slot>
						</span>
					</v-btn>
				</slot>
			</div>
		</template>
		<template v-if="!allowed">
			{{ notAllowedMessage ? notAllowedMessage : $t('app.error.NO_PERMISSIONS') }}
		</template>
		<template v-else-if="disabled">{{ disabledMessage }}</template>
		<template v-else-if="iconTooltipText">{{ iconTooltipText }}</template>
		<template v-else>{{ $t('app.error.UNKNOWN') }}</template>

		<user-interface-debug>
			<div>
				{{
					`[DEBUG] Allowed: ${allowed}, Disabled: ${disabled}, Permission Type: ${permissionType}, Effective Permission Type: ${getPermissionType(
						permissionType
					)}, Action: ${action}`
				}}
			</div>
		</user-interface-debug>
	</v-tooltip>
</template>

<script>
import { mapGetters } from 'vuex';
import UserInterfaceDebug from '@/components/commons/utils/UserInterfaceDebug';
import { i18n } from '@/plugins/vuetify';

export default {
	name: 'EntitySecureButton',
	components: { UserInterfaceDebug },
	props: {
		name: {
			type: String,
		},
		action: {
			type: String,
			default: 'manage',
		},
		permissionType: {
			type: String,
		},
		icon: {
			type: String,
		},
		iconEmbedded: {
			type: String,
		},
		iconSmall: {
			type: Boolean,
			default: false,
		},
		iconPosition: {
			type: String,
			default: 'left',
		},
		iconSize: {
			type: String,
		},
		label: {
			type: String,
		},
		disabled: {
			type: Boolean,
			default: false,
		},
		disabledMessage: {
			type: String,
			default: i18n.t('app.error.NO_PERMISSIONS'),
		},
		notAllowedMessage: {
			type: String,
		},
		color: {
			type: String,
		},
		small: {
			type: Boolean,
			default: false,
		},
		xSmall: {
			type: Boolean,
			default: false,
		},
		xLarge: {
			type: Boolean,
			default: false,
		},
		position: {
			type: String,
			default: 'bottom',
		},
		text: {
			type: Boolean,
		},
		listItem: {
			type: Boolean,
			default: false,
		},
		iconTooltipText: {
			type: String,
		},
		iconOnly: {
			type: Boolean,
		},
		hideTooltip: {
			type: Boolean,
			default: false,
		},
		loading: {
			type: Boolean,
			default: false,
		},
		contentClass: {
			type: [String, Array],
		},
		tabRestriction: {
			type: String,
		},
		permissionKey: {
			type: String,
		},
		scenario: {
			type: [String, Array],
		},
		isValidUser: {
			type: Boolean,
			default: false,
		},
	},
	computed: {
		...mapGetters('config', ['getUiDebugMode']),
		...mapGetters('applicationState', ['getPermissionType']),
		...mapGetters('permission', ['isUserAllowedToClickButton', 'isTabAllowed']),
		...mapGetters('changeRequest', ['getChangeRequest']),
		allowed() {
			if (this.permissionKey) {
				return this.isUserAllowedToClickButton(
					this.permissionKey,
					this.scenario,
					this.tabRestriction
				);
			} else if (this.tabRestriction) {
				return this.isTabAllowed(this.tabRestriction);
			}

			return this.$can(this.action, this.permissionType);
		},
		getValidUser() {
			if (this.isValidUser) return false;
			return this.getChangeRequest?.isValidUser === undefined
				? false
				: !this.getChangeRequest?.isValidUser;
		},
	},
	methods: {
		click() {
			this.$emit('click');
		},
	},
};
</script>

<style scoped>
.no-capitalize {
	text-transform: none !important;
}
</style>
