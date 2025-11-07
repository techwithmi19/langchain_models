<template>
	<v-chip v-if="partnerStatusTextValue" small :color="color" :text-color="textColor" label>
		{{ partnerStatusTextValue }}
	</v-chip>
</template>

<script>
import { mapGetters } from 'vuex';
import { TMO_ENTITY_STATUS_TYPE_COLOR_MAPPING } from '@/utils/mixins/enums/tmo/tmoEntityStatusType';

export default {
	name: 'StatusChipsComponent',
	props: {
		statusId: {
			type: String,
		},
		dictionaryType: {
			type: String,
			required: true,
			default: '',
		},
	},
	computed: {
		...mapGetters('dictionary', ['getDictionaryListValueText']),
		...mapGetters('changeRequest', ['getStatus']),
		partnerStatusTextValue() {
			return (
				this.getDictionaryListValueText(this.dictionaryType, this.getStatus) ||
				this.getDictionaryListValueText(this.dictionaryType, this.statusId) ||
				this.statusId
			);
		},
		color() {
			return TMO_ENTITY_STATUS_TYPE_COLOR_MAPPING[this.statusId]?.color;
		},
		textColor() {
			return TMO_ENTITY_STATUS_TYPE_COLOR_MAPPING[this.statusId]?.textColor;
		},
	},
};
</script>

<style scoped></style>
