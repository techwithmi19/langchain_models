<template>
	<div>
		<div style="padding: 0 24px" class="d-flex flex-row justify-space-between">
			<div>
				<slot name="header" :steps="computedSteps"></slot>
			</div>
			<v-switch v-model="showAllSteps" inset dense :label="$t('app.label.SHOW_ALL_STEPS')" />
		</div>
		<div v-for="[idx, step] of computedSteps.entries()" :key="`step_${idx}`">
			<advanced-stepper-step
				:step="step"
				:step-index="idx"
				:active-step-index="modelStep"
				@click="clickStep(idx)"
				@stepError="handleStepError"
			>
				<template v-slot:stepAppend>
					<slot :name="[`stepAppend.${step.name}`]" :step="step"></slot>
				</template>
			</advanced-stepper-step>

			<div v-show="modelStep === idx || showAllSteps">
				<div class="d-flex flex-row">
					<div style="width: 70px" class="d-flex flex-row justify-center">
						<v-divider v-if="idx !== computedSteps.length - 1" vertical />
					</div>
					<div class="py-3" style="width: 100%">
						<div>
							<slot :name="[`step.${step.name}`]" :step="step" :validate="runValidations"></slot>
							<slot
								name="allSteps"
								:step="step"
								:steps="computedSteps"
								:validate="runValidations"
							></slot>
						</div>
						<div class="py-3">
							<template v-if="idx === 0">
								<v-btn color="primary" @click="next">
									{{ $t('app.label.NEXT') }}
								</v-btn>
							</template>
							<div
								v-else-if="idx === computedSteps.length - 1"
								class="d-flex flex-row align-center"
							>
								<entity-secure-button
									color="primary"
									content-class="mr-2"
									:permission-type="permissionType"
									:disabled="!valid"
									:disabled-message="$t('app.error.WIZARD_CONFIGURATION_IS_INCOMPLETE')"
									:label="actionLabel"
									@click="executeAction"
								/>
								<secondary-button class="mr-2" @click="back">
									{{ $t('app.label.BACK') }}
								</secondary-button>
								<secondary-button class="mr-2" @click="cancel">
									{{ $t('app.label.CANCEL_ACTION') }}
								</secondary-button>
							</div>
							<div v-else class="d-flex flex-row align-center">
								<v-btn color="primary" class="mr-2" @click="next">
									{{ $t('app.label.NEXT') }}
								</v-btn>
								<secondary-button @click="back">
									{{ $t('app.label.BACK') }}
								</secondary-button>
							</div>
						</div>
					</div>
				</div>
			</div>
		</div>
	</div>
</template>

<script>
import SecondaryButton from '@/components/commons/utils/SecondaryButton';
import EntitySecureButton from '@/components/commons/security/access-control/EntitySecureButton';
import { v4 as uuidv4 } from 'uuid';
import AdvancedStepperStep from '@/components/commons/utils/AdvancedStepperStep';

export default {
	name: 'AdvancedStepper',
	components: { AdvancedStepperStep, EntitySecureButton, SecondaryButton },
	props: {
		steps: {
			type: Array,
		},
		startFromStep: {
			type: Number,
			default: 0,
		},
		permissionType: {
			type: String,
		},
		actionLabel: {
			type: String,
		},
	},
	data() {
		return {
			modelStep: 0,
			showAllSteps: false,
			valid: false,
			renderingKey: 12345,
		};
	},
	computed: {
		computedSteps() {
			return this.steps || [];
		},
	},
	watch: {
		showAllSteps(newValue) {
			if (newValue) {
				this.$emit('stepSelected');
				this.runValidations();
			}
		},
	},
	mounted() {
		this.modelStep = this.startFromStep;
	},
	methods: {
		executeAction() {
			this.runValidations();
			this.$emit('stepperExecuteAction');
		},
		next() {
			this.modelStep++;
			this.runValidations();
			this.$emit('stepSelected', this.modelStep);
		},
		back() {
			this.modelStep--;
			this.runValidations();
			this.$emit('stepSelected', this.modelStep);
		},
		cancel() {
			this.$emit('cancel');
		},
		clickStep(index) {
			this.modelStep = index;
			this.$emit('stepSelected', this.modelStep);
			this.runValidations();
		},
		runValidations() {
			this.valid = true;
			for (let step of this.computedSteps) {
				if (step.rules) {
					for (let rule of step.rules) {
						let res = rule();
						if (this.valid && !res) this.valid = false;
					}
				}
			}
			this.renderingKey = uuidv4();
		},
		handleStepError() {
			this.valid = false;
		},
	},
};
</script>

<style scoped>
.v-expansion-panel::before {
	box-shadow: none !important;
}

.advanced-stepper__step-index {
	color: white !important;
	background-color: rgba(0, 0, 0, 0.38);
	border-radius: 50% !important;
}
</style>
