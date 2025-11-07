// don`t delete Vue import!
// eslint-disable-next-line
import Vue from 'vue';

declare module 'vue/types/vue' {
	// Declare augmentation for Vue
	interface Vue {
		globalIcons: any;
	}
}
