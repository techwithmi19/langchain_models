<template>
	<entity-delete
		:entity-delete-dialog="dataValue"
		:entity="inputEntity"
		:custom-title="$t('app.entity.PROMO_REMOVE_PROMO_FROM_GROUP')"
		:custom-message="
			$t('app.label.PROMOTION_FROM_PROMOTION_GROUP_UNLINK', {
				promotionName: inputEntity.name,
			})
		"
		:card-wrapper="false"
		:show-title="false"
		:custom-delete-button-label="$t('app.label.REMOVE_ACTION')"
		@disapprove-deletion="cancelRemovePromotionFromGroup"
		@entityDeleteDelegate="removePromotionFromGroup"
	/>
</template>
<script>
import { EventBus } from '@/plugins/event-bus';
import { RepositoryFactory } from '@/utils/repository/RepositoryFactory';

import EntityDelete from '@/components/commons/EntityDelete';

export default {
	name: 'PromotionGroupUnlinkFormComponents',
	components: {
		EntityDelete,
	},
	props: {
		value: {
			type: Boolean,
		},
		inputEntity: {
			type: Object,
			required: true,
		},
	},
	data: () => ({
		dataValue: false,
	}),
	watch: {
		value() {
			this.dataValue = this.value;
		},
	},
	mounted() {
		this.dataValue = this.value;
	},
	methods: {
		removePromotionFromGroup() {
			if (this.inputEntity) {
				RepositoryFactory.get('repoPromotionToPromotionGroup')
					.delete(this.inputEntity.id)
					.then((_) => {
						this.$emit('promotionUnlinked');
					})
					.catch((error) => {
						EventBus.$emit('global-error', error);
					});
			}
		},
		cancelRemovePromotionFromGroup() {
			this.$emit('closeDialog');
		},
	},
};
</script>
