<template>
	<div>
		<entity-list
			permission-type="PricePlans"
			:auto-inject-actions="false"
			:parent-entity-id="parentEntityId"
			custom-creation-button
			:emit-entity-collection="true"
			@entityListRefreshed="handleEntityListRefreshed"
			:entity-table-config-name="
				isMvnoDish ? 'headersListPricePlanDataOnly' : 'headersListPricePlan'
			"
		>
			<template v-slot:customTableCol="{ entity, customHeader }">
				<template v-if="customHeader.value === 'suspendCharge'">
					<entity-money-field :value="handleSuspendFeeData(entity)"></entity-money-field>
				</template>
			</template>

			<template v-slot:customTableHeader>
				<div class="customTableHeaderSlot">
					<entity-secure-button
						:label="$t('app.buttonNames.tmo.CONFIGURATION_DUMPS')"
						:content-class="'hyperlink-btn'"
						@click="handleDialog()"
					/>
				</div>
			</template>
		</entity-list>

		<entity-dialog
			v-if="showDumpDialog"
			v-model="showDumpDialog"
			:title="$t('app.label.tmo.CONFIGURATION_DUMP')"
			content-class="px-5 pb-5"
			width="500"
			persistent
			@close="cancel"
		>
			<entity-banner
				v-if="!isValidate"
				:banner-text="$t(message)"
				:icon="globalIcons.label.alert"
				:icon-color="'#FF5260'"
				:banner-color="'#FFEAE9'"
				banner-width="100%"
			/>
			<entity-form
				v-if="!loading"
				ref="formCreate"
				details-fields-name="formPartnerViewDump"
				:input-entity="entity"
				:action-override="actionForm"
				:create-button-name="$t(`app.buttonNames.tmo.DUMP`)"
				@entityCreationDelegate="getDumpFile"
				@actionDiscardCreateEditEntity="cancel"
				@entity-updated="resetForm"
			>
				<template
					v-slot:custom.pricePlans="{
						label,
						disabled,
						readonly,
						errors,
						dense,
						outlined,
						filled,
						rounded,
						backgroundColor,
						setter,
						fieldBlur,
						simpleGetter,
						formField,
					}"
				>
					<entity-reference-field-autocomplete
						:value="simpleGetter(formField.value)"
						:items="pricePlans"
						:label="label"
						:readonly="readonly"
						:error-messages="errors"
						:dense="dense"
						:outlined="outlined"
						:filled="filled"
						:rounded="rounded"
						:background-color="backgroundColor"
						:disabled="isPricePlanFieldDisabled"
						multiple
						hide-refresh
						return-object
						@input="setter(formField, $event)"
						@blur="fieldBlur(formField)"
					/>
				</template>
				<template
					v-slot:custom.irgs="{
						label,
						disabled,
						readonly,
						errors,
						dense,
						outlined,
						filled,
						rounded,
						backgroundColor,
						setter,
						fieldBlur,
						simpleGetter,
						formField,
					}"
				>
					<entity-reference-field-autocomplete
						:value="simpleGetter(formField.value)"
						:items="irgs"
						:label="label"
						:readonly="readonly"
						:error-messages="errors"
						:dense="dense"
						:outlined="outlined"
						:filled="filled"
						:rounded="rounded"
						:background-color="backgroundColor"
						:disabled="isIrgsFieldDisabled"
						multiple
						hide-refresh
						return-object
						@input="setter(formField, $event)"
						@blur="fieldBlur(formField)"
					/>
				</template>
				<template
					v-slot:custom.operation="{
						label,
						disabled,
						readonly,
						errors,
						dense,
						outlined,
						filled,
						rounded,
						backgroundColor,
						setter,
						fieldBlur,
						simpleGetter,
						formField,
					}"
				>
					<entity-reference-field-autocomplete
						:value="simpleGetter(formField.value)"
						:items="operations"
						:label="label"
						:readonly="readonly"
						:error-messages="errors"
						:dense="dense"
						:outlined="outlined"
						:filled="filled"
						:rounded="rounded"
						:background-color="backgroundColor"
						hide-refresh
						return-object
						@input="setter(formField, $event)"
						@blur="fieldBlur(formField)"
					/>
				</template>
			</entity-form>
			<tmo-loader v-else :loading="loading" bigger></tmo-loader>
		</entity-dialog>
	</div>
</template>

<script>
import EntityList from '@/components/commons/EntityList';
import EntitySecureButton from '@/components/commons/security/access-control/EntitySecureButton';
import EntityMoneyField from '@/components/commons/EntityMoneyField';
import { MVNO_DISH_PARTNER } from '@/utils/mixins/enums/tmo/change-request-constants';
import EntityForm from '@/components/commons/EntityForm';
import EntityReferenceFieldAutocomplete from '@/components/commons/EntityReferenceFieldAutocomplete';
import EntityDialog from '@/components/commons/EntityDialog.vue';
import { EventBus } from '@/plugins/event-bus';
import { RepositoryFactory } from '@/utils/repository/RepositoryFactory';
import TmoLoader from '@/components/commons/tmo/TmoLoader.vue';
import { PRICE_PLAN_FORM_STATE } from '@/utils/mixins/enums/price/pricePlansEnum';
import { omit } from 'lodash-es';
import EntityBanner from '@/components/commons/EntityBanner.vue';
import { mapGetters } from 'vuex';

export default {
	name: 'PartnerPricingTloViewComponent',
	components: {
		EntityList,
		EntityDialog,
		EntityForm,
		TmoLoader,
		EntitySecureButton,
		EntityMoneyField,
		EntityReferenceFieldAutocomplete,
		EntityBanner,
	},
	props: {
		parentEntityId: {
			type: String,
		},
	},
	data() {
		return {
			showDumpDialog: false,
			actionForm: PRICE_PLAN_FORM_STATE.CREATE,
			pricePlans: [],
			irgs: [],
			loading: false,
			entity: {},
			operations: [
				{ id: 'LATEST', name: 'Dump Latest Intl Rate File' },
				{ id: 'ALL', name: 'Dump Latest Active and Pending Rate File' },
				{ id: 'irgLATEST', name: 'Dump Latest IRG Rate File', type: 'LATEST' },
				{ id: 'irgALL', name: 'Dump Latest Active and Pending IRG Rate File', type: 'ALL' },
			],
			isValidate: true,
			message: null,
			isPricePlanFieldDisabled: false,
			isIrgsFieldDisabled: false,
		};
	},
	computed: {
		...mapGetters('config', ['getSystemInfo']),
		isMvnoDish() {
			return this.parentEntityId === MVNO_DISH_PARTNER.ID;
		},
	},
	mounted() {
		this.fetchIrg();
		this.checkTaxExemption();
	},
	methods: {
		handleSuspendFeeData(entity) {
			const { suspend, suspendCharge } = entity ?? {};
			return suspend?.suspendFees ?? suspendCharge ?? 'none';
		},
		handleDialog() {
			this.resetValidation();
			this.showDumpDialog = true;
		},
		async fetchIrg() {
			try {
				this.loading = true;
				const { data: irgs } = await RepositoryFactory.get('repoIrgPricing').getIrgRates(
					this.parentEntityId
				);
				this.irgs = this.sortEntities(Object.values(irgs)).map((el) => ({
					...el,
					name: el[0]?.irg,
					id: el[0]?.irg,
				}));
			} catch (error) {
				EventBus.$emit('global-error', error);
			} finally {
				this.loading = false;
			}
		},
		sortEntities(irgs) {
			return irgs.sort((a, b) => {
				return Number(a?.[0]?.irg.slice(3)) - Number(b?.[0]?.irg?.slice(3));
			});
		},
		handleEntityListRefreshed(entity) {
			this.pricePlans =
				entity?.map((el) => {
					return { id: el.id, name: el.name };
				}) ?? [];
		},

		downloadIrg(entity) {
			this.loading = true;

			let url = `change-requests/export-irg-rates/${this.parentEntityId}?type=${entity.operation.type}&eventTypes=`;
			let irgPayload = {};
			if (entity?.irgs) {
				entity.irgs.forEach((irg) => {
					let irgTypes = omit(irg, ['id', 'name']);
					irgPayload[irg.name] = Object.values(irgTypes)?.map(
						(el) => `${el.ratingAcctNum}-${el.id}`
					);
				});
			}

			RepositoryFactory.get('repoAttachment')
				.downloadIrgTemplate(url, irgPayload, entity.operation.type)
				.then((response) => {
					if (response.headers.hasOwnProperty('x-message')) {
						this.message = 'app.error.NO_CONFIGURATION_FOR_DUMP_TYPE';
						this.isValidate = false;
					} else {
						this.downloadFile(response, 'Irg-Rates-template');
					}
				})
				.catch((error) => {
					EventBus.$emit('global-error', error);
				})
				.finally(() => {
					this.loading = false;
					if (this.isValidate) this.showDumpDialog = false;
				});
		},

		getDumpFile(entity) {
			let isTaxExemption = false;

			if (!entity.hasOwnProperty('operation')) {
				this.isValidate = false;
				this.message = 'app.error.NO_DUMP_TYPE';
			} else if (['irgLATEST', 'irgALL'].includes(entity?.operation?.id)) {
				if (!entity.hasOwnProperty('irgs') || !entity?.irgs?.length) {
					this.message =
						entity?.operation?.id === 'irgLATEST'
							? 'app.error.DUMP_LATEST_IRG_RATE_FILE_SLO'
							: 'app.error.DUMP_LATEST_ACTIVE_AND_PENDING_IRG_RATE_FILE_SLO';
					this.isValidate = false;
				}
				if (entity.hasOwnProperty('pricePlans') && entity?.pricePlans?.length) {
					this.message =
						entity?.operation?.id === 'irgLATEST'
							? 'app.error.DUMP_LATEST_IRG_RATE_FILE_PRICE_PLAN'
							: 'app.error.DUMP_LATEST_ACTIVE_AND_PENDING_IRG_RATE_FILE_PRICE_PLAN';
					this.isValidate = false;
				}
			} else if (['LATEST', 'ALL'].includes(entity?.operation?.id)) {
				if (entity.hasOwnProperty('irgs') && entity?.irgs?.length) {
					this.message =
						entity?.operation?.id === 'LATEST'
							? 'app.error.DUMP_LATEST_INTL_RATE_FILE_SLO'
							: 'app.error.DUMP_ACTIVE_AND_PENDING_RATE_FILE_SLO';
					this.isValidate = false;
				}
				if (!entity.hasOwnProperty('pricePlans') || !entity?.pricePlans?.length) {
					this.message =
						entity?.operation?.id === 'LATEST'
							? 'app.error.DUMP_LATEST_INTL_RATE_FILE_PRICE_PLAN'
							: 'app.error.DUMP_ACTIVE_AND_PENDING_RATE_FILE_PRICE_PLAN';
					this.isValidate = false;
				}
			}
			if (this.isValidate) {
				const downloadName = entity?.operation?.id;
				let url = `change-requests/export-roaming-rates/${
					this.parentEntityId
				}?type=${downloadName}&planIds=${entity?.pricePlans
					?.flatMap((plan) => plan.id)
					?.join(',')}`;
				if (entity?.operation?.id === 'taxExemptions') {
					isTaxExemption = true;
					url = 'partners/tax-exemptions/download?partnerId=' + this.parentEntityId;
				}
				if (['irgLATEST', 'irgALL'].includes(entity?.operation?.id)) {
					this.downloadIrg(entity);
					return;
				}
				if (
					(entity.operation &&
						entity?.pricePlans?.length &&
						['ALL', 'LATEST'].includes(entity.operation.id)) ||
					isTaxExemption
				) {
					this.loading = true;
					RepositoryFactory.get('repoAttachment')
						.downloadTemplate(url)
						.then((response) => {
							if (response.headers.hasOwnProperty('x-message')) {
								this.message = isTaxExemption
									? 'app.error.NO_CONFIGURATION_FOR_TAX_EXEMPTION_DUMP_TYPE'
									: 'app.error.NO_CONFIGURATION_FOR_DUMP_TYPE';
								this.isValidate = false;
							} else {
								this.downloadFile(response, 'International-Roaming-Rates-template');
							}
						})
						.catch((error) => {
							EventBus.$emit('global-error', error);
						})
						.finally(() => {
							this.loading = false;
							if (this.isValidate) {
								this.showDumpDialog = false;
								this.resetValidation();
							}
						});
				} else {
					EventBus.$emit('global-error', 'Select Type file and Price Plans');
				}
			}
		},
		downloadFile(response, filename) {
			const disposition = response.headers['content-disposition'];
			if (disposition && disposition.indexOf('attachment') !== -1) {
				const filenameRegex = /filename[^;=\n]*=((['"]).*?\2|[^;\n]*)/;
				const matches = filenameRegex.exec(disposition);
				if (matches !== null && matches[1]) {
					filename = matches[1].replace(/['"]/g, '');
				}
			}
			const url = window.URL.createObjectURL(
				new Blob([response.data], {
					type: 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet',
				})
			);
			const link = document.createElement('a');
			link.href = url;
			link.setAttribute('download', filename);
			document.body.appendChild(link);
			link.click();
		},
		cancel() {
			this.showDumpDialog = false;
			this.isPricePlanFieldDisabled = false;
			this.isIrgsFieldDisabled = false;
		},
		resetValidation() {
			this.isValidate = true;
			this.message = null;
		},

		checkTaxExemption() {
			const isTaxExemption = this.getSystemInfo?.toggleInfo?.toggleConfig.find(
				(el) => el.key === 'wizard.taxexemption.config.datadump.enabled'
			)?.value;
			if (isTaxExemption) {
				this.operations.push({ id: 'taxExemptions', name: 'Dump Latest Tax Exemptions' });
			}
		},

		resetForm(entity) {
			this.resetValidation();
			if (entity.hasOwnProperty('operation') && entity?.operation?.id === 'taxExemptions') {
				if (entity.hasOwnProperty('pricePlans')) {
					this.$delete(entity, 'pricePlans');
				}
				if (entity.hasOwnProperty('irgs')) {
					this.$delete(entity, 'irgs');
				}
				this.isPricePlanFieldDisabled = true;
				this.isIrgsFieldDisabled = true;
			} else {
				this.isPricePlanFieldDisabled = false;
				this.isIrgsFieldDisabled = false;
			}
		},
	},
};
</script>

<style scoped>
.customTableHeaderSlot {
	margin-left: 80%;
}
</style>
