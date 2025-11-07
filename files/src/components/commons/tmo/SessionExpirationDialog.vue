<template>
	<entity-dialog
		v-model="showDialog"
		persistent
		:minimizable="false"
		:maximizable="false"
		hide-close-icon
		:width="600"
		:title="$t('app.notification.SESSION_EXPIRATION_TITLE')"
		@close="onLogout"
	>
		<div>
			<div class="mb-6 d-flex justify-start">
				<v-icon x-large color="warning" class="mr-2">mdi-alert</v-icon>
				<div
					class="text-body-1"
					style="white-space: pre-line"
					v-html="$t('app.notification.SESSION_EXPIRATION_TEXT', { time: currentTime })"
				></div>
			</div>

			<div class="d-flex justify-end">
				<tmo-loader :loading="loading" class="mr-2" />
				<cancel-action-button :button-name="$t('app.label.LOGOUT')" @cancelAction="onLogout" />
				<v-btn color="primary" class="ml-2" @click="onContinue">
					{{ $t('app.label.CONTINUE_SESSION') }}
				</v-btn>
			</div>
		</div>
	</entity-dialog>
</template>

<script lang="ts">
import { Component, Prop, Vue, Watch } from 'vue-property-decorator';
import EntityDialog from '../EntityDialog.vue';
import CancelActionButton from '../utils/CancelActionButton.vue';
import TmoLoader from '@/components/commons/tmo/TmoLoader.vue';

@Component({
	components: {
		EntityDialog,
		CancelActionButton,
		TmoLoader,
	},
})
export default class SessionExpirationDialog extends Vue {
	@Prop() showDialog!: boolean;
	@Prop() currentTime!: string;
	@Prop() loading!: boolean;

	public onContinue() {
		this.$emit('onContinue');
	}
	public onLogout() {
		this.$emit('onLogout');
	}
}
</script>
