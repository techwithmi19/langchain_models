<template>
	<v-card
		style="padding-left: 24px"
		class="d-flex flex-row align-center"
		elevation="0"
		height="64"
		@click="$emit('click')"
	>
		<template v-if="stepHasError(stepIndex)">
			<div>
				<v-icon color="red" class="mr-2">{{ globalIcons.label.alert }}</v-icon>
			</div>
		</template>
		<template v-else>
			<div
				class="v-stepper__step__step advanced-stepper__step-index"
				:class="activeStepIndex === stepIndex ? 'primary' : ''"
			>
				{{ stepIndex + 1 }}
			</div>
		</template>
		<div class="d-flex flex-column align-start" :class="stepHasError(stepIndex) ? 'red--text' : ''">
			<div class="body-1" :class="activeStepIndex === stepIndex ? 'font-weight-bold' : ''">
				{{
					step['textLocalizationKey'] ? $t(step['textLocalizationKey']) : $t('app.label.NO_NAME')
				}}
			</div>
			<div v-if="stepHasError(stepIndex)" class="body-2">
				{{
					step['errorMessage']
						? step['errorMessage']
						: $t('app.error.WIZARD_STEP_CONFIGURATION_IS_INCOMPLETE')
				}}
			</div>
			<div v-else-if="step['hintLocalizationKey']" class="body-2">
				{{ step['hintLocalizationKey'] }}
			</div>
		</div>
		<slot name="stepAppend"></slot>
	</v-card>
</template>

<script>
export default {
	name: 'AdvancedStepperStep',
	props: {
		step: {
			type: Object,
		},
		stepIndex: {
			type: Number,
		},
		activeStepIndex: {
			type: Number,
		},
	},
	methods: {
		stepHasError(index) {
			let stepRules = this.step?.rules;
			let hasError = false;
			if (stepRules && stepRules.length > 0) {
				for (let rule of stepRules) {
					let result = rule();
					if (!result) {
						hasError = true;
						this.$emit('stepError');
						break;
					}
				}
			}
			return hasError;
		},
	},
};
</script>

<style scoped>
.advanced-stepper__step-index {
	color: white !important;
	background-color: rgba(0, 0, 0, 0.38);
	border-radius: 50% !important;
	width: 25px !important;
	height: 25px !important;
	margin-right: 5px !important;
	text-align: center;
	padding-top: 2px !important;
}
</style>
