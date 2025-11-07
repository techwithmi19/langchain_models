<template>
	<div class="tmo-change-request-form">
		<tmo-progress-linear :loading="stepLoading"></tmo-progress-linear>

		<p class="tmo-change-request-form tmo-typography-15px-medium">
			{{ $t('app.label.tmo.DETAILS') }}
		</p>
		<entity-form
			ref="formChangeRequest"
			details-fields-name="formChangeRequestList"
			:action-override="actionOverride"
			:input-entity="changeRequestForm"
			:tab-restriction="TAB_RESTRICTION_CHANGE_REQUEST"
			:dynamic-disabled-config="dynamicDisabledConfig"
			disable-actions
			@entity-updated-delta="handleEntityDelta"
			@entity-updated="handleEntityUpdated"
		>
			<template v-slot:customIdLabel="{ formField, entity }">
				<div class="mt-2 mb-2">
					<span class="tmo-change-request-form__text tmo-typography-12px-regular mr-6">{{
						formField.text
					}}</span>
					<span class="tmo-change-request-form tmo-typography-13px-regular">{{
						entity[formField.value]
					}}</span>
				</div>
			</template>
			<template
				v-slot:custom.crCategory="{
					label,
					readonly,
					errors,
					dense,
					outlined,
					filled,
					rounded,
					backgroundColor,
					setter,
					fieldBlur,
					simpleGetter,
					formField,
				}"
			>
				<entity-list-field
					:value="simpleGetter('crCategory')"
					:items="disableCategoryField ? categoryDataList : crCategoryValues"
					:label="label"
					:disabled="disableCategoryField"
					:readonly="readonly"
					:error-messages="errors"
					:dense="dense"
					:outlined="outlined"
					:filled="filled"
					:rounded="rounded"
					:background-color="backgroundColor"
					hide-refresh
					@input="setter(formField, $event)"
					@blur="fieldBlur(formField)"
				/>
			</template>
		</entity-form>
	</div>
</template>

<script>
import EntityForm from '@/components/commons/EntityForm';
import { cloneDeep, isEmpty, omit } from 'lodash-es';
import { mapGetters } from 'vuex';
import { USER_ROLES } from '@/utils/mixins/enums/permissions/userRoles';
import EntityListField from '@/components/commons/EntityListField';
import TmoProgressLinear from '@/components/commons/tmo/TmoProgressLinear.vue';
import { TAB_RESTRICTION_KEYS } from '@/utils/mixins/enums/permissions/permissionKeysEnum';
import { WIZARD_ACTIONS } from '@/utils/mixins/enums/tmo/wizard-actions';
import { ROLE_LIST } from '@/utils/mixins/enums/tmo/common-constants';

export default {
	name: 'ChangeRequestFormComponent',
	components: { TmoProgressLinear, EntityForm, EntityListField },
	props: {
		changeRequest: {
			type: Object,
		},
		partner: {
			type: Object,
		},
		step: {
			type: Number,
		},
	},
	data() {
		return {
			entity: null,
			payload: null,
			changeRequestForm: null,
			imsiRealTimeValue: '9170118119813668200',
			notifyUrlRealTimeValue: '9170118110113668300',
			TAB_RESTRICTION_CHANGE_REQUEST: TAB_RESTRICTION_KEYS.CHANGE_RESQUEST,
			categoryDataList: [],
		};
	},
	computed: {
		...mapGetters('changeRequest', [
			'getSaveDraft',
			'getCurrentStep',
			'getChangeRequestLoading',
			'getUpdateChangeRequestLoading',
			'getChangeRequest',
			'getChangeSetPayloadByAction',
		]),
		...mapGetters('applicationState', ['getUser']),
		...mapGetters('dictionary', ['getDictionaryListValues']),
		...mapGetters('permission', ['getMainUserRole', 'isEditLocked']),
		...mapGetters('config', ['getSystemInfo']),

		getChangeRequestForm() {
			if (this.changeRequest === null || this.changeRequest === undefined) {
				return cloneDeep({});
			}

			let {
				id,
				changeRequestId,
				name,
				plannedLaunchDate,
				description,
				notes,
				crCategory,
				newPartnerName,
			} = this.changeRequest;
			const partnerName = this.partner?.name ?? newPartnerName;

			if (!id) {
				changeRequestId = 'Contract/Amendment #';
				plannedLaunchDate = this.$moment().add(14, 'days').toDate();

				if (this.getMainUserRole?.id === USER_ROLES.WHSL_OPS) {
					name = partnerName + ' - Create/Update';
					notes = ['MPG', 'BRPS'];
				}
			}

			return cloneDeep({
				id,
				changeRequestId: changeRequestId ?? null,
				name: name ?? null,
				partnerName: partnerName ?? null,
				plannedLaunchDate: plannedLaunchDate ?? null,
				description: description ?? null,
				notes: notes ?? null,
				crCategory: crCategory ?? null,
			});
		},
		isModifyPartner() {
			return !isEmpty(this.partner?.id);
		},
		dynamicDisabledConfig() {
			return {
				partnerName: () => !this.isModifyPartner,
			};
		},
		crCategoryValues() {
			const categoryList = cloneDeep(this.categoryDataList);
			const categoryValues = categoryList.filter(
				(item) => item.dictionaryValue !== '9172777289813595700'
			);
			const roleNames = this.getUser?.roleNames;
			if (
				roleNames?.includes('PCW IMSI Real-Time') &&
				roleNames?.includes('Notify URL Real-Time')
			) {
				return categoryValues;
			}
			if (
				roleNames?.includes('PCW IMSI Real-Time') ||
				this.getChangeRequest?.crCategory === this.imsiRealTimeValue
			) {
				return categoryValues?.filter((el) => el.dictionaryValue === this.imsiRealTimeValue) ?? [];
			}

			if (
				roleNames?.includes('Notify URL Real-Time') ||
				this.getChangeRequest?.crCategory === this.notifyUrlRealTimeValue
			) {
				return (
					categoryValues?.filter((el) => el.dictionaryValue === this.notifyUrlRealTimeValue) ?? []
				);
			}

			const isRealtimeTaxExemption = this.getSystemInfo?.toggleInfo?.toggleConfig.find(
				(el) => el.key === 'wizard.realtime.tax.exemptions.enabled'
			)?.value;
			if (roleNames?.includes(ROLE_LIST.PCW_TAX_EXEMPTION) && isRealtimeTaxExemption) {
				return categoryList.filter((item) => item.dictionaryValue === '9172777289813595700');
			}

			return [];
		},
		computedEntity() {
			return this.actionOverride === 'create' ? this.entity : this.payload;
		},
		disableCategoryField() {
			return !this.crCategoryValues?.length || !isEmpty(omit(this.getChangeRequest, ['changeSet']));
		},
		actionOverride() {
			return isEmpty(this.changeRequestForm) ? 'create' : 'edit';
		},
		stepLoading() {
			const loading = this.getChangeRequestLoading || this.getUpdateChangeRequestLoading;

			return this.getCurrentStep === 1 && loading;
		},
	},
	watch: {
		changeRequestForm: {
			handler() {
				this.validateForm();
			},
		},
		step: {
			handler(nextStep, prevStep) {
				if (prevStep === 1 || nextStep === 1) {
					this.$refs.formChangeRequest.$refs.observer?.validate()?.then((_) => {
						this.$refs.formChangeRequest.$refs.observer?.validate()?.then(async (valid) => {
							this.$emit('validateEntityForm', valid);

							this.payload = { ...this.changeRequestForm, ...this.payload };

							if (!isEmpty(this.computedEntity)) {
								const entity = {
									...this.changeRequest,
									...this.computedEntity,
								};

								if (!this.changeRequest.associatedPartner && this.partner) {
									entity.associatedPartner = {
										id: this.partner.id,
									};
									entity.newPartnerName = this.partner.name;
								}
								if (
									!this.isEditLocked &&
									(JSON.stringify(this.changeRequestForm) != JSON.stringify(this.computedEntity) ||
										!this.getChangeRequest.id)
								) {
									if (entity.crCategory === this.imsiRealTimeValue) {
										entity.changeSet = [];
									}
									entity.newPartnerName = entity.partnerName;
									this.updateChangeSet(entity);
								}
							}
						});
					});
				}
			},
		},
		getSaveDraft(isSaveDraftAction) {
			if (isSaveDraftAction && this.getCurrentStep === 1) {
				if (isEmpty(this.computedEntity) || !this.changeRequest.id) {
					return;
				}
				this.$store
					.dispatch('changeRequest/updateChangeRequest', {
						...this.computedEntity,
						newPartnerName: this.computedEntity?.partnerName,
						id: this.changeRequest.id,
					})
					.then((_) => {
						this.$refs.formChangeRequest.handleResetEntityDelta();
						this.payload = null;
					});
			}
		},
		getMainUserRole(isUserRoleAction) {
			if (isUserRoleAction && this.getCurrentStep === 1) {
				this.changeRequestForm = cloneDeep(this.getChangeRequestForm);
			}
		},
		partner(partnerData) {
			if (partnerData && this.getCurrentStep === 1) {
				this.changeRequestForm = cloneDeep(this.getChangeRequestForm);
			}
		},
		changeRequest(changeRequestData) {
			if (changeRequestData && this.getCurrentStep === 1) {
				this.changeRequestForm = cloneDeep(this.getChangeRequestForm);
			}
		},
	},
	mounted() {
		this.categoryDataList = this.getDictionaryListValues('ChangeRequestCrCategory');
		this.changeRequestForm = cloneDeep(this.getChangeRequestForm);
		if (!this.changeRequest.id) {
			this.validateForm();
		}
	},
	methods: {
		validateForm() {
			this.$refs.formChangeRequest.$refs.observer?.validate()?.then((_) => {
				this.$refs.formChangeRequest.$refs.observer?.validate()?.then((valid) => {
					this.$emit('validateEntityForm', valid);
				});
			});
		},
		handleEntityDelta({ entityDelta, formFieldValue }) {
			if (
				entityDelta !== undefined &&
				this.changeRequestForm !== null &&
				entityDelta[formFieldValue] !== this.changeRequestForm[formFieldValue]
			) {
				if (
					formFieldValue === 'crCategory' &&
					entityDelta['crCategory'] === this.imsiRealTimeValue &&
					!entityDelta['notes']?.some((el) => el === 'IMSI')
				) {
					const notes = entityDelta['notes']?.length ? [...entityDelta['notes'], 'IMSI'] : ['IMSI'];
					entityDelta['notes'] = notes;

					this.$refs.formChangeRequest.simpleSetter('notes', notes);
				}
				if (
					formFieldValue === 'crCategory' &&
					entityDelta['crCategory'] === this.notifyUrlRealTimeValue &&
					!entityDelta['notes']?.some((el) => el === 'NOTIFY')
				) {
					const notes = entityDelta['notes']?.length
						? [...entityDelta['notes'], 'NOTIFY']
						: ['NOTIFY'];
					entityDelta['notes'] = notes;

					this.$refs.formChangeRequest.simpleSetter('notes', notes);
				}
				this.payload = cloneDeep(entityDelta);
			}

			this.validateForm();
		},
		async updateChangeSet(entity) {
			const partner = this.getChangeSetPayloadByAction(WIZARD_ACTIONS.UPSERT_PARTNER);
			if (!isEmpty(partner) && partner.name !== entity?.newPartnerName) {
				entity?.changeSet?.map((item) => {
					if (item.action === WIZARD_ACTIONS.UPSERT_PARTNER && item?.payload) {
						item.payload.name = entity.newPartnerName;
					}
				});
			}
			await this.$store
				.dispatch('changeRequest/postChangeRequest', {
					entity,
					id: this.changeRequest.id,
				})
				.then((_) => {
					this.$refs.formChangeRequest.handleResetEntityDelta();
					this.payload = null;
				});
		},
		handleEntityUpdated(entity) {
			this.entity = cloneDeep(entity);
		},
	},
};
</script>

<style scoped lang="scss">
.tmo-change-request-form {
	&__text {
		color: #626d82;
	}
}
</style>
