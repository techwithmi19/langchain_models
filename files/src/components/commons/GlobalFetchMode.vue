<template>
	<div>
		<v-select
			v-model="selectedFetchMode"
			:items="computedSelectedFetchMode"
			item-text="name"
			item-value="value"
			:label="$t('app.label.FETCH_MODE')"
			:dense="getFormGlobalInputsStyleConfig.dense"
			:filled="getFormGlobalInputsStyleConfig.filled"
			:rounded="getFormGlobalInputsStyleConfig.rounded"
			:outlined="getFormGlobalInputsStyleConfig.outlined"
			:background-color="getFormGlobalInputsStyleConfig.backgroundColor"
			hide-details
			class="mb-3"
		>
		</v-select>

		<v-autocomplete
			v-if="selectedFetchMode === 'branch' || selectedFetchMode === 'mergedBranch'"
			v-model="selectedBranchId"
			:items="computedSelectedBranch"
			item-text="name"
			item-value="id"
			:label="$t('app.label.FETCH_MODE_BRANCH')"
			clearable
			:dense="getFormGlobalInputsStyleConfig.dense"
			:filled="getFormGlobalInputsStyleConfig.filled"
			:rounded="getFormGlobalInputsStyleConfig.rounded"
			:outlined="getFormGlobalInputsStyleConfig.outlined"
			:background-color="getFormGlobalInputsStyleConfig.backgroundColor"
			hide-details
		/>

		<v-autocomplete
			v-if="selectedFetchMode === 'cr' || selectedFetchMode === 'mergedChangeRequest'"
			v-model="selectedChangeRequestId"
			:items="computedSelectedCR"
			item-text="name"
			item-value="id"
			:label="$t('app.label.FETCH_MODE_CR')"
			:dense="getFormGlobalInputsStyleConfig.dense"
			:filled="getFormGlobalInputsStyleConfig.filled"
			:rounded="getFormGlobalInputsStyleConfig.rounded"
			:outlined="getFormGlobalInputsStyleConfig.outlined"
			:background-color="getFormGlobalInputsStyleConfig.backgroundColor"
			hide-details
		/>
	</div>
</template>

<script>
import { mapGetters, mapState } from 'vuex';
import { EventBus } from '@/plugins/event-bus';

export default {
	name: 'GlobalFetchMode',
	data() {
		return {
			selectedFetchMode: 'master',
			selectedBranchId: null,
			selectedChangeRequestId: null,
			unsubscribe: null,
		};
	},
	computed: {
		...mapGetters('versioning', {
			getBranches: 'getBranches',
			getChangeRequests: 'getChangeRequests',
			getBranchById: 'getBranchById',
		}),
		...mapGetters('catalog', {
			getFetchModeList: 'getFetchModeList',
			getFetchMode: 'getFetchMode',
			getFetchModeId: 'getFetchModeId',
		}),
		...mapGetters('config', {
			getDebugMode: 'getDebugMode',
		}),
		...mapGetters('applicationState', {
			getFormGlobalInputsStyleConfig: 'getFormGlobalInputsStyleConfig',
		}),
		...mapState('catalog', ['fetchMode', 'fetchModeId']),
		computedSelectedFetchMode() {
			return this.getFetchModeList.filter((el) => {
				if (this.getDebugMode) {
					return true;
				} else {
					return el.value !== 'all';
				}
			});
		},

		computedSelectedBranch() {
			return this.getBranches.filter((el) => {
				if (this.selectedFetchMode === 'branch') {
					return true;
				} else {
					return !el.isActive;
				}
			});
		},
		computedSelectedCR() {
			return this.getChangeRequests.filter((el) => {
				if (this.selectedFetchMode === 'cr') {
					return true;
				} else {
					return !this.getBranchById(el.branchId).isActive;
				}
			});
		},
	},
	watch: {
		selectedFetchMode: {
			handler(value) {
				if (value && value !== this.getFetchMode) {
					//prevent false triggering, when fetch mode changed from other component directly in store
					this.selectFetchMode();
				}
			},
		},
		selectedBranchId: {
			handler(value) {
				if (value && value !== this.getFetchModeId) {
					this.selectFetchMode();
				}
			},
		},
		selectedChangeRequestId: {
			handler(value) {
				if (value && value !== this.getFetchModeId) {
					this.selectFetchMode();
				}
			},
		},
		fetchMode: {
			handler() {
				this.updateFetchMode();
			},
		},

		fetchModeId: {
			handler() {
				this.updateFetchMode();
			},
		},
	},
	created() {
		this.unsubscribe = this.$store.subscribe((mutation, state) => {
			if (mutation.type === 'versioning/selectChangeRequest') {
				if (state['versioning']['selectedChangeRequest']) {
					this.selectedFetchMode = 'mergedBranch';
					this.selectedBranchId = state['versioning']['selectedChangeRequest']['branchId'];
					EventBus.$emit(
						'global-info',
						this.$t('app.notification.FETCH_MODE_SWITCHED_TO_MERGED_BRANCH', {
							name: state['versioning']['selectedChangeRequest']['branch']['name'],
						})
					);
				}
			}
		});
	},
	beforeDestroy() {
		if (this.unsubscribe) {
			this.unsubscribe();
		}
	},
	mounted() {
		this.selectedFetchMode = this.getFetchMode;
		if (this.selectedFetchMode === 'cr' || this.selectedFetchMode === 'mergedChangeRequest')
			this.selectedChangeRequestId = this.getFetchModeId;
		if (this.selectedFetchMode === 'branch' || this.selectedFetchMode === 'mergedBranch')
			this.selectedBranchId = this.getFetchModeId;
	},
	methods: {
		updateFetchMode() {
			this.selectedFetchMode = this.getFetchMode;

			if (this.selectedFetchMode === 'cr' || this.selectedFetchMode === 'mergedChangeRequest') {
				this.selectedChangeRequestId = this.getFetchModeId;
				this.selectedBranchId = null;
			}
			if (this.selectedFetchMode === 'branch' || this.selectedFetchMode === 'mergedBranch') {
				this.selectedBranchId = this.getFetchModeId;
				this.selectedChangeRequestId = null;
			}
		},

		selectFetchMode() {
			if (this.selectedFetchMode === 'all' || this.selectedFetchMode === 'master') {
				this.$store.dispatch('catalog/selectFetchMode', {
					mode: this.selectedFetchMode,
				});
			} else if (
				(this.selectedFetchMode === 'branch' || this.selectedFetchMode === 'mergedBranch') &&
				this.selectedBranchId != null
			) {
				this.$store.dispatch('catalog/selectFetchMode', {
					mode: this.selectedFetchMode,
					modeId: this.selectedBranchId,
				});
			} else if (
				(this.selectedFetchMode === 'cr' || this.selectedFetchMode === 'mergedChangeRequest') &&
				this.selectedChangeRequestId != null
			) {
				this.$store.dispatch('catalog/selectFetchMode', {
					mode: this.selectedFetchMode,
					modeId: this.selectedChangeRequestId,
				});
			}
		},
	},
};
</script>

<style scoped></style>
