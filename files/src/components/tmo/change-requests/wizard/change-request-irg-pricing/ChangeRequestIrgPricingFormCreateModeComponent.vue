<template>
	<div>
		<div class="tmo-typography-15px-medium">{{ this.editIrgPricing.irg }}</div>
		<div>
			<span>Event Type:</span> <span>{{ this.editIrgPricing.eventType }}</span>
		</div>
		<entity-data-table
			entity-headers-name="headersChangeRequestIrgPricingForm"
			hide-search-row
			:item-no-delete="true"
			:item-no-edit="isActiveStatus"
			:edit-permission-key="CONFIGURE_IRG"
			:rollback-permission-key="CONFIGURE_IRG"
			:entities="entityList"
			@initEditingOfEntity="handleOpenDialog($event)"
		/>

		<entity-dialog
			v-if="showPopup"
			v-model="showPopup"
			:title="computedCustomTitle"
			@close="showPopup = false"
		>
			<entity-form
				ref="form"
				details-fields-name="formChangeRequestIntlRoamingPPConfiguration"
				:input-entity="entity"
				:action-override="actionOverride"
				:dynamic-disabled-config="dynamicDisableConfig"
				:reference-query-filters="computedReferenceQueryFilter"
				@entityCreationDelegate="handleEntityCreationDelegate"
				@entitySavingDelegate="handleEntityCreationDelegate"
			/>
		</entity-dialog>
	</div>
</template>

<script lang="ts">
import { namespace } from 'vuex-class';
import { Component, Emit, Prop, Vue } from 'vue-property-decorator';
import { PRICE_PLAN_TYPE, PRICE_PLAN_FORM_STATE } from '@/utils/mixins/enums/price/pricePlansEnum';
import EntityDataTable from '@/components/commons/EntityDataTable.vue';
import { InternationalRoamingTypeModel } from '@/models/InternationalRoamingTypeModel';
import EntityDialog from '@/components/commons/EntityDialog.vue';
import EntityForm from '@/components/commons/EntityForm.vue';
import { cloneDeep, isEmpty, isNil, omitBy } from 'lodash-es';
import { RepositoryFactory } from '@/utils/repository/RepositoryFactory';
import { REFERENCE_QUERY_VALUE } from '@/utils/mixins/enums/tmo/intl-roaming-constants';
import { WIZARD_ACTIONS } from '@/utils/mixins/enums/tmo/wizard-actions';
import { mergeBriefObjectsArrayToObjectsArray } from '@/utils/helpers/transform.helper';
import { PERMISSION_KEYS_ENUM } from '@/utils/mixins/enums/permissions/permissionKeysEnum';

const pricing = namespace('pricing');
const changeRequest = namespace('changeRequest');

@Component({
	components: {
		EntityDataTable,
		EntityForm,
		EntityDialog,
	},
})
export default class ChangeRequestIrgPricingFormCreateModeComponent extends Vue {
	@Prop({ type: Object })
	public readonly editIrgPricing!: any;

	@pricing.Getter
	public getPricePlanSelectedItem!: any;

	@changeRequest.Getter
	public getChangeSetPayloadByActionAndId!: any;

	@changeRequest.Getter
	public getChangeRequest!: any;

	@changeRequest.Getter
	public getCurrentPartner!: any;

	@Prop() readonly modifiedEntityList!: Array<InternationalRoamingTypeModel>;

	@Prop() readonly isActiveStatus!: boolean;

	public entity: InternationalRoamingTypeModel | null | undefined = null;
	public defaultCountries: Array<InternationalRoamingTypeModel> = [];
	public customDefaultCountries: Array<InternationalRoamingTypeModel> = [];
	public showPopup = false;
	public loading = false;
	public dialogTitle = '';
	public CONFIGURE_IRG = PERMISSION_KEYS_ENUM.CONFIGURE_IRG;

	private triggerComputed = 0;

	@Emit('updateIrg')
	public updateIrg(entity: any) {
		return entity;
	}

	get computedCustomTitle(): string {
		return this.entity?.countryName || '';
	}

	get actionOverride(): string {
		return this.entity?.charge ? PRICE_PLAN_FORM_STATE.EDIT : PRICE_PLAN_FORM_STATE.CREATE;
	}

	get entityList(): Array<InternationalRoamingTypeModel> {
		if (this.getCurrentPartner) {
			return [...this.modifiedEntityList];
		} else {
			return mergeBriefObjectsArrayToObjectsArray(
				this.upsertIrgCountries,
				this.customDefaultCountries,
				'countryName'
			);
		}
	}

	get irg(): any {
		this.triggerComputed;
		return (
			this.getChangeSetPayloadByActionAndId(this.editIrgPricing?.id, WIZARD_ACTIONS.UPSERT_IRG) ??
			cloneDeep({})
		);
	}

	get upsertIrgCountries(): Array<InternationalRoamingTypeModel> {
		return !isEmpty(this.irg) ? this.irg?.countries : [];
	}

	get dynamicDisableConfig() {
		return {
			costingRule: () => !this.entity?.hideDeleteBtn,
		};
	}

	get computedReferenceQueryFilter(): { costingRule: string } {
		const intlEventTypeId = REFERENCE_QUERY_VALUE[this.editIrgPricing?.eventType?.split(' ')?.[1]];
		return {
			costingRule: `RATING_TARIFF_ID==${intlEventTypeId}`,
		};
	}

	created() {
		if (!this.getCurrentPartner) {
			this.fetchDefaultCountries();
		}
	}

	public closeDialog(): void {
		this.entity = null;
		this.dialogTitle = '';
		this.showPopup = false;
	}

	async handleEntityCreationDelegate(formEntity: InternationalRoamingTypeModel): Promise<void> {
		this.triggerComputed++;
		const selectedItem = this.getPricePlanSelectedItem(PRICE_PLAN_TYPE.IRG);
		if (selectedItem && selectedItem?.validFrom) formEntity.startDtm = selectedItem?.validFrom;
		const entity = cloneDeep({
			...formEntity,
			countryName: this.entity?.countryName,
		});
		if (this.getCurrentPartner) {
			this.updateIrg(entity);
			this.closeDialog();
			return;
		}
		await this.saveIrgData(entity);
	}

	async saveIrgData(entity: any): Promise<void> {
		if (isEmpty(this.irg)) {
			const payload = {
				id: this.editIrgPricing?.id,
				irgRatingTariff: this.editIrgPricing?.irgRatingTariff,
				countries: [{ ...entity }],
			};
			payload.countries = payload.countries?.filter((x) => x.costingRule);
			const action = { action: WIZARD_ACTIONS.UPSERT_IRG, payload };
			this.$store.dispatch('changeRequest/addToChangeSet', action).then(() => this.closeDialog());
			return;
		}

		const payload = cloneDeep({ ...this.irg }) ?? {};

		if (this.actionOverride === PRICE_PLAN_FORM_STATE.EDIT) {
			await this.updateChangeSet(payload, {
				countries: payload.countries.map((el) => {
					if (el.countryName === entity.countryName) {
						return {
							...entity,
						};
					}
					return el;
				}),
			});
		} else {
			const updatedNewEntity = { ...entity };
			const countries = payload.countries
				? [...payload.countries, { ...omitBy(updatedNewEntity, isNil) }]
				: [{ ...omitBy(updatedNewEntity, isNil) }];
			const updatedEntity = { countries };
			await this.updateChangeSet(payload, updatedEntity);
		}
	}

	postChangeRequest() {
		this.$store.dispatch('changeRequest/postChangeRequest', {
			id: this.getChangeRequest?.id,
			entity: this.getChangeRequest,
		});
	}

	public fetchDefaultCountries(): void {
		this.loading = true;
		RepositoryFactory.get('repoIntlCountriesDefault')
			.getAll()
			.then(({ data: countries }) => {
				this.defaultCountries = countries.map((el) => {
					return {
						countryName: el.name,
						startDtm: null,
						charge: null,
						chargeUOM: null,
						costingRule: null,
					};
				});
				this.defaultCountries.sort((a, b) => {
					if (a.countryName < b.countryName) return -1;
					if (a.countryName > b.countryName) return 1;
					return 0;
				});
				this.customDefaultCountries = this.defaultCountries.filter((country) => {
					return country['countryName'] === 'Canada' || country['countryName'] === 'Mexico';
				});
				this.defaultCountries = this.defaultCountries.filter((country) => {
					return country['countryName'] !== 'Canada' && country['countryName'] !== 'Mexico';
				});
				this.customDefaultCountries = this.customDefaultCountries.concat(this.defaultCountries);
			})
			.finally(() => (this.loading = false));
	}

	async updateChangeSet(crPayload, entity): Promise<void> {
		const payload = { ...crPayload, ...entity };
		if (payload?.countries) {
			payload.countries = payload.countries?.filter((x) => x.costingRule);
		}

		const action = { action: WIZARD_ACTIONS.UPSERT_IRG, payload };
		await this.$store.dispatch('changeRequest/updateChangeSetAction', action);
		this.closeDialog();
	}

	public handleOpenDialog(entity: InternationalRoamingTypeModel): void {
		this.entity = cloneDeep({ ...entity });
		this.dialogTitle = this.entity?.countryName ?? '';
		this.showPopup = true;
	}
}
</script>

<style scoped></style>
