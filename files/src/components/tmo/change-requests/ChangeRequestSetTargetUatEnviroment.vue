<template>
	<v-container fluid>
		<v-row>
			<v-col>
				<div v-for="environment of enviroments" :key="environment.id">
					<v-checkbox
						v-if="environment?.id !== 'Stop Extracts'"
						dense
						:input-value="environment.value"
						:disabled="!computedIsUserAvailableToChangeFields || disabledUatCheckbox"
						class="adjustLineHeight"
						@change="handleToggleEnviromentItem($event, environment)"
					>
						<template v-slot:label>
							<div>
								<div class="d-flex flex-row align-center">
									{{ environment.id }}
								</div>
							</div>
						</template>
					</v-checkbox>
					<v-switch
						v-else
						v-model="environment.value"
						dense
						color="primary"
						inset
						:label="environment.id"
						:disabled="!computedIsUserAvailableToChangeFields"
						class="ml-2 stopSwitch"
						@change="handleToggleEnviromentItem($event, environment)"
					/>
				</div>
				<span v-if="computedUatCounts?.length"
					>{{
						$t('app.label.tmo.ENVIROMENTS_SELECTED', {
							selectedUatCount: computedUatCounts?.length,
						})
					}}
				</span>
				<entity-banner
					v-if="currentMessage?.message"
					class
					:banner-text="currentMessage?.message"
					:link-text="linkText"
					:icon="globalIcons.result.alert"
					:icon-color="'#FF5260'"
					:banner-color="'#FFEAE9'"
					@handleClick="uncheckUat"
					banner-width="100%"
				/>
				<v-row class="mt-5 mb-5">
					<entity-secure-button
						color="primary"
						icon-size="16"
						:label="$t('app.buttonNames.Confirm')"
						:disabled="!isTargetUatRole"
						@click="handleSetTargetUat()"
					/>
					<cancel-action-button class="mr-3 ml-2" @cancelAction="handleCloseDialog" />
				</v-row>
			</v-col>
		</v-row>
		<entity-dialog
			v-model="stopExtractDialog"
			:title="$t('app.label.WARNING')"
			width="600"
			@close="stopExtractDialog = false"
			:darkBackground="true"
			:show-bottom="true"
		>
			<div class="entity-confirmation-dialog__confirm-dialog d-flex">
				<div class="entity-confirmation-dialog__confirm-dialog-content">
					<div
						class="entity-confirmation-dialog__confirm-dialog tmo-typography-13px-regular ml-1 align-center"
					>
						<div>{{ $t('app.label.tmo.STOP_FUTURE_EXTRACTS') }}</div>
						<div>{{ $t('app.label.tmo.PROCEED') }}</div>
					</div>
				</div>
			</div>
			<v-row class="mt-5 mb-5">
				<entity-secure-button
					color="primary"
					icon-size="16"
					:label="$t('app.buttonNames.Confirm')"
					@click="handleSetTargetUat(true)"
				/>
				<cancel-action-button class="mr-3 ml-2" @cancelAction="stopExtractDialog = false" />
			</v-row>
		</entity-dialog>
	</v-container>
</template>

<script>
import CancelActionButton from '@/components/commons/utils/CancelActionButton';
import EntityBanner from '@/components/commons/EntityBanner.vue';
import { EventBus } from '@/plugins/event-bus';
import EntityDialog from '@/components/commons/EntityDialog';
import EntitySecureButton from '@/components/commons/security/access-control/EntitySecureButton';
import { mapGetters } from 'vuex';
import { PERMISSION_KEYS_ENUM } from '@/utils/mixins/enums/permissions/permissionKeysEnum';
import { RepositoryFactory } from '@/utils/repository/RepositoryFactory';

export default {
	name: 'ChangeRequestSetTargetUatEnviroment',
	components: {
		CancelActionButton,
		EntityBanner,
		EntityDialog,
		EntitySecureButton,
	},
	mixins: [],
	props: {
		id: {
			type: String,
		},
		modify: {
			type: Boolean,
		},
		uatDialog: {
			type: Boolean,
			default: false,
		},
	},
	watch: {
		uatDialog: {
			async handler(value) {
				if (!value) {
					await this.getEnvironmentList();
				}
			},
		},
		enviroments: {
			handler() {
				this.linkText = '';
				this.currentMessage = {};
				if (this.computedUatCounts?.length > 0 && this.computedStopExtracts) {
					this.handleUpdateMessagens(this.$t('app.label.tmo.STOP_EXTRACTS'), true);
					this.linkText = this.$t('app.label.tmo.REMOVE_UAT_SELECTION');
				}
			},
			deep: true,
		},
	},
	data() {
		return {
			loading: true,
			isStopAvailable: false,
			enviroments: [],
			TARGET_UAT_ENVIRONMENT: PERMISSION_KEYS_ENUM.TARGET_UAT_ENVIRONMENT,
			currentMessage: {},
			linkText: '',
			isUpdate: false,
			stopExtractDialog: false,
		};
	},
	computed: {
		...mapGetters('changeRequest', ['getChangeRequest', 'getCurrentPartner', 'getCurrentStep']),
		...mapGetters('config', ['getSystemInfo']),
		...mapGetters('permission', ['isUserAllowedToClickButton']),
		...mapGetters('applicationState', ['getUser']),

		computedUatCounts() {
			return this.enviroments?.filter((el) => el?.value && el?.id !== 'Stop Extracts');
		},

		computedSelectedUats() {
			return this.enviroments?.filter((el) => el?.value);
		},

		computedStopExtracts() {
			return this.enviroments?.find((el) => el?.id === 'Stop Extracts')?.value;
		},
		computedIsUserAvailableToChangeFields() {
			return this.isTargetUatRole
				? this.isUserAllowedToClickButton(this.TARGET_UAT_ENVIRONMENT, null, null)
				: false;
		},
		disabledUatCheckbox() {
			return this.computedStopExtracts && !this.computedUatCounts?.length;
		},
		isTargetUatRole() {
			return this.getUser?.roleNames?.includes('PCW Set Target UAT Environment');
		},
	},
	async created() {
		await this.getEnvironmentList();
	},
	beforeDestroy() {},
	methods: {
		handleToggleEnviromentItem(event, environment) {
			this.enviroments = this.enviroments.map((el) => {
				if (el?.id === environment.id) {
					el.value = event;
					this.isUpdate = true;
					this.currentMessage = {};
				}
				return el;
			});
			this.isStopAvailable = true;
		},

		async handleSetTargetUat(isStopExtract = false) {
			let flag = true;
			this.linkText = '';
			this.currentMessage = {};
			if (this.computedUatCounts?.length > 0 && this.computedStopExtracts) {
				this.handleUpdateMessagens(this.$t('app.label.tmo.STOP_EXTRACTS'), true);
				this.linkText = this.$t('app.label.tmo.REMOVE_UAT_SELECTION');
				flag = false;
			}

			if (this.computedSelectedUats?.length === 0 && !this.computedStopExtracts) {
				this.handleUpdateMessagens(this.$t('app.label.tmo.UAT_NOT_SELECTED'), true);
				flag = false;
			}
			if (flag) {
				if (this.computedSelectedUats?.[0]?.id === 'Stop Extracts' && !isStopExtract) {
					this.stopExtractDialog = true;
				} else {
					await this.saveUats(this.computedSelectedUats?.map((el) => el.id));
					if (isStopExtract) {
						EventBus.$emit('global-success', this.$t('app.label.tmo.STOP_CR_PRODUCTION_EXTRACTS'));
						this.stopExtractDialog = true;
					} else
						EventBus.$emit(
							'global-success',
							this.$t('app.label.tmo.TARGET_UAT_ENVIROMENT_COMMITED')
						);
					this.handleCloseDialog();
				}
			}
		},
		handleCloseDialog() {
			this.stopExtractDialog = false;
			this.$emit('handleDialog', false);
		},
		async saveUats(value) {
			await RepositoryFactory.get('repoChangeRequestActions').saveTargetEnvs({
				uatItems: value,
			});
		},
		handleUpdateMessagens(messageWarning, isWarning) {
			this.currentMessage = { message: messageWarning, isWarning: isWarning };
			this.isUpdate = false;
		},
		uncheckUat() {
			this.enviroments = this.enviroments.map((item) => {
				return { id: item.id, value: item.id === 'Stop Extracts' };
			});
		},
		async getEnvironmentList() {
			const { data } = await RepositoryFactory.get('repoChangeRequestActions').getTargetEnvs();

			this.enviroments = this.getSystemInfo?.mwInfo?.targetUatEnvs?.map((el) => ({
				id: el,
				value: data?.uatItems?.includes(el),
			}));
		},
	},
};
</script>

<style scoped lang="scss">
@import '~@/assets/styles/common/colors.scss';

.warning-message {
	color: $amarant;
}

.adjustLineHeight {
	margin-bottom: -12px;
}

::v-deep(.stopSwitch.v-input--switch.v-input--is-disabled:not(.v-input--is-dirty)
		.v-input--switch__track) {
	color: gray !important;
}
</style>
