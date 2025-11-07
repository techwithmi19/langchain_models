<template>
	<div>
		<v-card
			v-if="computedValue"
			elevation="0"
			class="smoke d-flex flex-row align-center justify-end"
			style="padding: 2px; margin-bottom: 2px"
			@click="handleClick(computedValue)"
		>
			<template v-if="computedValue['price']">
				<div v-if="computedValue['priceAlteration']" class="pr-2">
					<v-btn
						icon
						:color="computedHasActivePriceAlterations ? 'primary' : ''"
						@click.stop="handleShowAvailableDiscounts(computedValue)"
					>
						<v-icon>{{ globalIcons.label.promotion }}</v-icon>
					</v-btn>
				</div>
				<div>
					<div class="text-no-wrap font-weight-medium">
						{{
							`${computedValue['priceCurrency'] ? computedValue['priceCurrency'] : 'N/A'} ${
								computedValue['price']['valueIncludingTaxRounded']
									? computedValue['price']['valueIncludingTaxRounded']
									: 'N/A'
							}`
						}}
					</div>
					<div class="text-no-wrap">
						{{
							`${
								computedValue['price']['valueExcludingTaxRounded']
									? computedValue['price']['valueExcludingTaxRounded']
									: 'N/A'
							}`
						}}
					</div>
					<div v-if="computedValue['price']['overriddenValue']" class="text-no-wrap">
						{{ `${$t('app.quote.OVERRIDE_VALUE')}: ${computedValue['price']['overriddenValue']}` }}
					</div>
				</div>
			</template>
		</v-card>

		<entity-dialog
			v-model="dialog"
			:title="$t('app.quote.PRICE_OVERRIDE')"
			@close="handleCloseDialog"
		>
			<div v-if="dialog" class="py-2 px-1">
				<v-checkbox
					:input-value="computedIsOverridden"
					:label="$t('app.quote.OVERRIDE')"
					:disabled="!enablePriceOverride"
					@change="handleSetIsOverridden"
				/>
				<v-text-field
					:value="computedOverriddenValue"
					:label="$t('app.quote.OVERRIDE_VALUE')"
					filled
					rounded
					clearable
					:disabled="!enablePriceOverride"
					@input="handleSetOverriddenValue"
				/>
				<v-btn color="primary" @click="handlePatch">{{ $t('app.label.PATCH') }}</v-btn>
			</div>
		</entity-dialog>

		<entity-dialog
			v-model="discountsDialog"
			:title="$t('app.entity.PROMOTIONS')"
			@close="handleHideAvailableDiscounts"
		>
			<div v-if="discountsDialog" class="px-1 py-2">
				<v-card
					v-for="discount of computedValue['priceAlteration']"
					:key="discount.id"
					elevation="1"
					class="mb-2 pa-2"
				>
					<div class="d-flex flex-row align-center justify-space-between">
						<div>
							<div>{{ discount.name }}</div>
							<div>{{ discount['applicationMode'] }}</div>
						</div>
						<div class="d-flex flex-row align-center justify-end">
							<div class="pr-3 d-flex flex-column align-end">
								<div class="text-no-wrap font-weight-medium">
									{{
										`incl Tax ${
											discount['price']['valueBasePriceIncludingTaxRounded']
												? discount['price']['valueBasePriceIncludingTaxRounded']
												: 'N/A'
										}`
									}}
								</div>
								<div class="text-no-wrap">
									{{
										`excl Tax ${
											discount['price']['valueBasePriceExcludingTaxRounded']
												? discount['price']['valueBasePriceExcludingTaxRounded']
												: 'N/A'
										}`
									}}
								</div>
								<div v-if="discount['price']['overriddenValue']" class="text-no-wrap">
									{{ `${$t('app.quote.OVERRIDE_VALUE')}: ${discount['price']['overriddenValue']}` }}
								</div>
							</div>
							<v-checkbox
								:input-value="discount['applied']"
								dense
								hide-details
								@change="handleToggleManualDiscount($event, discount.id)"
							/>
						</div>
					</div>
				</v-card>
				<div class="d-flex flex-row align-center pt-3">
					<v-btn color="primary" class="mr-2" @click="handleApply">
						{{ $t('app.label.APPLY') }}
					</v-btn>
					<secondary-button @click="handleReset">
						{{ $t('app.label.CANCEL_ACTION') }}
					</secondary-button>
				</div>
			</div>
		</entity-dialog>
	</div>
</template>

<script>
import get from 'lodash-es/get';
import EntityDialog from '@/components/commons/EntityDialog';
import cloneDeep from 'lodash-es/cloneDeep';
import SecondaryButton from '@/components/commons/utils/SecondaryButton';

export default {
	name: 'QuoteItemPriceRenderer',
	components: { SecondaryButton, EntityDialog },
	props: {
		entity: {
			type: Object,
		},
		priceHeader: {
			type: Object,
		},
		enablePriceOverride: {
			type: Boolean,
		},
	},
	data() {
		return {
			dialog: false,
			discountsDialog: false,
			isOverridden: false,
			overrideValue: null,
			editingPrice: null,
		};
	},
	computed: {
		computedValues() {
			return get(this.entity, this.priceHeader.value) ?? [];
		},
		computedValue() {
			return get(this.entity, this.priceHeader.value)?.[0] ?? null;
		},
		computedIsOverridden() {
			return this.computedValue?.['price']?.['overridden'];
		},
		computedOverriddenValue() {
			return this.computedValue?.['price']?.['overriddenValue'];
		},
		computedHasActivePriceAlterations() {
			return (
				this.computedValue?.['priceAlteration']?.filter((el) => el.applied && el.action === 'ADD')
					?.length > 0
			);
		},
	},
	methods: {
		handleClick(event) {
			if (this.enablePriceOverride) {
				this.dialog = true;
				this.editingPrice = cloneDeep(event);
			}
		},
		handlePatch() {
			this.$emit('patchPrice', {
				payload: {
					overridden: this.isOverridden,
					overriddenValue: this.overrideValue,
				},
				quoteItemId: this.entity.id,
				priceType: this.editingPrice.priceType,
			});
			this.handleCloseDialog();
		},
		handleCloseDialog() {
			this.dialog = false;
			this.isOverridden = false;
			this.overrideValue = null;
			this.editingPrice = null;
		},
		handleSetIsOverridden(event) {
			this.isOverridden = event;
		},
		handleSetOverriddenValue(event) {
			this.overrideValue = event;
		},
		handleShowAvailableDiscounts(event) {
			this.editingPrice = cloneDeep(event);
			this.discountsDialog = true;
		},
		handleHideAvailableDiscounts() {
			this.discountsDialog = false;
			this.editingPrice = null;
		},
		handleToggleManualDiscount(event, discountId) {
			this.$emit('patchPriceAlteration', {
				payload: {
					applied: event,
					action: event ? 'ADD' : null,
				},
				quoteItemId: this.entity.id,
				priceType: this.editingPrice.priceType,
				priceAlterationId: discountId,
			});
		},
		handleApply() {
			this.$emit('patch');
			this.handleHideAvailableDiscounts();
		},
		handleReset() {
			this.$emit('reset');
			this.handleHideAvailableDiscounts();
		},
	},
};
</script>

<style scoped></style>
