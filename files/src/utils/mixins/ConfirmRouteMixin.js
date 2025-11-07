export default {
	data() {
		return {
			showExitConfirmationDialog: false,
			routeTo: null,
		};
	},
	computed: {
		exitConfirmationTitle() {
			return this.$t('app.label.tmo.CLOSE_REQUEST');
		},
		exitConfirmationMessage() {
			return this.$t('app.label.tmo.CLOSE_REQUEST_MESSAGE');
		},
	},
	beforeRouteLeave(to, from, next) {
		if (this.routeTo || !from.meta.confirmExit) {
			this.routeTo = null;
			next();
			return;
		}

		this.routeTo = to;
		this.showExitConfirmationDialog = true;
	},
	mounted() {
		this.routeTo = null;
		this.showExitConfirmationDialog = false;
	},
	methods: {
		confirmExitRoute() {
			this.showExitConfirmationDialog = false;
			this.$router.push(this.routeTo);
		},
		closePopup() {
			this.showExitConfirmationDialog = false;
			this.routeTo = null;
		},
	},
};
