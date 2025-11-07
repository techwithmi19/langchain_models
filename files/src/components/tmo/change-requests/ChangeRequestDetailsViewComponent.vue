<template>
	<v-container v-if="changeRequest" fluid class="tmo-change-request-details-view">
		<v-row>
			<v-col>
				<entity-details-view-header
					class="tmo-change-request-details-view__header"
					:entity="changeRequest"
					:enable-history="false"
				>
					<template v-slot:status="{ entity: { status } }">
						<status-chips-component
							class="tmo-change-request-details-view__header-chip"
							:status-id="status"
							dictionary-type="ChangeRequestStatusDictionary"
						/>
					</template>
				</entity-details-view-header>
			</v-col>
		</v-row>
		<v-row>
			<v-col>
				<change-request-expansion-view-component
					:change-request="changeRequest"
					:overrideType="overrideType"
					:showApprovalDialog="showApprovalDialog"
					fetch-data-on-created
					:validation-errors="validationErrors"
					:ignore-validation="ignoreValidation"
					@closeDialog="closeDialog"
					@triggerValidation="triggerValidation"
					@approvalValidation="approvalValidation"
					@updateChangeSet="fetch"
				/>
			</v-col>
		</v-row>
	</v-container>
	<entity-view-loader v-else />
</template>

<script>
import EntityDetailsViewHeader from '@/components/commons/EntityDetailsViewHeader';
import EntityViewLoader from '@/components/commons/EntityViewLoader';
import StatusChipsComponent from '@/components/commons/StatusChipsComponent';
import ChangeRequestExpansionViewComponent from '@/components/tmo/change-requests/panels/ChangeRequestExpansionViewComponent';
import { EventBus } from '@/plugins/event-bus';
import { mapGetters } from 'vuex';
import { RepositoryFactory } from '@/utils/repository/RepositoryFactory';

export default {
	name: 'ChangeRequestDetailsViewComponent',
	components: {
		StatusChipsComponent,
		EntityDetailsViewHeader,
		EntityViewLoader,
		ChangeRequestExpansionViewComponent,
	},
	props: {
		id: {
			type: String,
		},
		overrideType: {
			type: String,
		},
	},
	computed: {
		...mapGetters('config', ['getSystemInfo']),
	},
	data() {
		return {
			changeRequest: null,
			validationErrors: [],
			showApprovalDialog: false,
			ignoreValidation: true,
		};
	},
	async activated() {
		await this.fetch();

		await this.$store.dispatch('catalog/setContextEntity', {
			id: this.id,
			value: this.changeRequest,
		});
	},
	deactivated() {
		this.$store.dispatch('changeRequest/clearChangeRequest');
		this.$store.dispatch('promotion/setAllPromotionNames', []);
		this.$store.commit('changeRequest/clearCurrentPartner');
		this.$store.commit('wizardState/clearErrors');
	},
	methods: {
		async fetch(ignoreValidation = true) {
			this.showApprovalDialog = false;
			if (ignoreValidation) this.validationErrors = [];
			await this.$store
				.dispatch('changeRequest/fetchChangeRequestById', this.id)
				.then(async (changeRequest) => {
					this.changeRequest = changeRequest;
					this.ignoreValidation = ignoreValidation;
				});
		},
		async approvalValidation(isRevert = false) {
			if (this.changeRequest?.id) {
				RepositoryFactory.get('repoChangeRequestValidate')
					.validateChangeRequest(
						this.changeRequest?.id,
						true,
						this.getSystemInfo?.crValidationTimeout
					)
					.then(async ({ data: validationErrors }) => {
						validationErrors?.map((item) => {
							item.isServer = true;
							item.isRevert = item.level === 'ERROR' ? isRevert : false;
						});
						if (validationErrors && validationErrors.length) {
							await this.fetch();
							if (validationErrors.find((el) => el.level === 'ERROR' || el.level === 'WARNING')) {
								this.validationErrors = validationErrors;
								window.scrollTo(0, 0);
								if (validationErrors.every((el) => el.level === 'WARNING')) {
									this.showApprovalDialog = true;
								}
							}
						} else {
							this.validationErrors = [];
							EventBus.$emit('global-success', this.$t('app.label.tmo.VALIDATION_SUCCESSFUL'));
							const { data } = await RepositoryFactory.get('repoChangeRequestActions').approve(
								this.changeRequest?.id
							);
							await this.fetch();
							await this.$store.dispatch('changeRequest/setStatus', data.status);
						}
					})
					.catch((error) => {
						EventBus.$emit('global-errors', error);
					});
			}
		},
		triggerValidation(entity) {
			this.validationErrors = entity;
		},
		closeDialog() {
			this.showApprovalDialog = false;
		},
	},
};
</script>

<style scoped lang="scss">
.tmo-change-request-details-view {
	&__header {
		justify-content: flex-start !important;

		&-chip {
			margin-left: 10px;
			font-size: 13px !important;
		}
	}
}
</style>
