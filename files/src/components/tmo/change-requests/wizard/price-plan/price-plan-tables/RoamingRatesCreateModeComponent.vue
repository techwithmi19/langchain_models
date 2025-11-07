<template>
	<div class="suspend-fee-roaming-rates">
		<v-col cols="8">
			<p class="suspend-fee-roaming-rates tmo-typography-15px-medium">
				{{ $t('app.label.tmo.INTERNATIONAL_ROAMING_PARAMETERS') }}
			</p>
			<div v-if="attachmentFile" class="d-flex justify-space-between">
				<div class="suspend-fee-roaming-rates-download" @click="downloadFile">
					<v-icon>{{ 'mdi-file-outline' }}</v-icon>
					<span>{{ attachmentFile.name }}</span>
				</div>
				<div>
					<span class="mr-2">{{ attachmentFile.size }}</span>
					<v-icon class="suspend-fee-roaming-rates-delete-icon" @click="deleteAttachment">{{
						'mdi-delete-outline'
					}}</v-icon>
				</div>
			</div>
			<version-import-form-component
				v-else
				accept=".csv, application/vnd.openxmlformats-officedocument.spreadsheetml.sheet, application/vnd.ms-excel"
				hide-buttons
				:label="$t('app.files.UPLOAD_INTERNATION_ROAMING_RATES')"
				:permission-key="ROAMING_UPLOAD"
				@addedFile="handleAddedFile"
				:disabled="isDisabled"
			/>
			<v-banner
				v-if="showError"
				class="suspend-fee-roaming-rates-error-banner"
				color="#FFEAE9"
				:icon="globalIcons.label.information"
				rounded
			>
				{{ errorText }}
			</v-banner>
		</v-col>
	</div>
</template>

<script>
import VersionImportFormComponent from '@/components/versioning/components/VersionImportFormComponent';
import { generateUniqueId } from '@/components/tmo/change-requests/PromiseIdsPoll';
import { WIZARD_ACTIONS } from '@/utils/mixins/enums/tmo/wizard-actions';
import { RepositoryFactory } from '@/utils/repository/RepositoryFactory';
import { cloneDeep, isEmpty } from 'lodash-es';
import { mapGetters } from 'vuex';
import { EventBus } from '@/plugins/event-bus';
import { PERMISSION_KEYS_ENUM } from '@/utils/mixins/enums/permissions/permissionKeysEnum';

export default {
	name: 'SuspendFeeAndRoamingRatesCreateModeComponent',
	components: {
		VersionImportFormComponent,
	},
	data() {
		return {
			payload: null,
			entity: null,
			attachmentFile: null,
			showError: false,
			errorText: '',
			ROAMING_UPLOAD: PERMISSION_KEYS_ENUM.ROAMING_UPLOAD,
			deleteEntityDialogVisible: false,
		};
	},
	computed: {
		...mapGetters('changeRequest', [
			'getChangeSetPayloadByAction',
			'getChangeSetPayloadsByAction',
			'getChangeRequest',
			'getCurrentPartner',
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
			return this.isModifyPartner
				? true
				: !!upsertIntl?.filter((x) => x.irpVoice || x.irpSms || x.irpData)?.length;
		},
		isModifyPartner() {
			return !isEmpty(this.getCurrentPartner);
		},
	},
	created() {
		const fileId = this.getChangeSetPayloadByAction(
			WIZARD_ACTIONS.UPSERT_SUSPEND_FEE_ROAMING_RATES
		).attachmentFileId;

		if (fileId) {
			RepositoryFactory.get('repoAttachment')
				.get(fileId)
				.then(({ data: file }) => {
					this.showError = false;
					if (file) {
						this.attachmentFile = file;
					}
				})
				.catch((error) => {
					this.showError = true;
					this.errorText = error.message ? error.message : error;
					EventBus.$emit('global-error', error);
				});
		}
	},
	methods: {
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
		handleAddedFile(event) {
			const file = new FormData();
			file.append('file', event);
			if (event) {
				RepositoryFactory.get('repoAttachment')
					.addAttachment(this.getChangeRequest.id, file, 'INTL_ROAMING')
					.then((response) => {
						this.showError = false;
						if (response.data) {
							this.attachmentFile = response.data;
						}
					})
					.catch((error) => {
						this.showError = true;
						this.errorText = error.message ? error.message : error;
						EventBus.$emit('global-error', error);
					});
			}
		},
		downloadFile() {
			RepositoryFactory.get('repoAttachment')
				.downloadAttachment(this.attachmentFile.id)
				.then((response) => {
					const url = window.URL.createObjectURL(new Blob([response.data]));
					const link = document.createElement('a');
					link.href = url;
					link.setAttribute('download', this.attachmentFile.name);
					document.body.appendChild(link);
					link.click();
				})
				.catch((error) => {
					EventBus.$emit('global-error', error);
				});
		},
		deleteAttachment() {
			RepositoryFactory.get('repoAttachment')
				.deleteAttachment(this.getChangeRequest.id, this.attachmentFile.id)
				.then((response) => {
					if (response.status === 200) {
						this.attachmentFile = null;
						this.showError = false;
						this.errorText = '';
					}
				})
				.catch((error) => {
					EventBus.$emit('global-error', error);
				});
		},
		handleUpdateSuspendFeeAndRoamingRates(isPostChangeRequest = true) {
			let entity = {};
			let attachmentFileId = this.attachmentFile?.id;

			const changeRequestPayload = this.getChangeSetPayloadByAction(
				WIZARD_ACTIONS.UPSERT_SUSPEND_FEE_ROAMING_RATES
			);

			if (!isEmpty(this.computedEntity)) {
				entity = {
					...this.computedEntity,
				};
			}

			if (!changeRequestPayload.attachmentFileId && this.attachmentFile) {
				attachmentFileId = this.attachmentFile.id;
			}

			const isAttachmentRemoved = changeRequestPayload.attachmentFileId && !this.attachmentFile;

			if (isAttachmentRemoved) {
				attachmentFileId = null;
			}

			const isTheSameAttachmentFileId = changeRequestPayload.attachmentFileId === attachmentFileId;

			if (isEmpty(entity) && isTheSameAttachmentFileId) {
				return;
			}

			if (changeRequestPayload?.id) {
				const changeRequestSuspendFee = changeRequestPayload.suspendFee?.[0];

				let payload = {
					...changeRequestPayload,
					suspendFee: changeRequestSuspendFee
						? [{ ...changeRequestSuspendFee, ...entity }]
						: [{ ...entity }],
				};

				if (this.attachmentFile || isAttachmentRemoved) {
					payload = { ...payload, attachmentFileId };
				}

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

					if (this.attachmentFile || isAttachmentRemoved) {
						payload = { ...payload, attachmentFileId };
					}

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
			this.$store.dispatch('changeRequest/postChangeRequest', {
				id: this.getChangeRequest.id,
				entity: this.getChangeRequest,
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
