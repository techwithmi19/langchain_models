<template>
	<div>
		<v-row align="center">
			<v-col>
				<div class="py-1">
					<entity-form-reference-field
						:form-field="{
							type: 'reference',
							referenceType: 'ProductOfferingTemplate',
							referenceRepositoryName: 'repoProductOfferingTemplate',
						}"
						:label="$t('app.entity.PRODUCT_OFFERING_TEMPLATE')"
						filled
						rounded
						hide-details
						@input="handleChangeProductOfferingTemplate"
					/>
				</div>
			</v-col>
			<v-col>
				<div class="py-1 pr-2">
					<template v-if="!templateId">
						<v-alert
							type="warning"
							colored-border
							border="left"
							class="inner-card-shadow ma-0 body-2"
						>
							{{ $t('app.notification.PRICE_CONDITION_NO_TEMPLATE') }}
						</v-alert>
					</template>
					<template v-else-if="!loadingStatements">
						<template
							v-if="!productOfferingCharacteristics || productOfferingCharacteristics.length === 0"
						>
							<v-alert
								type="error"
								colored-border
								border="left"
								class="inner-card-shadow ma-0 body-2"
							>
								{{ $t('app.notification.PRICE_CONDITION_NO_CHARS_ON_TEMPLATE') }}
							</v-alert>
						</template>
					</template>
				</div>
			</v-col>
		</v-row>

		<template v-if="templateId && !loadingStatements">
			<template v-if="productOfferingCharacteristics && productOfferingCharacteristics.length > 0">
				<template v-for="(condition, idx) of conditionBatch">
					<v-row :key="`__condition_${idx}`" align="center">
						<v-col v-if="conditionBatch.length > 1" cols="1">
							<v-btn icon class="ml-1" @click="handleRemoveCondition(condition)">
								<v-icon>{{ globalIcons.actions.remove }}</v-icon>
							</v-btn>
						</v-col>
						<v-col>
							<policy-condition-management-component
								:product-offering-template-id="templateId"
								override-recommended-statements
								:input-recommended-statements="recommendedStatements"
								:input-product-offering-characteristics="productOfferingCharacteristics"
								display-header
								@updateCondition="handleUpdateCondition($event, condition, idx)"
							>
								<template v-slot:header>
									<div class="d-flex flex-row align-center">
										<span class="mr-2 body-1-5 font-weight-bold">
											{{ `${$t('app.entity.PRICE_POLICY_CONDITION')} #${idx}` }}
										</span>
										<template v-if="!!conditionsValidityMap[condition.id]">
											<v-chip color="green" label small dark class="font-weight-bold mr-2">
												{{ $t('app.label.VALID') }}
											</v-chip>
										</template>
										<template v-else>
											<v-chip color="red" label small dark class="font-weight-bold mr-2">
												{{ $t('app.label.INVALID') }}
											</v-chip>
										</template>

										<template v-if="conditionCreationExecutionResult[idx]">
											<template v-if="conditionCreationExecutionResult[idx]['error']">
												<v-chip color="red" label small dark class="font-weight-bold">
													{{ $t('app.label.ERROR') }}
												</v-chip>
											</template>
											<template v-else>
												<v-chip color="green" label small dark class="font-weight-bold">
													{{ $t('app.label.CREATED') }}
												</v-chip>
											</template>
										</template>
									</div>
								</template>
							</policy-condition-management-component>
						</v-col>
					</v-row>
				</template>
				<div class="py-3 d-flex flex-row justify-end">
					<v-btn color="primary" text @click="handleAddMoreConditions">
						{{ $t('app.label.ADD_MORE_CONDITIONS') }}
					</v-btn>
				</div>
			</template>
		</template>

		<div class="pb-1 pt-3 d-flex flex-row align-center">
			<entity-secure-button
				permission-type="ProdOfferingPricePolicyCondition"
				action="create"
				color="primary"
				:label="$t('app.label.CREATE_ALL')"
				:loading="creating"
				content-class="mr-2"
				:disabled="computedDisabled"
				:disabled-message="
					$t('app.error.CONFIGURATION_NOT_COMPLETE', {
						type: $t('app.label.FORM'),
					})
				"
				@click="handleCreate"
			/>
			<secondary-button @click="$emit('discard')">
				{{ $t('app.label.CLOSE') }}
			</secondary-button>
		</div>
	</div>
</template>

<script>
import PolicyConditionManagementComponent from '@/components/policy/PolicyConditionManagementComponent';
import { RepositoryFactory } from '@/utils/repository/RepositoryFactory';
import { TypeMetaFactory } from '@/utils/TypeMetaFactory';
import { EventBus } from '@/plugins/event-bus';
import _toString from 'lodash-es/toString';
import { mapGetters } from 'vuex';
import { v4 as uuidv4 } from 'uuid';
import cloneDeep from 'lodash-es/cloneDeep';
import EntitySecureButton from '@/components/commons/security/access-control/EntitySecureButton';
import SecondaryButton from '@/components/commons/utils/SecondaryButton';
import EntityFormReferenceField from '@/components/commons/EntityFormReferenceField';

export default {
	name: 'PricePolicyConditionCreationFormComponent',
	components: {
		EntityFormReferenceField,
		SecondaryButton,
		EntitySecureButton,
		PolicyConditionManagementComponent,
	},
	data() {
		return {
			templateId: null,
			conditionBatch: [{ id: uuidv4() }],
			conditionsValidityMap: {},
			productOfferingCharacteristics: [],
			recommendedStatements: [],
			loadingStatements: false,
			conditionCreationExecutionResult: [],
			creating: false,
		};
	},
	computed: {
		...mapGetters('catalog', {
			getFetchMode: 'getFetchMode',
			getFetchModeId: 'getFetchModeId',
			getStoreReferenceValue: 'getStoreReferenceValue',
		}),
		computedAllConditionsValid() {
			for (let conditionValid of Object.values(this.conditionsValidityMap)) {
				if (!conditionValid) return false;
			}
			return true;
		},
		computedDisabled() {
			return (
				!this.templateId ||
				!this.productOfferingCharacteristics ||
				this.productOfferingCharacteristics.length === 0 ||
				!this.computedAllConditionsValid ||
				Object.keys(this.conditionsValidityMap).length === 0
			);
		},
	},
	methods: {
		handleChangeProductOfferingTemplate(event) {
			this.templateId = event;
			this.fetchCharacteristics(event);
			this.$emit('update');
		},
		fetchCharacteristics(templateId) {
			this.loadingStatements = true;
			RepositoryFactory.get(TypeMetaFactory.getRepoName('ProdOfferingCharInvolvement'))
				.list({
					parentId: templateId,
					fetchMode: this.getFetchMode,
					changeRequestId: this.getFetchModeId,
					branchId: this.getFetchModeId,
					filter: 'isPriceImpacting==true',
				})
				.then((response) => {
					let characteristics = response.data?.map((el1) => {
						return this.getStoreReferenceValue(
							'ProductOfferingCharacteristic',
							el1.prodOfferingCharId
						);
					});
					if (characteristics && characteristics.length > 0) {
						this.productOfferingCharacteristics = characteristics;
						this.fetchStatements(characteristics);
					} else {
						this.productOfferingCharacteristics = [];
						this.loadingStatements = false;
					}
				})
				.catch((error) => {
					EventBus.$emit('global-error', error);
				});
		},
		fetchStatements(characteristics) {
			RepositoryFactory.get(TypeMetaFactory.getRepoName('ProdOfferingPricePolicyStatement'))
				.list({
					fetchMode: this.getFetchMode,
					changeRequestId: this.getFetchModeId,
					branchId: this.getFetchModeId,
					filter: `variableProdOfferingCharacteristicId=in=(${_toString(
						characteristics.map((el) => el.id)
					)})`,
				})
				.then((response) => {
					this.recommendedStatements = response.data || [];
				})
				.catch((error) => {
					EventBus.$emit('global-error', error);
				})
				.finally(() => {
					this.loadingStatements = false;
				});
		},
		handleAddMoreConditions() {
			this.conditionBatch.push({ id: uuidv4() });
		},
		handleUpdateCondition(event, condition, idx) {
			this.conditionBatch[idx]['data'] = event.entity;
			this.conditionBatch[idx]['valid'] = !!event?.validation?.valid;
			this.conditionsValidityMap[[condition.id]] = !!event?.validation?.valid;
			this.conditionsValidityMap = cloneDeep(this.conditionsValidityMap);
		},
		handleRemoveCondition(condition) {
			this.conditionBatch = this.conditionBatch.filter((el) => el.id !== condition.id);
			this.conditionsValidityMap[[condition.id]] !== undefined &&
			this.conditionsValidityMap[[condition.id]] !== null
				? delete this.conditionsValidityMap[[condition.id]]
				: null;
			this.conditionsValidityMap = cloneDeep(this.conditionsValidityMap);
		},
		handleCreate() {
			if (this.computedAllConditionsValid && this.conditionBatch.length !== 0) {
				this.creating = true;
				let promises = [];
				for (let condition of this.conditionBatch) {
					let promise = RepositoryFactory.get(
						TypeMetaFactory.getRepoName('ProdOfferingPricePolicyCondition')
					).createWithOpts({
						payload: condition.data,
					});
					promises.push(promise);
				}

				Promise.all(promises)
					.then((response) => {
						for (let [idx, condition] of this.conditionBatch.entries()) {
							this.conditionCreationExecutionResult.push({
								id: condition.id,
								resultData: response[idx].data,
							});
						}
						this.renderCreationResults();
						this.$emit('discard');
					})
					.finally(() => {
						this.creating = false;
					});
			} else {
				EventBus.$emit('global-warning', 'Not all Price Policy Conditions are valid');
			}
		},
		renderCreationResults() {},
	},
};
</script>

<style scoped></style>
