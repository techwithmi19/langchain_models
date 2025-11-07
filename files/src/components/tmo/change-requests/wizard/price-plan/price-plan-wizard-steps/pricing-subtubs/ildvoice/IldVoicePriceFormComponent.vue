<template>
	<div class="tmo-data-price-component">
		<ild-voice-price-form-modify-mode-component
			v-if="isModifyPricePlan"
			:is-mid-cycle-rerates="isMidCycleRerates"
		/>
		<ild-voice-price-form-create-mode-component v-else ref="createIldVoice" :active="false" />
	</div>
</template>

<script lang="ts">
import IldVoicePriceFormCreateModeComponent from './create/IldVoicePriceFormCreateModeComponent.vue';
import IldVoicePriceFormModifyModeComponent from './modify/IldVoicePriceFormModifyModeComponent.vue';
import { Component, Vue, Prop } from 'vue-property-decorator';
import { namespace } from 'vuex-class';

const pricing = namespace('pricing');

@Component({
	components: { IldVoicePriceFormCreateModeComponent, IldVoicePriceFormModifyModeComponent },
})
export default class IldVoicePriceFormComponent extends Vue {
	@pricing.Getter
	public isModifyPricePlan!: boolean;

	@Prop()
	public readonly isMidCycleRerates!: any;
}
</script>

<style scoped></style>
