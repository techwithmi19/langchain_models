<template>
	<div class="d-flex flex-row flex-wrap" style="max-width: 250px !important">
		<template v-if="entity.type === 'ProdOfferingCharInvolvement'">
			<template v-for="[idx, chip] of computedInvolvementChips.entries()">
				<template v-if="idx < 2">
					<v-tooltip :key="idx" bottom :max-width="500" :disabled="!chip.tooltip">
						<template v-slot:activator="{ on }">
							<v-chip
								small
								class="chip-with-margin"
								:class="`${chip.class} ${!!chip['strike'] ? 'text-decoration-line-through' : ''}`"
								:color="!!chip.color ? chip.color : ''"
								:dark="!!chip.color"
								v-on="on"
							>
								{{ chip.text }}
							</v-chip>
						</template>
						<span v-if="chip.tooltip">{{ chip.tooltip }}</span>
					</v-tooltip>
				</template>
			</template>
			<v-btn
				v-if="!showInvolvementDetails"
				text
				small
				color="primary"
				@click="showInvolvementDetails = !showInvolvementDetails"
			>
				{{ $t('app.label.EXPAND') }}
			</v-btn>
			<template v-if="showInvolvementDetails">
				<template v-for="[idx, chip] of computedInvolvementChips.entries()">
					<template v-if="idx >= 2">
						<v-tooltip :key="idx" bottom :max-width="500" :disabled="!chip.tooltip">
							<template v-slot:activator="{ on }">
								<v-chip
									small
									class="chip-with-margin"
									:class="`${chip.class} ${!!chip['strike'] ? 'text-decoration-line-through' : ''}`"
									:color="!!chip.color ? chip.color : ''"
									:dark="!!chip.color"
									v-on="on"
								>
									{{ chip.text }}
								</v-chip>
							</template>
							<span v-if="chip.tooltip">{{ chip.tooltip }}</span>
						</v-tooltip>
					</template>
				</template>
			</template>
			<v-btn
				v-if="showInvolvementDetails"
				text
				small
				color="primary"
				@click="showInvolvementDetails = !showInvolvementDetails"
			>
				{{ $t('app.label.COLLAPSE') }}
			</v-btn>
		</template>
		<template v-else-if="entity.type === 'ProdOfferingCharInvolvementAvailableValue'">
			<template v-if="computedInvolvementOverride">
				<v-chip
					v-if="computedValueIsListed"
					small
					color="green darken-1"
					dark
					class="font-weight-bold chip-with-margin"
				>
					{{ $t('app.label.LISTED') }}
				</v-chip>
				<v-chip v-else small color="red darken-1" dark class="font-weight-bold chip-with-margin">
					{{ $t('app.label.UNLISTED') }}
				</v-chip>
				<v-chip
					v-if="computedValueIsDefault"
					small
					color="green darken-1"
					dark
					class="font-weight-bold chip-with-margin"
				>
					{{ $t('app.label.DEFAULT_VALUE') }}
				</v-chip>
			</template>
		</template>
	</div>
</template>

<script>
export default {
	name: 'ProductOfferingStructureCharacteristicDetailsComponent',
	props: {
		entity: {
			type: Object,
		},
		involvementOverrides: {
			type: Array,
		},
	},
	data() {
		return {
			showInvolvementDetails: false,
		};
	},
	computed: {
		templateValueText() {
			return this.$t('app.label.TEMPLATE_VALUE');
		},
		computedInvolvementOverride() {
			if (this.entity.type === 'ProdOfferingCharInvolvement') {
				return this.involvementOverrides.find(
					(el) => el['productOfferingCharacteristicInvolvementId'] === this.entity.id
				);
			} else if (this.entity.type === 'ProdOfferingCharInvolvementAvailableValue') {
				return this.involvementOverrides.find(
					(el) =>
						el['productOfferingCharacteristicInvolvementId'] ===
						this.entity?.originalEntity?.['prodOfferingCharInvolvementId']
				);
			} else {
				return null;
			}
		},
		computedValueIsListed() {
			if (
				this.entity.type === 'ProdOfferingCharInvolvementAvailableValue' &&
				this.computedInvolvementOverride
			) {
				return (
					this.computedInvolvementOverride?.availableValueIds === undefined ||
					this.computedInvolvementOverride?.availableValueIds === null ||
					this.computedInvolvementOverride?.availableValueIds?.includes(
						this.entity?.originalEntity?.charValueId
					)
				);
			} else {
				return null;
			}
		},
		computedValueIsDefault() {
			if (
				this.entity.type === 'ProdOfferingCharInvolvementAvailableValue' &&
				this.computedInvolvementOverride
			) {
				return (
					this.computedInvolvementOverride?.defaultValueId ===
					this.entity?.originalEntity?.charValueId
				);
			} else {
				return null;
			}
		},
		computedAdditionalCharInvolvementAttributes() {
			let entity = this.entity?.['originalEntity'];
			let result = [];
			if (entity) {
				result.push({ text: this.$t('app.label.COMMON'), strike: !entity['isCommon'] });

				result.push({ text: this.$t('app.label.CONSTANT'), strike: !entity['isConstant'] });

				result.push({
					text: this.$t('app.label.PRICE_IMPACTING'),
					strike: !entity['isPriceImpacting'],
				});

				result.push({
					text: this.$t('app.label.QUANTITY_CHARACTERISTIC'),
					strike: !entity['isQuantityCharacteristic'],
				});
			}
			return result;
		},
		computedInvolvementChips() {
			let entity = this.entity?.['originalEntity'];
			let chips = [];

			if (this.computedInvolvementOverride) {
				if (this.computedInvolvementOverride.defaultValue) {
					chips.push({
						text: this.$t('app.label.DEFAULT_VALUE_WITH_DETAILS', {
							name: this.computedInvolvementOverride.defaultValue.name,
						}),
						color: 'red darken-1',
						class: 'font-weight-bold',
						tooltip: this.templateValueText + entity['defaultValue']?.name,
					});
				}
				if (this.computedInvolvementOverride.defaultValueText) {
					chips.push({
						text: this.$t('app.label.DEFAULT_VALUE_WITH_DETAILS', {
							name: this.computedInvolvementOverride.defaultValueText,
						}),
						color: 'red darken-1',
						class: 'font-weight-bold',
						tooltip: this.templateValueText + entity['defaultValueText'],
					});
				}

				if (
					!this.computedInvolvementOverride.defaultValue &&
					!this.computedInvolvementOverride.defaultValueText &&
					(entity['defaultValue'] || entity['defaultValueText'])
				) {
					chips.push({
						text: this.$t('app.label.DEFAULT_VALUE_WITH_DETAILS', {
							name: entity['defaultValue']?.name ?? entity['defaultValueText'],
						}),
					});
				}

				chips.push({
					text: this.$t('app.label.MANDATORY'),
					strike: !this.computedInvolvementOverride['isMandatory'],
					color: 'red darken-1',
					class: 'font-weight-bold',
					tooltip:
						this.computedInvolvementOverride['isMandatory'] !== entity['isMandatory']
							? this.templateValueText + entity['isMandatory']
							: null,
				});
				chips.push({
					text: this.$t('app.label.MODIFIABLE'),
					strike: !this.computedInvolvementOverride['isModifiable'],
					color: 'red darken-1',
					class: 'font-weight-bold',
					tooltip:
						this.computedInvolvementOverride['isModifiable'] !== entity['isModifiable']
							? this.templateValueText + entity['isModifiable']
							: null,
				});
				chips.push({
					text: this.$t('app.label.VISIBLE'),
					strike: !this.computedInvolvementOverride['isVisible'],
					color: 'red darken-1',
					class: 'font-weight-bold',
					tooltip:
						this.computedInvolvementOverride['isVisible'] !== entity['isVisible']
							? this.templateValueText + entity['isVisible']
							: null,
				});
				chips.push({
					text: this.$t('app.label.PROPAGATE_TO_CHILDREN'),
					strike: !this.computedInvolvementOverride['isPropagateValueToChildren'],
					color: 'red darken-1',
					class: 'font-weight-bold',
					tooltip:
						this.computedInvolvementOverride['isPropagateValueToChildren'] !==
						entity['isPropagateValueToChildren']
							? this.templateValueText + entity['isPropagateValueToChildren']
							: null,
				});
				chips.push({
					text: this.$t('app.label.IS_TECHNICAL'),
					strike: !this.computedInvolvementOverride['isTechnical'],
					color: 'red darken-1',
					class: 'font-weight-bold',
					tooltip:
						this.computedInvolvementOverride['isTechnical'] !== entity['isTechnical']
							? this.templateValueText + entity['isTechnical']
							: null,
				});
			} else {
				if (entity['defaultValue'] || entity['defaultValueText']) {
					chips.push({
						text: this.$t('app.label.DEFAULT_VALUE_WITH_DETAILS', {
							name: entity['defaultValue']?.name ?? entity['defaultValueText'],
						}),
					});
				}

				chips.push({
					text: this.$t('app.label.MANDATORY'),
					strike: !entity['isMandatory'],
				});
				chips.push({
					text: this.$t('app.label.MODIFIABLE'),
					strike: !entity['isModifiable'],
				});
				chips.push({
					text: this.$t('app.label.VISIBLE'),
					strike: !entity['isVisible'],
				});
				chips.push({
					text: this.$t('app.label.PROPAGATE_TO_CHILDREN'),
					strike: !entity['isPropagateValueToChildren'],
				});
				chips.push({
					text: this.$t('app.label.IS_TECHNICAL'),
					strike: !entity['isTechnical'],
				});
			}

			chips.push(...this.computedAdditionalCharInvolvementAttributes);
			return chips;
		},
	},
};
</script>

<style scoped></style>
