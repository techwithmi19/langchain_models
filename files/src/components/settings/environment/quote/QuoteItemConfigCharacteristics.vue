<template>
	<div>
		<template v-if="involvements && involvements.length > 0">
			<div class="pl-1 d-flex flex-row align-center">
				<v-switch
					v-model="showInvisible"
					inset
					dense
					:label="$t('app.label.SHOW_INVISIBLE')"
					class="mr-3"
				/>
				<v-switch
					v-model="showNonModifiable"
					inset
					dense
					:label="$t('app.label.SHOW_NON_MODIFIABLE')"
				/>
			</div>
			<div v-for="involvement of computedInvolvements" :key="involvement.id">
				<v-autocomplete
					v-if="involvement['isList']"
					:items="involvement['availableValues']"
					filled
					rounded
					dense
					:label="involvement['name']"
					item-value="value"
					item-text="text"
					:disabled="!involvement['isModifiable']"
					hide-details
					clearable
					@input="handleCharacteristicValueChange($event, involvement)"
				/>
				<v-text-field
					v-else
					filled
					rounded
					dense
					:label="involvement['name']"
					:disabled="!involvement['isModifiable']"
					hide-details
					clearable
					@input="handleCharacteristicValueChange($event, involvement)"
				/>
				<div class="mb-3 pl-1 d-flex flex-row align-center">
					<span class="mr-1">{{ $t('app.label.CURRENT_VALUE') }}</span>
					<span class="black--text body-1">
						{{
							computedCharValues[involvement.prodOfferingCharId] !== undefined
								? computedCharValues[involvement.prodOfferingCharId]
								: $t('app.label.EMPTY_VALUE')
						}}
					</span>
					<v-spacer />
					<span>
						{{ involvement.isModifiable ? '' : $t('app.label.NOT_MODIFIABLE') }}
					</span>
				</div>
			</div>
		</template>
		<template v-else>
			<div v-if="loading">
				<v-progress-circular indeterminate />
			</div>
			<div v-else>
				{{ $t('app.quote.NO_CHARACTERISTICS') }}
			</div>
		</template>
	</div>
</template>

<script>
import { executeGraphQLQuery } from '@/utils/graphql/GraphQLQueryGeneration';
import cloneDeep from 'lodash-es/cloneDeep';
import { EventBus } from '@/plugins/event-bus';
import { mapGetters } from 'vuex';

export default {
	name: 'QuoteItemConfigCharacteristics',
	props: {
		entity: {
			type: Object,
		},
	},
	data() {
		return {
			loading: false,
			involvements: [],
			showInvisible: false,
			showNonModifiable: false,
		};
	},
	computed: {
		...mapGetters('versioning', {
			getSelectedChangeRequestId: 'getSelectedChangeRequestId',
		}),
		...mapGetters('catalog', {
			getStoreReferenceValue: 'getStoreReferenceValue',
		}),
		computedCharValues() {
			let result = {};

			this.entity?.product?.characteristic?.forEach((el) => {
				result[el.id] = el.value?.[0];
			});

			return result;
		},
		computedInvolvements() {
			return this.involvements.filter((el) => {
				let result = true;
				if (!this.showInvisible) {
					if (!el.isVisible) {
						result = false;
					}
				}
				if (!this.showNonModifiable) {
					if (!el.isModifiable && result) {
						result = false;
					}
				}

				return result;
			});
		},
	},
	mounted() {
		this.fetch();
	},
	methods: {
		fetch() {
			this.involvements = [];
			if (this.getSelectedChangeRequestId) {
				this.loading = true;
				executeGraphQLQuery(`{
				productOffering(mergedChangeRequest: "${this.getSelectedChangeRequestId}", id: "${this.entity.productOffering.id}") {
					id
					name
					productOfferingCharacteristicInvolvement {
						id
						name
						prodOfferingCharId
						isModifiable
						isVisible
						productOfferingCharacteristic {
                            isList
                            valueType
                            businessType
                            staticConfiguration
                        }
						availableValues {
							value {
								value
								id
								name
								tangibleProductSaleTypeId
							}
						}
					}
					productOfferingCharacteristicInvolvementOverride {
						id
						prodOfferingCharInvolvement {
							id
						}
						name
						isModifiable
						isVisible
						availableValues {
							value
							id
							name
							tangibleProductSaleTypeId
						}
						defaultValue {
							value
							id
							name
							tangibleProductSaleTypeId
						}
					}
				}
				}`)
					.then((response) => {
						let tempInvolvements =
							cloneDeep(
								response.data?.productOffering?.[0]?.['productOfferingCharacteristicInvolvement']
							) ?? [];

						for (let involvement of tempInvolvements) {
							let businessType = involvement['productOfferingCharacteristic'][0]['businessType'];
							let staticConfiguration =
								involvement['productOfferingCharacteristic'][0]['staticConfiguration'];
							let tempAvailableValues = [];
							if (involvement['availableValues'] && involvement['availableValues']?.length >= 1) {
								for (let val of involvement['availableValues']) {
									if (businessType) {
										if (businessType === 'SALE_TYPE') {
											tempAvailableValues.push({
												value: val.value[0]['tangibleProductSaleTypeId'],
											});
										}
									} else {
										tempAvailableValues.push({
											value: val.value[0].value
												? val.value[0].value
												: val.value[0].id
												? val.value[0].id
												: null,
											text: val.value[0].name,
										});
									}
								}
							}
							let tempResultInvolvement = {
								id: involvement.id,
								name: involvement.name,
								prodOfferingCharId: involvement.prodOfferingCharId,
								isList: !!involvement?.['productOfferingCharacteristic']?.[0]?.['isList'],
								isModifiable: !!involvement?.isModifiable,
								isVisible: !!involvement?.isVisible,
								availableValues: tempAvailableValues,
								businessType: businessType,
								staticConfiguration: staticConfiguration,
							};

							let override = response?.data?.productOffering?.[0]?.[
								'productOfferingCharacteristicInvolvementOverride'
							]?.find((el) => {
								return el?.['prodOfferingCharInvolvement']['id'] === tempResultInvolvement.id;
							});

							if (override) {
								tempResultInvolvement.isVisible = !!override.isVisible;
								tempResultInvolvement.isModifiable = !!override.isModifiable;
								if (override?.availableValues) {
									tempResultInvolvement.availableValues = override.availableValues.map((el) => {
										return {
											value: el.value,
											text: el.name,
										};
									});
								}
							}

							this.involvements.push(tempResultInvolvement);
						}
					})
					.catch((error) => {
						EventBus.$emit('global-error', error);
					})
					.finally(() => {
						this.loading = false;
						this.metaDataLoaded = true;
					});
			} else {
				EventBus.$emit('global-error', this.$t('app.error.NO_SELECTED_CHANGE_REQUEST'));
			}
		},
		handleCharacteristicValueChange(event, involvement) {
			let charId = involvement.prodOfferingCharId;
			let businessType = involvement['businessType'];
			if (businessType === 'SALE_TYPE') {
				let saleTypeValue = this.getStoreReferenceValue('TangibleProductSaleType', event);
				if (saleTypeValue && saleTypeValue.name) {
					this.$emit('patchCharacteristicValue', {
						payload: {
							rawValue: [saleTypeValue.name],
						},
						quoteItemId: this.entity.id,
						characteristicId: charId,
					});
				}
			} else if (involvement['staticConfiguration'] === 'NUMBER_OF_INSTALLMENT_CHARACTERISTIC_ID') {
				this.$emit('patchAttributeValue', {
					payload: event,
					quoteItemId: this.entity.id,
					attributeKey: 'numberOfInstallments',
				});
			} else if (involvement['staticConfiguration'] === 'QUANTITY_CHARACTERISTIC_ID') {
				this.$emit('patchAttributeValue', {
					payload: event,
					quoteItemId: this.entity.id,
					attributeKey: 'quantity',
				});
			} else {
				this.$emit('patchCharacteristicValue', {
					payload: {
						rawValue: event !== null && event !== undefined ? [event] : [],
					},
					quoteItemId: this.entity.id,
					characteristicId: charId,
				});
			}
		},
	},
};
</script>

<style scoped></style>
