<template>
	<v-dialog
		v-model="dialog"
		:max-width="dialogWidth"
		:width="dialogWidth"
		:fullscreen="fullscreenOverride || fullscreen"
		:persistent="computedPersistent"
		:hide-overlay="hideOverlay"
		:content-class="
			minimized
				? 'minimized-dialog'
				: showBottom
				? 'displayAtBottom'
				: reviseDialogResize
				? 'resizeHeight'
				: ''
		"
		@click:outside="closeOutside"
		@keydown="keydownEvent"
	>
		<v-card :class="cardClass">
			<entity-dialog-header
				:title="computedTitle"
				:expanded="expandedFullScreen"
				:minimizable="minimizable"
				:maximizable="maximizable"
				:minimized="minimized"
				:hide-close-icon="hideCloseIcon"
				:class="{ background: darkBackground, closeOver: reviseDialogResize }"
				@close="close"
				@expand="expandedFullScreen = true"
				@collapse="expandedFullScreen = false"
				@minimize="handleMinimize"
				@maximize="handleMaximize"
			/>
			<v-card-text
				v-show="!minimized"
				:class="[contentClass, { background: darkBackground, reviseBody: reviseDialogResize }]"
			>
				<vue-perfect-scrollbar
					:style="`max-height: ${$vuetify.breakpoint.height - 200}px`"
					:settings="scrollSettings"
				>
					<slot
						:requestClosureConfirmation="handleRequestClosureConfirmation"
						:expanded="expandedFullScreen"
					></slot>
				</vue-perfect-scrollbar>
				<div v-if="confirmationDialog" class="confirmation-dialog-style pa-3">
					<div class="py-3 px-2 d-flex align-center">
						<v-icon color="yellow" class="mr-2">{{ globalIcons.label.alert }}</v-icon>
						<span class="body-1 white--text">
							{{ $t('app.notification.CLOSE_DIALOG_CONFIRMATION') }}
						</span>
					</div>
					<div class="px-2 pt-1 pb-4">
						<v-btn color="error" class="mr-2" @click="confirmClose">
							{{ $t('app.label.CLOSE_DIALOG') }}
						</v-btn>
						<v-btn color="" @click="discardClose">{{ $t('app.label.CANCEL_ACTION') }}</v-btn>
					</div>
				</div>
			</v-card-text>
			<v-card-actions v-if="!!this.$slots.dialogActions" class="d-flex px-8 pb-5 justify-end">
				<slot name="dialogActions"></slot>
			</v-card-actions>
		</v-card>
	</v-dialog>
</template>

<script>
import EntityDialogHeader from '@/components/commons/EntityDialogHeader';
import { ConfigurationFactory } from '@/utils/configuration/ConfigurationFactory';
import VuePerfectScrollbar from 'vue-perfect-scrollbar';

export default {
	name: 'EntityDialog',
	components: { EntityDialogHeader, VuePerfectScrollbar },
	props: {
		value: {
			type: Boolean,
		},
		width: {
			type: [Number, String],
			default: 800,
		},
		title: {
			type: String,
		},
		contentClass: {
			type: String,
			default: 'px-5',
		},
		cardClass: {
			type: String,
		},
		persistent: {
			type: Boolean,
			default: false,
		},
		fullscreenOverride: {
			type: Boolean,
			default: false,
		},
		entityType: {
			type: String,
		},
		action: {
			type: String,
		},
		actionTitleLocalizationKey: {
			type: String,
		},
		detailsFieldsName: {
			type: String,
		},
		widthOverride: {
			type: Number,
		},
		minimizable: {
			type: Boolean,
		},
		maximizable: {
			type: Boolean,
		},
		hideCloseIcon: {
			type: Boolean,
			default: false,
		},
		darkBackground: {
			type: Boolean,
			default: false,
		},
		showBottom: {
			type: Boolean,
			default: false,
		},
		reviseDialogResize: {
			type: Boolean,
			default: false,
		},
	},
	data() {
		return {
			dialog: this.value,
			internalPersistent: false,
			confirmationDialog: false,
			confirmClosure: false,
			minColumnWidth: 350,
			expandedFullScreen: false,
			scrollSettings: {
				maxScrollbarLength: 60,
				wheelSpeed: 0.5,
				suppressScrollX: true,
			},
			hideOverlay: false,
			minimized: false,
		};
	},
	computed: {
		dialogWidth() {
			if (this.detailsFieldsName) {
				if (this.widthOverride !== undefined && this.widthOverride > 0) {
					return this.widthOverride;
				}

				let config = ConfigurationFactory.get(this.detailsFieldsName, 'ui');

				if (config['formDialogWidth'] !== undefined && config['formDialogWidth'] > 0) {
					return config['formDialogWidth'];
				}

				let maxNumberOfColumns = 1;

				for (const formRow of config.formRows) {
					if (formRow.formRowCols.length > maxNumberOfColumns) {
						maxNumberOfColumns = formRow.formRowCols.length;
					}
				}

				let calculatedWidth;
				if (maxNumberOfColumns === 1) {
					calculatedWidth = maxNumberOfColumns * (this.minColumnWidth + 150);
				} else if (maxNumberOfColumns === 2) {
					calculatedWidth = maxNumberOfColumns * (this.minColumnWidth + 50);
				} else {
					calculatedWidth = maxNumberOfColumns * this.minColumnWidth;
				}

				return calculatedWidth || this.width;
			} else {
				return this.width;
			}
		},
		fullscreen() {
			return (
				this.dialogWidth > this.$vuetify.breakpoint.width ||
				this.$vuetify.breakpoint.sm === true ||
				this.expandedFullScreen
			);
		},
		computedTitle() {
			if (this.title) {
				return this.title;
			} else if (this.entityType && this.computedLocalizedAction) {
				let title = this.computedLocalizedAction;
				return `${title} ` + this.$t(`app.dynamic.types.full.${this.entityType}`);
			} else {
				return null;
			}
		},
		computedLocalizedAction() {
			if (this.action) {
				if (['create', 'creation', 'new', 'add'].includes(this.action)) {
					if (this.actionTitleLocalizationKey) {
						return this.$t(this.actionTitleLocalizationKey);
					} else {
						return this.$t('app.label.CREATION');
					}
				} else if (['edit', 'editing', 'update', 'updating'].includes(this.action)) {
					return this.$t('app.label.EDITING');
				} else if (['copy'].includes(this.action)) {
					return this.$t('app.label.COPY_ACTION');
				}
			}
			return null;
		},
		computedPersistent() {
			if (this.persistent !== null && this.persistent !== undefined && this.persistent === true) {
				return true;
			}

			return this.internalPersistent;
		},
	},
	watch: {
		value(newValue) {
			this.dialog = newValue;
		},
	},
	mounted() {
		if (this.minimizable === true) {
			this.internalPersistent = true;
		}
	},
	methods: {
		keydownEvent(event) {
			if (event && event.keyCode === 27 && !this.persistent) this.close(); //close on escape key
		},
		closeOutside() {
			if (!this.persistent) {
				this.close();
			}
		},
		close() {
			if (this.confirmClosure) {
				this.confirmationDialog = true;
			} else {
				this.handleMaximize();
				this.$emit('close');
			}
		},
		confirmClose() {
			this.confirmationDialog = false;
			this.confirmClosure = false;
			this.internalPersistent = false;
			this.$emit('close');
		},
		discardClose() {
			this.confirmationDialog = false;
		},
		handleRequestClosureConfirmation(event) {
			if (event) {
				this.confirmClosure = true;
				this.internalPersistent = true;
			} else {
				this.confirmClosure = false;
				this.internalPersistent = false;
			}
		},
		handleMinimize() {
			this.hideOverlay = true;
			this.minimized = true;
			this.expandedFullScreen = false;
		},
		handleMaximize() {
			this.hideOverlay = false;
			this.minimized = false;
		},
	},
};
</script>

<style scoped>
.background {
	background: #000000;
	color: #ffffff !important;
}
::v-deep(.background > section > div > div > button) {
	margin-left: 16px !important;
}
>>> .displayAtBottom {
	position: relative;
	top: 150px;
}
.confirmation-dialog-style {
	position: absolute;
	bottom: 0;
	left: 0;
	width: 100%;
	background-color: rgba(0, 0, 0, 0.8) !important;
}

>>> .minimized-dialog {
	transform-origin: bottom left !important;
	max-width: 300px !important;
	position: fixed !important;
	left: 32px !important;
	bottom: 32px !important;
	z-index: 1 !important;
}

>>> .v-dialog.v-dialog--active {
	overflow: hidden;
}

>>> .v-dialog:not(.v-dialog--fullscreen) {
	max-height: 95%;
}

.closeOver {
	position: relative;
	z-index: 100;
}

.reviseBody {
	position: relative;
	top: -45px;
}

>>> .v-dialog.v-dialog--active.resizeHeight {
	height: 175px !important;
}
</style>
