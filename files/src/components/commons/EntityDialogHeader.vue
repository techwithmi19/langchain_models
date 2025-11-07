<template>
	<v-card-title
		class="py-2 d-flex flex-row align-center flex-nowrap"
		style="height: 56px !important"
		:class="minimized ? 'primary' : expanded ? 'justify-center' : ''"
	>
		<div
			style="font-size: 1.075rem !important; font-weight: bold !important; overflow: hidden"
			class="text-no-wrap mr-2"
			:class="minimized ? 'white--text' : ''"
		>
			{{ title }}
		</div>
		<v-spacer v-if="!expanded" />
		<div v-if="minimizable">
			<v-btn v-if="!minimized" icon class="mr-2" :dark="minimized" @click="$emit('minimize')">
				<v-icon size="20">
					{{ globalIcons.actions.minimizeWindow }}
				</v-icon>
			</v-btn>
			<v-btn v-else icon class="mr-2" :dark="minimized" @click="$emit('maximize')">
				<v-icon size="20">
					{{ globalIcons.actions.maximizeWindow }}
				</v-icon>
			</v-btn>
		</div>
		<div v-if="maximizable">
			<v-btn
				v-if="!expanded"
				icon
				class="mr-2"
				:disabled="minimized"
				:dark="minimized"
				@click="$emit('expand')"
			>
				<v-icon size="20">
					{{ globalIcons.actions.expandFullScreen }}
				</v-icon>
			</v-btn>
			<v-btn v-else icon class="mr-2" :dark="minimized" @click="$emit('collapse')">
				<v-icon size="20">
					{{ globalIcons.actions.collapseFullScreen }}
				</v-icon>
			</v-btn>
		</div>
		<div v-if="!hideCloseIcon">
			<v-btn icon :dark="minimized" @click="$emit('close')">
				<v-icon>
					{{ globalIcons.actions.close }}
				</v-icon>
			</v-btn>
		</div>
	</v-card-title>
</template>

<script>
import { mapGetters } from 'vuex';

export default {
	name: 'EntityDialogHeader',
	props: {
		title: {
			type: String,
		},
		expanded: {
			type: Boolean,
		},
		minimizable: {
			type: Boolean,
		},
		maximizable: {
			type: Boolean,
			default: true,
		},
		minimized: {
			type: Boolean,
		},
		hideCloseIcon: {
			type: Boolean,
			default: false,
		},
	},
	computed: {
		...mapGetters('applicationState', {
			getFormGlobalInputsStyleConfig: 'getFormGlobalInputsStyleConfig',
		}),
	},
};
</script>
