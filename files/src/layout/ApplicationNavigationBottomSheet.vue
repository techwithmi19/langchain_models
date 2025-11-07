<template>
	<v-bottom-sheet
		:key="`_bs_${bottomSheet}`"
		v-model="bottomSheet"
		hide-overlay
		persistent
		no-click-animation
		class="bottom-sheet-custom elevation-1"
		width="60%"
		:retain-focus="false"
	>
		<div class="pa-2 d-flex flex-row align-center bottom-sheet-custom">
			<v-container fluid class="pa-0 ma-0 body-2">
				<v-row class="pa-0 ma-0">
					<v-col class="pa-0 ma-0" xl="3" lg="3" md="5" sm="5">
						{{ $t('app.label.SELECTED_CHANGE_REQUEST') }}
					</v-col>
					<v-col class="pa-0 ma-0" xl="9" lg="9" md="7" sm="7">
						<entity-router-link
							v-if="getSelectedChangeRequest"
							:entity="getSelectedChangeRequest"
						/>
						<template v-else>{{ $t('app.label.NOT_SELECTED') }}</template>
					</v-col>
				</v-row>
				<v-row class="pa-0 ma-0">
					<v-col class="pa-0 ma-0" xl="3" lg="3" md="5" sm="5">
						{{ $t('app.label.SELECTED_BRANCH') }}
					</v-col>
					<v-col class="pa-0 ma-0" xl="9" lg="9" md="7" sm="7">
						<entity-router-link
							v-if="getSelectedChangeRequest"
							:entity="getSelectedChangeRequest.branch"
						/>
						<template v-else>{{ $t('app.label.NOT_SELECTED') }}</template>
					</v-col>
				</v-row>
			</v-container>
			<div class="pr-3">
				<v-btn
					icon
					color="primary"
					name="bottom-panel-toggle"
					aria-label="bottom-panel-toggle"
					@click="closeBottomSheet"
				>
					<v-icon>
						{{ globalIcons.label.splitVertical }}
					</v-icon>
				</v-btn>
			</div>
		</div>
	</v-bottom-sheet>
</template>

<script>
import { EventBus } from '@/plugins/event-bus';
import EntityRouterLink from '@/components/commons/EntityRouterLink';
import { mapGetters } from 'vuex';

export default {
	name: 'ApplicationNavigationBottomSheet',
	components: { EntityRouterLink },
	data() {
		return {
			bottomSheet: false,
		};
	},
	computed: {
		...mapGetters('versioning', {
			getSelectedChangeRequest: 'getSelectedChangeRequest',
		}),
	},
	mounted() {
		EventBus.$on('rightPanelStateChange', (value) => {
			this.handleToggleBottomSheet(!value);
		});
	},
	methods: {
		handleToggleBottomSheet(value) {
			this.bottomSheet = value;
		},
		closeBottomSheet() {
			EventBus.$emit('openRightPanel');
		},
	},
};
</script>

<style scoped>
.bottom-sheet-custom {
	border-top-left-radius: 5px !important;
	border-top-right-radius: 5px !important;
	background-color: white;
	z-index: 1 !important;
}
</style>
