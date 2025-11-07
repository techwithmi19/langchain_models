<template>
	<div>
		<div v-for="(item, i) in tiers" :key="item.id">
			<div class="d-flex py-10">
				<entity-list-field
					v-if="
						otcFee
							? otcFee?.configuration?.otcTierLevel !== 'Partner'
							: editOtc?.configuration?.otcTierLevel !== 'Partner'
					"
					:value="tiers[i].otcTierLevelAttribute"
					style="flex: 0 0 33.3%"
					:items="tierLevelAttributeList(i)"
					item-text="text"
					label="OTC Tier (Level) Attribute"
					@input="updateOTCValue($event, i)"
					return-object
					:error="getOtcTier(i)"
					:errorMessages="getOtcTier(i) ? ['OTC Tier (Level) Attribute is required.'] : []"
				/>
				<entity-secure-button
					v-if="otcFee?.configuration?.otcTierLevel !== 'Partner' && tiers.length !== 1"
					hide-tooltip
					content-class="delete-button"
					:tab-restriction="TAB_RESTRICTION_OTC_TIERS"
					class="mx-1"
					action="delete"
					:icon-size="'25'"
					:icon="globalIcons.actions.delete"
					@click="deleteTier(item)"
				/>
			</div>
			<entity-table-form
				ref="entityTableForm"
				entity-headers-name="headersOTCTierPrice"
				:tab-restriction="TAB_RESTRICTION_OTC_TIERS"
				:entities="item?.tiersOTC || []"
				:button-label="$t('app.buttonNames.tmo.ADD_TIER')"
				:custom-validation="tiersValidation"
				custom-row-added
				:hide-delete-btn="hideDeleteBtn"
				:indexArrayform="i.toString()"
				@cellValueChange="handleCellValueChange($event, i)"
			/>

			<entity-secure-button
				v-if="
					getConfigurationOTC?.configuration?.otcTierLevel !== 'Partner' &&
					tiers.length - 1 === i &&
					item.otcTierLevelAttribute !== ''
				"
				:permission-key="OTC_CREATE_TIER"
				:tab-restriction="TAB_RESTRICTION_OTC_TIERS"
				style="flex: 0 0 33.3%"
				:label="$t('app.buttonNames.tmo.NEW_OTC_FEE')"
				icon-embedded="mdi-plus"
				color="primary"
				@click="newTier"
			/>
		</div>
	</div>
</template>

<script>
import { mapGetters } from 'vuex';
import { EventBus } from '@/plugins/event-bus';
import EntitySecureButton from '@/components/commons/security/access-control/EntitySecureButton';
import EntityTableForm from '@/components/commons/entity-table-form/EntityTableForm';
import { WIZARD_ACTIONS } from '@/utils/mixins/enums/tmo/wizard-actions';
import { cloneDeep, isEmpty, omit } from 'lodash-es';
import {
	PERMISSION_KEYS_ENUM,
	TAB_RESTRICTION_KEYS,
} from '@/utils/mixins/enums/permissions/permissionKeysEnum';
import { generateUniqueId } from '@/components/tmo/change-requests/PromiseIdsPoll';
import { RepositoryFactory } from '@/utils/repository/RepositoryFactory';
import EntityListField from '@/components/commons/EntityListField';
export default {
	name: 'TiersOTCCreateMode',
	components: { EntityTableForm, EntitySecureButton, EntityListField },
	props: {
		selectedDatetime: {
			type: Date,
		},
		step: {
			type: Number,
		},
		editOtc: {
			type: Object,
		},
		otcFee: {
			type: Object,
		},
		partner: {
			type: Object,
		},
	},
	data() {
		return {
			tiers: [{ id: '', otcTierLevelAttribute: '', tiersOTC: [] }],
			validEdit: true,
			tierPricing: [],
			pricesUnmodified: [],
			OTC_CREATE_TIER: PERMISSION_KEYS_ENUM.OTC_FEE_ADD_TIER,
			TAB_RESTRICTION_OTC_TIERS: TAB_RESTRICTION_KEYS.OTC_FEE_TIERS,
			getNonEditedBrands: [],
			hideDeleteBtn: (entity, index, i) => {
				const tableEntities = this.$refs?.entityTableForm[parseInt(i)]?.tableEntities;
				if (index == 0) return tableEntities?.length != 1;
				return tableEntities?.length - 1 !== index;
			},
			tiersValidation: (cell, entity, index, indexForm) => {
				const tableEntities = this.$refs?.entityTableForm[parseInt(indexForm)]?.tableEntities;

				if (index !== tableEntities?.length - 1 && cell?.id === 'to' && entity?.to === null) {
					return [this.$t('validations.messages.endRangeRequired')];
				}

				if (!tableEntities || index === 0) {
					return [];
				}

				if (
					cell.id === 'amount' &&
					entity.amount &&
					parseFloat(tableEntities[index - 1]?.amount) <= parseFloat(entity.amount)
				) {
					return [this.$t('validations.messages.amountErrorMessage')];
				}

				if (cell.id === 'to' && isNaN(entity?.to) && tableEntities.length - 1 === index) {
					return [];
				}
				if (cell.id === 'to' && isNaN(entity?.to)) {
					return [this.$t('validations.messages.toErrorMessage')];
				}

				if (
					cell.id === 'to' &&
					entity.to &&
					parseFloat(tableEntities[index - 1]?.to) >= parseFloat(entity.to)
				) {
					return [this.$t('validations.messages.toErrorMessage')];
				}

				return [];
			},
		};
	},
	watch: {
		step: {
			handler(newValue, prevValue) {
				if (newValue === 2 && !isEmpty(this.editOtc?.tiers) && this.validEdit) {
					this.validEdit = false;
					this.tiers = this.editOtc?.tiers?.map((item, i) => {
						return {
							id: i,
							tiersOTC: item.tiers,
							otcTierLevelAttribute: {
								value: item.otcTierLevelAttribute?.id,
								text: item.otcTierLevelAttribute?.name,
							},
						};
					});
				}
				if (prevValue === 2 && this.tiers.length) {
					let formatedItems = this.tiers.map((item, index) => {
						if (item.otcTierLevelAttribute.value) {
							return {
								tiers: item.tiersOTC,
								otcTierLevelAttribute: this.getOtcTier(index)
									? null
									: {
											id: item.otcTierLevelAttribute.value,
											name: item.otcTierLevelAttribute.text,
									  },
							};
						} else {
							return {
								tiers: item.tiersOTC,
							};
						}
					});
					let payload = { id: this.otcFee?.id || this.editOtc?.id, tiers: formatedItems };
					this.$store.dispatch('changeRequest/updateChangeSetAction', {
						action: WIZARD_ACTIONS.UPSERT_ONE_TIME_FEE,
						payload: payload,
					});
				}
			},
		},
	},
	computed: {
		...mapGetters('offerings', ['getOfferings']),
		...mapGetters('pricing', ['getPricePlanItems']),
		...mapGetters('changeRequest', [
			'getChangeSetPayloadsByAction',
			'getChangeSetByActionAndId',
			'getChangeSetPayloadByAction',
			'getCurrentPartner',
		]),
		getConfigurationOTC() {
			const type = this.getChangeSetByActionAndId(
				this.editOtc?.id,
				WIZARD_ACTIONS.UPSERT_ONE_TIME_FEE
			)?.payload;

			return type || null;
		},
		getTierType() {
			switch (
				this.otcFee?.configuration?.otcTierLevel ||
				this.editOtc?.configuration?.otcTierLevel
			) {
				case 'Brand':
					return (
						[
							...(this.getNonEditedBrands ?? []),
							...(this.getChangeSetPayloadByAction(WIZARD_ACTIONS.UPSERT_PARTNER)?.brand ?? []),
						].map((item) => {
							return { value: item, text: item };
						}) || []
					);
				case 'TLO':
					return (
						[
							...this.getOfferings,
							...this.getChangeSetPayloadsByAction(WIZARD_ACTIONS.UPSERT_TLO),
						].map((el) => ({
							value: el.id,
							text: el.name,
						})) || []
					);
				case 'Price Plan':
					return (
						[
							...this.pricesUnmodified,
							...this.getChangeSetPayloadsByAction(WIZARD_ACTIONS.UPSERT_PRICE_PLAN),
						].map((el) => ({
							value: el.id,
							text: el.name,
						})) || []
					);
			}
			return [];
		},
	},
	methods: {
		hideDeleteButton(index) {},
		updateOTCValue(item, i) {
			this.tiers[i].otcTierLevelAttribute = item || '';
		},
		async newTier() {
			try {
				const id = await generateUniqueId();
				this.tiers.push({ id: id, otcTierLevelAttribute: '', tiersOTC: [] });
			} catch (error) {
				EventBus.$emit('global-error', error);
			}
		},
		deleteTier(item) {
			let newTiers = this.tiers.filter((el) => el.id !== item.id);
			this.tiers = newTiers;
		},
		handleCellValueChange(values, i) {
			values?.map((item, index) => {
				if (values[index + 1]?.from !== undefined) values[index + 1].from = values[index].to;

				// Changes the number to positive if the user inputs a negative number
				if (item.to < 0) {
					item.to = item.from + 1;
				}
				if (item.amount < 0) item.amount = 0;
			});
			this.tiers[i].tiersOTC = values;
		},
		getExistentBrands() {
			this.getNonEditedBrands = this.getCurrentPartner?.brand;
		},
		async getNonEditedPricePlans() {
			const { data: allPricePlans } = await RepositoryFactory.get(
				'repoPricePlanList'
			).getTloPricePlan(this.partner?.id);

			this.pricesUnmodified = allPricePlans;
		},
		getOtcTier(index) {
			const isExistingValue = this.tierLevelAttributeList(index)?.some(
				(item) => item?.value === this.tiers[index]?.otcTierLevelAttribute?.value
			);
			return !isExistingValue || !this.tiers[index]?.otcTierLevelAttribute?.hasOwnProperty('value');
		},
		tierLevelAttributeList(i) {
			return this.getTierType?.filter((el) =>
				el?.value == this.tiers[i]?.otcTierLevelAttribute?.value
					? true
					: !this.tiers?.find((item) => item.otcTierLevelAttribute?.value === el?.value)
			);
		},
	},
	async mounted() {
		try {
			const id = await generateUniqueId();
			this.tiers = [{ id: id, otcTierLevelAttribute: '', tiersOTC: [] }];

			if (this.partner) {
				this.getExistentBrands();
				this.getNonEditedPricePlans();
			}
		} catch (error) {
			EventBus.$emit('global-error', error);
		}
	},
};
</script>

<style scoped></style>
