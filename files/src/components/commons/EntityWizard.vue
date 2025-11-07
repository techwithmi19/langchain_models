<template>
	<div>
		<v-stepper v-model="innerStep" class="entity-wizard__stepper">
			<v-stepper-header class="entity-wizard__header" v-if="!hideHeader">
				<template v-for="(stepItem, index) in computedSteps">
					<v-stepper-step
						:key="index"
						:class="getChangeRequestId ? 'entity-wizard__stepper-step' : ''"
						:step="stepItem.step"
						:color="handleColor(stepItem)"
						:complete="handleComplete(stepItem)"
						:rules="handleRules(stepItem)"
						@click.native="handleStep(stepItem.step)"
						>{{ stepItem.title }}</v-stepper-step
					>
					<v-divider
						v-if="computedSteps.length - 1 !== index"
						:key="`${index}_divider`"
					></v-divider>
				</template>
			</v-stepper-header>
			<v-stepper-items v-for="(contentItem, index) in computedSteps" :key="index">
				<v-stepper-content :step="contentItem.step">
					<entity-banner
						v-if="isRestrictedPartner"
						class="mb-2"
						banner-width="100%"
						:icon="globalIcons.result.alert"
						:icon-color="'#FF5260'"
						:banner-color="'#FFEAE9'"
						:banner-text="$t('app.error.TAB_RESTRICTION')"
					/>
					<entity-banner
						v-if="isPoolingGroupRestricted"
						:banner-text="$t('app.error.POOLING_GROUP_RESTRICTION')"
						:icon="globalIcons.label.alert"
						:icon-color="'#FF5260'"
						:banner-color="'#FFEAE9'"
					/>
					<slot :name="contentItem.name" :step="innerStep" :index="index" />
				</v-stepper-content>
			</v-stepper-items>

			<div class="entity-wizard__buttons d-flex align-center justify-end py-4 pr-8">
				<secondary-button class="mr-8" :disabled="hasLoading" @click="handleCancel">
					{{ $t('app.dynamic.buttonNames.Close') }}
				</secondary-button>

				<div class="d-flex">
					<secondary-button
						v-if="!hideBack"
						class="mr-2"
						:disabled="firstStep || hasLoading || disabledBack"
						@click="handleBack"
					>
						{{ $t('app.dynamic.buttonNames.Back') }}
					</secondary-button>
					<v-btn
						v-if="innerStep !== steps.length"
						:disabled="hasLoading || disabledNext"
						color="primary"
						@click="handleNext"
					>
						{{ $t('app.dynamic.buttonNames.Next') }}
					</v-btn>
					<template v-else>
						<v-btn
							v-if="innerStep === this.summaryStep"
							class="mr-2"
							:loading="loadingValidation"
							:disabled="isEditLocked || disabled"
							color="success"
							@click="handleValidate"
						>
							{{ $t('app.dynamic.buttonNames.Validate') }}
						</v-btn>
						<entity-secure-button
							v-if="innerStep === this.summaryStep"
							color="primary"
							:permission-key="CR_SUBMIT"
							:loading="loadingSubmit"
							:disabled="disabled || disabledSubmit"
							:label="$t('app.dynamic.buttonNames.Submit')"
							@click="handleSubmit"
						>
						</entity-secure-button>
						<v-btn
							v-else-if="steps.length === 1 && actionOverride === 'create'"
							color="primary"
							:disabled="disabledCreate"
							@click="handleCreate"
						>
							{{ $t('app.dynamic.buttonNames.Create') }}
						</v-btn>
						<v-btn
							v-else
							:disabled="disabledSave"
							:loading="saveButtonLoading"
							color="primary"
							@click="handleSave"
						>
							{{ $t('app.dynamic.buttonNames.Save') }}
						</v-btn>
					</template>
				</div>
			</div>
		</v-stepper>
	</div>
</template>

<script>
import SecondaryButton from '@/components/commons/utils/SecondaryButton';
import { mapGetters } from 'vuex';
import EntitySecureButton from '@/components/commons/security/access-control/EntitySecureButton';
import { PERMISSION_KEYS_ENUM } from '@/utils/mixins/enums/permissions/permissionKeysEnum';
import EntityBanner from '@/components/commons/EntityBanner';

export default {
	name: 'EntityWizard',
	components: {
		EntitySecureButton,
		SecondaryButton,
		EntityBanner,
	},
	props: {
		steps: {
			type: Array,
		},
		disabledNext: {
			type: Boolean,
			default: false,
		},
		hideHeader: {
			type: Boolean,
			default: false,
		},
		hideBack: {
			type: Boolean,
			default: false,
		},
		disabledCreate: {
			type: Boolean,
			default: false,
		},
		disabledSave: {
			type: Boolean,
			default: false,
		},
		saveButtonLoading: {
			type: Boolean,
			default: false,
		},
		step: {
			type: Number,
		},
		pure: {
			type: Boolean,
			default: false,
		},
		actionOverride: {
			type: String,
		},
		customTabName: {
			type: String,
		},
		summaryStep: {
			type: Number,
			default: 10,
		},
		disabledSubmit: {
			type: Boolean,
			default: false,
		},
		disabledBack: {
			type: Boolean,
			default: false,
		},
		disabledSteps: {
			type: Boolean,
			default: false,
		},
	},
	data() {
		return {
			innerStep: 1,
			valid: false,
			loadingValidation: false,
			loadingSubmit: false,
			disabled: false,
			CR_SUBMIT: PERMISSION_KEYS_ENUM.CR_SUBMIT,
		};
	},
	computed: {
		...mapGetters('changeRequest', ['getChangeRequest', 'getCurrentPartner']),
		...mapGetters('loadingState', ['hasLoading']),
		...mapGetters('wizardState', ['getAllErrors']),
		...mapGetters('permission', ['isEditLocked', 'getPartnerRestrictionList']),
		...mapGetters('pricing', ['getPoolGroupRestricted']),
		computedSteps() {
			return this.steps || [];
		},
		notLastStep() {
			return this.innerStep < this.steps.length;
		},
		firstStep() {
			return this.innerStep === 1;
		},
		getChangeRequestId() {
			return this.getChangeRequest && this.getChangeRequest.id !== undefined;
		},
		isRestrictedPartner() {
			const tabName = this.customTabName ?? this.steps[this.innerStep - 1]?.tabRestriction;

			return (
				this.getPartnerRestrictionList?.partnerId === this.getCurrentPartner?.id &&
				this.getPartnerRestrictionList?.tabs?.find((x) => x.name === tabName)?.disable
			);
		},
		isPoolingGroupRestricted() {
			return this.getPoolGroupRestricted;
		},
	},
	watch: {
		step(newStep) {
			if (this.pure) {
				this.innerStep = newStep;
			}
		},
	},
	methods: {
		handleCancel() {
			this.$emit('cancelClick');
		},
		handleBack() {
			if (this.innerStep > 1) {
				const prevStep = this.innerStep;
				const nextStep = this.innerStep - 1;

				if (!this.pure) {
					this.innerStep -= 1;
				}

				this.$emit('changeStep', { nextStep, prevStep });
			}
		},
		handleNext() {
			if (this.notLastStep) {
				const prevStep = this.innerStep;
				const nextStep = this.innerStep + 1;

				if (!this.pure) {
					this.innerStep += 1;
				}

				this.$emit('changeStep', { nextStep, prevStep });
			}
		},
		handleSave() {
			this.$emit('save');
		},
		handleCreate() {
			this.$emit('create');
		},
		handleSubmit() {
			this.loadingSubmit = true;
			this.disabled = true;
			this.$emit('submit');
		},
		handleStep(nextStep) {
			if (this.getChangeRequestId && !this.disabledSteps) {
				if (!this.pure && !this.disabledNext) {
					this.innerStep = nextStep;
				}
				this.$emit('changeStep', { nextStep });
			}
		},
		handleRules(step) {
			if (this.innerStep === step.step) {
				return [];
			}
			return step.rules;
		},
		handleComplete(step) {
			if (this.innerStep === step.step) {
				return false;
			}
			if (step?.complete) {
				const result = step.complete();
				return Boolean(result);
			}
			return false;
		},
		handleColor(step) {
			if (this.innerStep !== step.step && step?.complete) {
				const result = step.complete();
				return result ? 'green' : 'primary';
			}
		},
		handleValidate() {
			this.loadingValidation = true;
			this.disabled = true;
			this.$emit('validate');
		},
	},
};
</script>

<style scoped lang="scss">
.entity-wizard {
	&__buttons {
		border-top: 1px solid #d5dce3;

		&.cancel,
		&.back {
			color: #353c4e !important;
			border: 1px solid #d5dce3;
		}
	}

	&__header {
		box-shadow: inset 0 -1px 0 #d5dce3;
		height: auto !important;
	}

	&__stepper {
		box-shadow: 0 1px 5px rgb(4 11 23 / 4%), 0 5px 25px rgb(0 0 0 / 6%), 0 0 2px rgb(0 0 0 / 9%) !important;
		border-radius: 10px 10px 0 0 !important;

		&-step {
			cursor: pointer;
		}
	}
}
</style>
