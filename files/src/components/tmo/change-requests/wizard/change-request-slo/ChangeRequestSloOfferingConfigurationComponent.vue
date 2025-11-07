<template>
	<div class="change-request-slo-offering-configuration-component">
		<entity-form
			ref="changeRequestSLOConfig"
			details-fields-name="formChangeRequestSloConfiguration"
			:action-override="actionOverride"
			:input-entity="sloOffering"
			:dynamic-disabled-config="formDisableConfig"
			:tab-restriction="TAB_RESTRICTION_SLO_OFFERINGS_SLO_CONFIGURATION"
			:dynamic-hide-config="dynamicHideConfig"
			disable-actions
			@entity-updated-delta="handleEntityDelta"
			@entity-updated="handleEntityUpdated"
		>
			<template
				v-slot:custom.status="{
					label,
					disabled,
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
				<entity-reference-field-autocomplete
					:value="simpleGetter(formField.value)"
					:items="statusValues"
					:label="label"
					:disabled="disabled"
					:readonly="readonly"
					:error-messages="errors"
					:dense="dense"
					:outlined="outlined"
					:filled="filled"
					:rounded="rounded"
					:background-color="backgroundColor"
					:clearable="false"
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
import EntityReferenceFieldAutocomplete from '@/components/commons/EntityReferenceFieldAutocomplete.vue';
import { generateUniqueId } from '@/components/tmo/change-requests/PromiseIdsPoll';
import { RepositoryFactory } from '@/utils/repository/RepositoryFactory';
import { WIZARD_ACTIONS } from '@/utils/mixins/enums/tmo/wizard-actions';
import { cloneDeep, isEmpty } from 'lodash-es';
import { mapGetters } from 'vuex';
import { EventBus } from '@/plugins/event-bus';
import { SLO_OFFERING_STATUS } from '@/utils/mixins/enums/tmo/offering';
import { TAB_RESTRICTION_KEYS } from '@/utils/mixins/enums/permissions/permissionKeysEnum';

export default {
	name: 'ChangeRequestSloOfferingConfigurationComponent',
	components: { EntityForm, EntityReferenceFieldAutocomplete },
	props: {
		changeRequestId: {
			type: String,
		},
		sloOffering: {
			type: Object,
		},
		sloOfferingId: {
			type: String,
		},
		step: {
			type: Number,
		},
	},
	data() {
		return {
			entity: null,
			payload: null,
			billableId: '9164316204165528470',
			isBillable: false,
			TAB_RESTRICTION_SLO_OFFERINGS_SLO_CONFIGURATION:
				TAB_RESTRICTION_KEYS.SLO_OFFERINGS_SLO_CONFIGURATION,
			statusValues: [SLO_OFFERING_STATUS.ACTIVE, SLO_OFFERING_STATUS.RELEASED],
		};
	},
	mounted() {
		if (this.actionOverride === 'edit') {
			this.$refs.changeRequestSLOConfig.$refs.observer?.validate();
		}
	},
	computed: {
		...mapGetters('changeRequest', [
			'getChangeSetByActionAndId',
			'getChangeSetPayloadByAction',
			'getChangeSetByActionAndParam',
		]),
		...mapGetters('permission', ['getPartnerRestrictionList']),
		actionOverride() {
			return this.sloOffering ? 'edit' : 'create';
		},
		computedEntity() {
			const payload = this.actionOverride === 'create' ? this.entity : this.payload;

			if (!payload?.templateId) {
				return payload;
			}

			return {
				...payload,
				templateId: payload?.templateId?.id,
				templateName: payload?.templateId?.name,
			};
		},
		dynamicHideConfig() {
			return { templateId: (entity) => !entity.characteristics };
		},
		formDisableConfig() {
			return {
				templateId: (entity) => {
					return isEmpty(entity.templateId);
				},
				name: () => {
					return this.sloOffering ? this.sloOffering.category !== 1 : true;
				},
			};
		},
	},
	watch: {
		sloOffering: {
			handler(value) {
				if (!isEmpty(value?.status)) {
					this.populateStatusValues();
				}
			},
		},
		step: {
			handler(nextStep) {
				if (nextStep === 2) {
					if (this.$refs.changeRequestSLOConfig.entity?.templateId) {
						this.getTemplate();
					} else {
						this.save();
					}
				}
			},
		},
	},
	methods: {
		populateStatusValues() {
			this.statusValues = [];

			if (this.sloOffering?.status === SLO_OFFERING_STATUS.ACTIVE.id) {
				this.statusValues.push(SLO_OFFERING_STATUS.ACTIVE);
				this.statusValues.push(SLO_OFFERING_STATUS.DISCONTINUED);
			}

			if (this.sloOffering?.status === SLO_OFFERING_STATUS.RELEASED.id) {
				this.statusValues.push(SLO_OFFERING_STATUS.RELEASED);
				this.statusValues.push(SLO_OFFERING_STATUS.ACTIVE);
			}

			if (this.sloOffering?.status === SLO_OFFERING_STATUS.DISCONTINUED.id) {
				this.statusValues.push(SLO_OFFERING_STATUS.DISCONTINUED);
				this.statusValues.push(SLO_OFFERING_STATUS.ELIMINATED);
			}

			if (this.sloOffering?.status === SLO_OFFERING_STATUS.ELIMINATED.id) {
				this.statusValues.push(SLO_OFFERING_STATUS.ELIMINATED);
			}

			if (this.statusValues.length === 0) {
				this.statusValues.push(SLO_OFFERING_STATUS.RELEASED);
				this.statusValues.push(SLO_OFFERING_STATUS.ACTIVE);
			}
		},
		handleEntityDelta({ entityDelta, formFieldValue }) {
			if (
				entityDelta !== undefined &&
				this.sloOffering !== null &&
				entityDelta[formFieldValue] !== this.sloOffering[formFieldValue]
			) {
				if (
					this.sloOffering[formFieldValue] === undefined &&
					entityDelta[formFieldValue] === null
				) {
					return;
				}
				this.payload = cloneDeep(entityDelta);
			}
		},
		handleEntityUpdated(entity) {
			this.entity = entity;
		},
		handlePostChangeRequest(entity) {
			this.$store
				.dispatch('changeRequest/postChangeRequest', {
					id: this.changeRequestId,
					entity,
				})
				.then(() => {
					this.$refs.changeRequestSLOConfig.handleResetEntityDelta();
					this.payload = null;
				});
		},
		save() {
			if (
				this.getPartnerRestrictionList?.tabs?.find(
					(x) => x.name === this.TAB_RESTRICTION_SLO_OFFERINGS_SLO_CONFIGURATION
				)?.disable
			)
				return;

			if (
				(this.sloOffering?.id || this.sloOfferingId) &&
				this.getChangeSetByActionAndId(
					this.sloOffering?.id || this.sloOfferingId,
					WIZARD_ACTIONS.UPSERT_EXCLUSIVE_SLO
				)
			) {
				const action = {
					action: WIZARD_ACTIONS.UPSERT_EXCLUSIVE_SLO,
					payload: {
						...this.computedEntity,
						id: this.sloOffering?.id || this.sloOfferingId,
					},
				};
				if (this.computedEntity?.name) {
					const upsertSLOAssociateDelete = this.getChangeSetByActionAndParam(
						WIZARD_ACTIONS.UPSERT_SLO,
						{
							name: 'childProductOfferingId',
							value: this.sloOffering?.id,
						}
					);
					if (upsertSLOAssociateDelete.length) {
						upsertSLOAssociateDelete.map((slo) => {
							this.$store.dispatch('changeRequest/updateChangeSetAction', {
								action: WIZARD_ACTIONS.UPSERT_SLO,
								payload: { ...slo.payload, ...this.computedEntity, slo: this.computedEntity.name },
							});
						});
					}
				}

				this.$store.dispatch('changeRequest/updateChangeSetAction', action);
				return;
			}
			if (this.sloOffering?.id && this.sloOffering.characteristics) {
				let data = {};
				if (!this.computedEntity) {
					data.name = this.sloOffering.name;
				}
				const payloadData = this.computedEntity ? this.computedEntity : data;
				const action = {
					action: WIZARD_ACTIONS.UPSERT_EXCLUSIVE_SLO,
					payload: { ...payloadData, id: this.sloOffering.id },
				};
				this.$store.dispatch('changeRequest/addToChangeSet', action);
				this.$emit('sloId', this.sloOffering.id);
				return;
			}
			generateUniqueId().then((uniqueId) => {
				const action = {
					action: WIZARD_ACTIONS.UPSERT_EXCLUSIVE_SLO,
					payload: { ...this.computedEntity, id: uniqueId, billable: this.isBillable },
				};
				this.$store.dispatch('changeRequest/addToChangeSet', action);
				this.$emit('sloId', uniqueId);
			});
		},
		async getTemplate() {
			//slo template API same as TLO template,
			//but characteristics comes as involvement
			await RepositoryFactory.get('repoTopLevelOfferingTemplate')
				.get(this.$refs.changeRequestSLOConfig.entity?.templateId?.id)
				.then(({ data: template }) => {
					this.isBillable = !!template?.offeringCategory?.find((el) => el.id === this.billableId);
					this.$emit('setSloTemplateCharacteristic', {
						...template,
						characteristics: template.involvements,
					});
				})
				.catch((error) => {
					EventBus.$emit('global-error', error);
				})
				.finally((_) => {
					this.save();
				});
		},
	},
};
</script>
<style scoped></style>
