<template>
	<div>
		<v-alert type="warning" elevation="1" border="left" colored-border>
			Beta functionality
		</v-alert>
		<template v-if="!createdQuote">
			<v-card class="pa-3" elevation="1">
				<v-row>
					<v-col class="d-flex flex-row align-center justify-space-between">
						<div class="d-flex">
							<div class="text-h6">{{ $t('app.quote.QUOTE_CREATION') }}</div>
							<div class="mx-2">
								<v-chip small label>
									{{ quoteValid ? $t('app.label.VALID') : $t('app.label.INVALID') }}
								</v-chip>
							</div>
						</div>
						<div>
							<v-btn color="primary" class="mr-2" @click="openQuoteDialog = true">
								{{ $t('app.quote.OPEN_QUOTE') }}
							</v-btn>
							<v-btn color="primary" @click="handleCreateQuote">
								{{ $t('app.quote.CREATE_QUOTE') }}
							</v-btn>
						</div>
					</v-col>
				</v-row>
				<v-row>
					<v-col cols="6">
						<entity-form
							details-fields-name="formCreateQuote"
							action-override="create"
							disable-actions
							@entity-updated-with-validators="handleQuoteUpdated"
						/>
					</v-col>
					<v-col cols="6">
						<configuration-json-editor v-model="quote" />
					</v-col>
				</v-row>
			</v-card>
		</template>
		<template v-else>
			<template v-if="createdQuote">
				<quote-renderer
					ref="quoteRenderer"
					:quote="createdQuote"
					:quote-id="createdQuote.id"
					:loading="loading"
					@cancel="handleCancelQuote"
					@reset="resetQuote"
					@patch="handlePatchQuote"
					@refresh="handleRefreshGetQuote"
					@close="handleCloseQuote"
				/>
			</template>
		</template>

		<entity-dialog v-model="openQuoteDialog" :title="$t('app.quote.OPEN_QUOTE')">
			<div v-if="openQuoteDialog" class="py-1">
				<v-text-field v-model="inputQuoteId" :label="$t('app.quote.QUOTE_ID')" filled rounded />
				<div>
					<v-btn color="primary" class="mr-2" @click="handleRefreshGetQuote(inputQuoteId)">
						{{ $t('app.label.OPEN') }}
					</v-btn>
					<secondary-button @click="discardOpenQuote">
						{{ $t('app.label.CANCEL_ACTION') }}
					</secondary-button>
				</div>
			</div>
		</entity-dialog>
	</div>
</template>

<script>
import cloneDeep from 'lodash-es/cloneDeep';
import EntityForm from '@/components/commons/EntityForm';
import ConfigurationJsonEditor from '@/components/commons/ConfigurationJsonEditor';
import { EventBus } from '@/plugins/event-bus';
import QuoteRenderer from '@/components/settings/environment/quote/QuoteRenderer';
import EntityDialog from '@/components/commons/EntityDialog';
import SecondaryButton from '@/components/commons/utils/SecondaryButton';

export default {
	name: 'RuntimeEnvironmentTesting',
	components: {
		SecondaryButton,
		EntityDialog,
		QuoteRenderer,
		ConfigurationJsonEditor,
		EntityForm,
	},
	props: {
		environment: {
			type: Object,
		},
		token: {
			type: String,
		},
	},
	data() {
		return {
			loading: false,
			quote: null,
			quoteValid: false,
			createdQuote: null,
			createdQuoteItemTree: null,
			showQuoteJSON: false,
			showQuoteItems: true,
			showAlertItems: false,
			openQuoteDialog: false,
			inputQuoteId: null,
		};
	},
	methods: {
		resetQuote() {
			this.$refs?.quoteRenderer?.init();
		},
		handleCloseQuote() {
			this.createdQuote = null;
		},
		handleQuoteUpdated(event) {
			this.quote = cloneDeep(event?.entity);
			this.quoteValid = !!event?.validation?.valid;
		},
		handleCreateQuote() {
			this.loading = true;
			if (this.quote && this.quoteValid) {
				this.axios
					.post(
						`${this.environment['publicGateway']}/quote-tmf-service/quoteManagement/v5/quote`,
						this.quote,
						{
							headers: {
								Authorization: `Bearer ${this.token}`,
								ExposeNotAppliedDiscounts: true,
							},
						}
					)
					.then((response) => {
						this.createdQuote = response.data;
						EventBus.$emit(
							'global-info',
							`Testing Quote with name ${response.data?.name} [${response.data?.id}] was created`
						);
					})
					.catch((error) => {
						EventBus.$emit('global-error', error);
					})
					.finally(() => {
						this.loading = false;
					});
			}
		},
		handlePatchQuote(event) {
			this.loading = true;
			this.axios
				.patch(
					`${this.environment['publicGateway']}/quote-tmf-service/quoteManagement/v5/quote/${event.id}`,
					event,
					{
						headers: {
							Authorization: `Bearer ${this.token}`,
							ExposeNotAppliedDiscounts: true,
						},
					}
				)
				.then((response) => {
					this.createdQuote = response.data;
					this.$nextTick(() => {
						this.$refs?.quoteRenderer?.init();
					});
				})
				.catch((error) => {
					EventBus.$emit('global-error', error);
					this.$nextTick(() => {
						this.$refs?.quoteRenderer?.init();
					});
				})
				.finally(() => {
					this.loading = false;
				});
		},
		handleCancelQuote() {
			this.loading = true;
			this.axios
				.post(
					`${this.environment['publicGateway']}/quote-tmf-service/quoteManagement/v5/quote/${this.createdQuote.id}/changeState`,
					{
						quoteId: this.createdQuote.id,
						sourceState: this.createdQuote.state,
						targetState: 'CANCELLED',
						stateChangeReason: 'CANC_REASON_001',
						stateChangeReasonDescription: 'PIM Testing Cancellation',
					},
					{
						headers: {
							Authorization: `Bearer ${this.token}`,
						},
					}
				)
				.then((response) => {})
				.catch((error) => {
					EventBus.$emit('global-error', error);
					this.$nextTick(() => {
						this.$refs?.quoteRenderer?.init();
					});
				})
				.finally(() => {
					this.quote = null;
					this.createdQuote = null;
					this.quoteValid = false;
					this.loading = false;
				});
		},
		handleRefreshGetQuote(quoteId) {
			if (quoteId) {
				this.loading = true;
				this.axios
					.get(
						`${this.environment['publicGateway']}/quote-tmf-service/quoteManagement/v5/quote/${quoteId}`,
						{
							headers: {
								Authorization: `Bearer ${this.token}`,
								ExposeNotAppliedDiscounts: true,
							},
						}
					)
					.then((response) => {
						this.createdQuote = response.data;
						this.$nextTick(() => {
							this.$refs?.quoteRenderer?.init();
						});
						this.discardOpenQuote();
					})
					.catch((error) => {
						EventBus.$emit('global-error', error);
						this.$nextTick(() => {
							this.$refs?.quoteRenderer?.init();
						});
					})
					.finally(() => {
						this.loading = false;
					});
			} else {
				EventBus.$emit('global-error', 'Quote Id is not specified');
			}
		},
		handleChangeQuoteState(targetState) {
			let sourceState = this.createdQuote.state;
			let payload;
			if (sourceState && targetState) {
				payload = {
					quoteId: this.createdQuote.id,
					sourceState: sourceState,
					targetState: targetState,
				};

				if (targetState === 'CANCELLED') {
					payload['stateChangeReason'] = 'CANC_REASON_001';
					payload['stateChangeReasonDescription'] = 'PIM Testing Cancellation';
				}
			}

			if (payload) {
				this.loading = true;
				this.axios
					.post(
						`${this.environment['publicGateway']}/quote-tmf-service/quoteManagement/v5/quote/${this.createdQuote.id}/changeState`,
						payload,
						{
							headers: {
								Authorization: `Bearer ${this.token}`,
								ExposeNotAppliedDiscounts: true,
							},
						}
					)
					.then((response) => {
						this.createdQuote = response.data;
						this.$nextTick(() => {
							this.$refs?.quoteRenderer?.init();
						});
					})
					.catch((error) => {
						EventBus.$emit('global-error', error);
						this.$nextTick(() => {
							this.$refs?.quoteRenderer?.init();
						});
					})
					.finally(() => {
						this.loading = false;
					});
			}
		},
		discardOpenQuote() {
			this.openQuoteDialog = false;
			this.inputQuoteId = null;
		},
	},
};
</script>

<style scoped></style>
