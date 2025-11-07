<template>
	<div class="slo-pricing-create-form">
		<template>
			<entity-banner
				class="mb-2"
				banner-width="100%"
				:icon="globalIcons.label.information"
				:icon-color="'#0068ff'"
				:banner-color="'#d6edff'"
				:banner-text="$t('app.label.tmo.FEE_TYPE_BANNER')"
			/>
			<div class="pt-5">
				<div class="tmo-typography-15px-medium">
					{{ $t('app.label.tmo.FEE_TYPE') }}
				</div>
				<entity-form-field
					filled
					rounded
					dense
					style="flex: 0 0 33.3%"
					input-class="tmo-generic-price-component__radio"
					:value="feeType"
					:form-field="feeTypeField"
					:disabled="checkPermission"
					@change="changeFeeType($event)"
				/>
			</div>
			<div class="pt-5 pb-5">
				<div class="tmo-typography-15px-medium">
					{{
						feeType === 'suspend'
							? $t('app.tab.tmo.SUSPEND_FEE_PARTNER_LEVEL')
							: $t('app.tab.tmo.DORMANCY_FEE_PARTNER_LEVEL')
					}}
				</div>
				<entity-form-field
					v-if="feeType === 'suspend'"
					filled
					rounded
					dense
					style="flex: 0 0 33.3%"
					input-class="tmo-generic-price-component__radio"
					:value="feeTypeLevel"
					:form-field="feeTypeLevelField"
					:disabled="checkPermission"
					@change="changeFeeTypeLevel($event)"
				/>
			</div>
			<entity-banner
				v-if="feeType === 'suspend'"
				class="mb-2"
				banner-width="100%"
				:icon="globalIcons.label.information"
				:icon-color="'#0068ff'"
				:banner-color="'#d6edff'"
				:banner-text="
					feeTypeLevel === 'partner'
						? $t('app.label.tmo.FEE_TYPE_PARTNER_BANNER')
						: $t('app.label.tmo.FEE_TYPE_PLAN_BANNER')
				"
			/>
			<tmo-price-type-wrapper
				:items="[suspendDormancyFee]"
				:selected-item-id="suspendDormancyFee.id"
				:show-chip="false"
				:tab-restriction="TAB_RESTRICTION_SUSPEND_DORMANCY"
				:show-delete-action="!isDeleted"
				@delete="onDelete"
			>
				<entity-form
					v-if="feeType === 'dormancy' || (feeType === 'suspend' && feeTypeLevel === 'partner')"
					ref="suspendDormancyFeeForm"
					disable-actions
					details-fields-name="formChangeRequestSuspendDormancyFeeConfiguration"
					:action-override="actionOverride"
					:input-entity="suspendDormancyFee"
					:dynamic-hide-and-nullify-config="hideConfig"
					:tab-restriction="TAB_RESTRICTION_SUSPEND_DORMANCY"
					@entity-updated-delta="handleEntityDelta"
					@entity-updated="handleEntityUpdated"
				/>
			</tmo-price-type-wrapper>
		</template>
	</div>
</template>

<script lang="ts">
import { Component, Vue } from 'vue-property-decorator';
import EntityForm from '@/components/commons/EntityForm.vue';
import EntityFormField from '@/components/commons/EntityFormField.vue';
import EntityBanner from '@/components/commons/EntityBanner.vue';
import { cloneDeep, isEmpty } from 'lodash-es';
import { WIZARD_ACTIONS } from '@/utils/mixins/enums/tmo/wizard-actions';
import { namespace } from 'vuex-class';
import {
	PERMISSION_KEYS_ENUM,
	TAB_RESTRICTION_KEYS,
} from '@/utils/mixins/enums/permissions/permissionKeysEnum';
import { generateUniqueId } from '@/components/tmo/change-requests/PromiseIdsPoll';
import TmoPriceTypeWrapper from '@/components/tmo/change-requests/wizard/price-plan/price-plan-wizard-steps/components/PriceTypeWrapper.vue';
import { ConfigurationFactory } from '@/utils/configuration/ConfigurationFactory';
import {
	FEE_TYPE_LEVEL,
	PRICE_PLAN_TYPE,
	SUSPEND_DORMANCY_FEE,
	SUSPEND_THRESHOLD_TYPE,
} from '@/utils/mixins/enums/price/pricePlansEnum';

const changeRequest = namespace('changeRequest');
const user = namespace('applicationState');
@Component({
	components: {
		EntityForm,
		EntityFormField,
		EntityBanner,
		TmoPriceTypeWrapper,
	},
})
export default class SuspendDormancyFeeCreateModeComponent extends Vue {
	public feeType = PRICE_PLAN_TYPE.SUSPEND;
	public feeTypeLevel = FEE_TYPE_LEVEL.PARTNER;

	public feeTypeField = null;
	public feeTypeLevelField = null;

	public isUpdated = false;

	public isDeleted = false;

	public payload;
	public entity;

	public TAB_RESTRICTION_SUSPEND_DORMANCY: string = TAB_RESTRICTION_KEYS.SUSPEND_DORMANCY_FEE;

	@changeRequest.Getter
	public getChangeSetPayloadByAction!: (action: string) => any;

	@changeRequest.Getter
	public getChangeRequest!: () => any;

	@user.Getter
	public getUser!: () => any;

	get suspendDormancyFee(): any {
		const suspendDormancyFeeData =
			this.getChangeSetPayloadByAction(WIZARD_ACTIONS.UPSERT_SUSPEND_DORMANCY_FEE) ?? {};
		if (!isEmpty(suspendDormancyFeeData)) {
			this.feeType = suspendDormancyFeeData?.feeType;
			this.feeTypeLevel = suspendDormancyFeeData?.feeTypeLevel;
		}
		return { ...suspendDormancyFeeData };
	}

	get actionOverride(): string {
		return isEmpty(this.suspendDormancyFee) ? 'create' : 'edit';
	}

	get hideConfig() {
		return {
			pricing: () => this.feeType === PRICE_PLAN_TYPE.DORMANCY,
			suspendThresholdDays: (entity) =>
				this.feeType === PRICE_PLAN_TYPE.DORMANCY &&
				entity?.pricing?.name === SUSPEND_THRESHOLD_TYPE.SUSPEND_DAYS,
		};
	}

	get checkPermission() {
		return !this.getUser?.permissions?.buttons?.includes(PERMISSION_KEYS_ENUM.PRICE_ADD);
	}

	created() {
		const fields = ConfigurationFactory.get('formFeeTypeConfiguration', 'ui');
		this.feeTypeField = fields.formRows[0].formRowCols[0].formFields[0];
		this.feeTypeLevelField = fields.formRows[0].formRowCols[0].formFields[1];
	}
	public changeFeeType(feeType) {
		this.isUpdated = true;
		this.feeType = feeType;
		if (this.isDeleted) {
			this.isDeleted = false;
		}
		const mrcValidation =
			feeType === PRICE_PLAN_TYPE.SUSPEND
				? 'required|min_value:0|max_value:9999|decimal:6'
				: 'min_value:0|max_value:9999|decimal:6';
		this.$refs.suspendDormancyFeeForm.editFieldConfiguration('mrc', 'vee', mrcValidation, false);
	}

	public changeFeeTypeLevel(feeTypeLevel) {
		if (this.isDeleted) {
			this.isDeleted = false;
		}
		this.isUpdated = true;
		this.feeTypeLevel = feeTypeLevel;
		if (feeTypeLevel === FEE_TYPE_LEVEL.PARTNER) {
			this.suspendDormancyFee.category = SUSPEND_DORMANCY_FEE.CATEGORY;
			this.suspendDormancyFee.codeTaxCategory = SUSPEND_DORMANCY_FEE.CODE_TAX_CATEGORY;
		}
	}

	public handleEntityDelta({ entityDelta, formFieldValue }) {
		if (this.isDeleted) {
			this.isDeleted = false;
		}
		if (
			entityDelta !== undefined &&
			this.suspendDormancyFee !== null &&
			entityDelta[formFieldValue] !== this.suspendDormancyFee[formFieldValue]
		) {
			if (
				this.suspendDormancyFee[formFieldValue] === undefined &&
				entityDelta[formFieldValue] === null
			) {
				return;
			}
			this.payload = cloneDeep(entityDelta);
		}
	}

	public handleEntityUpdated(entity) {
		this.isUpdated = true;
		this.entity = cloneDeep(entity);
	}

	public preparePayload() {
		let entity = {};
		let data = this.actionOverride === 'create' ? this.entity : this.payload;
		const changeRequestPayload = this.getChangeSetPayloadByAction(
			WIZARD_ACTIONS.UPSERT_SUSPEND_DORMANCY_FEE
		);

		if (!isEmpty(data)) {
			entity = {
				...data,
			};
		}
		if (
			isEmpty(entity) &&
			changeRequestPayload?.feeType === this.feeType &&
			changeRequestPayload?.feeTypeLevel === this.feeTypeLevel
		) {
			return;
		}
		if (changeRequestPayload?.id) {
			entity = { ...changeRequestPayload, ...entity };
		}

		entity.feeType = this.feeType;
		entity.feeTypeLevel = this.feeTypeLevel;

		if (this.feeType === PRICE_PLAN_TYPE.SUSPEND && this.feeTypeLevel === FEE_TYPE_LEVEL.PLAN) {
			entity.category = null;
			entity.codeTaxCategory = null;
			entity.suspendThresholdDays = null;
			entity.pricing = null;
			entity.mrc = null;
		} else {
			entity.category = SUSPEND_DORMANCY_FEE.CATEGORY;
			entity.codeTaxCategory = SUSPEND_DORMANCY_FEE.CODE_TAX_CATEGORY;
		}

		if (this.feeType === PRICE_PLAN_TYPE.SUSPEND && this.feeTypeLevel === FEE_TYPE_LEVEL.PARTNER) {
			entity.suspendThresholdDays = null;
			entity.pricing = null;
		}
		if (entity?.pricing?.id === SUSPEND_THRESHOLD_TYPE.SUBSCRIBER_COUNTS) {
			entity.suspendThresholdDays = null;
		}
		if (this.feeType === PRICE_PLAN_TYPE.DORMANCY) {
			entity.feeTypeLevel = null;
		}
		return entity;
	}

	public handleUpdateSuspendDormancyFee(isPostChangeRequest = true) {
		if (this.isDeleted) {
			this.handlePostChangeRequest();
			return;
		}
		let entity = this.preparePayload();
		if (isEmpty(entity) || !this.isUpdated) {
			return;
		}

		if (entity?.id) {
			this.$store
				.dispatch('changeRequest/updateChangeSetAction', {
					action: WIZARD_ACTIONS.UPSERT_SUSPEND_DORMANCY_FEE,
					payload: {
						...entity,
						id: entity?.id,
					},
				})
				.then(() => {
					isPostChangeRequest && this.handlePostChangeRequest();
				});
		} else {
			generateUniqueId().then((id) => {
				let payload = { id, ...entity };
				this.$store
					.dispatch('changeRequest/addToChangeSet', {
						action: WIZARD_ACTIONS.UPSERT_SUSPEND_DORMANCY_FEE,
						payload,
					})
					.then(() => {
						isPostChangeRequest && this.handlePostChangeRequest();
					});
			});
		}
	}

	public handlePostChangeRequest() {
		this.$store
			.dispatch('changeRequest/postChangeRequest', {
				id: this.getChangeRequest['id'],
				entity: this.getChangeRequest,
			})
			.then(() => {
				this.handleResetEntityDelta();
			});
	}

	handleResetEntityDelta() {
		this.isUpdated = false;
		this.payload = cloneDeep({});
	}

	onDelete() {
		this.isDeleted = true;
		this.feeType = PRICE_PLAN_TYPE.SUSPEND;
		this.feeTypeLevel = FEE_TYPE_LEVEL.PARTNER;
		this.$store.dispatch(
			'changeRequest/deleteChangeSetByAction',
			WIZARD_ACTIONS.UPSERT_SUSPEND_DORMANCY_FEE
		);
	}
}
</script>

<style scoped></style>
