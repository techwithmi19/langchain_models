<template>
	<tmo-price-type-wrapper
		:heading="$t('app.pricing.tmo.DORMANCY_FEE')"
		:items="[dormancyFee]"
		:selected-item-id="dormancyFee.id"
		:show-chip="false"
		:show-delete-action="!isDeleted"
		@delete="onDelete"
	>
		<div class="dormancy-fee">
			<entity-form
				ref="dormancyFee"
				details-fields-name="formChangeRequestDormancyFee"
				disable-actions
				:action-override="actionOverride"
				:input-entity="dormancyFee"
				:dynamic-hide-and-nullify-config="hideConfig"
				@entity-updated-delta="handleEntityDelta"
				@entity-updated="handleEntityUpdated"
			>
			</entity-form>
		</div>
	</tmo-price-type-wrapper>
</template>

<script lang="ts">
import EntityForm from '@/components/commons/EntityForm.vue';
import { cloneDeep, isEmpty, omit } from 'lodash-es';
import { WIZARD_ACTIONS } from '@/utils/mixins/enums/tmo/wizard-actions';
import { generateUniqueId } from '@/components/tmo/change-requests/PromiseIdsPoll';
import TmoPriceTypeWrapper from '@/components/tmo/change-requests/wizard/price-plan/price-plan-wizard-steps/components/PriceTypeWrapper.vue';
import { Component, Vue } from 'vue-property-decorator';
import { namespace } from 'vuex-class';

const changeRequest = namespace('changeRequest');

@Component({
	components: {
		EntityForm,
		TmoPriceTypeWrapper,
	},
})
export default class DormancyFeeCreateModeComponent extends Vue {
	public payload;
	public entity;
	public isDeleted = false;

	@changeRequest.Getter
	public getChangeSetPayloadByAction!: (action: string) => any;

	@changeRequest.Getter
	public getChangeRequest!: () => any;

	get dormancyFee(): any {
		const dormancyFeeData =
			this.getChangeSetPayloadByAction(WIZARD_ACTIONS.UPSERT_DORMANCY_FEE) ?? {};
		return { ...dormancyFeeData };
	}

	get actionOverride(): string {
		return isEmpty(this.dormancyFee) ? 'create' : 'edit';
	}

	get computedEntity(): any {
		return this.actionOverride === 'create' ? this.entity : this.payload;
	}

	get hideConfig(): any {
		return {
			suspendThresholdDays: (entity) => entity?.pricing?.name === 'Dormancy Fee By Suspended Days',
			validFrom: () => false,
		};
	}

	handleEntityDelta({ entityDelta, formFieldValue }) {
		if (this.isDeleted) {
			this.isDeleted = false;
		}
		if (
			entityDelta !== undefined &&
			this.dormancyFee !== null &&
			entityDelta[formFieldValue] !== this.dormancyFee[formFieldValue]
		) {
			if (this.dormancyFee[formFieldValue] === undefined && entityDelta[formFieldValue] === null) {
				return;
			}
			this.payload = cloneDeep(entityDelta);
		}
	}

	handleEntityUpdated(entity) {
		this.entity = cloneDeep(entity);
	}

	handleUpdateDormancyFee(isPostChangeRequest = true) {
		if (this.isDeleted) {
			this.handlePostChangeRequest();
			return;
		}
		let entity = {};
		let data = this.actionOverride === 'create' ? this.entity : this.payload;
		const changeRequestPayload = this.getChangeSetPayloadByAction(
			WIZARD_ACTIONS.UPSERT_DORMANCY_FEE
		);

		if (!isEmpty(data)) {
			entity = {
				...data,
			};
		}
		if (isEmpty(entity)) {
			return;
		}

		if (entity['pricing'] && entity['pricing']['name'] === 'Dormancy Fee By Subscriber Counts') {
			delete entity['suspendThresholdDays'];
		}
		if (changeRequestPayload?.id) {
			let payload = { ...changeRequestPayload, ...entity };
			if (
				payload['pricing'] &&
				payload['pricing']['name'] === 'Dormancy Fee By Subscriber Counts'
			) {
				payload['suspendThresholdDays'] = null;
			}
			this.$store
				.dispatch('changeRequest/updateChangeSetAction', {
					action: WIZARD_ACTIONS.UPSERT_DORMANCY_FEE,
					payload: {
						...payload,
						id: changeRequestPayload?.id,
					},
				})
				.then(() => {
					isPostChangeRequest && this.handlePostChangeRequest();
				});
		} else {
			generateUniqueId().then((id) => {
				let payload = { id, ...entity };

				this.$store
					.dispatch('changeRequest/addToChangeSet', {
						action: WIZARD_ACTIONS.UPSERT_DORMANCY_FEE,
						payload,
					})
					.then(() => {
						isPostChangeRequest && this.handlePostChangeRequest();
					});
			});
		}
	}

	handlePostChangeRequest() {
		this.$store
			.dispatch('changeRequest/postChangeRequest', {
				id: this.getChangeRequest['id'],
				entity: this.getChangeRequest,
			})
			.then(() => {
				this.handleResetEntityDelta();
			});
	}

	handleResetEntityDelta() {
		this.payload = cloneDeep({});
	}

	onDelete() {
		this.isDeleted = true;
		this.$store.dispatch(
			'changeRequest/deleteChangeSetByAction',
			WIZARD_ACTIONS.UPSERT_DORMANCY_FEE
		);
	}
}
</script>

<style scoped></style>
