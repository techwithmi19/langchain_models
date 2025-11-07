<template>
	<v-progress-linear indeterminate :active="loading" color="primary" class="tmo-progress-linear" />
</template>

<script lang="ts">
import { Component, Prop, Vue } from 'vue-property-decorator';

@Component({
	components: {},
})
export default class TmoProgressLinearComponent extends Vue {
	@Prop()
	public readonly loading: boolean | undefined;
}
</script>

<style scoped lang="scss">
.tmo-progress-linear {
	position: absolute;
	top: 0;
	left: 0;
}
</style>
