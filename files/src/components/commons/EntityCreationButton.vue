<template>
	<!--	<div class="d-flex flex-row align-center">-->
	<entity-secure-button
		v-if="iconOnly || icon"
		action="create"
		:permission-type="permissionType"
		:permission-key="permissionKey"
		:disabled="createButtonDisabled.isDisabled"
		:disabled-message="createButtonDisabled.message"
		:label="computedButtonLabel"
		:icon="icon"
		:tab-restriction="tabRestriction"
		:icon-size="iconSize"
		:color="color"
		:name="buttonName + permissionType"
		:content-class="contentClass"
		:list-item="list"
		@click="create"
	>
		<template v-slot:button="{ allowed, disabled, notAllowedMessage, disabledMessage }">
			<slot
				name="entityCreationButton"
				:buttonDisabled="disabled"
				:allowed="allowed"
				:notAllowedMessage="notAllowedMessage"
				:disabledMessage="disabledMessage"
				:label="computedButtonLabel"
				:color="color"
			></slot>
		</template>
	</entity-secure-button>
	<entity-secure-button
		v-else
		action="create"
		:permission-type="permissionType"
		:permission-key="permissionKey"
		:label="computedButtonLabel"
		:disabled="createButtonDisabled.isDisabled"
		:disabled-message="createButtonDisabled.message"
		:tab-restriction="tabRestriction"
		:icon-embedded="iconName"
		:text="text"
		:color="color"
		:name="buttonName + permissionType"
		:content-class="contentClass"
		:list-item="list"
		@click="create"
	>
		<template v-slot:button="{ allowed, disabled, notAllowedMessage, disabledMessage }">
			<slot
				name="entityCreationButton"
				:buttonDisabled="disabled"
				:allowed="allowed"
				:notAllowedMessage="notAllowedMessage"
				:disabledMessage="disabledMessage"
				:label="computedButtonLabel"
				:color="color"
			></slot>
		</template>
	</entity-secure-button>

	<!--		<template v-if="enableAdditionalMenu">-->
	<!--			<v-menu offset-y nudge-bottom="5">-->
	<!--				<template v-slot:activator="{ on }">-->
	<!--					<v-btn color="primary" class="mx-2 append-menu-button" v-on="on">-->
	<!--						<v-icon>{{ globalIcons.joystick.down }}</v-icon>-->
	<!--					</v-btn>-->
	<!--				</template>-->
	<!--				<v-list>-->
	<!--					<entity-secure-button-->
	<!--						v-if="enableCreateInNewSubTab"-->
	<!--						:permission-type="permissionType"-->
	<!--						:disabled="createButtonDisabled.isDisabled"-->
	<!--						:disabled-message="createButtonDisabled.message"-->
	<!--						list-item-->
	<!--						:label="$t('app.label.CREATE_IN_NEW_SUB_TAB')"-->
	<!--						@click="createInNewSubTab"-->
	<!--					/>-->
	<!--				</v-list>-->
	<!--			</v-menu>-->
	<!--		</template>-->
	<!--	</div>-->
</template>

<script>
import { mapGetters, mapState } from 'vuex';
import EntitySecureButton from './security/access-control/EntitySecureButton';
import { ManageableEntityChecker } from '@/utils/ManageableEntityChecker';

export default {
	name: 'EntityCreationButton',
	components: { EntitySecureButton },
	props: {
		buttonName: {
			type: String,
		},
		label: {
			type: String,
		},
		parentEntity: {
			type: Object,
		},
		parentEntityChangeRequestId: {
			type: String,
		},
		text: {
			type: Boolean,
		},
		iconName: {
			type: String,
		},
		iconLeft: {
			type: Boolean,
		},
		iconRight: {
			type: Boolean,
		},
		actionsNoDisable: {
			type: Boolean,
		},
		allowAddSubEntityToActiveParent: {
			type: Boolean,
		},
		permissionType: {
			type: String,
		},
		permissionKey: {
			type: String,
		},
		tabRestriction: {
			type: String,
		},
		isCheckParentLock: {
			type: Boolean,
			default: true,
		},
		entityTypeName: {
			type: String,
		},
		contentClass: {
			type: String,
		},
		icon: {
			type: String,
		},
		iconOnly: {
			type: Boolean,
			default: false,
		},
		iconSize: {
			type: String,
		},
		color: {
			type: String,
			default: 'primary',
		},
		list: {
			type: Boolean,
		},
		manualDisable: {
			type: Boolean,
			default: false,
		},
		// enableAdditionalMenu: {
		// 	type: Boolean,
		// 	default: false,
		// },
		// enableCreateInNewSubTab: {
		// 	type: Boolean,
		// 	default: false,
		// },
	},
	computed: {
		...mapState('versioning', {
			selectedChangeRequest: 'selectedChangeRequest',
		}),
		...mapGetters('versioning', {
			getBranchStatus: 'getBranchStatus',
			getChangeRequestById: 'getChangeRequestById',
		}),

		computedButtonLabel() {
			if (this.iconOnly) return null;
			if (this.label) {
				return this.label;
			}

			let buttonName;

			if (this.buttonName !== null && this.buttonName !== undefined) {
				buttonName = this.$t(`app.dynamic.buttonNames.${this.buttonName}`);
			} else {
				buttonName = this.$t(`app.dynamic.buttonNames.New`);
			}

			let entityName;
			if (this.entityTypeName) {
				entityName = this.$t(`app.dynamic.types.short.${this.entityTypeName}`);
			} else if (this.permissionType) {
				entityName = this.$t(`app.dynamic.types.short.${this.permissionType}`);
			} else {
				entityName = this.$t(`app.dynamic.names.${this.entityShortName}`);
			}

			buttonName = `${buttonName} ${entityName}`;
			return buttonName;
		},

		createButtonDisabled() {
			if (this.actionsNoDisable) return { message: '', isDisabled: false };
			if (this.manualDisable) return { message: '', isDisabled: true };

			return ManageableEntityChecker.checkEntityCreationAvailability({
				parentEntity: this.parentEntity,
				parentEntityChangeRequestId: this.parentEntityChangeRequestId,
				isCheckParentLock: this.isCheckParentLock,
				allowAddSubEntityToActiveParent: this.allowAddSubEntityToActiveParent,
			});
		},
	},
	methods: {
		create() {
			this.$emit('create');
			this.$emit('click');
		},
		// createInNewSubTab() {
		// 	this.$emit('createInNewSubTab');
		// },
	},
};
</script>

<style scoped>
.append-menu-button {
	padding-right: 0 !important;
	padding-left: 0 !important;
	max-width: 32px !important;
	min-width: 32px !important;
}

>>> .append-menu-button .v-btn__content {
	padding-left: 0 !important;
	padding-right: 0 !important;
	max-width: 32px !important;
}
</style>
