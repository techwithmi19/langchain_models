<template>
	<vue-perfect-scrollbar :style="`height: ${$vuetify.breakpoint.height - 135}px`" class="px-3">
		<div class="d-flex flex-row align-center justify-space-between my-3">
			<span class="subtitle-2 text-uppercase font-weight-bold">
				{{ $t('app.label.CHANGE_MANAGEMENT') }}
			</span>
			<v-spacer />

			<v-tooltip left>
				<template v-slot:activator="{ on }">
					<v-btn
						icon
						:name="pinned ? 'right-panel-unpin' : 'right-panel-pin'"
						:aria-label="pinned ? 'right-panel-unpin' : 'right-panel-pin'"
						@click="
							() => {
								pinned ? unpin() : pin();
							}
						"
						v-on="on"
					>
						<v-icon>{{ pinned ? globalIcons.actions.unpin : globalIcons.actions.pin }}</v-icon>
					</v-btn>
				</template>
				<span>{{ pinned ? $t('app.label.UNPIN_PANEL') : $t('app.label.PIN_PANEL') }}</span>
			</v-tooltip>
		</div>
		<versioning-change-request-selection-component />
		<global-fetch-mode class="my-3" />
		<v-divider />

		<template v-if="getSelectedChangeRequestId">
			<div class="my-3" style="margin-top: 1px">
				<v-card
					elevation="0"
					class="d-flex flex-row align-center justify-space-between"
					@click="displayBranchStatus = !displayBranchStatus"
				>
					<span class="subtitle-2 text-uppercase font-weight-bold">
						{{ $t('app.label.SELECTED_CR_BRANCH_STATUS') }}
					</span>
					<v-spacer />
					<v-icon v-if="displayContext">{{ globalIcons.joystick.down }}</v-icon>
					<v-icon v-else>{{ globalIcons.joystick.up }}</v-icon>
				</v-card>
			</div>
			<div v-show="displayBranchStatus">
				<versioning-branch-status-summary />
			</div>
			<v-divider />
		</template>

		<template v-if="getContext && getContext.type">
			<div class="my-3" style="margin-top: 1px">
				<v-card
					elevation="0"
					class="d-flex flex-row align-center justify-space-between"
					@click="displayContext = !displayContext"
				>
					<span class="subtitle-2 text-uppercase font-weight-bold">
						{{ $t('app.label.CONTEXT') }}
					</span>
					<v-spacer />
					<v-icon v-if="displayContext">{{ globalIcons.joystick.down }}</v-icon>
					<v-icon v-else>{{ globalIcons.joystick.up }}</v-icon>
				</v-card>
			</div>
			<entity-context-view v-if="displayContext" :context="getContext" class="my-3" />
			<v-divider />
		</template>

		<template v-if="getContext.type && taggedContexts.includes(getContext.type)">
			<div class="my-3">
				<v-card
					elevation="0"
					class="d-flex flex-row align-center justify-space-between"
					@click="displayTags = !displayTags"
				>
					<span class="subtitle-2 text-uppercase font-weight-bold">{{ $t('app.label.TAGS') }}</span>
					<v-spacer />
					<v-icon v-if="displayTags">{{ globalIcons.joystick.down }}</v-icon>
					<v-icon v-else>{{ globalIcons.joystick.up }}</v-icon>
				</v-card>
			</div>
			<entity-tags-management v-if="displayTags" :entity="getContext" class="my-3" />
			<v-divider />
		</template>

		<div class="my-3">
			<v-card
				elevation="0"
				class="d-flex flex-row align-center justify-space-between"
				@click="displayLastVisited = !displayLastVisited"
			>
				<span class="subtitle-2 text-uppercase font-weight-bold">
					{{ $t('app.label.LAST_VISITED') }}
				</span>
				<v-spacer />
				<v-icon v-if="displayLastVisited">{{ globalIcons.joystick.down }}</v-icon>
				<v-icon v-else>{{ globalIcons.joystick.up }}</v-icon>
			</v-card>
		</div>
		<div v-show="displayLastVisited">
			<v-switch
				v-model="lastVisitedRefsOnly"
				:label="$t('app.label.FILTER_ENTITIES')"
				dense
				hide-details
				ripple
				class="pa-0 ma-0"
				inset
			/>
			<vue-perfect-scrollbar class="scroll-area my-3" :settings="lastVisitedScrollSettings">
				<last-visited :display-only-id-items="lastVisitedRefsOnly" />
			</vue-perfect-scrollbar>
		</div>
		<v-divider />

		<!--		<template v-if="getDraftsEnabled">-->
		<!--			<div class="my-3 pt-2 d-flex flex-row align-center justify-space-between">-->
		<!--				<span class="subtitle-2 text-uppercase font-weight-bold">-->
		<!--					{{ $t('app.label.DRAFTS') }}-->
		<!--				</span>-->
		<!--			</div>-->
		<!--			<vue-perfect-scrollbar class="scroll-area" :settings="lastVisitedScrollSettings">-->
		<!--				<drafts />-->
		<!--			</vue-perfect-scrollbar>-->
		<!--			<v-divider />-->
		<!--		</template>-->
	</vue-perfect-scrollbar>
</template>

<script>
import VersioningChangeRequestSelectionComponent from '../components/commons/VersioningChangeRequestSelectionComponent';
import EntityTagsManagement from '../components/commons/EntityTagsManagement';
import EntityContextView from '../components/commons/utils/EntityContextView';
import LastVisited from '../components/commons/utils/LastVisited';
import VuePerfectScrollbar from 'vue-perfect-scrollbar';
import { mapGetters } from 'vuex';
import GlobalFetchMode from '@/components/commons/GlobalFetchMode';
import VersioningBranchStatusSummary from '@/layout/components/VersioningBranchStatusSummary';

export default {
	name: 'ApplicationNavigationRightPanelComponent',
	components: {
		VersioningBranchStatusSummary,
		GlobalFetchMode,
		EntityTagsManagement,
		EntityContextView,
		VersioningChangeRequestSelectionComponent,
		// Drafts,
		LastVisited,
		VuePerfectScrollbar,
	},
	data() {
		return {
			pinned: true,
			taggedContexts: [
				'ProductOffering',
				'Promotion',
				'SoftBundledOffering',
				'MarketingEnrichmentContainer',
			],
			lastVisitedScrollSettings: {
				maxScrollbarLength: 60,
				wheelSpeed: 0.5,
				suppressScrollX: true,
			},
			lastVisitedRefsOnly: false,
			displayTags: false,
			displayContext: false,
			displayLastVisited: false,
			displayBranchStatus: true,
		};
	},
	computed: {
		...mapGetters('catalog', {
			getContext: 'getContext',
		}),
		...mapGetters('versioning', {
			getSelectedChangeRequestId: 'getSelectedChangeRequestId',
		}),
	},
	methods: {
		pin() {
			this.pinned = true;
			this.$emit('pinRightPanel');
		},
		unpin() {
			this.pinned = false;
			this.$emit('unPinRightPanel');
		},
	},
};
</script>

<style scoped>
>>> .scroll-area {
	height: 300px;
}
</style>
