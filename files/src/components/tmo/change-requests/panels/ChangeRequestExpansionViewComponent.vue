<template>
	<div>
		<tmo-progress-linear :loading="stepLoading"></tmo-progress-linear>

		<template>
			<tmo-entity-simple-dialog
				:show-dialog="showDialog"
				:message="dialogProps.message"
				button-name="continue"
				:title="computedTitlePopup"
				:button-type="dialogProps.buttonType"
				@onOk="postChangeRequestAction"
				@onCancel="showDialog = false"
			/>
		</template>
		<entity-expansion-panels
			class="change-request-expansion-view"
			:class="{ overrideModeHeader: isOverridingValues }"
			:expansion-panels-config="computedExpansionPanels"
			:panels="computedPanels"
		>
			<template v-slot:header_validationErrorsWarnings="{ title }">
				<v-expansion-panel-header class="change-request-expansion-view__header">
					{{ title }}
					<span class="change-request-expansion-view__header-error ml-3">{{
						validationErrors.length
					}}</span>
				</v-expansion-panel-header>
			</template>
			<template v-slot:validationErrorsWarnings>
				<template v-for="(error, index) in validationErrors">
					<entity-banner
						:key="index"
						class="mb-2 goto"
						:banner-text="error.message"
						:icon="error.level === 'ERROR' ? globalIcons.result.alert : globalIcons.label.alert"
						:icon-color="error.level === 'ERROR' ? '#FF5260' : '#FFB02E'"
						:banner-color="error.level === 'ERROR' ? '#FFEAE9' : '#FFF4CC'"
						banner-width="100%"
					>
						<template v-slot:bannerText="{ text }">
							<span class="change-request-expansion-view tmo-typography-13px-regular">{{
								text
							}}</span>
							<template
								v-if="
									(error.propertyPath && error.id) ||
									(isPendingTeamApproval && error?.isServer && error.level === 'ERROR')
								"
							>
								<a
									class="hyperlink change-request-expansion-view tmo-typography-13px-medium goto-link"
									@click="handleWizardNavigation(error)"
									>{{ $t('app.label.tmo.GO_TO') }}</a
								>
							</template>
						</template>
					</entity-banner>
				</template>
			</template>
			<template v-slot:taxTeamApprovals="{ panel }">
				<div class="d-flex" v-if="isTaxApprover">
					<entity-secure-button
						contentClass="mr-2 button-approvals"
						:label="
							isPendingTaxApproval
								? $t('app.buttonNames.tmo.TAX_APPROVED')
								: $t('app.buttonNames.tmo.TAX_APPROVAL_REQUIRED')
						"
						:disabled="isDisableTaxButtonsAction"
						@click="overrideDialog = true"
					/>
					<entity-secure-button
						:label="$t('app.buttonNames.tmo.TAX_OVERRIDES')"
						:disabled="isOverrideDisable"
						content-class="mb-3 button-approvals"
						@click="navigate('taxOverride')"
					/>
					<entity-secure-button
						:label="$t('app.buttonNames.tmo.TAX_REJECT')"
						:disabled="isDisableTaxButtonsAction"
						content-class="mb-3 ml-3 button-approvals"
						@click="openRejectTaxDialog"
					/>
				</div>
				<div class="d-flex" v-if="showApprovalMessage('Tax Approver')">
					{{ $t('app.label.tmo.TAX_TEAM_APPROVAL_PENDING') }}
				</div>
				<div class="mt-5" v-if="isTaxApprovalsDataFound">
					<template v-for="(taxData, index) in taxApprovalItems">
						<entity-form
							:key="index"
							:details-fields-name="panel.configuration"
							:input-entity="taxData"
							use-rendering-matrix
							disable-actions
						/>
					</template>
				</div>
			</template>

			<template v-slot:accountingTeamApprovals="{ panel }">
				<div class="d-flex" v-if="isAccountingApprover">
					<entity-secure-button
						contentClass="mr-2 button-approvals"
						:label="
							isPendingAccountingApproval
								? $t('app.buttonNames.tmo.ACCOUNTING_APPROVED')
								: $t('app.buttonNames.tmo.ACCOUNTING_APPROVAL_REQUIRED')
						"
						:disabled="isDisableAccountingButtonsAction"
						@click="overrideDialog = true"
					/>
					<entity-secure-button
						:label="$t('app.buttonNames.tmo.ACCOUNTING_OVERRIDES')"
						:disabled="isOverrideAccountingDisable"
						content-class="mb-3 button-approvals"
						@click="navigate('accountingOverride')"
					/>
					<entity-secure-button
						:label="$t('app.buttonNames.tmo.ACCOUNTING_REJECT')"
						:disabled="isDisableAccountingButtonsAction"
						content-class="mb-3 ml-3 button-approvals"
						@click="openAccountingRejectDialog"
					/>
				</div>
				<div class="d-flex" v-if="showApprovalMessage('Accounting Approver')">
					{{ $t('app.label.tmo.ACCOUNTING_TEAM_APPROVAL_PENDING') }}
				</div>
				<div class="mt-5" v-if="isAccountingApprovalsDataFound">
					<template v-for="(accountingData, index) in accountingApprovalItems">
						<entity-form
							:details-fields-name="panel.configuration"
							:key="index"
							:input-entity="accountingData"
							use-rendering-matrix
							disable-actions
						/>
					</template>
				</div>
			</template>
			<template v-slot:header_changeRequest="{ title }">
				<v-expansion-panel-header class="change-request-expansion-view__header">
					{{ dynamicTitle(title) }}
					<span class="change-request-expansion-view__header-hyperlink mr-3 d-print-none">
						<tmo-loader :loading="tloSloListLoader" custom-size="16" class="mr-3"></tmo-loader>
						<entity-secure-button
							v-if="false"
							:label="$t('app.buttonNames.tmo.ADD_NOTE')"
							content-class="mb-3 mr-2 primary--text mt-n-4"
							small
							:disabled="isReadonly"
							:icon-embedded="globalIcons.actions.add"
							@click="noteDialog = true"
						/>

						<div
							v-if="!isOverridingValues"
							@click.stop="downloadTloSloList"
							:class="showExportCrSummary ? 'tmo-hyperlink' : 'tmo-hyperlink-disabled'"
						>
							{{ $t('app.buttonNames.tmo.EXPORT_CHANGE_REQUEST_TLO_SLO') }}
						</div></span
					>
				</v-expansion-panel-header>
				<entity-banner
					class="mb-2"
					v-if="isTotal"
					:banner-text="$t('validations.messages.mrcGlTotal')"
					:icon="globalIcons.label.information"
					:icon-color="'#FF5260'"
					:banner-color="'#FFEAE9'"
					banner-width="100%"
				/>
			</template>
			<template v-slot:changeRequest="{ panel }">
				<entity-form
					:details-fields-name="panel.configuration"
					:input-entity="changeRequest"
					use-rendering-matrix
					disable-actions
				/>
			</template>
			<template v-slot:changeRequestInfo="{ panel }">
				<entity-form
					:key="changeRequestInfoKey"
					:details-fields-name="panel.configuration"
					:input-entity="changeRequestInfo"
					disable-actions
					:hide-unmodified-fields="computedHideUnmodifiedFields"
					:has-override-field="true"
					:updated-fields-name="
						updateFieldText(panel.configuration, [...taxFieldList, ...accountingFieldList])
					"
					><template
						v-for="(slot, index) in billingCustomFields"
						v-slot:[slot.slotName]="{ entityToView, className }"
					>
						<v-row
							:key="index"
							:class="isOverride || isOverrideAccounting ? 'override-field mt-4 mb-4' : ''"
						>
							<entity-value-render
								v-if="!isOverride && !isOverrideAccounting"
								:entity="{
									overrideBrand: getOverrideValue(slot.override, null, changeRequestInfo?.id)
										?.value,
								}"
								:isDraftValue="!!className"
								:definition="{
									text: 'Brand',
									type: 'text-combo',
									value: 'overrideBrand',
								}"
								render-null-value
								fetch-reference
							/>
							<div>
								<entity-form-field
									v-if="isOverride || isOverrideAccounting"
									:value="getOverrideValue(slot.override, null, changeRequestInfo.id)?.value"
									:formField="{
										value: slot.override,
										text: `${slot.text}`,
										type: slot.type,
										vee: 'alpha|max:20|brandValidation:' + brandCompare,
										notAllowedDecimal: true,
										mask: slot.mask,
									}"
									:label="slot?.text"
									hide-refresh
									return-object
									@input="
										setOverrideValue(
											$event,
											slot.override,
											slot.formField,
											null,
											changeRequestInfo.id
										)
									"
									@focus="
										setDefaultValue(
											$event,
											slot.override,
											slot.formField,
											null,
											changeRequestInfo.id,
											null,
											'focus',
											changeRequestInfo
										)
									"
								/>
							</div>
						</v-row>
					</template>
				</entity-form>
			</template>

			<template v-slot:imsiRange="{ panel }">
				<entity-data-table
					:entity-headers-name="panel.configuration"
					:entities="changeRequestIMSIs"
					group-by="tableCategory"
					:show-header="false"
					:hidePagination="printSummary"
					:auto-inject-actions="false"
					:default-items-per-page="defaultItemsPerPage"
					:layout-fixed="false"
				>
					<template v-slot:custom.pricePlan="{ entity }">
						<span>{{ showPricePlan(entity) }}</span>
					</template>
				</entity-data-table>
			</template>
			<template v-slot:topLevelOfferings="{ panel }">
				<div v-for="(entity, index) in changeRequestOfferings" :key="index">
					<v-treeview :items="initChangeRequestOfferingsTreeViewConfiguration(entity)" open-all>
						<template v-slot:label="{ item }">
							<template v-if="item.root">
								<div>{{ entity['name'] }}</div>
							</template>
							<template v-if="item.name">
								<div>{{ item['name'] }}</div>
							</template>
						</template>
						<template v-slot:append="{ item }">
							<template v-if="!item.root">
								<template v-if="item.configuration && item.configuration !== 'custom'">
									<entity-form
										:details-fields-name="item.configuration"
										:input-entity="entity"
										disable-actions
										hide-unmodified-fields
									/>
								</template>
								<template v-if="item.headerConfiguration">
									<entity-data-table
										:entity-headers-name="item.headerConfiguration"
										:entities="getEntitiesByConfiguration(entity, item.headerConfiguration)"
										:show-header="false"
										:hidePagination="printSummary"
										:auto-inject-actions="false"
										:default-items-per-page="defaultItemsPerPage"
										:layout-fixed="false"
										:isTextTruncate="
											['headersChangeRequestBusinessRules'].includes(item.headerConfiguration)
										"
										:hideTooltip="
											['headersChangeRequestBusinessRules'].includes(item.headerConfiguration)
										"
									/>
								</template>
							</template>
						</template>
					</v-treeview>
				</div>
			</template>
			<template v-slot:secondLevelOfferings="{ panel }">
				<div v-for="(entity, index) in changeRequestSecondLevelOfferings" :key="index">
					<v-treeview
						:items="initChangeRequestSecondLevelOfferingsTreeViewConfiguration()"
						open-all
					>
						<template v-slot:label="{ item }">
							<template v-if="item.root">
								<div>{{ entity['name'] }}</div>
							</template>
							<template v-if="item.name">
								<div>{{ item['name'] }}</div>
							</template>
						</template>
						<template v-slot:append="{ item }">
							<template v-if="!item.root">
								<template v-if="item.configuration">
									<entity-form
										:details-fields-name="item.configuration"
										:input-entity="entity"
										disable-actions
										hide-unmodified-fields
									/>
								</template>
								<template v-if="item.headerConfiguration">
									<entity-data-table
										:entity-headers-name="item.headerConfiguration"
										:entities="initChangeRequestSecondLevelOfferingsSLOCharacteristics(entity)"
										:show-header="false"
										:hidePagination="printSummary"
										:auto-inject-actions="false"
										:default-items-per-page="defaultItemsPerPage"
										:layout-fixed="false"
									>
										<template
											v-slot:custom.characteristicValues="{ entity: { characteristicValues } }"
										>
											<v-chip
												v-for="characteristic of characteristicValues"
												:key="characteristic.id"
												small
												label
												class="mt-1 mr-1 mb-1"
											>
												{{ characteristic.name }}</v-chip
											>
										</template>
										<template
											v-slot:custom.defaultVal="{
												entity: { defaultListValue, defaultValue, defaultListValues },
											}"
										>
											<span v-if="defaultListValue"> {{ defaultListValue.name }} </span>
											<span v-if="defaultValue"> {{ defaultValue }} </span>
											<span v-if="defaultListValues && defaultListValues.length > 0">
												{{ getItemText(defaultListValues) }}
											</span>
										</template>
									</entity-data-table>
								</template>
							</template>
						</template>
					</v-treeview>
				</div>
			</template>
			<template v-slot:sloPricing>
				<div
					v-for="(entity, index) in changeRequestSecondLevelPricings"
					:key="`${entity['id']}-${index}`"
				>
					<v-treeview
						:items="initChangeRequestSecondLevelPricingTreeViewConfiguration(entity)"
						open-all
					>
						<template v-slot:label="{ item }">
							<template v-if="item.root">
								<div v-if="entity.pricePlanName">{{ entity['pricePlanName'] }}</div>
								<div v-if="entity.ppName">{{ entity['ppName'] }}</div>
							</template>
							<template v-if="item.name">
								<div>{{ item['name'] }}</div>
							</template>
						</template>
						<template v-slot:append="{ item }">
							<template v-if="!item.root">
								<template v-if="item.configuration">
									<template v-if="!item.valueKey">
										<entity-form
											:key="changeResquestSloPricingKey"
											:details-fields-name="item.configuration"
											:input-entity="entity"
											disable-actions
											:hide-unmodified-fields="computedHideUnmodifiedFields"
											:dynamic-hide-config="hideConfig"
											:has-override-field="true"
											:updated-fields-name="
												updateFieldText(item.configuration, [
													...taxFieldList,
													...accountingFieldList,
												])
											"
										>
											<template
												v-slot:custom.view.overrideCategory="{ entityToView, formField, className }"
											>
												<v-row :class="isOverride ? 'override-field mt-4 mb-4' : ''">
													<span v-if="!isOverride" :class="['ml-4', 'override-text', className]">{{
														getOverrideValue('overrideCategory', null, entity.id)?.value?.name
													}}</span>
													<div>
														<entity-reference-field-autocomplete
															v-if="isOverride"
															:items="pricePlanCategoryValues"
															:value="getOverrideValue('overrideCategory', null, entity.id)?.value"
															:label="formField?.text"
															hide-refresh
															return-object
															@input="
																setOverrideValue(
																	$event,
																	'overrideCategory',
																	formField.formField,
																	null,
																	entity.id
																)
															"
															@focus="
																setDefaultValue(
																	$event,
																	'overrideCategory',
																	formField.formField,
																	null,
																	entity.id,
																	null,
																	'focus',
																	entity
																)
															"
														/>
													</div>
												</v-row>
											</template>
											<template
												v-slot:custom.view.overrideCodeTaxCategory="{
													entityToView,
													formField,
													className,
												}"
											>
												<v-row :class="isOverride ? 'override-field mt-4 mb-4' : ''">
													<span v-if="!isOverride" :class="['ml-4', 'override-text', className]">{{
														getOverrideValue('overrideCodeTaxCategory', null, entity.id)?.value
															?.name
													}}</span>
													<div>
														<entity-reference-field-autocomplete
															v-if="isOverride"
															:items="taxValues"
															:value="
																getOverrideValue('overrideCodeTaxCategory', null, entity.id)?.value
															"
															:label="formField?.text"
															hide-refresh
															return-object
															@input="
																setOverrideValue(
																	$event,
																	'overrideCodeTaxCategory',
																	formField.formField,
																	null,
																	entity.id
																)
															"
															@focus="
																setDefaultValue(
																	$event,
																	'overrideCodeTaxCategory',
																	formField.formField,
																	null,
																	entity.id,
																	null,
																	'focus',
																	entity
																)
															"
														/>
													</div>
												</v-row>
											</template>
										</entity-form>
									</template>
									<template
										v-if="item.valueKey && Array.isArray(getObjectFieldValue(entity, item))"
									>
										<template v-for="(subItem, subIndex) in getObjectFieldValue(entity, item)">
											<div :key="subIndex" class="pb-6">
												<entity-date-field :field="subItem['validFrom']" />
												<entity-form
													:details-fields-name="item.configuration"
													:input-entity="subItem"
													disable-actions
													hide-unmodified-fields
												/>
											</div>
										</template>
									</template>
								</template>
							</template>
						</template>
					</v-treeview>
				</div>
			</template>
			<template v-slot:serviceFee="{ panel }">
				<div v-if="changeResquestServiceFeeCharges?.length">
					<entity-data-table
						:entity-headers-name="panel.configuration"
						:entities="changeResquestServiceFeeCharges"
						:hide-search-row="true"
						:hide-refresh-button="true"
						:hidePagination="printSummary"
						:auto-inject-actions="false"
						:default-items-per-page="defaultItemsPerPage"
						:layout-fixed="false"
						:isTextTruncate="true"
					/>
				</div>
			</template>
			<template v-slot:platformFee="{ panel }">
				<div v-if="changeRequestPlatformFeeCharges?.length">
					<entity-data-table
						:entity-headers-name="panel.configuration"
						:entities="changeRequestPlatformFeeCharges"
						:hide-search-row="true"
						:hide-refresh-button="true"
						:hidePagination="printSummary"
						:auto-inject-actions="false"
						:default-items-per-page="defaultItemsPerPage"
						:layout-fixed="false"
						:isTextTruncate="true"
					/>
				</div>
			</template>
			<template v-slot:otcFee>
				<div v-for="(entity, index) in changeRequestOtcFee" :key="`${entity['id']}-${index}`">
					<v-treeview :items="initOtcFeeTreeViewConfiguration(entity)" open-all>
						<template v-slot:label="{ item }">
							<template v-if="item.root">
								<div
									v-if="
										(entity?.configuration && entity?.configuration?.otcFee) ||
										(entity?.oneTimeCharges?.[0] && entity?.oneTimeCharges?.[0]?.otcFee) ||
										(entity?.oneTimeChargesTiers?.[0] && entity?.oneTimeChargesTiers?.[0]?.otcFee)
									"
								>
									{{
										entity.configuration?.otcFee?.name ||
										entity?.oneTimeCharges?.[0]?.otcFee?.name ||
										entity?.oneTimeChargesTiers?.[0]?.otcFee?.name
									}}
								</div>
							</template>
							<template v-if="item?.name">
								<div>{{ item['name'] }}</div>
							</template>
						</template>
						<template v-slot:append="{ item }">
							<template v-if="!item.root">
								<template v-if="item.configuration">
									<template v-if="!item.valueKey">
										<div v-if="item.configuration && entity.configuration">
											<entity-form
												:details-fields-name="item.configuration"
												:input-entity="entity.configuration"
												disable-actions
												hide-unmodified-fields
											/>
										</div>
										<div v-if="entity?.oneTimeCharges">
											<div
												v-for="otcConfiguration in entity?.oneTimeCharges"
												:key="otcConfiguration['fakeId']"
												class="pb-6"
											>
												<entity-date-field :field="otcConfiguration['validFrom']" />
												<entity-form
													:details-fields-name="item.configuration"
													:input-entity="otcConfiguration"
													disable-actions
													hide-unmodified-fields
												/>
											</div>
										</div>
									</template>
									<template v-if="item.valueKey === 'otcFeeTiers'">
										<div v-if="entity?.tiers?.length">
											<div v-for="(tier, i) in entity?.tiers" :key="i">
												<span v-if="tier?.otcTierLevelAttribute">
													{{ tier?.otcTierLevelAttribute?.name }}
												</span>
												<entity-data-table
													entity-headers-name="headersTierPriceSummary"
													:entities="tier?.tiers || []"
													:show-header="false"
													:auto-inject-actions="false"
													:hidePagination="printSummary"
													:default-items-per-page="defaultItemsPerPage"
													:layout-fixed="false"
												/>
											</div>
										</div>
										<div v-if="entity?.oneTimeChargesTiers">
											<div
												v-for="(otcTiers, index) in entity?.oneTimeChargesTiers"
												:key="index"
												class="pb-6"
											>
												<div v-for="(tier, i) in otcTiers?.tiers" :key="i">
													<div v-if="tier?.otcTierLevelAttribute">
														{{ tier?.otcTierLevelAttribute?.name }}
													</div>
													<entity-date-field :field="otcTiers?.validFrom" />
													<entity-data-table
														entity-headers-name="headersTierPriceSummary"
														:entities="tier?.tiers || []"
														:show-header="false"
														:auto-inject-actions="false"
														:hidePagination="printSummary"
														:default-items-per-page="defaultItemsPerPage"
														:layout-fixed="false"
													/>
												</div>
											</div>
										</div>
									</template>

									<template v-if="item.valueKey === 'otcFeeExceptions'">
										<div v-if="entity?.exceptions && entity?.exceptions?.length">
											<entity-data-table
												entity-headers-name="headersViewOTCExceptions"
												:entities="entity?.exceptions || []"
												:hide-search-row="true"
												:hide-refresh-button="true"
												:hidePagination="printSummary"
												:auto-inject-actions="false"
												:default-items-per-page="defaultItemsPerPage"
												:layout-fixed="false"
											/>
										</div>
										<div
											v-if="
												entity?.oneTimeChargesExceptions && entity?.oneTimeChargesExceptions?.length
											"
										>
											<div
												v-for="(otcExceptions, index) in entity?.oneTimeChargesExceptions"
												:key="index"
												class="pb-6"
											>
												<entity-data-table
													entity-headers-name="headersViewOTCExceptions"
													:entities="otcExceptions?.exceptions || []"
													:hide-search-row="true"
													:hidePagination="printSummary"
													:hide-refresh-button="true"
													:auto-inject-actions="false"
													:default-items-per-page="defaultItemsPerPage"
													:layout-fixed="false"
												/>
											</div>
										</div>
									</template>
								</template>
							</template>
						</template>
					</v-treeview>
				</div>
			</template>
			<template v-slot:pricing>
				<div v-for="(entity, index) in changeRequestPricePlan" :key="index">
					<span v-if="entity.deleted" class="grey--text text--lighten-1">{{ entity['name'] }}</span>
					<v-treeview
						v-else
						:items="initChangeRequestPricePlansTreeViewConfiguration(entity)"
						open-all
					>
						<template v-slot:label="{ item }">
							<template v-if="item.root">
								<div :class="`print-key-${entity.name?.replace(/\W/g, '_')}`">
									{{ entity['name'] }}
								</div>
							</template>
							<template v-if="item.name">
								<div :class="`print-key-${item.name?.replace(/\W/g, '_')}`">
									{{ item['name'] }}
								</div>
							</template>
						</template>
						<template v-slot:append="{ item }">
							<div :class="`print-key-${item.valueKey?.replace(/\W/g, '_')}`">
								<template v-if="!item.root">
									<template v-if="item.configuration">
										<template v-if="!item.valueKey">
											<entity-form
												:key="changeRequestPricingKey"
												:details-fields-name="item.configuration"
												:input-entity="entity"
												disable-actions
												:dynamic-hide-config="hideConfig"
												:hide-unmodified-fields="computedHideUnmodifiedFields"
												:has-override-field="true"
												:updated-fields-name="
													updateFieldText(
														item.configuration,
														[...taxFieldList, ...accountingFieldList],
														entity
													)
												"
											>
												<template
													v-slot:custom.view.mrcGLAllocation.glAccountException="{
														entityToView: { mrcGLAllocation },
													}"
												>
													{{ mrcGLAllocation?.glAccountException ? 'On' : 'Off' }}
												</template>
												<template
													v-slot:custom.view.mrcGLAllocation.mrc="{
														entityToView: { mrcGLAllocation },
													}"
												>
													{{ showMrc(mrcGLAllocation, entity) }}
												</template>

												<template
													v-slot:custom.view.overrideBillingProductFamily="{ formField, className }"
												>
													<v-row :class="isOverrideAccounting ? 'override-field mt-4 mb-4' : ''">
														<span
															v-if="!isOverrideAccounting"
															:class="['ml-4', 'override-text', className]"
															>{{
																getOverrideValue('overrideBillingProductFamily', null, entity.id)
																	?.value?.name
															}}</span
														>
														<entity-reference-field-autocomplete
															v-if="isOverrideAccounting"
															:value="
																getOverrideValue('overrideBillingProductFamily', null, entity.id)
																	?.value
															"
															:items="filteredBillingProductFamily"
															:label="formField?.text"
															return-object
															@input="
																setOverrideFormBilling(
																	$event,
																	'overrideBillingProductFamily',
																	formField.formField,
																	null,
																	entity.id
																)
															"
															@focus="
																setDefaultValue(
																	$event,
																	'overrideBillingProductFamily',
																	formField.formField,
																	null,
																	entity.id,
																	null,
																	'focus',
																	entity
																)
															"
															@blur="updatePricingKey"
														/>
													</v-row>
												</template>

												<template
													v-slot:custom.view.overrideGlAccountException="{
														formField,
														entityToView,
														simpleSetter,
														className,
													}"
												>
													<v-row>
														<span
															v-if="!isOverrideAccounting && isOverrideGlAccount"
															:class="['ml-3', 'override-text', className]"
															>{{
																getOverrideValue(
																	'overrideGlAccountException',
																	formField.tab,
																	entity?.id
																)?.value
																	? 'On'
																	: 'Off'
															}}</span
														>
														<v-switch
															v-if="isOverrideAccounting"
															:input-value="
																getOverrideValue(
																	'overrideGlAccountException',
																	formField.tab,
																	entity.id
																)?.value ?? entityToView?.[formField?.tab]?.[formField?.formField]
															"
															inset
															@change="
																setOverrideAccountingException(
																	$event,
																	'overrideGlAccountException',
																	formField.formField,
																	formField.tab,
																	entity.id
																)
															"
														></v-switch>
													</v-row>
												</template>

												<template
													v-for="(slot, index) in accountingCustomFields"
													v-slot:[slot.slotName]="{ formField, className }"
												>
													<v-row
														:key="index"
														:class="isOverrideAccounting ? 'override-field mt-4 mb-4' : ''"
													>
														<span v-if="!isOverrideAccounting" class="ml-3 override-text"
															>{{ displayDynamicValue(slot, formField, entity) }}
														</span>
														<div>
															<entity-form-field
																v-if="isOverrideAccounting"
																:value="
																	getOverrideValue(slot.override, formField.tab, entity.id)?.value
																"
																:disabled="slot.disabled"
																:formField="{
																	value: slot.override,
																	text: slot?.text,
																	type: slot.type,
																	mask: slot.mask,
																	listName: slot.listName,
																	vee: slot.vee,
																}"
																:label="slot?.text"
																return-object
																hide-refresh
																@input="
																	setOverrideValue(
																		$event,
																		slot.override,
																		formField.formField,
																		formField.tab,
																		entity.id
																	)
																"
																@focus="
																	setDefaultValue(
																		$event,
																		slot.override,
																		formField.formField,
																		formField.tab,
																		entity.id,
																		null,
																		'focus',
																		entity
																	)
																"
																@blur="updatePricingKey"
															/>
														</div>
													</v-row>
												</template>
											</entity-form>
										</template>
										<template
											v-if="item.valueKey && !Array.isArray(getObjectFieldValue(entity, item))"
										>
											<entity-form
												:details-fields-name="item.configuration"
												:input-entity="getObjectFieldValue(entity, item)"
												disable-actions
												:hide-unmodified-fields="computedHideUnmodifiedFields"
												:dynamic-hide-config="hideConfig"
												:has-override-field="true"
												:updated-fields-name="
													updateFieldText(item.configuration, [
														...taxFieldList,
														...accountingFieldList,
													])
												"
											>
												<template v-slot:custom.view.overrideCategory="{ formField, className }">
													<v-row :class="isOverride ? 'override-field mt-4 mb-4' : ''">
														<span
															v-if="!isOverride"
															:class="['ml-4', 'override-text', className]"
															>{{
																getOverrideValue('overrideCategory', formField.tab, entity.id)
																	?.value?.name
															}}</span
														>
														<div>
															<entity-reference-field-autocomplete
																v-if="isOverride"
																:items="pricePlanCategoryValues"
																:value="
																	getOverrideValue('overrideCategory', formField.tab, entity.id)
																		?.value
																"
																:label="formField?.text"
																hide-refresh
																return-object
																@input="
																	setOverrideValue(
																		$event,
																		'overrideCategory',
																		formField.formField,
																		formField.tab,
																		entity.id
																	)
																"
																@focus="
																	setDefaultValue(
																		$event,
																		'overrideCategory',
																		formField.formField,
																		formField.tab,
																		entity.id,
																		null,
																		'focus',
																		entity
																	)
																"
															/>
														</div>
													</v-row>
												</template>
												<template
													v-slot:custom.view.overrideCodeTaxCategory="{
														entityToView,
														formField,
														className,
													}"
												>
													<v-row :class="isOverride ? 'override-field mt-4 mb-4' : ''">
														<span
															v-if="!isOverride"
															:class="['ml-4', 'override-text', className]"
															>{{
																getOverrideValue(
																	'overrideCodeTaxCategory',
																	formField.tab,
																	entity.id
																)?.value?.name
															}}</span
														>
														<div>
															<entity-reference-field-autocomplete
																v-if="isOverride"
																:items="taxValues"
																:value="
																	getOverrideValue(
																		'overrideCodeTaxCategory',
																		formField.tab,
																		entity.id
																	)?.value
																"
																:label="formField?.text"
																hide-refresh
																return-object
																@input="
																	setOverrideValue(
																		$event,
																		'overrideCodeTaxCategory',
																		formField.formField,
																		formField.tab,
																		entity.id
																	)
																"
																@focus="
																	setDefaultValue(
																		$event,
																		'overrideCodeTaxCategory',
																		formField.formField,
																		formField.tab,
																		entity.id,
																		null,
																		'focus',
																		entity
																	)
																"
															/>
														</div>
													</v-row>
												</template>
											</entity-form>
										</template>
										<template
											v-if="item.valueKey && Array.isArray(getObjectFieldValue(entity, item))"
										>
											<template v-for="(subItem, subIndex) in getObjectFieldValue(entity, item)">
												<div :key="subIndex" class="pb-6">
													<entity-date-field
														:class="subItem.deleted ? 'text-deleted' : ''"
														:field="subItem['validFrom']"
													/>
													<entity-form
														:details-fields-name="item.configuration"
														:input-entity="subItem"
														:deleted-form="subItem?.deleted"
														disable-actions
														:hide-unmodified-fields="computedHideUnmodifiedFields"
														:dynamic-hide-config="hideConfig"
														:has-override-field="true"
														:updated-fields-name="
															updateFieldText(item.configuration, [
																...taxFieldList,
																...accountingFieldList,
															])
														"
													>
														<template
															v-slot:custom.view.overrideCategory="{ formField, className }"
														>
															<v-row :class="isOverride ? 'override-field mt-4 mb-4' : ''">
																<span
																	v-if="!isOverride"
																	:class="['ml-4', 'override-text', className]"
																	>{{
																		getOverrideValue(
																			'overrideCategory',
																			formField.tab,
																			entity.id,
																			subItem['validFrom']
																		)?.value?.name
																	}}</span
																>
																<div>
																	<entity-reference-field-autocomplete
																		v-if="isOverride"
																		:items="pricePlanCategoryValues"
																		:value="
																			getOverrideValue(
																				'overrideCategory',
																				formField.tab,
																				entity.id,
																				subItem['validFrom']
																			)?.value
																		"
																		:label="formField?.text"
																		hide-refresh
																		return-object
																		@input="
																			setOverrideValue(
																				$event,
																				'overrideCategory',
																				formField.formField,
																				formField.tab,
																				entity.id,
																				subItem['validFrom']
																			)
																		"
																		@focus="
																			setDefaultValue(
																				$event,
																				'overrideCategory',
																				formField.formField,
																				formField.tab,
																				entity.id,
																				subItem['validFrom'],
																				'focus',
																				entity,
																				subIndex
																			)
																		"
																	/>
																</div>
															</v-row>
														</template>
														<template
															v-slot:custom.view.overrideCodeTaxCategory="{ formField, className }"
														>
															<v-row :class="isOverride ? 'override-field mt-4 mb-4' : ''">
																<span
																	v-if="!isOverride"
																	:class="['ml-4', 'override-text', className]"
																	>{{
																		getOverrideValue(
																			'overrideCodeTaxCategory',
																			formField.tab,
																			entity.id,
																			subItem['validFrom']
																		)?.value?.name
																	}}</span
																>
																<div>
																	<entity-reference-field-autocomplete
																		v-if="isOverride"
																		:items="taxValues"
																		:value="
																			getOverrideValue(
																				'overrideCodeTaxCategory',
																				formField.tab,
																				entity.id,
																				subItem['validFrom']
																			)?.value
																		"
																		:label="formField?.text"
																		hide-refresh
																		return-object
																		@input="
																			setOverrideValue(
																				$event,
																				'overrideCodeTaxCategory',
																				formField.formField,
																				formField.tab,
																				entity.id,
																				subItem['validFrom']
																			)
																		"
																		@focus="
																			setDefaultValue(
																				$event,
																				'overrideCodeTaxCategory',
																				formField.formField,
																				formField.tab,
																				entity.id,
																				subItem['validFrom'],
																				'focus',
																				entity,
																				subIndex
																			)
																		"
																	/>
																</div>
															</v-row>
														</template>
													</entity-form>
													<template v-if="item.tables">
														<template v-for="(tableItem, tableIndex) in item.tables">
															<entity-data-table
																v-if="getListFieldValueKey(subItem, tableItem).length"
																:key="tableIndex"
																:entity-headers-name="tableItem.headerConfiguration"
																:entities="getListFieldValueKey(subItem, tableItem)"
																:show-header="false"
																:showDeletedTable="subItem?.deleted"
																:hidePagination="printSummary"
																:auto-inject-actions="false"
																:default-items-per-page="defaultItemsPerPage"
																:layout-fixed="false"
															>
																<template
																	v-slot:custom.onnetEventClassName.name="{
																		entity: { onnetEventClassName },
																	}"
																>
																	<template
																		v-if="onnetEventClassName && onnetEventClassName.length"
																	>
																		<v-chip
																			v-for="eventClass of onnetEventClassName"
																			:key="eventClass.id"
																			small
																			label
																			class="mt-1 mr-1 mb-1"
																		>
																			{{ eventClass.name }}</v-chip
																		>
																	</template>
																</template>
																<template
																	v-slot:custom.offnetEventClassName.name="{
																		entity: { offnetEventClassName },
																	}"
																>
																	<template
																		v-if="offnetEventClassName && offnetEventClassName.length"
																	>
																		<v-chip
																			v-for="eventClass of offnetEventClassName"
																			:key="eventClass.id"
																			small
																			label
																			class="mt-1 mr-1 mb-1"
																		>
																			{{ eventClass.name }}</v-chip
																		>
																	</template>
																</template>
																<template
																	v-slot:custom.onneteventclass="{ entity: { onneteventclass } }"
																>
																	<template v-if="onneteventclass && onneteventclass.length">
																		<v-chip
																			v-for="event of onneteventclass"
																			:key="event.id"
																			small
																			label
																			class="mt-1 mr-1 mb-1"
																		>
																			{{ event.name }}</v-chip
																		>
																	</template>
																</template>
																<template
																	v-slot:custom.offneteventclass="{ entity: { offneteventclass } }"
																>
																	<template v-if="offneteventclass && offneteventclass.length">
																		<v-chip
																			v-for="event of offneteventclass"
																			:key="event.id"
																			small
																			label
																			class="mt-1 mr-1 mb-1"
																		>
																			{{ event.name }}</v-chip
																		>
																	</template>
																</template>
																<template v-slot:custom.mrcIncdOverage="{ entity }">
																	<template v-if="entity.pricingType.includes('Included Usage')">
																		{{
																			entity.mrcIncdOverage +
																			' ' +
																			getFixedOverageUnit(entity.overageUnit)
																		}}
																	</template>
																	<template v-else>-</template>
																</template>
																<template v-slot:custom.overageCharge="{ entity }">
																	<template v-if="entity.pricingType.includes('Included Usage')">
																		{{ entity.charge + '/' + entity.measurement }}
																	</template>
																	<template v-else>-</template>
																</template>
																<template v-slot:custom.charge="{ entity }">
																	<template v-if="!entity.pricingType.includes('Included Usage')">
																		{{ entity.charge + '/' + entity.measurement }}
																	</template>
																	<template v-else>-</template>
																</template>
															</entity-data-table>
														</template>
													</template>
												</div>
											</template>
										</template>
									</template>
									<template v-if="item.headerConfiguration">
										<div
											v-if="
												getSystemInfo?.irgEnabled === 'true' &&
												['irpData', 'irpVoice', 'irpSms'].includes(item.valueKey)
											"
										>
											<span class="irgDefaultLabel">Configure as IRG Default:</span>
											<span class="irgDefaultValue">{{
												entity['configureIrgDefault'][item.valueKey]
											}}</span>
										</div>
										<template v-if="item.valueKey && getListFieldValueKey(entity, item).length">
											<template v-if="item.heading">
												<div class="change-request-expansion-view tmo-typography-15px-medium">
													{{ item.heading }}
												</div>
											</template>
											<entity-data-table
												:entity-headers-name="item.headerConfiguration"
												:entities="getListFieldValueKey(entity, item)"
												:show-header="false"
												:hidePagination="printSummary"
												:auto-inject-actions="false"
												:default-items-per-page="defaultItemsPerPage"
												:layout-fixed="false"
											>
												<template
													v-slot:custom.onnetEventClassName.name="{
														entity: { onnetEventClassName },
													}"
												>
													<template v-if="onnetEventClassName && onnetEventClassName.length">
														<v-chip
															v-for="eventClass of onnetEventClassName"
															:key="eventClass.id"
															small
															label
															class="mt-1 mr-1 mb-1"
														>
															{{ eventClass.name }}</v-chip
														>
													</template>
												</template>
												<template
													v-slot:custom.offnetEventClassName.name="{
														entity: { offnetEventClassName },
													}"
												>
													<template v-if="offnetEventClassName && offnetEventClassName.length">
														<v-chip
															v-for="eventClass of offnetEventClassName"
															:key="eventClass.id"
															small
															label
															class="mt-1 mr-1 mb-1"
														>
															{{ eventClass.name }}</v-chip
														>
													</template>
												</template>
												<template v-slot:custom.onneteventclass="{ entity: { onneteventclass } }">
													<template v-if="onneteventclass && onneteventclass.length">
														<v-chip
															v-for="event of onneteventclass"
															:key="event.id"
															small
															label
															class="mt-1 mr-1 mb-1"
														>
															{{ event.name }}</v-chip
														>
													</template>
												</template>
												<template v-slot:custom.offneteventclass="{ entity: { offneteventclass } }">
													<template v-if="offneteventclass && offneteventclass.length">
														<v-chip
															v-for="event of offneteventclass"
															:key="event.id"
															small
															label
															class="mt-1 mr-1 mb-1"
														>
															{{ event.name }}</v-chip
														>
													</template>
												</template>
												<template v-slot:custom.mrcIncdOverage="{ entity }">
													<template v-if="entity.pricingType.includes('Included Usage')">
														{{
															entity.mrcIncdOverage + ' ' + getFixedOverageUnit(entity.overageUnit)
														}}
													</template>
													<template v-else>-</template>
												</template>
												<template v-slot:custom.overageCharge="{ entity }">
													<template v-if="entity.pricingType.includes('Included Usage')">
														{{ entity.charge + '/' + entity.measurement }}
													</template>
													<template v-else>-</template>
												</template>
												<template v-slot:custom.charge="{ entity }">
													<template v-if="!entity.pricingType.includes('Included Usage')">
														{{ entity.charge + '/' + entity.measurement }}
													</template>
													<template v-else>-</template>
												</template>
											</entity-data-table>
										</template>
									</template>
								</template>
							</div>
						</template>
					</v-treeview>
				</div>
				<div
					v-for="(roamingRates, index) in changeRequestSuspendFeeAndRoamingRates"
					:key="roamingRates.fakeId"
				>
					<entity-form
						:key="roamingRates.fakeId"
						details-fields-name="formViewChangeRequestSuspendFeeAndRoamingRates"
						:input-entity="roamingRates"
						disable-actions
						hide-unmodified-fields
					/>
					<div
						v-if="attachmentFile && index === 0"
						class="international-roaming-parameters"
						v-bind:key="changeRequestSuspendFeeAndRoamingRatesKey[index]"
					>
						<div class="px-0 d-flex align-center col col-12">
							<span class="text-subtitle-2 black--text mr-2">
								{{ $t('app.label.tmo.INTERNATIONAL_ROAMING_PARAMETERS') }}
							</span>
						</div>
						<div class="international-roaming-parameters-download" @click="downloadFile()">
							<v-icon>{{ 'mdi-file-outline' }}</v-icon>
							<span>{{ attachmentFile.name }}</span>
						</div>
					</div>
				</div>
				<div
					v-for="(suspendDormancyFee, index) in changeRequestSuspendDormancyFee"
					:key="changeRequestSuspendDormancyFeeKey?.[index]"
				>
					<entity-form
						:key="changeRequestSuspendDormancyFeeKey?.[index]"
						details-fields-name="formViewChangeRequestSuspendDormancyFee"
						:input-entity="suspendDormancyFee"
						disable-actions
						hide-unmodified-fields
					/>
				</div>
				<div
					v-for="(dormancyFee, index) in changeRequestDormancyFee"
					:key="changeRequestDormancyFeeKey[index]"
				>
					<entity-form
						:key="changeRequestDormancyFeeKey[index]"
						details-fields-name="formViewChangeRequestDormancyFee"
						:input-entity="dormancyFee"
						disable-actions
						hide-unmodified-fields
						:dynamic-hide-config="hideConfig"
					>
						<template v-slot:custom.view.overrideCategory="{ formField, className }">
							<v-row :class="isOverride ? 'override-field mt-4 mb-4' : ''">
								<span v-if="!isOverride" :class="['ml-4', 'override-text', className]">{{
									getOverrideValue('overrideCategory', null, changeRequestDormancyFeeKey[index]?.id)
										?.value.name
								}}</span>

								<div>
									<entity-reference-field-autocomplete
										v-if="isOverride"
										:items="pricePlanCategoryValues"
										:value="
											getOverrideValue(
												'overrideCategory',
												null,
												changeRequestDormancyFeeKey[index]?.id
											)?.value
										"
										:label="formField?.text"
										hide-refresh
										return-object
										@input="
											setOverrideValue(
												$event,
												'overrideCategory',
												formField.formField,
												null,
												changeRequestDormancyFeeKey[index]?.id
											)
										"
										@focus="
											setDefaultValue(
												$event,
												'overrideCategory',
												formField.formField,
												null,
												changeRequestDormancyFeeKey[index]?.id,
												null,
												'focus',
												changeRequestDormancyFeeKey[index],
												index
											)
										"
									/>
								</div>
							</v-row>
						</template>
						<template v-slot:custom.view.overrideCodeTaxCategory="{ formField, className }">
							<v-row :class="isOverride ? 'override-field mt-4 mb-4' : ''">
								<span v-if="!isOverride" :class="['ml-4', 'override-text', className]">{{
									getOverrideValue(
										'overrideCodeTaxCategory',
										null,
										changeRequestDormancyFeeKey[index]?.id
									)?.value?.name
								}}</span>
								<div>
									<entity-reference-field-autocomplete
										v-if="isOverride"
										:items="taxValues"
										:value="
											getOverrideValue(
												'overrideCodeTaxCategory',
												null,
												changeRequestDormancyFeeKey[index]?.id
											)?.value
										"
										:label="formField?.text"
										hide-refresh
										return-object
										@input="
											setOverrideValue(
												$event,
												'overrideCodeTaxCategory',
												formField.formField,
												null,
												changeRequestDormancyFeeKey[index]?.id
											)
										"
										@focus="
											setDefaultValue(
												$event,
												'overrideCodeTaxCategory',
												formField.formField,
												null,
												changeRequestDormancyFeeKey[index]?.id,
												null,
												'focus',
												changeRequestDormancyFeeKey[index],
												index
											)
										"
									/>
								</div>
							</v-row>
						</template>
					</entity-form>
				</div>
				<div
					class="ml-4"
					v-if="changeRequestBulkInternationCountryLoad?.length || changeRequestBulkIrgLoad?.length"
				>
					<span class="text-subtitle-2 black--text mr-2">
						{{ $t('app.tab.tmo.BULK_LOAD').toLocaleUpperCase() }}
					</span>
					<div v-if="changeRequestBulkInternationCountryLoad?.length" class="ml-6 mt-4">
						<span class="text-subtitle-2 black--text mr-2">
							{{ $t('app.tab.tmo.BULK_INTERNATIONAL_COUNTRY_LOAD') }}
						</span>

						<div
							v-for="(priceBulkValue, priceIndex) in changeRequestBulkInternationCountryLoad"
							:key="priceBulkValue?.id"
						>
							<v-treeview :items="[...formBulkConfiguration.tree]" open-all>
								<template v-slot:prepend="{ item }">
									<template v-if="item.valueKey === 'bulkTable'">
										<entity-list
											:entity-table-config-name="bulkForm"
											:entities="getPricesPlansValues(priceBulkValue)"
											:auto-inject-actions="false"
											:hide-modify-actions="true"
											:card-wrapper="false"
											:hidePagination="printSummary"
											:custom-table="true"
											:custom-loading="fileLoading"
											hide-search-row
											hide-unmodified-fields
											hide-creation-button
										>
											<template v-slot:customTable="{ entity, index }">
												<tr :key="index">
													<td>{{ entity.pricePlans.name }}</td>
													<td
														v-if="
															(isModifyPartner || changeRequest?.associatedPartner) && index === 0
														"
														:rowspan="getPricesPlansValues(priceBulkValue)?.length"
													>
														<span v-if="priceBulkValue?.validFrom">{{
															formatDisplayDate(priceBulkValue.validFrom)
														}}</span>
													</td>
													<td
														v-if="
															(isModifyPartner || changeRequest?.associatedPartner) && index === 0
														"
														:rowspan="getPricesPlansValues(priceBulkValue)?.length"
													>
														<span v-if="[true, false].includes(priceBulkValue?.deletePending)">{{
															formatBooleanValue(priceBulkValue.deletePending)
														}}</span>
													</td>
													<td
														v-if="index === 0"
														:rowspan="getPricesPlansValues(priceBulkValue)?.length"
													>
														<div
															v-for="event in changeRequestBulkInternationCountryLoad[priceIndex]
																?.eventTypes"
															:key="event"
														>
															<span>{{ event }}</span>
														</div>
													</td>
													<td>
														<div v-for="tlo in entity.tlos" :key="tlo.id">
															<span>{{ tlo.name }}</span>
														</div>
													</td>
													<td>
														<div v-for="brand in entity.brands" :key="brand.id">
															<span>{{ brand.name }}</span>
														</div>
													</td>
													<td
														v-if="index === 0"
														:rowspan="getPricesPlansValues(priceBulkValue)?.length"
													>
														<div
															v-if="changeRequestBulkInternationCountryLoad[priceIndex]?.attachment"
															class="international-roaming-parameters-download"
															@click="
																downloadFile(
																	changeRequestBulkInternationCountryLoad[priceIndex]?.attachment
																)
															"
														>
															<v-icon>{{ 'mdi-file-outline' }}</v-icon>
															<span>{{
																changeRequestBulkInternationCountryLoad[priceIndex]?.attachment
																	?.name
															}}</span>
														</div>
													</td>
												</tr>
											</template>
										</entity-list>
									</template>
								</template>
							</v-treeview>
						</div>
					</div>
					<div v-if="changeRequestBulkIrgLoad?.length" class="ml-6">
						<span class="text-subtitle-2 black--text mr-2">
							{{ $t('app.tab.tmo.BULK_IRG_LOAD') }}
						</span>

						<div
							v-for="(priceBulkValue, priceIndex) in changeRequestBulkIrgLoad"
							:key="priceBulkValue?.id"
						>
							<v-treeview :items="[...formBulkConfiguration.tree]" open-all>
								<template v-slot:prepend="{ item }">
									<template v-if="item.valueKey === 'bulkTable'">
										<entity-list
											:entity-table-config-name="bulkIrgForm"
											:entities="getSloValues(priceBulkValue)"
											:auto-inject-actions="false"
											:hide-modify-actions="true"
											:card-wrapper="false"
											:hidePagination="printSummary"
											:custom-table="true"
											:custom-loading="fileLoading"
											hide-search-row
											hide-unmodified-fields
											hide-creation-button
										>
											<template v-slot:customTable="{ entity, index }">
												<tr :key="index">
													<td>
														<div
															v-for="id in changeRequestBulkIrgLoad[priceIndex]?.offeringId"
															:key="id"
														>
															<span>{{ id }}</span>
														</div>
													</td>

													<td
														v-if="priceBulkValue?.hasOwnProperty('validFrom') && index === 0"
														:rowspan="getSloValues(priceBulkValue)?.length"
													>
														<span v-if="priceBulkValue?.validFrom">{{
															formatDisplayDate(priceBulkValue.validFrom)
														}}</span>
													</td>
													<td
														v-if="priceBulkValue?.hasOwnProperty('deletePending') && index === 0"
														:rowspan="getSloValues(priceBulkValue)?.length"
													>
														<span v-if="[true, false].includes(priceBulkValue?.deletePending)">{{
															formatBooleanValue(priceBulkValue.deletePending)
														}}</span>
													</td>
													<td v-if="index === 0" :rowspan="getSloValues(priceBulkValue)?.length">
														<div
															v-for="event in changeRequestBulkIrgLoad[priceIndex]?.eventTypes"
															:key="event"
														>
															<span>{{ getEvent(event) }}</span>
														</div>
													</td>
													<td v-if="index === 0" :rowspan="getSloValues(priceBulkValue)?.length">
														<div
															v-if="changeRequestBulkIrgLoad[priceIndex]?.attachment"
															class="international-roaming-parameters-download"
															@click="
																downloadFile(changeRequestBulkIrgLoad[priceIndex]?.attachment)
															"
														>
															<v-icon>{{ 'mdi-file-outline' }}</v-icon>
															<span>{{
																changeRequestBulkIrgLoad[priceIndex]?.attachment?.name
															}}</span>
														</div>
													</td>
												</tr>
											</template>
										</entity-list>
									</template>
								</template>
							</v-treeview>
						</div>
					</div>
				</div>
			</template>
			<template v-slot:promotionDiscounts>
				<div v-for="(entity, index) in promotions" :key="index">
					<v-treeview :items="initChangeRequestPromotionsTreeViewConfiguration(entity)" open-all>
						<template v-slot:label="{ item }">
							<template v-if="item.root">
								<div>{{ entity?.promotionInfo?.promotionName || entity?.promotionName }}</div>
							</template>
							<template v-if="item.name">
								<div>{{ item?.name }}</div>
							</template>
						</template>
						<template v-slot:append="{ item }">
							<template v-if="!item.root">
								<template
									v-if="
										item.configuration &&
										entity.promotionInfo &&
										item.configuration === 'formViewPromotionInfo'
									"
								>
									<entity-form
										:details-fields-name="item.configuration"
										:input-entity="getObjectFieldValue(entity, item)"
										disable-actions
										hide-unmodified-fields
									/>
								</template>
								<template
									v-if="
										item.configuration &&
										entity.discountStructure &&
										item.configuration === 'formViewDiscountStructure'
									"
								>
									<entity-form
										:details-fields-name="item.configuration"
										:input-entity="getObjectFieldValue(entity, item)"
										disable-actions
										hide-unmodified-fields
									/>
								</template>
								<template v-if="entity.eligibilityRules && item.eligibility">
									<div>
										<expression-component
											:readonly="true"
											:value="getQueryStruture(entity)"
											class="my-2 py-3"
										/>
									</div>
								</template>
								<template v-if="entity.chargeTypeRules && item.chargeType">
									<template v-for="(charge, index) in getQueryCharge(entity.chargeTypeRules)">
										<div :key="index" class="py-3">
											<v-row>
												<v-col :cols="4">
													<div class="flex-column body-2 mr-1 px-2">
														<span class="font-weight-bold">
															{{ `${$t('app.label.CHARGE_TYPE')}:` }}
														</span>
														<span v-if="charge.chargeType">
															{{ chargeTypeById(charge.chargeType) }}
														</span>
														<span v-else> - </span>
													</div>
												</v-col>
											</v-row>
											<expression-component
												v-model="charge.query"
												:charge-type-mode="true"
												:readonly="true"
												:event-type-id="charge?.chargeType?.toString() ?? ''"
												class="my-2 py-3"
											/>
											<v-divider v-if="index < getQueryCharge(entity.chargeTypeRules).length - 1" />
										</div>
									</template>
								</template>
								<template
									v-if="
										entity.discountStructure?.tieredPromotionFlag == 'Y' && item.headerConfiguration
									"
								>
									<entity-data-table
										:entity-headers-name="item.headerConfiguration"
										:entities="getEntitiesByConfiguration(entity, item.headerConfiguration)"
										:show-header="false"
										:auto-inject-actions="false"
										:hidePagination="printSummary"
										:default-items-per-page="defaultItemsPerPage"
										:layout-fixed="false"
									/>
								</template>
							</template>
						</template>
					</v-treeview>
				</div>
			</template>
			<template v-slot:reports>
				<template v-if="reports.new && reports.new.length">
					<v-list class="change-request-expansion-view__reports" disabled>
						<v-subheader class="tmo-typography-15px-medium">{{
							$t('app.label.tmo.ENABLED_REPORTS')
						}}</v-subheader>
						<v-list-item v-for="(report, index) in reports.new" :key="index">
							<v-list-item-icon>
								<v-icon>{{ globalIcons.actions.confirm }}</v-icon>
							</v-list-item-icon>
							<v-list-item-content>
								<v-list-item-title class="tmo-typography-13px-regular">{{
									report.name
								}}</v-list-item-title>
							</v-list-item-content>
						</v-list-item>
					</v-list>
				</template>
				<template v-if="reports.deleted && reports.deleted.length">
					<v-list class="change-request-expansion-view__reports" disabled>
						<v-subheader class="tmo-typography-15px-medium">{{
							$t('app.label.tmo.DISABLED_REPORTS')
						}}</v-subheader>
						<v-list-item v-for="(report, index) in reports.deleted" :key="index">
							<v-list-item-icon>
								<v-icon>{{ globalIcons.actions.remove }}</v-icon>
							</v-list-item-icon>
							<v-list-item-content>
								<v-list-item-title class="tmo-typography-13px-regular">{{
									report.name
								}}</v-list-item-title>
							</v-list-item-content>
						</v-list-item>
					</v-list>
				</template>
			</template>
			<template v-slot:billingTax="{ panel }">
				<entity-form
					:key="changeRequestBillingTaxKey"
					:details-fields-name="panel.configuration"
					:input-entity="changeRequestBillingTax"
					:isTextTruncate="true"
					disable-actions
					:dynamic-hide-config="hideConfig"
					:hide-unmodified-fields="computedHideUnmodifiedFields"
					:has-override-field="true"
					:updated-fields-name="
						updateFieldText(panel.configuration, [...taxFieldList, ...accountingFieldList])
					"
				>
					<template v-slot:custom.view.overrideBillingAddressLine4="{ formField, className }">
						<v-row :class="isOverride ? 'override-field mt-4 mb-4' : ''">
							<span v-if="!isOverride" :class="['ml-3', 'override-text', className]">{{
								getOverrideValue(formField.value, null, changeRequestBillingTax.id)?.value?.name
							}}</span>
							<div>
								<entity-reference-field-autocomplete
									v-if="isOverride"
									:items="stateValues"
									:value="
										getOverrideValue(formField.value, null, changeRequestBillingTax.id)?.value
									"
									:label="formField?.text"
									hide-refresh
									return-object
									@input="
										setOverrideValue(
											$event,
											formField.value,
											formField.formField,
											null,
											changeRequestBillingTax.id
										)
									"
									@focus="
										setDefaultValue(
											$event,
											formField.value,
											formField.formField,
											null,
											changeRequestBillingTax.id,
											null,
											'focus',
											changeRequestBillingTax
										)
									"
								/>
							</div>
						</v-row>
					</template>
					<template v-slot:custom.view.overrideRatingAddressLine4="{ formField, className }">
						<v-row :class="isOverride ? 'override-field mt-4 mb-4' : ''">
							<span v-if="!isOverride" :class="['ml-3', 'override-text', className]">{{
								getOverrideValue(formField.value, null, changeRequestBillingTax.id)?.value?.name
							}}</span>
							<div>
								<entity-reference-field-autocomplete
									v-if="isOverride"
									:items="stateValues"
									:value="
										getOverrideValue(formField.value, null, changeRequestBillingTax.id)?.value
									"
									:label="formField?.text"
									hide-refresh
									return-object
									@input="
										setOverrideValue(
											$event,
											formField.value,
											formField.formField,
											null,
											changeRequestBillingTax.id
										)
									"
									@focus="
										setDefaultValue(
											$event,
											formField.value,
											formField.formField,
											null,
											changeRequestBillingTax.id,
											null,
											'focus',
											changeRequestBillingTax
										)
									"
								/>
							</div>
						</v-row>
					</template>
					<template
						v-for="(slot, index) in billingCustomFields"
						v-slot:[slot.slotName]="{ entityToView, className }"
					>
						<v-row
							:key="index"
							:class="isOverride || isOverrideAccounting ? 'override-field mt-4 mb-4' : ''"
						>
							<span
								v-if="!isOverride && !isOverrideAccounting"
								:class="['ml-3', 'override-text', className]"
								>{{
									getOverrideValue(slot.override, null, changeRequestBillingTax?.id)?.value
								}}</span
							>
							<div>
								<entity-form-field
									v-if="isOverride || isOverrideAccounting"
									:value="getOverrideValue(slot.override, null, changeRequestBillingTax.id)?.value"
									:formField="{
										value: slot.override,
										text: `${slot.text}`,
										type: slot.type,
										vee: slot.vee,
										notAllowedDecimal: true,
										mask: slot.mask,
									}"
									:label="slot?.text"
									hide-refresh
									return-object
									@input="
										setOverrideValue(
											$event,
											slot.override,
											slot.formField,
											null,
											changeRequestBillingTax.id
										)
									"
									@focus="
										setDefaultValue(
											$event,
											slot.override,
											slot.formField,
											null,
											changeRequestBillingTax.id,
											null,
											'focus',
											changeRequestBillingTax
										)
									"
									@blur="updateBillingTaxKey"
								/>
							</div>
						</v-row>
					</template>
				</entity-form>
				<v-row v-if="billingTaxTableData && !isOverride && !isOverrideAccounting" class="ma-0 pa-0">
					<v-col cols="12" class="px-0 d-flex align-center">
						<span class="text-subtitle-2 black--text mr-2">{{
							$t(`app.tab.tmo.TAX_EXEMPTION`)
						}}</span>
					</v-col>
				</v-row>
				<v-row v-if="billingTaxTableData && !isOverride && !isOverrideAccounting">
					<v-col cols="2">
						<entity-secure-button
							text
							color="primary"
							icon-size="16"
							:loading="currentDownload === 'TAX_EXEMPTION_TEMPLATE'"
							:label="downloadTemplateFileName"
							:content-class="['hyperlink-btn', 'no-capitalize']"
							:icon-embedded="globalIcons.actions.download"
							:is-valid-user="true"
							@click="handleFileDownload(taxAttachmentFile?.id, taxAttachmentFile?.name)"
						/>
					</v-col>
				</v-row>
				<div class="no-print">
					<entity-data-table
						v-if="billingTaxTableData && !isOverride && !isOverrideAccounting"
						entity-headers-name="headersTaxExemption"
						:entities="billingTaxTableData"
						:default-items-per-page="defaultItemsPerPage"
						:auto-inject-actions="false"
						:hidePagination="printSummary"
						hide-refresh-button
						non-version-actions
						hide-search-row
						:layout-fixed="false"
					/>
					<v-banner
						v-if="hasExtraExemptionRecords"
						:icon="globalIcons.label.alert"
						:icon-color="'#FFB02E'"
						:banner-color="'#FFF4CC'"
						color="#FFF4CC"
						banner-width="100%"
						rounded
					>
						{{ $t('app.notification.ATTACH_FILE_INFO_SKIP_RECORDS') }}
					</v-banner>
				</div>
				<div v-if="taxAttachmentFile" class="d-flex justify-space-between print-only">
					<div class="change-request-billing-tax-component-download">
						<v-icon>{{ 'mdi-file-outline' }}</v-icon>
						<span>{{ taxAttachmentFile?.name }}</span>
					</div>
					<div>
						<span class="mr-2">{{ taxAttachmentFile?.size }}</span>
					</div>
				</div>
			</template>
			<template v-slot:mpg="{ panel }">
				<div v-if="deletedMpgs?.length">
					<v-treeview
						class="custom-node"
						:items="initChangeRequestMpgTreeViewDeletedConfiguration()"
						open-all
					>
						<template v-slot:prepend="{ item }">
							<template v-if="item.valueKey === 'mpgDeleted'">
								<v-row v-for="(entity, index) in deletedMpgs" :key="index">
									<div class="tmo-typography-13px-regular text-deleted">
										{{
											entity?.mpgName +
											' ' +
											formatDisplayDate(entity?.validFrom ?? entity?.deletedDate)
										}}
									</div>
								</v-row>
							</template>
						</template>
					</v-treeview>
				</div>

				<div v-for="(entity, index) in changeRequestMpg" :key="index">
					<v-treeview
						class="custom-node"
						:items="initChangeRequestMpgTreeViewConfiguration()"
						open-all
					>
						<template v-slot:label="{ item }">
							<template v-if="item.root">
								<div v-if="entity?.mpgTerms?.mpgName">
									{{ entity?.mpgTerms?.mpgName }}
								</div>
							</template>
							<template v-if="item.name">
								<div>{{ item['name'] }}</div>
							</template>
						</template>
						<template v-slot:prepend="{ item }">
							<template v-if="!item.root">
								<template v-if="item.configuration">
									<template v-if="item.valueKey === 'commitments'">
										<entity-list
											class="mpg-commitments"
											:entity-table-config-name="
												entity.id.includes('-')
													? 'headerCommitmentChargePeriodSummaryModify'
													: 'headerCommitmentChargePeriodSummary'
											"
											:entities="entity.commitments"
											:sub-items-headers="
												entity.id.includes('-')
													? 'headerChargePeriodSummaryModify'
													: 'headerChargePeriodSummary'
											"
											:show-expand="true"
											:auto-inject-actions="false"
											:hide-modify-actions="true"
											:show-sum-in-footer="true"
											:footer-sum-label="$t('app.label.tmo.MPG_TOTAL')"
											:card-wrapper="false"
											:hidePagination="printSummary"
											:total="entity?.mpgTerms?.total"
											:all-items-expanded="viewExpanded"
											hide-search-row
											hide-unmodified-fields
											hide-creation-button
										/>
									</template>
									<template v-if="item.valueKey === 'qrList'">
										<entity-list
											:entity-table-config-name="qualifyingForm"
											:entities="entity?.qrList"
											:auto-inject-actions="false"
											:hide-modify-actions="true"
											:card-wrapper="false"
											:hidePagination="printSummary"
											hide-search-row
											hide-unmodified-fields
											hide-creation-button
										/>
									</template>
									<div class="change-request-expansion-view-mpg">
										<template v-if="item.valueKey === 'mpgTerms' && entity?.mpgTerms?.validFrom">
											<div class="text-subtitle-2 black--text mr-2">
												{{ formatDisplayDate(entity?.mpgTerms?.validFrom) }}
											</div>
										</template>
										<template v-if="item.valueKey === 'mpgTerms'">
											<div class="mt-5" v-for="form in mpgTermsForms" :key="form.detailsFieldsName">
												<entity-form
													:details-fields-name="form.detailsFieldsName"
													:input-entity="entity.mpgTerms"
													disable-actions
													:hide-unmodified-fields="form.hideUnmodifiedFields"
													:border-forms="form.borderForms"
													><template v-slot:custom.view.disclaimer="{ entityToView }">
														<div v-if="entityToView?.disclaimer?.length">
															<v-row
																v-for="(disclaimer, index) in entityToView?.disclaimer"
																:key="index"
															>
																<v-col>
																	<div class="disclaimer-text">
																		{{
																			displayDisclaimer(disclaimer, entity.mpgTerms) || '&mdash;'
																		}}
																	</div>
																</v-col>
															</v-row>
														</div>
														<div v-else>&mdash;</div>
													</template>
												</entity-form>
											</div>
										</template>
									</div>
								</template>
							</template>
						</template>
					</v-treeview>
				</div>
			</template>
			<template v-slot:brps="{ panel }">
				<div v-for="(entity, index) in changeRequestBrps" :key="index">
					<v-treeview
						class="custom-node"
						:items="initChangeRequestBrpsTreeViewConfiguration()"
						open-all
					>
						<template v-slot:label="{ item }">
							<template v-if="item.root">
								<div v-if="entity?.brpsTerms?.brpsName">
									{{ entity?.brpsTerms?.brpsName }}
								</div>
							</template>
							<template v-if="item.name">
								<div>{{ item['name'] }}</div>
							</template>
						</template>
						<template v-slot:prepend="{ item }">
							<template v-if="!item.root">
								<template v-if="item.configuration">
									<div class="change-request-expansion-view-mpg">
										<template v-if="item.valueKey === 'brpsTerms' && entity?.brpsTerms?.validFrom">
											<div class="text-subtitle-2 black--text mr-2">
												{{ formatDisplayDate(entity?.brpsTerms?.validFrom) }}
											</div>
										</template>
										<template v-if="item.valueKey === 'brpsTerms'">
											<entity-form
												:details-fields-name="item.configuration"
												:input-entity="entity.brpsTerms"
												disable-actions
												border-forms
												hide-unmodified-fields
											>
											</entity-form>
										</template>
									</div>
									<template v-if="item.valueKey === 'brpsRevenue'">
										<entity-list
											entity-table-config-name="headersBrpsRevenueSummary"
											:entities="entity?.qrList"
											:auto-inject-actions="false"
											:hide-modify-actions="true"
											:card-wrapper="false"
											:hidePagination="printSummary"
											:group-values-header-name="!printSummary ? 'plansNames' : ''"
											hide-search-row
											hide-unmodified-fields
											hide-creation-button
										/>
									</template>
								</template>
							</template>
						</template>
					</v-treeview>
				</div>
			</template>
			<template v-slot:irgs="{ panel }">
				<div v-for="(entity, index) in changeRequestIrg" :key="index">
					<v-treeview
						class="custom-node"
						:items="initChangeRequestIrgTreeViewConfiguration()"
						open-all
					>
						<template v-slot:label="{ item }">
							<template v-if="item.name">
								<div>{{ `${entity['name']} - ${entity['eventType']} ` }}</div>
							</template>
						</template>
						<template v-slot:prepend="{ item }">
							<template v-if="!item.root">
								<template v-if="item.configuration">
									<div
										v-for="(entityTable, tableIndex) in formatIrgTable(entity)"
										:key="tableIndex"
									>
										<template v-if="entityTable?.validFrom">
											<div class="text-subtitle-2 black--text ml-2">
												{{ formatDisplayDate(entityTable?.validFrom) }}
											</div>
										</template>
										<entity-data-table
											:key="tableIndex"
											:entity-headers-name="item.configuration"
											:entities="entityTable.countries"
											:show-header="false"
											:hidePagination="printSummary"
											:auto-inject-actions="false"
											:default-items-per-page="defaultItemsPerPage"
											:layout-fixed="false"
										>
										</entity-data-table>
									</div>
								</template>
							</template>
						</template>
					</v-treeview>
				</div>
			</template>
		</entity-expansion-panels>

		<v-row v-if="isOverridingValues" class="ma-0 pa-0 no-print" id="overrideSection">
			<v-col cols="12" class="px-0 d-flex justify-end">
				<entity-secure-button
					:label="$t('app.dynamic.buttonNames.Close')"
					content-class="mb-3 mr-2"
					small
					@click="discardOverrideChanges"
				/>
				<entity-secure-button
					contentClass="mb-3 mr-2 primary"
					:label="$t('app.buttonNames.tmo.SAVE_OVERRIDES')"
					small
					@click="overrideComplete"
				/>
			</v-col>
		</v-row>

		<v-row v-if="getActions().length" class="ma-0 pa-0 no-print">
			<v-col cols="12" class="px-0 d-flex justify-end">
				<entity-secure-button
					v-for="changeRequestAction of getActions()"
					:key="changeRequestAction.name"
					:color="changeRequestAction.color"
					:permission-key="changeRequestAction.permissionKey"
					:loading="loadingSubmitButton && dialogProps.action == changeRequestAction.action"
					:icon-embedded="changeRequestAction.icon"
					:label="changeRequestAction.name"
					:disabled="changeRequestAction?.disabled ?? disabled"
					:is-valid-user="true"
					content-class="mr-2"
					@click="openChangeRequestPopup(changeRequestAction)"
				/>
			</v-col>
		</v-row>

		<entity-dialog
			v-if="showTaxRejectDialog || showAccountRejectDialog"
			v-model="showRejectApprovalDialog"
			content-class="rejection"
			width="440"
			:title="
				showTaxRejectDialog
					? $t('app.buttonNames.tmo.TAX_REJECT')
					: $t('app.buttonNames.tmo.ACCOUNTING_REJECT')
			"
			@close="closeRejectApprovalDialog"
		>
			{{ $t('app.label.tmo.CR_REJECTION_REASON') }}
			<entity-form
				details-fields-name="formRejectApproval"
				:input-entity="rejectTaxConfig"
				action-override="create"
				:create-button-name="$t(`app.dynamic.buttonNames.Confirm`)"
				:resize-text-area="true"
				@actionDiscardCreateEditEntity="closeRejectApprovalDialog"
				@entityCreationDelegate="rejectApproval"
			>
			</entity-form>
		</entity-dialog>

		<entity-dialog
			v-if="showApprovalDialog"
			v-model="showApprovalDialog"
			content-class="confirmation"
			:title="
				isAccountingApprover
					? $t('app.buttonNames.tmo.ACCOUNTING_APPROVAL_REQUIRED')
					: $t('app.buttonNames.tmo.TAX_APPROVAL_REQUIRED')
			"
			width="440"
			@close="closeConfirmApprovalDialog"
		>
			<div class="entity-confirmation-dialog__confirm-dialog d-flex">
				<div class="entity-confirmation-dialog__confirm-dialog-content">
					<div
						class="entity-confirmation-dialog__confirm-dialog tmo-typography-13px-regular ml-1 align-center"
					>
						<div>{{ $t('app.label.tmo.APPROVAL_CONFIRMATION') }}</div>
					</div>
				</div>
			</div>
			<v-row class="mt-5 mb-5 ml-1">
				<entity-secure-button
					color="primary"
					icon-size="16"
					:label="$t('app.buttonNames.Confirm')"
					@click="approve"
				/>
				<cancel-action-button class="mr-3 ml-2" @cancelAction="closeConfirmApprovalDialog" />
			</v-row>
		</entity-dialog>

		<entity-dialog v-model="overrideDialog" width="440" @close="overrideDialog = false">
			<entity-banner
				:banner-text="$t('app.label.tmo.UNDONE')"
				:icon="globalIcons.label.alertOutline"
				:icon-color="'#000'"
				:banner-color="'#fff'"
				banner-width="100%"
			/>
			<div class="ml-11">{{ $t('app.label.tmo.OVERRIDE_MESSAGE') }}</div>
			<div class="ml-11 mt-4">{{ $t('app.label.tmo.CONTINUE_MESSAGE') }}</div>
			<div class="d-flex mt-5 ml-11">
				<entity-secure-button
					contentClass="mb-3 mr-2 primary"
					:label="$t('app.buttonNames.tmo.APPROVE')"
					small
					@click="taxApproval"
				/>
				<entity-secure-button
					:label="$t('app.dynamic.buttonNames.Cancel')"
					content-class="mb-3 mr-2"
					small
					@click="overrideDialog = false"
				/>
			</div>
		</entity-dialog>

		<entity-dialog
			v-if="noteDialog"
			v-model="noteDialog"
			width="440"
			:title="$t('app.label.tmo.ADD_NOTE_TITLE', { title: getChangeRequest?.name })"
			@close="closeNotes"
		>
			<entity-form-field
				filled
				rounded
				dense
				style="flex: 0 0 33.3%"
				input-class="tmo-generic-price-component__date"
				:value="newNotes"
				v-model="newNotes"
				:form-field="{
					value: 'newNotes',
					text: 'Notes',
					type: 'text-description',
					vee: 'required|max:255',
				}"
			/>
			<div class="d-flex">
				<entity-secure-button
					contentClass="mb-3 mr-2 primary"
					:label="$t('app.dynamic.buttonNames.Confirm')"
					small
					:is-valid-user="true"
					:disabled="!newNotes"
					@click="addNotes"
				/>
				<entity-secure-button
					:label="$t('app.dynamic.buttonNames.Cancel')"
					content-class="mb-3 mr-2"
					small
					:is-valid-user="true"
					@click="closeNotes"
				/>
			</div>
		</entity-dialog>

		<entity-dialog v-model="reviseDialog" width="440" @close="reviseDialog = false">
			<entity-banner
				:banner-text="$t('app.label.tmo.REVISE_REQUEST')"
				:icon="globalIcons.label.alertOutline"
				:icon-color="'#000'"
				:banner-color="'#fff'"
				banner-width="100%"
			/>
			<div class="ml-11">{{ $t('app.label.tmo.REVISE_MESSAGE') }}</div>
			<div class="ml-11 mt-4">{{ $t('app.label.tmo.CONTINUE_MESSAGE') }}</div>
			<div class="d-flex mt-5 ml-11">
				<entity-secure-button
					contentClass="mb-3 mr-2 primary"
					:label="$t('app.buttonNames.tmo.CONTINUE')"
					small
					@click="postChangeRequestAction"
				/>
				<entity-secure-button
					:label="$t('app.dynamic.buttonNames.Cancel')"
					content-class="mb-3 mr-2"
					small
					@click="reviseDialog = false"
				/>
			</div>
		</entity-dialog>
	</div>
</template>

<script>
import EntityExpansionPanels from '@/components/commons/EntityExpansionPanels';
import TmoEntitySimpleDialog from '@/components/commons/tmo/TmoEntitySimpleDialog';
import EntityForm from '@/components/commons/EntityForm';
import EntityDataTable from '@/components/commons/EntityDataTable';
import EntityDateField from '@/components/commons/EntityDateField';
import EntityBanner from '@/components/commons/EntityBanner';
import { WIZARD_ENTITY_CONFIG } from '@/utils/mixins/enums/tmo/wizard-entity-config';
import { WIZARD_ACTIONS, EXPORT_CR_ACTIONS } from '@/utils/mixins/enums/tmo/wizard-actions';
import { ConfigurationFactory } from '@/utils/configuration/ConfigurationFactory';
import { RepositoryFactory } from '@/utils/repository/RepositoryFactory';
import { get, isEmpty, cloneDeep, isEqual, omit, method } from 'lodash-es';
import { mapGetters } from 'vuex';
import { compareStrings } from '@/utils/helpers/compare.helper';
import EntityFormField from '@/components/commons/EntityFormField';
import EntityValueRender from '@/components/commons/EntityValueRender';
import EntityList from '@/components/commons/EntityList.vue';
import { EventBus } from '@/plugins/event-bus';
import { TABLE_CATEGORIES } from '@/utils/mixins/enums/tmo/table-categories';
import EntitySecureButton from '@/components/commons/security/access-control/EntitySecureButton';
import ExpressionComponent from '@/components/business-rule/business-policy-rule/components/expression-group/ExpressionComponent.vue';
import { PERMISSION_KEYS_ENUM } from '@/utils/mixins/enums/permissions/permissionKeysEnum';
import { SCENARIO_KEYS_ENUM } from '@/utils/mixins/enums/permissions/scenarioKeysEnum';
import { CHANGE_REQUEST_STATUSES } from '@/utils/mixins/enums/tmo/change-request-statuses';
import isObject from 'lodash-es/isObject';
import { v4 as uuidv4 } from 'uuid';
import { CATEGORY_NAMES, APPROVAL_NAMES } from '@/utils/mixins/enums/tmo/change-request-constants';
import { transformToCombinedUnitsModel } from '@/components/tmo/change-requests/wizard/price-plan/price-plan-wizard-steps/pricing-subtubs/combinedUnits/CombinedUnits.helper';
import TmoProgressLinear from '@/components/commons/tmo/TmoProgressLinear.vue';
import PricingMixin from '@/components/tmo/prices/mixins/PricingMixin';
import TmoLoader from '@/components/commons/tmo/TmoLoader.vue';
import EntityReferenceFieldAutocomplete from '@/components/commons/EntityReferenceFieldAutocomplete';
import Formatters from '@/utils/Formatters';
import moment from 'moment/moment';
import { MPG_DISCLAIMER_ID } from '@/utils/mixins/enums/tmo/mpg';
import EntityDialog from '@/components/commons/EntityDialog.vue';
import CancelActionButton from '@/components/commons/utils/CancelActionButton.vue';
import { generateUniqueId } from '@/components/tmo/change-requests/PromiseIdsPoll';
import { MRC_PRICE_CATEGORIES } from '@/utils/mixins/enums/price/pricePlansEnum';
import { ROLE_LIST, ROLE_ID_LIST } from '@/utils/mixins/enums/tmo/common-constants';
import {
	OVERRIDE_CUSTOM_FIELD_LIST,
	OVERRIDE_FIELD_LIST,
	SECTION_FIELD_LIST,
} from '@/utils/mixins/enums/tmo/override-fields-action';

export default {
	name: 'ChangeRequestExpansionViewComponent',
	components: {
		CancelActionButton,
		TmoProgressLinear,
		ExpressionComponent,
		EntityList,
		EntityBanner,
		EntityDataTable,
		EntityFormField,
		EntityValueRender,
		EntityReferenceFieldAutocomplete,
		EntityExpansionPanels,
		EntityForm,
		EntitySecureButton,
		EntityDateField,
		TmoEntitySimpleDialog,
		TmoLoader,
		EntityDialog,
	},
	mixins: [PricingMixin],
	props: {
		changeRequest: {
			type: Object,
		},
		validationErrors: {
			type: Array,
		},
		step: {
			type: Number,
		},
		fetchDataOnCreated: {
			type: Boolean,
			default: false,
		},
		overrideType: {
			type: String,
		},
		summaryStep: {
			type: Number,
			default: 10,
		},
		showApprovalDialog: {
			type: Boolean,
			default: false,
		},
		ignoreValidation: {
			type: Boolean,
			default: true,
		},
	},
	data() {
		return {
			reviseAction: {
				name: 'Revise',
				icon: 'mdi-clipboard-edit-outline',
				action: 'revise',
				permissionKey: PERMISSION_KEYS_ENUM.CR_REVISE,
				loading: false,
				color: 'warning',
			},
			deployAction: {
				name: 'Deploy',
				icon: 'mdi-cogs',
				action: 'deploy',
				permissionKey: PERMISSION_KEYS_ENUM.CR_APPROVE,
				scenario: this.getCurrentScenario(),
				loading: false,
				color: 'success',
			},
			rejectAction: {
				name: 'Reject',
				icon: 'mdi-close',
				action: 'cancel',
				permissionKey: PERMISSION_KEYS_ENUM.CR_CANCEL,
				loading: false,
				color: 'error',
			},
			revertAction: {
				name: 'Revert',
				icon: 'mdi-backup-restore',
				action: 'revert',
				permissionKey: PERMISSION_KEYS_ENUM.CR_APPROVE,
				scenario: this.getCurrentScenario(),
				loading: false,
				color: 'warning',
			},
			mpgTermsForms: [
				{
					detailsFieldsName: 'formMpgSummaryView',
					borderForms: true,
					hideUnmodifiedFields: true,
				},
				{
					detailsFieldsName: 'formMpgDisclaimerViewSummary',
					borderForms: false,
					hideUnmodifiedFields: false,
				},
			],
			taxFields: OVERRIDE_FIELD_LIST.TAX_FIELDS,
			accountingFields: OVERRIDE_FIELD_LIST.ACCOUNTING_FIELDS,
			taxFieldList: [],
			accountingFieldList: [],
			overrideAccountingMrcGlFields: OVERRIDE_FIELD_LIST.OVERRIDE_MRC_FIELDS,
			disabled: false,
			viewExpanded: false,
			fileLoading: false,
			reports: [],
			promotions: [],
			taxApproverId: '9170956349913034302',
			accountingApproverId: '9170956342013034402',
			overrideValueAttachmentFile: null,
			overrideValues: [],
			billingTaxTableDataOverride: null,
			pricePlanCategoryValues: [],
			stateValues: [],
			isOverride: false,
			isOverrideAccounting: false,
			accountingCustomFields: OVERRIDE_CUSTOM_FIELD_LIST.ACCOUNTING_CUSTOM_FIELDS,
			TAX_APPROVAL_PERMISSION: PERMISSION_KEYS_ENUM.TAX_APPROVAL,
			billingCustomFields: OVERRIDE_CUSTOM_FIELD_LIST.BILLING_CUSTOM_FIELDS,
			partnerOverrideField: OVERRIDE_CUSTOM_FIELD_LIST.PARTNER_CUSTOM_FIELD,
			overrideFieldList: [],
			panels: [0, 1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12, 13, 14, 15, 16, 17],
			overridePanels: [0, 1, 2],
			expansionPanelsConfig: [
				{
					title: this.$t('app.label.tmo.TAX_TEAM_APPROVALS'),
					configuration: 'formApproverDetailsView',
					name: WIZARD_ENTITY_CONFIG.TAX_TEAM_APPROVALS,
					hideAction: true,
					disabled: () => false,
					hide: () => !this.isSubmittedForTaxApproval,
				},
				{
					title: this.$t('app.label.tmo.ACCOUNTING_TEAM_APPROVALS'),
					configuration: 'formApproverDetailsView',
					name: WIZARD_ENTITY_CONFIG.ACCOUNTING_TEAM_APPROVALS,
					hideAction: true,
					disabled: () => false,
					hide: () => !this.isSubmittedForAccountingApproval,
				},
				{
					title: this.$t('app.label.tmo.CHANGE_REQUEST'),
					configuration: 'formChangeRequestDetailsView',
					name: WIZARD_ENTITY_CONFIG.CHANGE_REQUEST,
					disabled: () => isEmpty(this.changeRequest),
					hide: () => false,
				},
				{
					title: this.$t('app.tab.tmo.INFO'),
					configuration: 'formChangeRequestSummaryInfo',
					name: WIZARD_ENTITY_CONFIG.CHANGE_REQUEST_INFO,
					disabled: () => isEmpty(this.changeRequestInfo),
					hide: () => false,
				},
				{
					title: this.$t('app.tab.tmo.IMSI_RANGES'),
					configuration: 'headersPartnerIMSIRange',
					name: WIZARD_ENTITY_CONFIG.IMSI_RANGE,
					disabled: () => this.changeRequestIMSIs?.length === 0,
					hide: () => this.isIotcc,
				},
				{
					title: this.$t('app.tab.tmo.TOP_LEVEL_OFFERINGS'),
					configuration: 'formViewChangeRequestTloConfiguration',
					name: WIZARD_ENTITY_CONFIG.TOP_LEVEL_OFFERINGS,
					disabled: () => this.changeRequestOfferings?.length === 0,
					hide: () => this.isIotcc,
				},
				{
					title: this.$t('app.tab.tmo.SECOND_LEVEL_OFFERINGS'),
					configuration: 'formViewChangeRequestSloConfiguration',
					name: WIZARD_ENTITY_CONFIG.SECOND_LEVEL_OFFERINGS,
					disabled: () => this.changeRequestSecondLevelOfferings?.length === 0,
					hide: () => this.isIotcc,
				},
				{
					title: this.$t('app.tab.tmo.PRICING'),
					name: WIZARD_ENTITY_CONFIG.PRICING,
					nonConfiguration: true,
					disabled: () =>
						this.changeRequestPricePlan?.length === 0 &&
						this.changeRequestBulkInternationCountryLoad?.length === 0 &&
						this.changeRequestBulkIrgLoad?.length === 0 &&
						this.changeRequestSuspendFeeAndRoamingRates?.length === 0 &&
						this.changeResquestServiceFeeCharges?.length === 0 &&
						this.changeRequestSuspendDormancyFee?.length === 0 &&
						this.changeRequestDormancyFee?.length === 0,
					hide: () => this.isIotcc,
				},
				{
					title: this.$t('app.tab.tmo.OTC_FEE'),
					name: WIZARD_ENTITY_CONFIG.OTC_FEE,
					nonConfiguration: true,
					disabled: () => this.changeRequestOtcFee?.length === 0,
					hide: () => this.isIotcc,
				},
				{
					title: this.$t('app.tab.tmo.CONFIGURE_SERVICE_FEE_CHARGES'),
					name: WIZARD_ENTITY_CONFIG.SERVICE_FEE,
					configuration: 'headersChangeRequestServiceFeeChargeSummary',
					disabled: () => this.changeResquestServiceFeeCharges?.length === 0,
					hide: () => !this.showServiceFee,
				},
				{
					title: this.$t('app.tab.tmo.PLATFORM_FEE_CHARGES'),
					name: WIZARD_ENTITY_CONFIG.PLATFORM_FEE,
					configuration: 'headersChangeRequestPlatformFeeChargeSummary',
					disabled: () => this.changeRequestPlatformFeeCharges?.length === 0,
					hide: () => !this.showPlatformFee,
				},
				{
					title: this.$t('app.tab.tmo.IRG_PRICING'),
					name: WIZARD_ENTITY_CONFIG.IRGS,
					nonConfiguration: true,
					disabled: () => this.changeRequestIrg?.length === 0,
					hide: () => this.isIotcc,
				},
				{
					title: this.$t('app.tab.tmo.SLO_PRICING'),
					name: WIZARD_ENTITY_CONFIG.SLO_PRICING,
					nonConfiguration: true,
					disabled: () => this.changeRequestSecondLevelPricings?.length === 0,
					hide: () => this.isIotcc,
				},
				{
					title: this.$t('app.tab.tmo.PROMOS_AND_DISCOUNTS'),
					configuration: 'formViewChangeRequestPromotionConfiguration',
					name: WIZARD_ENTITY_CONFIG.PROMOTION_AND_DISCOUNT,
					disabled: () => this.promotions?.length === 0,
					hide: () => this.isIotcc,
				},
				{
					title: this.$t('app.tab.tmo.REPORTS'),
					nonConfiguration: true,
					name: WIZARD_ENTITY_CONFIG.REPORTS,
					disabled: () =>
						this.reports?.length === 0 ||
						(isEmpty(this.reports?.new) && isEmpty(this.reports?.deleted)),
					hide: () => this.isIotcc,
				},
				{
					title: this.$t('app.tab.tmo.BILLING_ACCOUNTING_TAX'),
					configuration: 'formBillingTaxSummary',
					name: WIZARD_ENTITY_CONFIG.BILLING_AND_TAX,
					disabled: () => isEmpty(this.changeRequestBillingTax),
					hide: () => this.isIotcc,
				},
				{
					title: this.$t('app.tab.tmo.MPG_TAB'),
					configuration: 'formMpgSummaryView',
					name: WIZARD_ENTITY_CONFIG.MPG,
					disabled: () => isEmpty(this.changeRequestMpg) && isEmpty(this.deletedMpgs),
					hide: () => false,
				},
				{
					title: this.$t('app.tab.tmo.BRPS_TAB'),
					configuration: 'formBrpsSummaryView',
					name: WIZARD_ENTITY_CONFIG.BRPS,
					disabled: () => isEmpty(this.changeRequestBrps),
					hide: () => this.isIotcc,
				},
			],
			formPricePlanConfiguration: null,
			formOfferingsConfiguration: null,
			formPromotionsConfiguration: null,
			formSecondLevelOfferingsConfiguration: null,
			formIrgConfiguration: null,
			formSecondLevelPricingConfiguration: null,
			formMpgConfiguration: null,
			formBrpsConfiguration: null,
			sloTemplates: [],
			billingTaxTableData: null,
			hasExtraExemptionRecords: false,
			hasExtraExemptionRecordsOverride: false,
			changeRequestInfo: null,
			changeRequestIMSIs: [],
			priceDefaultValues: [],
			errorsMessages: [],
			showError: false,
			taxValues: [],
			changeRequestPricePlan: [],
			changeRequestSecondLevelOfferings: null,
			changeRequestSecondLevelPricings: [],
			changeRequestOtcFee: [],
			changeRequestIrg: [],
			changeRequestSuspendFeeAndRoamingRates: null,
			filteredBillingProductFamily: [],
			changeResquestServiceFeeCharges: null,
			changeRequestPlatformFeeCharges: null,
			changeRequestBulkInternationCountryLoad: [],
			changeRequestBulkIrgLoad: [],
			printSummary: false,
			changeRequestSuspendDormancyFee: null,
			changeRequestDormancyFee: null,
			attachmentFile: null,
			changeRequestBillingTax: null,
			changeRequestMpg: null,
			changeRequestBrps: null,
			deletedMpgs: [],
			changeRequestInfoKey: null,
			changeRequestSuspendFeeAndRoamingRatesKey: null,
			changeRequestDormancyFeeKey: null,
			changeRequestSuspendDormancyFeeKey: null,
			changeRequestBillingTaxKey: null,
			changeRequestPricingKey: null,
			m2mBillingValue: 'Fixed_Wireless',
			changeResquestSloPricingKey: null,
			beforePrint: () => {
				this.printSummary = true;
			},
			afterPrint: () => {
				this.printSummary = false;
			},
			dialogProps: {
				message: '',
				buttonType: '',
				action: '',
			},
			loadingSubmitButton: false,
			showDialog: false,
			chargeTypeList: [],
			taxAttachmentFile: null,
			defaultItemsPerPage: 10,
			summaryDataLoading: false,
			tloSloListLoader: false,
			taxApprovalDisable: false,
			accountingApprovalDisable: false,
			isTotal: false,
			partnerDetail: null,
			showTaxRejectDialog: false,
			showAccountRejectDialog: false,
			showRejectApprovalDialog: false,
			rejectTaxConfig: null,
			overrideDialog: false,
			currentDownload: null,
			isTaxApproved: false,
			isAccountingApproved: false,
			noteDialog: false,
			newNotes: null,
			reviseDialog: false,
		};
	},
	computed: {
		...mapGetters('changeRequest', [
			'getChangeSetPayloadByAction',
			'getChangeSetPayloadsByAction',
			'getPostDeploymentDataPayloadsByAction',
			'getCurrentPartner',
			'getChangeSet',
			'getChangeSetById',
			'getCurrentStep',
			'getChangeRequestLoading',
			'getChangeRequest',
			'getActionsByName',
			'getUpdateChangeRequestLoading',
			'getChangeSetPayloadByActionAndParentId',
		]),
		...mapGetters('dictionary', ['getDictionaryListValueText']),
		...mapGetters('offerings', ['getOfferings']),
		...mapGetters('config', ['getSystemInfo']),
		...mapGetters('applicationState', ['getUser']),

		isITAPartner() {
			const partnerInfo = this.getChangeSetPayloadByAction(WIZARD_ACTIONS.UPSERT_PARTNER) ?? {};
			return partnerInfo?.itaPartner || this.getCurrentPartner?.itaPartner;
		},
		isOverrideDisable() {
			return (
				this.isPendingTaxApproval ||
				!this.isCrPendingTaxApproval ||
				this.isNotApprover ||
				!this.taxFieldList?.length
			);
		},
		isOverrideAccountingDisable() {
			return (
				this.isPendingAccountingApproval ||
				!this.isCrPendingAccountingApproval ||
				this.isNotApprover ||
				!this.accountingFieldList?.length
			);
		},

		isDisableTaxButtonsAction() {
			return !(
				this.changeRequest.status === CHANGE_REQUEST_STATUSES.PENDING_TEAM_APPROVAL &&
				this.isCrPendingTaxApproval &&
				!this.isNotApprover
			);
		},
		isDisableAccountingButtonsAction() {
			return !(
				this.changeRequest.status === CHANGE_REQUEST_STATUSES.PENDING_TEAM_APPROVAL &&
				this.isCrPendingAccountingApproval &&
				!this.isNotApprover
			);
		},
		isSloField() {
			const actionList = [
				WIZARD_ACTIONS.UPSERT_PRICE_PLAN,
				WIZARD_ACTIONS.UPSERT_PRICE_PLAN_MRC_RATE,
				WIZARD_ACTIONS.UPSERT_BILLING_TAX,
			];
			const sloActionList = [
				WIZARD_ACTIONS.UPSERT_SLO_PRICE_PLAN,
				WIZARD_ACTIONS.UPSERT_SLO_PRICE_PLAN_RATE,
			];
			const isNonSloAction = this.changeRequest.changeSet.some((item) =>
				actionList.includes(item.action)
			);
			const isSloAction = this.changeRequest.changeSet.some((item) =>
				sloActionList.includes(item.action)
			);
			return !(!isNonSloAction && isSloAction && this.isAccountingApprovalRole);
		},
		hideConfig() {
			return {
				defaultPlan: () => this.isITAPartner,
				overrideMrcGlAccountDescription: (entity) =>
					entity?.tariffId ? false : this.hideAccountingFields(entity),
				overrideMrcOverageGlAccount: (entity) =>
					entity?.tariffId ? false : this.hideAccountingFields(entity),
				overrideMrcGLAccount: (entity) =>
					entity?.tariffId ? false : this.hideAccountingFields(entity),
				overrideMrcOverageGlAccountDescription: (entity) =>
					entity?.tariffId ? false : this.hideAccountingFields(entity),
				overrideMrcGLAllocationMrc: () => !this.isOverride,
				overrideMrcGLAllocationData: () => !this.isOverride,
				overrideMrcGLAllocationVoice: () => !this.isOverride,
				overrideMrcGLAllocationSms: () => !this.isOverride,
				overrideGlAccountException: (entity) => (entity?.tariffId ? false : !this.isOverride),
				overrideBillingProductFamily: () => !this.isOverride,
				overrideGlAccount: () => !this.isOverride,
				overrideGlDesc: () => !this.isOverride,
				overrideShortName: () => !this.isOverride,
				overridebillingAcctCCPC: () => !this.isOverrideAccounting,
				overrideRatingAcctCCPC: () => !this.isOverrideAccounting,
				overrideBillingJcode: () => !this.isOverrideAccounting,
				overrideRatingJcode: () => !this.isOverrideAccounting,
				overridebillingAcctCompanyCode: () => !this.isOverrideAccounting,
				overrideRatingAcctCompanyCode: () => !this.isOverrideAccounting,
				overrideCategory: () =>
					this.disabledOverrideFields(!this.isOverrideAccounting, [
						'category',
						'priceplancategory',
					]),
				overrideCodeTaxCategory: () =>
					this.disabledOverrideFields(!this.isOverrideAccounting, [
						'codetaxcategory',
						'taxcategory',
					]),
				overrideBillingAddressLine1: () => !this.isOverrideAccounting,
				overrideBillingAddressLine2: () => !this.isOverrideAccounting,
				overrideBillingCity: () => !this.isOverrideAccounting,
				overrideBillingAddressLine4: () =>
					this.disabledOverrideFields(!this.isOverrideAccounting, ['billingaddressline4']),
				overrideBillingZipcode: () => !this.isOverrideAccounting,
				overrideBillingContactNumber: () => !this.isOverrideAccounting,
				overrideRatingAddressLine1: () => !this.isOverrideAccounting,
				overrideRatingAddressLine2: () => !this.isOverrideAccounting,
				overrideRatingCity: () => !this.isOverrideAccounting,
				overrideRatingAddressLine4: () =>
					this.disabledOverrideFields(!this.isOverrideAccounting, ['ratingaddressline4']),
				overrideRatingZipcode: () => !this.isOverrideAccounting,
				overrideRatingContactNumber: () => !this.isOverrideAccounting,
				validFrom: (entity) => entity?.hasOwnProperty('validFrom'),
				validTo: (entity) => entity?.hasOwnProperty('validTo'),
			};
		},
		isTaxApprovalRole() {
			if (!this.isNotApprover) {
				const isNewPartner = this.changeRequest?.changeSet
					?.find((item) => item.action === WIZARD_ACTIONS.UPSERT_PARTNER)
					?.payload?.hasOwnProperty('partnerId');
				if (isNewPartner) {
					return (
						this.showTaxApproval &&
						this.getUser?.roleNames?.includes(APPROVAL_NAMES.TAX_APPROVER) &&
						this.changeRequest.status !== CHANGE_REQUEST_STATUSES.DRAFT
					);
				} else {
					const actionList = [
						WIZARD_ACTIONS.UPSERT_PRICE_PLAN,
						WIZARD_ACTIONS.UPSERT_PRICE_PLAN_MRC_RATE,
						WIZARD_ACTIONS.UPSERT_BILLING_TAX,
						WIZARD_ACTIONS.UPSERT_SLO_PRICE_PLAN,
						WIZARD_ACTIONS.UPSERT_SLO_PRICE_PLAN_RATE,
					];
					const isTaxFieldExist = this.changeRequest.changeSet
						.filter((item) => actionList.includes(item.action))
						?.some((el) => this.checkFields(el, this.taxFields));
					return (
						isTaxFieldExist &&
						this.showTaxApproval &&
						this.getUser?.roleNames?.includes(APPROVAL_NAMES.TAX_APPROVER) &&
						this.changeRequest.status !== CHANGE_REQUEST_STATUSES.DRAFT
					);
				}
			}
			return this.showTaxApproval;
		},
		isAccountingApprovalRole() {
			if (!this.isNotApprover) {
				const isNewPartner = this.changeRequest?.changeSet
					?.find((item) => item.action === WIZARD_ACTIONS.UPSERT_PARTNER)
					?.payload?.hasOwnProperty('partnerId');
				if (isNewPartner) {
					return (
						this.showAccountingApproval &&
						this.getUser?.roleNames?.includes(APPROVAL_NAMES.ACCOUNTING_APPROVER) &&
						this.changeRequest.status !== CHANGE_REQUEST_STATUSES.DRAFT
					);
				} else {
					const actionList = [
						WIZARD_ACTIONS.UPSERT_PRICE_PLAN,
						WIZARD_ACTIONS.UPSERT_PRICE_PLAN_MRC_RATE,
						WIZARD_ACTIONS.UPSERT_BILLING_TAX,
						WIZARD_ACTIONS.UPSERT_SLO_PRICE_PLAN,
						WIZARD_ACTIONS.UPSERT_SLO_PRICE_PLAN_RATE,
					];
					const isAccountingFieldExist = this.changeRequest.changeSet
						.filter((item) => actionList.includes(item.action))
						.some((item) =>
							Object.keys(item.payload).some((field) => this.accountingFields.includes(field))
						);
					return (
						isAccountingFieldExist &&
						this.showAccountingApproval &&
						this.getUser?.roleNames?.includes(APPROVAL_NAMES.ACCOUNTING_APPROVER) &&
						this.changeRequest.status !== CHANGE_REQUEST_STATUSES.DRAFT
					);
				}
			}
			return this.showAccountingApproval;
		},
		isCrPendingTaxApproval() {
			return !!this.changeRequest?.pendingApproveFrom?.some((el) => el.id === this.taxApproverId);
		},
		isCrPendingAccountingApproval() {
			return !!this.changeRequest?.pendingApproveFrom?.some(
				(el) => el.id === this.accountingApproverId
			);
		},
		isPendingTaxApproval() {
			return this.changeRequest.status !== CHANGE_REQUEST_STATUSES.DRAFT && this.isTaxApprovedByRef;
		},
		isPendingAccountingApproval() {
			return (
				this.changeRequest.status !== CHANGE_REQUEST_STATUSES.DRAFT &&
				this.isAccountingApprovedByRef
			);
		},

		isTaxApprovalsDataFound() {
			let isRejectData =
				this.changeRequest?.hasOwnProperty('rejectSetData') &&
				this.changeRequest?.rejectSetData?.hasOwnProperty('taxRejections') &&
				this.changeRequest?.rejectSetData?.taxRejections.length > 0;

			return isRejectData || this.isTaxApprovedByRef;
		},

		isAccountingApprovalsDataFound() {
			let isRejectData =
				this.changeRequest?.hasOwnProperty('rejectSetData') &&
				this.changeRequest?.rejectSetData?.hasOwnProperty('accountRejections') &&
				this.changeRequest?.rejectSetData?.accountRejections.length > 0;

			return isRejectData || this.isAccountingApprovedByRef;
		},

		showTaxApproval() {
			return (
				(this.isTaxApprovedByRef ||
					(this.changeRequest?.hasOwnProperty('pendingApproveFrom') &&
						!!this.changeRequest?.pendingApproveFrom?.filter(
							(x) => x.name === APPROVAL_NAMES.TAX_APPROVER
						)?.length)) &&
				this.changeRequest.status !== CHANGE_REQUEST_STATUSES.DRAFT
			);
		},
		showAccountingApproval() {
			return (
				(this.isAccountingApprovedByRef ||
					(this.changeRequest?.hasOwnProperty('pendingApproveFrom') &&
						!!this.changeRequest?.pendingApproveFrom?.filter(
							(x) => x.name === APPROVAL_NAMES.ACCOUNTING_APPROVER
						)?.length)) &&
				this.changeRequest.status !== CHANGE_REQUEST_STATUSES.DRAFT
			);
		},
		computedHideUnmodifiedFields() {
			if (this.overrideValues?.length) {
				return false;
			}
			if (this.isOverridingValues) {
				return false;
			}

			return true;
		},
		isOverridingValues() {
			return this.isOverrideAccounting || this.isOverride;
		},
		computedOverrideExpansionPanelsConfig() {
			const overridePanels = [
				WIZARD_ENTITY_CONFIG.CHANGE_REQUEST,
				WIZARD_ENTITY_CONFIG.SLO_PRICING,
				WIZARD_ENTITY_CONFIG.BILLING_AND_TAX,
				WIZARD_ENTITY_CONFIG.PRICING,
			];
			const overridePanelsAccounting = [
				WIZARD_ENTITY_CONFIG.CHANGE_REQUEST,
				WIZARD_ENTITY_CONFIG.CHANGE_REQUEST_INFO,
				WIZARD_ENTITY_CONFIG.PRICING,
				WIZARD_ENTITY_CONFIG.SLO_PRICING,
				WIZARD_ENTITY_CONFIG.BILLING_AND_TAX,
			];
			const panels = this.isOverride ? overridePanels : overridePanelsAccounting;
			return this.expansionPanelsConfig.filter((el) => panels.includes(el.name));
		},
		isBusinessAvailable() {
			return this.getSystemInfo?.acrEnabled === 'true';
		},
		computedPanels() {
			return this.isOverridingValues ? this.overridePanels : this.panels;
		},
		computedExpansionPanels() {
			return this.isOverridingValues
				? this.computedOverrideExpansionPanelsConfig
				: this.expansionPanelsConfig;
		},
		upsertPricePlans() {
			return this.getChangeSetPayloadsByAction(WIZARD_ACTIONS.UPSERT_PRICE_PLAN) ?? [];
		},
		stepLoading() {
			const loading =
				this.getChangeRequestLoading ||
				this.getUpdateChangeRequestLoading ||
				this.summaryDataLoading;

			return this.getCurrentStep === this.summaryStep && loading;
		},
		isIotcc() {
			const qrList = this.changeRequestMpg?.[0]?.qrList;
			return (
				this.getCurrentPartner?.partnerCategory?.name === CATEGORY_NAMES.IOTCC ||
				(qrList?.length && qrList.every((qr) => qr?.hasOwnProperty('ciscoRatePlan')))
			);
		},
		showServiceFee() {
			return (
				!this.isITAPartner &&
				(this.getChangeSetPayloadByAction(WIZARD_ACTIONS.UPSERT_PARTNER)?.waasPartner ||
					this.getCurrentPartner?.waasPartner ||
					this.partnerDetail?.waasPartner) &&
				this.getSystemInfo?.sfcEnabled === 'true'
			);
		},
		showPlatformFee() {
			return (
				(this.getChangeSetPayloadByAction(WIZARD_ACTIONS.UPSERT_PARTNER)?.waasPartner ||
					this.getCurrentPartner?.waasPartner ||
					this.partnerDetail?.waasPartner) &&
				this.getSystemInfo?.toggleInfo?.toggleConfig.find((el) => el.key === 'PLATFORM_FEE_CHARGE')
					?.value
			);
		},
		qualifyingForm() {
			return this.isIotcc ? 'headersMpgQrIotccSummary' : 'headersViewMpgQr';
		},
		bulkForm() {
			return this.isModifyPartner || this.changeRequest?.associatedPartner
				? 'headersBulkInternationalCountryLoadModifySummary'
				: 'headersBulkInternationalCountryLoadSummary';
		},
		bulkIrgForm() {
			return this.isModifyPartner || this.changeRequest?.associatedPartner
				? 'headersBulkIrgLoadModifySummary'
				: 'headersBulkIrgLoadSummary';
		},
		isModifyPartner() {
			return !isEmpty(this.getCurrentPartner);
		},
		changeRequestOfferings() {
			const offeringsFromChangeSet = this.loadHistory(
				WIZARD_ACTIONS.UPSERT_TLO,
				WIZARD_ACTIONS.DELETE_TLO
			);
			this.getChangeSetPayloadsByAction(WIZARD_ACTIONS.UPSERT_SLO).map((el) => {
				if (
					!offeringsFromChangeSet?.find(
						(upsert) =>
							upsert?.id == el.updatedPartnerSlo || upsert?.id == el.parentProductOfferingId
					)
				) {
					const existingOffering = this.getOfferings?.find(({ id }) =>
						[el.updatedPartnerSlo, el.parentProductOfferingId].includes(id)
					);

					offeringsFromChangeSet.push({
						id: el.updatedPartnerSlo || el.parentProductOfferingId,
						name: existingOffering?.name ?? el.name,
					});
				}
			});
			this.getChangeSetPayloadsByAction(WIZARD_ACTIONS.DELETE_SLO).map((el) => {
				if (
					!offeringsFromChangeSet?.find(
						(upsert) =>
							upsert?.id == el.updatedPartnerSlo || upsert?.id == el.parentProductOfferingId
					)
				) {
					const existingOffering = this.getOfferings?.find(({ id }) =>
						[el.updatedPartnerSlo, el.parentProductOfferingId].includes(id)
					);

					offeringsFromChangeSet.push({
						id: el.updatedPartnerSlo || el.parentProductOfferingId,
						name: existingOffering?.name ?? el.name,
					});
				}
			});
			this.getChangeSetPayloadsByAction(WIZARD_ACTIONS.UPSERT_CHAR).map((el) => {
				if (!offeringsFromChangeSet?.find((upsert) => upsert?.id == el.parentId)) {
					offeringsFromChangeSet.push({
						id: el.parentId,
					});
				}
			});
			if (this.isModifyPartner || offeringsFromChangeSet.some((offering) => !offering.name)) {
				return offeringsFromChangeSet?.map((el) => {
					const offer = this.getOfferings?.find(({ id }) => id === el.id);

					if (offer && !el.name) {
						return { ...el, name: offer.name };
					}
					return el;
				});
			} else {
				return offeringsFromChangeSet;
			}
		},
		computedTitlePopup() {
			return this.$t('app.label.CONFIRM_CR');
		},
		showExportCrSummary() {
			return !!this.getChangeSet.filter((changeSet) => EXPORT_CR_ACTIONS.includes(changeSet.action))
				.length;
		},
		taxApprovalItems() {
			let taxData = [];
			moment?.tz?.setDefault(this.getSystemInfo?.timeZone);
			if (this.isTaxApprovedByRef) {
				let approvalData = {
					id: 0,
					approvedDate: this.changeRequest?.taxApprovedDate
						? moment(this.changeRequest?.taxApprovedDate).format(
								Formatters.DATE_TIME_FORMAT_VIEWONLY
						  )
						: '',
					approvedBy: this.changeRequest?.taxApprovedBy,
				};
				taxData.push(approvalData);
			}
			if (this.changeRequest?.rejectSetData?.taxRejections.length > 0) {
				for (let i = 0; i < this.changeRequest?.rejectSetData?.taxRejections.length; i++) {
					let rejectionInfo = this.changeRequest?.rejectSetData?.taxRejections[i];
					let rejectData = {
						id: i + 1,
						rejectedDate: rejectionInfo?.rejectedDate
							? moment(rejectionInfo?.rejectedDate).format(Formatters.DATE_TIME_FORMAT_VIEWONLY)
							: '',
						rejectedBy: rejectionInfo?.rejectedBy,
						rejectReason: rejectionInfo?.rejectReason,
					};
					taxData.push(rejectData);
				}
			}
			return taxData;
		},

		accountingApprovalItems() {
			let accountingData = [];
			moment?.tz?.setDefault(this.getSystemInfo?.timeZone);
			if (this.isAccountingApprovedByRef) {
				let approvalData = {
					id: 0,
					approvedDate: this.changeRequest?.accountingApprovedDate
						? moment(this.changeRequest?.accountingApprovedDate).format(
								Formatters.DATE_TIME_FORMAT_VIEWONLY
						  )
						: '',
					approvedBy: this.changeRequest?.accountingApprovedBy,
				};
				accountingData.push(approvalData);
			}
			if (this.changeRequest?.rejectSetData?.accountRejections.length > 0) {
				for (let i = 0; i < this.changeRequest?.rejectSetData?.accountRejections.length; i++) {
					let rejectionInfo = this.changeRequest?.rejectSetData?.accountRejections[i];
					let rejectData = {
						id: i + 1,
						rejectedDate: rejectionInfo?.rejectedDate
							? moment(rejectionInfo?.rejectedDate).format(Formatters.DATE_TIME_FORMAT_VIEWONLY)
							: '',
						rejectedBy: rejectionInfo?.rejectedBy,
						rejectReason: rejectionInfo?.rejectReason,
					};
					accountingData.push(rejectData);
				}
			}
			return accountingData;
		},
		isNotApprover() {
			return (
				!this.getUser?.roleNames?.includes(APPROVAL_NAMES.TAX_APPROVER) &&
				!this.getUser?.roleNames?.includes(APPROVAL_NAMES.ACCOUNTING_APPROVER)
			);
		},
		isSubmittedForTaxApproval() {
			return (
				(this.changeRequest?.pendingApproveFrom?.some(
					(item) => item.name === APPROVAL_NAMES.TAX_APPROVER
				) ||
					this.changeRequest?.approvedByRef?.some(
						(item) => item.name === APPROVAL_NAMES.TAX_APPROVER
					) ||
					(this.changeRequest?.hasOwnProperty('rejectSetData') &&
						!!this.changeRequest?.rejectSetData?.['taxRejections']?.length)) &&
				(this.changeRequest?.hasOwnProperty('rejectSetData') ||
					this.changeRequest.status !== CHANGE_REQUEST_STATUSES.DRAFT)
			);
		},
		isSubmittedForAccountingApproval() {
			return (
				(this.changeRequest?.pendingApproveFrom?.some(
					(item) => item.name === APPROVAL_NAMES.ACCOUNTING_APPROVER
				) ||
					this.changeRequest?.approvedByRef?.some(
						(item) => item.name === APPROVAL_NAMES.ACCOUNTING_APPROVER
					) ||
					(this.changeRequest?.hasOwnProperty('rejectSetData') &&
						!!this.changeRequest?.rejectSetData?.['accountRejections']?.length)) &&
				(this.changeRequest?.hasOwnProperty('rejectSetData') ||
					this.changeRequest.status !== CHANGE_REQUEST_STATUSES.DRAFT)
			);
		},
		isTaxPending() {
			return (
				this.changeRequest?.hasOwnProperty('pendingApproveFrom') &&
				this.changeRequest?.pendingApproveFrom?.some((x) => x.name === APPROVAL_NAMES.TAX_APPROVER)
			);
		},
		isTaxApprover() {
			return (
				this.getUser?.roleNames?.includes(APPROVAL_NAMES.TAX_APPROVER) &&
				this.isSubmittedForTaxApproval
			);
		},
		isAccountingPending() {
			return (
				this.changeRequest?.hasOwnProperty('pendingApproveFrom') &&
				this.changeRequest?.pendingApproveFrom?.some(
					(x) => x.name === APPROVAL_NAMES.ACCOUNTING_APPROVER
				)
			);
		},
		isAccountingApprover() {
			return (
				this.getUser?.roleNames?.includes(APPROVAL_NAMES.ACCOUNTING_APPROVER) &&
				this.isSubmittedForAccountingApproval
			);
		},
		isTaxApprovedByRef() {
			return (
				this.changeRequest?.hasOwnProperty('approvedByRef') &&
				this.changeRequest?.approvedByRef?.some((x) => x.name === APPROVAL_NAMES.TAX_APPROVER) &&
				(this.changeRequest?.hasOwnProperty('pendingApproveFrom')
					? !this.changeRequest?.pendingApproveFrom?.some(
							(x) => x.name === APPROVAL_NAMES.TAX_APPROVER
					  )
					: true)
			);
		},
		isAccountingApprovedByRef() {
			return (
				this.changeRequest?.hasOwnProperty('approvedByRef') &&
				this.changeRequest?.approvedByRef?.some(
					(x) => x.name === APPROVAL_NAMES.ACCOUNTING_APPROVER
				) &&
				(this.changeRequest?.hasOwnProperty('pendingApproveFrom')
					? !this.changeRequest?.pendingApproveFrom?.some(
							(x) => x.name === APPROVAL_NAMES.ACCOUNTING_APPROVER
					  )
					: true)
			);
		},
		isOverrideGlAccount() {
			return this.overrideValues?.some(
				(field) => field.fieldNameOveride === 'overrideGlAccountException'
			);
		},
		downloadTemplateFileName() {
			return `Download "${this.taxAttachmentFile?.name}"`;
		},
		isPendingTeamApproval() {
			return this.changeRequest.status === CHANGE_REQUEST_STATUSES.PENDING_TEAM_APPROVAL;
		},
		brandCompare() {
			const overrideBrand =
				this.overrideValues?.find((x) => x.fieldName === 'brand')?.value?.length ?? 0;
			const existingBrand = this.changeRequestInfo?.brand?.length ?? 0;
			return parseInt(overrideBrand) <= parseInt(existingBrand);
		},
		isReadonly() {
			return this.getUser?.roleNames?.includes(ROLE_LIST.PCW_READ_ONLY_USER);
		},
		isProductionEnabled() {
			return this.getSystemInfo?.toggleInfo?.toggleConfig?.find(
				(el) => el?.key === 'wizard.production.uat.extracts.enabled'
			)?.value;
		},
		isPhaseTwo() {
			const isNonGenCr = this.getSystemInfo?.toggleInfo?.toggleConfig?.find(
				(el) => el?.key === 'IsNonGenCr'
			)?.value;
			const taxApprovalPhase2 = this.getSystemInfo?.toggleInfo?.toggleConfig?.find(
				(el) => el?.key === 'TaxApprovalPhase2'
			)?.value;
			const accountingApprovalPhase2 = this.getSystemInfo?.toggleInfo?.toggleConfig?.find(
				(el) => el?.key === 'AccountingApprovalPhase2'
			)?.value;
			return isNonGenCr && (taxApprovalPhase2 || accountingApprovalPhase2);
		},
	},
	watch: {
		changeRequestInfo: {
			handler(newValue, oldValue) {
				if (!isEqual(newValue, oldValue)) {
					this.changeRequestInfoKey = uuidv4();
				}
			},
		},
		changeRequest: {
			handler() {
				this.initChangeRequestSummaryData();
			},
		},
		upsertPricePlans: {
			async handler() {
				await this.fetchValuesPriceTloBrand();
			},
		},
		changeRequestSuspendFeeAndRoamingRates: {
			handler(newValue, oldValue) {
				if (!isEqual(newValue, oldValue)) {
					this.changeRequestSuspendFeeAndRoamingRatesKey = [];
					this.changeRequestSuspendFeeAndRoamingRates.forEach(() => {
						this.changeRequestSuspendFeeAndRoamingRatesKey = [
							...this.changeRequestSuspendFeeAndRoamingRatesKey,
							uuidv4(),
						];
					});
				}
			},
		},
		changeRequestDormancyFee: {
			handler(newValue, oldValue) {
				if (!isEqual(newValue, oldValue)) {
					this.changeRequestDormancyFeeKey = [];
					this.changeRequestDormancyFee.forEach(() => {
						this.changeRequestDormancyFeeKey = [...this.changeRequestDormancyFeeKey, uuidv4()];
					});
				}
			},
		},
		changeRequestSuspendDormancyFee: {
			handler(newValue, oldValue) {
				if (!isEqual(newValue, oldValue)) {
					this.changeRequestSuspendDormancyFeeKey = [];
					this.changeRequestSuspendDormancyFee.forEach(() => {
						this.changeRequestSuspendDormancyFeeKey = [
							...this.changeRequestSuspendDormancyFeeKey,
							uuidv4(),
						];
					});
				}
			},
		},
		changeRequestBillingTax: {
			handler(newValue, oldValue) {
				if (!isEqual(newValue, oldValue)) {
					this.updateBillingTaxKey();
				}
			},
		},
		getChangeSet: {
			handler(newValue, oldValue) {
				if (!isEqual(newValue, oldValue) && this.step === this.summaryStep) {
					this.initChangeRequestSummaryData();
				}
			},
		},
		validationErrors: {
			async handler(newValue, oldValue) {
				await this.revertOverride(newValue.some((item) => item?.isRevert));
				if (newValue && newValue.length && oldValue && oldValue.length === 0) {
					if (this.expansionPanelsConfig.length === 18) {
						this.expansionPanelsConfig = [
							{
								title: this.$t('app.label.tmo.VALIDATION_ERRORS_WARNINGS'),
								nonConfiguration: true,
								name: WIZARD_ENTITY_CONFIG.VALIDATION_ERRORS_WARNINGS,
								disabled: () => false,
								hide: () => false,
							},
							...this.expansionPanelsConfig,
						];
						this.panels = this.expansionPanelsConfig.map((el, index) => index);
					}
					return;
				}
				if (oldValue && oldValue.length && newValue && newValue.length === 0) {
					this.expansionPanelsConfig = this.expansionPanelsConfig.filter(
						(el, index) => index !== 0
					);
					this.panels = [0, 1, 2, 3, 4, 5, 6, 7];
				}
			},
			deep: true,
		},
		step: {
			handler(nextStep, prevStep) {
				if (nextStep === this.summaryStep) {
					this.initChangeRequestSummaryData();
				}
			},
		},
	},
	beforeDestroy() {
		window.removeEventListener('beforeprint', this.beforePrint);
		window.removeEventListener('afterprint', this.afterPrint);
	},
	async created() {
		this.printSummaryManipulate();
		if (this.fetchDataOnCreated) {
			this.initChangeRequestSummaryData();
		}
		this.formPricePlanModifyConfiguration = ConfigurationFactory.get(
			'formViewModifyChangeRequestPricePlanTreeView',
			'ui'
		);
		this.formPricePlanConfiguration = ConfigurationFactory.get(
			'formViewChangeRequestPricePlanTreeView',
			'ui'
		);
		this.formOfferingsConfiguration = ConfigurationFactory.get(
			'formViewChangeRequestOfferingsTreeView',
			'ui'
		);
		this.formPromotionsConfiguration = ConfigurationFactory.get(
			'formViewChangeRequestPromotionTreeView',
			'ui'
		);
		this.formSecondLevelOfferingsConfiguration = ConfigurationFactory.get(
			'formViewChangeRequestSecondLevelOfferingsTreeView',
			'ui'
		);
		this.formBulkConfiguration = ConfigurationFactory.get('formViewBulkTreeView', 'ui');
		this.formSecondLevelPricingConfiguration = ConfigurationFactory.get(
			'formViewChangeRequestSecondLevelPricingTreeView',
			'ui'
		);
		this.formBrpsConfiguration = ConfigurationFactory.get(
			'formViewChangeRequestBrpsTreeView',
			'ui'
		);
		this.formMpgConfiguration = ConfigurationFactory.get('formViewChangeRequestMpgTreeView', 'ui');
		this.formMpgConfigurationDeleted = ConfigurationFactory.get('formViewMpgDeletedTreeView', 'ui');
		if (
			this.changeRequest?.status === CHANGE_REQUEST_STATUSES.DEPLOYED &&
			this.formMpgConfigurationDeleted?.tree?.[0]?.name
		) {
			this.formMpgConfigurationDeleted.tree[0].name = 'Deleted MPGS';
		}
		this.formSecondLevelPricingModifyConfiguration = ConfigurationFactory.get(
			'formViewChangeRequestSecondLevelModifyPricingTreeView',
			'ui'
		);
		this.formOtcFeeConfiguration = ConfigurationFactory.get(
			'formViewChangeRequestOtcFeeTreeView',
			'ui'
		);

		this.formIrgConfiguration = ConfigurationFactory.get('formViewIrgTreeView', 'ui');
		this.formSuspendFeeChargesConfiguration = ConfigurationFactory.get(
			'formViewSuspendFeeTreeView',
			'ui'
		);

		let billingFormConfig = ConfigurationFactory.get('formBillingTaxSummary', 'ui');

		billingFormConfig.formRows?.forEach((formRow) => {
			if (
				formRow.title === 'Delayed Billing Parameters' ||
				formRow.name === 'brandShortName' ||
				formRow.title === 'Invoice by Brand'
			) {
				formRow.hidden = this.isITAPartner;
			}
		});

		this.fetchChargeType();
		this.fetchState();
		if (this.overrideType === 'taxOverride') {
			this.setOverrideScreen();
		}
		if (this.overrideType === 'accountingOverride') {
			this.setOverrideScreenAccounting();
		}
		if (
			!this.getChangeSetPayloadByAction(WIZARD_ACTIONS.UPSERT_PARTNER)?.waasPartner &&
			!this.getCurrentPartner?.waasPartner
		) {
			await this.fetchBillingProductFamily();
		}
	},
	methods: {
		showApprovalMessage(approverName) {
			return (
				this.changeRequest?.hasOwnProperty('pendingApproveFrom') &&
				this.changeRequest?.pendingApproveFrom?.some((x) => x.name === approverName)
			);
		},
		getCurrentScenario() {
			return this.getCurrentPartner
				? SCENARIO_KEYS_ENUM.MODIFY_PARTNER
				: SCENARIO_KEYS_ENUM.NEW_PARTNER;
		},
		chargeTypeById(id) {
			return this.chargeTypeList?.find((item) =>
				item.id ? item.id === id?.toString() : item.name === id?.toString()
			)?.name;
		},
		getItemText(defaultListValues) {
			return this.covertObjectArrayToStringArray(defaultListValues)?.join(',');
		},
		updateBillingTaxKey() {
			this.changeRequestBillingTaxKey = uuidv4();
		},
		updatePricingKey() {
			this.changeRequestPricingKey = uuidv4();
		},
		updateSloPricingKey() {
			this.changeResquestSloPricingKey = uuidv4();
		},
		printSummaryManipulate() {
			window.addEventListener('beforeprint', this.beforePrint);
			window.addEventListener('afterprint', this.afterPrint);
		},
		covertObjectArrayToStringArray(defaultListValues) {
			const stringArray = [];
			if (!isEmpty(defaultListValues)) {
				defaultListValues?.forEach((item) => {
					stringArray.push(item.name);
				});
			}

			return stringArray;
		},
		getActions() {
			switch (this.changeRequest.status) {
				case CHANGE_REQUEST_STATUSES.SUBMITTED:
				case CHANGE_REQUEST_STATUSES.PUSHED:
					return [this.reviseAction, this.rejectAction, this.deployAction];
				case CHANGE_REQUEST_STATUSES.CANCELLED:
					return this.isPhaseTwo ? [] : [this.reviseAction];
				case CHANGE_REQUEST_STATUSES.WQE_APPROVED:
					return [this.deployAction, this.rejectAction];
				case CHANGE_REQUEST_STATUSES.WQE_REJECTED:
					return [this.rejectAction];
				case CHANGE_REQUEST_STATUSES.WQE_TESTING:
					return [this.rejectAction];
				case CHANGE_REQUEST_STATUSES.OVERRIDE_APPROVED:
					return [this.deployAction];
				default:
					return [];
			}
		},
		openChangeRequestPopup(changeRequestAction) {
			this.dialogProps.message = this.$t('app.label.MESSAGE_CR_POPUP', {
				action: changeRequestAction.action,
				name: this.changeRequest.name || null,
			});
			const isCancelAction = changeRequestAction.action === 'cancel';
			this.dialogProps.buttonType = isCancelAction ? 'error' : 'primary';
			this.dialogProps.action = changeRequestAction.action;
			if (this.isPhaseTwo && changeRequestAction.action === 'revise') {
				this.reviseDialog = true;
			} else {
				this.showDialog = true;
			}
		},
		postChangeRequestAction() {
			this.loadingSubmitButton = true;
			this.showDialog = false;
			this.reviseDialog = false;
			this.disabled = true;
			this.$store
				.dispatch('changeRequest/postChangeRequestAction', {
					action: this.dialogProps.action,
					id: this.changeRequest.id,
				})
				.then(async () => {
					if (this.isPhaseTwo && this.dialogProps.action === 'revise') {
						await this.$store.dispatch(
							'changeRequest/fetchChangeRequestById',
							this.changeRequest.id
						);
						EventBus.$emit('global-success', this.$t('app.label.tmo.CR_REVISE'));
						await this.discardOverride();
						this.$router.push({
							name: 'change-request',
							params: {
								id: this.changeRequest.id,
							},
						});
					} else {
						EventBus.$emit('global-success', this.$t('app.label.tmo.CR_UPDATED'));
						this.$store.dispatch('changeRequest/setCrJustDeployed', true);
						this.$router.push({
							name: 'change-requests',
						});
					}
				})
				.catch((error) => {
					EventBus.$emit('global-errors', error);
				})
				.finally(() => {
					this.loadingSubmitButton = false;
					this.disabled = false;
				});
		},
		getObjectFieldValue(entity, treeField) {
			return get(entity, treeField.valueKey);
		},
		getListFieldValueKey(entity, treeField) {
			if (entity.pricing) {
				entity.pricing?.forEach((row) => {
					if (!row?.eventClassCostBand) {
						row.eventClassCostBand = row.eventClassCostBandCombinations?.map(
							(combination) =>
								combination.eventClass.name +
								(combination?.costBand?.name ? ' | ' + combination.costBand.name : '')
						);
					}
				});
				entity?.pricing?.map((row) => {
					row.pricingName = row.customizedPricing ? 'Customized' : row?.pricingSchema?.name;
					row.pricingType =
						entity?.pricingCategory === 'Standard Pricing' && row.pricingType === 'Overage'
							? `Included Usage | ${row.isNonPooled ? 'Non Pooled' : 'Pooled'}`
							: row.pricingType;
				});
			}

			if (entity?.data && entity?.data?.pricingCategory === 'Standard Pricing') {
				entity?.data?.pricing?.map((e) => {
					e.pricingType =
						e.pricingType === 'Overage'
							? `Included Usage | ${e.isNonPooled ? 'Non Pooled' : 'Pooled'}`
							: e.pricingType;
				});

				entity.data.pricing?.forEach((row) => {
					row.pricingName = row.customizedPricing ? 'Customized' : row?.pricingSchema?.name;
					if (!row?.eventClassCostBand) {
						row.eventClassCostBand = row.eventClassCostBandCombinations?.map(
							(combination) =>
								combination.eventClass.name +
								(combination?.costBand?.name ? ' | ' + combination.costBand.name : '')
						);
					}
				});
			}

			if (entity?.voice && entity?.voice?.pricingCategory === 'Standard Pricing') {
				entity?.voice?.pricing?.map((e) => {
					e.pricingType =
						e.pricingType === 'Overage'
							? `Included Usage | ${e.isNonPooled ? 'Non Pooled' : 'Pooled'}`
							: e.pricingType;
				});

				entity.voice.pricing?.forEach((row) => {
					row.pricingName = row.customizedPricing ? 'Customized' : row?.pricingSchema?.name;
					if (!row?.eventClassCostBand) {
						row.eventClassCostBand = row.eventClassCostBandCombinations?.map(
							(combination) =>
								combination.eventClass.name +
								(combination?.costBand?.name ? ' | ' + combination.costBand.name : '')
						);
					}
				});
			}

			if (entity?.sms && entity?.sms?.pricingCategory === 'Standard Pricing') {
				entity?.sms?.pricing?.map((e) => {
					e.pricingType =
						e.pricingType === 'Overage'
							? `Included Usage | ${e.isNonPooled ? 'Non Pooled' : 'Pooled'}`
							: e.pricingType;
				});

				entity.sms.pricing?.forEach((row) => {
					row.pricingName = row.customizedPricing ? 'Customized' : row?.pricingSchema?.name;
					if (!row?.eventClassCostBand) {
						row.eventClassCostBand = row.eventClassCostBandCombinations?.map(
							(combination) =>
								combination.eventClass.name +
								(combination?.costBand?.name ? ' | ' + combination.costBand.name : '')
						);
					}
				});
			}

			if (entity?.mms && entity?.mms?.pricingCategory === 'Standard Pricing') {
				entity.mms.pricing?.forEach((row) => {
					row.pricingName = row.customizedPricing ? 'Customized MMS' : row?.pricingSchema?.name;
					if (!row?.eventClassCostBand) {
						row.eventClassCostBand = row.eventClassCostBandCombinations?.map(
							(combination) =>
								combination.eventClass.name +
								(combination?.costBand?.name ? ' | ' + combination.costBand.name : '')
						);
					}
				});
			}

			return get(entity, treeField.valueKey) || [];
		},
		getFieldValue(formField) {
			return get(this.entity, formField.value);
		},
		async fetchBulkInternationalCountry() {
			this.changeRequestBulkInternationCountryLoad =
				(await this.getChangeSetPayloadsByAction(WIZARD_ACTIONS.UPSERT_BULK_ROAMING_RATES)) ?? [];
			if (this.changeRequestBulkInternationCountryLoad?.length) {
				this.fileLoading = true;

				await new Promise((resolve, reject) => {
					this.changeRequestBulkInternationCountryLoad?.forEach(async (el, index) => {
						if (el.attachmentFileId) {
							await this.fetchBulkInternationalFile(el.attachmentFileId, index);
						}
						if (index === this.changeRequestBulkInternationCountryLoad?.length - 1) resolve();
					});
				}).then(() => {
					this.fileLoading = false;
				});

				if (!this.priceDefaultValues?.length) {
					await this.fetchValuesPriceTloBrand();
				}
			}
		},
		async fetchBulkIrgLoad() {
			this.changeRequestBulkIrgLoad =
				cloneDeep(
					await this.getChangeSetPayloadsByAction(WIZARD_ACTIONS.UPSERT_BULK_IRG_RATES)?.map(
						(el) => {
							const item = cloneDeep(el);
							return {
								...el,
								offeringId: item?.offeringId?.sort((a, b) => {
									return Number(a.slice(3)) - Number(b.slice(3));
								}),
							};
						}
					)
				) ?? [];

			if (this.changeRequestBulkIrgLoad?.length) {
				this.fileLoading = true;

				await new Promise((resolve, reject) => {
					this.changeRequestBulkIrgLoad?.forEach(async (el, index) => {
						if (el.attachmentFileId) {
							await this.fetchBulkIrgFile(el.attachmentFileId, index);
						}
						if (index === this.changeRequestBulkIrgLoad?.length - 1) resolve();
					});
				}).then(() => {
					this.fileLoading = false;
				});
			}
		},
		fetchTaxCategory() {
			RepositoryFactory.get('repoChangeRequestCodeTaxCategory')
				.list({})
				.then(({ data }) => {
					this.taxValues = data;
				});
		},
		fetchPricePlanCategory() {
			RepositoryFactory.get('repoPricePlanCategory')
				.list({})
				.then(({ data }) => {
					this.pricePlanCategoryValues = data;
				});
		},
		fetchState() {
			RepositoryFactory.get('repoStates')
				.list({})
				.then(({ data }) => {
					this.stateValues = data;
				});
		},
		async fetchBillingProductFamily() {
			let partnerCategory =
				this.getCurrentPartner?.partnerCategory?.name ||
				this.changeRequestInfo?.partnerCategory?.name;
			if (!partnerCategory && this.changeRequest?.associatedPartner?.id) {
				await RepositoryFactory.get('repoPartnerAccount')
					.get(this.changeRequest?.associatedPartner?.id)
					.then(({ data: partner }) => {
						this.partnerDetail = partner;
						partnerCategory = partner?.partnerCategory?.name;
					});
				this.checkOverrideFields();
			}

			const billingProductFamily = await RepositoryFactory.get(
				'repoChangeRequestBillingProductFamily'
			).getFilteredBillingProductFamily(partnerCategory);

			this.filteredBillingProductFamily = billingProductFamily?.data ?? [];
		},
		fetchInternationalRoaming() {
			const roamingRates = this.loadHistory(WIZARD_ACTIONS.UPSERT_SUSPEND_FEE_ROAMING_RATES);

			this.changeRequestSuspendFeeAndRoamingRates =
				roamingRates?.[0]?.suspendFee ?? roamingRates ?? [];

			if (roamingRates?.[0]?.attachmentFileId) {
				this.summaryDataLoading = true;

				RepositoryFactory.get('repoAttachment')
					.get(roamingRates[0].attachmentFileId)
					.then(({ data: fileInfo }) => {
						this.attachmentFile = fileInfo;
					})
					.finally(() => {
						this.summaryDataLoading = false;
					});
			}
		},
		async fetchBulkInternationalFile(id, index) {
			if (!this.changeRequestBulkInternationCountryLoad[index]?.attachment) {
				await RepositoryFactory.get('repoAttachment')
					.get(id)
					.then(({ data: fileInfo }) => {
						this.changeRequestBulkInternationCountryLoad[index] = {
							...this.changeRequestBulkInternationCountryLoad[index],
							attachment: fileInfo,
						};
					})
					.finally(() => {
						this.summaryDataLoading = false;
					});
			}
		},
		async fetchBulkIrgFile(id, index) {
			if (!this.changeRequestBulkIrgLoad[index]?.attachment) {
				await RepositoryFactory.get('repoAttachment')
					.get(id)
					.then(({ data: fileInfo }) => {
						this.changeRequestBulkIrgLoad[index] = {
							...this.changeRequestBulkIrgLoad[index],
							attachment: fileInfo,
						};
					})
					.finally(() => {
						this.summaryDataLoading = false;
					});
			}
		},
		fetchDormancyFee() {
			const dormancyFee = this.loadHistory(WIZARD_ACTIONS.UPSERT_DORMANCY_FEE);

			this.changeRequestDormancyFee = dormancyFee?.[0]?.dormancyFee ?? dormancyFee ?? [];
		},
		fetchSuspendDormancyFee() {
			const suspendDormancyFee = this.loadHistory(WIZARD_ACTIONS.UPSERT_SUSPEND_DORMANCY_FEE);
			this.changeRequestSuspendDormancyFee =
				suspendDormancyFee?.[0]?.suspendDormancyFee ?? suspendDormancyFee ?? [];
		},
		fetchServiceFeeCharge() {
			let deleteServiceFeeCharge =
				this.loadHistory(WIZARD_ACTIONS.DELETE_SERVICE_FEE_CHARGE)?.[0]
					?.serviceFeeinfo?.flatMap((item) => item?.serviceFeeChargesInfoResultElements)
					?.map((item) => {
						return {
							...item,
							deleted: true,
							accountType: item?.acctType,
							validFrom: moment(item?.startDtm).format(Formatters.DATE_FORMAT),
							endDate: item.hasOwnProperty('endDtm')
								? moment(item?.endDtm).format(Formatters.DATE_FORMAT)
								: null,
						};
					}) || [];
			const upsertServiceFeeCharge =
				this.loadHistory(WIZARD_ACTIONS.UPSERT_SERVICE_FEE_CHARGE) || [];
			this.changeResquestServiceFeeCharges = [...upsertServiceFeeCharge, ...deleteServiceFeeCharge];
		},
		initChangeRequestSummaryData() {
			this.hasDeployAccess();
			if (this.isProductionEnabled) this.hasRejectAccess();
			if (this.ignoreValidation) this.checkPendingApproval();
			if (this.isITAPartner) {
				const index = this.expansionPanelsConfig.findIndex((x) => x.name === 'imsiRange');
				this.expansionPanelsConfig[index].configuration = 'headersChangeRequestITAIMSIRange';
			}
			const changeRequestDecommission = this.getChangeSetPayloadByAction(
				WIZARD_ACTIONS.UPSERT_PARTNER_DECOMMISSION
			);

			if (!isEmpty(changeRequestDecommission)) {
				this.changeRequestInfo = changeRequestDecommission;
			} else {
				this.changeRequestInfo =
					this.getChangeSetPayloadByAction(WIZARD_ACTIONS.UPSERT_PARTNER) || {};
			}

			this.changeRequestIMSIs = this.loadHistory(
				WIZARD_ACTIONS.UPSERT_IMSI,
				WIZARD_ACTIONS.DELETE_IMSI,
				true
			);

			this.changeRequestPlatformFeeCharges =
				this.loadHistory(WIZARD_ACTIONS.UPSERT_PLATFORM_FEE_CHARGE) || [];
			this.changeRequestSuspendFeeAndRoamingRates =
				this.getChangeSetPayloadByAction(WIZARD_ACTIONS.UPSERT_SUSPEND_FEE_ROAMING_RATES) ?? {};

			if (isEmpty(this.getOfferings) && this.changeRequest.associatedPartner)
				this.$store.dispatch('offerings/fetchOfferings', this.changeRequest.associatedPartner.id);

			this.initBillingTax();
			this.fetchInternationalRoaming();
			this.fetchDormancyFee();
			this.fetchSuspendDormancyFee();
			this.initSecondLevelOfferings();
			this.initSecondLevelPricing();
			this.initMpg();
			this.initBrps();
			this.initIrgs();
			this.initOtcFee();
			this.initPricing();
			this.addDynamicFields();
			this.initReports();
			this.initPromotions();
			this.initOverrides();
			this.fetchBulkInternationalCountry();
			this.fetchBulkIrgLoad();
			this.fetchServiceFeeCharge();
			this.checkOverrideFields();
		},
		async initOverrides() {
			const overrideChangeSet = this.getChangeSetPayloadsByAction(
				WIZARD_ACTIONS.UPSERT_OVERRIDE_TAX
			);
			this.overrideValues = cloneDeep(overrideChangeSet?.[0]?.fields) ?? [];

			const taxExemption = overrideChangeSet?.[0]?.taxExemption;
			if (taxExemption) {
				this.summaryDataLoading = true;

				RepositoryFactory.get('repoAttachment')
					.get(taxExemption)
					.then((response) => {
						this.showError = response.status !== 200;
						if (response.data) {
							this.overrideValueAttachmentFile = response.data;
							this.getDataTable(taxExemption);
						}
					})
					.finally(async () => {
						this.summaryDataLoading = false;
						await this.fetchBillingProductFamily();
					});
			}
		},
		async initPromotions() {
			const promotions =
				cloneDeep(this.getChangeSetPayloadsByAction(WIZARD_ACTIONS.UPSERT_PROMOTION)) ?? [];
			this.promotions = promotions.map((promotion) => {
				if (promotion?.chargeTypeRules?.[0]?.filters?.some((it) => !!it?.eventTypeId)) {
					return { ...promotion, chargeTypeRules: promotion.chargeTypeRules[0].filters };
				}
				return promotion;
			});

			this.setStoreValues();
		},
		async initReports() {
			this.reports = this.loadReportsHistory();
		},
		async initBillingTax() {
			this.billingTaxTableData = null;
			const billingChangeSet =
				cloneDeep(this.getChangeSetPayloadByAction(WIZARD_ACTIONS.UPSERT_BILLING_TAX)) ?? {};

			if (billingChangeSet?.sameAsBilling) {
				this.changeRequestBillingTax = {
					...billingChangeSet,
					ratingAddressLine1: billingChangeSet.billingAddressLine1,
					ratingAddressLine2: billingChangeSet.billingAddressLine2,
					ratingCity: billingChangeSet.billingCity,
					ratingAddressLine4: billingChangeSet.billingAddressLine4,
					ratingCountryName: billingChangeSet.billingCountryName,
					ratingZipcode: billingChangeSet.billingZipcode,
					ratingContactNumber: billingChangeSet.billingContactNumber,
					ratingJcode: billingChangeSet.billingJcode,
					ratingAcctCCPC: billingChangeSet.billingAcctCCPC,
					ratingAcctCompanyCode: billingChangeSet.billingAcctCompanyCode,
				};
			} else {
				if (billingChangeSet.billingAcctCCPC === null || billingChangeSet.billingAcctCCPC === '')
					billingChangeSet.billingAcctCCPC = '';
				if (
					billingChangeSet.billingAddressLine4 === null ||
					billingChangeSet.billingAddressLine4 === ''
				)
					billingChangeSet.billingAddressLine4 = '';
				if (billingChangeSet.ratingAcctCCPC === null || billingChangeSet.ratingAcctCCPC === '')
					billingChangeSet.ratingAcctCCPC = '';
				if (
					billingChangeSet.ratingAddressLine4 === null ||
					billingChangeSet.ratingAddressLine4 === ''
				)
					billingChangeSet.ratingAddressLine4 = '';

				this.changeRequestBillingTax = { ...billingChangeSet };

				let formRef = ConfigurationFactory.get('formBillingTaxSummary', 'ui');
				formRef.formRows.forEach((formRow) => {
					if (
						formRow.title === 'Billing Address Information' ||
						formRow.title === 'Data Center Address Information'
					) {
						formRow.formRowCols.forEach((formRowCol) => {
							formRowCol.formFields.forEach((col) => {
								if (
									(col.value === 'billingAddressLine4' &&
										billingChangeSet.billingAddressLine4 === '') ||
									(col.value === 'ratingAddressLine4' && billingChangeSet.ratingAddressLine4 === '')
								) {
									col.type = 'text';
									col.referenceRepositoryName = null;
								}
								if (
									(col.value === 'billingAddressLine4' &&
										billingChangeSet.billingAddressLine4 !== '') ||
									(col.value === 'ratingAddressLine4' && billingChangeSet.ratingAddressLine4 !== '')
								) {
									col.type = 'reference';
									col.referenceRepositoryName = 'repoStates';
								}
							});
						});
					}
				});
			}
			if (this.changeRequestBillingTax.brandShortNames) {
				this.changeRequestBillingTax = cloneDeep(this.changeRequestBillingTax);
				this.changeRequestBillingTax?.brandShortNames?.split(';').forEach((item) => {
					const brand = item?.split(',');
					this.changeRequestBillingTax[brand?.[1]?.toUpperCase()] = brand[0];
				});
			}

			if (!this.getChangeSetPayloadByAction(WIZARD_ACTIONS.UPSERT_OVERRIDE_TAX)?.taxExemption) {
				this.billingTaxTableDataOverride = null;
				this.overrideValueAttachmentFile = null;
			}
			if (this.changeRequestBillingTax.taxExemtion) {
				this.summaryDataLoading = true;

				RepositoryFactory.get('repoAttachment')
					.get(this.changeRequestBillingTax.taxExemtion)
					.then((response) => {
						if (response.data) {
							this.taxAttachmentFile = response.data;
						}
					})
					.finally(() => {
						this.summaryDataLoading = false;
					});
				RepositoryFactory.get('repoAttachment')
					.getTableInformation(this.changeRequestBillingTax.taxExemtion)
					.then((response) => {
						const totalCount = response?.headers?.['x-total-count'];
						this.billingTaxTableData = response.data.map((record) => {
							return {
								...record,
								taxAuthRBM: record.taxAuthRbmDesc
									? `${record.taxAuthRBM} (${record.taxAuthRbmDesc})`
									: +record.taxAuthRBM,
								taxAuthVertex: record.taxAuthVertexDesc
									? `${record.taxAuthVertex} (${record.taxAuthVertexDesc})`
									: +record.taxAuthVertex,
								taxType: record.taxTypeDesc
									? `${record.taxType} (${record.taxTypeDesc})`
									: +record.taxType,
							};
						});
						this.hasExtraExemptionRecords =
							totalCount && totalCount > this.billingTaxTableData.length;
					})
					.catch((error) => {
						EventBus.$emit('global-error', error);
					})
					.finally(() => {
						this.summaryDataLoading = false;
					});
			}
		},
		getDataTable(id) {
			RepositoryFactory.get('repoAttachment')
				.getTableInformation(id)
				.then((response) => {
					const totalCount = response?.headers?.['x-total-count'];
					this.billingTaxTableDataOverride = response.data.map((record) => {
						return {
							...record,
							taxAuthRBM: record?.taxAuthRbmDesc
								? `${record.taxAuthRBM} (${record.taxAuthRbmDesc})`
								: +record.taxAuthRBM,
							taxAuthVertex: record?.taxAuthVertexDesc
								? `${record.taxAuthVertex} (${record.taxAuthVertexDesc})`
								: +record.taxAuthVertex,
							taxType: record?.taxTypeDesc
								? `${record.taxType} (${record.taxTypeDesc})`
								: +record.taxType,
						};
					});
					this.hasExtraExemptionRecordsOverride =
						totalCount && totalCount > this.billingTaxTableDataOverride.length;
				})
				.catch((error) => {
					EventBus.$emit('global-error', error);
				})
				.finally(() => {
					this.summaryDataLoading = false;
				});
		},
		async initPricing() {
			this.changeRequestPricePlan = [];

			const pricingMap = new Map();
			const fullPricingHistory = cloneDeep(this.loadPricingHistory());

			fullPricingHistory.forEach((item) => {
				const tariffId = Number(item?.id?.split('-')?.[1] ?? item.tariffId);
				if (!tariffId) {
					pricingMap.set(item.id, { ...item, name: item.name ?? item.tariffDesc });
					return;
				}

				if (!pricingMap.get(tariffId)) {
					pricingMap.set(tariffId, { ...item, name: item.name ?? item.tariffDesc });
					return;
				}

				const currentItem = pricingMap.get(tariffId);

				['data', 'voice', 'sms', 'irpData', 'irpVoice', 'irpSms', 'daVoice', 'ildVoice'].forEach(
					(el) => {
						if (currentItem[el]) {
							let newRate = item[el] ?? [];
							item[el] = [...newRate, ...currentItem[el]];
						}
					}
				);

				pricingMap.set(tariffId, {
					...currentItem,
					name: item.name ?? item.tariffDesc,
					...item,
				});
			});

			if (pricingMap.size) {
				this.changeRequestPricePlan.push(...cloneDeep(Array.from(pricingMap.values())));
			}
		},
		async initSecondLevelPricing() {
			const changeSets = this.loadHistory(WIZARD_ACTIONS.UPSERT_SLO_PRICE_PLAN);
			const changeSetsModify = this.loadHistory(WIZARD_ACTIONS.UPSERT_SLO_PRICE_PLAN_RATE).map(
				(el) => {
					return { ...el, sloName: { name: el.sloname } };
				}
			);
			this.changeRequestSecondLevelPricings = [...changeSets, ...changeSetsModify];
		},
		async initBrps() {
			await (this.changeRequestBrps =
				this.loadHistory(WIZARD_ACTIONS.UPSERT_BRPS)?.flatMap((el) => {
					return el?.brpsTerms.map((brps, index) => {
						return {
							id: el.id,
							brpsTerms: el?.brpsTerms?.[index],
							qrList: this.getMappedQrList(el?.id, el?.qrList?.[index]?.entities),
						};
					});
				}) || []);
		},
		async initIrgs() {
			await (this.changeRequestIrg =
				this.loadHistory(WIZARD_ACTIONS.UPSERT_IRG, WIZARD_ACTIONS.DELETE_IRG) || []);
		},
		async initMpg() {
			this.viewExpanded = false;
			await (this.changeRequestMpg =
				this.loadHistory(WIZARD_ACTIONS.UPSERT_MPG)?.flatMap((el) => {
					return el?.mpgTerms.map((mpg, index) => {
						return {
							id: el.id,
							mpgTerms: el?.mpgTerms?.[index],
							commitments:
								el?.commitments?.[index]?.entities ?? el?.mpgCommitment?.[index]?.commitments ?? [],
							qrList: this.getMappedQrList(el?.id, el?.qrList?.[index]?.entities),
						};
					});
				}) || []);

			this.deletedMpgs = this.getChangeSetPayloadsByAction(WIZARD_ACTIONS.DELETE_MPG);
			this.viewExpanded = true;
		},
		getMappedQrList(id, fullQrList) {
			if (
				this.changeRequest.status === CHANGE_REQUEST_STATUSES.DRAFT ||
				(id?.includes('-') && this.changeRequest.status === CHANGE_REQUEST_STATUSES.SUBMITTED)
			) {
				return fullQrList ?? [];
			}
			let filteredQrs = fullQrList.filter((entity) => !entity.deleted);
			return filteredQrs ?? [];
		},
		async initOtcFee() {
			const otcMap = new Map();
			const changeSets = this.loadHistory(
				WIZARD_ACTIONS.UPSERT_ONE_TIME_FEE,
				WIZARD_ACTIONS.UPSERT_PRICE_PLAN_OTC_MODIFY
			);
			const changeSetsTiersAndExceptions = this.loadHistory(
				WIZARD_ACTIONS.UPSERT_PRICE_PLAN_OTC_RATE_TIERS,
				WIZARD_ACTIONS.UPSERT_PRICE_PLAN_OTC_RATE_EXCEPTIONS
			);
			const allOtc = [...changeSets, ...changeSetsTiersAndExceptions];
			allOtc.forEach((item) => {
				const currentItem = otcMap.get(item.id);
				otcMap.set(item.id, { ...currentItem, ...item });
			});

			this.changeRequestOtcFee = [...Array.from(otcMap.values())];
		},

		async initSecondLevelOfferings() {
			const changeSets = this.loadHistory(
				WIZARD_ACTIONS.UPSERT_EXCLUSIVE_SLO,
				WIZARD_ACTIONS.DELETE_EXCLUSIVE_SLO
			);

			this.getChangeSetPayloadsByAction(WIZARD_ACTIONS.UPSERT_EXCLUSIVE_CHAR).map((el) => {
				if (!changeSets?.find((upsert) => upsert?.id == el.parentId)) {
					changeSets.push({
						id: el.parentId,
					});
				}
			});

			let sloCharacteristics = [];

			if (this.isModifyPartner) {
				const secondLevelOfferingsFromPartner = await this.fetchSecondLevelOfferings();
				const updatedChangeSets = changeSets?.map((el) => {
					const offer = secondLevelOfferingsFromPartner.find(({ id }) => id === el.id);

					if (offer && !el.name) {
						return { ...el, name: offer.name };
					}
					return el;
				});
				this.changeRequestSecondLevelOfferings = updatedChangeSets;
				sloCharacteristics = updatedChangeSets;
			} else {
				this.changeRequestSecondLevelOfferings = changeSets;
				sloCharacteristics = changeSets;
			}
			sloCharacteristics?.map((el) => {
				if (!el.templateId) {
					return;
				}
				this.summaryDataLoading = true;

				RepositoryFactory.get('repoTopLevelOfferingTemplate')
					.get(el.templateId)
					.then(({ data: template }) => {
						this.sloTemplates.push({
							...template,
							sloReference: el.id,
						});
					})
					.catch((error) => {
						EventBus.$emit('global-error', error);
					})
					.finally(() => {
						this.summaryDataLoading = false;
					});
			});
		},
		async fetchSecondLevelOfferings() {
			try {
				const parentId = this.getCurrentPartner.id;
				this.summaryDataLoading = true;

				const { data: sloList } = await RepositoryFactory.get('repoPartnerSLOffering').list({
					parentId,
				});

				return cloneDeep(sloList);
			} catch (error) {
				EventBus.$emit('global-error', error);
			} finally {
				this.loading = false;
				this.summaryDataLoading = false;
			}
		},
		initChangeRequestSecondLevelOfferingsTreeViewConfiguration() {
			return [...this.formSecondLevelOfferingsConfiguration.tree];
		},
		initChangeRequestBrpsTreeViewConfiguration() {
			return [...this.formBrpsConfiguration.tree];
		},
		initChangeRequestIrgTreeViewConfiguration() {
			return [...this.formIrgConfiguration.tree];
		},
		initChangeRequestMpgTreeViewConfiguration() {
			return [...this.formMpgConfiguration.tree];
		},
		initChangeRequestMpgTreeViewDeletedConfiguration() {
			return [...this.formMpgConfigurationDeleted.tree];
		},
		initChangeRequestSuspendFeeChargesConfiguration() {
			return [...this.formSuspendFeeChargesConfiguration.tree];
		},
		setStoreValues() {
			this.$store.dispatch('promotion/fetchPromotion');
		},
		setOverrideScreen() {
			this.fetchTaxCategory();
			this.fetchPricePlanCategory();
			this.setOverrideFlag();
		},
		setOverrideScreenAccounting() {
			this.fetchBillingProductFamily();
			this.setOverrideAccounting();
		},
		setOverrideAccounting() {
			this.isOverrideAccounting = !this.isOverrideAccounting;
		},
		setOverrideFlag() {
			this.isOverride = !this.isOverride;
		},
		async overrideComplete() {
			try {
				const mrc = this.overrideValues?.filter(
					(field) => field.tab === 'mrcGLAllocation' && field.fieldName === 'mrc'
				)?.[0]?.value;
				const data = this.overrideValues?.filter(
					(field) => field.tab === 'mrcGLAllocation' && field.fieldName === 'data'
				)?.[0]?.value;
				const voice = this.overrideValues?.filter(
					(field) => field.tab === 'mrcGLAllocation' && field.fieldName === 'voice'
				)?.[0]?.value;
				const sms = this.overrideValues?.filter(
					(field) => field.tab === 'mrcGLAllocation' && field.fieldName === 'sms'
				)?.[0]?.value;
				const isAccessFeeCategory =
					this.overrideValues?.filter(
						(field) => field.tab === 'mrcGLAllocation' && field?.isAccessFeeCategory
					)?.[0]?.isAccessFeeCategory ?? false;

				if (mrc || data || voice || sms) {
					let total;
					if (mrc && mrc !== '0.0') {
						total = mrc;
					} else {
						total = (
							parseFloat(data ? data : 0) +
							parseFloat(voice ? voice : 0) +
							parseFloat(sms ? sms : 0)
						).toFixed(1);
					}
					this.isTotal = total != '100.0';
				} else {
					this.isTotal = false;
				}
				this.isTotal = isAccessFeeCategory ? false : this.isTotal;

				if (this.isTotal) return;

				const existingAction = this.getChangeSetPayloadsByAction(
					WIZARD_ACTIONS.UPSERT_OVERRIDE_TAX
				)?.[0];
				const overrideAction = {
					action: WIZARD_ACTIONS.UPSERT_OVERRIDE_TAX,
					payload: {
						crId: this.changeRequest.id,
						fields: this.overrideValues,
						taxExemption: this.overrideValueAttachmentFile?.id,
						isTaxComplete: this.isOverride || existingAction?.isTaxComplete,
						isAccountingComplete: this.isOverrideAccounting || existingAction?.isAccountingComplete,
					},
				};
				if (this.isTaxApprover) overrideAction.payload.isTaxOverridden = false;
				if (this.isAccountingApprover) overrideAction.payload.isAccountingOverridden = false;

				if (!isEmpty(existingAction)) {
					this.$store.dispatch('changeRequest/updateChangeSetAction', overrideAction);
				} else {
					this.$store.dispatch('changeRequest/addToChangeSet', overrideAction);
				}
			} finally {
				if (!this.isTotal) {
					await this.handlePostChangeRequest();
					this.$router.push({
						name: 'change-request-view',
						params: {
							id: this.changeRequest.id,
						},
					});
				}
				this.overrideDialog = false;
				EventBus.$emit('global-success', this.$t('app.label.tmo.OVERRIDE_SAVED'));
			}
		},
		discardOverrideChanges() {
			this.$router.push({
				name: 'change-request-view',
				params: {
					id: this.changeRequest.id,
				},
			});
		},
		initChangeRequestSecondLevelPricingTreeViewConfiguration(entity) {
			let isPricingConfiguration = false;
			if (entity?.sloPricingConfiguration?.length) {
				isPricingConfiguration = true;
				entity?.sloPricingConfiguration?.map((slo, index) => {
					if (entity?.sloPricingConfiguration?.[index + 1]) {
						slo.validTo = this.$moment(entity.sloPricingConfiguration[index + 1]?.validFrom)
							.add(-1, 'days')
							.format(Formatters.DATE_FORMAT);
					} else {
						slo.validTo = '-';
					}
				});
			}
			if (entity?.hasOwnProperty('mrc')) {
				isPricingConfiguration = true;
				entity.validFrom = '-';
				entity.validTo = '-';
			}
			let configToUse;
			if (entity['tariffName']) {
				configToUse = this.formSecondLevelPricingModifyConfiguration;
			} else {
				configToUse = this.formSecondLevelPricingConfiguration;
			}
			const config = configToUse.tree.map((branch) => {
				return {
					...branch,
					children: branch.children.filter(
						(child) =>
							child.name !== 'SLO Pricing Configuration' ||
							(child.name === 'SLO Pricing Configuration' && isPricingConfiguration)
					),
				};
			});
			return [...config];
		},
		initChangeRequestPromotionsTreeViewConfiguration(entity) {
			let treeConf = [...this.formPromotionsConfiguration.tree];
			if (isEmpty(entity.promotionInfo)) {
				treeConf = treeConf.map((el) => {
					return {
						root: el.root,
						name: el.name,
						children: el.children.filter((e) => e.name !== 'Promotion Info'),
					};
				});
			}
			if (isEmpty(entity.discountStructure)) {
				treeConf = treeConf.map((el) => {
					return {
						root: el.root,
						name: el.name,
						children: el.children.filter((e) => e.name !== 'Discount Structure'),
					};
				});
			}
			if (isEmpty(entity.eligibilityRules)) {
				treeConf = treeConf.map((el) => {
					return {
						root: el.root,
						name: el.name,
						children: el.children.filter((e) => e.name !== 'Eligibility Rule'),
					};
				});
			}
			if (isEmpty(entity.chargeTypeRules)) {
				treeConf = treeConf.map((el) => {
					return {
						root: el.root,
						name: el.name,
						children: el.children.filter((e) => e.name !== 'Charge Type Rule'),
					};
				});
			}
			return treeConf;
		},
		initOtcFeeTreeViewConfiguration(entity) {
			let treeConf = this.formOtcFeeConfiguration.tree;

			if (isEmpty(entity.configuration) && isEmpty(entity.oneTimeCharges)) {
				treeConf = this.hideSummaryPanel('One Time Charge Fee', treeConf);
			}
			if (isEmpty(entity.configuration) && isEmpty(entity.oneTimeChargesTiers)) {
				treeConf = this.hideSummaryPanel('Tiers', treeConf);
			}

			if (isEmpty(entity.configuration) && isEmpty(entity.oneTimeChargesExceptions)) {
				treeConf = this.hideSummaryPanel('Exceptions', treeConf);
			}

			return treeConf;
		},
		hideSummaryPanel(name, panel) {
			return panel.map((el) => {
				return {
					root: el.root,
					name: el.name,
					children: el.children.filter((e) => e.name !== name),
				};
			});
		},
		initChangeRequestOfferingsTreeViewConfiguration(entity) {
			let treeConf = [...this.formOfferingsConfiguration.tree];
			const characteristics = this.initChangeRequestOfferingsCharacteristics(entity);
			if (isEmpty(omit(entity, ['id']))) {
				treeConf = treeConf.map((el) => {
					return {
						root: el.root,
						name: el.name,
						children: el.children.filter((e) => e.name !== 'TLO Configuration'),
					};
				});
			}
			if (!this.isBusinessAvailable) {
				treeConf = treeConf.map((el) => {
					return {
						root: el.root,
						name: el.name,
						children: el.children.filter((e) => e.name !== 'Business Rules'),
					};
				});
			}
			if (characteristics && characteristics.length === 0) {
				treeConf = treeConf.map((el) => {
					return {
						root: el.root,
						name: el.name,
						children: el.children.filter((e) => e.name !== 'TLO Characteristics'),
					};
				});
			}
			const sloConfiguration = this.initChangeRequestOfferingsSLOConfiguration(entity);
			if (sloConfiguration && sloConfiguration.length === 0) {
				treeConf = treeConf.map((el) => {
					return {
						root: el.root,
						name: el.name,
						children: el.children.filter((e) => e.name !== 'SLO Configuration'),
					};
				});
			}
			return treeConf;
		},
		formatDisplayDate(date) {
			return moment(date).format(Formatters.DATE_FORMAT);
		},
		formatBooleanValue(value) {
			return value ? 'Yes' : 'No';
		},

		async fetchValuesPriceTloBrand() {
			let pricePlansApi = [];
			let allPricePlansValues = [];
			if (this.isModifyPartner || this.changeRequest.associatedPartner) {
				const { data: allPricePlans } = await RepositoryFactory.get(
					'repoPricePlanList'
				).getTloPricePlan(this.getCurrentPartner?.id ?? this.changeRequest?.associatedPartner?.id);
				allPricePlansValues = allPricePlans;
				pricePlansApi = allPricePlans?.filter(
					(pricePlan) => !this.upsertPricePlans?.flatMap((plan) => plan.id)?.includes(pricePlan.id)
				);
			}

			const priceSelectedList = this.changeRequestBulkInternationCountryLoad
				.reduce((list, sub) => list.concat(sub.pricePlans), [])
				.map((price) => price.id);
			const allPricePlansDefault = await [...pricePlansApi, ...this.upsertPricePlans]
				.filter((plan) => priceSelectedList.includes(plan.id))
				.map((el) => {
					let brands = [];
					let tloOffers = el.tloOffers ?? el.tloNames;
					if (!tloOffers?.length && allPricePlansValues.find((planAll) => planAll.id === el.id)) {
						tloOffers = allPricePlansValues.find((planAll) => planAll.id === el.id).tloOffers;
					}
					if (tloOffers?.length) {
						tloOffers.forEach(async (offer) => {
							const payloadBrand = this.getActionsByName(WIZARD_ACTIONS.UPSERT_CHAR).find(
								(item) => {
									return (
										item?.offeringCharacteristic?.name === 'Brand' && item.parentId === offer.id
									);
								}
							);
							if (payloadBrand) {
								brands.push({
									id: payloadBrand.defaultTextValue,
									name: payloadBrand.defaultTextValue,
								});
							} else {
								await RepositoryFactory.get('repoTopLevelOffering')
									.get(offer.id)
									.then(({ data: offering }) => {
										if (offering?.brand) {
											brands.push({ id: offering.brand, name: offering.brand });
										}
									});
							}
						});
					}

					return {
						id: el.id,
						pricePlans: { id: el.id, name: el.name },
						tlos: tloOffers.map((offering) => {
							const updateName = this.getChangeSetPayloadsByAction(WIZARD_ACTIONS.UPSERT_TLO)?.find(
								(tlo) => tlo.id === offering.id
							)?.name;
							return {
								...offering,
								name: updateName ?? offering.name,
							};
						}),
						brands: brands,
					};
				});
			this.priceDefaultValues = allPricePlansDefault;
		},

		getPricesPlansValues(value) {
			return (
				this.priceDefaultValues?.filter((el) =>
					value.pricePlans.map((price) => price?.id)?.includes(el.pricePlans.id)
				) ?? []
			);
		},
		getSloValues(value) {
			return [value];
		},
		getEvent(event) {
			return event?.replace('_', ' ');
		},
		formatIrgTable(entity) {
			return entity?.irgRates || entity;
		},
		initChangeRequestPricePlansTreeViewConfiguration(pricePlan) {
			let treeConf;
			// ILD voice requires a different tariff ID than the rest of PP (due to RB constraints)
			// In modify, if the user doesn't duplicate existing rate, it will set the value to null
			// Using isArray to verify ildVoice property CURRENTLY guarantees that the payload
			// is for ONLY modify ILD Voice rates.
			// In create mode, we generate the same property but it is an object

			if (pricePlan.tariffDesc || Array.isArray(pricePlan['ildVoice'])) {
				treeConf = [...this.formPricePlanModifyConfiguration.tree];
			} else {
				treeConf = [...this.formPricePlanConfiguration.tree];
			}
			if (
				pricePlan['name'] === undefined &&
				pricePlan['tloNames'] === undefined &&
				pricePlan['pricePlanDefaultedToTLOs'] === undefined &&
				pricePlan['invoiceLineItems'] === undefined &&
				pricePlan['billingProductFamily'] === undefined
			) {
				treeConf = treeConf.map((el) => {
					return {
						root: el.root,
						name: el.name,
						children: el.children.filter((e) => e.name !== 'Pricing Configuration'),
					};
				});
			}
			if (pricePlan.mrc === undefined) {
				treeConf = this.filterTreeConfigurationLeafByLeafName(treeConf, 'MRC');
			} else if (!Array.isArray(pricePlan.mrc)) {
				treeConf = this.filterTreeConfigurationChildrenByValueKeyAndConfigName(
					treeConf,
					'MRC',
					pricePlan,
					'mrc'
				);
			}
			if (pricePlan.suspend === undefined) {
				treeConf = this.filterTreeConfigurationLeafByLeafName(treeConf, 'Suspend');
			}
			if (pricePlan.access === undefined) {
				treeConf = treeConf = this.filterTreeConfigurationLeafByLeafName(treeConf, 'Access');
			}
			if (pricePlan.data === undefined) {
				treeConf = this.filterTreeConfigurationLeafByLeafName(treeConf, 'DATA');
			} else if (!Array.isArray(pricePlan.data)) {
				treeConf = this.filterTreeConfigurationChildrenByValueKeyAndConfigName(
					treeConf,
					'DATA',
					pricePlan,
					'data'
				);
			}
			if (pricePlan.voice === undefined) {
				treeConf = this.filterTreeConfigurationLeafByLeafName(treeConf, 'VOICE');
			} else if (!Array.isArray(pricePlan.voice)) {
				treeConf = this.filterTreeConfigurationChildrenByValueKeyAndConfigName(
					treeConf,
					'VOICE',
					pricePlan,
					'voice'
				);
			}
			if (pricePlan.sms === undefined) {
				treeConf = this.filterTreeConfigurationLeafByLeafName(treeConf, 'SMS');
			} else if (!Array.isArray(pricePlan.sms)) {
				treeConf = this.filterTreeConfigurationChildrenByValueKeyAndConfigName(
					treeConf,
					'SMS',
					pricePlan,
					'sms'
				);
			}
			if (pricePlan.mms === undefined) {
				treeConf = this.filterTreeConfigurationLeafByLeafName(treeConf, 'MMS');
			} else if (!Array.isArray(pricePlan.mms)) {
				treeConf = this.filterTreeConfigurationChildrenByValueKeyAndConfigName(
					treeConf,
					'MMS',
					pricePlan,
					'mms'
				);
			}
			if (pricePlan.ildVoice === undefined) {
				treeConf = this.filterTreeConfigurationLeafByLeafName(treeConf, 'ILD VOICE');
			} else if (!Array.isArray(pricePlan.ildVoice)) {
				treeConf = this.filterTreeConfigurationChildrenByValueKeyAndConfigName(
					treeConf,
					'ILD VOICE',
					pricePlan,
					'ildVoice'
				);
			}
			if (pricePlan.irpVoice === undefined) {
				treeConf = this.filterTreeConfigurationLeafByLeafName(treeConf, 'INTL VOICE');
			} else if (!Array.isArray(pricePlan.irpVoice)) {
				pricePlan.configureIrgDefault = {};
				if (pricePlan?.irpVoice?.hasOwnProperty('configureIrgDefault')) {
					pricePlan.configureIrgDefault['irpVoice'] = pricePlan.irpVoice.configureIrgDefault
						? 'Enabled'
						: 'Disabled';
				}
				if (pricePlan.irpVoice?.countries) {
					pricePlan.irpVoice = pricePlan.irpVoice?.countries;
				}
				treeConf = this.filterTreeConfigurationChildrenByValueKeyAndConfigName(
					treeConf,
					'INTL VOICE',
					pricePlan,
					'irpVoice'
				);
			}
			if (pricePlan.irpSms === undefined) {
				treeConf = this.filterTreeConfigurationLeafByLeafName(treeConf, 'INTL SMS');
			} else if (!Array.isArray(pricePlan.irpSms)) {
				if (!pricePlan.hasOwnProperty('configureIrgDefault')) pricePlan.configureIrgDefault = {};
				if (pricePlan?.irpSms?.hasOwnProperty('configureIrgDefault')) {
					pricePlan.configureIrgDefault['irpSms'] = pricePlan.irpSms.configureIrgDefault
						? 'Enabled'
						: 'Disabled';
				}
				if (pricePlan.irpSms?.countries) {
					pricePlan.irpSms = pricePlan.irpSms?.countries;
				}
				treeConf = this.filterTreeConfigurationChildrenByValueKeyAndConfigName(
					treeConf,
					'INTL SMS',
					pricePlan,
					'irpSms'
				);
			}
			if (pricePlan.irpData === undefined) {
				treeConf = this.filterTreeConfigurationLeafByLeafName(treeConf, 'INTL DATA');
			} else if (!Array.isArray(pricePlan.irpData)) {
				if (!pricePlan.hasOwnProperty('configureIrgDefault')) pricePlan.configureIrgDefault = {};
				if (pricePlan?.irpData?.hasOwnProperty('configureIrgDefault')) {
					pricePlan.configureIrgDefault['irpData'] = pricePlan.irpData.configureIrgDefault
						? 'Enabled'
						: 'Disabled';
				}
				if (pricePlan.irpData?.countries) {
					pricePlan.irpData = pricePlan.irpData?.countries;
				}
				treeConf = this.filterTreeConfigurationChildrenByValueKeyAndConfigName(
					treeConf,
					'INTL DATA',
					pricePlan,
					'irpData'
				);
			}
			if (pricePlan.mrcGLAllocation === undefined) {
				treeConf = treeConf.map((el) => {
					return {
						root: el.root,
						name: el.name,
						children: el.children.filter((e) => e.name !== 'MRC GL Allocation'),
					};
				});
			}
			if (pricePlan.daVoice === undefined) {
				treeConf = this.filterTreeConfigurationLeafByLeafName(treeConf, 'D/A VOICE');
			} else if (!Array.isArray(pricePlan.daVoice)) {
				treeConf = this.filterTreeConfigurationChildrenByValueKeyAndConfigName(
					treeConf,
					'D/A VOICE',
					pricePlan,
					'daVoice'
				);
			}

			if (pricePlan.combinedUnits === undefined) {
				treeConf = this.filterTreeConfigurationLeafByLeafName(treeConf, 'Combined Units');
			} else if (!Array.isArray(pricePlan.combinedUnits)) {
				treeConf = this.filterTreeConfigurationChildrenByValueKeyAndConfigName(
					treeConf,
					'Combined Units',
					pricePlan,
					'combinedUnits'
				);
			}

			return treeConf.filter((el) => el.children.length !== 0);
		},
		initChangeRequestOfferingsCharacteristics(entity) {
			const upsertChars = this.getChangeSetPayloadsByAction(WIZARD_ACTIONS.UPSERT_CHAR) || [];
			if (upsertChars && upsertChars.length) {
				return upsertChars
					.filter((el) => el.parentId === entity.id)
					.map((characteristic) => {
						return {
							name:
								characteristic.offeringCharacteristic.name !== 'Suspend MRC Flag'
									? characteristic.offeringCharacteristic.name
									: 'Delayed Billing / Suspend MRC Flag',
							value: characteristic.defaultTextValue
								? characteristic.defaultTextValue
								: characteristic.defaultListValue?.name,
							defaultOverrides: characteristic.defaultOverrides,
						};
					});
			}
			return upsertChars;
		},
		initChangeRequestBusinessRules(entity) {
			return (
				this.getChangeSetPayloadByActionAndParentId(
					entity.id,
					WIZARD_ACTIONS.UPSERT_BUSINESS_RULES
				)?.[0]?.payload?.businessRulesInfo?.map((el) => ({
					...el,
					slo: el.slo,
					deleted:
						el?.type === 'Requires'
							? false
							: this.isModifyPartner
							? !(el.slo.filter((slo) => slo?.operation !== 'removed')?.length > 1)
							: false,
				})) ?? []
			);
		},
		displayDisclaimer(disclaimer, mpgTerms) {
			if (
				disclaimer?.id === MPG_DISCLAIMER_ID.HISTORICAl_DISCLAIMER &&
				!mpgTerms?.historicalAttainedAmount
			) {
				return;
			}
			return disclaimer?.name;
		},
		setOverrideFormBilling(value, fieldNameOveride, formfield, tab, actionId) {
			const isWirelessValue = value?.name?.includes(this.m2mBillingValue);
			this.accountingCustomFields = this.accountingCustomFields.map((el) => {
				if (this.overrideAccountingMrcGlFields.includes(el.override)) {
					el.disabled = isWirelessValue;
				}
				return el;
			});

			const mrcCharge = isWirelessValue ? '100.0' : '0.0';
			this.setOverrideValue(
				mrcCharge,
				'overrideMrcGLAllocationMrc',
				'mrc',
				'mrcGLAllocation',
				actionId
			);

			this.setOverrideValue(value, fieldNameOveride, formfield, tab, actionId);
		},
		setOverrideAccountingException(value, fieldNameOveride, formfield, tab, actionId) {
			let overrideValues = this.overrideValues;
			if (!value) {
				const overrideGlFields = [
					'overrideMrcGlAccountDescription',
					'overrideMrcOverageGlAccount',
					'overrideMrcGLAccount',
					'overrideMrcOverageGlAccountDescription',
				];
				overrideValues = this.overrideValues?.filter((overrideValue) => {
					return !(
						overrideValue?.tab === tab &&
						overrideValue?.actionId === actionId &&
						overrideGlFields.includes(overrideValue?.fieldNameOveride) &&
						overrideValue?.validFrom === null
					);
				});
			}
			this.overrideValues = cloneDeep(overrideValues);
			this.setOverrideValue(value, fieldNameOveride, formfield, tab, actionId);
		},

		hideAccountingFields(entity) {
			const valueOverried = this.getOverrideValue(
				'overrideGlAccountException',
				'mrcGLAllocation',
				entity?.id
			);
			if (
				(valueOverried && !valueOverried?.value) ||
				(isEmpty(valueOverried) && !entity?.mrcGLAllocation?.glAccountException) ||
				this.isOverride
			) {
				return false;
			}

			return true;
		},
		setDefaultValue(
			value,
			fieldNameOveride,
			formfield,
			tab,
			actionId,
			validFrom = null,
			eventName,
			entity,
			index = -1
		) {
			const val =
				entity?.[tab]?.[index]?.[formfield] ?? entity?.[tab]?.[formfield] ?? entity?.[formfield];
			if (
				!this.overrideValues.some(
					(item) =>
						item?.fieldName?.toLocaleLowerCase() === formfield?.toLocaleLowerCase() &&
						item.tab === tab
				) &&
				val
			) {
				const newBrands =
					this.getChangeSetPayloadByAction(WIZARD_ACTIONS.UPSERT_PARTNER)?.brand ?? [];
				const isBrandField = [
					...OVERRIDE_FIELD_LIST.TAX_FIELDS,
					...OVERRIDE_FIELD_LIST.ACCOUNTING_FIELDS,
				]
					?.filter((item) => !newBrands?.includes(item))
					?.includes(formfield);
				const isAccessFeeCategory =
					(this.getChangeSetById(actionId)?.payload?.isAccessFeeCategory ||
						this.getChangeSetById(actionId)?.payload?.mrc?.pricePlanCategory?.name ===
							MRC_PRICE_CATEGORIES.ACCESS_FEE) ??
					false;
				this.overrideValues.push({
					actionId: actionId,
					fieldName: formfield,
					fieldNameOveride: fieldNameOveride,
					tab: tab,
					value: val,
					validFrom: validFrom,
					isAccounting: this.accountingFields.includes(formfield),
					isAccessFeeCategory: isAccessFeeCategory,
					overrideBy: this.isTaxApprover ? ROLE_LIST.PCW_TAX_USER : ROLE_LIST.PCW_ACCOUNTING_USER,
					isBrandField: !isBrandField,
				});
			}
		},
		setOverrideValue(value, fieldNameOveride, formfield, tab, actionId, validFrom = null) {
			this.isTotal = false;
			const isAccessFeeCategory =
				(this.getChangeSetById(actionId)?.payload?.isAccessFeeCategory ||
					this.getChangeSetById(actionId)?.payload?.mrc?.pricePlanCategory?.name ===
						MRC_PRICE_CATEGORIES.ACCESS_FEE) ??
				false;
			if (formfield === 'mrc' && fieldNameOveride === 'overrideMrcGLAllocationMrc') {
				if (value === '100.0' || isAccessFeeCategory) {
					this.overrideValues.map((field) => {
						if (['data', 'voice', 'sms'].includes(field.fieldName)) field.value = '0.0';
					});
					this.accountingCustomFields = this.accountingCustomFields.map((el) => {
						if (
							this.overrideAccountingMrcGlFields
								.filter((x) => x !== 'overrideMrcGLAllocationMrc')
								.includes(el.override)
						) {
							el.disabled = true;
						}
						return el;
					});
				} else {
					this.accountingCustomFields = this.accountingCustomFields.map((el) => {
						if (
							this.overrideAccountingMrcGlFields
								.filter((x) => x !== 'overrideMrcGLAllocationMrc')
								.includes(el.override)
						) {
							el.disabled = isAccessFeeCategory || false;
						}
						return el;
					});
				}
			}
			const newBrands =
				this.getChangeSetPayloadByAction(WIZARD_ACTIONS.UPSERT_PARTNER)?.brand ?? [];
			const isBrandField = [
				...OVERRIDE_FIELD_LIST.TAX_FIELDS,
				...OVERRIDE_FIELD_LIST.ACCOUNTING_FIELDS,
			]
				?.filter((item) => !newBrands?.includes(item))
				?.includes(formfield);
			const valueOverried = this.getOverrideValue(fieldNameOveride, tab, actionId, validFrom);
			if (valueOverried) {
				const index = this.overrideValues.indexOf(valueOverried);
				this.overrideValues[index] = { ...valueOverried, value: value };
				this.overrideValues = cloneDeep(this.overrideValues);
			} else {
				this.overrideValues.push({
					actionId: actionId,
					fieldName: formfield,
					fieldNameOveride: fieldNameOveride,
					tab: tab,
					value: value,
					validFrom: validFrom,
					isAccounting: this.accountingFields.includes(formfield),
					isAccessFeeCategory: isAccessFeeCategory,
					overrideBy: this.isTaxApprover ? ROLE_LIST.PCW_TAX_USER : ROLE_LIST.PCW_ACCOUNTING_USER,
					isBrandField: !isBrandField,
				});
			}
			if (tab === 'mrcGLAllocation' && formfield === 'mrc' && value == 100) {
				['data', 'voice', 'sms'].forEach((item) => {
					const flag = this.overrideValues.some(
						(item) => item.tab === 'mrcGLAllocation' && formfield !== item
					);
					if (flag) {
						this.overrideValues.push({
							actionId: actionId,
							fieldName: item,
							fieldNameOveride:
								'overrideMrcGLAllocation' + item.charAt(0).toLocaleUpperCase() + item.slice(1),
							tab: tab,
							value: '0.0',
							validFrom: validFrom,
							isAccounting: this.accountingFields.includes(formfield),
							isAccessFeeCategory: isAccessFeeCategory,
							overrideBy: this.isTaxApprover
								? ROLE_LIST.PCW_TAX_USER
								: ROLE_LIST.PCW_ACCOUNTING_USER,
							isBrandField: !isBrandField,
						});
					}
				});
			}
		},
		getOverrideValue(fieldNameOveride, tab, actionId, validFrom = null) {
			return this.overrideValues?.find(
				(el) =>
					el.tab === tab &&
					el.actionId === actionId &&
					el?.fieldNameOveride?.toLocaleLowerCase() === fieldNameOveride?.toLocaleLowerCase() &&
					el.validFrom === validFrom
			);
		},
		async setValuesFromOverride(values) {
			const ids = values.map((el) => el.actionId);
			var actionIds = ids.filter((el, i) => ids.indexOf(el) === i);
			await actionIds.forEach(async (actionId) => {
				let action = cloneDeep(this.getChangeSetById(actionId));
				values
					.filter((el) => el.actionId === actionId)
					.map(async (el) => {
						if (!el.isBrandField) {
							el.isBrandField =
								this.getChangeSetPayloadByAction(WIZARD_ACTIONS.UPSERT_PARTNER)?.brand?.includes(
									el?.fieldName?.toLocaleLowerCase()
								) ?? false;
						}
						if (
							action?.action === WIZARD_ACTIONS.UPSERT_PARTNER &&
							([
								...SECTION_FIELD_LIST.BILLING_ADDRESS,
								...SECTION_FIELD_LIST.DATA_CENTER_ADDRESS,
							].includes(el.fieldName) ||
								el.isBrandField)
						) {
							action.action = WIZARD_ACTIONS.UPSERT_BILLING_TAX;
							action.payload = this.getChangeSetPayloadByAction(WIZARD_ACTIONS.UPSERT_BILLING_TAX);
						}
						action = cloneDeep(action);
						if (el.tab) {
							if (el.validFrom) {
								const index = action?.payload?.[el.tab]
									?.map((rate) => rate.validFrom)
									?.indexOf(el.validFrom);
								const currentValue = action.payload[el.tab][index][el.fieldName];
								action.payload[el.tab][index][el.fieldName] = el.value;
								el.value = currentValue;
							} else {
								let currentValue = action.payload[el.fieldName];
								if (!action.payload.hasOwnProperty(el.tab)) {
									action.payload[el.tab] = {};
									action.payload[el.tab][el.fieldName] = '';
								}
								if (
									action.payload[el.tab]?.hasOwnProperty(el.fieldName) ||
									(el.tab === 'mrcGLAllocation' &&
										[...SECTION_FIELD_LIST.MRC_GL_ALLOCATION].includes(el.fieldName))
								) {
									if (el.tab === 'mrcGLAllocation' && el.fieldName === 'mrc') {
										action.payload[el.tab].requireAllocation = el.value == 0;
									}
									currentValue = action.payload[el.tab][el.fieldName];
									action.payload[el.tab][el.fieldName] = el.value;
								} else action.payload[el.fieldName] = el.value;
								el.value = currentValue;
							}
						} else {
							if (
								!['brandShortNames', 'brand'].includes(el.fieldName) &&
								!action.payload.hasOwnProperty([el.fieldName])
							) {
								action.payload[el.fieldName] = '';
								if (action.payload.hasOwnProperty('brandShortNames')) {
									const bList = action.payload.brandShortNames.split(';');
									const ind = bList?.findIndex(
										(item) =>
											item?.split(',')?.[1]?.toLocaleLowerCase() ===
											el?.fieldName?.toLocaleLowerCase()
									);
									if (ind !== -1) {
										action.payload[el.fieldName] = bList[ind]?.split(',')?.[0];
									}
								}
							}
							if (action.payload.hasOwnProperty([el.fieldName]) && !el.isBrandField) {
								if (el.fieldName === 'shortName') {
									action.payload['isEmptyShortName'] = false;
								}
								if ([...SECTION_FIELD_LIST.DATA_CENTER_ADDRESS].includes(el.fieldName)) {
									action.payload['sameAsBilling'] = false;
								}
								if (el.fieldName === 'brand' && action.payload[el.fieldName]?.length) {
									const overrideValueList = cloneDeep(this.overrideValues);
									action.payload[el.fieldName]?.map((item, index) => {
										overrideValueList?.map((overrideItem) => {
											const val = cloneDeep(overrideItem);
											if (val.fieldName?.toLocaleLowerCase() === item?.toLocaleLowerCase()) {
												if (action.payload.hasOwnProperty('brandShortNames')) {
													action.payload.brandShortNames = action.payload.brandShortNames.replace(
														val.fieldName,
														el.value?.[index]
													);
												}
												const billingAction = cloneDeep(
													this.getChangeSetPayloadByAction(WIZARD_ACTIONS.UPSERT_BILLING_TAX)
												);
												if (billingAction.hasOwnProperty('brandShortNames')) {
													billingAction.brandShortNames = billingAction.brandShortNames
														?.toLocaleLowerCase()
														?.replace(
															val?.fieldName?.toLocaleLowerCase(),
															el?.value?.[index]?.toLocaleLowerCase()
														);
													if (billingAction.hasOwnProperty(val.fieldName)) {
														const tempVal = billingAction[val.fieldName];
														delete billingAction[val.fieldName];
														billingAction[el?.value?.[index]?.toLocaleLowerCase()] = tempVal;
													} else if (
														billingAction.hasOwnProperty(val.fieldName?.toLocaleLowerCase())
													) {
														const tempVal = billingAction[val.fieldName?.toLocaleLowerCase()];
														delete billingAction[val.fieldName?.toLocaleLowerCase()];
														billingAction[el?.value?.[index]?.toLocaleLowerCase()] = tempVal;
													}
													this.$store.dispatch('changeRequest/updateChangeSetAction', {
														action: WIZARD_ACTIONS.UPSERT_BILLING_TAX,
														payload: { ...billingAction },
													});
												}
												const ind = this.overrideValues.findIndex(
													(item) => item.fieldNameOveride === val.fieldNameOveride
												);
												if (ind !== -1) {
													this.overrideValues[ind].fieldName = el.value?.[index] ?? val.fieldName;
													this.overrideValues[ind].fieldNameOveride = `override${
														el.value?.[index] ?? val.fieldName
													}`;
													this.overrideValues[ind].isBrandField = true;
												}
											}
										});
									});
								}
								const overriddenValue = [
									'overrideBillingAddressLine4',
									'overrideRatingAddressLine4',
								].includes(el.fieldNameOveride)
									? el?.value?.id
									: el.value;
								el.value = ['overrideBillingAddressLine4', 'overrideRatingAddressLine4'].includes(
									el.fieldNameOveride
								)
									? this.stateValues?.find((item) => item.id === action.payload[el.fieldName])
									: action.payload[el.fieldName];
								action.payload[el.fieldName] = overriddenValue;
							} else {
								if (
									!isEmpty(this.partnerDetail) &&
									action.payload.hasOwnProperty('brand') &&
									!action.payload.hasOwnProperty('brandShortNames')
								) {
									action.payload.brandShortNames = action.payload.brand
										.map((item) => {
											return `,${item}`;
										})
										.join(';');
								}
								let brandList = action.payload?.brandShortNames?.split(';') ?? [];
								if (!brandList?.length && this.changeRequestInfo?.brand) {
									brandList = this.changeRequestInfo?.brand?.flatMap((item) => `,${item}`) ?? [];
								} else {
									if (
										this.changeRequestInfo?.brand?.length !==
										this.overrideValues?.find((item) => item.fieldName === 'brand')?.value?.length
									) {
										this.changeRequestInfo?.brand?.map((brand) => {
											const brandNameList = action.payload?.brandShortNames.split(';') ?? [];
											if (
												!brandNameList.some((item) =>
													item.toLocaleLowerCase().includes(brand.toLocaleLowerCase())
												)
											) {
												brandNameList.push(`,${brand}`);
												action.payload.brandShortNames = brandNameList
													?.filter((item) => item)
													?.join(';');
											}
										});
										brandList = action.payload?.brandShortNames?.split(';') ?? [];
									}
								}
								if (brandList?.length) {
									const updatedBrands = brandList.map((item) => {
										let brandValue = item.split(',');
										if (
											brandValue?.[1]?.toLocaleLowerCase() === el.fieldName?.toLocaleLowerCase()
										) {
											brandValue[0] = el.value;
										}
										item = brandValue.join(',');
										return item;
									});
									action.payload['brandShortNames'] = updatedBrands.join(';');
									const tempVal = el.value;
									el.value = action.payload[el.fieldName];
									action.payload[el.fieldName] = tempVal;
								}
							}
						}
						await this.$store.dispatch('changeRequest/updateChangeSetAction', action);
					});
				if (
					!isEmpty(this.partnerDetail) &&
					action.action === WIZARD_ACTIONS.UPSERT_PARTNER &&
					action.payload.hasOwnProperty('brandShortNames')
				) {
					const billingPayload = cloneDeep(
						this.getChangeSetPayloadByAction(WIZARD_ACTIONS.UPSERT_BILLING_TAX)
					);
					if (!isEmpty(billingPayload)) {
						action.payload?.brandShortNames?.split(';')?.map((item, index) => {
							const bn = item.split(',')[1];
							const ind = this.overrideValues.findIndex(
								(val) => val.fieldName.toLocaleLowerCase() === bn.toLocaleString()
							);
							if (ind !== -1) {
								const bnVal = billingPayload.brandShortNames?.split(';')?.[index]?.split(',')?.[0];
								this.overrideValues[ind].value = bnVal;
							}
						});
						billingPayload.brandShortNames = action.payload['brandShortNames'];
						const billingAction = {
							action: WIZARD_ACTIONS.UPSERT_BILLING_TAX,
							payload: billingPayload,
						};
						await this.$store.dispatch('changeRequest/updateChangeSetAction', billingAction);
					} else {
						const id = this.changeRequest?.associatedPartner?.id ?? (await generateUniqueId());
						const billingAction = this.generateAction(WIZARD_ACTIONS.UPSERT_BILLING_TAX, id, {
							brandShortNames: action.payload['brandShortNames'],
						});
						await this.$store.dispatch('changeRequest/addToChangeSet', billingAction);
					}
				}
				const brandList = action?.payload?.brand ?? [];
				if (brandList?.length) {
					let billingPayload = cloneDeep(
						this.getChangeSetPayloadByAction(WIZARD_ACTIONS.UPSERT_BILLING_TAX)
					);
					let brandShortNames = billingPayload?.brandShortNames;
					if (brandShortNames) {
						brandList.map((item, index) => {
							const brandShortNameList = brandShortNames.split(';');
							const brandNameKey = brandShortNameList[index].split(',')[1];
							brandShortNameList[index] = `${brandShortNameList[index].split(',')[0]},${item}`;
							brandShortNames = brandShortNameList.join(';');
							const overrideIndex = this.overrideValues.findIndex(
								(item) => item?.fieldName?.toLocaleLowerCase() === brandNameKey?.toLocaleLowerCase()
							);
							if (overrideIndex !== -1) {
								const overrideValue = cloneDeep(this.overrideValues);
								overrideValue[overrideIndex].fieldName = item;
								overrideValue[overrideIndex].fieldNameOveride = `override${item}`;
								overrideValue[overrideIndex].isBrandField = true;
								this.overrideValues = overrideValue;
							}
						});
						billingPayload.brandShortNames = brandShortNames;
						const billingAction = {
							action: WIZARD_ACTIONS.UPSERT_BILLING_TAX,
							payload: billingPayload,
						};
						await this.$store.dispatch('changeRequest/updateChangeSetAction', billingAction);
					}
				}
				await this.$store.dispatch('changeRequest/updateChangeSetAction', action);
				await this.handlePostChangeRequest();
			});

			const billingPayload = cloneDeep(
				this.getChangeSetPayloadByAction(WIZARD_ACTIONS.UPSERT_BILLING_TAX)
			);
			if (this.overrideValueAttachmentFile) {
				const taxPayload = {
					...billingPayload,
					taxExemtion: this.overrideValueAttachmentFile?.id,
				};
				this.$store.dispatch('changeRequest/updateChangeSetAction', {
					action: WIZARD_ACTIONS.UPSERT_BILLING_TAX,
					payload: taxPayload,
				});
			}

			if (
				this.overrideValues.length ||
				this.getChangeSetPayloadByAction(WIZARD_ACTIONS.UPSERT_OVERRIDE_TAX)?.taxExemption
			) {
				this.$store.dispatch('changeRequest/updateChangeSetAction', {
					action: WIZARD_ACTIONS.UPSERT_OVERRIDE_TAX,
					payload: {
						crId: this.changeRequest.id,
						fields: this.overrideValues,
						taxExemption: this.getChangeSetPayloadByAction(WIZARD_ACTIONS.UPSERT_OVERRIDE_TAX)
							?.taxExemption
							? billingPayload?.taxExemtion
							: null,
						isTaxOverridden: false,
						isAccountingOverridden: false,
					},
				});
			} else {
				await this.$store.dispatch('changeRequest/deleteChangeSetAction', {
					action: WIZARD_ACTIONS.UPSERT_OVERRIDE_TAX,
				});
			}

			await this.handlePostChangeRequest();
		},
		async handlePostChangeRequest() {
			await this.$store.dispatch('changeRequest/postChangeRequest', {
				id: this.getChangeRequest.id,
				entity: this.getChangeRequest,
			});
		},
		dynamicTitle(title) {
			return this.isOverridingValues ? 'Override Mode' : title;
		},
		initChangeRequestSecondLevelOfferingsSLOCharacteristics(entity) {
			let characteristics = this.getChangeSetPayloadsByAction(WIZARD_ACTIONS.UPSERT_EXCLUSIVE_CHAR)
				.filter((el) => el.parentId === entity.id)
				.map((el) => {
					return {
						...el.offeringCharacteristic,
						defaultOverrides: el.defaultOverrides ?? false,
						defaultListValue: el.defaultListValue ?? {},
						defaultListValues: el.defaultListValues ?? [],
						defaultValue: el.defaultValue ?? undefined,
						characteristicValues: el.overrideCharInvolvements
							? el.offeringCharacteristic.characteristicValues
							: [],
					};
				});
			if (this.sloTemplates && this.sloTemplates.length) {
				let newTemplate = this.sloTemplates.find(
					(el) => el.sloReference === entity.id
				)?.involvements;
				if (!this.isModifyPartner || (this.isModifyPartner && !characteristics.length)) {
					newTemplate?.map((el) => {
						if (!characteristics.find((char) => char.id === el.offeringCharacteristic?.id)) {
							characteristics.push({
								...el,
								characteristicValues: el.overrideCharInvolvements
									? el.offeringCharacteristic.characteristicValues
									: [],
							});
						}
					});
				}
			}
			return [...characteristics];
		},
		getEntitiesByConfiguration(entity, configuration) {
			switch (configuration) {
				case 'headersChangeRequestSLOConfigurationSummary':
					return this.initChangeRequestOfferingsSLOConfiguration(entity);
				case 'headersTierDiscountSummary':
					return this.initChangeRequestPromotionDiscountStructureConfiguration(entity);
				case 'headersChangeRequestBusinessRules':
					return this.initChangeRequestBusinessRules(entity);
				default:
					return this.initChangeRequestOfferingsCharacteristics(entity);
			}
		},
		getQueryStruture(entity) {
			const eligibilityRules = entity.eligibilityRules;
			return { filters: [cloneDeep(eligibilityRules)] };
		},
		async fetchChargeType() {
			try {
				this.summaryDataLoading = true;

				const { data: chargeTypes } = await RepositoryFactory.get('repoPromotion').getChargeTypes();
				this.chargeTypeList = chargeTypes;
			} catch (error) {
				EventBus.$emit('global-error', error);
			} finally {
				this.summaryDataLoading = false;
			}
		},
		getQueryCharge(entity) {
			let chargeList = [];
			entity.forEach((charge) => {
				chargeList.push({
					query: { filters: [cloneDeep(charge)] },
					chargeType: charge?.eventTypeId?.toString() ?? 'ALL',
				});
			});
			return chargeList;
		},
		initChangeRequestPromotionDiscountStructureConfiguration(entity) {
			let viewFormattedTiers = [];
			entity?.discountStructure?.tierPricing.forEach((tier) => {
				viewFormattedTiers.push({
					name: tier.name,
					volumeRange: `${tier.from} - ${tier.to}`,
					discount: tier.amount,
				});
			});
			return viewFormattedTiers;
		},
		initChangeRequestOfferingsSLOConfiguration(entity) {
			const upsertSlos = this.getChangeSetPayloadsByAction(WIZARD_ACTIONS.UPSERT_SLO) || [];
			const deletedSlos =
				this.getChangeSetPayloadsByAction(WIZARD_ACTIONS.DELETE_SLO)?.map((el) => {
					return { ...el, deleted: true };
				}) || [];
			let filterUpsertSlos = [];
			let filterDeletedSlos = [];
			if (upsertSlos && upsertSlos.length) {
				filterUpsertSlos = upsertSlos.filter(
					(el) => el.parentProductOfferingId === entity.id || el.updatedPartnerSlo === entity.id
				);
			}
			if (deletedSlos && deletedSlos.length) {
				filterDeletedSlos = deletedSlos.filter((el) => el.parentProductOfferingId === entity.id);
			}
			return [...filterUpsertSlos, ...filterDeletedSlos];
		},
		filterTreeConfigurationChildrenByValueKeyAndConfigName(treeConf, configName, entity, valueKey) {
			return treeConf.map((el) => {
				return {
					root: el.root,
					name: el.name,
					children: el.children.map((childEl) => {
						return {
							...childEl,
							children: childEl.children.map((e) => {
								if (e.children && e.name === configName) {
									return {
										...e,
										children: e.children.filter((i) => {
											if (i.showIf) {
												return (
													i.showIf === entity[valueKey].pricingCategory ||
													i.showIf === entity[valueKey].pricingType
												);
											}
											return true;
										}),
									};
								}
								return e;
							}),
						};
					}),
				};
			});
		},
		filterTreeConfigurationLeafByLeafName(treeConf, leafName) {
			return treeConf.map((el) => {
				return {
					root: el.root,
					name: el.name,
					children: el.children.map((childEl) => {
						return {
							...childEl,
							children: childEl.children.filter((e) => e.name !== leafName),
						};
					}),
				};
			});
		},
		downloadFile(file = null) {
			this.summaryDataLoading = true;
			const newFile = file ?? this.attachmentFile;
			RepositoryFactory.get('repoAttachment')
				.downloadAttachment(newFile.id)
				.then((response) => {
					const url = window.URL.createObjectURL(new Blob([response.data]));
					const link = document.createElement('a');
					link.href = url;
					link.setAttribute('download', newFile.name);
					document.body.appendChild(link);
					link.click();
				})
				.finally(() => {
					this.summaryDataLoading = false;
				});
		},
		handleWizardNavigation(errorEntity) {
			if (this.isPendingTeamApproval) {
				if (this.isAccountingApprover) this.navigate('accountingOverride');
				if (this.isTaxApprover) this.navigate('taxOverride');
			}
			this.$emit('navigateToCurrentStepByEntity', errorEntity);
		},
		navigate(overrideType) {
			this.$router.push({
				name: 'change-request-override',
				params: {
					id: this.changeRequest.id,
					overrideType: overrideType,
				},
			});
		},
		navigateToView() {
			let routeName = 'change-request-view';
			if (this.getChangeRequest?.status === CHANGE_REQUEST_STATUSES.DRAFT) {
				routeName = 'change-request';
			}
			if (this.$route?.name !== routeName)
				this.$router.push({
					name: routeName,
					params: {
						id: this.changeRequest.id,
					},
				});
		},

		addDynamicFields() {
			let formFields = ConfigurationFactory.get('formBillingTaxSummary', 'ui');
			let partnerShortNameBrands = [];
			if (this.changeRequestBillingTax.brandShortNames) {
				this.changeRequestBillingTax?.brandShortNames?.split(';').forEach((item) => {
					partnerShortNameBrands.push(item.split(',')[1]);
				});
			}
			const partnerBrands = this.getChangeSetPayloadByAction(WIZARD_ACTIONS.UPSERT_PARTNER)?.brand;
			const brands =
				this.isModifyPartner || !partnerBrands ? partnerShortNameBrands : partnerBrands;

			formFields.formRows.forEach((formRow) => {
				if (formRow.name === 'brandShortName') {
					formRow.formRowCols = [{ formFields: [] }, { formFields: [] }];
					if (brands?.length) {
						brands.forEach(async (brand, index) => {
							formRow.formRowCols[index % 2].formFields.push({
								value: brand?.toUpperCase(),
								text: brand?.toUpperCase(),
								type: 'text-input',
								vee: 'required',
								defaultValue: null,
							});
							if (this.isSubmittedForAccountingApproval && this.overrideType !== 'taxOverride') {
								formRow.formRowCols[index % 2].formFields.push({
									value: `override${brand?.toUpperCase()}`,
									text: `${brand?.toUpperCase()}`,
									type: 'custom',
									isOverride: true,
									hideIf: true,
								});

								const brandField = {
									formField: brand?.toUpperCase(),
									slotName: `custom.view.override${brand?.toUpperCase()}`,
									override: `override${brand?.toUpperCase()}`,
									text: `Override ${brand?.toUpperCase()}`,
									type: 'text-input',
									vee: 'required|alphaNumeric|max:5',
									serverValidationAction: 'UPSERT_BILLING_TAX',
									dynamic: true,
									isServerValidationByName: true,
								};
								this.billingCustomFields.push(brandField);
								this.accountingFields.push(brand?.toUpperCase());

								const id = this.changeRequest?.associatedPartner?.id ?? (await generateUniqueId());
								const billingPayload = this.getChangeSetPayloadByAction(
									WIZARD_ACTIONS.UPSERT_BILLING_TAX
								);
								if (isEmpty(billingPayload)) {
									const billingAction = this.generateAction(WIZARD_ACTIONS.UPSERT_BILLING_TAX, id, {
										brandShortNames: brands
											?.map((item) => {
												return `,${item?.toUpperCase()}`;
											})
											?.join(';'),
										isEmptyShortName: false,
									});
									await this.$store.dispatch('changeRequest/addToChangeSet', billingAction);
									await this.handlePostChangeRequest();
								}
							}
						});
						this.billingCustomFields.push(OVERRIDE_CUSTOM_FIELD_LIST.BRAND_CUSTOM_FIELD);
						this.accountingFields.push('brand');
					} else {
						if (this.isSubmittedForAccountingApproval && this.overrideType !== 'taxOverride') {
							this.billingCustomFields.push(OVERRIDE_CUSTOM_FIELD_LIST.PARTNER_CUSTOM_FIELD);
							this.accountingFields.push('shortName');
						}
					}
				}
			});
		},
		loadHistory(updateKey, deleteKey, searchPostDeploymentData = false) {
			const changeSetRanges = searchPostDeploymentData
				? this.getPostDeploymentDataPayloadsByAction(updateKey)
				: this.getChangeSetPayloadsByAction(updateKey);
			const changeSetDeletedRanges = this.getChangeSetPayloadsByAction(deleteKey);
			if (!changeSetRanges && !changeSetDeletedRanges) {
				return null;
			}

			const updatedChangeSetRanges = changeSetRanges.map((item) => ({
				...item,
				tableCategory: this.itemCategory(item, searchPostDeploymentData),
			}));

			return [...updatedChangeSetRanges, ...changeSetDeletedRanges];
		},
		itemCategory(item, searchPostDeploymentData) {
			if (searchPostDeploymentData) {
				const postDeploymentDataCategory = item.postDeploymentData?.basicAction;
				if (!item.category && postDeploymentDataCategory) {
					return TABLE_CATEGORIES[postDeploymentDataCategory];
				}
			}
			return item.category ?? TABLE_CATEGORIES.MODIFIED;
		},
		loadReportsHistory() {
			const changeSetRanges = this.getChangeSetPayloadByAction(WIZARD_ACTIONS.UPSERT_REPORT);
			const changeSetDeletedRanges = this.getChangeSetPayloadByAction(WIZARD_ACTIONS.DELETE_REPORT);

			if (!changeSetRanges && !changeSetDeletedRanges) {
				return null;
			}

			return { new: changeSetRanges, deleted: changeSetDeletedRanges };
		},
		sortPricingItems(items, price) {
			return items.map((el) => {
				if (el[price]) {
					return {
						...el,
						[price]: el[price]?.sort((a, b) => compareStrings(a.validFrom, b.validFrom)),
					};
				}
				return el;
			});
		},
		loadPricingHistory() {
			const pricePlanDataRate = this.sortPricingItems(
				cloneDeep(
					this.loadHistory(
						WIZARD_ACTIONS.UPSERT_PRICE_PLAN_DATA_RATE,
						WIZARD_ACTIONS.DELETE_PRICE_PLAN_DATA_RATE
					)
				),
				'data'
			);

			const pricePlanVoiceRate = this.sortPricingItems(
				cloneDeep(
					this.loadHistory(
						WIZARD_ACTIONS.UPSERT_PRICE_PLAN_VOICE_RATE,
						WIZARD_ACTIONS.DELETE_PRICE_PLAN_VOICE_RATE
					)
				),
				'voice'
			);

			const pricePlanSMSRate = this.sortPricingItems(
				cloneDeep(
					this.loadHistory(
						WIZARD_ACTIONS.UPSERT_PRICE_PLAN_SMS_RATE,
						WIZARD_ACTIONS.DELETE_PRICE_PLAN_SMS_RATE
					)
				),
				'sms'
			);

			const pricePlanMMSRate = this.loadHistory(
				WIZARD_ACTIONS.UPSERT_PRICE_PLAN_MMS_RATE,
				WIZARD_ACTIONS.DELETE_PRICE_PLAN_MMS_RATE
			);
			const mrcRate = this.loadHistory(
				WIZARD_ACTIONS.UPSERT_PRICE_PLAN_MRC_RATE,
				WIZARD_ACTIONS.DELETE_PRICE_PLAN_MRC_RATE
			);
			const pricePlanSuspendRate = this.loadHistory(
				WIZARD_ACTIONS.UPSERT_PRICE_PLAN_SUSPEND_RATE,
				WIZARD_ACTIONS.DELETE_PRICE_PLAN_SUSPEND_RATE
			);
			const pricePlanAccessRate = this.loadHistory(
				WIZARD_ACTIONS.UPSERT_PRICE_PLAN_ACCESS_RATE,
				WIZARD_ACTIONS.DELETE_PRICE_PLAN_ACCESS_RATE
			);
			const pricePlanInternationalDataRate = this.loadHistory(
				WIZARD_ACTIONS.UPSERT_PRICE_PLAN_IRP_DATA_RATE,
				WIZARD_ACTIONS.DELETE_PRICE_PLAN_IRP_DATA_RATE
			);
			const pricePlanInternationalSmsRate = this.loadHistory(
				WIZARD_ACTIONS.UPSERT_PRICE_PLAN_IRP_SMS_RATE,
				WIZARD_ACTIONS.DELETE_PRICE_PLAN_IRP_SMS_RATE
			);
			const pricePlanInternationalVoiceRate = this.loadHistory(
				WIZARD_ACTIONS.UPSERT_PRICE_PLAN_IRP_VOICE_RATE,
				WIZARD_ACTIONS.DELETE_PRICE_PLAN_IRP_VOICE_RATE
			);
			const pricePlanIldVoiceRate = this.loadHistory(
				WIZARD_ACTIONS.UPSERT_PRICE_PLAN_ILD_VOICE_RATE,
				WIZARD_ACTIONS.DELETE_PRICE_PLAN_ILD_VOICE_RATE
			);
			const pricePlanDAVoiceRate = this.loadHistory(
				WIZARD_ACTIONS.UPSERT_PRICE_PLAN_DA_RATE,
				WIZARD_ACTIONS.DELETE_PRICE_PLAN_DA_RATE
			);
			let pricePlanCombinedUnitsRate = cloneDeep(
				this.loadHistory(
					WIZARD_ACTIONS.UPSERT_PRICE_PLAN_COMBINED_UNITS,
					WIZARD_ACTIONS.DELETE_PRICE_PLAN_COMBINED_UNITS
				)
			);

			let pricePlanHistory = cloneDeep(
				this.loadHistory(WIZARD_ACTIONS.UPSERT_PRICE_PLAN, WIZARD_ACTIONS.DELETE_PRICE_PLAN)
			);

			pricePlanHistory?.forEach((pricePlan) => {
				if (pricePlan?.combinedUnits) {
					pricePlan.combinedUnits = transformToCombinedUnitsModel(pricePlan.combinedUnits);
				}
				if (pricePlan?.mrc?.hasOwnProperty('taxCategory') && pricePlan?.mrc?.taxCategory === null) {
					pricePlan.mrc.taxCategory = '';
				}
				if (
					pricePlan?.mrc?.hasOwnProperty('pricePlanCategory') &&
					pricePlan?.mrc?.pricePlanCategory === null
				) {
					pricePlan.mrc.pricePlanCategory = '';
				}
			});

			pricePlanCombinedUnitsRate?.forEach((pricePlan) => {
				pricePlan.combinedUnits =
					pricePlan.combinedUnits?.map((item) => transformToCombinedUnitsModel(item)) ?? {};
			});

			const pricePlanMRCRate = cloneDeep(mrcRate);
			pricePlanMRCRate?.map((pricePlan) => {
				if (pricePlan.hasOwnProperty('mrc') && pricePlan?.mrc?.length) {
					pricePlan.mrc?.map((item) => {
						if (item.hasOwnProperty('taxCategory') && item.taxCategory === null) {
							item.taxCategory = '';
						}
						if (item.hasOwnProperty('pricePlanCategory') && item.pricePlanCategory === null) {
							item.pricePlanCategory = '';
						}
					});
				}
			});

			return [
				...pricePlanDataRate,
				...pricePlanVoiceRate,
				...pricePlanSMSRate,
				...pricePlanMMSRate,
				...pricePlanMRCRate,
				...pricePlanSuspendRate,
				...pricePlanAccessRate,
				...pricePlanInternationalDataRate,
				...pricePlanInternationalSmsRate,
				...pricePlanInternationalVoiceRate,
				...pricePlanIldVoiceRate,
				...pricePlanCombinedUnitsRate,
				...pricePlanDAVoiceRate,
				...pricePlanHistory,
			];
		},
		showPricePlan(entity) {
			if (typeof entity?.pricePlan === 'object') return entity?.pricePlan?.name;
			return entity?.pricePlan;
		},
		showMrc(mrcGLAllocation, entity) {
			if (mrcGLAllocation?.hasOwnProperty('mrc')) {
				return `${mrcGLAllocation.mrc}%`;
			} else {
				const total =
					parseFloat(mrcGLAllocation?.data) ||
					0 + parseFloat(mrcGLAllocation?.voice) ||
					0 + parseFloat(mrcGLAllocation?.sms) ||
					0;
				if (total > 0) return '0%';
				return '100%';
			}
		},
		async downloadTloSloList() {
			if (!this.showExportCrSummary || this.tloSloListLoader) return;

			this.tloSloListLoader = true;
			try {
				const { headers, data } = await RepositoryFactory.get('repoEntityExport').exportEntity(
					this.changeRequest.id,
					'tlo-slo-list'
				);
				const url = window.URL.createObjectURL(new Blob([data]));
				const link = document.createElement('a');
				const filename = headers['content-disposition'].split('filename=')[1].split(';')[0];

				link.href = url;
				link.setAttribute('download', filename.replace(/"/g, ''));
				document.body.appendChild(link);
				link.click();
				URL.revokeObjectURL(url);

				this.tloSloListLoader = false;
			} catch (err) {
				EventBus.$emit('global-error', err);
				this.tloSloListLoader = false;
			}
		},
		addedFile(event) {
			this.showError = false;
			let file = new FormData();
			file.append('file', event);
			if (event) {
				this.$store.dispatch('loadingState/addLoading');
				this.fileLoading = true;

				RepositoryFactory.get('repoAttachment')
					.addAttachment(this.getChangeRequest.id, file, 'TAX_EXEMPTIONS')
					.then((response) => {
						if (response.data) {
							this.overrideValueAttachmentFile = response.data;
							this.getDataTable(response.data.id);
						}
						this.$store.dispatch('loadingState/deleteLoading');
						this.changesAppliedToForm = true;
					})
					.catch((error) => {
						if (error.errors?.length > 0) {
							this.errorsMessages = error.errors;
						} else if (error.message) {
							this.errorsMessages = [{ message: error.message }];
						} else {
							this.errorsMessages = [{ message: this.$t('app.error.ATTACH_FILE_ERROR') }];
						}
						this.showError = true;
						this.$store.dispatch('loadingState/deleteLoading');
					})
					.finally(() => {
						this.fileLoading = false;
					});
			}
		},
		cancelImportDialog() {
			this.showError = true;
		},

		deleteAttachment() {
			RepositoryFactory.get('repoAttachment')
				.deleteAttachment(this.getChangeRequest.id, this.overrideValueAttachmentFile.id)
				.then((response) => {
					if (response.status === 200) {
						this.overrideValueAttachmentFile = null;
						this.billingTaxTableDataOverride = null;
					}
				});
		},
		checkFields(payload, fields) {
			return Object.keys(payload).some((field) => {
				const isField = fields.includes(field);
				if (isObject(payload[field]) && !isField) {
					return this.checkFields(payload[field], fields);
				}

				return isField;
			});
		},
		async taxApproval() {
			this.overrideDialog = false;
			if (this.isAccountingApprover) {
				await this.accountingApproval();
				return;
			}
			if (this.isPendingTaxApproval) return;
			const taxValues = this.overrideValues.filter((el) => !el.isAccounting);
			let overridePayload = cloneDeep(
				this.getChangeSetPayloadsByAction(WIZARD_ACTIONS.UPSERT_OVERRIDE_TAX)?.[0]
			);

			if (
				!(overridePayload?.isTaxOverridden && this.isTaxApprover) &&
				(taxValues.length || !isEmpty(this.overrideValueAttachmentFile))
			) {
				await this.setValuesFromOverride(taxValues);
			}
			await this.$emit('approvalValidation', true);
		},
		async accountingApproval() {
			if (this.isPendingAccountingApproval) return;
			const accountingValues = this.overrideValues.filter((el) => el.isAccounting);
			let overridePayload = cloneDeep(
				this.getChangeSetPayloadsByAction(WIZARD_ACTIONS.UPSERT_OVERRIDE_TAX)?.[0]
			);
			if (
				!(overridePayload?.isAccountingOverridden && this.isAccountingApprover) &&
				accountingValues.length
			) {
				await this.setValuesFromOverride(accountingValues);
			}
			await this.$emit('approvalValidation', true);
		},
		async approve() {
			const { data } = await RepositoryFactory.get('repoChangeRequestActions').approve(
				this.changeRequest?.id
			);
			await this.$emit('updateChangeSet');
			await this.$store.dispatch('changeRequest/setStatus', data.status);
			this.$emit('closeDialog');
		},
		displayDynamicValue(slot, formField, entity) {
			const result = this.getOverrideValue(slot.override, formField.tab, entity?.id);
			if (result && ['data', 'sms', 'voice', 'mrc'].includes(formField?.formField)) {
				return result?.value ? `${result?.value}%` : '';
			}
			return result?.value ?? null;
		},
		formatDate(date) {
			moment?.tz?.setDefault(this.getSystemInfo?.timeZone);
			return moment(date).format(Formatters.DATE_TIME_FORMAT_VIEWONLY);
		},

		closeRejectApprovalDialog() {
			this.showTaxRejectDialog = false;
			this.showAccountRejectDialog = false;
			this.showRejectApprovalDialog = false;
			this.rejectTaxConfig = null;
		},
		async closeConfirmApprovalDialog() {
			await this.revertOverride(true);
			this.$emit('closeDialog');
		},
		openRejectTaxDialog() {
			this.showRejectApprovalDialog = true;
			this.showTaxRejectDialog = true;
			this.showAccountRejectDialog = false;
		},

		openAccountingRejectDialog() {
			this.showRejectApprovalDialog = true;
			this.showTaxRejectDialog = false;
			this.showAccountRejectDialog = true;
		},
		async rejectApproval(rejectDetails) {
			await this.resetOverrideFlag();
			const payload = { rejectReason: rejectDetails.rejectReason };
			const { data } = await RepositoryFactory.get('repoChangeRequestActions').rejectApproval(
				this.changeRequest?.id,
				payload
			);
			await this.$emit('updateChangeSet');
			await this.$store.dispatch('changeRequest/setStatus', data.status);
			this.showTaxRejectDialog = false;
			this.showAccountRejectDialog = false;
			this.showRejectApprovalDialog = false;
			this.navigateToView();
		},
		async resetOverrideFlag() {
			let overridePayload = cloneDeep(
				this.getChangeSetPayloadsByAction(WIZARD_ACTIONS.UPSERT_OVERRIDE_TAX)?.[0]
			);
			if (!isEmpty(overridePayload)) {
				overridePayload.fields = overridePayload.fields.filter(
					(item) =>
						item.overrideBy !==
						(this.isTaxApprover ? ROLE_LIST.PCW_TAX_USER : ROLE_LIST.PCW_ACCOUNTING_USER)
				);
				let flag = false;
				if (this.isTaxApprover) {
					overridePayload = { ...overridePayload, isTaxComplete: null };
					flag = true;
				}
				if (this.isAccountingApprover) {
					overridePayload = { ...overridePayload, isAccountingComplete: null };
					flag = true;
				}
				if (flag) {
					const overrideAction = {
						action: WIZARD_ACTIONS.UPSERT_OVERRIDE_TAX,
						payload: { ...overridePayload },
					};
					await this.$store.dispatch('changeRequest/updateChangeSetAction', overrideAction);
					await this.handlePostChangeRequest();
				}
			}
		},
		checkPendingApproval() {
			const isAccountingApprover = this.changeRequest?.pendingApproveFrom?.some(
				(item) => item.name === APPROVAL_NAMES.ACCOUNTING_APPROVER
			);
			const isTaxApprover = this.changeRequest?.pendingApproveFrom?.some(
				(item) => item.name === APPROVAL_NAMES.TAX_APPROVER
			);
			const validationObj = [];
			if (this.isSubmittedForAccountingApproval && isAccountingApprover) {
				const obj = {
					level: 'ERROR',
					message: this.$t('validations.messages.pendingAccountApproval'),
				};
				validationObj.push(obj);
			}
			if (this.isSubmittedForTaxApproval && isTaxApprover) {
				const obj = {
					level: 'ERROR',
					message: this.$t('validations.messages.pendingTaxApproval'),
				};
				validationObj.push(obj);
			}
			if (validationObj.length) {
				this.$emit('triggerValidation', validationObj);
			}
		},
		overridePayload() {
			const changeSet = cloneDeep(this.changeRequest?.changeSet);
			let payloadFields =
				changeSet
					.map((item) => {
						if (
							[WIZARD_ACTIONS.UPSERT_SLO_PRICE_PLAN].includes(item.action) ||
							(this.isAccountingApprovalRole &&
								[WIZARD_ACTIONS.UPSERT_PRICE_PLAN_MRC_RATE].includes(item.action))
						)
							delete item.payload.mrc;
						return this.getAllKeys(item.payload);
					})
					?.flatMap((item) => item) ?? [];
			return payloadFields;
		},
		disabledOverrideFields(flag = true, field = null) {
			let payloadFields = cloneDeep(this.overridePayload());

			if (!flag) return flag;

			if (
				payloadFields.some((item) => item === 'billingcountryname') &&
				!payloadFields.some((item) => item === 'billingaddressline4')
			) {
				payloadFields.push('billingaddressline4');
			}

			if (
				payloadFields.some((item) => item === 'ratingcountryname') &&
				!payloadFields.some((item) => item === 'ratingaddressline4')
			) {
				payloadFields.push('ratingaddressline4');
			}

			if (field) {
				return payloadFields.some((x) => field.includes(x?.toLocaleLowerCase()));
			}
		},
		checkOverrideFields() {
			let payloadFields = cloneDeep(this.overridePayload());

			if (!isEmpty(this.partnerDetail)) {
				let brandList =
					this.changeRequest?.changeSet?.filter(
						(x) => x.action === WIZARD_ACTIONS.UPSERT_PARTNER
					)?.[0]?.payload?.brand ?? [];

				brandList = brandList?.map((item) => {
					return item?.toLocaleLowerCase();
				});

				payloadFields = brandList.length ? [...payloadFields, ...brandList] : payloadFields;

				this.taxFieldList = this.taxFields.filter((item) =>
					payloadFields.includes(item?.toLocaleLowerCase())
				);
				this.billingCustomFields = this.billingCustomFields.filter((item) =>
					payloadFields.includes(item?.formField?.toLocaleLowerCase())
				);
				this.accountingFieldList = this.accountingFields.filter((item) =>
					payloadFields.includes(item?.toLocaleLowerCase())
				);
				this.displayRelatedFields();
			} else {
				this.taxFieldList = this.taxFields;
				this.accountingFieldList = this.accountingFields;
			}
		},
		displayRelatedFields() {
			if (this.accountingFieldList?.length) {
				const fieldListAccounting = cloneDeep(this.accountingFieldList);
				fieldListAccounting.map((field) => {
					if (SECTION_FIELD_LIST.GL_ALLOCATION_FIELDS.includes(field)) {
						SECTION_FIELD_LIST.GL_ALLOCATION_FIELDS.map((item) => {
							if (!this.accountingFieldList.includes(item)) this.accountingFieldList.push(item);
						});
					}
				});
			}
			if (this.taxFieldList?.length) {
				const fieldList = cloneDeep(this.taxFieldList);
				fieldList.map((field) => {
					if (SECTION_FIELD_LIST.BILLING_ADDRESS.includes(field)) {
						SECTION_FIELD_LIST.BILLING_ADDRESS.map((item) => {
							if (!this.taxFieldList.includes(item)) this.taxFieldList.push(item);
						});
					}
					if (SECTION_FIELD_LIST.DATA_CENTER_ADDRESS.includes(field)) {
						SECTION_FIELD_LIST.DATA_CENTER_ADDRESS.map((item) => {
							if (!this.taxFieldList.includes(item)) this.taxFieldList.push(item);
						});
					}
					if (SECTION_FIELD_LIST.PRICE_PLAN.includes(field)) {
						SECTION_FIELD_LIST.PRICE_PLAN.map((item) => {
							if (!this.taxFieldList.includes(item)) this.taxFieldList.push(item);
						});
					}
				});
				OVERRIDE_CUSTOM_FIELD_LIST.BILLING_CUSTOM_FIELDS.map((field) => {
					if (
						this.taxFieldList.includes(field.formField) &&
						!this.billingCustomFields.some((item) => item.formField == field.formField)
					) {
						this.billingCustomFields.push(field);
					}
				});
				if (
					this.hideConfig?.overrideBillingAddressLine4 &&
					this.taxFieldList.includes('billingAddressLine4')
				)
					delete this.hideConfig.overrideBillingAddressLine4;

				if (
					this.hideConfig?.overrideRatingAddressLine4 &&
					this.taxFieldList.includes('ratingAddressLine4')
				)
					delete this.hideConfig.overrideRatingAddressLine4;
				if (
					this.hideConfig?.overrideCategory &&
					(this.taxFieldList.includes('category') ||
						this.taxFieldList.includes('pricePlanCategory'))
				)
					delete this.hideConfig.overrideCategory;

				if (
					this.hideConfig?.overrideCodeTaxCategory &&
					(this.taxFieldList.includes('taxCategory') ||
						this.taxFieldList.includes('codeTaxCategory'))
				)
					delete this.hideConfig.overrideCodeTaxCategory;
			}
		},
		generateAction(action, id, payload) {
			return {
				action,
				payload: {
					id,
					...payload,
				},
			};
		},
		getAllKeys(obj, keys = new Set()) {
			for (let key in obj) {
				if (obj.hasOwnProperty(key)) {
					if (typeof obj[key] === 'object') {
						if (!Array.isArray(obj[key])) {
							keys.add(key?.toLocaleLowerCase());
							this.getAllKeys(obj[key], keys);
						} else {
							keys.add(key?.toLocaleLowerCase());
							obj[key].map((item) => {
								return this.getAllKeys(item, keys);
							});
						}
					} else {
						keys.add(key?.toLocaleLowerCase());
					}
				}
			}
			return Array.from(keys);
		},
		handleFileDownload(id, name) {
			this.currentDownload = id;
			RepositoryFactory.get('repoAttachment')
				.downloadAttachment(id)
				.then((response) => {
					const url = window.URL.createObjectURL(new Blob([response.data]));
					const link = document.createElement('a');
					link.href = url;
					link.setAttribute('download', name);
					document.body.appendChild(link);
					link.click();
				})
				.catch((error) => {
					EventBus.$emit('global-error', error);
				})
				.finally(() => {
					this.currentDownload = null;
				});
		},
		hasDeployAccess() {
			const isTaxUser = this.getUser?.isTaxDeployUser;
			const isTaxExemptionUser = this.getUser?.isTaxExemptionDeployUser;
			const isDeployUser = this.getUser?.isDeployUser;
			const isTaxCr = this.getChangeRequest?.createdByRole?.includes(ROLE_ID_LIST.PCW_TAX_USER);
			const isTaxExemptionCr = this.getChangeRequest?.createdByRole?.includes(
				ROLE_ID_LIST.PCW_TAX_EXEMPTION_USER
			);
			const isTaxCrEnabled = this.getSystemInfo?.toggleInfo?.toggleConfig?.find(
				(el) => el?.key === 'wizard.tax.user.create.cr.enabled'
			)?.value;
			const isTaxExemptionCrEnabled = this.getSystemInfo?.toggleInfo?.toggleConfig?.find(
				(el) => el?.key === 'wizard.tax.exemption.team.create.cr.enabled'
			)?.value;
			const isDeployRole = this.getUser?.roleIds?.some((role) =>
				[
					ROLE_ID_LIST.PCW_WHSL_OPERATIONS,
					ROLE_ID_LIST.PCW_WHSL_OPERATIONS_DEPLOY,
					ROLE_ID_LIST.PCW_WRITE_EDIT,
					ROLE_ID_LIST.PCW_DEPLOY_ACCESS,
					ROLE_ID_LIST.PCW_SUPER_USER,
				].includes(role)
			);
			const isApprovedCr = [
				CHANGE_REQUEST_STATUSES.WQE_APPROVED,
				CHANGE_REQUEST_STATUSES.OVERRIDE_APPROVED,
			].includes(this.getChangeRequest?.status);

			if (isTaxCr && isTaxCrEnabled) {
				this.deployAction.disabled = !(isTaxUser || isDeployUser);
			} else if (isTaxExemptionCr && isTaxExemptionCrEnabled) {
				this.deployAction.disabled = !(isTaxExemptionUser || isDeployUser);
			} else if (isDeployRole && this.isProductionEnabled) {
				this.deployAction.disabled =
					isApprovedCr && this.getPocAccounts(this.getChangeRequest)
						? !this.isProductionEnabled
						: true;
			}
		},
		hasRejectAccess() {
			const isDeployRole = this.getUser?.roleIds?.some((role) =>
				[
					ROLE_ID_LIST.PCW_WHSL_OPERATIONS,
					ROLE_ID_LIST.PCW_WHSL_OPERATIONS_DEPLOY,
					ROLE_ID_LIST.PCW_WRITE_EDIT,
					ROLE_ID_LIST.PCW_DEPLOY_ACCESS,
					ROLE_ID_LIST.PCW_SUPER_USER,
				].includes(role)
			);
			const isRejectedCr = [
				CHANGE_REQUEST_STATUSES.WQE_APPROVED,
				CHANGE_REQUEST_STATUSES.WQE_REJECTED,
				CHANGE_REQUEST_STATUSES.WQE_TESTING,
			].includes(this.getChangeRequest?.status);

			if (isDeployRole) {
				this.rejectAction.disabled = !isRejectedCr;
			}
		},
		getPocAccounts(entity) {
			return (
				(this.getSystemInfo?.hasOwnProperty('pocAccounts') &&
					!this.getSystemInfo?.pocAccounts?.length) ||
				(!!this.getSystemInfo?.pocAccounts?.length &&
					this.getSystemInfo?.pocAccounts?.includes(entity?.newPartnerName))
			);
		},
		async addNotes() {
			const payload = { notes: this.newNotes };
			await RepositoryFactory.get('repoChangeRequest')
				.updateNotes(this.getChangeRequest?.id, payload)
				.then(async () => {
					await this.$emit('updateChangeSet');
					EventBus.$emit('global-success', this.$t('app.label.tmo.NOTES_SAVED'));
				})
				.finally(() => {
					this.closeNotes();
				});
		},
		closeNotes() {
			this.noteDialog = false;
			this.newNotes = '';
		},
		updateFieldText(fieldName, allOverrideFields, entity = null) {
			if (
				this.getChangeRequest?.status === CHANGE_REQUEST_STATUSES.DEPLOYED &&
				entity?.mrcGLAllocation?.glAccountException
			) {
				delete this.hideConfig?.overrideMrcGlAccountDescription;
				delete this.hideConfig?.overrideMrcOverageGlAccount;
				delete this.hideConfig?.overrideMrcGLAccount;
				delete this.hideConfig?.overrideMrcOverageGlAccountDescription;
			}
			const fieldList = cloneDeep(ConfigurationFactory.get(fieldName, 'ui'));
			const overrideFieldList = allOverrideFields?.map((field) => {
				return field?.toLocaleLowerCase();
			});

			let overridePayloadData = cloneDeep(
				this.getChangeSetPayloadsByAction(WIZARD_ACTIONS.UPSERT_OVERRIDE_TAX)?.[0]
			);
			const overridePayload = overridePayloadData?.fields;
			const existingFields = overridePayload?.flatMap((item) =>
				item.tab === 'mrcGLAllocation' &&
				![
					'glAccountException',
					'mrcGlAccount',
					'mrcGlAccountDescription',
					'mrcOverageGlAccount',
					'mrcOverageGlAccountDescription',
				].includes(item.fieldName)
					? (item.tab + item.fieldName)?.toLocaleLowerCase()
					: item?.fieldName?.toLocaleLowerCase()
			);
			let overrideFields = overridePayload?.flatMap((item) =>
				item.fieldNameOveride?.toLocaleLowerCase()
			);

			if (
				OVERRIDE_FIELD_LIST.OVERRIDE_GL_ACCOUNT_FIELDS.some((field) =>
					overrideFields?.includes(field)
				)
			) {
				OVERRIDE_FIELD_LIST.OVERRIDE_GL_ACCOUNT_FIELDS.map((field) => {
					if (!overrideFields?.includes(field)) overrideFields.push(field);
				});
			}

			if (
				OVERRIDE_FIELD_LIST.OVERRIDE_MRC_FIELDS.some((field) => overrideFields?.includes(field))
			) {
				OVERRIDE_FIELD_LIST.OVERRIDE_MRC_FIELDS.map((field) => {
					if (!overrideFields?.includes(field)) overrideFields.push(field);
				});
			}

			overrideFields?.map((item) => {
				if (item === 'overrideCategory') overrideFields.push('overridePricePlanCategory');
				if (item === 'overrideCodeTaxCategory') overrideFields.push('overrideTaxCategory');
				if (item === 'overrideBillingProductFamily') overrideFields.push('overrideMrcGLAllocation');
			});
			existingFields?.map((item) => {
				if (item === 'pricePlanCategory') existingFields.push('category');
				if (item === 'taxCategory') existingFields.push('codeTaxCategory');
				if (item === 'billingProductFamily') existingFields.push('mrcGLAllocation');
			});
			const taxFieldList = OVERRIDE_FIELD_LIST.TAX_FIELDS?.map((field) => {
				return field?.toLocaleLowerCase();
			});
			const accountingFieldList = [...OVERRIDE_FIELD_LIST.ACCOUNTING_FIELDS]?.map((field) => {
				return field?.toLocaleLowerCase();
			});
			this.isTaxApproved =
				this.changeRequest?.approvedByRef?.some(
					(item) => item.name === APPROVAL_NAMES.TAX_APPROVER
				) ||
				(overridePayloadData?.isTaxOverridden && this.isTaxApprover);

			const isTaxPending =
				overridePayloadData?.isTaxOverridden && this.isTaxApprover
					? false
					: this.changeRequest?.pendingApproveFrom?.some(
							(item) => item.name === APPROVAL_NAMES.TAX_APPROVER
					  );

			this.isAccountingApproved =
				this.changeRequest?.approvedByRef?.some(
					(item) => item.name === APPROVAL_NAMES.ACCOUNTING_APPROVER
				) ||
				(overridePayloadData?.isAccountingOverridden && this.isAccountingApprover);

			const isAccountingPending =
				overridePayloadData?.isAccountingOverridden && this.isAccountingApprover
					? false
					: this.changeRequest?.pendingApproveFrom?.some(
							(item) => item.name === APPROVAL_NAMES.ACCOUNTING_APPROVER
					  );

			fieldList?.formRows?.map((row) => {
				row?.formRowCols?.map((col) => {
					col?.formFields?.map((field) => {
						if (field?.value === 'mrcGLAllocation.glAccountException' && entity?.tariffId) {
							field.hideIf = true;
						}
						let newValue = field.value?.toLocaleLowerCase();
						if (field?.value?.includes('.'))
							newValue = ['mrc', 'data', 'voice', 'sms'].includes(field?.value?.split('.')[1])
								? field.value.split('.').join('')?.toLocaleLowerCase()
								: [
										'glAccountException',
										'mrcGlAccount',
										'mrcGlAccountDescription',
										'mrcOverageGlAccount',
										'mrcOverageGlAccountDescription',
								  ].includes(field?.value?.split('.')[1])
								? field.value.split('.')?.[1]?.toLocaleLowerCase()
								: field.value.split('.')?.[0]?.toLocaleLowerCase();
						let skipOverrideValue = newValue?.replace('override', '')?.toLocaleLowerCase();
						if (
							(this.isOverride && taxFieldList?.includes(skipOverrideValue)) ||
							(this.isOverrideAccounting && accountingFieldList?.includes(skipOverrideValue))
						) {
							if (
								newValue?.includes('override') &&
								overrideFieldList?.includes(skipOverrideValue)
							) {
								field.text = `${field.text} (Override)`;
								field.hideIf = false;
							}
						} else if (
							(existingFields?.includes(newValue) &&
								taxFieldList?.includes(skipOverrideValue) &&
								this.isTaxApproved) ||
							(overrideFields?.includes(newValue) &&
								taxFieldList?.includes(skipOverrideValue) &&
								isTaxPending) ||
							(existingFields?.includes(newValue) &&
								accountingFieldList?.includes(skipOverrideValue) &&
								this.isAccountingApproved) ||
							(overrideFields?.includes(newValue) &&
								accountingFieldList?.includes(skipOverrideValue) &&
								isAccountingPending)
						) {
							field.text = `${field.text} (Override)`;
							field.hideIf = false;
						} else if (
							(overrideFields?.includes(newValue) &&
								taxFieldList?.includes(skipOverrideValue) &&
								this.isTaxApproved) ||
							(overrideFields?.includes(newValue) &&
								accountingFieldList?.includes(skipOverrideValue) &&
								this.isAccountingApproved)
						) {
							field.text = `${field.text} (Draft)`;
							field.className = 'draft-value';
							field.hideIf = false;
						}
					});
				});
			});
			return fieldList;
		},
		async revertOverride(isRevert = false) {
			if (isRevert) {
				const isTax = this.getUser?.roleNames?.includes(APPROVAL_NAMES.TAX_APPROVER);
				const values = this.overrideValues.filter((el) =>
					isTax ? !el.isAccounting : el.isAccounting
				);
				await this.setValuesFromOverride(values);
				await this.$emit('updateChangeSet', false);
			}
		},
		async discardOverride() {
			const action = this.getChangeRequest.changeSet.find(
				(item) => item.action === WIZARD_ACTIONS.UPSERT_OVERRIDE_TAX
			);
			if (action) {
				const changeRequest = cloneDeep(this.getChangeRequest);
				changeRequest.changeSet = changeRequest.changeSet.filter(
					(item) => item.action !== WIZARD_ACTIONS.UPSERT_OVERRIDE_TAX
				);
				await this.$store.dispatch('changeRequest/postChangeRequest', {
					id: this.getChangeRequest.id,
					entity: changeRequest,
				});
			}
		},
	},
};
</script>

<style lang="scss">
.custom-node {
	& .v-treeview-node__root {
		display: flex;
		align-items: center;
		min-height: 30px;
		padding-left: 8px;
		padding-right: 8px;
		position: relative;
	}
}
.change-request-expansion-view-mpg {
	margin-left: 85px;
}
.mpg-commitments {
	& .subItems .v-data-table table tbody tr td:nth-child(3) {
		padding-left: 27px;
	}

	& .subItems .v-data-table table tbody tr td:nth-child(2) {
		padding-left: 37px;
	}

	& .black--text th:last-child {
		padding-left: 12px !important;
	}
}

.change-request-expansion-view {
	& .v-treeview-node__content {
		flex-basis: unset;
		flex-grow: unset;
		width: fit-content;

		& .v-treeview-node__label {
			font-weight: 400;
			font-size: 13px;
			line-height: 20px;
			color: #000000;
		}
	}

	& .v-treeview-node__append {
		& .col {
			flex-basis: unset;
			flex-grow: unset;
		}

		& .v-data-table {
			margin-top: 24px;
		}
	}

	&__header {
		font-weight: 600;
		font-size: 15px;
		line-height: 22px;

		&-error {
			background: #ff5260;
			border-radius: 3px;
			padding: 0 5px;
			color: #ffffff;
			font-size: 12px;
			line-height: 16px;
			width: 23px;
			text-align: center;
			flex: none !important;
		}

		&-hyperlink {
			font-size: 12px;
			font-weight: normal;
			display: flex;
			justify-content: flex-end;
		}
	}

	&__custom {
		width: 400px;
	}

	&__reports {
		& .v-subheader {
			padding: 0 !important;
		}

		& .v-list-item {
			padding: 0 !important;
			min-height: 20px !important;
			margin: 7px 0 !important;
		}

		& .v-list-item__content {
			padding: 0 !important;
		}

		& .v-list-item__icon {
			margin: 0 15px 0 0 !important;

			& .v-icon {
				font-size: 17px !important;
			}
		}
	}

	.international-roaming-parameters {
		&-download {
			cursor: pointer;
			color: #0068ff;

			.v-icon {
				color: #0068ff;
			}
		}
	}

	.table-business-cell-characteristicValues {
		max-width: 300px;
	}
	.override-field {
		max-width: 600px;
	}

	.text-deleted {
		text-decoration: line-through;
	}
	.text-truncate {
		white-space: break-spaces !important;
	}
	.irgDefaultLabel {
		color: #546e7a;
		font-size: 0.875rem;
	}
	.irgDefaultValue {
		font-size: 14px;
		padding-left: 15px;
	}
	.text-override {
		color: #546e7a;
	}
}
.modal-overlay {
	position: fixed;
	top: 0;
	left: 0;
	width: 100%;
	height: 100%;
	background: rgba(0, 0, 0, 0.5);
	display: flex;
	justify-content: center;
	align-items: center;
}

.modal-content {
	background: white;
	padding: 20px;
	border-radius: 5px;
	text-align: center;
}
.button-approvals {
	background: white;
	color: #0068ff !important;
	border: 1px solid #0068ff;
}
.button-approvals:disabled {
	background: white;
	color: #0068ff !important;
	opacity: 1;
}
[name='cancel-action-button'] {
	order: 2;
	margin-left: 8px;
}
.v-card__title,
.v-card__text {
	padding-right: 4px !important;
	padding-left: 4px !important;
	margin-left: 8px !important;
}
#overrideSection {
	background: #ffffff;
	border: 1px solid #ffffff;
	border-radius: 0px 0px 5px 5px;
	box-shadow: 0px 3px 5px lightgray;
	z-index: 1;
	margin-top: -7px !important;
	position: relative;
}
.overrideModeHeader > div:nth-child(1) > div > button {
	background: #626d82;
	color: #ffffff;
	border-radius: 5px 5px 0px 0px;
}
.override-text {
	//font-weight: 600;
}
.goto > .v-banner__wrapper > .v-banner__content > .v-banner__text {
	display: flex;
}
.goto-link {
	margin-left: auto;
}
.draft-value {
	color: #546e7a;
}
.mt-n-4 {
	margin-top: -4px !important;
}
</style>
