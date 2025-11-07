<template>
	<div class="tmo-mrc-gl-allocation-form">
		<entity-form
			ref="form"
			disable-controls
			details-fields-name="formMRCGLAllocation"
			:input-entity="glAllocation"
			:dynamic-hide-config="computedDynamicHideConfig"
			:action-override="actionOverride"
			:highlight-form-field-entity="highlightFormFieldEntity"
			@entity-updated="handleEntityUpdated"
		/>
		<entity-banner
			v-if="computedShowBanner"
			class="tmo-mrc-gl-allocation-form__banner tmo-typography-13px-regular"
			:banner-text="$t('app.label.tmo.SUSPEND_FEE_PRICE_PLAN_BANNER')"
		/>
		<entity-banner
			v-if="computedShowErrorBanner"
			class="tmo-mrc-gl-allocation-form__banner tmo-typography-13px-regular"
			icon-color="#FF5260"
			banner-color="#FFEAE9"
			:icon="globalIcons.result.alert"
			:banner-text="$t('app.label.tmo.SUSPEND_FEE_PRICE_PLAN_BANNER_ERROR_MESSAGE')"
		/>
	</div>
</template>

<script>
import EntityForm from '@/components/commons/EntityForm';
import EntityBanner from '@/components/commons/EntityBanner';
import { WIZARD_ACTIONS } from '@/utils/mixins/enums/tmo/wizard-actions';
import { cloneDeep, isEmpty } from 'lodash-es';
import { mapGetters } from 'vuex';
import { PRICING_ACTIONS } from '@/utils/mixins/enums/price/pricePlansEnum';

export default {
	name: 'MrcGlAllocationFormComponent',
	components: { EntityForm, EntityBanner },
	props: {
		step: {
			type: Number,
		},
		partnerPricePlan: {
			type: Object,
		},
	},
	data() {
		return {
			glAllocation: null,
			entity: null,
			highlightFormFieldEntity: null,
			UPSERT_PRICE: WIZARD_ACTIONS.UPSERT_PRICE_PLAN,
			isValid: true,
		};
	},
	computed: {
		...mapGetters('changeRequest', ['getChangeSetPayloadByActionAndId', 'getChangeRequest']),
		...mapGetters('pricing', ['getPricePlanId', 'isModifyPricePlan', 'getTariff']),
		actionOverride() {
			return isEmpty(this.glAllocation) ? 'create' : 'edit';
		},
		computedDynamicHideConfig() {
			return {
				data: ({ requireAllocation }) => !!requireAllocation,
				voice: ({ requireAllocation }) => !!requireAllocation,
				sms: ({ requireAllocation }) => !!requireAllocation,
			};
		},
		computedPricePlanPayload() {
			return this.getChangeSetPayloadByActionAndId(this.getPricePlanId, this.UPSERT_PRICE) ?? {};
		},
		computedShowBanner() {
			const requireAllocation =
				this.entity?.requireAllocation ?? this.glAllocation?.requireAllocation;
			return !requireAllocation;
		},
		computedShowErrorBanner() {
			return !this.isValid && !this.computedShowBanner;
		},
	},
	watch: {
		partnerPricePlan: {
			handler(pricePlan) {
				if (isEmpty(pricePlan)) return;

				this.initGlAllocationModel(pricePlan);
			},
			deep: true,
		},
	},
	created() {
		if (isEmpty(this.getPricePlanId) && !this.isModifyPricePlan) return;

		this.initGlAllocationModel();
	},
	methods: {
		initGlAllocationModel(pricePlan = null) {
			if (pricePlan) {
				const { data, sms, voice, requireAllocation } = pricePlan;
				const partnerPricePlan = cloneDeep({
					requireAllocation,
					data,
					voice,
					sms,
				});
				const upsertPricePlan = this.getChangeSetGlAllocation();

				this.highlightFormFieldEntity = partnerPricePlan;
				this.glAllocation = { ...partnerPricePlan, ...upsertPricePlan };
				return;
			}
			this.glAllocation = this.getChangeSetGlAllocation();
		},
		getChangeSetGlAllocation() {
			const { mrcGLAllocation } = this.computedPricePlanPayload;
			if (mrcGLAllocation) return cloneDeep(mrcGLAllocation);

			return {};
		},
		updateGLAllocation() {
			const glAllocation = this.createGlAllocationPayload();

			if (isEmpty(glAllocation)) {
				this.updateChangeRequest();
				return;
			}

			const valid = this.validateEntireMRCCharges(glAllocation);

			if (!valid) {
				this.isValid = false;
				return;
			}

			if (this.computedPricePlanPayload.id) {
				this.updateCurrentChangeSet(glAllocation);
				return;
			}

			this.addNewItemToChangeSet(this.getPricePlanId, glAllocation);
		},
		handleEntityUpdated(entity) {
			this.entity = cloneDeep(entity);
		},
		addNewItemToChangeSet(id, crPayload) {
			const action = {
				action: this.UPSERT_PRICE,
				payload: { id, ...this.getTariff, ...crPayload },
			};
			this.$store.dispatch('changeRequest/addToChangeSet', action).then(() => {
				this.updateChangeRequest();
			});
		},
		updateCurrentChangeSet(glAllocation) {
			const action = {
				action: this.UPSERT_PRICE,
				payload: cloneDeep({
					...this.computedPricePlanPayload,
					...this.getTariff,
					...glAllocation,
				}),
			};
			this.$store.dispatch('changeRequest/updateChangeSetAction', action).then(() => {
				this.updateChangeRequest();
			});
		},
		createGlAllocationPayload() {
			if (isEmpty(this.glAllocation) && isEmpty(this.entity)) {
				return { mrcGLAllocation: { requireAllocation: false, data: 0, sms: 0, voice: 0 } };
			}

			if (isEmpty(this.entity)) return {};

			const mrcGLAllocation = cloneDeep({
				...this.glAllocation,
				...this.entity,
				action: this.getAction(),
			});

			if (mrcGLAllocation.requireAllocation) {
				return { mrcGLAllocation };
			}

			return {
				mrcGLAllocation: {
					requireAllocation: false,
					data: 0,
					sms: 0,
					voice: 0,
					action: PRICING_ACTIONS.TERMINATE,
				},
			};
		},
		validateEntireMRCCharges(glAllocation) {
			const { mrcGLAllocation } = glAllocation;

			const formRef = this.$refs.form;
			if (formRef) {
				const valid = formRef.$refs.observer.flags.valid;

				if (!valid) return false;
			}

			if (mrcGLAllocation.requireAllocation) {
				const data = mrcGLAllocation.data ?? 0;
				const voice = mrcGLAllocation.voice ?? 0;
				const sms = mrcGLAllocation.sms ?? 0;

				return (parseFloat(data) + parseFloat(voice) + parseFloat(sms)).toFixed(2) === '100.00';
			}
			return true;
		},
		updateChangeRequest() {
			if (this.getChangeRequest.changeSet.length) {
				this.$store.dispatch('changeRequest/postChangeRequest', {
					id: this.getChangeRequest.id,
					entity: this.getChangeRequest,
				});
			}
		},
		getAction() {
			return this.partnerPricePlan?.requireAllocation
				? PRICING_ACTIONS.MODIFY
				: PRICING_ACTIONS.ADD;
		},
	},
};
</script>

<style lang="scss">
.tmo-mrc-gl-allocation-form {
	&__banner {
		border-radius: 6px !important;
		max-width: 33.333333% !important;

		.v-banner__wrapper {
			padding: 0 !important;
			border-bottom: none !important;
		}
	}
}
</style>
