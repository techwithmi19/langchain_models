<template>
	<div class="suspend-fee-roaming-rates">
		<entity-form
			ref="suspendFeeAndRoamingRatesForm"
			details-fields-name="formChangeRequestSuspendFeeAndRoamingRates"
			disable-actions
			:action-override="actionOverride"
			:input-entity="suspendFee"
			:dynamic-hide-and-nullify-config="hideNullifyConfig"
			@entity-updated-delta="handleEntityDelta"
			@entity-updated="handleEntityUpdated"
		>
			<template v-slot:formRowTitle="{ formRow }">
				<div class="suspend-fee-roaming-rates__banner d-flex">
					<p class="suspend-fee-roaming-rates tmo-typography-15px-medium">{{ formRow.title }}</p>

					<div class="ml-auto d-inline-flex">
						<entity-secure-button
							text
							color="error"
							icon-size="16"
							:label="$t('app.buttonNames.tmo.DELETE')"
							:icon-embedded="globalIcons.actions.delete"
							@click="showDialog()"
						>
						</entity-secure-button>
					</div>
				</div>
				<entity-banner
					v-if="formRow.name === 'suspendFee'"
					:banner-text="$t('app.label.tmo.SUSPEND_FEE_BANNER')"
				/>
			</template>
		</entity-form>

		<entity-dialog
			v-if="deleteEntityDialogVisible"
			v-model="deleteEntityDialogVisible"
			width="440"
			:title="$t('app.label.tmo.DELETE_PRICE_RATE')"
			@close="hideDialog"
		>
			<div class="entity-confirmation-dialog__confirm-dialog d-flex">
				<div class="entity-confirmation-dialog__confirm-dialog-content">
					<p
						class="entity-confirmation-dialog__confirm-dialog tmo-typography-13px-regular d-flex align-center"
					>
						{{ $t('app.pricing.tmo.DELETE_MESSAGE') }}
					</p>
					<div
						class="entity-confirmation-dialog__confirm-dialog-actions d-flex justify-space-between"
					>
						<div>
							<v-btn
								class="entity-confirmation-dialog__confirm-dialog mr-2"
								color="error"
								@click="onDelete"
							>
								{{ $t('app.dynamic.buttonNames.Delete') }}
							</v-btn>
						</div>
						<v-btn
							class="entity-confirmation-dialog__confirm-dialog outline"
							outlined
							@click="hideDialog"
						>
							{{ $t('app.dynamic.buttonNames.Cancel') }}
						</v-btn>
					</div>
				</div>
			</div>
		</entity-dialog>
	</div>
</template>

<script>
import EntityForm from '@/components/commons/EntityForm';
import EntityBanner from '@/components/commons/EntityBanner';
import EntitySecureButton from '@/components/commons/security/access-control/EntitySecureButton';
import EntityDialog from '@/components/commons/EntityDialog';
import { generateUniqueId } from '@/components/tmo/change-requests/PromiseIdsPoll';
import { WIZARD_ACTIONS } from '@/utils/mixins/enums/tmo/wizard-actions';
import { cloneDeep, isEmpty } from 'lodash-es';
import { mapGetters } from 'vuex';

export default {
	name: 'SuspendFeeAndRoamingRatesCreateModeComponent',
	components: {
		EntityBanner,
		EntityForm,
		EntitySecureButton,
		EntityDialog,
	},
	data() {
		return {
			payload: null,
			entity: null,
			showError: false,
			errorText: '',
			deleteEntityDialogVisible: false,
		};
	},
	computed: {
		...mapGetters('changeRequest', [
			'getChangeSetPayloadByAction',
			'getChangeSetPayloadsByAction',
			'getChangeRequest',
		]),
		suspendFee() {
			const upsertSuspendFeeRoamingRates = this.getChangeSetPayloadByAction(
				WIZARD_ACTIONS.UPSERT_SUSPEND_FEE_ROAMING_RATES
			);
			const suspendFeeData = upsertSuspendFeeRoamingRates?.suspendFee?.[0] ?? {};

			return { ...suspendFeeData };
		},
		actionOverride() {
			return isEmpty(this.suspendFee) ? 'create' : 'edit';
		},
		computedEntity() {
			return this.actionOverride === 'create' ? this.entity : this.payload;
		},
		isDisabled() {
			const upsertIntl = this.getChangeSetPayloadsByAction(WIZARD_ACTIONS.UPSERT_PRICE_PLAN) ?? [];
			return !!upsertIntl?.filter((x) => x.irpVoice || x.irpSms || x.irpData)?.length;
		},
		hideNullifyConfig() {
			return {
				validFrom: () => false,
			};
		},
	},
	methods: {
		showDialog() {
			this.deleteEntityDialogVisible = true;
		},
		hideDialog() {
			this.deleteEntityDialogVisible = false;
		},
		onDelete() {
			this.$store
				.dispatch(
					'changeRequest/deleteChangeSetByAction',
					WIZARD_ACTIONS.UPSERT_SUSPEND_FEE_ROAMING_RATES
				)
				.then(() => {
					this.entity = null;
					this.hideDialog();
					this.handlePostChangeRequest();
				});
		},
		handleEntityDelta({ entityDelta, formFieldValue }) {
			if (
				entityDelta !== undefined &&
				this.suspendFee !== null &&
				entityDelta[formFieldValue] !== this.suspendFee[formFieldValue]
			) {
				if (this.suspendFee[formFieldValue] === undefined && entityDelta[formFieldValue] === null) {
					return;
				}
				this.payload = cloneDeep(entityDelta);
			}
		},
		handleEntityUpdated(entity) {
			this.entity = cloneDeep(entity);
		},
		handleResetEntityDelta() {
			this.$refs.suspendFeeAndRoamingRatesForm.handleResetEntityDelta();
			this.payload = cloneDeep({});
		},

		handleUpdateSuspendFeeAndRoamingRates(isPostChangeRequest = true) {
			let entity = {};

			const changeRequestPayload = this.getChangeSetPayloadByAction(
				WIZARD_ACTIONS.UPSERT_SUSPEND_FEE_ROAMING_RATES
			);

			if (!isEmpty(this.computedEntity)) {
				entity = {
					...this.computedEntity,
				};
			}

			if (changeRequestPayload?.id) {
				const changeRequestSuspendFee = changeRequestPayload.suspendFee?.[0];

				let payload = {
					...changeRequestPayload,
					suspendFee: changeRequestSuspendFee
						? [{ ...changeRequestSuspendFee, ...entity }]
						: [{ ...entity }],
				};

				this.$store
					.dispatch('changeRequest/updateChangeSetAction', {
						action: WIZARD_ACTIONS.UPSERT_SUSPEND_FEE_ROAMING_RATES,
						payload,
					})
					.then(() => {
						isPostChangeRequest && this.handlePostChangeRequest();
					});
			} else {
				generateUniqueId().then((id) => {
					let payload = {
						id,
						suspendFee: [{ ...entity }],
					};

					this.$store
						.dispatch('changeRequest/addToChangeSet', {
							action: WIZARD_ACTIONS.UPSERT_SUSPEND_FEE_ROAMING_RATES,
							payload,
						})
						.then(() => {
							isPostChangeRequest && this.handlePostChangeRequest();
						});
				});
			}
		},
		handlePostChangeRequest() {
			this.$store
				.dispatch('changeRequest/postChangeRequest', {
					id: this.getChangeRequest.id,
					entity: this.getChangeRequest,
				})
				.then(() => {
					this.handleResetEntityDelta();
				});
		},
	},
};
</script>

<style lang="scss">
.suspend-fee-roaming-rates {
	&-error-banner {
		.theme--light.v-icon {
			color: #ff5260 !important;
		}
	}
	&-download {
		cursor: pointer;
		color: #0068ff;
		.v-icon {
			color: #0068ff;
		}
	}
}
</style>
