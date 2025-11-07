<template>
	<div>
		<v-tooltip :disabled="!computedDisabled" left>
			<template v-slot:activator="{ on }">
				<div v-on="on">
					<v-autocomplete
						:value="getSelectedChangeRequestId"
						:items="getActiveChangeRequests"
						item-text="name"
						item-value="id"
						clearable
						:label="$t('app.entity.CHANGE_REQUEST')"
						filled
						rounded
						hide-details
						dense
						:disabled="computedDisabled"
						@click:clear="deselectChangeRequest"
						@change="selectChangeRequest"
					>
						<template v-slot:item="{ item }">
							<v-list-item-content>
								<v-list-item-title>
									{{ item.name }}
								</v-list-item-title>
								<v-list-item-subtitle>
									{{ item['branch']['name'] }}
								</v-list-item-subtitle>
							</v-list-item-content>
						</template>
					</v-autocomplete>
				</div>
			</template>
			<span>{{ computedDisabledMessage }}</span>
		</v-tooltip>

		<div class="pt-2">
			<div v-if="!getSelectedChangeRequestId">
				<tooltip-button-wrapper
					:message="$t('app.label.NEW_CHANGE_REQUEST')"
					content-class="flex-grow-1"
				>
					<v-btn text color="primary" style="width: 100% !important" @click="creationDialog = true">
						<v-icon class="mr-2" size="18">
							{{ globalIcons.actions.add }}
						</v-icon>
						<span>{{ $t('app.entity.CHANGE_REQUEST') }}</span>
					</v-btn>
				</tooltip-button-wrapper>
			</div>

			<div v-else class="d-flex flex-row justify-space-between align-center pr-1">
				<!--				<div></div>-->
				<tooltip-button-wrapper :message="$t('app.label.TEST_CHANGE_REQUEST')">
					<v-btn text color="primary" class="px-2" @click="handleTestChangeRequest">
						<v-icon class="mr-1" size="18">
							{{ globalIcons.actions.test }}
						</v-icon>
						<span>{{ $t('app.label.TEST') }}</span>
					</v-btn>
				</tooltip-button-wrapper>

				<tooltip-button-wrapper :message="$t('app.label.SWITCH_FETCH_MODE')">
					<v-btn
						icon
						small
						color="primary"
						tile
						style="border-radius: 3px"
						@click="switchFetchMode"
					>
						<v-icon size="18">{{ globalIcons.actions.filter }}</v-icon>
					</v-btn>
				</tooltip-button-wrapper>
			</div>
		</div>

		<entity-dialog
			v-model="creationDialog"
			:width="500"
			action="create"
			entity-type="ChangeRequest"
			@close="creationDialog = false"
		>
			<branch-change-request-creation-component
				v-if="creationDialog"
				@branchChangeRequestCreated="handleBranchChangeRequestCreated"
				@discard="handleDiscard"
			/>
		</entity-dialog>
	</div>
</template>

<script>
import { mapGetters } from 'vuex';
import TooltipButtonWrapper from '@/components/commons/utils/TooltipButtonWrapper';
import EntityDialog from '@/components/commons/EntityDialog';
import BranchChangeRequestCreationComponent from '@/components/versioning/BranchChangeRequestCreationComponent';
import { EventBus } from '@/plugins/event-bus';

export default {
	name: 'VersioningChangeRequestSelectionComponent',
	components: {
		BranchChangeRequestCreationComponent,
		EntityDialog,
		TooltipButtonWrapper,
	},
	props: {
		horizontal: {
			type: Boolean,
		},
		light: {
			type: Boolean,
		},
	},
	data() {
		return {
			changeRequestSelectionMode: false,
			creationDialog: false,
		};
	},
	computed: {
		...mapGetters('versioning', {
			getChangeRequests: 'getChangeRequests',
			getChangeRequestById: 'getChangeRequestById',
			getSelectedChangeRequestId: 'getSelectedChangeRequestId',
			getSelectedChangeRequest: 'getSelectedChangeRequest',
		}),
		...mapGetters('config', {
			getDefaultConfigurationValueByName: 'getDefaultConfigurationValueByName',
		}),
		...mapGetters('applicationState', {
			getFormGlobalInputsStyleConfig: 'getFormGlobalInputsStyleConfig',
			getUser: 'getUser',
		}),
		isIgnoreLocks() {
			if (window.__ability__ !== null && window.__ability__ !== undefined) {
				let can = window.__ability__.can('manage', this.enums.PERMISSIONS.BRANCH_CR_OWNER_BYPASS);
				if (can !== null && can !== undefined) {
					return can;
				} else {
					return false;
				}
			} else {
				return true;
			}
		},
		currentUserId() {
			return this.getUser?.id;
		},
		getActiveChangeRequests() {
			return this.getChangeRequests
				.filter((el) => {
					return (
						!el.branch.isActive &&
						el['status'] !== this.enums.CHANGE_REQUEST_STATUS.REJECTED &&
						el['status'] !== this.enums.CHANGE_REQUEST_STATUS.DEVELOPED
					);
				})
				.filter((el) => {
					return (
						this.isIgnoreLocks ||
						!this.currentUserId ||
						el.lockedByUserId === this.currentUserId ||
						(!el.lockedByUserId && el.branch.lockedByUserId === this.currentUserId) ||
						(!el.lockedByUserId && !el.branch.lockedByUserId)
					);
				}) //filter by owner
				.sort(
					(el1, el2) => Date.parse(el2['createdTimestamp']) - Date.parse(el1['createdTimestamp'])
				);
		},
		computedDisabled() {
			return this.$route.name === 'new-entity';
		},
		computedDisabledMessage() {
			if (this.$route.name === 'new-entity') {
				return this.$t('app.notification.CHANGE_REQUEST_SELECTION_DISABLED_DUE_TO_NEW_ENTITY_MODE');
			} else {
				return null;
			}
		},
		computedEnableFastPublishing() {
			return this.getDefaultConfigurationValueByName('enableFastProdPublishing') === 'Enabled';
		},
	},
	created() {
		EventBus.$on('rightPanelStateChange', (state) => {
			if (!state) {
				this.distributionDialog = false;
			}
		});
	},
	methods: {
		selectChangeRequest(changeRequestId) {
			if (changeRequestId != null) {
				this.$store.dispatch('versioning/selectChangeRequest', changeRequestId).then(() => {
					this.changeRequestSelectionMode = false;
					EventBus.$emit('selectChangeRequest', changeRequestId);
				});
			} else {
				this.$store.dispatch('versioning/deselectChangeRequest').then(() => {
					this.changeRequestSelectionMode = false;
					EventBus.$emit('selectChangeRequest', null);
				});
			}
		},
		deselectChangeRequest() {
			this.$store.dispatch('versioning/deselectChangeRequest');
			this.changeRequestSelectionMode = false;
		},
		switchFetchMode() {
			this.$store.dispatch('catalog/selectFetchMode', {
				mode: 'mergedBranch',
				modeId: this.getChangeRequestById(this.getSelectedChangeRequestId)['branchId'],
			});
		},
		handleBranchChangeRequestCreated(event) {
			this.creationDialog = false;
			this.selectChangeRequest(event.changeRequest.id);
		},
		handleDiscard() {
			this.creationDialog = false;
		},
		handleTestChangeRequest() {
			EventBus.$emit('testChangeRequest', this.getSelectedChangeRequest);
		},
	},
};
</script>

<style scoped></style>
