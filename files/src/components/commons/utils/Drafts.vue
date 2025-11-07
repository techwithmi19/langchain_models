<template>
	<div class="py-1">
		<template v-for="[idx, draft] of computedDrafts.entries()">
			<v-tooltip
				:key="draft.id"
				left
				:disabled="
					!!getSelectedChangeRequestId && draft.changeRequest.id === getSelectedChangeRequestId
				"
			>
				<template v-slot:activator="{ on }">
					<div v-on="on">
						<v-card
							color="smoke"
							elevation="0"
							:disabled="
								!getSelectedChangeRequestId || draft.changeRequest.id !== getSelectedChangeRequestId
							"
							class="py-2 px-3 my-1"
							:name="`open-draft-${draft.name}`"
							:aria-label="`open-draft-${draft.name}`"
							@click="openDraft(draft)"
						>
							<div class="body-1 black--text">{{ draft.name }}</div>
							<div class="body-2 blue-grey--text text--darken-2">
								<div>
									<span>{{ `${$t('app.label.TYPE')}: ` }}</span>
									<span class="text--primary">
										{{ $t(`app.dynamic.types.full.${draft.component.entityType}`) }}
									</span>
								</div>

								<div>
									<span>{{ `${$t('app.label.ACTION')}: ` }}</span>
									<span class="text--primary">
										{{ $t(draft.component.actionNameLocalizationKey) }}
									</span>
								</div>
								<div>
									<span>{{ `${$t('app.entity.CHANGE_REQUEST')}: ` }}</span>
									<span class="text--primary">
										{{ draft.changeRequest.name }}
									</span>
								</div>
							</div>
							<div class="py-3"></div>
						</v-card>
						<div
							class="d-flex flex-row justify-end align-center"
							style="
								position: relative !important;
								top: -20px !important;
								right: 5px !important;
								height: 0 !important;
							"
						>
							<v-btn
								icon
								small
								name="delete-draft"
								aria-label="delete-draft"
								@click.stop="initDeleteDraft(idx)"
							>
								<v-icon small>{{ globalIcons.actions.delete }}</v-icon>
							</v-btn>
						</div>
					</div>
				</template>
				<span v-if="!getSelectedChangeRequestId">
					{{ $t('app.error.NO_SELECTED_CHANGE_REQUEST') }}
				</span>
				<span v-else-if="draft.changeRequest.id !== getSelectedChangeRequestId">
					{{
						$t('app.error.DRAFT_IS_INCOMPATIBLE_WITH_CHANGE_REQUEST', {
							changeRequestName: draft.changeRequest.name,
						})
					}}
				</span>
			</v-tooltip>
		</template>

		<entity-dialog
			v-model="deletionConfirmationDialog"
			:title="$t('app.label.DELETE_DRAFT')"
			@close="cancelAndCloseDeleteDraft"
		>
			<template v-if="tempDraftToDeleteIdx >= 0 && tempDraftToDelete">
				<div class="pb-3 pl-1">
					{{
						$t('app.notification.PERMANENT_DELETION_WITH_NAME', {
							type: 'Local Draft',
							name: tempDraftToDelete.name,
						})
					}}
				</div>
				<div class="d-flex flex-row justify-start align-center pt-3 pb-1 pl-1">
					<v-btn color="primary" class="mr-2" @click="deleteDraft">
						{{ $t('app.label.DELETE_ACTION') }}
					</v-btn>
					<v-btn
						outlined
						text
						color=""
						class="mr-2"
						elevation="1"
						@click="cancelAndCloseDeleteDraft"
					>
						{{ $t('app.label.CANCEL_ACTION') }}
					</v-btn>
				</div>
			</template>
		</entity-dialog>
	</div>
</template>

<script>
import { EventBus } from '@/plugins/event-bus';
import cloneDeep from 'lodash-es/cloneDeep';
import find from 'lodash-es/find';
import set from 'lodash-es/set';

import { mapGetters } from 'vuex';
import EntityDialog from '@/components/commons/EntityDialog';

export default {
	name: 'Drafts',
	components: { EntityDialog },
	data() {
		return {
			drafts: [],
			deletionConfirmationDialog: false,
			tempDraftToDelete: null,
			tempDraftToDeleteIdx: null,
		};
	},
	computed: {
		...mapGetters('applicationState', {
			getUser: 'getUser',
			getGlobalSubTabs: 'getGlobalSubTabs',
		}),
		...mapGetters('versioning', {
			getSelectedChangeRequestId: 'getSelectedChangeRequestId',
		}),
		computedDrafts() {
			return this.drafts.filter((el) => {
				if (this.getUser?.name) {
					return el?.userName === this.getUser?.name;
				} else {
					return true;
				}
			});
		},
	},
	created() {
		this.drafts = localStorage.getItem('drafts') ? JSON.parse(localStorage.getItem('drafts')) : [];

		EventBus.$on('updateDrafts', (drafts) => {
			this.drafts = drafts;
		});

		EventBus.$on('cleanupDrafts', () => {
			this.drafts = [];
			localStorage.removeItem('drafts');
		});
	},
	methods: {
		openDraft(draft) {
			let componentTemp = cloneDeep(draft)['component'];
			let key = componentTemp['componentKey'];
			set(componentTemp, 'componentProps.defaultValues', draft.data);
			set(componentTemp, 'componentProps.defaultValuesLocked', false);
			set(componentTemp, 'componentProps.draftData', draft.data);
			componentTemp.componentKey = key;

			let tempTab = find(this.getGlobalSubTabs, ['componentKey', key]);

			if (!tempTab) {
				this.$store.dispatch('applicationState/addGlobalSubTab', componentTemp).then((_) => {
					this.$router.push({
						name: 'new-entity',
						params: {
							id: key,
						},
					});
				});
			} else {
				this.$router.push({
					name: 'new-entity',
					params: {
						id: key,
					},
				});
			}
		},
		initDeleteDraft(idx) {
			this.tempDraftToDeleteIdx = idx;
			this.tempDraftToDelete = this.drafts[idx];
			this.deletionConfirmationDialog = true;
		},
		deleteDraft() {
			this.drafts.splice(this.tempDraftToDeleteIdx, 1);
			localStorage.setItem('drafts', JSON.stringify(this.drafts));
			EventBus.$emit(
				'global-info',
				this.$t('app.label.DRAFT_IS_DELETED', {
					name: this.tempDraftToDelete['name'],
				})
			);
			this.cancelAndCloseDeleteDraft();
		},
		cancelAndCloseDeleteDraft() {
			this.deletionConfirmationDialog = false;
			this.tempDraftToDeleteIdx = null;
			this.tempDraftToDelete = cloneDeep(null);
		},
	},
};
</script>

<style scoped></style>
