<template>
	<div class="tmo-price-type-wrapper">
		<tmo-chip-group
			v-if="showChip"
			class="tmo-price-type-wrapper__chips"
			:permission-key="customPermissionKey || PRICE_ADD"
			:selected-item-id="selectedItemId"
			:items="convertedItems"
			:tab-restriction="tabRestriction"
			:loading="loading"
			:disable-add-button="checkDisableAddButton(disableAddButton)"
			@addButtonClick="showDialog('create')"
			@change="$emit('chipGroupChange', $event)"
		/>

		<div class="tmo-price-type-wrapper__header d-flex">
			<div class="tmo-typography-15px-medium">{{ heading }}</div>

			<div class="ml-auto d-inline-flex">
				<entity-secure-button
					v-if="showAction(showResetAction)"
					text
					color="primary"
					icon-size="16"
					:label="$t('app.buttonNames.tmo.RESET_CHANGES')"
					:tab-restriction="tabRestriction"
					:icon-embedded="globalIcons.actions.reset"
					@click="$emit('reset')"
				>
				</entity-secure-button>

				<entity-secure-button
					v-if="showAction(showDuplicateAction)"
					text
					color="primary"
					icon-size="16"
					:label="$t('app.buttonNames.tmo.DUPLICATE')"
					:icon-embedded="globalIcons.actions.duplicate"
					:tab-restriction="tabRestriction"
					:permission-key="customPermissionKey || PRICE_DUPLICATE"
					:disabled="isDisabled"
					@click="showDialog('duplicate')"
				>
				</entity-secure-button>

				<entity-secure-button
					v-if="showAction(showDeleteAction)"
					text
					color="error"
					icon-size="16"
					:label="$t('app.buttonNames.tmo.DELETE')"
					:icon-embedded="globalIcons.actions.delete"
					:tab-restriction="tabRestriction"
					:permission-key="customPermissionKey || PRICE_DELETE"
					@click="showDialog('delete')"
				>
				</entity-secure-button>
			</div>
		</div>

		<slot></slot>

		<entity-dialog
			v-if="createEntityDialogVisible"
			v-model="createEntityDialogVisible"
			width="440"
			:title="title"
			@close="hideDialog"
		>
			<entity-form
				:details-fields-name="createEntityDialogConfiguration"
				action-override="create"
				:default-values="computedDefaultCreateValues"
				:default-values-locked="false"
				:dynamic-disabled-config="computedDisableCreate"
				:min-date="minDate"
				:max-date="maxDate"
				@entityCreationDelegate="onEntityCreated"
				@actionDiscardCreateEditEntity="hideDialog"
			>
				<template
					v-slot:custom.pricingType="{
						label,
						disabled,
						readonly,
						errors,
						dense,
						outlined,
						filled,
						rounded,
						backgroundColor,
						fieldBlur,
						formField,
						simpleGetter,
						simpleSetter,
					}"
				>
					<entity-list-field
						:value="simpleGetter('pricingType')"
						:items="computedPricingTypeValues"
						:label="label"
						:disabled="disabled"
						:readonly="readonly"
						:error-messages="errors"
						item-value="value"
						item-text="text"
						:dense="dense"
						:outlined="outlined"
						:filled="filled"
						:rounded="rounded"
						:background-color="backgroundColor"
						@input="simpleSetter(formField.value, $event)"
						@blur="fieldBlur($event)"
					/>
				</template>
			</entity-form>
		</entity-dialog>

		<entity-dialog
			v-if="duplicateAction"
			v-model="duplicateAction"
			width="440"
			:title="title"
			@close="hideDialog"
		>
			<entity-form
				:details-fields-name="customDuplicateForm || 'formDuplicatePricePlan'"
				action-override="create"
				:default-values-locked="false"
				:min-date="minDate"
				:max-date="maxDate"
				ref="duplicateEntityDialog"
				:is-mid-cycle-rerates="midCycleFlag"
				@entity-updated="handleEntityUpdated"
				@input="checkValidation"
				@entityCreationDelegate="onDuplicateEntityCreated"
				@actionDiscardCreateEditEntity="hideDialog"
			/>
		</entity-dialog>

		<entity-dialog
			v-if="deleteEntityDialogVisible"
			v-model="deleteEntityDialogVisible"
			width="440"
			:title="deleteDialogTitle"
			@close="hideDialog"
		>
			<div class="entity-confirmation-dialog__confirm-dialog d-flex">
				<div class="entity-confirmation-dialog__confirm-dialog-content">
					<p
						class="entity-confirmation-dialog__confirm-dialog tmo-typography-13px-regular d-flex align-center"
					>
						{{
							deleteItemHeading
								? `${$t('app.pricing.tmo.DELETE_CONFIRMATION_MESSAGE')} ${deleteItemHeading}?`
								: `${$t('app.pricing.tmo.DELETE_MESSAGE')}`
						}}
					</p>
					<div
						class="entity-confirmation-dialog__confirm-dialog-actions d-flex justify-space-between"
					>
						<div>
							<v-btn
								class="entity-confirmation-dialog__confirm-dialog mr-2"
								color="error"
								@click="onDeleteClick"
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
import TmoChipGroup from '@/components/commons/tmo/ChipGroup';
import EntityDialog from '@/components/commons/EntityDialog';
import EntityForm from '@/components/commons/EntityForm';
import {
	DEFAULT_RATING,
	PRICE_PLAN_MODE,
	PRICE_PLAN_STATUSES,
	PRICE_PLAN_TYPE,
	PRICING_CATEGORY,
	PRICING_OPTIONS,
	ROAMING_TYPE,
} from '@/utils/mixins/enums/price/pricePlansEnum';
import EntitySecureButton from '@/components/commons/security/access-control/EntitySecureButton';
import { transformToNormalizedRecord } from '@/utils/helpers/transform.helper';
import EntityListField from '@/components/commons/EntityListField';
import { mapGetters } from 'vuex';
import moment from 'moment';
import Formatters from '@/utils/Formatters';
import { isEmpty } from 'lodash-es';
import { EventBus } from '@/plugins/event-bus';
import { PERMISSION_KEYS_ENUM } from '@/utils/mixins/enums/permissions/permissionKeysEnum';
import { isAfterMomentDay } from '@/utils/helpers/compare.helper';
import { i18n } from '@/plugins/vuetify';
import { MVNO_DISH_PARTNER } from '@/utils/mixins/enums/tmo/change-request-constants';
import { ROLE_LIST } from '@/utils/mixins/enums/tmo/common-constants';

// todo need to move this component to upper lever
export default {
	name: 'TmoPriceTypeWrapper',
	components: {
		TmoChipGroup,
		EntityDialog,
		EntityForm,
		EntitySecureButton,
		EntityListField,
	},
	props: {
		items: {
			type: Array,
			default: () => [],
		},
		itaPriceType: {
			type: String,
		},
		selectedItemId: {
			type: String,
		},
		customMessageError: {
			type: String,
		},
		heading: {
			type: String,
		},
		loading: {
			type: Boolean,
		},
		enableDeleteDates: {
			type: Boolean,
		},
		nbiotValidation: {
			type: Boolean,
		},
		customDuplicateForm: {
			type: String,
		},
		customPermissionKey: {
			type: String,
		},
		showDuplicateAction: {
			type: Boolean,
		},
		showDeleteAction: {
			type: Boolean,
		},
		customLatestDateValidation: {
			type: String,
		},
		minDate: {
			type: String,
		},
		isUsagetab: {
			type: Boolean,
			default: false,
		},
		showResetAction: {
			type: Boolean,
		},
		showChip: {
			type: Boolean,
			default: true,
		},
		createEntityDialogConfiguration: {
			type: String,
			default: 'formNewPricePlanRateGeneral',
		},
		disableAddButton: {
			type: Boolean,
			default: false,
		},
		partnerPricePlan: {
			type: Object,
		},
		pricingType: {
			type: String,
			validator: (type) => Object.values(PRICE_PLAN_TYPE).includes(type),
		},
		maxDate: {
			type: String,
		},
		tabRestriction: {
			type: String,
		},
		title: {
			type: String,
			default: i18n.t('app.label.tmo.CREATE_PRICE_RATE'),
		},
		deleteDialogTitle: {
			type: String,
			default: i18n.t('app.label.tmo.DELETE_PRICE_RATE'),
		},
		isMidCycleRerates: {
			type: Boolean,
			default: false,
		},
	},
	data() {
		return {
			createEntityDialogVisible: false,
			duplicateAction: false,
			deleteEntityDialogVisible: false,
			defaultDialogEntity: {
				type: Object,
			},
			modifyMode: PRICE_PLAN_MODE.MODIFY,
			createMode: PRICE_PLAN_MODE.CREATE,
			PRICE_ADD: PERMISSION_KEYS_ENUM.PRICE_ADD,
			PRICE_DUPLICATE: PERMISSION_KEYS_ENUM.PRICE_DUPLICATE,
			PRICE_DELETE: PERMISSION_KEYS_ENUM.PRICE_DELETE,
			midCycleFlag: false,
			isMidCycleAvailable: false,
		};
	},
	computed: {
		...mapGetters('dictionary', ['getDictionaryListValues']),
		...mapGetters('changeRequest', ['getCurrentPartner', 'getPartnerBilling']),
		...mapGetters('pricing', ['getITAType', 'getDataItemById']),
		...mapGetters('pricePlans', ['getIsConfigureDataOnly']),
		...mapGetters('config', ['getSystemInfo']),
		...mapGetters('applicationState', ['getUser']),
		deleteItemHeading() {
			if (this.items) return false;
			const items = transformToNormalizedRecord(this.items);
			return items[this.selectedItemId].heading;
		},
		computedDefaultCreateValues() {
			return {
				pricingType:
					this.items?.length && this.getCurrentPartner?.id === MVNO_DISH_PARTNER.ID
						? this.items?.[0]?.statuses?.[0]?.value
						: this.nbiotValidation
						? 'Non-Tiered'
						: 'Tier Pricing',
			};
		},
		computedPricingTypeValues() {
			if (
				this.pricingType === PRICE_PLAN_TYPE.MMS ||
				this.itaPriceType === PRICE_PLAN_TYPE.MMS ||
				((((this.itaPriceType === PRICE_PLAN_TYPE.VOICE ||
					this.itaPriceType === PRICE_PLAN_TYPE.SMS) &&
					this.getITAType === 'IMSI from CDR' &&
					this.partnerPricePlan?.defaultPlan) ||
					this.partnerPricePlan?.penaltyFee) &&
					this.getCurrentPartner?.itaPartner)
			) {
				return this.getDictionaryListValues('PricingCategory').filter((item) => {
					return PRICING_CATEGORY.STANDARD_PRICING.includes(item.value);
				});
			} else {
				const pricingCategory =
					this.pricingType === PRICE_PLAN_TYPE.MRC ? 'tierPricingCategory' : 'PricingCategory';

				return this.getDictionaryListValues(pricingCategory);
			}
		},
		computedDisableCreate() {
			return {
				pricingType: () =>
					this.items?.length && this.getCurrentPartner?.id === MVNO_DISH_PARTNER.ID
						? false
						: !this.nbiotValidation,
			};
		},
		convertedItems() {
			return this.items.map((item) => ({
				...item,
				heading: moment(item.heading).format(Formatters.DATE_FORMAT_VIEWONLY),
			}));
		},
		isDisabled() {
			if (
				this.getUser?.roleNames?.includes(ROLE_LIST.PCW_TAX_USER) ||
				this.getUser?.roleNames?.includes(ROLE_LIST.PCW_SUPER_USER) ||
				this.getUser?.roleNames?.includes(ROLE_LIST.PCW_TAX_APPROVER)
			) {
				return ![
					this.$t('app.pricing.tmo.MRC_PRICE'),
					this.$t('app.pricing.tmo.ACCESS_FEE'),
				].includes(this.heading);
			}
			return false;
		},
	},
	methods: {
		showDialog(mode) {
			if (mode === 'create') {
				this.createEntityDialogVisible = true;
			} else if (mode === 'duplicate') {
				this.duplicateAction = true;
				let isAllOvergae = false;
				if (this.itaPriceType) {
					const payloadData = this.getDataItemById(this.itaPriceType, this.selectedItemId);
					isAllOvergae = payloadData?.pricing?.some(
						(pricing) =>
							[PRICING_OPTIONS.ON_NET_PRICING, PRICING_OPTIONS.DOMESTIC_ROAMING].includes(
								pricing?.pricingType
							) &&
							!pricing.eventClassCostBand.every(
								(t) =>
									t.includes(DEFAULT_RATING.STANDARD_911) ||
									t.includes(DEFAULT_RATING.ROAMING_911) ||
									t.includes(DEFAULT_RATING.STANDARD_988) ||
									t.includes(DEFAULT_RATING.ROAMING_988)
							)
					);
				}
				const statusList = this.convertedItems.filter(
					(item) => item.id === this.selectedItemId
				)?.[0]?.statuses;
				const chipValue = statusList[1]?.text ?? statusList[0]?.text;
				const pricingType = this.convertedItems.filter(
					(item) => item.id === this.selectedItemId
				)?.[0]?.statuses?.[0]?.text;
				this.midCycleFlag =
					chipValue === PRICE_PLAN_STATUSES.ACTIVE &&
					this.isMidCycleRerates &&
					((isAllOvergae && pricingType === PRICING_CATEGORY.STANDARD_PRICING) ||
						[
							ROAMING_TYPE.INTL_VOICE,
							ROAMING_TYPE.INTL_DATA,
							ROAMING_TYPE.INTL_SMS,
							DEFAULT_RATING.DIRECTORY_ASSISTANCE,
							DEFAULT_RATING.ILD_VOICE_PRICING,
							DEFAULT_RATING.IRG_PRICING,
						].includes(this.heading));
			} else if (mode === 'delete') {
				this.deleteEntityDialogVisible = true;
			}
		},
		showAction(isEnable) {
			return this.getIsConfigureDataOnly ? isEnable && !this.isUsagetab : isEnable;
		},
		checkDisableAddButton(isDissable) {
			return this.getIsConfigureDataOnly ? isDissable || this.isUsagetab : isDissable;
		},
		hideDialog() {
			this.duplicateAction = false;
			this.createEntityDialogVisible = false;
			this.deleteEntityDialogVisible = false;
		},
		checkValidation() {
			if (this.isMidCycleRerates && this.$refs?.duplicateEntityDialog) {
				this.$refs.duplicateEntityDialog.editFieldConfiguration(
					'validFrom',
					'vee',
					'required',
					false
				);
			}
		},
		onEntityCreated(entity) {
			const dateAlreadyUsed = this.checkAlreadyUsedDate(entity);
			const isLatestExistingDate = this.checkIsLatestExistingDate(entity);

			if (isEmpty(dateAlreadyUsed) && isLatestExistingDate) {
				this.$emit('entityCreated', entity);
				this.createEntityDialogVisible = false;
			} else if (!isEmpty(dateAlreadyUsed)) {
				EventBus.$emit(
					'global-error',
					this.customMessageError || this.$t('app.error.DATE_ALREADY_USED_IN_PRICE_RATE')
				);
			} else if (!isLatestExistingDate) {
				EventBus.$emit(
					'global-error',
					this.customLatestDateValidation || this.$t('app.error.NOT_THE_LATEST_DATE')
				);
			}
		},
		handleEntityUpdated(entity) {
			if (entity.validFrom && this.isMidCycleRerates) {
				const allowedDates = this.$refs?.duplicateEntityDialog.$refs?.validFrom[0]?.allowedDates;
				this.isMidCycleAvailable = allowedDates(
					this.$moment(entity.validFrom).add(1, 'days').format(Formatters.DATE_FORMAT)
				);
			}
		},
		onDuplicateEntityCreated(entity) {
			this.checkMidCycleRerates(entity);
			const dateAlreadyUsed = this.checkAlreadyUsedDate(entity);
			const isLatestExistingDate = this.checkIsLatestExistingDate(entity);

			if (!isLatestExistingDate && !entity?.midCycleRerateFlag) {
				EventBus.$emit(
					'global-error',
					this.customLatestDateValidation || this.$t('app.error.NOT_THE_LATEST_DATE')
				);
			} else if (isEmpty(dateAlreadyUsed) && (isLatestExistingDate || this.isMidCycleRerates)) {
				this.$emit('duplicate', entity);
				this.duplicateAction = false;
			} else if (!isEmpty(dateAlreadyUsed)) {
				EventBus.$emit(
					'global-error',
					this.customMessageError || this.$t('app.error.DATE_ALREADY_USED_IN_PRICE_RATE')
				);
			}
		},
		onDeleteClick() {
			this.$emit('delete');

			this.hideDialog();
		},
		checkAlreadyUsedDate(entity) {
			return this.convertedItems.filter((chipItem) => {
				const checkDelete = this.enableDeleteDates
					? chipItem.statuses[0].value === PRICE_PLAN_STATUSES.DELETED
					: false;
				return (
					moment.utc(chipItem.heading).format(Formatters.DATE_FORMAT) ===
						moment.utc(entity.validFrom).format(Formatters.DATE_FORMAT) && !checkDelete
				);
			});
		},
		checkIsLatestExistingDate(entity) {
			if (isEmpty(this.convertedItems)) {
				return true;
			}
			const formattedValidFrom = this.$moment(entity.validFrom, Formatters.DATE_FORMAT).format(
				Formatters.DATE_FORMAT_VIEWONLY
			);

			return this.convertedItems?.every((chipItem) =>
				this.enableDeleteDates && chipItem.statuses[0].value === PRICE_PLAN_STATUSES.DELETED
					? true
					: isAfterMomentDay(formattedValidFrom, chipItem.heading)
			);
		},
		checkMidCycleRerates(entity) {
			moment?.tz?.setDefault(this.getSystemInfo?.timeZone);
			const billPeriodCloseDt = parseInt(this.getPartnerBilling?.billPeriodCloseDate);
			if (this.isMidCycleRerates) {
				let billPeriodCloseDate = 1;
				if (billPeriodCloseDt && billPeriodCloseDt < 28) {
					billPeriodCloseDate = billPeriodCloseDt + 1;
				}
				entity.midCycleRerateFlag = this.isMidCycleAvailable
					? this.isMidCycleAvailable
					: billPeriodCloseDate != moment(entity?.validFrom)?.date();
			}
		},
	},
};
</script>

<style scoped lang="scss">
.tmo-price-type-wrapper {
	&__chips {
		margin-bottom: 32px;
	}

	&__header {
		margin-bottom: 20px;
	}
}
</style>
