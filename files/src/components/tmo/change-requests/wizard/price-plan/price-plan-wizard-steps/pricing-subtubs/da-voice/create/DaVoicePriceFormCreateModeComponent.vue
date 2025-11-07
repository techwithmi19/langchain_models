<template>
	<div class="tmo-da-voice-price mt-8">
		<entity-data-table
			:entity-headers-name="headers"
			:entities="entities"
			:item-no-delete="active || disabled"
			:item-no-edit="active || disabled"
			:hideDeletePayloadButton="isModifyPricePlan"
			:edit-permission-key="PRICE_MODIFY"
			:tab-restriction="TAB_RESTRICTION_DA_VOICE"
			:delete-permission-key="PRICE_DELETE"
			hide-refresh-button
			@initEditingOfEntity="handleOpenDialog($event, 'edit')"
			@initRemovalOfEntity="handleInitRemovalOfEntity"
			@delete="onDelete"
		>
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

			<template v-slot:custom.onNetEventClassName="{ entity: { onNetEventClassName } }">
				<template v-if="onNetEventClassName && onNetEventClassName.length">
					<v-chip
						v-for="(event, index) of onNetEventClassName"
						:key="index"
						small
						label
						class="mt-1 mr-1 mb-1"
					>
						{{ event }}</v-chip
					>
				</template>
			</template>
			<template v-slot:custom.offNetEventClassName="{ entity: { offNetEventClassName } }">
				<template v-if="offNetEventClassName && offNetEventClassName.length">
					<v-chip
						v-for="(event, index) of offNetEventClassName"
						:key="index"
						small
						label
						class="mt-1 mr-1 mb-1"
					>
						{{ event }}</v-chip
					>
				</template>
			</template>

			<template v-slot:tableHeader>
				<entity-creation-button
					v-if="entities && entities?.length === 0 && !active && !disabled"
					permission-type="ChangeRequest"
					:permission-key="PRICE_ADD"
					:label="$t('app.buttonNames.tmo.ADD_DA_VOICE_PRICING')"
					:manualDisable="disabledByDataOnly"
					icon-name="mdi-plus"
					text
					@click="handleOpenDialog"
				/>
			</template>
		</entity-data-table>
		<entity-dialog
			v-if="showPopup"
			v-model="showPopup"
			:title="
				actionOverride === 'create'
					? $t('app.buttonNames.tmo.ADD_DA_VOICE_PRICING')
					: $t('app.buttonNames.tmo.MODIFY_DA_VOICE_PRICING')
			"
			@close="showPopup = false"
		>
			<entity-form
				ref="form"
				:details-fields-name="'formDAVoicePricePlan'"
				:action-override="actionOverride"
				:input-entity="entity"
				:dynamic-disabled-config="dynamicDisableConfig"
				@entityCreationDelegate="handleEntityCreationDelegate"
				@entitySavingDelegate="handleEntityCreationDelegate"
				@actionDiscardCreateEditEntity="showPopup = false"
			>
			</entity-form>
		</entity-dialog>
		<entity-delete
			v-if="entityDeleteDialog"
			:entity-delete-dialog="entityDeleteDialog"
			:entity="entityToDelete"
			@disapprove-deletion="handleDisapproveDeletion"
			@entityDeleteDelegate="handleEntityDeleteDelegate"
		/>
	</div>
</template>

<script lang="ts">
import EntityCreationButton from '@/components/commons/EntityCreationButton.vue';
import EntityDialog from '@/components/commons/EntityDialog.vue';
import EntityDelete from '@/components/commons/EntityDelete.vue';
import EntityForm from '@/components/commons/EntityForm.vue';
import EntityDataTable from '@/components/commons/EntityDataTable.vue';
import EntityReferenceFieldAutocomplete from '@/components/commons/EntityReferenceFieldAutocomplete.vue';
import { cloneDeep, isEmpty, isNil, omitBy } from 'lodash-es';
import { daVoiceRatePlan } from '../daVoiceRatePlan.model';
import { Component, Emit, Prop, Vue } from 'vue-property-decorator';
import { namespace } from 'vuex-class';
import { generateUniqueId } from '@/components/tmo/change-requests/PromiseIdsPoll';
import { PRICE_PLAN_TYPE, PRICE_PLAN_FORM_STATE } from '@/utils/mixins/enums/price/pricePlansEnum';
import {
	PERMISSION_KEYS_ENUM,
	TAB_RESTRICTION_KEYS,
} from '@/utils/mixins/enums/permissions/permissionKeysEnum';
import { WIZARD_ACTIONS } from '@/utils/mixins/enums/tmo/wizard-actions';
import { DA_EVENT_CLASSES } from '@/utils/mixins/enums/tmo/standard-rates-constants';

const pricing = namespace('pricing');
const changeRequest = namespace('changeRequest');
const pricePlans = namespace('pricePlans');

@Component({
	components: {
		EntityDataTable,
		EntityCreationButton,
		EntityDialog,
		EntityDelete,
		EntityForm,
		EntityReferenceFieldAutocomplete,
	},
})
export default class DaVoicePriceFormCreateModeComponent extends Vue {
	@Prop({ default: false }) readonly modify!: boolean;
	@Prop() readonly inputEntity: any;
	@Prop() readonly active!: boolean;
	@Prop() readonly disabled!: boolean;
	@Prop({ default: 'headersDAVoicePricePlan' }) readonly headers!: string;

	private DIRECTORY_ASSISTANCE = 'Directory Assistance';
	private refreshProp = 0;

	public entity: daVoiceRatePlan = {};
	public entityToDelete: daVoiceRatePlan = {};
	public showPopup = false;
	public entityDeleteDialog = false;
	public TAB_RESTRICTION_DA_VOICE = TAB_RESTRICTION_KEYS.DA_VOICE;

	public PRICE_MODIFY = PERMISSION_KEYS_ENUM.PRICE_MODIFY;
	public PRICE_DELETE = PERMISSION_KEYS_ENUM.PRICE_DELETE;
	public PRICE_ADD = PERMISSION_KEYS_ENUM.PRICE_ADD;

	@pricing.Getter
	public isModifyPricePlan!: boolean;

	@pricing.Getter
	public getPricePlanId!: string;

	@changeRequest.Getter
	public getChangeSetPayloadByActionAndId!: any;

	@changeRequest.Getter
	public getActionsByName!: any;

	@pricePlans.Getter
	public getIsConfigureDataOnly!: boolean;

	get isNewDataPricePlan() {
		return isEmpty(this.pricePlan[PRICE_PLAN_TYPE.DA_VOICE]) && !this.isModifyPricePlan;
	}

	get disabledByDataOnly() {
		return this.pricePlan?.configureDataOnly || this.getIsConfigureDataOnly;
	}

	get pricePlanData(): any {
		if (this.isNewDataPricePlan) return {};

		const { daVoice } = this.pricePlan;

		const { pricingCategory, pricing } = daVoice;
		return cloneDeep({ pricingCategory, pricing });
	}

	get pricePlan(): any {
		return (
			this.getChangeSetPayloadByActionAndId(
				this.getPricePlanId,
				WIZARD_ACTIONS.UPSERT_PRICE_PLAN
			) ?? cloneDeep({})
		);
	}

	get entities(): Array<daVoiceRatePlan> {
		this.refreshProp;
		if (this.modify) {
			return this.inputEntity?.pricing ?? [];
		}
		return this.pricePlan[PRICE_PLAN_TYPE.DA_VOICE]?.pricing ?? [];
	}

	get actionOverride(): string {
		return isEmpty(this.entity) ? PRICE_PLAN_FORM_STATE.CREATE : PRICE_PLAN_FORM_STATE.EDIT;
	}

	get dynamicDisableConfig() {
		return {
			costRounding: () => !this.entity?.hideDeleteBtn,
		};
	}

	resetEntityDelta() {
		this.entity = cloneDeep({});
	}

	createPricePayload() {
		const entity = this.entity || {};

		if (isEmpty(entity)) return {};

		const result = {
			pricing: this.entities,
			pricingCategory: this.DIRECTORY_ASSISTANCE,
		};

		return cloneDeep({ [PRICE_PLAN_TYPE.DA_VOICE]: result });
	}

	handleOpenDialog(entity, actionOverride = PRICE_PLAN_FORM_STATE.CREATE) {
		this.entity = cloneDeep(entity);
		this.showPopup = true;
	}

	@Emit('createDaModifyPrice')
	async handleEntityCreationDelegate(formEntity: daVoiceRatePlan) {
		const entity = cloneDeep({
			...formEntity,
			offneteventclass: DA_EVENT_CLASSES.OFFNET,
			onneteventclass: DA_EVENT_CLASSES.ONNET,
		});

		if (this.entity?.id) entity.id = this.entity.id;

		if (this.isModifyPricePlan) {
			if (!entity.id) {
				const id = await generateUniqueId();
				this.showPopup = false;
				return this.entity?.rowKey ? { ...entity, rowKey: this.entity.rowKey } : { ...entity, id };
			} else {
				this.showPopup = false;
				return { ...entity, rowKey: this.entity.rowKey };
			}
		}
		await this.savePricingData(entity);
	}

	async savePricingData(entity) {
		if (isEmpty(this.pricePlan)) {
			const id = await generateUniqueId();
			const payload = {
				id: this.getPricePlanId,
				[PRICE_PLAN_TYPE.DA_VOICE]: {
					pricing: [{ ...entity, id }],
					pricingCategory: this.DIRECTORY_ASSISTANCE,
				},
			};
			const action = { action: WIZARD_ACTIONS.UPSERT_PRICE_PLAN, payload };
			this.$store
				.dispatch('changeRequest/addToChangeSet', action)
				.then(() => (this.showPopup = false));
			return;
		}

		const payload = cloneDeep({ ...this.pricePlan }) ?? {};
		if (this.DIRECTORY_ASSISTANCE === payload[PRICE_PLAN_TYPE.DA_VOICE]?.pricingCategory) {
			if (entity.id) {
				await this.updateChangeSet(payload, {
					[PRICE_PLAN_TYPE.DA_VOICE]: {
						pricing: payload[PRICE_PLAN_TYPE.DA_VOICE].pricing.map((el) => {
							if (el.id === entity.id) {
								return {
									...entity,
								};
							}
							return el;
						}),
						pricingCategory: this.DIRECTORY_ASSISTANCE,
					},
				});
				return;
			}

			const id = await generateUniqueId();
			const pricing = payload[PRICE_PLAN_TYPE.DA_VOICE].pricing
				? [...payload[PRICE_PLAN_TYPE.DA_VOICE].pricing, { ...omitBy(entity, isNil), id }]
				: [{ ...omitBy(entity, isNil), id }];
			const updatedEntity = {
				[PRICE_PLAN_TYPE.DA_VOICE]: { pricing, pricingCategory: this.DIRECTORY_ASSISTANCE },
			};

			await this.updateChangeSet(payload, updatedEntity);
			return;
		}

		await this.updatePricingAsNewEntity(entity, payload);
	}

	async updatePricingAsNewEntity(entity, payload) {
		const id = await generateUniqueId();
		const dataPricePlan = {
			[PRICE_PLAN_TYPE.DA_VOICE]: {
				pricingCategory: this.DIRECTORY_ASSISTANCE,
				pricing: [{ ...omitBy(entity, isNil), id }],
			},
		};
		await this.updateChangeSet(payload, dataPricePlan);
	}

	async updateChangeSet(crPayload, entity) {
		const payload = { ...crPayload, ...entity };
		const action = { action: WIZARD_ACTIONS.UPSERT_PRICE_PLAN, payload };
		await this.$store.dispatch('changeRequest/updateChangeSetAction', action);
		this.showPopup = false;
	}

	handleInitRemovalOfEntity(entity) {
		this.entityToDelete = entity;
		this.entityDeleteDialog = true;
	}

	@Emit('deleteDaModifyPrice')
	async handleEntityDeleteDelegate(entity) {
		if (this.isModifyPricePlan) {
			this.showPopup = false;
			this.handleDisapproveDeletion();
			return { ...entity };
		}
		const payload = {
			action: WIZARD_ACTIONS.UPSERT_PRICE_PLAN,
			id: this.getPricePlanId,
			entityId: entity.id,
			pricingType: PRICE_PLAN_TYPE.DA_VOICE,
		};

		await this.$store.dispatch('changeRequest/deleteStandardPricingEntityFromChangeSet', payload);

		this.showPopup = false;
		this.handleDisapproveDeletion();
	}

	handleDisapproveDeletion() {
		this.entityDeleteDialog = false;
		this.entityToDelete = {};
	}

	onDelete() {
		this.refreshProp++;
		this.$store.dispatch('changeRequest/deletePricePlanType', {
			type: PRICE_PLAN_TYPE.DA_VOICE,
			id: this.getPricePlanId,
		});
	}
}
</script>

<style scoped></style>
