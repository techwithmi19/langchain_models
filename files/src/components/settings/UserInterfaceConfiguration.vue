<template>
	<abstract-configuration
		:configuration-type="'ui'"
		show-overridden
		:permission-type="enums.PERMISSIONS.UI_CONFIGURATION"
	/>
</template>

<script>
import AbstractConfiguration from './abstract-configuration/AbstractConfiguration';

export default {
	name: 'UserInterfaceConfiguration',
	components: { AbstractConfiguration },
};
</script>

<style scoped></style>
