<template>
	<v-container v-if="getChangeRequest" fluid class="tmo-change-request-details">
		<v-row>
			<v-col>
				<entity-details-view-header
					class="tmo-change-request-details__header no-print"
					:entity="getChangeRequest"
					:enable-history="false"
				>
					<template v-slot:status="{ entity: { status } }">
						<status-chips-component
							class="tmo-change-request-details__header-chip"
							:status-id="status"
							dictionary-type="ChangeRequestStatusDictionary"
						/>
					</template>
				</entity-details-view-header>
			</v-col>
		</v-row>
		<v-row>
			<v-col>
				<change-request-wizard-view-component
					:change-request="getChangeRequest"
					:partner="getCurrentPartner"
					:loading="loading"
					@submitChangeRequestSuccessfully="handleSubmitChangeRequestSuccessfully"
				/>
			</v-col>
		</v-row>

		<entity-confirmation-dialog
			:show-dialog="showExitConfirmationDialog"
			:confirmation-dialog-title="exitConfirmationTitle"
			:confirmation-message="exitConfirmationMessage"
			:disable-save-button="disableSaveButton"
			@saveDraft="saveDraft"
			@closePopup="closePopup"
			@closeAnyway="exitFromCr"
		/>
	</v-container>
	<entity-view-loader v-else />
</template>

<script>
import EntityDetailsViewHeader from '@/components/commons/EntityDetailsViewHeader';
import EntityViewLoader from '@/components/commons/EntityViewLoader';
import StatusChipsComponent from '@/components/commons/StatusChipsComponent';
import EntityConfirmationDialog from '@/components/commons/EntityConfirmationDialog';
import ConfirmRouteMixin from '@/utils/mixins/ConfirmRouteMixin';
import { mapGetters } from 'vuex';

export default {
	name: 'ChangeRequestActionViewComponent',
	components: {
		StatusChipsComponent,
		EntityDetailsViewHeader,
		EntityViewLoader,
		EntityConfirmationDialog,
		ChangeRequestWizardViewComponent: () =>
			import('@/components/tmo/change-requests/wizard/ChangeRequestWizardViewComponent'),
	},
	mixins: [ConfirmRouteMixin],
	props: {
		id: {
			type: String,
		},
		modify: {
			type: Boolean,
		},
	},
	data() {
		return {
			loading: true,
		};
	},
	computed: {
		...mapGetters('changeRequest', ['getChangeRequest', 'getCurrentPartner', 'getCurrentStep']),
		...mapGetters('config', ['getSystemInfo']),
		...mapGetters('applicationState', ['getUser']),
		disableSaveButton() {
			// disable 'save' button, if it is new CR and first tab
			return this.getCurrentStep === 1 && !this.getChangeRequest.id;
		},
	},
	async created() {
		if (this.id && this.modify) {
			await this.fetchPartner(this.id);
			return;
		}
		if (this.id && !this.modify) {
			await this.fetch();
			return;
		}
		this.loading = false;
	},
	beforeDestroy() {
		this.$store.dispatch('changeRequest/clearChangeRequest');
		this.$store.commit('changeRequest/clearCurrentPartner');
		this.$store.commit('pricing/removePricePlanData');
		this.$store.dispatch('pricing/removeITAconfig');
		this.$store.commit('wizardState/clearErrors');
		this.$store.dispatch('offerings/clearOfferings');
		this.$store.dispatch('offerings/clearPartnerCamelSlo');
		this.$store.dispatch('promotion/setAllPromotionNames', []);
		this.$store.dispatch('permission/clearTabPermissions');
	},
	methods: {
		async fetchPartner(partnerId) {
			await this.$store.dispatch('changeRequest/fetchPartnerById', partnerId);

			if (this.getSystemInfo?.oosRestriction === 'true')
				await this.$store.dispatch('permission/fetchPartnerConfiguration', partnerId);
			this.loading = false;
		},
		async fetch() {
			await this.$store
				.dispatch('changeRequest/fetchChangeRequestById', this.id)
				.then(async ({ associatedPartner }) => {
					if (associatedPartner?.id) {
						await this.fetchPartner(associatedPartner.id);
					}
				});

			await this.$store.dispatch('wizardState/fetchChangeRequestErrors', this.id);
			this.loading = false;
		},
		handleSubmitChangeRequestSuccessfully(route) {
			this.routeTo = route;
		},
		async saveDraft() {
			await this.$store.dispatch('changeRequest/setSaveDraft', true);
			if (this.getUser.isSuperUser)
				await this.$store.dispatch('permission/updatePermission', this.getUser?.roleIds?.join(','));

			if (this.getChangeRequest?.id) {
				this.$store
					.dispatch('changeRequest/postChangeRequest', {
						id: this.getChangeRequest.id,
						entity: this.getChangeRequest,
					})
					.then(() => {
						this.confirmExitRoute();
					});
			}
		},
		async exitFromCr() {
			if (this.getUser.isSuperUser)
				await this.$store.dispatch('permission/updatePermission', this.getUser?.roleIds?.join(','));
			this.confirmExitRoute();
		},
	},
};
</script>

<style scoped lang="scss">
.tmo-change-request-details {
	&__header {
		justify-content: flex-start !important;

		&-chip {
			margin-left: 10px;
			font-size: 13px !important;
		}
	}
}
</style>
